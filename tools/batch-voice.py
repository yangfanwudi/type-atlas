"""Single import for all 15 remaining shorts. Split the exported voice at sentence boundaries."""
from pathlib import Path
import runpy,sys,re,wave,av,json
from fractions import Fraction
import numpy as np
from narration import read,peaks,times,sr

single=runpy.run_path(str(Path(__file__).with_name('short-voice.py')))
names,stem,root,dest,voice=[single[k] for k in ['names','stem','root','dest','voice']]
cities=[i for i in range(len(names)) if names[i][0]!='上海']
batch=dest/'批量配音'
script=batch/'剩余15城-声墨一次导入.srt'
def tc(n):
 ms=round(n*1000/sr)
 return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
def cues(path):
 out=[]
 for n,group in enumerate(re.split(r'\n\s*\n',path.read_text(encoding='utf-8-sig').strip()),1):
  seq,t,*ls=group.splitlines()
  if int(seq)!=n:raise ValueError('Unexpected sequence at '+seq)
  a,b=[times(x.strip()) for x in t.split('-->')]
  out.append((a,b,''.join(ls)))
 return out
def write_script():
 batch.mkdir(parents=True,exist_ok=True)
 lines=[];sections=[]
 for k,i in enumerate(cities):
  source=cues(root/'交付/精修版/短片字幕'/(stem(i)+'.srt'))
  assert len(source)==3 and i!=1
  sections.append(f'{tc(k*18*sr)[3:8]} – {tc((k+1)*18*sr)[3:8]}    {stem(i)}    第 {k*3+1:02d}–{k*3+3:02d} 句')
  for j,(a,b,text) in enumerate(source):
   assert single['same'](text,names[i][2+j]) and (a,b)==(6*j*sr,6*(j+1)*sr)
   pos=(k*3+j)*6*sr
   lines.append(f'{len(lines)+1}\n{tc(pos)} --> {tc(pos+6*sr)}\n{text}')
 script.write_text('\n\n'.join(lines)+'\n',encoding='utf-8')
 parsed=cues(script)
 assert len(parsed)==45 and parsed[-1][1]==270*sr
 assert all(b==parsed[k+1][0] for k,(a,b,_) in enumerate(parsed[:-1]))
 title='字里世界 · 15 城旁白录制顺序\n\n共 45 句。每城 18 秒，合计 4 分 30 秒。已完成的上海不重复录制。\n以下为导入时码，未计入声墨导出时附加的提示音。\n\n'
 notes='\n\n声墨的「导入文案」只选同目录中的 SRT。音色选「字里世界 · 纪录片旁白」，语速 1.0。\n导出整轨 WAV 和 SRT，采样率选 48000 Hz。保留文件开头，方便根据导出的字幕对齐。\n'
 (batch/'录制顺序.txt').write_text(title+'\n'.join(sections)+notes,encoding='utf-8-sig')
 print(script,len(parsed),'cues',tc(parsed[-1][1]),flush=True)
def fit(x):
 # Short cues stay sample-identical. Only compress speech that would overlap the next cue.
 if len(x)<=sr*5.95:return x,1.0
 ratio=len(x)/(5.82*sr)
 if ratio>1.22:raise ValueError('This take exceeds 7 seconds. Check it before continuing.')
 g=av.filter.Graph()
 a=g.add_abuffer(sample_rate=sr,format='s16',layout='mono',time_base=Fraction(1,sr))
 t=g.add('atempo',f'{ratio:.9f}')
 b=g.add('abuffersink')
 a.link_to(t);t.link_to(b);g.configure()
 f=av.AudioFrame.from_ndarray(x[None,:],format='s16',layout='mono')
 f.sample_rate=sr;f.pts=0;f.time_base=Fraction(1,sr)
 g.push(f);g.push(None)
 pieces=[]
 while True:
  try:pieces.append(g.pull().to_ndarray().ravel())
  except av.error.EOFError:break
 y=np.concatenate(pieces)
 assert len(y)<6*sr and len(y)>5.45*sr
 return y,ratio
