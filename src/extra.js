// Local reinterpretations for the sixteen supporting stops, sharing the seven labs.
export function extra(c,o,pens,colors,fonts){
 const {city:n,year,en,a,b,d,dx,dy,index,grid}=o
 const [r,u,y]=colors,[serif,sans,mono]=fonts
 const {rect,line,ring,disc,txt,poly,turn}=pens
 const f='#f3eedb',k='#121d25', name=o.text?.trim()||o.defaultText||en
 const label=(text,X,Y,size,fill=k,font=sans,wt=800,max=710)=>txt(text,X,Y,size,fill,font,wt,'center',max)
 const columns=()=>{if(grid){const count=4+Math.round(a*.16);for(let i=0;i<=count;i++)line(40+i*720/count,0,40+i*720/count,1000,'#ff5230b0',2)
 for(let i=0;i<15;i++)line(0,i*75,800,i*75,'#ff523090',1.5)}}
 const head=(Y,size,color)=>txt(name,d<25?45:d<75?400:755,Y,size,color,sans,900,d<25?'left':d<75?'center':'right',700)
 const byline=(col=k)=>{line(44,897,756,897,col,2);txt(en,44,955,34,col,mono,500,'left',535);txt(year,756,956,42,col,sans,850,'right')}
 const portrait=(x0,y0,s)=>{
  turn(x0,y0,-.12,()=>{
   poly('M-200 310Q-168 166 -71 147L-62 44H76L73 140Q170 140 244 310Z',u)
   disc(-25,-31,183,k);disc(99,-3,103,k);disc(-98,39,114,k)
   poly('M-95 -14Q6 -19 54 -139Q128 -57 108 18Q100 110 31 154Q-59 153 -95 35Z',f)
   poly('M-61 9Q-21 -4 9 10Q-15 32 -61 9M43 9Q74 -10 99 4Q76 28 43 9',k)
   poly('M2 87Q12 74 24 82Q36 76 53 83Q26 108 2 87',r)
   disc(-94,62,17,y);disc(111,60,15,y)
   poly('M-56 146L38 220L-38 280M76 154L38 220L135 278',null,f,6)
  },s)
 }
 rect(0,0,800,1000,f)
 if(n===9){
  rect(0,0,800,1000,'#ccb482')
  for(const m of [33,39,49]){c.strokeStyle=k;c.lineWidth=2;c.strokeRect(m,m,800-2*m,1000-2*m)}
  const gap=41+b*.42,space=32+a*.21
  const sample='直指人心見性成佛白雲和尚抄錄佛祖直指心體要節下卷高麗清州牧外興德寺鑄字印施'
  if(d>=40){
   for(let j=0;j<Math.floor(540/gap);j++){
    let x=572-j*gap
    line(x+gap*.5,49,x+gap*.5,949,k)
    for(let i=0;i<Math.floor(744/space);i++)label(sample[(i+j*11)%sample.length],x,116+i*space,32,k,serif,800)
   }
   let chars=[...name],step=Math.min(71,790/chars.length)
   chars.forEach((s,j)=>label(s,680,133+j*step,step*.75,k,serif,900,70))
  }else{
   label(name,400,200,75,k,serif)
   for(let j=0;j<Math.floor(552/gap);j++)for(let i=0;i<Math.floor(640/space);i++)label(sample[(i+j*13)%sample.length],88+i*space,307+j*gap,30,k,serif)
  }
  txt('1377',86,919,56,r,serif,900)
 }else if(n===10||n===22){
  if(n===10){
   rect(26,26,748,948,u);rect(45,45,710,910,f)
   for(let i=0;i<5;i++){c.strokeStyle=i%2?y:u;c.lineWidth=4;c.strokeRect(76+12*i,258+12*i,648-i*24,577-24*i)}
   disc(400,552,223,r)
   c.save();c.beginPath();c.rect(52,259,696,578);c.clip();portrait(407+dx,543+dy,.88+b*.004);c.restore()
   label(name,400,194,127,u,serif,900,605);label('SHANGHAI   ·   1926',400,920,44,u,serif)
  }else{
   rect(0,0,800,1000,y)
   for(let i=-6;i<14;i++)for(let j=0;j<4;j++)disc(69*j+42,72*i+13,28-(i+5)*.9,r)
   turn(470+dx,501+dy,.17,()=>{disc(0,0,335,k);for(let i=0;i<29;i++)ring(0,0,156+i*6,'#ffffff59',1);disc(0,0,107,u);disc(0,0,14,f)},.68+b*.005)
   rect(34,57,732,142,u);label(name,400,170,119,f,sans,950,673)
   byline()
  }
 }else if(n===11||n===13){
  c.fillStyle=n===13?'#ddccaa':'#ede9d9';c.fillRect(0,0,800,1000)
  for(const Y of [54,63,292,296,356,916])line(47,Y,753,Y,k,Y===63?5:2)
  const chars=[...name].slice(0,24),space=Math.min(85,664/chars.length)
  chars.forEach((s,j)=>turn(400+space*(j-(chars.length-1)/2)+(index===j?dx:0),218+(index===j?dy:0),0,()=>{if(n===13)c.transform(1,0,-.19,1,0,0);label(s,0,0,space*1.68,n===11?k:r,serif,900,space)}))
  label(en+'    /    '+year,400,337,26,k,mono,400)
  const count=n===11?3:2,gap=8+d*.26,W=(690-gap*(count-1))/count
  for(let i=0;i<count;i++){
   const X=55+(W+gap)*i
   if(i)line(X-gap*.5,362,X-gap*.5,900,k,1)
   const story=n===11?'The General Advertiser. Saturday, January. Printed in Calcutta. Public notices and news. ':'Arma virumque cano, Troiae qui primus ab oris Italiam fato profugus Laviniaque venit litora. '
   for(let j=0;j<24;j++){
    const str=(story+story).slice(j*7%story.length,j*7%story.length+45)
    turn(X,393+j*21.5,0,()=>{if(n===13)c.transform(1,0,-.18,1,0,0);txt(str,0,0,14+a*.085,j%9===0?r:k,serif,800,'left',W*(.77+b*.0023))})
   }
  }
  label('·    I    ·',400,967,22,k,serif)
 }else if(n===12||n===24){
  if(n===12){
   rect(0,0,800,1000,'#c5cdb3')
   disc(400-3*(d-50),282,141,r)
   poly('M0 458L800 310V880H0Z',u)
   poly('M80 880L502 652L279 539L568 398L371 364L438 274L403 364L618 394L412 548L675 651L436 880Z',f)
   turn(400+dx+(50-b)*3,592+dy,0,()=>{disc(0,-50,14,k);rect(-16,-33,32,48,k);poly('M-12 8L-37 51M9 8L27 46',null,k,13)},.6+a*.011)
   label(name,400,140,79,k,serif,850)
  }else{
   rect(0,0,800,1000,u)
   turn(392+dx+(50-b)*2,411+dy,-.25,()=>{
    disc(119,-176,55,y)
    for(const [x,z,t] of [[-98,-90,.19],[65,-45,2.58],[-160,86,2.97],[6,140,.44]]){
     turn(x,z,t,()=>poly('M-171 83Q-135 6 -25 -41Q-7 -52 22 -29Q122 27 146 95L-5 23Z',f))
    }
   },.65+a*.0058)
   ring(400,386,287+d*.74,y,4)
   label(name,400,824,104,f,sans,950)
  }
  byline(n===12?k:f)
 }else if(n===14||n===20||n===21){
  const count=4+Math.round(a*.16)
  if(n===14){
   ring(400,427,268,r,70)
   rect(36,353,728,147,u)
   head(451,52+b*.51,f)
   for(let j=0;j<count;j++)disc(102+596*j/(count-1),813,8,u)
   line(102,813,698,813,u,5)
  }else if(n===21){
   rect(0,0,800,1000,u)
   disc(400,373,290,y);disc(469,335,260,u)
   for(let j=0;j<count;j++){let q=2*Math.PI*j/count;disc(440+161*Math.sin(q),311+161*Math.cos(q),6,f)}
   head(799,72+.72*b,f)
  }else{
   rect(0,0,800,1000,y);rect(69,63,102,754,r)
   for(let j=0;j<count;j++){
    const Y=152+j*502/count
    rect(224,Y,500-j%3*32,213/count,k)
   }
   rect(43,284,718,171,f);head(400,50+b*.72,k)
   label('REVISTA   /   II',474,796,61,k,serif,800)
  }
  byline(n===21?f:k);columns()
 }else if(n===15||n===16||n===23){
  turn(400,426,(a-70)*.016,()=>{
   if(n===15){
    rect(-405,-544,793,759,k);rect(-397,-524,492,410,f);rect(112,-403,268,289,r);rect(-400,-96,247,299,u)
    rect(-134,-96,512,299,f);rect(-388,232,250,114,y)
    rect(-46+dx,-257+dy,100+b*2,190,r)
   }else if(n===16){
    disc(-187+dx,-4+dy,155+b,k);disc(-95+dx,dy-56,82,f)
    poly('M-138 50L460 -370V257Z',r);rect(-445,226,891,26,k)
   }else{
    rect(-488,-303,982,539,u)
    turn(dx,dy,0,()=>{poly('M-240 -211L43 -325L221 16L-75 149Z',y);poly('M-75 149L221 16L192 322L-129 392Z',r);poly('M-240 -211L-75 149L-129 392Z',f)},.8+b/250)
   }
   label(name,n===16?111:0,n===15?97:n===16?48:66,114,n===15?k:f,sans,950,n===16?421:688)
  })
  byline()
 }else if(n===17||n===18){
  if(n===17){
   for(let j=0;j<Math.floor(b*.08)+4;j++){
    const col=[u,r,'#398455',y,'#251e52'][j%5],x=(j-4)*(19+a*.21)
    poly('M'+(x+250)+' -35V262L'+(x+491)+' 503V740',null,col,10+a*.06)
    for(let t=0;t<5;t++)disc(x+250,51+t*44,7,f)
    for(let t=0;t<4;t++)disc(x+491,534+t*49,7,f)
   }
  }else{
   rect(0,0,800,1000,r)
   for(let i=0;i<3;i++)portrait(144+i*256,399,Math.min(.95,.48+b*.004))
   for(let i=0;i<9+b*.14;i++)ring(402,389,213+i*(6+a*.1),f,1.7)
  }
  rect(0,727,800,273,f);label(name,400,859,109,k,sans,900);byline()
 }else if(n===19){
  const size=19+a*.145
  for(let j=0;j<9;j++){
   const row=['1000010001001000101110','1000010001010100101001','1000010001001000101001','1000010001001000101001','1000010001010100101001','1000010001100010101001','1111001110100010101110'][j]
   if(row)for(let i=0;i<row.length;i++)if(row[i]==='1')for(let m=0;m<4;m++)label('LUXO',58+i*31,275+j*58+m*12,size*.44,j%2?k:r,serif,b>50?900:500,21+d/10)
  }
  label(name,400,806,85,k,sans,b>50?900:600);byline()
 }
}
