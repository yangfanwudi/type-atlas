import {ramp} from './art.js'
// Render two moving scenes into independent planes; mask only the incoming plane.
// The timeline can be scrubbed in either direction. No history-dependent blending.
let surface
export function dissolve(c,f,draw,mode=0){
 if(f<=0)return
 if(f>=1){draw(c);return}
 const w=c.canvas.width,h=c.canvas.height
 if(!surface)surface=document.createElement('canvas')
 if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
 const top=surface.getContext('2d')
 top.setTransform(1,0,0,1,0,0);top.clearRect(0,0,w,h);top.save()
 top.scale(w/1920,h/1080);draw(top);top.restore()
 const a=ramp(f,0,1)
 if(mode){
  top.save();top.globalCompositeOperation='destination-in'
  const k=Math.hypot(w,h),p=a*1.75-.375
  let gradient
  if(mode===1){
   const X=p*w
   gradient=top.createLinearGradient(X-.35*w,0,X+.35*w,0)
  }else if(mode===2){
   const R=k*a*1.1
   gradient=top.createRadialGradient(.67*w,.42*h,Math.max(.01,R-.29*k),.67*w,.42*h,Math.max(.02,R))
  }else{
   const X=w-p*w
   gradient=top.createLinearGradient(X+.35*w,0,X-.35*w,0)
  }
  gradient.addColorStop(0,'black');gradient.addColorStop(1,'transparent');top.fillStyle=gradient;top.fillRect(0,0,w,h)
  top.restore()
 }
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=mode?1:a;c.drawImage(surface,0,0);c.restore()
}

