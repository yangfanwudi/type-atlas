"""Package only the current release. Never include raw takes or earlier archives."""
from pathlib import Path
import json,zipfile,re,shutil,hashlib
root=Path(__file__).resolve().parents[1]
project=root/'交付'
D=project/'精修版'
old=project/'研究与设计'
docs=D/'资料'
licenses=docs/'授权'
shutil.copytree(old/'授权',licenses,dirs_exist_ok=True)
notice=licenses/'来源.md'
notice.write_text(notice.read_text(encoding='utf8').replace('工坊背景与 13 张历史风格演绎图','工坊背景、八个工作场景及 48 城风格演绎图')+'\n\n本项目使用用户提供的声墨主片分句录音。授权范围请以录音来源和对应软件条款为准。\n\n样片参考 [Lemo-Opuscar by Lemomo (LemoLab)](https://github.com/lemomo-ai/lemo-opuscar)。[分项授权](https://github.com/lemomo-ai/lemo-opuscar/blob/main/LICENSE) 对代码、文档、样片及第三方素材分别作出规定。对照册只链接原站样片，展馆音频和影像独立制作。\n',encoding='utf8')
for f in old.iterdir():
 if f.name.startswith(('01 ','02 ','04 ','试用记录表')):
  if f.name.startswith('01 '):
   data=f.read_text(encoding='utf8').replace('13 张风格图像','48 张风格图像和八间可切换的工坊').replace('自动播放不含旁白与配乐，网页字幕可关闭，视频字幕已经压入画面。MP4 可直接作为后期配音底片。','主片与中文旁白同步，短片保留无声。网页可开关字幕，MP4 已压入字幕，另附主片无声底片。')
   (docs/f.name).write_text(data,encoding='utf8')
  else:shutil.copyfile(f,docs/f.name)
shutil.copyfile(project/'配音成片'/'字里世界-净旁白-48k.wav',D/'字里世界-净旁白-48k.wav')
assert (D/'字里世界.srt').read_text(encoding='utf-8-sig').strip()==(project/'字里世界.srt').read_text(encoding='utf-8-sig').strip()
for f in (project/'短片字幕').glob('*.srt'):
 assert f.read_text(encoding='utf-8-sig').strip()==(D/'短片字幕'/f.name).read_text(encoding='utf-8-sig').strip()
def put(z,item,base,prefix=''):
 for f in sorted(item.rglob('*')) if item.is_dir() else [item]:
  if f.is_file() and '__pycache__' not in str(f):
   z.write(f,prefix+f.relative_to(base).as_posix(),compress_type=zipfile.ZIP_STORED if f.suffix.lower() in ('.mp4','.zip','.jpg','.png','.pptx','.m4a') else zipfile.ZIP_DEFLATED)
src=D/'字里世界-源码.zip'
with zipfile.ZipFile(src,'w') as z:
 for name in ['src','public','film.html','index.html','package.json','package-lock.json','serve.cjs','tsconfig.json','vite.config.js','README.md','启动展馆.cmd']:put(z,root/name,root,'type-atlas/')
 for f in (root/'tools').iterdir():
  if f.is_file() and f.name not in ['deck.mjs','check_motion.py','see.py']:put(z,f,root,'type-atlas/')
 put(z,licenses,licenses,'type-atlas/授权/')
 put(z,docs/'本次生图提示词.md',docs,'type-atlas/')
delivery=root/'字里世界-精修版.zip'
with zipfile.ZipFile(delivery,'w') as z:put(z,D,D,'字里世界-精修版/')
for f in [src,delivery]:
 with zipfile.ZipFile(f) as z:
  assert z.testzip()==None
  print(f.name,len(z.namelist()),f.stat().st_size)
  if f==delivery:
   assert sum(x.endswith('.mp4') for x in z.namelist())==18
   assert sum(x.endswith('.jpg') for x in z.namelist())==48
   assert sum(x.endswith('.srt') for x in z.namelist())==17
   assert sum(x.endswith('.wav') for x in z.namelist())==1
   assert not any('交接' in x or 'sentences' in x for x in z.namelist())

