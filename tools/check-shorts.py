"""Check 16 silent MP4s, their SRT cues, and the corresponding offline player frames."""
from pathlib import Path
from hashlib import sha256
from playwright.sync_api import sync_playwright
from PIL import Image
import av, base64, io, json, sys, numpy as np
root=Path(__file__).resolve().parents[1]
out=root/'output/short-v19'
out.mkdir(exist_ok=True,parents=True)
delivery=root/'交付/精修版'
folder=out/'城市短片' if '--staged' in sys.argv else delivery/'城市短片'
site=root/'交付/排字台版/字里世界-双击离线展馆.html'
rows=json.loads((root/'src/shorts.json').read_text(encoding='utf-8'))
def digest(path):
 return sha256(path.read_bytes()).hexdigest()
def compare(a,b):
 return round(float(np.mean(np.abs(a.astype(float)-b))),3)
def frame(p,t):
 return p.evaluate("""async t=>{
    const input=document.querySelector('.filmfoot input[type=range]')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,t)
    input.dispatchEvent(new Event('input',{bubbles:true}))
    for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)
    if(Math.abs(+input.value-t)>.03)throw new Error('Seek failed at '+t+' actual '+input.value)
    const canvas=document.querySelector('.player canvas')
    const sample=document.createElement('canvas')
    sample.width=384;sample.height=216
    const c=sample.getContext('2d')
    c.imageSmoothingQuality='high'
    c.drawImage(canvas,0,0,384,216)
    return [sample.toDataURL().split(',')[1],window.draws]
 }""",t)
def web_samples():
 errors=[]
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome',headless=True,args=['--no-proxy-server','--mute-audio'])
  p=b.new_page(offline=True,reduced_motion='reduce',viewport={'width':1440,'height':900})
  p.set_default_timeout(20000)
  p.add_init_script("localStorage.setItem('flat','true')")
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
  p.goto(site.as_uri(),wait_until='domcontentloaded')
  p.locator('button.bonus').click()
  p.locator('.player button[title="暂停"]').click()
  p.locator('.player button[title="播放"]').wait_for()
  p.evaluate("""()=>{
   const proto=CanvasRenderingContext2D.prototype
   for(const prop of ['arc','drawImage','fillText']){
    const fn=proto[prop]
    proto[prop]=function(...args){
     if(this.canvas.matches('.player canvas')){
      if(prop==='arc')window.draws.arcs++
      if(prop==='drawImage')window.draws.images.push(args.slice(-4))
      if(prop==='fillText')window.draws.labels.push(args[0])
     }
     return fn.apply(this,args)
    }
   }
   window.draws={images:[],labels:[],arcs:0}
  }""")
  samples=[]
  for i,(city,_,first,second,last) in enumerate(rows):
   p.evaluate('window.draws={images:[],labels:[],arcs:0}')
   early,_=frame(p,18*i+14.1)
   a,ops=frame(p,18*i+15.2)
   b64,ops=frame(p,18*i+17.15)
   assert a==b64 and a!=early,city
   assert ops['arcs']==0 and len(ops['images'])==3,(city,ops)
   assert ops['images'][0][-2]<684 and ops['images'][1][-2]==ops['images'][2][-2]==684
   credit='沿用原刊头    /    肖像为 AI 风格演绎' if city=='上海' else '图像为 AI 风格演绎'
   assert city in ops['labels'] and last in ops['labels'] and credit in ops['labels'],(city,ops)
   samples.append(np.array(Image.open(io.BytesIO(base64.b64decode(a))).convert('RGB')))
  b.close()
 assert not errors,errors
 print('Offline browser: 16 endings, full prints, hold, captions, no lens, no external requests',flush=True)
 return samples
def check():
 samples=web_samples()
 report={'siteSha256':digest(site),'holdFrom':15.2,'webCrossfadeFrom':17.2,'webLensCount':0,'clips':[]}
 for i,(city,_,*lines) in enumerate(rows):
  stem=f'{i+1:02d}-{city}'
  path=folder/(stem+'.mp4')
  srt=delivery/'短片字幕'/(stem+'.srt')
  subtitle=srt.read_text(encoding='utf-8-sig').strip().split('\n\n')
  assert len(subtitle)==3
  for j,cue in enumerate(subtitle):
   parts=cue.strip().splitlines()
   assert parts[-1]==lines[j] and parts[1]==f'00:00:{6*j:02d},000 --> 00:00:{6*j+6:02d},000',(city,j,parts)
  with av.open(str(path)) as media:
   assert len(media.streams.audio)==0 and len(media.streams.video)==1,city
   video=media.streams.video[0]
   assert video.codec_context.color_range==1 and video.codec_context.colorspace==6,city
   assert (video.width,video.height,video.average_rate,video.frames,video.codec_context.name)==(1920,1080,30,540,'h264')
   assert abs(media.duration-18_000_000)<1000
   video.thread_type='AUTO'
   screens={}
   for n,f in enumerate(media.decode(video=0)):
    assert abs(f.time-n/30)<.0001,(city,n)
    if n in (423,456,480,516,537):screens[n]=f.reformat(384,216,format='rgb24').to_ndarray()
    if n==480 and i in (1,3):f.to_image().save(out/(city+'片尾.png'),format='PNG')
   assert n==539
   diff=compare(samples[i],screens[480])
   hold=max(compare(screens[456][:186],screens[j][:186]) for j in (480,516,537))
   if '--diagnose' in sys.argv:
    Image.fromarray(samples[i]).save(out/(city+'-网页.png'),format='PNG')
    Image.fromarray(screens[480]).save(out/(city+'-视频.png'),format='PNG')
    print(city,'RGB',samples[i][2,2],screens[480][2,2],'moving',compare(screens[423],screens[480]),'diff',diff,'hold',hold,flush=True)
    continue
   background=np.max(np.abs(samples[i][2,2].astype(int)-screens[480][2,2].astype(int)))
   assert compare(screens[423],screens[480])>.1 and hold<3 and diff<14 and background<=6,(city,hold,diff,background)
   report['clips'].append({'name':path.name,'sha256':digest(path),'srtSha256':digest(srt),'frames':540,'seconds':18,'fps':30,'size':[1920,1080],'audio':0,'webDifference':diff,'holdDifference':hold})
   print(stem,'OK',diff,hold,flush=True)
 if '--diagnose' in sys.argv:return
 assert len(report['clips'])==16
 (out/'短片验收.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
if __name__=='__main__': check()
