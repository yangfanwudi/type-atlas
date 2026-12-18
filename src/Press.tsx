import {memo,useEffect,useMemo,useRef,useState} from 'react'
import {ArrowLeft,ArrowUpRight,Play,Download,Undo2,Redo2,Eye,EyeOff,Lock,LockOpen,Trash2,Copy,ChevronUp,ChevronDown,RotateCcw,Type,Square,Circle,Triangle,ImagePlus,Grid2X2,Magnet,Minus,Plus,AlignLeft,AlignCenter,AlignRight,AlignHorizontalJustifyStart,AlignHorizontalJustifyCenter,AlignHorizontalJustifyEnd,AlignVerticalJustifyStart,AlignVerticalJustifyCenter,AlignVerticalJustifyEnd,Layers,BookOpen,LayoutTemplate,Scan,RotateCw,X,Maximize,Check,BringToFront,SendToBack,GalleryHorizontalEnd} from 'lucide-react'
import {study,layout,blank} from './studies'
import {byId,type City} from './collection'
import {library,paint,loadPaper,hit,element,uid,clamp,labels,names,isText,type Layer,type Kind,type Sheet,type Work} from './paper'
import './press.css'

const Sample=memo(function Sample({doc}:{doc:Sheet}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{let live=true;loadPaper([doc]).then(()=>{if(live&&ref.current)paint(ref.current,doc)});return()=>{live=false}},[doc])
 return <canvas ref={ref} width={256} height={320}/>
})
const kinds:Kind[]=['text','box','dot','triangle','rings','lines']
const icons=[Type,Square,Circle,Triangle,Scan,GalleryHorizontalEnd]
const primary=(d:Sheet)=>d.layers.find(v=>v.name==='方孔')??d.layers.find(v=>v.name==='主标题')??d.layers.at(-1)
const round=(n:number)=>Math.round(n*10)/10
const colors=['#151514','#fcfbf4','#ede2ca','#e24428','#efb924','#16744e','#1261ce','#533198','#de5386']
function NumberBox({label,value,change,min=-3000,max=3000,step=1}:{label:string,value:number,change:(x:number)=>void,min?:number,max?:number,step?:number}){
 const [text,set]=useState(String(round(value)))
 const focused=useRef(false)
 useEffect(()=>{if(!focused.current)set(String(round(value)))},[value])
 return <label className="num"><span>{label}</span><input aria-label={label} type="number" step={step} min={min} max={max} value={text}
 onFocus={e=>{focused.current=true;e.currentTarget.select()}} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}
 onChange={e=>{const v=e.target.value;set(v);if(v!==''&&Number.isFinite(+v))change(clamp(+v,min,max))}}
 onBlur={()=>{focused.current=false;set(String(round(value)))}}/></label>
}
function Ink({label,color,change}:{label:string;color:string;change:(v:string)=>void}){
 return <div className="inkrow"><label>{label}<input aria-label={label} type="color" value={color} onChange={e=>change(e.target.value)}/><small>{color.toUpperCase()}</small></label>
 <div>{colors.map(c=><button key={c} title={c} aria-label={label+c} onClick={()=>change(c)} style={{background:c}} className={c===color?'chosen':''}/>)}</div></div>
}
function readDraft(key:string):Sheet|undefined{
 try{const v=JSON.parse(localStorage.getItem(key)||'null');if(v&&Array.isArray(v.layers)&&v.paper&&v.layers.every((l:Layer)=>!l.image||library.some(w=>w.key===l.image)||/^data:image\/(png|jpeg|webp);base64,/.test(l.image)))return v as Sheet}catch{}
}
type Move={doc:Sheet;v:Layer;x:number;y:number;mode:string;cx:number;cy:number;rotation:number}
export function Press({city,back,resume}:{city:City;back:()=>void;resume?:()=>void}){
 const storage='type-atlas-press-v2-'+city.id
 const legacy=useMemo(()=>readDraft('type-atlas-press-v1-'+city.id),[city.id])
 const [doc,set]=useState<Sheet>(()=>{
  const draft=readDraft(storage)
  return draft&&[0,1,2,3,blank].includes(draft.preset)?draft:layout(city)
 })
 const [id,select]=useState(()=>{
  try{
   const selected=localStorage.getItem(storage+'-active')
   if(selected&&doc.layers.some(l=>l.id===selected))return selected
  }catch{}
  return primary(doc)?.id||''
 })
 useEffect(()=>{
  try{localStorage.setItem(storage+'-active',id)}catch{}
 },[storage,id])
 const [tab,choose]=useState(0),[cols,columns]=useState(city.id===5?12:6),[grid,showGrid]=useState(false),[snap,snapping]=useState(true)
 const [zoom,scale]=useState(1),[proof,preview]=useState(false),[hint,say]=useState(''),[saved,remember]=useState(true)
 const [view,inspect]=useState<Work|null>(null),[word,find]=useState('')
 const [mobile,panel]=useState(''),[guides,mark]=useState<(number|null)[]>([null,null])
 const prepared=useRef<Layer[]>([])
 const c=useRef<HTMLCanvasElement>(null),field=useRef<HTMLTextAreaElement>(null),input=useRef<HTMLInputElement>(null)
 const undo=useRef<Sheet[]>([]),redo=useRef<Sheet[]>([]),timer=useRef(0),batch=useRef({key:'',time:0})
 const gesture=useRef<Move|null>(null)
 const topic=useMemo(()=>study(city),[city])
 const presets=useMemo(()=>topic.names.map((_,i)=>layout(city,i)),[city,topic])
 const [all,showAll]=useState(false)
 const refWork=topic.works[0]
 const list=useMemo(()=>(all?library:topic.works).filter(w=>[byId(w.city).city,w.title,w.by,w.date,w.institution].join(' ').toLowerCase().includes(word.trim().toLowerCase())),[all,word,topic])
 const v=doc.layers.find(v=>v.id===id)
 const selectedWork=library.find(w=>w.key===v?.image)
 const message=(s:string)=>{clearTimeout(timer.current);say(s);timer.current=window.setTimeout(()=>say(''),2000)}
 const persist=(d:Sheet)=>{try{localStorage.setItem(storage,JSON.stringify(d));remember(true)}catch{remember(false)}}
 const commit=(d:Sheet,key='',base=doc)=>{
  if(d===base)return
  const t=performance.now()
  if(!key||batch.current.key!==key||t-batch.current.time>670){
   undo.current=[...undo.current.slice(-59),base]
  }
  batch.current={key,time:t};redo.current=[];set(d);persist(d)
 }
 const history=(forward=false)=>{
  const src=forward?redo:undo,dst=forward?undo:redo
  const d=src.current.pop()
  if(!d)return
  dst.current.push(doc);batch.current.key='';set(d);persist(d)
  if(!d.layers.some(l=>l.id===id))select(primary(d)?.id||'')
 }
 function replace(l:Layer,patch:Partial<Layer>,key=''){
  commit({...doc,layers:doc.layers.map(x=>x.id===l.id?{...x,...patch}:x)},key?l.id+key:'')
 }
 const update=(patch:Partial<Layer>,key='')=>{if(v&&!v.locked)replace(v,patch,key)}
 const add=(item:Layer)=>{commit({...doc,layers:[...doc.layers,item]});select(item.id);panel('')}
 const newObject=(kind:Kind)=>{
  const ink=['#181816','#151514','#233daa','#212f32','#171519','#131217'].includes(doc.paper)?'#fff9ed':'#181816'
  const text=kind==='text'
  add(element(kind,text?120:280,text?442:380,text?560:240,text?118:240,text?ink:'#d53924',text?{text:'双击改字',font:4,weight:720,size:94,align:1}:{count:8,stroke:7}))
 }
 const clone=()=>{if(v)add({...v,id:uid(),name:v.name+' 副本',x:v.x+18,y:v.y+18,locked:false,hidden:false})}
 const remove=()=>{
  if(!v||v.locked)return
  const at=doc.layers.indexOf(v),layers=doc.layers.filter(item=>item!==v)
  const next=layers.slice(0,at).reverse().find(item=>!item.hidden)??layers.slice(at).find(item=>!item.hidden)
  commit({...doc,layers});select(next?.id??'')
 }
 const order=(to:number)=>{
  if(!v||v.locked)return
  const next=doc.layers.filter(x=>x!==v);next.splice(clamp(to,0,next.length),0,v);commit({...doc,layers:next})
 }
 const apply=(n:number)=>{
  if(n===blank&&doc.layers.length)message('已换白纸，撤销可恢复')
  const next=layout(city,n)
  commit(next);select(primary(next)?.id||'');panel('')
 }
 const addPhoto=async(image:string,title:string)=>{
  const key=library.find(w=>w.key===image)
  const img=new Image();img.src=key?.file||image
  try{await img.decode()}catch{message('图片无法打开，请换一张 JPG 或 PNG');return}
  const ratio=Math.min(590/img.width,705/img.height)
  const w=Math.round(img.width*ratio),h=Math.round(img.height*ratio)
  add(element('photo',(800-w)/2,(1000-h)/2,w,h,'#121212',{name:title,image,fit:'contain',focus:50}))
  inspect(null)
 }
 const local=(f?:File)=>{
  if(!f)return
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>16000000){message('请选择小于 16 MB 的 JPG、PNG 或 WebP');return}
  const reader=new FileReader();reader.onload=()=>addPhoto(String(reader.result),f.name);reader.readAsDataURL(f)
 }
 const changeZoom=(x:number)=>scale(clamp(Math.round(x*100)/100,.5,2.5))
 const align=(j:number)=>{if(v)update(j<3?{x:(800-v.w)*j/2}:{y:(1000-v.h)*(j-3)/2})}
 useEffect(()=>{
  let active=true,frame=0
  const previous=prepared.current
  const assets=doc.layers.filter(l=>l.image||l.text)
  const ready=previous.length===assets.length&&assets.every((l,i)=>{
   const p=previous[i]
   return l===p||(l.font===p.font&&l.text===p.text&&l.image===p.image)
  })
  const schedule=()=>{
   if(!active)return
   prepared.current=assets
   frame=requestAnimationFrame(()=>{if(c.current)paint(c.current,doc)})
  }
  if(ready)schedule()
  else loadPaper([doc]).then(schedule)
  return()=>{active=false;cancelAnimationFrame(frame)}
 },[doc])
 const save=async(sheet=doc)=>{
  const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=2000
  await loadPaper([sheet]);paint(canvas,sheet)
  canvas.toBlob(blob=>{
   if(!blob){message('导出失败');return}
   const url=URL.createObjectURL(blob),a=document.createElement('a')
   a.href=url;a.download=city.city+'-'+(sheet===legacy?'旧稿':topic.names[sheet.preset]??'空白')+'-试排.png';a.click()
   setTimeout(()=>URL.revokeObjectURL(url),5000);message('已导出 1600 × 2000 PNG')
  })
 }
 function editText(){
  if(!v||!isText(v)||v.locked)return
  panel('right');requestAnimationFrame(()=>{field.current?.focus();field.current?.select()})
 }
 useEffect(()=>{
  const press=(e:KeyboardEvent)=>{
   if(e.isComposing)return
   const target=e.target as HTMLElement
   if(e.key==='Escape'){
    e.preventDefault()
    if(view)inspect(null)
    else if(proof)preview(false)
    else if(mobile)panel('')
    else if(target.matches('input,textarea,select'))target.blur()
    else if(id)select('')
    else back()
    return
   }
   if(view||proof||target.matches('input,textarea,select'))return
   const meta=e.ctrlKey||e.metaKey
   const key=e.key.toLowerCase()
   if(meta&&['z','y','d','s'].includes(key)){
    e.preventDefault()
    if(key==='d')clone()
    else if(key==='s')save()
    else history(e.shiftKey||key==='y')
    return
   }
   if(meta||e.altKey)return
   if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove()}
   if(key==='t')newObject('text')
   if(key==='g')showGrid(!grid)
   if(key==='enter'&&!target.closest('button'))editText()
   if(v&&e.key.startsWith('Arrow')){
    const amount=e.shiftKey?10:1;e.preventDefault()
    update({x:v.x+(key==='arrowleft'?-amount:key==='arrowright'?amount:0),y:v.y+(key==='arrowup'?-amount:key==='arrowdown'?amount:0)},'move')
   }
  }
  window.addEventListener('keydown',press)
  return()=>window.removeEventListener('keydown',press)
 })
 function point(e:React.PointerEvent){
  const box=c.current!.getBoundingClientRect()
  return [(e.clientX-box.left)*800/box.width,(e.clientY-box.top)*1000/box.height]
 }
 function begin(e:React.PointerEvent,mode='move'){
  if(proof||e.button!==0)return
  e.preventDefault();e.stopPropagation();panel('')
  const [x,y]=point(e)
  const l=mode==='move'?[...doc.layers].reverse().find(item=>hit(item,x,y)):v
  select(l?.id||'')
  if(!l||l.locked)return
  const cx=l.x+l.w/2,cy=l.y+l.h/2
  gesture.current={doc,v:l,x,y,cx,cy,rotation:Math.atan2(y-cy,x-cx),mode}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e:React.PointerEvent){
  const g=gesture.current
  if(!g)return
  const [x,y]=point(e),{cx,cy,mode,v:l}=g,dx=x-g.x,dy=y-g.y
  const patch:Partial<Layer>={}
  if(mode==='move'){
   const guides:(number|null)[]=[null,null]
   const shift=(a:number,axis:0|1)=>{
    if(!snap||e.altKey)return a
    const W=axis?1000:800,size=axis?l.h:l.w
    const lines=[0,40,W/2,W-40,W]
    if(grid)for(let j=0;j<=cols;j++)lines.push(40+(W-80)*j/cols)
    for(const peer of g.doc.layers){
     if(peer===l||peer.hidden)continue
     const p=axis?peer.y:peer.x,s=axis?peer.h:peer.w
     lines.push(p,p+s/2,p+s)
    }
    let nearest=5/zoom,offset=0
    for(const line of lines)for(const off of [0,size/2,size]){
     const d=line-(a+off)
     if(Math.abs(d)<nearest){nearest=Math.abs(d);offset=d;guides[axis]=line}
    }
    return a+offset
   }
   patch.x=round(clamp(shift(l.x+dx,0),-l.w+12,788));patch.y=round(clamp(shift(l.y+dy,1),-l.h+12,988));mark(guides)
  }else if(mode==='rotate'){
   let a=l.angle+(Math.atan2(y-cy,x-cx)-g.rotation)*180/Math.PI
   const multiple=Math.round(a/15)*15
   if(e.shiftKey||(snap&&!e.altKey&&Math.abs(a-multiple)<3))a=multiple
   patch.angle=round(((a%360+540)%360)-180)
  }else{
   const rot=l.angle*Math.PI/180,cos=Math.cos(rot),sin=Math.sin(rot)
   const cornerX=mode.includes('e')?1:-1,cornerY=mode.includes('s')?1:-1
   let w=clamp(l.w+cornerX*(dx*cos+dy*sin),12,2400),h=clamp(l.h+cornerY*(dy*cos-dx*sin),12,2400)
   const uniform=e.shiftKey||(!e.altKey&&(isText(l)||l.kind==='photo'||l.kind==='dot'||l.kind==='rings'||l.name==='方孔'))
   if(uniform){
    const f=clamp(Math.abs(w/l.w-1)>Math.abs(h/l.h-1)?w/l.w:h/l.h,12/Math.min(l.w,l.h),2400/Math.max(l.w,l.h))
    w=l.w*f;h=l.h*f
    if(l.size)patch.size=round(clamp(l.size*f,6,1200))
    if(l.space)patch.space=round(l.space*f)
   }
   const u=(w-l.w)*cornerX/2,b=(h-l.h)*cornerY/2
   patch.x=round(cx+u*cos-b*sin-w/2);patch.y=round(cy+u*sin+b*cos-h/2)
   patch.w=round(w);patch.h=round(h)
  }
  set({...g.doc,layers:g.doc.layers.map(item=>item===l?{...l,...patch}:item)})
 }
 function end(){
  const g=gesture.current;gesture.current=null;mark([null,null])
  if(g&&g.doc!==doc)commit(doc,'',g.doc)
 }
 const grab={onPointerMove:move,onLostPointerCapture:end}
 const controls=(['x','y','w','h'] as const).map((k,i)=>v&&<NumberBox key={k} label={['X','Y','宽','高'][i]} min={i<2?-2400:2} max={2400} value={v[k]} change={n=>update({[k]:n},k)}/>)

 const index=v?doc.layers.indexOf(v):-1
 const layers=<div className="stack">
  {[...doc.layers].reverse().map(l=><div key={l.id} className={l===v?'current':''}>
   <button title={l.hidden?'显示':'隐藏'} onClick={()=>replace(l,{hidden:!l.hidden})}>{l.hidden?<EyeOff/>:<Eye/>}</button>
   <button className="layer" onClick={()=>{select(l.id);panel('')}}><i style={{background:l.kind==='photo'?'transparent':l.color}}/>{l.text?.replaceAll('\n',' ')||l.name}</button>
   <button title={l.locked?'解锁':'锁定'} onClick={()=>replace(l,{locked:!l.locked})}>{l.locked?<Lock/>:<LockOpen/>}</button>
  </div>)}
  {!doc.layers.length&&<p>从工具栏添加文字或图像。</p>}
 </div>
 return <div className={'press '+(proof?'proof ':'')+(mobile?'drawer-'+mobile:'')} aria-label="排字台" data-city={city.id}>
  <header>
   <button className="back" onClick={proof?()=>preview(false):back}><ArrowLeft/>{proof?'继续编辑':'返回城市'}</button>
   <b>排字台</b><span className="where">{city.city}　/　{city.style}</span>
   <small className="sync">{saved?'草稿保存在本机':'存储已满，请先导出'}</small>
   {!proof&&<><button title="撤销 Ctrl+Z" disabled={!undo.current.length} onClick={()=>history()}><Undo2/></button>
    <button title="重做 Ctrl+Shift+Z" disabled={!redo.current.length} onClick={()=>history(true)}><Redo2/></button>
    <button title="预览海报" onClick={()=>{panel('');preview(true)}}><Eye/><span>预览</span></button></>}
   {resume&&<button title="继续故事" onClick={resume}><Play/><span>继续故事</span></button>}
   <button className="export" onClick={()=>save()}><Download/> 导出 PNG</button>
  </header>
  <div className="desk">
   <aside className="resources">
    <div className="tabs">{['版式','图版','图层'].map((t,i)=><button key={t} aria-selected={i===tab} onClick={()=>{choose(i);showAll(false);find('')}}>{t}</button>)}</div>
    {tab===0?<div className="shelf">
      <div className="shelfTitle"><strong>{city.city} · {city.style}</strong><button onClick={()=>apply(blank)} title="空白纸"><Plus/> 空白</button></div>
      <div className="thumbs">{presets.map(d=><button key={d.preset} aria-pressed={d.preset===doc.preset} onClick={()=>apply(d.preset)}>
       <Sample doc={d}/><span>{topic.names[d.preset]}{doc.preset===d.preset&&<Check/>}</span></button>)}</div>
      <div className="studyNote"><strong>试一试</strong>{topic.lesson}</div>
      {legacy&&<button className="legacy" onClick={()=>save(legacy)}><Download/>导出旧稿 PNG</button>}
    </div>:tab===1?<div className="shelf">
      <div className="scope">{['本课图版','全部馆藏'].map((name,i)=><button key={name} aria-pressed={all===!!i} onClick={()=>{showAll(!!i);find('')}}>{name}</button>)}</div>
      {(all||refWork)&&<input className="worksearch" value={word} onChange={e=>find(e.target.value)} placeholder="城市、作者、题名或年代" aria-label="搜索开放图版"/>}
      <div className="shelfTitle">开放图版　{list.length}<button onClick={()=>input.current?.click()}>本地导入</button></div>
      {!all&&!refWork?<div className="studyNote"><strong>{city.city} · {city.style}</strong>本课用文字和图形练习，暂未收录对应的开放图版。你可以导入自己的图片。</div>:<>
       <div className="thumbs library">{list.map(w=><button key={w.key} data-city={w.city} onClick={()=>inspect(w)}><img src={w.file} alt={w.title}/><span>{w.title}</span><small>{byId(w.city).city} · {w.date}</small></button>)}</div>
       {!list.length&&<button onClick={()=>find('')}>未找到，清空搜索</button>}
      </>}
    </div>:<div className="shelf"><div className="shelfTitle">图层顺序　{doc.layers.length}</div>{layers}</div>}
    {refWork?<button className="sourceCard" title="放大查看真实图版" data-city={refWork.city} onClick={()=>inspect(refWork)}>
     <img src={refWork.file} alt=""/><span><small>{city.city} · 本课图版 · {refWork.date}</small><b>{refWork.title}</b></span><Maximize/>
    </button>:<a className="sourceCard" href={city.source} target="_blank" rel="noreferrer" title={city.artist+' · 联网查看资料'} data-city={city.id}>
     <BookOpen/><span><small>{city.city} · {city.date} · 作品资料</small><b>{city.work}</b></span><ArrowUpRight/>
    </a>}
   </aside>
   <div className="workarea">
    <div className="toolstrip">
     <button className="drawer-open" onClick={()=>panel(mobile==='left'?'':'left')} title="选择版式"><LayoutTemplate/></button>
     {icons.map((Icon,i)=><button key={i} title={'添加'+labels[kinds[i]]} aria-label={'添加'+labels[kinds[i]]} onClick={()=>newObject(kinds[i])}><Icon/>{i===0&&<span>文字</span>}</button>)}
     <button onClick={()=>input.current?.click()} title="添加本地图片"><ImagePlus/></button>
     <input type="file" hidden ref={input} accept="image/jpeg,image/png,image/webp" onChange={e=>{local(e.target.files?.[0]);e.target.value=''}}/>
     <i/>
     <button title="对齐网格 G" aria-pressed={grid} onClick={()=>showGrid(!grid)}><Grid2X2/></button>
     <button title="智能吸附 · 按住 Alt 暂停" aria-pressed={snap} onClick={()=>snapping(!snap)}><Magnet/></button>
     <button className="drawer-open" onClick={()=>panel(mobile==='right'?'':'right')} title="调整属性"><Layers/></button>
    </div>
    <div className="pasteboard" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();local(e.dataTransfer.files[0])}} onPointerDown={e=>{if(e.target===e.currentTarget){select('');panel('')}}}>
     <div className="frame" style={{'--zoom':proof?1:zoom} as React.CSSProperties}>
      <canvas width="1600" height="2000" aria-label="海报画布" ref={c} onPointerDown={e=>begin(e)} {...grab} onDoubleClick={editText}/>
      {grid&&!proof&&<div className="raster" style={{backgroundSize:(100/cols)+'% '+(100/cols)+'%'}}/>}
      {!proof&&v&&!v.hidden&&<div className={'bbox'+(v.locked?' locked':'')} style={{left:v.x/8+'%',top:v.y/10+'%',width:v.w/8+'%',height:v.h/10+'%',transform:'rotate('+v.angle+'deg)'}}>
       {!v.locked&&['nw','ne','sw','se','rotate'].map(a=><button title={a==='rotate'?'旋转':'缩放'} className={a} onPointerDown={e=>begin(e,a)} {...grab} key={a}>{a==='rotate'?<RotateCw/>:null}</button>)}
      </div>}
      {guides[0]!=null&&<i className="vx" style={{left:guides[0]/8+'%'}}/>}
      {guides[1]!=null&&<i className="hy" style={{top:guides[1]/10+'%'}}/>}
     </div>
    </div>
    <div className="status"><small>1600 × 2000 px</small><span>{v?.locked?'图层已锁定':v&&isText(v)?'双击改字　·　拖动四角缩放':'拖动排版　·　方向键微调'}</span>
     <button title="缩小" onClick={()=>changeZoom(zoom-.1)}><Minus/></button><button onClick={()=>scale(1)} title="适合窗口">{Math.round(zoom*100)}%</button><button title="放大" onClick={()=>changeZoom(zoom+.1)}><Plus/></button>
    </div>
   </div>
   <aside className="inspector">
    <div className="propHead"><b>{v?v.name==='方孔'?'方孔':labels[v.kind]:'纸张'}</b>
     {v&&<>
      <button title="复制图层 Ctrl+D" onClick={clone}><Copy/></button>
      <button title={v.locked?'解锁图层':'锁定图层'} onClick={()=>replace(v,{locked:!v.locked})}>{v.locked?<Lock/>:<LockOpen/>}</button>
      <button title="删除图层" disabled={v.locked} onClick={remove}><Trash2/></button></>}
    </div>
    {v&&<fieldset disabled={v.locked}>
     {v.locked&&<p>解锁后可以更改这个图层。</p>}
     {v.name==='方孔'&&<section className="counter"><label>方孔边长 <output>{round(v.w)}</output>
      <input aria-label="方孔边长" type="range" min="4" max="310" value={v.w} onChange={e=>{
       const size=+e.target.value
       update({x:v.x+(v.w-size)/2,y:v.y+(v.h-size)/2,w:size,h:size},'opening')
      }}/></label></section>}
     {isText(v)&&<section>
      <textarea ref={field} rows={2} maxLength={300} aria-label="海报文字" value={v.text??''} onChange={e=>update({text:e.target.value},'text')}/>
      <div className="fieldpair"><select aria-label="字体" value={v.font??0} onChange={e=>update({font:+e.target.value})}>{names.map((f,i)=><option key={f} value={i}>{f}</option>)}</select>
       <select aria-label="字重" value={v.weight??700} onChange={e=>update({weight:+e.target.value})}>{[...new Set([300,400,500,600,700,800,900,v.weight??700])].sort((x,y)=>x-y).map(w=><option key={w}>{w}</option>)}</select>
      </div>
      <div className="nums">
       <NumberBox label="字号" min={6} max={1200} value={v.size??60} change={size=>{
        const ratio=size/(v.size||60)
        update({size,w:clamp(v.w*ratio,8,2400),h:clamp(v.h*ratio,8,2400)},'size')
       }}/>
       <NumberBox label="字距" min={-20} max={100} value={v.space??0} change={space=>update({space},'space')}/>
       <NumberBox label="行高" min={.6} max={3} step={.05} value={v.leading??1.06} change={leading=>update({leading},'leading')}/>
       <select aria-label="文字形式" value={v.kind} onChange={e=>update({kind:e.target.value as Kind,count:undefined,stroke:undefined})}><option value="text">实心</option><option value="outline">轮廓</option><option value="pixel">点阵</option></select>
      </div>
      <div className="rowbtn">{[AlignLeft,AlignCenter,AlignRight].map((Icon,i)=><button key={i} title={['左对齐','居中','右对齐'][i]} aria-pressed={(v.align??0)===i} onClick={()=>update({align:i})}><Icon/></button>)}
       <button title="斜体" aria-pressed={!!v.italic} onClick={()=>update({italic:!v.italic})}><em>I</em></button>
       <button title="横竖排切换" aria-pressed={!!v.vertical} onClick={()=>update({vertical:!v.vertical,w:v.h,h:v.w})}>竖</button>
      </div>
     </section>}
     {v.kind==='photo'&&<section>
      {selectedWork&&<button className="read" onClick={()=>inspect(selectedWork)}><BookOpen/>{selectedWork.title} ↗</button>}
      <div className="rowbtn"><button aria-pressed={v.fit==='contain'} onClick={()=>update({fit:'contain'})}>完整</button><button aria-pressed={v.fit==='cover'} onClick={()=>update({fit:'cover'})}>铺满</button></div>
      {v.fit==='cover'&&<label>取景位置<input aria-label="取景位置" type="range" min={0} max={100} value={v.focus??50} onChange={e=>update({focus:+e.target.value},'focus')}/></label>}
     </section>}
     {['rings','lines','pixel','outline'].includes(v.kind)&&<section><div className="nums">
      <NumberBox label={v.kind==='pixel'?'密度':'重复'} min={v.kind==='pixel'?6:1} max={v.kind==='pixel'?100:40} value={v.count??(v.kind==='pixel'?20:v.kind==='outline'?5:8)} change={count=>update({count},'count')}/>
      {v.kind!=='pixel'&&<NumberBox label="线宽" min={.5} max={50} value={v.stroke??4} change={stroke=>update({stroke},'stroke')}/>}
     </div></section>}
     {v.kind!=='photo'&&<section><Ink label="油墨" color={v.color} change={color=>update({color},'color')}/></section>}
     <section>
      <h4>位置与尺寸</h4>
      <div className="rowbtn">{[AlignHorizontalJustifyStart,AlignHorizontalJustifyCenter,AlignHorizontalJustifyEnd,AlignVerticalJustifyStart,AlignVerticalJustifyCenter,AlignVerticalJustifyEnd].map((Icon,i)=><button key={i} title={['靠左','水平居中','靠右','靠上','垂直居中','靠下'][i]} onClick={()=>align(i)}><Icon/></button>)}</div>
      <div className="nums">{controls}
       <NumberBox label="角度" min={-360} max={360} value={v.angle} change={angle=>update({angle},'angle')}/>
       <NumberBox label="不透明度" min={0} max={100} value={v.opacity??100} change={opacity=>update({opacity},'opacity')}/>
      </div>
      <div className="rowbtn"><button title="置顶" disabled={index===doc.layers.length-1} onClick={()=>order(doc.layers.length)}><BringToFront/></button>
       <button title="上移" disabled={index===doc.layers.length-1} onClick={()=>order(index+1)}><ChevronUp/> 上移</button>
       <button title="下移" disabled={index===0} onClick={()=>order(index-1)}><ChevronDown/> 下移</button>
       <button title="置底" disabled={index===0} onClick={()=>order(0)}><SendToBack/></button>
      </div>
     </section>
    </fieldset>}
    <section><Ink label="纸色" color={doc.paper} change={paper=>commit({...doc,paper},'paper')}/>
     <div className="cols"><button onClick={()=>showGrid(!grid)} aria-pressed={grid}><Grid2X2/>辅助网格</button><select aria-label="网格列数" value={cols} onChange={e=>{columns(+e.target.value);showGrid(true)}}>{[2,3,4,6,8,10,12,16].map(k=><option key={k} value={k}>{k} 列</option>)}</select></div>
     <button className="resetDoc" onClick={()=>apply(doc.preset)}><RotateCcw/> 重置当前版式</button>
    </section>
    {!v&&<section><h4>图层</h4>{layers}</section>}
   </aside>
   {mobile&&<button className="closeDrawer" onClick={()=>panel('')}><X/> 完成</button>}
  </div>
  {hint&&<div role="status" className="snack">{hint}</div>}
  {view&&<div className="reader" role="dialog" aria-label="查看馆藏图版" onClick={e=>{if(e.currentTarget===e.target)inspect(null)}}>
    <div><button className="escape" aria-label="关闭图版" onClick={()=>inspect(null)}><X/></button>
     <figure><img src={view.file} alt={view.title}/></figure>
     <article><small>{view.institution}</small><h2>{view.title}</h2><p>{view.by}<br/>{byId(view.city).city} · {view.date}</p>
      <p>图像标注　{view.license}</p>
      <a href={view.href} rel="noreferrer" target="_blank">核对图版与权利说明 <ArrowUpRight/></a>
      <button className="usework" onClick={()=>addPhoto(view.key,view.title)}><Plus/> 放入画布</button>
     </article>
    </div>
  </div>}
 </div>
}
