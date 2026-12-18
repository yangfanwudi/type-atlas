import sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('output/playwright')
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-proxy-server','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
 w,h=map(int,sys.argv[1:3])
 p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
 p.on('console',lambda msg:print(msg.type,msg.text[:260]) if msg.type in ('error','warning') else None)
 p.on('pageerror',lambda e:print('ERROR',e))
 import subprocess,atexit,os
 server=subprocess.Popen(['node','serve.cjs'],env={**os.environ,'ATLAS_PORT':'5312'})
 atexit.register(server.terminate);time.sleep(.4)
 p.goto(Path('dist/offline.html').resolve().as_uri() if 'offline' in sys.argv else 'http://127.0.0.1:5312/',wait_until='domcontentloaded')
 def snap(name,delay=1000):
  p.wait_for_timeout(delay);p.screenshot(path=out/(name+'.png'))
 snap('home'+str(w),3600)
 print(p.locator('.world').get_attribute('class'))
 if 'more' in sys.argv:
  p.get_by_text('城市索引',exact=True).click();snap('index',1800)
  p.locator('.grid button').filter(has_text='苏黎世').first.click();snap('city',2000)
  p.get_by_text('动手试排',exact=True).first.click();snap('lab')
  p.get_by_text('返回城市',exact=True).click();p.locator('.trailer .primary').click();snap('film',2000)
  p.mouse.move(100,40);p.get_by_text('探索本城',exact=True).click();p.get_by_text('返回地球',exact=True).click();snap('explore',1800)
 b.close()
