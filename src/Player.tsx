import {useState,useEffect,useRef} from 'react'
import {ChevronDown,Play,Pause,ArrowLeft,Subtitles,Volume2,VolumeX,SkipBack,SkipForward,Maximize,MapPin,X,RotateCcw} from 'lucide-react'
import story from './story.json'
import shorts from './shorts.json'
import voiced from './voiced.json'
import {Playhead} from './clock'
import {loadShortFonts,paintShort} from './shortfilm'
import {dissolve} from './cuts.js'
import {paintFilm,preloadFilm,begin,chapter,format} from './film'
export function full(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{})}
export function Player({audio,exit,visit,bonus}:{audio:Playhead;exit:()=>void;visit:(n:number)=>void;bonus:boolean}){
 const view=useRef<HTMLCanvasElement>(null)
 const [sec,tick]=useState(audio.currentTime),[paused,stop]=useState(audio.paused)
 const [menu,toggle]=useState(false),[cc,caption]=useState(true),[ready,loaded]=useState(false),[failed,fail]=useState(false)
 const [hidden,hide]=useState(false)
 const [volume,level]=useState(audio.volume),previous=useRef(volume||1)
 const adjust=(v:number)=>{if(v>0)previous.current=v;audio.volume=v;level(v)}
 const current=bonus?Math.min(15,Math.floor(sec/18)):chapter(sec)
 const list=bonus?shorts:story,go=(n:number)=>bonus?n*18:begin(n)
 const play=()=>audio.play().catch(e=>{if(e.name==='NotAllowedError')stop(true);else if(e.name!=='AbortError')fail(true)})
 function seek(n:number){audio.currentTime=Math.max(0,Math.min(audio.limit-.001,n));tick(audio.currentTime)}
 function flip(){if(menu)toggle(false);if(audio.ended)seek(0);if(audio.paused)play();else audio.pause()}
 const idle=useRef(0)
 function wake(){clearTimeout(idle.current);hide(false);idle.current=window.setTimeout(()=>hide(true),2600)}
 useEffect(()=>{
  let done=false
  Promise.all([preloadFilm(),bonus&&loadShortFonts()]).then(()=>{if(!done){loaded(true);play()}}).catch(()=>fail(true))
  const sync=()=>stop(audio.paused)
  const err=()=>fail(true)
  audio.addEventListener('error',err);audio.addEventListener('pause',sync);audio.addEventListener('play',sync)
  wake()
  return()=>{done=true;clearTimeout(idle.current);audio.removeEventListener('pause',sync);audio.removeEventListener('play',sync);audio.removeEventListener('error',err)}
 },[])
 useEffect(()=>{
  if(!ready)return
  let id=0,last=-1,saved=-1
  function run(){
   id=requestAnimationFrame(run)
   const t=audio.currentTime
   if(t!==last&&view.current){
    if(bonus){
     const idx=Math.min(15,Math.floor(t/18)),s=t-idx*18
     paintShort(view.current,9+idx,s,cc)
     if(s>17.2&&idx<15)dissolve(view.current.getContext('2d')!,(s-17.2)/.8,(c:CanvasRenderingContext2D)=>paintShort(c.canvas,10+idx,0,false))
    }else paintFilm(view.current,t,cc)
    tick(t);last=t
    if(Math.floor(t)!==saved){saved=Math.floor(t);localStorage.setItem('type-time',String(t>=audio.limit-.1?0:t));localStorage.setItem('type-extra',String(bonus))}
   }
  }
  run();return()=>cancelAnimationFrame(id)
 },[ready,cc])
 useEffect(()=>{
  function keys(e:KeyboardEvent){
   if(e.target instanceof HTMLInputElement)return
   if(e.key.toLowerCase()==='m')adjust(volume?0:previous.current)
   if(e.key==='Escape'){if(menu)toggle(false);else exit()}
   if(e.code==='Space'){e.preventDefault();flip()}
   if(e.key==='ArrowRight')seek(audio.currentTime+5)
   if(e.key==='ArrowLeft')seek(audio.currentTime-5)
   if(e.key.toLowerCase()==='f')full()
   wake()
  }
  window.addEventListener('keydown',keys);return()=>window.removeEventListener('keydown',keys)
 })
 return <section className={'player '+(hidden&&!paused&&!menu?'hiding':'')} onPointerMove={wake} onFocus={wake} onPointerDown={wake}>
 <canvas ref={view} width="1920" height="1080" onClick={flip} aria-label="设计史纪录片"/>
 {!ready&&<div className="loader"/>}
 {failed&&<div className="error">媒体加载遇到问题，请检查本地资源或使用备用视频。<button onClick={exit}>返回</button></div>}
 <div className="filmhead">
 <button className="back" onClick={exit}><ArrowLeft/> 返回展馆</button>
 <button onClick={()=>{if(!menu)audio.pause();toggle(!menu)}}>{bonus?'短片　':current>0&&current<9?'0'+current+'　':''}{list[current][0]}　{list[current][1]} <ChevronDown/></button>
 {bonus||current>0&&current<9?<button className="outline slim" onClick={()=>visit(bonus?9+current:current)}><MapPin/> 探索本城</button>:<button className="link" onClick={()=>visit(0)}>进入地图</button>}
 </div>
 {paused&&!menu&&<button aria-label="继续播放" className="centerplay" onClick={flip}>{audio.ended?<RotateCcw/>:<Play fill="currentColor"/>}</button>}
 {menu&&<div className="chapters"><div>章节目录<button onClick={()=>toggle(false)}><X/></button></div>{list.map((s,i)=><button key={i} className={current===i?'lit':''} onClick={()=>{seek(go(i));toggle(false);play()}}><small>{format(go(i))}</small>{s[0]}　{s[1]}</button>)}</div>}
 <div className="filmfoot">
 <input type="range" aria-label="播放进度" value={sec} min={0} max={audio.limit} step={.05} onChange={e=>seek(+e.target.value)}/>
 <div className="controls">
 <button title="上一章" onClick={()=>seek(go(Math.max(0,current-1)))}><SkipBack/></button>
 <button title={paused?'播放':'暂停'} onClick={flip}>{paused?<Play fill="currentColor"/>:<Pause fill="currentColor"/>}</button>
 <button title="下一章" onClick={()=>seek(go(Math.min(list.length-1,current+1)))}><SkipForward/></button>
 <small>{format(sec)}　/　{format(audio.limit)}</small><span style={{flex:1}}/>
 {bonus&&<small>{voiced.includes(current+9)?'中文旁白':'无声短片'}</small>}
 <button title={volume?'静音 M':'开启旁白 M'} onClick={()=>adjust(volume?0:previous.current)}>{volume?<Volume2/>:<VolumeX/>}</button>
 <input type="range" className="volume" aria-label="旁白音量" value={volume} min={0} max={1} step={.01} onChange={e=>adjust(+e.target.value)}/>
 <button title="字幕" className={cc?'lit':''} onClick={()=>caption(!cc)}><Subtitles/></button>
 <button title="全屏" onClick={full}><Maximize/></button>
 </div></div>
 </section>
}
