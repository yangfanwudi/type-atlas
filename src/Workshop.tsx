import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,ChevronDown,Play} from 'lucide-react'
import {type City,byId} from './collection'
import {Poster} from './Exhibit'
import {loadPrints,setting} from './prints'

const rooms:[string,string,string,number[]][]=[
 ['纸上留痕','Ink on Paper','从木版到印章，观察一块版怎样留下浓淡不同的印迹。',[1,9,25,26,27,48]],
 ['字母的重组','The Printed Page','在一张书页里，空隙和字母一样重要。',[2,11,13,20,21,32]],
 ['街道上的声音','Posters in the Street','站在街对面，先看见画面，还是先读到标题？',[3,10,30,35,40,43]],
 ['形状在说话','Shape and Structure','把一张人脸拆开，剩下的几何形状还能拼出什么？',[4,15,16,33,37,38]],
 ['看不见的网格','An Invisible Grid','从音乐厅到地铁站，跟着网格寻找下一行。',[5,14,17,28,36,44]],
 ['空白的分量','Space in Motion','移动摄影主体，让空白成为运动的方向。',[6,12,18,22,23,47]],
 ['一条线的城市','An Identity in Lines','同一个图形反复出现，陌生的城市也有了熟悉的记号。',[7,24,29,31,41,45]],
 ['笔画的边界','The Edge of a Letter','一颗点、一个方格，什么时候开始被我们读成文字？',[8,19,34,39,42,46]]
]
const pad=(i:number)=>String(i).padStart(2,'0')
export function Workshop({initial,reduced,change,exit,visit,watch}:{initial:number,reduced:boolean,change:(i:number)=>void,exit:()=>void,visit:(c:City)=>void,watch:(id:number)=>void}){
 const [i,to]=useState(initial)
 const ref=useRef<HTMLCanvasElement>(null),last=useRef(0),touch=useRef(0)
 const [title,sub,desc,ids]=rooms[i]
 const go=(n:number)=>{n=Math.min(7,Math.max(0,n));to(n);change(n)}
 useEffect(()=>{
  let closed=false
  loadPrints().then(()=>{if(ref.current&&!closed)setting(ref.current.getContext('2d')!,i+1)})
  const key=(e:KeyboardEvent)=>{
   if(['ArrowDown','ArrowRight','PageDown'].includes(e.key)){e.preventDefault();go(i+1)}
   if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(i-1)}
  }
  window.addEventListener('keydown',key)
  return ()=>{closed=true;window.removeEventListener('keydown',key)}
 },[i])
 return <section className="workroom" aria-label="印刷工坊" onWheel={e=>{
   if(Math.abs(e.deltaY)<18||performance.now()-last.current<760)return
   last.current=performance.now();go(i+Math.sign(e.deltaY))
  }} onTouchStart={e=>{touch.current=e.touches[0].clientY}}
   onTouchEnd={e=>{const y=touch.current-e.changedTouches[0].clientY;if(Math.abs(y)>75)go(i+Math.sign(y))}}>
  <div className={'room-picture'+(reduced?'':' show')} key={i}><canvas ref={ref} width={1920} height={1080}/></div>
  <header><button className="back" onClick={exit}><ArrowLeft/> 返回地球</button><i/><small>TYPE ATLAS　 /　印刷工坊</small></header>
  <article aria-live="polite">
   <small>工坊　{pad(i+1)}　/　08　　—　　6 座城市</small>
   <h1>{title}</h1><div className="ital">{sub}</div>
   <p>{desc}</p>
   <div className="samples">
    {ids.map(id=>{const city=byId(id);return <button key={id} onClick={()=>visit(city)} aria-label={'走进'+city.city}><Poster mini city={city}/><span>{city.city} <em>{city.year}</em></span></button>})}
   </div>
   <button className="watchroom" onClick={()=>watch(i+1)}><Play fill="currentColor"/> 播放本章　{byId(i+1).city} <small>0:27</small></button>
  </article>
  <footer>
   <div className="stations">{rooms.map(([name],j)=><button key={j} className={j===i?'lit':''} aria-pressed={j===i} onClick={()=>go(j)} title={name} aria-label={'工坊 '+(j+1)+' '+name}>{pad(j+1)}</button>)}</div>
   <button className="room-next" onClick={()=>go((i+1)%8)}>{i===7?'回到第一站':'下一站　'+rooms[i+1][0]} {i===7?<ArrowRight/>:<ChevronDown/>}</button>
  </footer>
 </section>
}
