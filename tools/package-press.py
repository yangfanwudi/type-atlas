"""Package only the current offline museum and its editable project after validation."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZIP_STORED, ZIP_DEFLATED
import json
import shutil
import subprocess

root=Path(__file__).resolve().parents[1]
docs=root/'Development'
output=root/'交付/排字台版'
proof=root/'output/playwright/press'
site=output/'字里世界-双击离线展馆.html'
source=output/'字里世界-排字台版-源码.zip'
release=root/'字里世界-排字台版.zip'

def include(z,f,rel):
 compression=ZIP_STORED if f.suffix.lower() in ('.png','.jpg','.m4a','.zip','.woff2') else ZIP_DEFLATED
 z.write(f,rel,compress_type=compression)

def finish(temp,final):
 with ZipFile(temp) as z:
  if z.testzip() is not None:raise ValueError('ZIP 校验失败')
  print(final.name,temp.stat().st_size,len(z.namelist()),flush=True)
 temp.replace(final)

def package():
 subprocess.run(['node','tools/check-studies.mjs'],cwd=root,check=True)
 check=json.loads((proof/'test.json').read_bytes())
 assert len(set(check['cities']))==48 and not check['errors'] and not check['external']
 assert set(check['cityIds'].values())==set(range(1,49))
 assert check['variants']==192 and not check['courseImages']['香港']
 assert check['sha256']==sha256(site.read_bytes()).hexdigest()
 shutil.copyfile(proof/'香港新版.png',docs/'排字台预览.png')
 shutil.copyfile(proof/'test.json',docs/'排字台验收.json')
 source_temp=source.with_suffix('.zip.part')
 with ZipFile(source_temp,'w') as z:
  for name in ['src','public','tools','README.md','启动展馆.cmd','index.html','film.html','package.json','package-lock.json','serve.cjs','tsconfig.json','vite.config.js']:
   p=root/name
   for f in sorted(p.rglob('*')) if p.is_dir() else [p]:
    if f.is_file() and '__pycache__' not in f.parts:include(z,f,'type-atlas/'+f.relative_to(root).as_posix())
  for name in ['Technology.md','图版来源.md','error.md','log.md','排字台验收.json','短片验收.json','配音验收.json']:
   include(z,docs/name,'type-atlas/Development/'+name)
  for f in sorted((root/'交付/精修版/短片字幕').glob('*.srt')):
   include(z,f,'type-atlas/交付/精修版/短片字幕/'+f.name)
  for f in sorted((root/'交付/精修版/城市配音/旁白').glob('*')):
   if f.suffix in ('.wav','.srt'):include(z,f,'type-atlas/交付/精修版/城市配音/旁白/'+f.name)
  for f in (root/'交付/精修版/资料/授权').glob('*.txt'):include(z,f,'type-atlas/授权/'+f.name)
 finish(source_temp,source)
 tmp=release.with_suffix('.zip.part')
 with ZipFile(tmp,'w') as z:
  for f in [site,source,docs/'图版来源.md',docs/'排字台验收.json',docs/'排字台预览.png']:
   include(z,f,'字里世界-排字台版/'+f.name)
  z.writestr('字里世界-排字台版/先看这里.txt',('解压后用 Chrome 或 Edge 双击打开 HTML。进入「城市索引」，选择「香港」，再点「动手试排」。\n每城四套练习，图版默认只显示本课资料。主片和全部 16 支城市短片均有中文旁白。\n本包包含离线展馆、源码和图版资料。独立 MP4 与答辩材料另存。\n').encode('utf-8-sig'))
 finish(tmp,release)

if __name__=='__main__':
 package()