def split_track(wav,sub):
 raw=read(wav)
 exported=cues(sub)
 expected=cues(script)
 if len(exported)!=45:raise ValueError(f'Expected 45 lines, got {len(exported)}.')
 lead=exported[0][0]
 if lead and (lead!=72000 or len(peaks(raw[:lead]/32768.))<10 or np.any(raw[52800:lead])):
  raise ValueError('Unexpected audio prefix. Verify the first cue manually.')
 if len(peaks(raw[lead:]/32768.)):raise ValueError('Unexpected tone after cue 1')
 takes=[]
 for j,(a,b,text) in enumerate(exported):
  if not single['same'](text,expected[j][2]):raise ValueError(f'Wrong text at line {j+1}')
  if j+1<len(exported) and b>exported[j+1][0]+sr//1000:raise ValueError(f'Overlapping cues near line {j+1}')
  if b>len(raw)+sr//20 or b<=a:raise ValueError(f'Incomplete cue {j+1}')
  x=raw[a:b].copy()
  if not len(x) or not np.any(x):raise ValueError(f'Empty take {j+1}')
  # A duration slot may include trailing digital silence. Keep at least 60 ms release.
  last=np.flatnonzero(abs(x.astype(int))>12)
  if len(last)==0:raise ValueError(f'No voice at line {j+1}')
  if len(x)>sr*5.95:x=x[:last[-1]+1+int(.06*sr)]
  takes.append(x)
 return takes
def assemble(takes):
 if len(takes)!=45:raise ValueError('Incomplete batch')
 collection=[];report=[]
 for k,i in enumerate(cities):
  pcm=np.zeros(sr*18,dtype='<i2');stops=[];lines=[]
  for n in range(3):
   j=k*3+n
   data,speed=fit(takes[j])
   if len(data)<sr or len(peaks(data/32768.)):raise ValueError(f'Check line {j+1}')
   start=n*sr*6;stop=start+len(data)
   pcm[start:stop]=data
   stops.append(stop)
   lines.append(f'{n+1}\n{tc(start)} --> {tc(stop)}\n{names[i][n+2]}')
   report.append(dict(city=stem(i),line=j+1,start=start/sr,end=round(stop/sr,4),speed=round(speed,4)))
  collection.append((i,pcm,stops,'\n\n'.join(lines)+'\n'))
 return collection,report
def publish(takes):
 entries,report=assemble(takes)
 voice.mkdir(parents=True,exist_ok=True)
 for i,pcm,end,srt in entries:
  single['mux'](i,pcm,end)
  with wave.open(str(voice/(stem(i)+'.wav')),'wb') as w:
   w.setparams((1,2,sr,0,'NONE','raw'));w.writeframes(pcm.tobytes())
  (voice/(stem(i)+'.srt')).write_text(srt,encoding='utf8')
 (batch/'逐句校时.json').write_text(json.dumps(report,ensure_ascii=False,indent=1),encoding='utf8')
 single['playlist']()
def preview():
 src=single['source']
 path=batch/'剩余15城-连播校对.mp4'
 tmp=path.with_suffix('.part.mp4')
 with av.open(str(tmp),'w',options={'movflags':'+faststart'}) as out:
  for k,i in enumerate(cities):
   with av.open(str(src/(stem(i)+'.mp4'))) as clip:
    v=clip.streams.video[0]
    assert not clip.streams.audio and v.frames==540 and v.time_base*v.duration==18
    if not k:
     stream=out.add_stream_from_template(v)
     params=(v.time_base,v.codec_context.extradata)
    assert params==(v.time_base,v.codec_context.extradata)
    delta=k*v.duration
    for packet in clip.demux(v):
     if packet.dts is None:continue
     packet.pts+=delta;packet.dts+=delta;packet.stream=stream
     out.mux(packet)
 with av.open(str(tmp)) as clip:
  v=clip.streams.video[0];v.thread_type='AUTO'
  assert v.frames==8100 and v.duration*v.time_base==270 and not clip.streams.audio
  for n,f in enumerate(clip.decode(video=0)):
   assert f.pts*f.time_base==Fraction(n,30)
   if n%540==0:assert f.key_frame
  assert n==8099
 tmp.replace(path)
 print('Preview verified:',path,8100,'frames',flush=True)
if __name__=='__main__':
 write_script()
 if '--preview' in sys.argv:preview()
 elif len(sys.argv)>1:
  wav=Path(sys.argv[1])
  publish(split_track(wav,Path(sys.argv[2]) if len(sys.argv)>2 else wav.with_suffix('.srt')))
