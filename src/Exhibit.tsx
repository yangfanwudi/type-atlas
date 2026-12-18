import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowUpRight,ArrowRight,Play,Download,Plus,Minus,X} from 'lucide-react'
import {type City,byId,initial,tone} from './collection'
import {drawArt} from './art'
import {print,loadPrints,illustrated} from './prints'
import {gsap} from 'gsap'
import {Gallery} from './Gallery'
export function Poster({city,mini=false}:{city:City,mini?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  let stopped=false
  const render=()=>{const el=ref.current;if(!el||stopped)return
   const c=el.getContext('2d')!;c.setTransform(el.width/800,0,0,el.width/800,0,0)
   if(!print(c,city.id))drawArt(c,city.lab,initial(city),1)}
  render();Promise.all([document.fonts.ready,loadPrints()]).then(render)
  return ()=>{stopped=true}
 },[city,mini])
 return <canvas className="art" ref={ref} width={mini?384:1200} height={mini?480:1500} aria-label={city.city+'版式示意'}/>
}
type Callbacks={city:City;returnLabel:string;back:()=>void;visit:(c:City)=>void;play:(ch:number,offset?:number)=>void;resume?:()=>void;reduced:boolean;startLab?:boolean}
import {Press} from './Press'
export function Exhibit({city,returnLabel,back,visit,play,resume,reduced,startLab=false}:Callbacks){
 const [lab,enter]=useState(startLab)
 const [zoom,setZoom]=useState(1)
 const [detail,open]=useState(false)
 const shell=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(!reduced&&shell.current)gsap.fromTo(shell.current,{opacity:0,y:24},{opacity:1,y:0,duration:.45,ease:'power2.out'})
 },[city,reduced,lab])
 useEffect(()=>{
  const close=(e:KeyboardEvent)=>{if(!lab&&e.key==='Escape'){if(detail)open(false);else back()}}
  window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)
 },[lab,detail,back])
 if(lab)return <Press city={city} back={()=>enter(false)} resume={resume}/>
 return <section ref={shell} className="exhibit with-trailer" style={{'--accent':tone[city.lab]} as React.CSSProperties}>
  <header className="bar">
   <button className="back" onClick={back}><ArrowLeft/> {returnLabel}</button>
   <small>TYPE ATLAS　 /　城市档案　 {String(city.id).padStart(2,'0')} ⁄ 48</small>
   <div className="tools">{resume?<button className="primary slim" onClick={resume}><Play/> 继续故事</button>:city.id<=24?<button className="link" onClick={()=>visit(byId(city.id%48+1))}>下一站 <ArrowRight/></button>:<button className="link" onClick={()=>visit(byId(city.id%48+1))}>下一站 <ArrowRight/></button>}</div>
  </header>
  <Gallery city={city} play={play} enter={()=>enter(true)}/>
  <div className="archive">
   <figure><button onClick={()=>{setZoom(1);open(true)}}><Poster city={city}/><span className="glass"><Plus/></span></button><figcaption>{illustrated(city.id)?'AI 风格演绎':'原创排版练习'}　 /　点击放大</figcaption></figure>
   <article>
    <small>{city.region}　 /　{city.en}　 /　{city.date}</small>
    <h1>{city.city}</h1><h3>{city.style}</h3>
    <a className="source" href={city.source} target="_blank" rel="noreferrer">{city.work} <ArrowUpRight/></a>
    <div className="credit">{city.artist}　·　{city.source.includes('google.com')?'检索资料':'查阅资料'}</div>
    <p>{city.story}</p>
    <h4>看懂这张版面</h4><p>{city.lesson}</p>
    <button className="primary" onClick={()=>enter(true)}>动手试排 <ArrowRight/></button>
    <div className="related"><small>关联地点</small>{city.links.map(id=><button key={id} onClick={()=>visit(byId(id))}>{byId(id).city} <ArrowUpRight/></button>)}</div>
   </article>
  </div>
  {detail&&<div className="lightbox" role="dialog" aria-label="风格演绎图"><div className="zoombody"><div style={{height:zoom*85+'vh'}}><Poster city={city}/></div></div>
    <div className="zoomtools"><button aria-label="缩小海报" onClick={()=>setZoom(Math.max(1,zoom-.5))}><Minus/></button>{Math.round(zoom*100)}%<button aria-label="放大海报" onClick={()=>setZoom(Math.min(3,zoom+.5))}><Plus/></button><button aria-label="保存参考图" title="保存 AI 演绎参考图" onClick={()=>{
     const im=shell.current?.querySelector<HTMLCanvasElement>('.zoombody canvas')
     if(!im)return
     const a=document.createElement('a');a.href=im.toDataURL('image/png');a.download=city.city+'-风格演绎.png';a.click()
    }}><Download/></button><button onClick={()=>open(false)} aria-label="关闭放大"><X/></button></div>
   </div>}
 </section>
}

