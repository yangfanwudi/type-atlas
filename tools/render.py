"""Deterministic frame export. Run after building the film entry with Vite."""
import asyncio,sys,time,os,threading,functools,http.server,re
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
root=Path(__file__).resolve().parents[1]
short='short' in sys.argv
frames=Path(os.environ.get("ATLAS_FRAMES",root/('output/short-frames' if short else 'output/cut-frames')))
frames.mkdir(exist_ok=True,parents=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 # Render the fixed set of film assets without consulting OS file associations.
 types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css',
        '.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff',
        '.svg':'image/svg+xml','.json':'application/json'}
 def guess_type(self,path):return self.types.get(Path(path).suffix.lower(),'application/octet-stream')
 def log_message(self,*args):pass
 def do_POST(self):
  m=re.fullmatch('/frame/([0-9]{1,4})',self.path)
  n=int(self.headers.get('Content-Length',0))
  if not m or not (0<n<5000000):return self.send_error(400)
  body=self.rfile.read(n)
  if len(body)!=n or body[-2:]!=b'\xff\xd9':return self.send_error(400)
  (frames/(m[1]+'.jpg')).write_bytes(body)
  self.send_response(200);self.send_header("Content-Length","0");self.end_headers()
def server():
 site=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root/'output/cinema'))
 threading.Thread(target=site.serve_forever,daemon=True).start()
 return site
async def main():
 site=server(); t=time.time()
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(channel='chrome',headless=True,args=['--disable-gpu','--no-proxy-server','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  async def ready():
   page=await browser.new_page(viewport={'width':1920,'height':1080})
   page.on('pageerror',lambda e:print(e,flush=True))
   await page.goto(f'http://127.0.0.1:{site.server_port}/film.html'+('?short' if short else ''),wait_until='domcontentloaded')
   await page.wait_for_function('typeof window.draw==="function"',timeout=40000)
   return page
  if 'preview' in sys.argv:
   page=await ready()
   board=Image.new('RGB',(1440,1620))
   for j,sec in enumerate([6,22,36,52,63,75,90,102,117,129,144,154,171,184,198,212,225,232]):
    await page.evaluate('(t)=>window.draw(t)',sec)
    f=root/('output/playwright/film%d.png'%sec)
    await page.screenshot(path=f)
    board.paste(Image.open(f).resize((480,270)),(j%3*480,j//3*270))
   board.save(root/'output/playwright/story.jpg',quality=94)
  else:
   todo=[(j,j+120) for j in range(0,8640 if short else 7200,120) if (('retake' in sys.argv and 5760<=j<6120) or not all((frames/f'{i}.jpg').is_file() for i in range(j,j+120)))]
   if short and os.getenv('ATLAS_SHORT_NUMBER'):
    which=int(os.environ['ATLAS_SHORT_NUMBER'])-1
    if which not in range(16):raise ValueError('Expected a short number from 1 to 16')
    todo=[(which*540+j,which*540+j+108) for j in range(0,540,108)]
   async def worker():
    page=await ready()
    while todo:
     a,b=todo.pop(0)
     for attempt in range(4):
      try:
       await page.evaluate('([a,b])=>window.encode(a,b)',[a,b]);break
      except Exception as ex:
       print(a,ex,flush=True)
       if attempt==3:raise
       await page.close()
       page=await ready()
     print('frames',a,b,'remaining',len(todo),'elapsed',round(time.time()-t),flush=True)
   await asyncio.gather(*[worker() for _ in range(5)])
  await browser.close()
 site.shutdown()
if __name__=='__main__': asyncio.run(main())
