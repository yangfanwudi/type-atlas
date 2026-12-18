import {memo,useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Bookmark,ChevronLeft,ChevronRight,ChevronDown,MapPin,Play,Search,Shuffle,Type,X} from 'lucide-react'
import {type City,tone} from './collection'
import {study} from './studies'
import {Poster} from './Exhibit'

/* v1.12 城市探索：检索、内容分组、收藏与选城预览。 */
export type Scope=''|'main'|'short'|'more'|'saved'
export const scopes:[Scope,string][]=[['','全部'],['main','主片'],['short','短片'],['more','延伸'],['saved','收藏']]
export const kind=(c:City)=>c.id<=8?'主片第 '+c.id+' 章 · 中文旁白':c.id<=24?'城市短片 · 中文旁白':'延伸阅读'
export function inScope(c:City,scope:Scope,saved:number[]){
 return scope==='main'?c.id<=8:scope==='short'?c.id>8&&c.id<=24:scope==='more'?c.id>24:scope==='saved'?saved.includes(c.id):true
}
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export function matching(data:City[],term:string,region:string){
 const query=norm(term.trim())
 const exact=(c:City)=>norm(c.city)===query||norm(c.en)===query
 return data.filter(c=>(!region||region===c.region)&&query.split(/\s+/).every(key=>
   norm([c.city,c.en,c.region,c.style,c.artist,c.work,c.date].join(' ')).includes(key)
 )).sort((a,b)=>Number(exact(b))-Number(exact(a))||a.year-b.year)
}
export const Thumb=memo(function Thumb({city}:{city:City}){
 const art=study(city).works[0]
 return art?<img src={art.file} alt="" loading="lazy" draggable={false}/>:<Poster city={city} mini/>
})
/* 把命中的关键字标成琥珀色，参考 Lemo-Opuscar 的快速查找 */
export function Mark({text,term}:{text:string,term:string}){
 const key=term.trim()
 if(!key)return <>{text}</>
 const at=norm(text).indexOf(norm(key).split(/\s+/)[0])
 if(at<0)return <>{text}</>
 const n=norm(key).split(/\s+/)[0].length
 return <>{text.slice(0,at)}<mark>{text.slice(at,at+n)}</mark>{text.slice(at+n)}</>
}
type FindProps={data:City[],stops:City[],titles:string[],close:()=>void,pick:(c:City)=>void,visit:(c:City)=>void,openIndex:()=>void,saved:number[]}
export function QuickFind({data,stops,titles,close,pick,visit,openIndex,saved}:FindProps){
 const [term,setTerm]=useState(''),[at,move]=useState(0)
 const found=term.trim()?matching(data,term,'').slice(0,10):[]
 const list=term.trim()?found:stops
 const box=useRef<HTMLDivElement>(null)
 useEffect(()=>{move(0)},[term])
 useEffect(()=>{box.current?.querySelector('.on')?.scrollIntoView({block:'nearest'})},[at])
 const key=(e:React.KeyboardEvent)=>{
  if(e.nativeEvent.isComposing)return
  if(e.key==='ArrowDown'){e.preventDefault();move(i=>Math.min(list.length-1,i+1))}
  if(e.key==='ArrowUp'){e.preventDefault();move(i=>Math.max(0,i-1))}
  if(e.key==='Enter'&&list[at]){e.preventDefault();(e.shiftKey?visit:pick)(list[at])}
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
 }
 return <div className="findshade" onPointerDown={e=>{if(e.target===e.currentTarget)close()}}>
  <div className="quickfind" role="dialog" aria-modal="true" aria-label="快速查找城市" onKeyDown={key}>
   <div className="qfinput"><Search/><input autoFocus aria-label="查找城市" placeholder="搜索 48 座城市、流派、作品或设计师" value={term} onChange={e=>setTerm(e.target.value)}/>{term&&<button aria-label="清除搜索" onClick={()=>setTerm('')}><X/></button>}<kbd>Esc</kbd></div>
   {!term.trim()&&<div className="qfhead"><small>主片 08 章　·　快速跳转</small><button className="link" onClick={openIndex}>全部 48 城图版索引 <ArrowUpRight/></button></div>}
   <div className="qflist" ref={box}>
    {list.map((c,i)=><button key={c.id} className={i===at?'on':''} onPointerEnter={()=>move(i)} onClick={()=>pick(c)}>
     <span className="thumb"><Thumb city={c}/></span>
     <span className="qftext"><b><Mark text={c.city} term={term}/><i><Mark text={c.en} term={term}/></i>{saved.includes(c.id)&&<Bookmark className="savedMark" fill="currentColor"/>}</b>
      <small>{term.trim()?<><Mark text={c.style} term={term}/>　·　<Mark text={c.artist} term={term}/></>:titles[c.id]+'　·　'+c.style}</small></span>
     <span className="qfmeta"><em>No.{String(c.id).padStart(2,'0')} · {c.id<=8?'0:27':c.id<=24?'0:18':'档案'}</em><small>{c.date}</small></span>
    </button>)}
    {term.trim()&&!found.length&&<p className="qfempty">没有找到“{term}”。试试城市名、年代或流派，如“包豪斯”“网格”“良友”。</p>}
   </div>
   <div className="qffoot"><span>↑↓ 选择</span><span>Enter 地球定位预览</span><span>Shift+Enter 直达档案</span><span>Esc 关闭</span></div>
  </div>
 </div>
}
export const bearing=(c:City)=>Math.abs(c.lat).toFixed(1)+'°'+(c.lat<0?'S':'N')+' · '+Math.abs(c.lng).toFixed(1)+'°'+(c.lng<0?'W':'E')
type BrowseProps={
 data:City[],chosen:City|null,hot:City|null,region:string,regions:string[],setRegion:(s:string)=>void,
 term:string,search:(s:string)=>void,scope:Scope,scopeTo:(s:Scope)=>void,clear:()=>void,
 mark:(c:City)=>void,visit:(c:City)=>void,saved:number[],year:number,hover:(c:City|null)=>void,lucky:()=>void,filtered:boolean,
 counts:Record<Scope,number>,resume?:()=>void
}
export function Browse(p:BrowseProps){
 const list=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const current=list.current?.querySelector('.placeRow.on')
  current?.scrollIntoView({block:'nearest'})
 },[p.chosen,p.data])
 useEffect(()=>{
  if(!p.hot)return
  list.current?.querySelector('.placeRow.hot')?.scrollIntoView({block:'nearest'})
 },[p.hot])
 return <section className="find" aria-label="城市探索">
  <div className="findtop"><small>EXPLORE　/　城市坐标</small><h2>探索城市</h2>
   <span className="count"><b>{String(p.data.length).padStart(2,'0')}</b> / 48</span></div>
  <div className="search"><Search/><input aria-label="搜索城市" placeholder="城市、流派、作品或设计师" value={p.term} onChange={e=>p.search(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&p.data.length)p.mark(p.data[0])}}/>{p.term&&<button aria-label="清除搜索" onClick={()=>p.search('')}><X/></button>}</div>
  <div className="scopes" role="group" aria-label="内容类型">
   {scopes.map(([v,label])=><button key={v} aria-pressed={p.scope===v} onClick={()=>p.scopeTo(p.scope===v&&v?'':v)}>{v==='saved'&&<Bookmark fill={p.scope==='saved'?'currentColor':'none'}/>}{label}<em>{p.counts[v]}</em></button>)}
  </div>
  <div className="filterrow">
   <label><select aria-label="地区" value={p.region} onChange={e=>p.setRegion(e.target.value)}><option value="">全部地区</option>{p.regions.map(v=><option key={v}>{v}</option>)}</select><ChevronDown/></label>
   <span>截至 {p.year} 年</span>
   {p.filtered?<button className="link" onClick={p.clear}>重置</button>:<button className="link" title="随机去一座城" onClick={p.lucky}><Shuffle/>随机</button>}
  </div>
  <div className="findlist" ref={list}>
   {p.data.map(c=><div key={c.id} className={'placeRow'+(c===p.chosen?' on':'')+(c===p.hot?' hot':'')} onPointerEnter={()=>p.hover(c)} onPointerLeave={()=>p.hover(null)}>
    <button className="placeMain" aria-label={'预览'+c.city} aria-pressed={c===p.chosen} onClick={()=>p.mark(c)} onFocus={()=>p.hover(c)} onBlur={()=>p.hover(null)}>
     <span className="thumb"><Thumb city={c}/></span>
     <span className="placeText"><b><Mark text={c.city} term={p.term}/>{p.saved.includes(c.id)&&<Bookmark className="savedMark" fill="currentColor" aria-label="已收藏"/>}</b><small><Mark text={c.style} term={p.term}/></small></span>
     <time>{c.date}</time>
    </button>
    <button className="openCity" title={'进入'+c.city+'档案'} aria-label={'进入'+c.city+'档案'} onClick={()=>p.visit(c)}><ArrowUpRight/></button>
   </div>)}
   {!p.data.length&&<div className="empty"><p>{p.scope==='saved'&&!p.saved.length?'还没有收藏。点选一座城市打开右侧预览，按书签即可收藏。':'截至 '+p.year+' 年，没有符合条件的城市。'}</p><button className="link" onClick={p.clear}>显示全部城市</button></div>}
  </div>
  {p.resume&&<button className="primary slim resumeBtn" onClick={p.resume}><Play fill="currentColor"/> 继续播放影片</button>}
 </section>
}
type PreviewProps={city:City,data:City[],save:()=>void,marked:boolean,step:(dir:number)=>void,close:()=>void,visit:()=>void,play:()=>void,lab:()=>void}
export function CityPreview({city:c,data,save,marked,step,close,visit,play,lab}:PreviewProps){
 const art=study(c).works[0]
 const num=data.indexOf(c)+1
 return <aside className="cityPeek" aria-label={c.city+'预览'} style={{'--accent':tone[c.lab]} as React.CSSProperties}>
  <div className="peekbar">
   <MapPin/><small>{c.region}　/　{bearing(c)}</small>
   <button title={marked?'取消收藏':'收藏城市'} aria-label={marked?'取消收藏':'收藏城市'} aria-pressed={marked} onClick={save}><Bookmark fill={marked?'currentColor':'none'}/></button>
   <button aria-label="收起预览" title="收起 Esc" onClick={close}><X/></button>
  </div>
  <div className="peekbody" key={c.id}>
   <button className="peekArt" aria-label={'进入'+c.city+'档案'} onClick={visit}><Thumb city={c}/><span>{art?'馆藏图版 · '+art.date:'风格演绎'}</span></button>
   <div className="peektext">
    <em>{kind(c)}　·　{c.date}</em>
    <h2>{c.city}<i>{c.en}</i></h2><p className="peekstyle">{c.style}</p>
    <strong>{c.work}</strong><span>{c.artist}</span>
   </div>
   <p className="peeklesson">{c.lesson}</p>
  </div>
  <div className="peeklinks">
    <button className="goCity" onClick={visit}>进入档案 <ArrowUpRight/></button>
    {c.id<=24&&<button onClick={play} title={c.chapter?'播放主片本章':'播放城市短片'}><Play fill="currentColor"/>{c.chapter?'本章':'短片'}<small>{c.chapter?'0:27':'0:18'}</small></button>}
    <button onClick={lab} title="打开排字台"><Type/>试排</button>
  </div>
  <div className="peekstep"><button aria-label="上一座城市" title="上一座 ←" disabled={data.length<2} onClick={()=>step(-1)}><ChevronLeft/></button>
   <small>{num?String(num).padStart(2,'0'):'--'}　/　{String(data.length).padStart(2,'0')}</small>
   <button aria-label="下一座城市" title="下一座 →" disabled={data.length<2} onClick={()=>step(1)}><ChevronRight/></button></div>
 </aside>
}
