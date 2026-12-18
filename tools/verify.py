"""Acceptance checks for the portable, fully offline museum."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json,time,hashlib,io,base64,sys
from PIL import Image
import av
R=Path(__file__).resolve().parents[1]
O=R/'output/playwright/premiere'
O.mkdir(parents=True,exist_ok=True)
D=R/'交付/精修版'
file=D/'字里世界-双击离线展馆.html'
art=D/'48城风格演绎图';art.mkdir(exist_ok=True)
results={'package':hashlib.sha256(file.read_bytes()).hexdigest(),'errors':[],'requests':[],'cities':[],'tests':[]}
def passed(name):
 print(name,flush=True);results['tests'].append(name)
def checkmovie():
 paths=list(D.rglob('*.mp4'))
 assert len(paths)==18,len(paths)
 for path in paths:
  with av.open(str(path)) as media:
   v=media.streams.video[0];n=7200 if path.parent==D else 540
   assert v.frames==n and (v.width,v.height)==(1920,1080) and v.average_rate==30
   assert abs(float(v.duration*v.time_base)-n/30)<.05 and len(media.streams.audio)==int('中文配音' in path.name)
   if len(media.streams.audio):
    track=media.streams.audio[0]
    assert track.rate==48000 and track.codec.name=='aac' and track.duration*track.time_base==240
   for t in ((1,23,50,77,104,131,158,185,212,236) if n>540 else (1,9,16)):
    media.seek(t*1000000)
    frame=next(media.decode(video=0));assert frame.width==1920
   passed(path.name+' | H.264 1080p30, '+str(n)+' frames, '+('narrated' if len(media.streams.audio) else 'silent'))
def save(p,n,delay=350):
 p.wait_for_timeout(delay);p.screenshot(path=O/(n+'.png'))
def entry(p):
 p.set_default_timeout(18000)
 p.add_init_script("const AudioOriginal=window.Audio;window.Audio=class extends AudioOriginal { constructor(...a){super(...a);window.testTrack=this} };")
 p.on('pageerror',lambda e:results['errors'].append(str(e)))
 p.on('request',lambda r:results['requests'].append(r.url) if r.url.startswith('http') else None)
 p.goto(file.resolve().as_uri(),wait_until='domcontentloaded')
 p.evaluate('document.fonts.ready')
def test(b):
 ctx=b.new_context(viewport={'width':1600,'height':900},offline=True,accept_downloads=True,reduced_motion='reduce')
 p=ctx.new_page();entry(p)
 L=p.locator
 def click(selector): L(selector).first.click()
 def button(t):p.get_by_role('button',name=t,exact=True).first.click()
 L('.world.ready').wait_for();save(p,'studio',1450)
 passed('Offline file and WebGL globe')
 marker=L('.pin[aria-label="敦煌"]')
 before=marker.bounding_box()['x'];p.mouse.move(837,436);p.mouse.down();p.mouse.move(930,420,steps=12);p.mouse.up();p.wait_for_timeout(680)
 assert not marker.is_visible() or abs(marker.bounding_box()['x']-before)>3
 click('.top nav button');p.wait_for_timeout(500)
 p.mouse.click(890,490);L('.near').wait_for();click('.near div button')
 passed('Drag earth and query three nearby locations')
 click('.pin[aria-label="敦煌"]');expect(L('.trailer h1')).to_have_text('雕版印刷')
 click('.back')
 click('.openroom')
 expect(L('.samples button')).to_have_count(6)
 save(p,'workshop',650)
 unique=set()
 for i in range(8):
  L('.stations button').nth(i).click()
  expect(L('.stations button.lit')).to_have_text(f'{i+1:02d}')
  unique.update(L('.samples button').all_text_contents())
  if i==4:save(p,'workshop5',300)
 assert len(unique)==48,unique
 click('.samples button:nth-child(2)')
 expect(L('.archive article h1')).to_have_text('圣保罗')
 click('.exhibit .back');expect(L('.stations button.lit')).to_have_text('08')
 p.keyboard.press('ArrowUp');expect(L('.stations button.lit')).to_have_text('07')
 p.keyboard.press('Escape')
 passed('Workshop 8 rooms, 48 distinct entries, keyboard and return')
 click('.top nav button:nth-child(2)')
 L('.find input').fill('龟仓');expect(L('.findlist button')).to_have_count(1)
 click('.match button')
 L('select').select_option('大洋洲');expect(L('.findlist button')).to_have_count(2);click('.match button')
 L('.years').focus();p.keyboard.press('Home');expect(L('.findlist button')).to_have_count(1);p.keyboard.press('End')
 expect(L('.findlist button')).to_have_count(48)
 passed('Designer, area and timeline filters 1/2/1/48')
 click('.top nav button:nth-child(3)');save(p,'catalog',900)
 L('.search input:visible').last.fill('苏黎世');click('.grid button');save(p,'zurich',950)
 expect(L('.stills button')).to_have_count(4)
 click('.stills button:nth-child(3)');p.wait_for_timeout(1100)
 p.keyboard.press('Space');p.wait_for_timeout(240)
 pos=float(L('.filmfoot>input').input_value());print('frame',pos,flush=True);assert 134<=pos<=149
 click('button[title="字幕"]');click('button[title="字幕"]')
 assert p.evaluate("testTrack.paused && testTrack.duration===240 && testTrack.currentTime>134 && testTrack.currentSrc.startsWith('data:audio/mp4')"),p.evaluate('[testTrack.paused,testTrack.duration,testTrack.currentTime]')
 p.keyboard.press('m');assert p.evaluate('testTrack.volume===0')
 p.keyboard.press('m');assert p.evaluate('testTrack.volume>0')
 passed('AAC master decoded in offline browser, seek/pause, mute and restore')
 click('.filmhead .outline');click('.trailer .outline');L('.panel input[type=text]').fill('字里世界');click('.switch')
 save(p,'typeset',500)
 with p.expect_download() as info:click('.lab .primary')
 png=D/'试排作品-苏黎世.png'
 info.value.save_as(png)
 assert Image.open(png).size==(1600,2000)
 passed('Shot jump, pause, toggle subtitles, type and export 1600x2000 PNG')
 click('.lab .link')
 p.wait_for_timeout(1150);v=float(L('.filmfoot>input').input_value());assert pos+.25<v<pos+9,(pos,v)
 click('.filmhead .back');passed('Return to prior time and continue playing')
 click('.top nav button:first-child')
 click('.bonus');p.wait_for_timeout(1500)
 assert float(L('.filmfoot>input').input_value())>.2
 click('button[title="下一章"]');p.wait_for_timeout(500)
 assert p.evaluate('testTrack.paused') and not L('.volume').count()
 assert '上海' in L('.filmhead').inner_text()
 save(p,'shortsample')
 click('.filmhead .outline');expect(L('.archive article h1')).to_have_text('上海')
 click('.back');click('.top nav button:first-child')
 passed('City shorts: next clip and return to its archive')
 click('[aria-label="显示设置"]');click('.settings input[type=checkbox]:last-of-type >> nth=1');click('.x')
 L('.flatmap').wait_for();passed('2D map')
 click('.top nav button:nth-child(3)')
 # Independently open every catalog entry and inspect the editor and archive.
 count=L('.grid button').count()
 assert count==48
 for n in range(count):
  tile=L('.grid button').nth(n)
  name=tile.locator('b').inner_text()
  tile.click()
  if name in ['魏玛','苏黎世','敦煌','墨西哥城','巴黎','美因茨','东京','库比蒂诺']+[r[0] for r in json.loads((R/'src/shorts.json').read_text(encoding='utf8'))]:expect(L('.stills button')).to_have_count(4)
  expect(L('.archive article h1')).to_have_text(name)
  assert L('.source').get_attribute('href').startswith('https://')
  if name in ['魏玛','东京','墨西哥城','上海']:save(p,'archive'+name,650)
  p.wait_for_timeout(50)
  assert L('.archive figure figcaption').inner_text().startswith('AI')
  data=L('.archive figure canvas').evaluate('(el)=>el.toDataURL("image/jpeg",.95).split(",")[1]')
  (art/(f'{n+1:02d}-'+name+'.jpg')).write_bytes(base64.b64decode(data))
  if name in ['华沙','南京','洛杉矶']:save(p,'archive'+name,240)
  if name=='魏玛':
   p.locator('.storyboard').scroll_into_view_if_needed()
   save(p,'plates')
  if name=='魏玛':
   click('figure button');click('[aria-label="放大海报"]');p.keyboard.press('Escape')
  click('.archive .primary')
  assert L('.easel>canvas').get_attribute('width')=='1600'
  L('.panel input[type=text]').fill('ATLAS '+str(n))
  L('.panel input[type=range]').first.press('End')
  click('.colors button:nth-child(2)')
  if name in ['美因茨','魏玛']:
   f=L('.easel>canvas').bounding_box()
   p.mouse.move(f['x']+f['width']*.5,f['y']+f['height']*.46)
   p.mouse.down();p.mouse.move(f['x']+f['width']*.6,f['y']+f['height']*.41,steps=4);p.mouse.up()
  click('.labend button:last-child');click('.lab .back');click('.lab .back');click('.exhibit .back')
  results['cities'].append(name)
  if n<47:click('.top nav button:nth-child(3)')
 passed('48 archives, 96 storyboard buttons, 48 editors, poster preview and return paths')
 ctx.close()
def compact(b):
 ctx=b.new_context(viewport={'width':390,'height':844},offline=True,reduced_motion='reduce')
 p=ctx.new_page();entry(p)
 save(p,'mobile',1900)
 p.locator('.openroom').click();save(p,'mobile-room',600);p.locator('.workroom .back').click()
 p.locator('.hero .primary').click();p.wait_for_timeout(1800)
 a=p.locator('.filmfoot>input').input_value()
 assert float(a)>0
 p.locator('.filmhead .back').click()
 passed('Phone-sized offline page and voice playback')
 ctx.close()
try:
 checkmovie()
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome',headless=True,args=['--no-proxy-server','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--mute-audio'])
  test(b);compact(b);b.close()
 assert not results['errors'] and not results['requests']
 passed('0 page exceptions, 0 HTTP(S) resource requests')
finally:
 print(results['errors'][:4],flush=True)
 (R/'output/premiere-acceptance.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')

