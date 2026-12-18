"""Export local JPEG animation frames as silent MP4. No audio streams."""
from pathlib import Path
from fractions import Fraction
import os,sys,time,av,concurrent.futures,json
base=Path(__file__).resolve().parents[1]
folder=base/'交付'/'精修版'
folder.mkdir(exist_ok=True,parents=True)
short='short' in sys.argv
def run(i):
 if short:
  directory=Path(os.environ.get('ATLAS_SHORT_OUTPUT',folder/'城市短片'))
  directory.mkdir(exist_ok=True,parents=True)
  names=json.loads((base/'src/shorts.json').read_text(encoding='utf8'))
  name=f'{i+1:02d}-{names[i][0]}.mp4'
  start=i*540;n=540
 else:
  directory=folder
  name='字里世界-无声主片.mp4';start=0;n=7200
 frames=Path(os.environ.get('ATLAS_FRAMES',base/'output'/('short-frames' if short else 'cut-frames')))
 t=time.time()
 with av.open(str(directory/name),'w',options={'movflags':'+faststart'}) as out:
  vs=out.add_stream('libx264',rate=30)
  vs.width=1920;vs.height=1080;vs.pix_fmt='yuv420p'
  vs.options={'crf':'19','preset':'veryfast','threads':'5' if short else '11','g':'60','maxrate':'8900k','bufsize':'16700k'}
  if short:
   # JPEG stills are full-range BT.601. Signal the converted video range and matrix.
   vs.codec_context.color_range=1
   vs.codec_context.colorspace=6
   vs.options={**vs.options,'crf':'16','maxrate':'14000k','bufsize':'24000k'}
  dec=av.CodecContext.create('mjpeg','r')
  for j in range(n):
   f=frames/(str(j+start)+'.jpg')
   while not f.exists():
    if time.time()-t>900:raise TimeoutError(f)
    time.sleep(.33)
   try: frame=dec.decode(av.Packet(f.read_bytes()))[0]
   except Exception:
    time.sleep(.5);frame=dec.decode(av.Packet(f.read_bytes()))[0]
   if short:
    buf=frame.reformat(format='yuv420p',src_color_range='JPEG',dst_color_range='MPEG')
    # MJPEG marks every input as an I-frame. Let H.264 reuse unchanged artwork.
    buf.pict_type=0
   else:
    buf=frame.reformat(format='yuv420p')
   buf.pts=j;buf.time_base=Fraction(1,30)
   out.mux(vs.encode(buf))
  out.mux(vs.encode())
 print(name,round(time.time()-t),flush=True)
if short and os.getenv('ATLAS_SHORT_NUMBER'):
 index=int(os.environ['ATLAS_SHORT_NUMBER'])-1
 if index not in range(16):raise ValueError('Expected a short number from 1 to 16')
 run(index)
elif short:
 with concurrent.futures.ThreadPoolExecutor(3) as ex:list(ex.map(run,range(16)))
else:run(0)

