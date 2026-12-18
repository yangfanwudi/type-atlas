import {useEffect,useRef} from 'react'
import {loadPrints,setting,print} from './prints'
import {loadShortFonts,paintShort} from './shortfilm'
import shorts from './shorts.json'
import voiced from './voiced.json'
import {type City} from './collection'
import {begin,format,paintFilm,preloadFilm} from './film'
import {Play,ArrowDownRight,ArrowRight} from 'lucide-react'
const shots=[[0],[3,9,16,24],[3,9,15,24],[3,8,14,24],[3,10,15,24],[3,9,15,24],[3,9,16,24],[3,10,16,24],[3,10,16,24]]
const en=['','Woodblock Printing','Movable Type','Colour Lithography','Bauhaus Shapes','Swiss Typography','Space in Motion','Optical Rhythm','Bitmap Type']
const summary=['','手卷一寸寸展开，图像先于经文出现。一块反刻的木板，如何在纸上留下正向的字？','把一枚枚可以重复使用的字母，排成两栏像织物一样均匀的文字。','一张街头海报要在几秒内留住路人。颜色、舞姿和大字各自承担什么任务？','让标题和色块共用一条斜线。顺着它看下去，文字也会变成形状。','一张音乐会海报上，标题、时间和地点怎样各就各位？试着撤掉辅助线。','在出发前的一瞬间，画面中空出来的距离也可以描绘速度。','把数字的轮廓一圈圈向外推。一条线，就能把门票、街道和整座城市连起来。','在黑与白之间点亮一个方格。看一个低分辨率的字母如何在屏幕上站稳。']
function Still({at,hero=false,bonus=0}:{at:number,hero?:boolean,bonus?:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{let gone=false;Promise.all([preloadFilm(),bonus&&loadShortFonts()]).then(()=>{if(!gone&&ref.current)bonus?paintShort(ref.current,bonus,at,false):paintFilm(ref.current,at,false)});return()=>{gone=true}},[at,bonus])
 return <canvas width={hero?1920:560} height={hero?1080:315} ref={ref}/>
}
function Scene({city}:{city:City}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  let gone=false
  loadPrints().then(()=>{
   if(!ref.current||gone)return
   const c=ref.current.getContext('2d')!
   if(city.id<=8){setting(c,city.id);return}
   c.fillStyle='#161009';c.fillRect(0,0,1920,1080)
   c.save()
   c.globalAlpha=.4
   print(c,city.id,-200,-920,2400,3000)
   c.restore()
   const grad=c.createLinearGradient(630,0,1870,1080)
   grad.addColorStop(0,'#0d0a09d4');grad.addColorStop(.52,'#2b1b100f');grad.addColorStop(1,'#0807085f')
   c.fillStyle=grad;c.fillRect(0,0,1920,1080)
   c.translate(1350,535);c.rotate(-.07)
   c.shadowColor='#070402cc';c.shadowBlur=58;c.shadowOffsetY=22
   c.fillStyle='#ebd9b9';c.fillRect(-355,-441,710,882)
   c.shadowColor='transparent'
   print(c,city.id,-344,-430,688,860)
  })
  return ()=>{gone=true}
 },[city])
 return <canvas ref={ref} width={1920} height={1080} aria-label={city.city+' · AI 场景演绎'}/>
}
export function Gallery({city,play,enter}:{city:City,play:(id:number,offset?:number)=>void,enter:()=>void}){
 const i=city.id, extra=i>8, hasFilm=i<=24
 const inspect=()=>document.querySelector('.archive')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 return <>
 <div className="trailer">
   <div className="filmstill"><Scene city={city}/></div>
   <section>
    <small>{!hasFilm?"档案 "+i:extra?"短片 "+String(i-8).padStart(2,"0"):"第 0"+i+" 章"}　 /　{city.city}　 —　 {city.date}{voiced.includes(i)&&'　·　中文旁白'}</small>
    <h1>{city.style}</h1>
    <div className="ital">{extra?city.en:en[i]}</div>
    <h3>{city.work}</h3>
    <p>{!hasFilm?city.lesson:extra?shorts[i-9][2]:summary[i]}</p>
    <div className="actions">
     {hasFilm?<button className="primary" onClick={()=>play(i)}><Play size={14} fill="currentColor"/>{extra?"播放短片":"播放本章"} <small>{extra?'0:18':'0:27'}</small></button>:<button className="primary" onClick={inspect}>查看作品档案 <ArrowDownRight/></button>}
     <button className="outline" onClick={enter}>动手试排 <ArrowRight/></button>
    </div>
   </section>
   <button className="scrollhint" onClick={e=>e.currentTarget.parentElement?.nextElementSibling?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><ArrowDownRight/> {hasFilm?'分镜与作品档案':'作品与资料'} </button>
   <small className="scenecredit">AI 风格演绎</small>
 </div>
 {hasFilm&&<div className="storyboard">
  <div className="striptitle"><strong>关键画面</strong><i/> <span>选择一帧，从这里播放</span></div>
  <div className="stills">
   {(extra?[3,7,11,16]:shots[i]).map((s,j)=><button key={s} onClick={()=>play(i,s)}><Still at={extra?s:begin(i)+s} bonus={extra?i:0}/><small>{'ABCD'[j]}　{format(s)}</small></button>)}
  </div>
 </div>}
 </>
}
