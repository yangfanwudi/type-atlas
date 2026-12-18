"""Publish verified silent clips, preserving previous renders and existing voice work."""
import json, shutil, av
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZIP_STORED, ZIP_DEFLATED

root=Path(__file__).resolve().parents[1]
out=root/'output/short-v19'
delivery=root/'交付/精修版'
archive=root/'output/earlier/short-v18/城市短片'
docs=root/'Development'
def digest(path):
 return sha256(path.read_bytes()).hexdigest()
def install():
 report=json.loads((out/'短片验收.json').read_bytes())
 assert digest(root/'交付/排字台版/字里世界-双击离线展馆.html')==report['siteSha256']
 src=json.loads((root/'src/shorts.json').read_bytes())
 names=[f'{i+1:02d}-{row[0]}.mp4' for i,row in enumerate(src)]
 assert len(names)==16 and [v['name'] for v in report['clips']]==names
 archive.mkdir(exist_ok=True,parents=True)
 dest=delivery/'城市短片'
 dest.mkdir(exist_ok=True,parents=True)
 for v in report['clips']:
  name=v['name']
  assert digest(out/'城市短片'/name)==v['sha256']
  assert digest((delivery/'短片字幕'/name).with_suffix('.srt'))==v['srtSha256']
  old=dest/name
  if old.exists() and digest(old)!=v['sha256']:
   with av.open(str(old)) as film:
    if film.streams.audio:raise ValueError(f'保留含音轨的成片 {old}')
   prior=archive/name
   if prior.exists() and digest(prior)!=digest(old):prior=archive/(old.stem+'-'+digest(old)[:12]+'.mp4')
   if not prior.exists():shutil.copy2(old,prior)
   assert digest(prior)==digest(old)
 for v in report['clips']:
  name=v['name']
  fresh=out/'城市短片'/name
  old=dest/name
  if not old.exists() or digest(old)!=v['sha256']:
   part=dest/(name+'.part')
   shutil.copy2(fresh,part)
   assert digest(part)==v['sha256']
   part.replace(old)
  assert digest(old)==v['sha256']
 package=delivery/'城市短片与字幕.zip'
 temp=package.with_suffix('.zip.part')
 with ZipFile(temp,'w') as z:
  for name in names:
   p=dest/name
   sub=(delivery/'短片字幕'/name).with_suffix('.srt')
   z.write(p,'城市短片/'+p.name,compress_type=ZIP_STORED)
   z.write(sub,'短片字幕/'+sub.name,compress_type=ZIP_DEFLATED)
  z.writestr('配音说明.txt',('每支短片为 18 秒、1920 × 1080、30 帧每秒，没有音轨。字幕已显示在画面上。\n同名 SRT 供配音导入，三句分别从 0、6、12 秒开始。剪辑时请避免再叠加一层字幕。\n').encode('utf-8-sig'))
 with ZipFile(temp) as z:assert len(z.namelist())==33 and z.testzip() is None
 temp.replace(package)
 shutil.copyfile(out/'短片验收.json',docs/'短片验收.json')
 print('Published and verified',len(names),'clips with SRTs, archive bytes',package.stat().st_size)
if __name__=='__main__':install()
