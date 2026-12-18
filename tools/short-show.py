"""Render the continuous screening copy with the same 0.8 s dissolves as the web player."""
from pathlib import Path
from fractions import Fraction
import sys,runpy,av,numpy as np
s=runpy.run_path(str(Path(__file__).with_name('short-voice.py')))
source,root,dest,stem=[s[k] for k in ['source','root','dest','stem']]
track=root/'public/voice/shorts.m4a'
final=dest/'字里世界-16城配音连播.mp4'
scratch=root/'output/short-v19'
scratch.mkdir(exist_ok=True,parents=True)
temp=scratch/'screening-preview.mp4'
def first(path):
 with av.open(str(path)) as clip:
  return next(clip.decode(video=0)).to_ndarray(format='yuv420p')
def run():
 paths=[source/(stem(i)+'.mp4') for i in range(16)]
 assert all(f.stat().st_size>0 for f in paths)
 with av.open(str(track)) as speech,av.open(str(temp),'w',options={'movflags':'+faststart'}) as out:
  vi=out.add_stream('libx264',rate=30)
  vi.width=1920;vi.height=1080;vi.pix_fmt='yuv420p'
  vi.codec_context.colorspace=6;vi.codec_context.color_range=1
  vi.options={'crf':'16','preset':'veryfast','threads':'8','g':'60'}
  au=speech.streams.audio[0];assert au.duration*au.time_base==288
  ao=out.add_stream_from_template(au)
  packets=(p for p in speech.demux(au) if p.dts is not None)
  q=next(packets,None)
  def place(p):
   nonlocal q
   while q is not None and q.dts*q.time_base<=p.dts*p.time_base:
    q.stream=ao;out.mux(q);q=next(packets,None)
   out.mux(p)
  for i,path in enumerate(paths):
   incoming=first(paths[i+1]).astype('float32') if i<15 else None
   with av.open(str(path)) as clip:
    v=clip.streams.video[0];v.thread_type='AUTO'
    assert v.frames==540 and v.average_rate==30 and v.width==1920 and v.height==1080
    for j,f in enumerate(clip.decode(video=0)):
     if incoming is not None and j>516:
      u=(j-516)/24
      opacity=u*u*(3-2*u)
      a=f.to_ndarray(format='yuv420p').astype('float32')
      a+=(incoming-a)*opacity
      f=av.VideoFrame.from_ndarray(np.rint(a).astype('uint8'),format='yuv420p')
     f.pts=540*i+j;f.time_base=Fraction(1,30);f.pict_type=0
     for p in vi.encode(f):place(p)
    assert j==539
   print('Screening',path.name,flush=True)
  for p in vi.encode():place(p)
  while q is not None:
   q.stream=ao;out.mux(q);q=next(packets,None)
 verify()
def verify():
 with av.open(str(temp)) as film:
  v=film.streams.video[0];a=film.streams.audio[0]
  assert v.duration*v.time_base==a.duration*a.time_base==288 and v.frames==8640
  assert a.rate==48000 and len(film.streams.audio)==1
  v.thread_type='AUTO'
  changes=[]
  for i,f in enumerate(film.decode(video=0)):
   assert f.pts*f.time_base==Fraction(i,30)
   if i<=15*540 and (i%540>=516 or (i%540==0 and i)):
    curr=f.reformat(192,108,format='gray').to_ndarray().astype(float)
    if i%540!=516:changes.append(float(abs(curr-prev).mean()))
    prev=curr
  assert i==8639 and len(changes)==360
  print('Transition statistics',len(changes),round(max(changes),3),flush=True)
 with av.open(str(temp)) as film:
  audio=np.concatenate([f.to_ndarray()[0] for f in film.decode(audio=0)])[:288*48000]
  assert len(audio)==288*48000 and not len(s['peaks'](audio))
  for i in range(16):
   original=s['read'](s['voice']/(stem(i)+'.wav'))
   assert np.corrcoef(audio[i*s['size']:(i+1)*s['size']],original)[0,1]>.99
 assert not final.exists() or final.stat().st_size>0
 temp.replace(final)
 print(final,final.stat().st_size,flush=True)
if __name__=='__main__':
 if '--verify' in sys.argv:verify()
 else:run()
