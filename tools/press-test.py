"""Exercise the portable typesetting workbench in an offline Chromium context."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import json,sys,time,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1]
D=R/'交付/排字台版'
O=R/'output/playwright/press';O.mkdir(exist_ok=True,parents=True)
site=D/'字里世界-双击离线展馆.html'
errors=[];external=[]
def snap(p,name):
 p.wait_for_timeout(270)
 p.screenshot(path=O/(name+'.png'),type='png')
def button(p,name):
 p.get_by_role('button',name=name,exact=True).first.click()
def start(b,width=1500,height=940):
 ctx=b.new_context(viewport={'width':width,'height':height},offline=True,reduced_motion='reduce',accept_downloads=True)
 p=ctx.new_page();p.set_default_timeout(10000)
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('request',lambda r:external.append(r.url) if r.url.startswith('http') else None)
 p.add_init_script("localStorage.setItem('flat','true')")
 p.goto(site.as_uri(),wait_until="domcontentloaded")
 return p
def open_city(p,name):
 button(p,'城市索引')
 p.locator('.modal.index input').fill(name)
 assert p.locator('.grid button b').first.inner_text().strip()==name,name
 p.locator('.grid button').first.click()
 p.locator('.trailer .outline').click()
 p.locator('.press .frame canvas').wait_for()
def drag(p,handle,dx,dy):
 pos=handle.bounding_box();x=pos['x']+pos['width']/2;y=pos['y']+pos['height']/2
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=9);p.mouse.up()
 p.wait_for_timeout(80)
def back(p):
 p.locator('.press .back').click()
 p.locator('.exhibit .back').click()
def measure(p):
 return p.locator('.frame canvas').evaluate('el=>{const b=el.getBoundingClientRect();return [b.width,b.height,el.width,el.height]}')
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--no-proxy-server','--mute-audio'])
 try:
  p=start(b);l=p.locator
  p.evaluate("""localStorage.setItem('type-atlas-press-v1-28', JSON.stringify({preset:1,paper:'#eeeeee',layers:[{id:'old',kind:'photo',name:'旧图版',image:'cma143873',x:0,y:0,w:800,h:1000,angle:0}]}))""")
  open_city(p,'香港')
  assert l('.press').get_attribute('data-city')=='28'
  assert not l('.sourceCard img').count()
  assert '香港' in l('.sourceCard').inner_text()
  assert l('.legacy').count()==1
  button(p,'图版')
  assert not l('.library img').count()
  button(p,'全部馆藏')
  assert l('.library img').count()==21
  button(p,'版式');button(p,'图版')
  assert not l('.library img').count()
  button(p,'版式')
  assert l('.thumbs span').all_text_contents()==['圆与方孔','中轴构字','正负形','缩小辨识']
  p.wait_for_timeout(560)
  for index in range(4):
   l('.thumbs button').nth(index).click()
   assert not l('.resources img').count()
   snap(p,'香港'+str(index))
  l('.thumbs button').first.click()
  p.evaluate("""window.fontChecks=0;const load=document.fonts.load.bind(document.fonts);document.fonts.load=(...args)=>{window.fontChecks++;return load(...args)};void 0""")
  p.get_by_label('方孔边长',exact=True).fill('112')
  assert p.get_by_label('宽',exact=True).first.input_value()=='112'
  p.get_by_label('方孔边长',exact=True).blur()
  p.keyboard.press('Control+z')
  assert p.get_by_label('宽',exact=True).first.input_value()=='130'
  with p.expect_download() as download:button(p,'导出旧稿 PNG')
  assert '旧稿' in download.value.suggested_filename
  assert p.evaluate("!!localStorage.getItem('type-atlas-press-v1-28')")
  l('.legacy').evaluate('el=>el.blur()')
  p.evaluate("localStorage.removeItem('type-atlas-press-v1-28')")
  back(p)
  open_city(p,'香港');snap(p,'香港新版')
  back(p)
  print('Hong Kong, 4 mark exercises, aperture, legacy draft OK',flush=True)
  if 'hk' in sys.argv:sys.exit(0)
  open_city(p,'苏黎世')
  p.wait_for_timeout(850);snap(p,'desktop')
  print('paper',measure(p),flush=True)
  button(p,'图版');assert l('.library button').count()==0;button(p,'全部馆藏');snap(p,'library')
  l('.library button').first.click();snap(p,'source')
  button(p,'关闭图版')
  button(p,'版式')
  if 'look' in sys.argv:
   for name in ['敦煌','美因茨','巴黎','魏玛','东京','墨西哥城','库比蒂诺','上海','圣保罗','南京']:
    back(p);open_city(p,name);snap(p,name)
   p.context.close();p=start(b,390,844);open_city(p,'苏黎世');p.wait_for_timeout(650);snap(p,'mobile')
   print('layout OK',errors,flush=True)
   sys.exit(0)
  assert measure(p)[0]>350
  get=lambda key:p.get_by_label(key,exact=True).first
  def val(key):return float(get(key).input_value())
  def tool(name):p.get_by_title(name,exact=True).first.click()
  x=val('X');y=val('Y')
  before=p.evaluate('window.fontChecks')
  drag(p,l('.bbox'),36,-26)
  assert p.evaluate('window.fontChecks')==before, 'moving a layer requested fonts'
  print('moved',x,val('X'),y,val('Y'),flush=True)
  assert abs(x-val('X'))>20
  p.keyboard.press('Control+z')
  assert val('X')==x
  p.keyboard.press('Control+Shift+z');assert val('X')!=x
  tool('撤销 Ctrl+Z')
  width=val('宽')
  drag(p,l('.bbox .se'),-60,-54)
  assert val('宽')<width
  drag(p,l('.bbox .rotate'),50,20)
  assert val('角度')!=0
  tool('水平居中');assert abs(val('X')*2+val('宽')-800)<1
  get('海报文字').fill('现代排版\n档案展')
  get('字体').select_option('4')
  get('字距').fill('4');get('字距').blur()
  tool('居中')
  tool('对齐网格 G')
  get('网格列数').select_option('12')
  tool('添加矩形')
  tool('复制图层 Ctrl+D')
  tool('下移');tool('置顶')
  tool('锁定图层')
  assert p.get_by_title('删除图层',exact=True).is_disabled()
  tool('解锁图层');tool('删除图层')
  button(p,'图层');assert l('.stack .current').count()==1
  l('.stack .current button').first.click()
  expect(l('.bbox')).to_have_count(0)
  l('.stack .current button').first.click()
  button(p,'图版')
  button(p,'全部馆藏')
  l('.worksearch').fill('包豪斯')
  l('.library button').first.click();button(p,'放入画布')
  assert l('.read').count()==1
  l('input[type=file]').set_input_files(str(R/'public/archive/nan3.jpg'))
  p.wait_for_timeout(350)
  button(p,'图层')
  print('layers',l('.stack .current').inner_text(),flush=True)
  assert 'nan3' in l('.stack .current').inner_text()
  tool('预览海报');expect(l('.bbox')).to_have_count(0)
  p.locator('.press .back').click()
  button(p,'版式');button(p,'空白');assert l('.bbox').count()==0
  tool('撤销 Ctrl+Z')
  tool('添加文字');get('海报文字').fill('回到纸上')
  l('textarea').blur()
  with p.expect_download() as download:button(p,'导出 PNG')
  dest=O/'export.png';download.value.save_as(dest)
  assert Image.open(dest).size==(1600,2000)
  p.reload(wait_until='domcontentloaded')
  open_city(p,'苏黎世');assert get('海报文字').input_value()=='回到纸上'
  print('History, transform, layers, artwork, upload, text, proof, PNG, draft restored',flush=True)
  back(p)
  button(p,'城市索引')
  names=l('.grid button b').all_text_contents()
  p.locator('.modal .x').click()
  assert len(names)==48
  scopes={}
  examples=[]
  ids={}
  for i,name in enumerate(names):
   open_city(p,name)
   assert measure(p)[0]>300 and l('.press .thumbs button').count()==4
   city=l('.press').get_attribute('data-city')
   assert city==l('.sourceCard').get_attribute('data-city') and l('.sourceCard small').inner_text().startswith(name+' ·'),name
   assert int(city) not in ids.values(),name
   ids[name]=int(city)
   assert len(set(l('.thumbs span').all_text_contents()))==4
   if 'proofs' in sys.argv:
    p.wait_for_function("""()=>[...document.querySelectorAll('.thumbs canvas')].every(c=>c.getContext('2d').getImageData(0,0,1,1).data[3])""")
    examples.append((int(city),name,l('.thumbs canvas').evaluate_all('els=>els.map(c=>c.toDataURL())')))
   button(p,'图版')
   assert all(n.get_attribute('data-city')==city for n in l('.library button').all()),name
   scopes[name]=l('.library img').evaluate_all("els=>els.map(i=>i.alt)")
   assert bool(scopes[name]) == bool(l('.sourceCard img').count())
   assert l('.press .frame canvas').evaluate('c=>c.getContext("2d").getImageData(50,50,1,1).data[3]')==255
   back(p)
   if i%8==7:print(i+1,'cities OK',flush=True)
  assert set(ids.values())==set(range(1,49)) and ids['柏林']==33 and ids['都柏林']==48
  assert sum(bool(works) for works in scopes.values())==12
  if examples:
   proof=p.context.new_page()
   proof.set_viewport_size({'width':1210,'height':1140})
   for n in range(4):
    page=sorted(examples)[n*12:n*12+12]
    html='<style>body{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;background:#999;font:13px sans-serif}img{width:133px;margin-right:4px}div{display:flex;align-items:center}span{writing-mode:vertical-rl;width:32px}</style>'
    for cid,title,samples in page:
     html+='<div><span>'+title+'</span>'+''.join('<img src="'+src+'">' for src in samples)+'</div>'
    proof.set_content(html)
    proof.screenshot(path=O/('proof'+str(n)+'.png'),type='png')
  p.context.close()
  p=start(b,390,844);open_city(p,'苏黎世');p.wait_for_timeout(400);snap(p,'mobile')
  assert measure(p)[0]>300
  tool('调整属性');get('海报文字').fill('新作')
  button(p,'完成')
  tool('选择版式');button(p,'空白');tool('添加文字');tool('调整属性')
  assert get('海报文字').input_value()
  button(p,'完成');p.context.close()
  assert not external and not errors
  print('Phone, 0 external requests and 0 script errors',flush=True)
  (O/'test.json').write_text(json.dumps(dict(sha256=hashlib.sha256(site.read_bytes()).hexdigest(),cities=names,cityIds=ids,variants=len(names)*4,courseImages=scopes,errors=errors,external=external),ensure_ascii=False),encoding='utf8')
 finally:
  print('errors',errors[:4],external[:2],flush=True)
  b.close()
