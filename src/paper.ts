import works from './works.json'

export const library=works
export type Work=typeof works[number]
export const fonts=['"Archivo Variable","Noto Sans SC Variable",sans-serif','"Noto Serif SC Variable",serif','"Cormorant Garamond","Noto Serif SC Variable",serif','"IBM Plex Mono","Noto Sans SC Variable",monospace','"Noto Sans SC Variable",sans-serif']
export const names=['Archivo · 黑体','思源宋体','Cormorant · 衬线','IBM Plex Mono','思源黑体']
export const swatches=['#181816','#f6f4ed','#d33623','#1451ad','#efb525','#2e5947','#ed75a6','#54236d']
export const labels={text:'文字',box:'矩形',dot:'椭圆',triangle:'三角形',lines:'等距线',rings:'同心圆',photo:'图版',pixel:'点阵字',outline:'轮廓字'}
export type Kind=keyof typeof labels
export type Layer={
 id:string;kind:Kind;name:string;x:number;y:number;w:number;h:number;angle:number;color:string;hidden?:boolean;locked?:boolean
 text?:string;font?:number;weight?:number;size?:number;space?:number;leading?:number;align?:number;vertical?:boolean;italic?:boolean
 image?:string;fit?:'cover'|'contain';focus?:number;count?:number;stroke?:number;opacity?:number
}
export type Sheet={paper:string;layers:Layer[];preset:number}
export const uid=()=>Math.random().toString(36).slice(2,11)
export const clamp=(v:number,low:number,high:number)=>Math.max(low,Math.min(v,high))
const images=new Map<string,HTMLImageElement>()
const pending=new Map<string,Promise<void>>()
function preload(key:string){
 if(!pending.has(key)){
  const im=new Image()
  im.src=works.find(w=>w.key===key)?.file??key
  pending.set(key,im.decode().then(()=>{images.set(key,im)}).catch(()=>{pending.delete(key)}))
 }
 return pending.get(key)!
}
export async function loadPaper(items:Sheet[]){
 const layers=items.flatMap(d=>d.layers)
 const glyphs=new Map<string,Set<string>>()
 for(const layer of layers){
  if(!layer.text)continue
  const face=fonts[layer.font??0]
  if(!glyphs.has(face))glyphs.set(face,new Set())
  for(const ch of layer.text)glyphs.get(face)!.add(ch)
 }
 await Promise.all([
  ...new Set(layers.flatMap(l=>l.image?[preload(l.image)]:[])),
  ...Array.from(glyphs,([face,chars])=>document.fonts.load('500 40px '+face,[...chars].join('')))
 ])
}
const black='#181816'
export const isText=(v:Layer)=>['text','pixel','outline'].includes(v.kind)
export function element(kind:Kind,x:number,y:number,w:number,h:number,color=black,extra:Partial<Layer>={}):Layer{
 return {id:uid(),kind,name:labels[kind],x,y,w,h,color,angle:0,...extra}
}
type C=CanvasRenderingContext2D
function write(c:C,v:Layer) {
 const size=v.size||80,spacing=v.space||0,align=(v.align??0)/2
 const face=fonts[v.font??0]
 const content=v.text||''
 c.font=(v.italic?'italic ':'')+(v.weight||600)+' '+size+'px '+face
 c.textBaseline='alphabetic'
 c.textAlign='left'
 if('letterSpacing' in c)c.letterSpacing=spacing+'px'
 const rows=content.split('\n')
 const step=size*(v.leading||1.06)
 if(v.vertical){
  const n=Math.max(...rows.map(t=>[...t].length),1)
  const stride=Math.min(size+spacing,v.h/n)
  const scale=Math.min(1,v.w/(step*rows.length),stride/size)
  c.textAlign='center'
  rows.forEach((t,j)=>[...t].forEach((letter,i)=>{
   c.save()
   c.translate(v.w/2+((rows.length-1)/2-j)*step*scale,i*stride+size*.84*scale+align*(v.h-[...t].length*stride))
   c.scale(scale,scale);c.fillText(letter,0,0);c.restore()
  }))
 }else{
  const scale=Math.min(1,v.h/Math.max(1,size*1.07+(rows.length-1)*step))
  c.scale(1,scale)
  rows.forEach((t,i)=>{
   const w=Math.max(1,c.measureText(t).width-spacing)
   const x=(v.w-Math.min(w,v.w))*align,y=size*.88+step*i
   c.save();c.translate(x,y);c.scale(Math.min(1,v.w/w),1)
   if(v.kind==='outline'){
    c.lineJoin='round'
    const n=v.count||5,stroke=v.stroke||4
    for(let j=n;j>0;j--){
     c.strokeStyle=v.color;c.lineWidth=j*stroke*2;c.strokeText(t,0,0)
     c.strokeStyle='#fff';c.lineWidth=(j*2-1)*stroke
     // The spaces are cut out on a transparent plate, exposing the paper.
     c.globalCompositeOperation='destination-out';c.strokeText(t,0,0)
     c.globalCompositeOperation='source-over'
    }
   }else c.fillText(t,0,0)
   c.restore()
  })
 }
}
export function paintLayer(c:C,v:Layer){
 if(v.hidden)return
 const {w,h,kind}=v
 c.save();c.translate(v.x+w/2,v.y+h/2);c.rotate(v.angle*Math.PI/180);c.translate(-w/2,-h/2)
 c.fillStyle=v.color;c.strokeStyle=v.color;c.globalAlpha=(v.opacity??100)/100
 if(kind==='photo'){
  const im=images.get(v.image??'')
  if(im){
   c.beginPath();c.rect(0,0,w,h);c.clip()
   const f=(v.fit==='contain'?Math.min:Math.max)(w/im.width,h/im.height)
   c.drawImage(im,(w-f*im.width)/2,(h-f*im.height)*(v.focus??50)/100,f*im.width,f*im.height)
  }
 }else if(kind==='text')write(c,v)
 else if(kind==='outline'||kind==='pixel'){
  const surface=document.createElement('canvas')
  const sc=kind==='pixel'?(v.count??20)/Math.max(w,h):Math.min(2,2800/Math.max(w,h))
  surface.width=Math.max(1,Math.round(w*sc));surface.height=Math.max(1,Math.round(h*sc))
  const p=surface.getContext('2d')!
  p.scale(surface.width/w,surface.height/h)
  p.fillStyle=v.color;write(p,v)
  if(kind==='pixel'){
   const bits=p.getImageData(0,0,surface.width,surface.height)
   for(let i=3;i<bits.data.length;i+=4)bits.data[i]=bits.data[i]>110?255:0
   p.putImageData(bits,0,0);c.imageSmoothingEnabled=false
  }
  c.drawImage(surface,0,0,w,h)
 }else if(kind==='box')c.fillRect(0,0,w,h)
 else if(kind==='dot'){c.beginPath();c.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);c.fill()}
 else if(kind==='triangle'){c.beginPath();c.moveTo(w/2,0);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill()}
 else if(kind==='rings'||kind==='lines'){
  const n=v.count||12,s=v.stroke||6
  c.lineWidth=s
  for(let i=0;i<n;i++){
   const k=(i+.5)/n
   if(kind==='rings'){c.beginPath();c.ellipse(w/2,h/2,w*k/2,h*k/2,0,0,Math.PI*2);c.stroke()}
   else c.fillRect(w*k-s/2,0,s,h)
  }
 }
 c.restore()
}
export function paint(canvas:HTMLCanvasElement,d:Sheet){
 const c=canvas.getContext('2d')!
 c.setTransform(canvas.width/800,0,0,canvas.height/1000,0,0)
 c.fillStyle=d.paper;c.fillRect(0,0,800,1000)
 d.layers.forEach(v=>paintLayer(c,v))
}
export function hit(v:Layer,x:number,y:number){
 if(v.hidden||v.locked)return false
 const a=-v.angle*Math.PI/180,dx=x-v.x-v.w/2,dy=y-v.y-v.h/2
 const u=(dx*Math.cos(a)-dy*Math.sin(a))*2/v.w,b=(dx*Math.sin(a)+dy*Math.cos(a))*2/v.h
 if(v.kind==='dot')return u*u+b*b<=1
 if(v.kind==='triangle')return b>=-1&&b<=1&&Math.abs(u)<=(b+1)/2
 if(v.kind==='rings'||v.kind==='lines'){
  const n=v.count||12
  const k=v.kind==='rings'?Math.hypot(u,b):(u+1)/2
  if(v.kind==='lines'&&Math.abs(b)>1)return false
  const index=clamp(Math.floor(k*n),0,n-1)
  const radius=v.kind==='rings'?Math.min(v.w,v.h)/2:v.w
  return Math.abs(k-(index+.5)/n)*radius<=(v.stroke||6)/2+4
 }
 return Math.abs(u)<=1.01&&Math.abs(b)<=1.01
}
