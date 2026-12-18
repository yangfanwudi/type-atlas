"""Check exported files and the local comparison catalogue without network access."""
from pathlib import Path
import numpy as np, av, json, hashlib
from playwright.sync_api import sync_playwright
from narration import sr, read, length, assemble, peaks
R=Path(__file__).resolve().parents[1]
D=R/'交付'/'精修版'
O=R/'output'/'playwright'/'premiere'
O.mkdir(parents=True,exist_ok=True)
(D/'资料').mkdir(exist_ok=True)
results=json.loads((R/'output/premiere-acceptance.json').read_text(encoding='utf8'))
assert len(results['cities'])==48 and not results['errors'] and not results['requests']
assert results['package']==hashlib.sha256((D/'字里世界-双击离线展馆.html').read_bytes()).hexdigest()
assert len({hashlib.sha256(f.read_bytes()).hexdigest() for f in (D/'48城风格演绎图').glob('*.jpg')})==48
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 page=b.new_page(offline=True,viewport={'width':1480,'height':920})
 failures=[]
 page.on('pageerror',lambda e:failures.append(str(e)))
 page.goto((D/'48城与99种影片风格对照册.html').as_uri())
 assert page.locator('article').count()==48 and page.locator('section').count()==99
 assert page.locator('img').evaluate_all('(imgs)=>imgs.every(i=>i.naturalWidth===336)')
 page.screenshot(path=O/'comparison.png',type='png')
 page.locator('input').fill('敦煌')
 assert page.locator('article:visible').count()==1
 page.locator('input').fill('')
 page.locator('select').select_option(label='平面排版')
 assert page.locator('section:visible').count()==8
 assert not failures
 b.close()
print('Index search and 15-category filter, embedded 48 works, 99 references OK',flush=True)
def video_hash(filename):
 h=hashlib.sha256()
 with av.open(str(filename)) as m:
  for pkt in m.demux(video=0):
   if pkt.dts is not None:h.update(bytes(pkt))
 return h.hexdigest()
master=D/'字里世界-中文配音主片.mp4'
assert video_hash(master)==video_hash(D/'字里世界-无声主片.mp4')
with av.open(str(master)) as m:
 voice=np.concatenate([f.to_ndarray()[0] for f in m.decode(audio=0)])[:length]
assert len(voice)==length and np.max(abs(voice))<1 and not len(peaks(voice))
ref=read(D.parent/'配音成片'/'字里世界-净旁白-48k.wav')/32768.
rows=json.loads((D.parent/'配音成片'/'原速对齐记录.json').read_text(encoding='utf8'))
for line in rows:
 a=round(line['字幕起点']*sr);b=round(line['录音终点']*sr)
 corr=np.corrcoef(ref[a:b],voice[a:b])[0,1]
 assert corr>.993
 line['成片与净旁白相关系数']=round(float(corr),6)
assert len(rows)==36
print('All cues OK',min(line['成片与净旁白相关系数'] for line in rows),min(line['下句前留白'] for line in rows),flush=True)
(D/'资料'/'逐句配音核验.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1),encoding='utf8')
# Read all frames, including frames outside the regular sample timestamps.
times=[12,228]
for i,cut in enumerate([13.5,12,18,12.5,11,11,18,10]):
 times.extend([12+i*27+j for j in [4.425,cut,22.15,26.075]])
points=sorted(times)
samples={t:[] for t in points}
for path in [master]+sorted((D/'城市短片').glob('*.mp4')):
 with av.open(str(path)) as m:
  v=m.streams.video[0];n=0
  v.thread_type='AUTO'
  prev=None
  for f in m.decode(video=0):
   assert abs(f.time-n/30)<.0001,(path,n,f.time)
   if path==master:
    y=np.frombuffer(f.planes[0],np.uint8,count=f.planes[0].line_size*1080).reshape(1080,-1)[:930:10,:1920:10].astype(float)
    if prev is not None:
     for t in points:
      if abs(f.time-t)<.24:samples[t].append(round(float(np.abs(y-prev).mean()),2))
    prev=y
   n+=1
  assert n==(7200 if path==master else 540)
  print(path.name,n,flush=True)
(D/'资料'/'转场抽样.json').write_text(json.dumps(samples,indent=1),encoding='utf8')
print('transition windows',len(points),'median',np.median([max(a) for a in samples.values()]))
