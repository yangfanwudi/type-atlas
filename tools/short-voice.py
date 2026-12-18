"""Match one SoundInk export to the city script, preserve the original takes and mux a separate short."""
import sys, json, wave, re, av, hashlib
from pathlib import Path
import numpy as np
from narration import read, peaks, packets, times, sr

root=Path(__file__).resolve().parents[1]
source=root/('output/short-v19/城市短片' if '--staged' in sys.argv else '交付/精修版/城市短片')
dest=root/'交付/精修版/城市配音'
voice=dest/'旁白'
names=json.loads((root/'src/shorts.json').read_text(encoding='utf8'))
size=18*sr
def stem(i):return f'{i+1:02d}-{names[i][0]}'
def stamp(n):
 ms=round(n*1000/sr)
 return f'00:00:{ms//1000:02d},{ms%1000:03d}'
def same(x,y):
 return re.sub(r'\s+','',x)==re.sub(r'\s+','',y)
def align(wav,sub):
 raw=read(wav)
 entries=sub.read_text(encoding='utf-8-sig').strip().split('\n\n')
 lines=[e.splitlines() for e in entries]
 matches=[i for i,row in enumerate(names) if len(lines)==3 and all(same(''.join(l[2:]),t) for l,t in zip(lines,row[2:]))]
 if len(matches)!=1:raise ValueError('Cannot identify one city from all three lines.')
 idx=matches[0]
 cues=[[times(t) for t in l[1].split(' --> ')] for l in lines]
 lead=cues[0][0]
 assert lead==72000 and all(a==lead+n*6*sr for n,(a,b) in enumerate(cues))
 assert len(peaks(raw[:lead]/32768.))>=10 and not np.any(raw[52800:lead])
 assert all(0<b-a<=6*sr for a,b in cues) and abs(cues[-1][1]-len(raw))<sr//20
 assert len(raw)-lead<=size
 data=np.zeros(size,dtype='<i2')
 data[:len(raw)-lead]=raw[lead:]
 assert not len(peaks(data/32768.))
 assert np.max(abs(data[-480:].astype(int)))<64
 srt='\n\n'.join(f'{j+1}\n{stamp(a-lead)} --> {stamp(b-lead)}\n{names[idx][j+2]}' for j,(a,b) in enumerate(cues))+'\n'
 return idx,data,srt,[b-lead for a,b in cues]
def video_hash(path):
 with av.open(str(path)) as m:
  h=hashlib.sha256()
  for p in m.demux(m.streams.video[0]):
   if p.size:h.update(bytes(p))
  return h.hexdigest()
def mux(i,data,end):
 src=source/(stem(i)+'.mp4')
 path=dest/(stem(i)+'-配音版.mp4')
 tmp=path.with_suffix('.part.mp4')
 with av.open(str(src)) as v,av.open(str(tmp),'w',options={'movflags':'+faststart'}) as out:
  v0=v.streams.video[0]
  assert v0.frames==540 and v0.duration*v0.time_base==18 and not v.streams.audio
  video=out.add_stream_from_template(v0)
  sound=out.add_stream('aac',rate=sr);sound.layout='mono';sound.bit_rate=192000
  ap=iter(packets(sound,data));q=next(ap,None)
  for p in v.demux(v0):
   if p.dts is None:continue
   while q is not None and q.dts*q.time_base<=p.dts*p.time_base:
    out.mux(q);q=next(ap,None)
   p.stream=video;out.mux(p)
  while q is not None:
   out.mux(q);q=next(ap,None)
 with av.open(str(tmp)) as m:
  a=m.streams.audio[0];v=m.streams.video[0]
  assert a.rate==sr and v.frames==540 and a.duration*a.time_base==v.duration*v.time_base==18
  rendered=np.concatenate([f.to_ndarray()[0] for f in m.decode(audio=0)])[:size]
 assert len(rendered)==size and not len(peaks(rendered)) and max(abs(rendered))<1
 correlation=[float(np.corrcoef(data[j*sr*6:b],rendered[j*sr*6:b])[0,1]) for j,b in enumerate(end)]
 assert min(correlation)>.99,correlation
 assert video_hash(tmp)==video_hash(src)
 with av.open(str(tmp)) as m:assert sum(1 for f in m.decode(video=0))==540
 tmp.replace(path)
 print(path,'540 frames identical H.264 stream; audio 18s 48k, correlations',correlation,'peak',round(float(np.max(abs(rendered))),4),'no beeps')
def playlist():
 track=np.zeros(size*len(names),dtype='<i2')
 active=[]
 for i in range(len(names)):
  file=voice/(stem(i)+'.wav')
  if file.is_file():
   x=read(file)
   assert len(x)==size and not len(peaks(x/32768.))
   track[i*size:(i+1)*size]=x
   active.append(i)
 file=root/'public/voice/shorts.m4a'
 tmp=file.with_suffix('.part.m4a')
 with av.open(str(tmp),'w',options={'movflags':'+faststart'}) as out:
  sound=out.add_stream('aac',rate=sr);sound.layout='mono';sound.bit_rate=192000
  for q in packets(sound,track):out.mux(q)
 with av.open(str(tmp)) as m:
  a=m.streams.audio[0]
  assert a.duration*a.time_base==len(names)*18
  y=np.concatenate([f.to_ndarray()[0] for f in m.decode(audio=0)])[:len(track)]
 for i in range(len(names)):
  r=slice(i*size,(i+1)*size)
  if i in active:assert np.corrcoef(track[r],y[r])[0,1]>.99
  else:assert np.max(abs(y[r]))<.0001
 # A running export may still have the current AAC file open on Windows.
 if file.is_file() and tmp.read_bytes()==file.read_bytes():
  tmp.replace(root/'output/shorts-verified.m4a')
 else:
  tmp.replace(file)
 (root/'src/voiced.json').write_text(json.dumps([i+9 for i in active])+'\n',encoding='utf8')
 print('Web narration:',[names[i][0] for i in active],file.stat().st_size,flush=True)
if __name__=='__main__':
 paths=[Path(a) for a in sys.argv[1:] if a!='--staged']
 wav=paths[0]
 i,data,srt,end=align(wav,paths[1] if len(paths)>1 else wav.with_suffix('.srt'))
 voice.mkdir(parents=True,exist_ok=True)
 mux(i,data,end)
 base=voice/stem(i)
 with wave.open(str(base.with_suffix('.wav')),'wb') as w:
  w.setparams((1,2,sr,0,'NONE','raw'));w.writeframes(data.tobytes())
 base.with_suffix('.srt').write_text(srt,encoding='utf8')
 playlist()
