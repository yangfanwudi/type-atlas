import captions from './shorts.json'
import {byId} from './collection'
import {pens,sans,serif,mono,ramp,mix} from './art.js'
import {print,firstIssue,coverStudy,showScan,hasScan} from './prints.js'
import {credits,specimen,specimenText} from './reading.js'
import {dissolve} from './cuts.js'
const palettes=[['#f1daad','#291b12','#aa4026'],['#242221','#fde7cf','#ed866c'],['#fbf5dd','#0a2950','#db5120'],['#161c35','#f4ecd8','#e9b937'],['#f0e2c9','#29221f','#ab2d1c'],['#e8eee8','#16253e','#d52f1d'],['#faf7ef','#0f1940','#1145be'],['#f5e6cb','#171717','#ca3222'],['#f9f3e9','#121416','#1546ae'],['#2f1a2c','#f6f0da','#fe807c'],['#f1eee7','#1b1a1c','#bf2c46'],['#ffbc33','#121517','#a01a25'],['#172e36','#eddfb8','#ffa448'],['#2d1721','#ffdbab','#ff723b'],['#f4ecdc','#14233a','#1d5cab'],['#053c75','#f7f1df','#ffc441']]
let shortFonts
export function loadShortFonts(){
 if(!shortFonts){
  const copy=specimenText+Object.values(credits).join('')+captions.map((lines,i)=>{
   const city=byId(i+9)
   return lines.join('')+city.work+city.artist+city.en+city.style
  }).join('')+'字里世界图像为 AI 风格演绎 直指心體要節 КНИГИ الهلال 0123456789 创刊号原封面自右向左读刊名肖像取景变化沿用原刊头插画为'
  shortFonts=Promise.all([serif,sans,mono].map(font=>document.fonts.load('500 42px '+font,copy)))
 }
 return shortFonts
}
export function paintShort(canvas,id,t,cc=true){
 const ctx=canvas.getContext('2d'),[bg,fg,accent]=palettes[id-9],city=byId(id),[name,title,...lines]=captions[id-9]
 const inv=id%2===0,at=(s,e)=>ramp(t,s,e)
 const trim=inv?1015:90
 function opening(c){
  const {rect,txt,line}=pens(c),p=at(0,3.6),year=city.date
  rect(0,0,1920,1080,'#101010')
  c.save();c.globalAlpha=.58;print(c,id,0,-650,1920,2400);c.restore()
  const shade=c.createLinearGradient(0,0,1580,0)
  shade.addColorStop(0,'#090705fa');shade.addColorStop(.47,'#100d0bc9');shade.addColorStop(1,'#110b064f')
  rect(0,0,1920,1080,shade)
  c.save();c.translate(1391,500);c.rotate(-.055)
  c.shadowColor='#000b';c.shadowOffsetY=19;c.shadowBlur=40
  if(id===10)firstIssue(c,0,0,838+20*p)
  else if(hasScan(id))showScan(c,id,0,0,855+30*p,834+22*p)
  else{
   rect(-351,-437,702,874,'#eadfc4');c.shadowColor='transparent'
   print(c,id,-343,-429,686,858)
  }
  c.restore()
  txt('TYPE ATLAS    /    '+String(id-8).padStart(2,'0')+'    —    '+city.en,105,145,26,'#f7dcba',mono,400,'left',784)
  line(105,190,105+p*751,190,'#f7dcba96',1.5)
  txt(year,97,391,112,'#eab578',serif,580)
  txt(name,96,599+30*(1-p),150,'#fff6e7',serif,700,'left',842)
  txt(title,105,726,47,'#fff6e7',serif,520,'left',785)
  txt(id===10?'《良友》创刊号原封面    /    1926 年 2 月 15 日':credits[id]||'AI 风格演绎   /   '+city.style,105,847,24,'#dbcab3',sans,440)
 }
 function demo(c){
  const {rect,txt,ring,disc,line,turn,poly}=pens(c)
  rect(0,0,1920,1080,bg)
  const p=at(4.4,12.7),q=at(6,11.8),X=960,Y=512
  if([9,11,13,14,17,19,20,21].includes(id)){
   specimen(c,id,t,palettes[id-9])
  }else if(id===16){
   c.save();c.beginPath();c.rect(72,139,287,733);c.clip()
   print(c,id,36,111,784,980);c.restore()
   const spread=at(5.6,10.7)
   const originX=344,originY=629
   turn(originX,originY,-.14,()=>{
    const extent=645+792*spread
    poly('M0 -38L'+extent+' '+(-115-166*spread)+'V'+(151+168*spread)+'L0 39Z',accent)
    const text='КНИГИ!'
    for(let j=0;j<6;j++){
     const height=94+j*(14+32*spread)
     txt(text[j],extent*(.23+.133*j),height*.36,height,bg,sans,900,'center',extent*.124)
    }
   })
   txt('КНИГИ!   /   书籍！',670,871,53,fg,sans,820)
  }else if(id===15){
   const u=at(5.25,9.1),v=at(7.2,11)
   const left=619+227*v,down=470-102*v
   rect(120,134,left-120,down-134,fg)
   rect(142,156,left-145,down-158,'#f4f2e7')
   rect(left,134,1675-left,down-134,accent)
   rect(120,down,416,390+102*v,'#efba27')
   rect(536,down,1259,860-down,'#f4f2e7')
   line(120,down,120+1675*u,down,fg,30);line(left,134,left,134+(down-134)*u,fg,30)
   line(536,down,536,down+(860-down)*u,fg,30)
   line(120,860,1795,860,fg,25)
   txt('DE STIJL',621,780,228,fg,sans,930,'left',1112)
  }else if(id===23){
   const fold=at(5.63,10.37)
   turn(X,Y-26,(p-.5)*-.38,()=>{
    const pts=[[-691,251],[-12,-333],[692,173],[33,302]]
    const pivot=[mix(-317,12,fold),mix(162,-8,fold)]
    for(let j=0;j<3;j++){
     const start=pts[j],end=pts[j+1]
     poly('M'+start.join(' ')+'L'+end.join(' ')+'L'+pivot.join(' ')+'Z',[accent,'#df402c','#edb931'][j])
    }
    poly('M-691 251L'+pivot.join(' ')+'L33 302Z','#193861')
    txt('1956',-234,151,171,bg,sans,910)
   })
   txt('MELBOURNE',1340,874,51,fg,sans,750)
  }else if(id===10){
   const focus=at(7.48,8.53)*(1-at(10.24,11.54))
   for(let v=0;v<3;v++){
    const x=86+604*v,u=at(4.35+.29*v,5.98+.29*v)
    c.save();c.globalAlpha=u;c.translate(0,48*(1-u))
    coverStudy(c,v,x,126,540,675,.38*focus)
    txt(['肖像演绎','创刊号肖像 · 胡蝶','取景变化'][v],x+270,865,29,fg,sans,520,'center')
    c.restore()
   }
   c.save();c.globalAlpha=focus
   for(const x of [28,1850])line(x,218,x+42,218,accent,3)
   for(const x of [633,1237])line(x,218,x+50,218,accent,3)
   c.restore()
  }else if(id===18){
   for(let v=0;v<3;v++){
    const x=354+v*606,u=at(4.7+.7*v,8.5+.7*v)
    c.save();c.beginPath();c.rect(x-284,149,568,710*u);c.clip()
    print(c,id,x-284,149,568,710)
    if(v!==1){
     c.globalCompositeOperation='color'
     rect(x-284,149,568,710,v===0?'#e42a60':'#09ad9e')
    }
    c.restore()
   }
  }else if(id===22){
   const cx=980+346*q,cy=517
   disc(cx,cy,393,'#141218')
   for(let i=0;i<62;i++)ring(cx,cy,163+i*3.6,i%6?'#f4e2be31':'#f2f0cf70',1)
   disc(cx,cy,137,'#e94a24');disc(cx,cy,18,'#191619')
   turn(cx,cy,q*Math.PI*2,()=>txt('FELA',0,-42,46,fg,sans,900,'center'))
   c.save();c.beginPath();c.rect(229,114,794,794);c.clip()
   print(c,id,229,114,794,992.5);c.restore()
   txt('1976',1510,816,126,accent,serif,740)
  }else if(id===12){
   const points=[[465,805],[816,684],[480,552],[1075,411],[801,327],[1395,202]]
   c.lineJoin='round';c.lineCap='round'
   for(let j=0;j<5;j++){
    const start=points[j],end=points[j+1],u=at(4.4+1.1*j,5.7+j*1.1)
    line(...start,mix(start[0],end[0],u),mix(start[1],end[1],u),accent,58-j*10)
   }
   c.lineCap='butt'
   disc(1395,160,38,fg);rect(1389,160,12,49,fg)
   const walk=at(6.1,11.68)
   const shift=Math.floor(walk*2.99),a=points[shift],b=points[shift+1]
   turn(mix(a[0],b[0],walk*2.99-shift),mix(a[1],b[1],walk*2.99-shift),0,()=>{disc(0,-109,17,fg);poly('M-14 -87L14 -87L30 -24H-22Z','#e34824');line(-8,-26,-20,0,fg,10);line(7,-26,18,0,fg,10)},1.25-.82*q)
   txt('1987',1440,856,121,fg,serif,650)
  }else if(id===24){
   for(let j=0;j<3;j++){
    const x=335+629*j
    turn(x,418,.26*(j-1)*q,()=>{
    for(const [x,y,ang,k] of [[-44,-94,.12,1],[94,-70,2.66,-1],[-106,60,3.15,-1],[18,164,.36,1]]){
     turn(x,y,ang+k*(j-1)*q*.77,()=>poly('M-177 64Q-107 -64 0 -69Q35 -75 158 84L0 7Q-97 39 -177 64',fg))
    }
    disc(66+37*j,-208,44,accent)
    },.84)
    txt(['奔跑','跳跃','投掷'][j],x,775,32,fg,sans,520,'center')
   }
   txt('SYDNEY     2000',960,895,58,fg,sans,800,'center')
  }
  rect(0,0,1920,89,bg);txt(id===10?'上海    /    刊名自右向左读「良友」':name+'    /    '+city.style,70,58,26,fg,sans,600)
  txt('TYPE ATLAS     '+city.year,1840,58,24,fg,mono,400,'right')
 }
 function end(c){
  const {rect,txt,line}=pens(c)
  rect(0,0,1920,1080,bg)
  // Leave the complete print in view for two seconds before the playlist crossfade.
  const width=mix(654,684,at(11.8,15.2)),height=width*1.25
  c.save()
  c.imageSmoothingQuality='high'
  print(c,id,(inv?509:1382)-width/2,496-height/2,width,height)
  c.restore()
  const reveal=(start,dy,draw)=>{
   const u=at(start,start+.82)
   if(!u)return
   c.save();c.globalAlpha*=u;c.translate(0,dy*(1-u));draw();c.restore()
  }
  reveal(12.1,12,()=>{
   txt(name,trim,242,37,fg,sans,670,'left',550)
   txt(city.date,trim+778,242,32,fg,mono,400,'right',208)
  })
  reveal(12.42,25,()=>txt(city.style,trim-5,470,102,accent,serif,820,'left',790))
  const rule=at(12.72,13.97)
  if(rule)line(trim,554,trim+778*rule,554,fg,2)
  reveal(13.03,18,()=>txt(city.work,trim,674,50,fg,serif,760,'left',782))
  reveal(13.32,14,()=>txt(city.artist,trim,751,30,fg,sans,510,'left',778))
  reveal(13.64,9,()=>txt(id===10?'沿用原刊头    /    肖像为 AI 风格演绎':'图像为 AI 风格演绎',trim,856,23,fg,sans,440))
 }
 ctx.save();ctx.scale(canvas.width/1920,canvas.height/1080)
 if(t<5.9){opening(ctx);dissolve(ctx,(t-4.1)/1.8,demo,id%4)}
 else {if(t<13.6)demo(ctx);dissolve(ctx,(t-11.8)/1.8,end)}
 if(cc){const index=Math.min(2,Math.floor(t/6)),s=lines[index],{rect,txt}=pens(ctx)
  ctx.globalAlpha=at(6*index,6*index+.3)*(1-at(6*index+5.7,6*index+6))
  ctx.font='500 38px '+sans
  const w=Math.min(1790,ctx.measureText(s).width+88);rect(960-w/2,942,w,83,'#070b13ed');txt(s,960,997,38,'#fffaf0',sans,500,'center',1712)}
 ctx.restore()
}

