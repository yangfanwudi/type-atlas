"""Verify and package completed voice takes independently of the silent masters."""
from pathlib import Path
from hashlib import sha256
import base64,runpy,json,av,numpy as np
from zipfile import ZipFile,ZIP_STORED,ZIP_DEFLATED
b=runpy.run_path(str(Path(__file__).with_name('batch-voice.py')))
s=b['single']
root,dest,voice,sr,size,read,stem=[s[k] for k in ['root','dest','voice','sr','size','read','stem']]
docs=root/'Development'
site=root/'交付/排字台版/字里世界-双击离线展馆.html'
web=root/'public/voice/shorts.m4a'
movie=dest/'字里世界-16城配音连播.mp4'
name='剩余15城-声墨一次导入'
def decode(file):
 with av.open(str(file)) as m:
  a=m.streams.audio[0]
  assert a.rate==48000 and a.duration*a.time_base==288
  arr=np.concatenate([f.to_ndarray()[0] for f in m.decode(audio=0)])[:size*16]
  assert len(arr)==size*16 and not len(s['peaks'](arr))
  return arr
def verify():
 assert base64.b64encode(web.read_bytes()) in site.read_bytes()
 assert json.loads((root/'src/voiced.json').read_bytes())==list(range(9,25))
 assert s['video_hash'](dest/'02-上海-配音版.mp4')==s['video_hash'](s['source']/'02-上海.mp4')
 full=decode(movie);online=decode(web)
 assert np.allclose(full,online,atol=.0001)
 with av.open(str(movie)) as m:
  v=m.streams.video[0]
  assert (v.frames,v.width,v.height,v.average_rate)==(8640,1920,1080,30)
 raw=read(root/'交付'/(name+'.wav'))
 assert not np.any(raw[52800:72000]) and not len(s['peaks'](raw[72000:]/32768.))
 report={'webHash':sha256(site.read_bytes()).hexdigest(),'playlistHash':sha256(movie.read_bytes()).hexdigest(),'inputSeconds':len(raw)/sr,'removedPrefix':1.5,'newSentences':45,'speed':1,'clips':[]}
 for i in range(16):
  file=dest/(stem(i)+'-配音版.mp4')
  original=s['source']/(stem(i)+'.mp4')
  assert s['video_hash'](file)==s['video_hash'](original)
  ref=read(voice/(stem(i)+'.wav'));assert len(ref)==size
  if i in b['cities']:
   k=b['cities'].index(i)
   target=raw[72000+k*size:72000+(k+1)*size]
   assert np.array_equal(ref[:len(target)],target) and not np.any(ref[len(target):]),stem(i)
  with av.open(str(file)) as m:
   v=m.streams.video[0];a=m.streams.audio[0]
   assert v.frames==540 and v.duration*v.time_base==a.duration*a.time_base==18 and a.rate==48000
   part=np.concatenate([f.to_ndarray()[0] for f in m.decode(audio=0)])[:size]
  assert not len(s['peaks'](part)) and np.max(abs(part))<1
  cues=b['cues'](voice/(stem(i)+'.srt'))
  assert len(cues)==3
  fits=[]
  for j,(a,z,t) in enumerate(cues):
   assert a==6*j*sr and z<6*(j+1)*sr and s['same'](t,s['names'][i][j+2])
   fits.extend(float(np.corrcoef(ref[a:z],r[a:z])[0,1]) for r in (part,full[i*size:(i+1)*size]))
  assert min(fits)>.99
  report['clips'].append({'file':file.name,'seconds':18,'frames':540,'sha256':sha256(file.read_bytes()).hexdigest(),'sentenceEnds':[round(z/sr,3) for a,z,t in cues],'minimumCorrelation':round(min(fits),6),'toneWindows':0})
 print('16 MP4s, 48 cues, full playlist and website matched. Original speed and PCM confirmed.',flush=True)
 (docs/'配音验收.json').write_text(json.dumps(report,ensure_ascii=False,indent=1),encoding='utf8')
def pack():
 path=dest.parent/'16城配音短片与旁白.zip'
 tmp=path.with_suffix('.zip.part')
 with ZipFile(tmp,'w') as z:
  for i in range(16):
   file=dest/(stem(i)+'-配音版.mp4')
   z.write(file,'配音短片/'+file.name,compress_type=ZIP_STORED)
   for ext in ['.wav','.srt']:
    f=voice/(stem(i)+ext)
    z.write(f,'旁白与字幕/'+f.name,compress_type=ZIP_DEFLATED)
  z.write(docs/'配音验收.json','配音验收.json')
  z.writestr('使用说明.txt',('播放请打开「配音短片」。16 支短片每支 18 秒，1080p、30 帧每秒。画面已有中文字幕。\\n「旁白与字幕」供后期剪辑。WAV 从零点放入，SRT 按实际旁白时长校准。\\n第 02 站上海保留单独录制的版本，另外 15 站采用同一批次的原速录音。\\n').replace('\\n','\n').encode('utf-8-sig'))
 with ZipFile(tmp) as z:assert len(z.namelist())==50 and z.testzip() is None
 tmp.replace(path);print(path,path.stat().st_size)
if __name__=='__main__':
 verify();pack()
