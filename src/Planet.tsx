import {useEffect,useRef,useState} from 'react'
import {type GlobeInstance} from 'globe.gl'
import {cities,stops,tone,type City} from './collection'
import {gsap} from 'gsap'
type Props={shown:City[],onPick:(c:City)=>void,near:(loc:number[])=>void,focus:City|null,explore:boolean,reduced:boolean,flat:boolean,sleep:boolean,zoom:number,reset:number,
 /* v1.12：hot 为列表或目录悬停的城市，aim 只转向不拉近，onHover 把地球悬停回传给列表 */
 hot?:City|null,aim?:City|null,onHover?:(c:City|null)=>void}
const toRad=Math.PI/180
const layers=stops.slice(1).map((c,j)=>({startLat:stops[j].lat,startLng:stops[j].lng,endLat:c.lat,endLng:c.lng,altitude:[.18,.075,.065,.05,.21,.25,.12][j]}))
export function Planet(p:Props){
 const host=useRef<HTMLDivElement>(null),elem=useRef<HTMLDivElement>(null),globe=useRef<GlobeInstance|null>(null),last=useRef(p),pins=useRef<(HTMLButtonElement|null)[]>([])
 const [fail,error]=useState(false),[ready,setReady]=useState(false)
 const flat=p.flat||fail
 const dim=useRef({w:0,h:0,alt:2})
 const motion=useRef<gsap.core.Tween|null>(null)
 const idle=useRef(0)
 last.current=p
 useEffect(()=>{
  if(flat||!elem.current)return
  const el=elem.current,frame=host.current!
  let closed=false,unmount=()=>{}
  const setup=async()=>{
   const [THREE,{default:Globe}]=await Promise.all([import('three'),import('globe.gl')])
   if(closed)return
   const test=document.createElement('canvas').getContext('webgl2')
   if(!test)throw Error('WebGL2')
   test.getExtension('WEBGL_lose_context')?.loseContext()
   const texture=await new THREE.TextureLoader().loadAsync('./earth/atlas.jpg')
   if(closed){texture.dispose();return}
   texture.anisotropy=4
   const mat=new THREE.ShaderMaterial({
    uniforms:{atlas:{value:texture}},
    vertexShader:`varying vec3 n,view;varying vec2 mapping;
    void main(){mapping=uv;vec4 camera=modelViewMatrix*vec4(position,1.);view=normalize(-camera.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*camera;}`,
    fragmentShader:`uniform sampler2D atlas;varying vec3 n,view;varying vec2 mapping;
     void main(){vec3 norm=normalize(n),eye=normalize(view);vec3 textureCol=texture2D(atlas,mapping).rgb;
     float f=1.-max(0.,dot(norm,eye));
     float day=smoothstep(-.82,1.,dot(norm,normalize(vec3(-.52,.66,.32))));
     float copper=smoothstep(.075,.33,textureCol.g);
     vec3 navy=vec3(.026,.056,.086)+textureCol.b*vec3(.08,.22,.20);
     vec3 land=vec3(.68,.515,.315)*(textureCol.g*2.72+.105);
     float spec=pow(max(0.,dot(norm,normalize(vec3(-.35,.78,.51)))),19.);
     vec3 color=mix(navy,land,copper)*(.20+day*.84)+vec3(.25,.175,.085)*spec;
     color+=vec3(.26,.185,.105)*smoothstep(.44,.98,textureCol.b);
     float light=smoothstep(.22,.58,textureCol.r-textureCol.b+.25);
     color+=light*vec3(1.,.59,.21)*.76;
     color+=vec3(.46,.32,.18)*pow(f,2.1)*(.08+day*.92)+vec3(.66,.48,.26)*pow(f,12.);
     gl_FragColor=vec4(color,1.);}`
   })
   const g=new Globe(el,{animateIn:false,waitForGlobeReady:false,rendererConfig:{alpha:true,antialias:true}})
    .backgroundColor('rgba(0,0,0,0)').globeMaterial(mat).showAtmosphere(true).atmosphereAltitude(.067).atmosphereColor('#b48d61')
    .arcsData(layers).arcAltitude('altitude').arcColor(()=>['#e5ae6a50','#ffd29cbe','#e5ae6a65']).arcStroke(.115).arcsTransitionDuration(0)
    .onGlobeClick(({lat,lng})=>{if(!motion.current?.isActive())last.current.near([lat,lng])})
   globe.current=g
   g.renderer().setPixelRatio(Math.min(devicePixelRatio,1.75))
   const ctl=g.controls(),cam=g.camera() as import('three').PerspectiveCamera
   ctl.autoRotateSpeed=.12;ctl.zoomSpeed=.76;ctl.rotateSpeed=.65;ctl.minDistance=139;ctl.maxDistance=540;ctl.enablePan=false
   const size=()=>{
    if(!frame.clientWidth)return
    const w=frame.clientWidth,h=frame.clientHeight
    g.width(w).height(h)
    const alt=Math.sqrt(1+(h/Math.min(w*.91,h*.908)/Math.tan(cam.fov*toRad/2))**2)-1
    dim.current={w,h,alt};g.pointOfView({altitude:alt},0)
   }
   size();g.pointOfView({lng:66,lat:29},0)
   const watch=new ResizeObserver(size);watch.observe(frame)
   const onStart=()=>{idle.current=Date.now()+12000;motion.current?.kill()}
   ctl.addEventListener('start',onStart)
   const onLoss=()=>error(true)
   g.renderer().domElement.addEventListener('webglcontextlost',onLoss)
   let id=0,paused=false
   const v=new THREE.Vector3()
   const coords=cities.map(c=>g.getCoords(c.lat,c.lng,.004))
   const update=()=>{
    if(closed)return
    id=requestAnimationFrame(update)
    const q=last.current
    if(paused!==q.sleep){paused=q.sleep;paused?g.pauseAnimation():g.resumeAnimation()}
    if(paused)return
    ctl.autoRotate=!q.reduced&&!q.explore&&Date.now()>idle.current&&!q.focus&&!q.aim
    const {w,h}=dim.current
    const labels:number[][]=[]
    for(let j=0;j<coords.length;j++){
     const pin=pins.current[j],city=cities[j]
     if(!pin)continue
     v.copy(coords[j] as any)
     const lit=city===q.hot||city===q.focus||city===q.aim
     const show=(lit||(q.explore?q.shown.includes(city):j<8||[9,11,15,20].includes(j)))&&v.dot(cam.position)>10120
     pin.classList.toggle('hot',city===q.hot||city===q.aim)
     pin.style.display=show?'block':'none'
     if(!show)continue
     v.project(cam)
     const x=(v.x+1)*w*.5,y=(1-v.y)*h*.5
     pin.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)'
     const place=j===2?'l':j===3?'t':j===4?'b':j===1?'r':j===0?'t':x>w-125?'l':'r'
     pin.dataset.place=place
     const xp=x+(place==='l'?-50:place==='r'?48:0),yp=y+(place==='t'?-39:place==='b'?37:0)
     const visible=lit||((q.explore||j<8||[11,20].includes(j))&&yp>49&&yp<h-20&&!labels.some(([a,b])=>Math.abs(xp-a)<(q.explore?92:74)&&Math.abs(yp-b)<38))
     pin.dataset.label=visible?'1':'0';if(visible)labels.push([xp,yp])
    }
   }
   g.ringColor(()=>(t:number)=>'rgba(255,205,140,'+(1-t)*.85+')').ringMaxRadius(3.6).ringPropagationSpeed(2.2).ringRepeatPeriod(1100).ringAltitude(.0025)
   update();setReady(true)
   unmount=()=>{cancelAnimationFrame(id);motion.current?.kill();watch.disconnect();g.renderer().domElement.removeEventListener('webglcontextlost',onLoss);ctl.removeEventListener('start',onStart);g.pauseAnimation();g._destructor();texture.dispose();mat.dispose();globe.current=null;el.replaceChildren()}
  }
  setup().catch(e=>{if(!closed){console.warn('2D map mode',e);error(true)}})
  return ()=>{closed=true;unmount();setReady(false)}
 },[flat])
 useEffect(()=>{
  const g=globe.current;if(!ready||!g)return
  const pos=g.pointOfView(),c=p.focus
  const lng=c?.lng??66
  const tween={lat:pos.lat,lng:pos.lng,altitude:pos.altitude}
  motion.current?.kill()
  motion.current=gsap.to(tween,{lat:c?.lat??29,lng:pos.lng+((lng-pos.lng+540)%360-180),altitude:c?Math.min(dim.current.alt,1.16):dim.current.alt,duration:p.reduced?0:c?.id?.75:.62,ease:'power2.inOut',onUpdate:()=>{g.pointOfView({lat:tween.lat,lng:tween.lng,altitude:tween.altitude},0)}})
 },[p.focus,p.reset,ready])
 useEffect(()=>{
  const g=globe.current;if(!ready||!g)return
  const t=p.hot||p.focus||p.aim
  g.ringsData(t&&!p.reduced?[{lat:t.lat,lng:t.lng}]:[])
 },[p.hot,p.focus,p.aim,p.reduced,ready])
 useEffect(()=>{
  const g=globe.current,c=p.aim;if(!ready||!g||!c||p.focus)return
  const pos=g.pointOfView(),tween={lat:pos.lat,lng:pos.lng}
  idle.current=Date.now()+5200
  motion.current?.kill()
  motion.current=gsap.to(tween,{lat:Math.max(-35,Math.min(50,c.lat*.82)),lng:pos.lng+((c.lng-pos.lng+540)%360-180),duration:p.reduced?0:.95,ease:'power3.out',onUpdate:()=>{g.pointOfView({lat:tween.lat,lng:tween.lng},0)}})
 },[p.aim,ready])
 useEffect(()=>{const g=globe.current;if(!g||!p.zoom)return
  idle.current=Date.now()+9000
  g.pointOfView({altitude:Math.min(4.3,Math.max(.42,g.pointOfView().altitude*(p.zoom>0?.78:1.3)))},p.reduced?0:265)
 },[p.zoom])
 return <div className={'world '+(flat?'flat ':'')+(ready?'ready':'')} ref={host} onPointerOver={()=>idle.current=Math.max(idle.current,Date.now()+1600)}>
   {flat?<div className="flatmap" onClick={e=>{if(e.target!==e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();p.near([90-180*(e.clientY-r.top)/r.height,360*(e.clientX-r.left)/r.width-180])}}>
   {p.shown.map(c=><button key={c.id} className={c===p.hot||c===p.focus||c===p.aim?'hot':''} onPointerEnter={()=>p.onHover?.(c)} onPointerLeave={()=>p.onHover?.(null)} style={{left:(c.lng+180)/3.6+'%',top:(90-c.lat)/1.8+'%',color:tone[c.lab]}} onClick={()=>p.onPick(c)} title={c.city} aria-label={c.city}><i/>{c.city}</button>)}</div>
   :<><div className="planet" ref={elem}/>{!ready&&<div className="loader"/>}
   {cities.map((c,j)=><button className={'pin '+(c.chapter?'keypin ':'')+(c===p.focus?'target':'')} ref={el=>{pins.current[j]=el}} key={c.id} aria-label={c.city} style={{'--pin':tone[c.lab]} as React.CSSProperties} onClick={()=>p.onPick(c)} onPointerEnter={()=>{idle.current=Date.now()+3500;p.onHover?.(c)}} onPointerLeave={()=>p.onHover?.(null)}><i/><span>{c.city}<small>{c.en} · {c.date}</small></span></button>)}</>}
 </div>
}

