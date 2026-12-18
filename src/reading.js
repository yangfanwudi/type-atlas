import {pens,ramp,mix,serif,sans,mono} from './art.js'
import {print,showScan} from './prints.js'

export const credits={
 9:'《直指》下卷展陈照片    /    CC0',
 11:'1780 年创刊    /    图为 1781 年 3 月 10 日头版',
 13:'维吉尔袖珍本内页    /    1501 年印本'
}
export const specimenText='字列里的偏移与墨色 参考图《直指》下卷展陈 栏线 三栏 同一行文字 正体 斜体 书页 字形示意 站名字母的开口与圆形 转乘 线路示意 宣言 文学 漫画 月刊 从右向左 右边界 连写 近读 奢华 远看 垃圾 折痕 纸面 运动 展开号召 肖像 取景 同一轮廓 双色 三色 侧身 跳跃 奔跑 投掷 关系 КНИГИ! الهلال YELLOW FEVER LUCÍA'
export function specimen(c,id,t,[bg,fg,accent]){
 const {line,rect,txt,disc,turn,poly}=pens(c)
 const at=(a,b)=>ramp(t,a,b),p=at(5.2,11.65)
 const label=(s,x,y,col=fg)=>txt(s,x,y,30,col,sans,560)
 const fade=(u,fn)=>{c.save();c.globalAlpha*=u;fn();c.restore()}
 if(id===9){
  const area=showScan(c,9,570,507,960+48*p,754)
  const right=area.x+area.width
  line(right+48,150,right+48,858,accent,2)
  label('《直指》下卷展陈',area.x,909)
  label('字列里的偏移与墨色 · 示意',1184,182)
  for(let k=0;k<2;k++){
   const x=1650-279*k
   const str=['直指心','體要節'][k]
   const u=at(5.5+k*.6,7.7+k*.6)
   line(x-130,245,x-130,247+609*u,accent,1.5)
   for(let n=0;n<3;n++){
    const d=at(5.3+n*.33+k*.52,6.8+n*.33+k*.52),pos=n+k*4
    const shift=at(7.1,9.65)*Math.sin(pos*7)*10
    fade(d*(1-at(7.5,10.4)*((pos*7)%5)*.112),()=>{
     txt(str[n],x+shift,397+198*n+18*(1-d),164,pos===2?accent:fg,serif,830,'center')
    })
   }
  }
  return
 }
 if(id===11){
  const area=showScan(c,id,389,481,565,735)
  label('1781 年 3 月 10 日头版',area.x,904)
  const left=755,wide=1068
  txt('BENGAL',left,294,177,fg,serif,875,'left',wide)
  txt('GAZETTE',left,439,154,fg,serif,620,'left',wide)
  line(left,482,left+wide,482,fg,4)
  const u=at(6.3,10.3)
  for(let j=0;j<3;j++){
   const x=left+j*366
   for(let k=0;k<12;k++){
    const gap=28*u
    const len=(k===4||k===11)?.67:1
    rect(x,514+k*30,(366-gap)*mix(1,len,u),k===0?13:6,k===0?accent:fg)
   }
   if(j>0)line(x-14,500,x-14,500+366*u,accent,4)
  }
  fade(u,()=>{for(let j=1;j<=2;j++){
   const x=area.x+area.width*j/3
   line(x,area.y+area.height*.257,x,area.y+area.height*.952,accent,4)
  }})
  return
 }
 if(id===13){
  const u=at(6.2,10.8)
  const page=showScan(c,id,374,496,490,758)
  label('1501 年印本',page.x,908)
  const x=761,y=259
  label('正体',x,169);label('斜体',x+564,169,accent)
  txt('Aa',x-13,y+231,317,fg,serif,545,'left',474)
  turn(x+551,y+231,0,()=>{
   c.transform(1,0,-.22*u,1,0,0)
   txt('Aa',0,0,317,accent,serif,545,'left',466-120*u)
  })
  line(x-7,506,1805,506,accent,2)
  const str='Arma virumque cano'
  c.font='530 77px '+serif
  const width=Math.min(950,c.measureText(str).width)
  txt(str,x,654,77,fg,serif,530,'left',width)
  turn(x,788,0,()=>{
   c.transform(1,0,-.18*u,1,0,0)
   txt(str,0,0,77,accent,serif,530,'left',width*(1-.23*u))
  })
  line(x,841,x+width,841,fg,2)
  rect(x+width*(1-.23*u),835,width*.23*u,14,accent)
  return
 }
 if(id===14){
  const u=at(6.45,9.68)
  txt('O',153,613,517,fg,sans,630,'left',461)
  txt('C',643,613,517,accent,sans,630,'left',467)
  line(121,616,1143,616,fg,2)
  line(121,254,1143,254,fg,1)
  fade(u,()=>{line(972,428,1171,428,accent,5);disc(1171,428,9,accent)})
  label('圆形',172,705);label('开口',674,705,accent)
  turn(1490,450,0,()=>{
   const {ring}=pens(c)
   ring(0,0,225,accent,72,0,6.284*at(4.3,6.74))
   rect(-340,-64,680,128,fg)
   txt('OXFORD CIRCUS',0,22,63,bg,sans,770,'center',620)
  })
  txt('JOHNSTON    /    1916',137,880,42,fg,mono,400)
  label('站名字形示意',1389,830)
  return
 }
 if(id===17){
  const colors=['#e43a25','#107856','#1462a5','#f0ac21','#272224']
  const u=at(5.65,9.87)
  for(let i=0;i<5;i++){
   const x=207+i*182,y=472+i*67,dx=213
   const sx=x+dx,sy=y-dx
   c.strokeStyle=colors[i];c.lineWidth=31;c.lineJoin='round'
   c.beginPath();c.moveTo(x,91)
   c.bezierCurveTo(x-240*(1-u),189,x+102*(1-u),sy-85,x,sy)
   c.bezierCurveTo(x+42,sy+42+143*(1-u),sx-76,y-76-108*(1-u),sx,y)
   c.bezierCurveTo(sx+186,y+208*(1-u),1456,y-207*(1-u),1830,y)
   c.stroke()
   for(let j=0;j<2;j++)disc(x,158+j*74,8,bg)
   for(let j=0;j<4;j++)disc(1300+j*148,y,8,bg)
  }
  fade(at(9,11.25),()=>{
   line(1448,472,1448,740,fg,43);line(1448,472,1448,740,bg,25)
   for(let j=0;j<5;j++)disc(1448,472+j*67,9,bg)
   label('转乘',1415,827)
  })
  txt('NYC',99,880,202,fg,sans,940)
  txt('45°',1747,293,163,fg,sans,830,'right')
  label('线路示意',1621,366)
  return
 }
 if(id===19){
  const glyph=['1000101000100110','1000100101001001','1000100010001001','1000100101001001','1110101000100110']
  const u=at(6.8,11.14),z=mix(4.15,1,u)
  c.save();c.beginPath();c.rect(70,122,1780,600);c.clip()
  c.translate(960,422);c.scale(z,z)
  for(let row=0;row<5;row++)for(let k=0;k<16;k++)if(glyph[row][k]==='1'){
   for(let j=0;j<4;j++)txt('LUXO',(k-7.5)*100,((row-2)*112+(j-1.5)*27)+9,28,fg,serif,860,'center',97)
  }
  c.restore()
  line(100,750,1820,750,fg,2)
  txt('LUXO',98,881,119,fg,serif,860)
  label('近读 · 奢华',504,861)
  fade(at(9.7,11.6),()=>{txt('LIXO',1121,881,119,accent,serif,860);label('远看 · 垃圾',1525,861,accent)})
  return
 }
 if(id===20){
  txt('Martín Fierro',85,325,234,fg,serif,880,'left',1740)
  line(88,367,1827,367,fg,6)
  const labels=['宣言','文学','漫画']
  for(let j=0;j<3;j++){
   const u=at(5+j*.85,6.85+j*.85),x=92+j*594
   fade(u,()=>{
    if(j)line(x-26,395,x-26,394+476*u,fg,2)
    txt(labels[j],x,498,89,j===0?accent:fg,serif,900)
    if(j===2){
     c.save();c.beginPath();c.rect(x,548,537,310);c.clip();print(c,id,x,337,537,671);c.restore()
    }else{
     for(let k=0;k<10;k++)rect(x,548+k*33,(j===0?528:486)*(k===9?.57:k===5?.78:1),j===0?14:6,fg)
    }
   })
  }
  return
 }
 if(id===21){
  const u=at(5.98,10.24),moving=at(6.47,10.6)
  disc(382,477,268,accent);disc(478+82*u,422,245,bg)
  c.save();c.direction='rtl'
  txt('الهلال',1750,500,363,fg,serif,675,'right',932)
  c.restore()
  line(1772,158,1772,156+679*at(4.8,6.4),accent,4)
  for(let j=0;j<5;j++){
   const width=[901,756,954,648,817][j]*at(6.3+j*.37,8.1+j*.37)
   rect(1740-width,591+j*41,width,11,fg)
  }
  const x=1740-926*moving
  line(1740,854,x,854,accent,5)
  poly('M'+x+' 854l33 -17v34z',accent)
  label('从右向左',309,856)
 }
}
