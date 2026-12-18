from pathlib import Path
import av,numpy as np,json
R=Path(__file__).resolve().parents[1]
boundary=[13.5,12,18,12.5,11,11,18,10]
pts=[12,228]
for j,b in enumerate(boundary):
 t=12+j*27
 pts.extend([t+4.45,t+b,t+22,t+26.97])
def sample(path):
 output=[]
 with av.open(str(path)) as reader:
  for t in sorted(pts):
   reader.seek(round((t-.25)*1e6))
   dif=[];prev=None
   for frame in reader.decode(video=0):
    if frame.time<t-.22: continue
    if frame.time>t+.22: break
    a=frame.reformat(200,112,format='gray').to_ndarray()[:96,:].astype(float)
    if prev is not None:dif.append(float(np.abs(a-prev).mean()))
    prev=a
   output.append(dict(time=round(t,2),maxDiff=round(max(dif),2)))
 return output
new=sample(R/'交付/字里世界-无声主片.mp4')
old=sample(R/'output/earlier/字里世界-答辩播放版.mp4') if (R/'output/earlier/字里世界-答辩播放版.mp4').exists() else []
(R/'output/motion.json').write_text(json.dumps(dict(new=new,old=old),indent=2))
for group in [old,new]:
 if group:print('n',len(group),'median',np.median([r['maxDiff'] for r in group]),'max',max(group,key=lambda r:r['maxDiff']))

