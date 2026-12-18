import {edition} from './editions.js'
import {extra} from './extra.js'
// Original type studies. Coordinates are independent of screen and export size.
export const serif='"Noto Serif SC Variable", SimSun, serif',sans='"Archivo Variable","Noto Sans SC Variable","Microsoft YaHei", sans-serif', mono='"IBM Plex Mono", Consolas, monospace'
export const ink='#191919', paper='#f1ead6',red='#d93d22'
export const palettes=[['#d53c22','#18468c','#efb526'],['#176458','#302550','#f39b6c'],['#b21e56','#143549','#75bfd3'],['#2349aa','#d35f38','#ffcf39']]
export const clamp=x=>Math.max(0,Math.min(1,x))
export const ramp=(v,from,to)=>{const u=clamp((v-from)/(to-from));return u*u*(3-2*u)}
export const mix=(a,b,v)=>a+(b-a)*v
export function pens(c){
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const line=(x,y,X,Y,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 const ring=(x,y,r,color,width=1,start=0,end=2*Math.PI)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,start,end);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 const disc=(x,y,r,color)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 const txt=(s,x,y,size,color=ink,font=sans,weight=600,align='left',max=2000)=>{
   c.fillStyle=color;c.textAlign=align;c.font=weight+' '+size+'px '+font;c.fillText(s,x,y,max)
 }
 const poly=(d,color,stroke,w=1)=>{const p=new Path2D(d);if(color){c.fillStyle=color;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
 const turn=(x,y,a,f,scale=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);f();c.restore()}
 return {rect,line,ring,disc,txt,poly,turn}
}
export const titles=['','般若波羅蜜','Biblia Latina','MOULIN ROUGE','BAUHAUS','musica viva','TOKYO 1964','MEXICO 68','Chicago']
export function runner(c,color){
 const {poly,disc}=pens(c)
 // Original sprint study, with a counter-rotating shoulder and folded trail leg
 poly('M-78 8 Q-95 -35 -38 -62 L52 -131 Q89 -156 118 -114 L135 -84 L100 -42 L4 7 L-47 58Z',color)
 poly('M66 -112 L132 -147 L151 -103 L100 -78Z',color)
 disc(151,-145,40,color)
 poly('M176 -160 L194 -128 L186 -126 L177 -103 L147 -112Z',color)
 poly('M76 -116 Q73 -142 26 -132 L-78 -142 L-157 -81 L-181 -55 L-146 -62 L-62 -109 L19 -76Z',color)
 poly('M90 -80 Q85 -45 130 -20 L187 11 Q204 20 219 -2 L274 -84 L299 -113 L295 -129 L266 -111 L197 -36 L139 -99Z',color)
 poly('M-67 2 Q-112 24 -123 97 L-139 145 L-264 124 L-278 90 L-296 86 L-309 159 L-293 160 L-271 153 L-129 188 Q-111 190 -98 174 L-36 87 L6 42Z',color)
 poly('M-54 39 Q-14 68 23 31 L119 -7 Q144 -12 154 12 L200 163 L242 194 L241 207 L164 196 L164 154 L112 49 L17 85 Q-43 95 -68 56Z',color)
}
export function drawArt(c,kind,option={},p=1){
 const {rect,line,ring,disc,txt,poly,turn}=pens(c), {a=50,b=50,d=50,scheme=0,dx=0,dy=0,index=0}=option
 let name=option.text?.trim()||titles[kind]
 const [r,blue,gold]=palettes[scheme], k='#171b1b',f='#f2ebd9'
 const g=(s,e)=>ramp(p,s,e)
 c.save(); c.beginPath();c.rect(0,0,800,1000);c.clip()
 rect(0,0,800,1000,f)
 if(option.city>24){edition(c,option,pens(c),[r,blue,gold],[serif,sans,mono]);c.restore();return}
 if(option.city>8){extra(c,option,pens(c),[r,blue,gold],[serif,sans,mono]);c.restore();return}
 if(kind===1){
  rect(0,0,800,1000,'#e3d0a7')
  for(let i=0;i<220;i++)line(0,i*5,800,i*5+2,'#87572211')
  const brown='#422a1b'
  for(const pad of [34,43,56]){c.lineWidth=pad===43?5:1.6;c.strokeStyle=brown;c.strokeRect(pad,pad,800-2*pad,1000-2*pad)}
  c.save();c.beginPath();c.rect(56,56,690,353*g(.01,.28));c.clip()
  disc(401,248,170,'#b54b2a');disc(401,248,144,'#d6b676')
  for(let j=0;j<96;j++){const q=j*Math.PI/48;line(401+145*Math.sin(q),248+145*Math.cos(q),401+190*Math.sin(q),248+190*Math.cos(q),brown,1.2)}
  for(let i=0;i<7;i++)ring(401,248,98+i*8,brown,1.6)
  for(const dir of [1,-1]){
   c.save();c.translate(400,0);c.scale(dir,1)
   for(let j=0;j<7;j++)turn(80+49*j,307+Math.cos(j)*34,0,()=>{for(let v=0;v<6;v++)ring(0,0,82-v*9,brown,2,Math.PI,2*Math.PI)})
   poly('M0 223Q71 232 98 311Q171 322 167 375L0 390Z','#e9ce90',brown,6)
   for(let j=0;j<9;j++)poly('M0 '+(245+j*16)+' Q65 '+(268+j*13)+' 83 '+(327+j*3),null,brown,2.2)
   c.restore()
  }
  disc(400,142,21,brown);disc(400,186,53,brown)
  poly('M359 176 Q400 146 441 176 L434 212 Q400 266 366 212Z','#ebcf92',brown,3)
  poly('M370 194 Q382 199 394 194 M406 194 Q418 199 430 194 M388 215 Q401 221 412 215',null,brown,3)
  for(let i=-7;i<8;i++)turn(400+i*41,396,0,()=>poly('M0 2 Q-38 -18 0 -50 Q38 -18 0 2','#d8b778',brown,3))
  c.restore()
  line(55,411,745,411,brown,4)
  const passage='如是我聞一時佛在舍衛國祇樹給孤獨園與大比丘眾千二百五十人俱爾時世尊食時著衣持鉢入舍衛大城乞食於其城中次第乞已還至本處飯食訖收衣鉢洗足已敷座而坐時長老須菩提在大眾中即從座起偏袒右肩右膝著地合掌恭敬而白佛言'
  const vertical=d>=40
  if(vertical){
   const charSpace=30+a*.138, gap=34+b*.29, rows=Math.floor(450/charSpace)
   for(let j=0;j<Math.floor(546/gap);j++){
    const x=595-j*gap;line(x+gap/2,412,x+gap/2,942,'#8c5627',1)
    for(let i=0;i<rows;i++)if(g(.18,.94)>(j+i/rows)*gap/545)txt(passage[(j*rows+i)%passage.length],x,471+i*charSpace,27,brown,serif,700,'center')
   }
   c.save();c.translate(679,455);c.scale(1,Math.min(1,430/([...name].length*57)))
   ;[...name].forEach((ch,i)=>txt(ch,0,i*57+41,45,brown,serif,850,'center',62));c.restore()
  }else{
   txt(name,399,509,56,brown,serif,800,'center',610)
   const len=Math.floor(615/(26+a*.15))
   for(let j=0;j<Math.floor(335/(31+b*.2));j++)for(let v=0;v<len;v++)txt(passage[(j*len+v)%passage.length],89+v*(26+a*.15),571+j*(31+b*.2),25,brown,serif,700)
  }
  rect(75,863,52,56,r);txt('印',101,904,37,f,serif,800,'center')
 }else if(kind===2){
  rect(0,0,800,1000,'#e5d6b4')
  const w=226+b*.98, gap=40+(d-50)*.3, sz=15+a/18
  txt('M  ·  CCCC  ·  LV',400,64,21,r,serif,850,'center')
  const words='In principio creavit Deus caelum et terram. Terra autem erat inanis et vacua et tenebrae erant super faciem abyssi et spiritus Dei ferebatur super aquas. Dixitque Deus fiat lux et facta est lux. Et vidit Deus lucem quod esset bona. '
  for(let col=0;col<2;col++){
   const x=400+(col?gap/2:-gap/2-w)
   for(let i=0;i<42;i++){
    const slide=g((i+col*12)*.014,.15+(i+col*12)*.014),j=i*11%words.length
    c.globalAlpha=slide
    const drop=i<5&&col===0?90:0
    txt((words+words).slice(j,j+44),x+drop+90*(1-slide),117+i*19.5,sz,(i%16===10)?r:k,serif,900,'left',w-drop)
   }
  }
  c.globalAlpha=1
  const chars=[...name].slice(0,24), spacing=Math.min(60,625/chars.length)
  rect(53,391,694,130,'#e5d6b4');line(57,394,738,394,k,1);line(57,517,738,517,k,1)
  chars.forEach((ch,j)=>{const sel=index===j
    const x=400+(j-(chars.length-1)/2)*spacing+(sel?dx:0), y=476+(sel?dy:0)-56*(1-g(j*.014,.7+j*.01))
    txt(ch,x,y,Math.min(75,spacing*1.52),j%4?r:blue,serif,900,'center',spacing*.98)
  })
  txt('I',400-gap/2-w+9,191,108,blue,serif,900);txt('XLII',400,969,19,r,serif,700,'center')
 }else if(kind===3){
  rect(0,0,800,1000,'#f8d66f')
  turn(400,555,-.33*(1-p),()=>{for(let i=0;i<22;i++)turn(0,0,i*Math.PI/11,()=>poly('M0 0L-100 -760L55 -760Z','#f3ac38'))})
  c.globalAlpha=g(.1,.4)
  for(let i=0;i<10;i++)disc(i*103-43,795+40*Math.cos(i),104,r)
  rect(0,781,800,219,r);c.globalAlpha=1
  turn(410+dx+110*(1-g(.15,.7)),500+dy,-.16-.15*Math.sin(6.28*p),()=>{
    poly('M-12 -91 Q55 -5 251 -106 Q324 -138 351 -42 Q213 14 228 151 Q163 143 114 244 Q55 175 -13 228 Q-81 137 -213 173 Q-178 84 -326 56 Q-238 -40 -70 -64Z',f,k,5)
    for(let i=0;i<10;i++)turn(-12,-48,i*.26-1.12,()=>poly('M0 0 Q-14 81 19 177 Q39 115 0 0',i%2?r:k))
    poly('M-31 116Q-32 210 -110 292L-164 267Q-199 296 -140 328L-88 352L-66 304L41 159Z',k)
    poly('M30 -31L247 -221L213 -253 Q208 -276 234 -266L292 -240L304 -212L82 58Z',k)
    poly('M-63 -186L-220 -137L-285 -213L-318 -211L-278 -159L-232 -93L-67 -126Z',k)
    poly('M-108 -181 Q-24 -228 25 -129L-2 -79L53 1L-99 -14L-78 -88Z',k)
    disc(-94,-239,43,k);disc(-143,-249,31,k);poly('M-89 -233L-43 -247L-31 -210L-65 -185Z',r)
    poly('M-163 -268Q-230 -380 -117 -304L-72 -255Z',r)
   },(.63+b*.0048)*g(0,.38))
   txt(name,400,130,100,r,'"Georgia",serif',900,'center',736)
   txt('B A L    D U    S O I R',400,191,27,k,sans,900,'center')
   txt('PARIS',400,933,137,k,serif,900,'center',735)
   txt('PLACE BLANCHE     /     1889',400,975,19,f,mono,500,'center')
 }else if(kind===4){
  const angle=(a-50)*.021-.42
  rect(46,48,710,7,k)
  txt('STAATLICHES',46,103,28,k,sans,850)
  txt('WEIMAR',754,103,28,k,sans,850,'right')
  disc(398+dx,423+dy,(144+b*1.33)*g(.02,.34),r)
  turn(385,469,angle*g(.05,.95),()=>{
   rect(-438,-68,870*g(.1,.48),76,k)
   for(let i=0;i<5;i++)rect(-405+i*24,12,9,134*g(i*.06,.59+i*.04),k)
   disc(-123,-92,79*g(.22,.54),blue)
   ring(-123,-92,46*g(.22,.54),f,3)
   disc(-123,-92,19*g(.22,.54),gold)
   turn(110,0,0,()=>poly('M0 -174L180 40L0 40Z',gold),g(.11,.62))
   rect(104,22,97,56*g(.34,.68),blue)
   rect(215,95,23,196*g(.37,.71),k)
   txt('19',-245,210,164,k,sans,900)
   txt('23',-51,210,164,k,sans,900)
   txt(name,0,-218+64*(1-g(.36,.89)),90,k,sans,900,'center',664)
  })
  rect(46,895,710,6,k)
  txt('AUSSTELLUNG',46,948,39,k,sans,900)
  txt('JULI — SEPT.',754,946,23,k,mono,500,'right')
 }else if(kind===5){
  const n=4+Math.round(a*.16),w=720/n, align=Math.round(d*.02),q=g(.44,.87)
  const cx=558,cy=263
  rect(0,0,800,1000,'#eeecdf')
  for(let j=0;j<8;j++){
   const t=g(.02+j*.039,.55+j*.042)
   ring(cx,cy,61+j*51,j%3===0?r:k,19+j*.65,-1.62+j*.38+(1-t)*1.7,-1.62+j*.38+(1-t)*1.7+t*(2.6+j%3*.77))
  }
  const X=(x)=>40+Math.round(x/w)*w
  const titleX=[40,400,760][align]
  const font=55+b*.75
  c.save();c.globalAlpha=q;rect(0,640,800,360,'#eeecdf');c.restore()
  txt(name,mix(355,titleX,q),mix(153,751,q),font,k,sans,850,['left','center','right'][align],align===0?720:680)
  txt('tonhalle',mix(236,X(0),q),mix(311,846,q),29,k,sans,800)
  txt('zürich',mix(537,X(0),q),mix(513,880,q),29,k,sans,800)
  txt('19.30',mix(253,X(349),q),mix(578,846,q),32,k,sans,800)
  txt('donnerstag',mix(33,X(349),q),mix(185,886,q),22,k,sans,700)
  txt('1957',mix(560,X(542),q),mix(463,846,q),31,r,sans,900)
  line(40,792,40+720*q,792,k,3)
  if(option.grid||p<.99){
   c.globalAlpha=option.grid?.53:g(.23,.47)*(1-g(.82,.98))*.67
   for(let j=0;j<=n;j++)line(40+j*w,0,40+j*w,1000,r,1.7)
   for(let j=0;j<26;j++)line(0,32+40*j,800,32+40*j,r,1)
   c.globalAlpha=1
  }
 }else if(kind===6){
  const x=398+dx-(b-50)*1.9, y=442+dy
  rect(0,0,800,1000,'#f5f0e4')
  txt('第 十 八 回 大 会',53,74,21,k,sans,700)
  txt('JAPAN',744,74,20,k,mono,400,'right')
  disc(510,331,(135+d)*g(.01,.36),r)
  for(let j=4;j>=0;j--){
    c.globalAlpha=j===0?g(.01,.23):.09*g(.02,.28)
    turn(x-j*47+121*(1-g(.45,.96)),y,-.07,()=>runner(c,k),.65+a*.006)
  }
  c.globalAlpha=1
  for(let i=0;i<5;i++)rect(50,694+i*6,700*g(.34,.68),1,k)
  txt(name,400,845,113,k,sans,930,'center',708)
  txt('OCTOBER   10 — 24',51,935,24,k,mono,500)
  txt('東京',746,945,53,r,sans,900,'right')
 }else if(kind===7){
  rect(0,0,800,1000,k)
  const col=[r,'#f27940',gold,f,'#238b9c',blue,'#e37ea1',f],step=11+a*.19
  for(let i=0;i<7+Math.floor(b*.32);i++){
   const u=g(.007*i,.58+.016*i)
   if(!u)continue
   for(const [x,y,s] of [[216,431,1],[584,431,-1]]){
    const begin=(1-u)*Math.PI*1.1
    ring(x,y,45+i*step,col[i%8],step*.79,begin,begin+Math.PI*2*u)
   }
  }
  rect(0,749,800,258,f)
  txt(name,400,902,113,k,sans,900,'center',745)
  txt('X I X    /    C I U D A D   D E   M É X I C O',400,960,22,k,mono,500,'center',721)
  txt('68',400,550,343,f,sans,920,'center',640)
  for(let j=0;j<4;j++){c.lineWidth=2;c.strokeStyle=k;c.strokeText('68',397+j*3,545+j*3,640)}
 }else{
  rect(0,0,800,1000,blue)
  for(let j=0;j<800;j+=12)for(let i=0;i<1000;i+=12)rect(j,i,2,2,'#d4eaef88')
  rect(75,85,684,804,k);rect(55,65,684,804,f)
  for(let i=0;i<6;i++)rect(71,77+7*i,653,3,k)
  rect(280,69,228,54,f)
  txt('Bitmap / 01',394,109,29,k,mono,500,'center')
  const size=35+a*.53, letter=['0011100','0110110','1100011','1100011','1111111','1100011','1100011']
  const X=400-size*3.5,Y=386-size*3.5
  for(let y=0;y<7;y++)for(let x=0;x<7;x++){
   const id=y*7+x
   const on=letter[y][x]==='1'
   const shift=(1-g(.36,.93))*Math.sin(id*25)*14
   rect(X+x*size+shift,Y+y*size,(size-1)*(.77+d*.0046),size-1,on&&id<g(.02,.6)*50?k:'#d7d6cb')
  }
  txt(name,394,744,78,k,mono,b<46?400:700,'center',606)
  txt('72 DPI     1 BIT     1984',390,826,24,k,mono,400,'center')
  turn(645-110*g(.3,.96),674-127*g(.3,.96),-.15,()=>poly('M0 0L0 150L38 117L63 171L90 157L64 107L112 104Z',k,f,6))
  txt('Cupertino, California',50,956,29,f,mono,400)
 }
 c.restore()
}

