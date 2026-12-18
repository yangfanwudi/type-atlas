// Generative graphic studies, never reproductions of the historical logos.
export function edition(c,o,tools,colors,fonts){
 const {city:n,year,en,a,b,d,dx,dy,index,grid}=o
 const {txt,disc,ring,rect,line,turn,poly}=tools
 const [serif,sans,mono]=fonts
 const [r,u,y]=colors, k='#111826',f='#f6eed8',name=o.text.trim()||o.defaultText
 const dark=[26,29,32,36,38,41,42,44,45].includes(n)
 const paper=dark?k:f,ink=dark?f:k
 const text=(s,x,Y,size,color=ink,face=sans,weight=900,w=695)=>txt(s,x,Y,size,color,face,weight,'center',w)
 rect(0,0,800,1000,paper)
 const spiral=[26,29,41,42,45,46].includes(n)
 const block=[25,28,33,38,39,43].includes(n)
 const weight=12+Math.floor(b/4),step=5+a/11
 if(spiral){
  const petals={26:7,29:3,41:8,42:1,45:3,46:6}[n]
  turn(400,423,n/3,()=>{for(let i=0;i<petals;i++)turn(0,0,Math.PI*2*i/petals,()=>{
   for(let z=0;z<weight;z++){
    const color=[r,y,'#f46e3b',u,'#32aa96',ink][(i+Math.floor(z/4))%6]
    if(n===42){
     const q=z/weight*8.6*Math.PI
     ring(0,0,13+z*step,color,step*.66,q,q+Math.PI*1.33)
    }else if(n===46){
     rect(0,28+z*step,230-z*3,step*.81,color)
    }else{
     const radius=24+z*step*.55
     ring(n===41?202:134,n===29?97:27,radius,color,step*.37,n===26?0:-1.7,n===26?Math.PI*2:Math.PI*(n===45?1.12:.68))
    }
   }
  })})
 }else if(block){
  turn(400,421,(a-48)*.014,()=>{
   if(n===28||n===25){
    disc(dx,dy,220+b,r);rect(-103+dx,-103+dy,206,206,f)
    rect(-18, -315,36,630,n===28?u:k)
    ring(0,0,316,k,2);line(-313,0,313,0,k,2)
   }else if(n===33){
    for(let j=0;j<16;j++)turn(Math.cos(55*j)*164,Math.sin(34*j)*178,j*.96,()=>{rect(-116,-67,230,133,[r,y,k,u][j%4]);text('DADA'[j%4],0,49,138,f)})
    disc(dx,dy,49+b,f);text('?',dx,dy+64,160)
   }else if(n===39){
    turn(dx,dy,0,()=>{disc(-125,-229,37+b*.39,u);poly('M-330 -57Q-73 -210 305 -193Q235 -124 -330 -57',y);poly('M-230 277Q51 -170 330 110Q165 84 126 132Q70 71 -230 277',r)})
   }else{
    for(let j=0;j<10;j++)turn(dx,dy,(j-5)*.115,()=>{
     const h=115+j*18
     poly('M-45 236L13 -'+h+'L41 54L84 300Z',[r,y,'#32a884',u,ink][j%5])
    })
    disc(dx,dy,32+b,ink);disc(dx,dy,30+b,r)
   }
  })
 }else if([27,32,48].includes(n)){
  if(n===27){
   for(let j=0;j<11;j++)turn(400,382,j*.56,()=>{for(let i=0;i<9;i++)ring(0,185,63+i*5,r,1)})
   const chars=[...name]
   const size=Math.min(98,550/chars.length)
   chars.forEach((s,j)=>text(s,d>=40?400:400+(j-(chars.length-1)/2)*(size*.62+b*.24),d>=40?225+j*(size*.72+a*.22):443,size*.84,k,serif))
  }else{
   text(n===48?'K':'V',400,632,640,r,serif)
   for(let i=0;i<31;i++)turn(400,409,i*2*Math.PI/31,()=>ring(0,256,31+b*.46,i%2?ink:y,1+a/25))
   const chars=[...name],gap=Math.min(69,487/chars.length)
   rect(91,374,618,93,paper);chars.forEach((s,j)=>text(s,400+(j-(chars.length-1)/2)*gap+(index===j?dx:0),444+(index===j?dy:0),63,ink,serif,800,gap))
  }
 }else if([34,44].includes(n)){
  const str=[...name][0]||'A',size=13+a*.38
  for(let j=0;j<11;j++)for(let i=0;i<11;i++){
   if((i*j+n+Math.floor(d/20))%7<4)rect(400+(i-5.5)*size,419+(j-5.5)*size,size*.89,size*.89,i%3?r:y)
  }
  text(str,400,585,514,ink,mono,b>50?700:400)
 }else if(n===31||n===36){
  const rows=4+Math.round(a*.16)
  for(let i=0;i<rows;i++)for(let j=0;j<rows;j++){
   let g=628/rows
   turn(86+g*(i+.5),90+g*(j+.5),((i+j+(n===31?i:0))%4)*Math.PI/2,()=>{
    poly('M-46 -46L46 -46L-46 46Z',i+j<rows?r:n===31?u:y)
    disc(19,19,20,ink)
   },g/100)
  }
  if(grid)for(let i=0;i<=rows;i++){line(86+628*i/rows,66,86+628*i/rows,740,ink);line(56,90+628*i/rows,744,90+628*i/rows,ink)}
 }else{
  const x=400+dx+(b-50)*2.5,h=421+dy
  disc(x,h,105+a*1.6,y)
  for(let i=0;i<7;i++)turn(x,h,(i-3)*(n===40?.08:.28),()=>{
   if(n===35||n===40)poly('M-98 234Q-120 -120 92 -292 Q-100 -40 -98 234Z',i%2?r:u)
   else ring(0,57,108+i*(9+d*.11),i%2?r:u,9,-Math.PI*.84,Math.PI*.52)
  })
  ring(x,h,171+d*.82,ink,3.5)
 }
 if(n===31||n===36)txt(name,d<25?45:d<75?400:755,859,59+b*.49,ink,sans,880,d<25?'left':d<75?'center':'right',706)
 else text(name,400,856,97,ink,n===27||n===48?serif:sans,850)
 line(48,897,752,897,ink,2)
 txt(en,47,952,34,ink,mono,500,'left',534);txt(year,752,954,42,ink,sans,800,'right')
 txt('TYPE ATLAS    /    '+n,44,50,20,ink,mono,500)
}
