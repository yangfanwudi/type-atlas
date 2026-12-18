import React,{useEffect,useMemo,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Play,Maximize,Compass,Plus,Minus,RotateCcw,ArrowUpRight,Search,X,Settings2,MoveHorizontal,MapPin,ChevronRight,Globe2} from 'lucide-react'
import {Workshop} from './Workshop'
import {Planet} from './Planet'
import {cities,stops,regions,byId,type City} from './collection'
import {Poster,Exhibit} from './Exhibit'
import {Browse,CityPreview,QuickFind,inScope,matching,type Scope} from './Atlas'
import {Player,full} from './Player'
import {begin,format,preloadFilm} from './film'
import './fonts.css'
import './style.css'
import './studio.css'
import story from './story.json'
const years=[868,1455,1889,1923,1957,1962,1967,1984,2016]
const labels=['敦煌','美因茨','巴黎','魏玛','苏黎世','东京','墨西哥城','库比蒂诺','里约']
const milestoneCity=(j:number)=>j<8?stops[j]:byId(45)
function toYear(x:number){const s=Math.min(7,Math.floor(x));return Math.round(years[s]+(years[s+1]-years[s])*(x-s))}
function nearestTick(c:City|null){
 if(!c)return -1
 if(c.id<=8)return c.id-1
 if(c.id===45)return 8
 let best=0
 for(let j=1;j<years.length;j++)if(Math.abs(years[j]-c.year)<Math.abs(years[best]-c.year))best=j
 return best
}
function loadSaved():number[]{
 try{
  const raw=JSON.parse(localStorage.getItem('type-saved')||'[]')
  return Array.isArray(raw)?raw.filter((n):n is number=>typeof n==='number'&&n>=1&&n<=48):[]
 }catch{return []}
}
function distance(c:City,loc:number[]){
 const v=Math.PI/180,dy=(loc[0]-c.lat)*v/2,dx=(loc[1]-c.lng)*v/2
 return Math.round(12742*Math.asin(Math.min(1,Math.sqrt(Math.sin(dy)**2+Math.cos(loc[0]*v)*Math.cos(c.lat*v)*Math.sin(dx)**2))))
}
import {Playhead} from './clock'
import voiced from './voiced.json'
const media=new Playhead()
const texts=['展馆首页','自由探索','城市索引','关于展馆']
const chapterTitles=story.map(s=>String(s[1]??''))
function Stars(){
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const c=canvas.current!.getContext('2d')!
  let seed=83;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<1800;i++){
   const x=rand()*2000,y=rand()*1260
   c.fillStyle='rgba(200,221,255,'+(rand()**2*.62+.12)+')';c.beginPath();c.arc(x,y,rand()**4*1.35+.4,0,Math.PI*2);c.fill()
   if(i%80===0){c.fillRect(x-5,y,10,.65);c.fillRect(x,y-5,.65,10)}
  }
 },[])
 return <canvas className="stars" ref={canvas} width="2000" height="1260"/>
}
function App(){
 const [explore,map]=useState(false),[film,watch]=useState(false),[quick,setQuick]=useState(false)
 const [section,page]=useState(''),[term,search]=useState(''),[region,filter]=useState(''),[scope,scopeTo]=useState<Scope>(''),[period,scrub]=useState(8)
 const [saved,setSaved]=useState<number[]>(loadSaved)
 const [geo,near]=useState<number[]|null>(null),[zoom,z]=useState(0),[reset,key]=useState(0)
 const [city,select]=useState<City|null>(null),[chosen,choose]=useState<City|null>(null),[focus,fly]=useState<City|null>(null)
 const [hot,setHot]=useState<City|null>(null),[aim,setAim]=useState<City|null>(null),[startLab,setStartLab]=useState(false)
 const [room,rememberRoom]=useState(0),fromRoom=useRef(false)
 const [resume,keep]=useState(false),[bonus,setBonus]=useState(localStorage['type-extra']==='true'),[flat,F]=useState(localStorage.flat==='true')
 const [reduced,R]=useState(localStorage.reduced?localStorage.reduced==='true':matchMedia('(prefers-reduced-motion: reduce)').matches)
 const later=useRef(0),[past,save]=useState(Number(localStorage.getItem('type-time'))||0)
 const maxYear=toYear(period)
 const matches=useMemo(()=>matching(cities,term,region),[term,region])
 const dated=useMemo(()=>matches.filter(c=>c.year<=maxYear),[matches,maxYear])
 const counts=useMemo<Record<Scope,number>>(()=>({
  '':dated.length,
  main:dated.filter(c=>c.id<=8).length,
  short:dated.filter(c=>c.id>8&&c.id<=24).length,
  more:dated.filter(c=>c.id>24).length,
  saved:dated.filter(c=>saved.includes(c.id)).length
 }),[dated,saved])
 const shown=useMemo(()=>explore?dated.filter(c=>inScope(c,scope,saved)):cities,[dated,scope,saved,explore])
 const filtered=!!(term.trim()||region||scope||period<8)
 useEffect(()=>{
  if(explore&&chosen&&!shown.includes(chosen)){choose(null);fly(null)}
 },[explore,shown,chosen])
 const clear=()=>{search('');filter('');scopeTo('');scrub(8);near(null)}
 function mark(c:City){
  clearTimeout(later.current);near(null);page('');setQuick(false)
  if(!explore)map(true)
  choose(c);fly(c)
 }
 function pickPin(c:City){
  if(explore&&chosen===c){visit(c);return}
  mark(c)
 }
 function visit(c:City,toLab=false){
  clearTimeout(later.current);near(null);page('');setQuick(false);setStartLab(toLab);fly(c)
  if(toLab||city||film||flat||reduced||chosen===c)select(c)
  else later.current=window.setTimeout(()=>select(c),740)
 }
 function toggleSave(c:City){
  const exists=saved.includes(c.id)
  const next=exists?saved.filter(id=>id!==c.id):[...saved,c.id]
  setSaved(next);try{localStorage.setItem('type-saved',JSON.stringify(next))}catch{}
  if(exists&&scope==='saved'&&chosen===c){
   const rest=shown.filter(item=>item!==c)
   if(rest.length){const idx=shown.indexOf(c);const target=rest[idx%rest.length];choose(target);fly(target)}
   else{choose(null);fly(null)}
  }
 }
 function stepCity(dir:number){
  const pool=shown.length?shown:cities
  if(!pool.length)return
  const idx=chosen?pool.indexOf(chosen):-1
  const next=pool[(idx+dir+pool.length)%pool.length]
  near(null);choose(next);fly(next)
 }
 function lucky(){
  const pool=shown.length?shown:cities
  if(!pool.length)return
  const choices=pool.length>1&&chosen?pool.filter(c=>c!==chosen):pool
  const next=choices[Math.floor(Math.random()*choices.length)]
  mark(next)
 }
 const resumeFilm=()=>start(past,bonus)
 const closeCity=()=>{
  select(null);setStartLab(false)
  if(fromRoom.current){fly(null);key(n=>n+1);page('room');fromRoom.current=false;return}
  if(explore&&chosen){fly(chosen);return}
  fly(null);key(n=>n+1)
 }
 const settings=()=>page(section==='settings'?'':'settings')
 function nav(i:number){
  clearTimeout(later.current);near(null);setQuick(false);setHot(null)
  if(i<2){map(!!i);choose(null);fly(null);setAim(null);clear();page('');key(n=>n+1)}
  else{if(i===2){search('');filter('')}page(['','','index','about'][i])}
 }
 function start(t=0,short=false){
  fromRoom.current=false
  media.limit=short?288:240;setBonus(short)
  clearTimeout(later.current);setQuick(false);page('');select(null);fly(null);keep(false);watch(true)
  media.currentTime=t
 }
 function exitFilm(visitId?:number){
  media.pause();const at=media.currentTime>=media.limit-.1?0:media.currentTime
  save(at);localStorage.setItem('type-time',String(at));watch(false)
  if(visitId!==undefined){keep(true);map(true);clear();if(visitId){const target=byId(visitId);choose(target);visit(target)}}
 }
 const playCity=(c:City)=>c.id>8?start(18*(c.id-9),true):start(begin(c.id))
 const magnify=(direction:number)=>z(old=>direction*(Math.abs(old)+1))
 useEffect(()=>{const id=window.setTimeout(()=>preloadFilm().catch(()=>{}),1300);return()=>clearTimeout(id)},[])
 useEffect(()=>{
  const listen=(e:KeyboardEvent)=>{
   if(city||film)return
   if(e.key==='Escape'){
    clearTimeout(later.current)
    if(quick){setQuick(false);return}
    if(section){page('');return}
    if(geo){near(null);return}
    if(chosen){choose(null);fly(null);return}
    fly(null);nav(0);return
   }
   if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLTextAreaElement)return
   if(e.key==='/'){e.preventDefault();page('');setQuick(true);return}
   if(explore&&chosen&&!section&&!quick&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
    e.preventDefault();stepCity(e.key==='ArrowLeft'?-1:1);return
   }
   if(e.key.toLowerCase()==='f')full()
   if(e.key==='+')magnify(1);if(e.key==='-')magnify(-1)
  }
  window.addEventListener('keydown',listen);return()=>window.removeEventListener('keydown',listen)
 })
 const activeSpot=!explore?(hot||aim):hot||chosen
 const litTick=nearestTick(activeSpot)
 const homeCard=!explore?(hot||aim||stops[0]):null
 return <main className={(explore?'explore ':'')+(explore&&chosen?'peeking ':'')+(reduced?'reduced ':'')+(flat?'twod':'')}>
  <div className="studio"/><Stars/>
  <div className="space" inert={!!(city||film||section||quick)}>
  <Planet shown={shown} sleep={!!(city||film||section||quick)} onPick={pickPin} focus={focus} hot={hot} aim={!explore?aim:null} onHover={setHot} near={loc=>{near(loc)}} explore={explore} reduced={reduced} flat={flat} zoom={zoom} reset={reset}/>
  <header className="top">
   <button className="brand" onClick={()=>nav(0)}>TYPE ATLAS <b>字里世界</b></button>
   <div className="headrule"/><nav>{texts.map((s,i)=><button className={(section===['','','index','about'][i]&&(i>1||(!section&&i===Number(explore))))?'active':''} key={i} onClick={()=>nav(i)}>{s}</button>)}<button className="openroom" onClick={()=>page('room')}>印刷工坊</button></nav>
   <div className="tools">
    <button className="topsearch" title="快速查找城市 /" aria-label="打开搜索" onClick={()=>{page('');setQuick(true)}}><Search/><span>搜索 48 座城市</span><kbd>/</kbd></button>
    <button aria-label="显示设置" title="显示设置" onClick={settings}><Settings2/></button>
    <button aria-label="全屏" title="全屏 F" onClick={full}><Maximize/></button>
   </div>
  </header>
  {!explore?<section className="hero">
   <div className="kicker">TYPE ATLAS <i/> 世界平面设计史</div>
   <h1>字里世界</h1>
   <div className="ital">A World of Type</div>
   <p>从敦煌的长卷，到屏幕上的像素。<br/>转动地球，读一读 48 座城市的设计故事。</p>
   <div className="actions"><button className="primary" onClick={()=>start()}><Play fill="currentColor" strokeWidth={1.2}/>开始故事<small>4:00</small></button><button className="outline" onClick={()=>nav(1)}><Compass/>自由探索</button></div>
   {past>1&&<button className="continue" onClick={resumeFilm}>{bonus?"短片":"主片"} · {format(past)} 继续播放 <ChevronRight/></button>}</section>:null}
  {!explore?<aside className="series" onPointerLeave={()=>setHot(null)}>
    <div className="seriestop"><span>故事目录</span><i/><small>08 章 · 中文旁白</small></div>
    {stops.map(c=><button key={c.id} className={hot?.id===c.id||aim?.id===c.id?'lit':''} onPointerEnter={()=>{setHot(c);setAim(c)}} onFocus={()=>{setHot(c);setAim(c)}} onBlur={()=>setHot(null)} onClick={()=>start(begin(c.id))} title={'播放第 '+c.id+' 章 · '+c.city}><small>0{c.id}</small><strong>{story[c.id][1]}</strong><i/><b>{c.city}</b><em><Play fill="currentColor"/> {format(begin(c.id))}</em></button>)}
    <button className="bonus" onClick={()=>start(0,true)}><span>城市短片集</span><i/><em>16 部有声 <Play fill="currentColor"/></em></button>
    {homeCard&&<article className="seriesNote" key={homeCard.id}>
     <div><small>{homeCard.id<=8?'第 0'+homeCard.id+' 章':homeCard.id<=24?'城市短片':'延伸档案'} · {homeCard.date}</small><button className="link" onClick={()=>mark(homeCard)}>地球预览 <ArrowUpRight/></button></div>
     <strong>{homeCard.city} · {homeCard.style}</strong>
     <p>{homeCard.work}（{homeCard.artist}）</p>
    </article>}
   </aside>:<Browse data={shown} chosen={chosen} hot={hot} region={region} regions={regions} setRegion={v=>{filter(v);near(null)}} term={term} search={v=>{search(v);near(null)}} scope={scope} scopeTo={v=>{scopeTo(v);near(null)}} clear={clear} mark={mark} visit={c=>visit(c)} saved={saved} year={maxYear} hover={setHot} lucky={lucky} filtered={filtered} counts={counts} resume={resume?resumeFilm:undefined}/>}
  {explore&&chosen&&<CityPreview city={chosen} data={shown} save={()=>toggleSave(chosen)} marked={saved.includes(chosen.id)} step={stepCity} close={()=>{choose(null);fly(null)}} visit={()=>visit(chosen)} play={()=>playCity(chosen)} lab={()=>visit(chosen,true)}/>}
  <aside className="float">
   {!flat&&<><button aria-label="放大地球" title="放大 +" onClick={()=>magnify(1)}><Plus/></button><button aria-label="缩小地球" title="缩小 -" onClick={()=>magnify(-1)}><Minus/></button></>}
   <button title="重置视角" aria-label="重置视角" onClick={()=>{choose(null);fly(null);setAim(null);clear();key(n=>n+1)}}><RotateCcw/></button>
  </aside>
  <div className="base-shadow"/><div className="dragtip">{flat?<Globe2/>:<MoveHorizontal/>}{flat?'平面地图　·　点击城市预览':explore&&chosen?'方向键连续浏览　·　Esc 收起预览':'拖动旋转　·　滚轮缩放　·　点选城市'}</div>
  <footer className={explore?'history':'deskrail'}>
   <div className="railtitle"><i/> {explore?'历史时间轴':'城市年表'} <small>{explore?'截至 '+maxYear+' 年 · '+shown.length+' 城':'0868 — 2016'}</small>
    {!explore&&activeSpot&&<span className="railspot">{activeSpot.city} · {activeSpot.date} · {activeSpot.style}</span>}
    <button onClick={()=>nav(2)}>查看全部 48 城 <ArrowUpRight/></button></div>
   <div className="rail" title="拖动筛选年代，点击年份定位城市">
   <div className="ticks"/>
   <input className="years" aria-label="历史时间轴" aria-valuetext={'截至 '+maxYear+' 年'} type="range" min="0" max="8" step=".005" value={period} onChange={e=>{map(true);near(null);scrub(+e.target.value)}}/>
   {years.map((year,j)=>{
    const target=milestoneCity(j)
    return <button className={'date '+(explore&&j>period?'future ':'')+(litTick===j?'lit':'')} style={{left:j*12.5+'%'}} key={year}
     onPointerEnter={()=>{setHot(target);if(!explore)setAim(target)}} onPointerLeave={()=>setHot(null)}
     onClick={()=>{if(j>period)scrub(j);mark(target)}}><i/>{String(year).padStart(4,'0')}<span>{labels[j]}</span></button>
   })}
   </div>
  </footer>
  {geo&&<div className="near"><div><MapPin/>附近的收录地点<button aria-label="关闭附近地点" onClick={()=>near(null)}><X/></button></div>
   {[...shown].sort((a,b)=>distance(a,geo)-distance(b,geo)).slice(0,3).map(c=><button key={c.id} onClick={()=>mark(c)}>{c.city} <small>约 {distance(c,geo)} km</small><ChevronRight/></button>)}{!shown.length&&<button onClick={clear}>清空筛选</button>}</div>}
  </div>
  {quick&&<QuickFind data={cities} stops={stops} titles={chapterTitles} saved={saved} close={()=>setQuick(false)} pick={mark} visit={c=>visit(c)} openIndex={()=>{setQuick(false);nav(2)}}/>}
  {section==='room'&&<Workshop initial={room} change={rememberRoom} reduced={reduced} exit={()=>page('')} visit={c=>{fromRoom.current=true;page('');select(c)}} watch={id=>start(begin(id))}/>}
  {section&&section!=='room'&&<div className="bgmodal" onClick={e=>{if(e.currentTarget===e.target)page('')}}><section role="dialog" aria-modal="true" className={'modal '+section}>
   <button aria-label="关闭" className="x" onClick={()=>page('')}><X/></button>
   {section==='settings'?<>
    <h2>显示设置</h2>
    <label>减少动态效果<input type="checkbox" checked={reduced} onChange={e=>{localStorage.reduced=e.target.checked;R(e.target.checked)}}/></label>
    <label>二维地图 · 低性能模式<input type="checkbox" checked={flat} onChange={e=>{localStorage.flat=e.target.checked;F(e.target.checked)}}/></label>
    <p>减少地球自转与飞行动画。探索时按 ← → 连续切换预览城市，按 / 快速查找。影片内按 M 切换旁白，空格暂停。按 F 全屏，Esc 返回。</p>
   </>:section==='index'?<>
    <small>INDEX　/　48 CITIES</small><button className="shortlink" onClick={()=>start(0,true)}>播放 16 部城市短片 <Play/></button><h2>城市索引</h2>
    <div className="search"><Search/><input autoFocus placeholder="查找城市、年份、作品或设计师" value={term} onChange={e=>search(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&matches.length)visit(matches[0])}}/>{term&&<button aria-label="清除搜索" onClick={()=>search('')}><X/></button>}</div>
    <div className="region">{['',...regions].map(v=><button className={region===v?'lit':''} key={v} onClick={()=>filter(v)}>{v||'全部'}</button>)}</div>
    <div className="grid">{matches.map(c=><button key={c.id} onClick={()=>visit(c)}><Poster mini city={c}/><span><small>{c.date} · {c.en}</small><b>{c.city}</b>{c.style}</span></button>)}{!matches.length&&<button onClick={clear}>没有匹配结果，点击重置</button>}</div>
   </>:<>
    <small>ABOUT　/　TYPE ATLAS</small><h2>字里世界</h2>
    <p>你最先看到标题、色块，还是纸上的空白？这是一次关于阅读顺序的旅行。沿着 8 站中文导览观看，或转动地球，走进 48 座城市中的任意一座。</p>
    <p>每座城市都能动手试排。把同一句话放进不同版式，改变字号、方向或留白，看看眼睛会先去哪里。</p>
    <h4>资料与图像</h4><p>展馆以作品、事件或发现地作为坐标。时间轴按展览节点分段刻度。48 幅 AI 风格演绎图与 21 张开放馆藏图版供观察构图和印刷工艺。请以各馆公开记录核对原作。</p>
    <p className="fine">史料参考 · MoMA、V&A、Harry Ransom Center 等<br/>地图 · Natural Earth / three-globe　字体 · Noto、Archivo、Cormorant Garamond、IBM Plex Mono<br/>展映 · 4 分钟中文旁白主片与 16 支城市短片，其中 {voiced.length} 支短片已配音。可切换中文字幕。</p>
    <button className="link" onClick={()=>nav(2)}>浏览全部城市 <ArrowUpRight/></button>
   </>}
  </section></div>}
  {city&&<Exhibit key={city.id} city={city} startLab={startLab} returnLabel={fromRoom.current?'回到工坊':explore&&chosen?'返回探索':'返回地球'} back={closeCity} reduced={reduced} visit={c=>visit(c)} play={(n,offset=0)=>n>8?start(18*(n-9)+offset,true):start(begin(n)+offset)} resume={resume?resumeFilm:undefined}/>}
  {film&&<Player audio={media} exit={()=>exitFilm()} visit={exitFilm} bonus={bonus}/>}
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
