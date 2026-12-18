import {drawArt,pens,ramp,mix,mono,serif,sans,titles,runner} from './art.js'
import story from './story.json'
import {dissolve} from './cuts'
import {loadPrints,print,setting} from './prints'
import cues from './cues.json'
export const begin=i=>i===0?0:12+(i-1)*27
export const chapter=t=>t<12?0:Math.min(9,Math.floor((t-12)/27)+1)
export const format=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const ivory='#f4ecd8',gold='#ffbd74',dark='#060d18'
const studies=[
 [],
 ['雕版印刷','木刻反书','墨印成行','从右向左','《金刚经》卷首与经文','发现地 · 敦煌藏经洞'],
 ['金属活字','单字成行','调整字间空白','双栏对齐','《古腾堡圣经》','欧洲金属活字印刷 · 约 1455'],
 ['彩色石版','分色制版','多色套印','远距识别','《红磨坊舞会》','朱尔·谢雷 · 1889'],
 ['包豪斯','几何构成','旋转文字','视线的方向','《包豪斯展览海报》','约斯特·施密特 · 1923'],
 ['国际主义','节奏与间隔','十二列网格','隐去辅助线','《Musica Viva》','约瑟夫·穆勒-布罗克曼 · 1957'],
 ['摄影海报','对比与比例','移动主体','给运动留白','《Tokyo 1964》','龟仓雄策 · 1962'],
 ['视觉识别','字形的连接','重复等距线','一套视觉语言','《Mexico 68》','爱德华多·特拉萨斯、兰斯·怀曼 · 1967'],
 ['位图字体','点亮像素','轮廓与重心','屏幕可读性','Macintosh 系统字体','苏珊·凯尔 · 1984']
]
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
let earth,poster,studio
export async function preloadFilm(){
 if(!earth)earth=loadPlanet()
 const books=story.flatMap(ch=>[ch[0],ch[1],...ch[6]]).join('')+studies.flat().join('')+'字里世界时间地点地球图文实验视觉研究设计清晰现代网格敦煌版面拆解中国摄影排列图层时代距离创作辅助线叠印木版图像文字章节第原理示意如何改变我们观看世界的方式阅读标题日期场地'
 await Promise.all([earth,loadPrints(),...[serif,sans,mono].flatMap(f=>[400,700,900].map(w=>document.fonts.load(w+' 42px '+f,books+'ABCxyz1234')))])
 await document.fonts.ready
}
async function loadPlanet(){
 const tex=new Image();tex.src='./earth/atlas.jpg';studio=new Image();studio.src='./studio.png';await Promise.all([tex.decode(),studio.decode()])
 const N=900,W=2048,src=canvas(W,W/2).getContext('2d',{willReadFrequently:true});src.drawImage(tex,0,0,W,W/2)
 const data=src.getImageData(0,0,W,W/2).data
 for(let j=0;j<data.length;j+=4){
  const height=ramp(data[j+1],21,72),v=data[j+1]/255,glow=ramp(data[j]-data[j+2],0,88)
  data[j]=mix(9,28+312*v,height)+glow*156
  data[j+1]=mix(24,26+218*v,height)+glow*87
  data[j+2]=mix(32,20+132*v,height)
 }
 const colors=new Uint32Array(data.buffer)
 const surf=canvas(N,N),ctx=surf.getContext('2d'),frame=ctx.createImageData(N,N),bits=new Uint32Array(frame.data.buffer)
 // Inverse orthographic projection tilted 27 degrees, cached for the film camera.
 const uv=new Int32Array(N*N),pos=new Int32Array(N*N)
 const a=27*Math.PI/180,ct=Math.cos(a),st=Math.sin(a)
 let size=0
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const u=x/(N/2)-1,v=1-y/(N/2),z2=1-u*u-v*v
   if(z2<=0)continue
   const z=Math.sqrt(z2),lat=Math.asin(v*ct+z*st),lng=Math.atan2(u,z*ct-v*st)
   uv[size]=(Math.floor((.25-lat/6.2831853)*W)*W)+(Math.floor((.5+lng/6.2831853)*W)&2047)
   pos[size++]=y*N+x
 }
 poster=(c,angle,x,y,R)=>{
   const advance=Math.round(angle/360*W)
   for(let j=0;j<size;j++){const off=uv[j];bits[pos[j]]=colors[(off&~2047)+((off+advance)&2047)]}
   ctx.putImageData(frame,0,0)
   let glow=c.createRadialGradient(x,y,R*.7,x,y,R*1.22)
   glow.addColorStop(0,'#17407400');glow.addColorStop(.77,'#e7ac6355');glow.addColorStop(1,'#3469a600')
   const {disc,ring,txt}=pens(c)
   disc(x,y,R*1.22,glow);c.drawImage(surf,x-R,y-R,2*R,2*R)
   const shadow=c.createLinearGradient(x-R*.6,y-R*.5,x+R*.65,y+R*.55)
   shadow.addColorStop(0,'#ffa64229');shadow.addColorStop(1,'#050813ed');disc(x,y,R,shadow)
   ring(x,y,R,'#fce2b499',1.6)
   for(const ch of story.slice(1,9)){
     const long=(ch[5]-angle)*Math.PI/180,la=ch[4]*Math.PI/180
     if(Math.sin(la)*st+Math.cos(long)*Math.cos(la)*ct<.06)continue
     const X=x+Math.cos(la)*Math.sin(long)*R,Y=y-(Math.sin(la)*ct-Math.cos(la)*Math.cos(long)*st)*R
     disc(X,Y,6,gold);ring(X,Y,14,gold,1.2)
   }
   ring(x,y,R+44,'#d1e3fa38');ring(x,y,R+171,'#d1e3fa21')
 }
}
function globe(c,i,t){
 const {rect,txt,line,disc,ring}=pens(c)
 rect(0,0,1920,1080,dark);if(studio?.naturalWidth)c.drawImage(studio,0,0,1920,1080);rect(0,0,1920,1080,'#0309138c')
 for(let j=1;j<120;j++)disc(1920*(.5+.499*Math.sin(j*2491)),1080*((j*.459992)%1),j%7?.65:1.2,'#c0d6f677')
 const last=i===9,opening=!i,k=story[i],prev=i===1?82:story[Math.max(i-1,0)][5]
 const angle=opening?34+4*t:last?-122+t*6:prev+((k[5]-prev+540)%360-180)*ramp(t,-1.2,3.2)
 const R=opening?398+6*t:last?560-t*17:505-110*Math.sin(Math.PI*ramp(t,-1.25,3.5))+ramp(t,3.2,5)*260
 const x=1367,y=490
 if(poster)poster(c,angle,x,y,R)
 if(i>0&&!last&&t>2.55){c.save();c.globalAlpha=ramp(t,2.55,3.1)
   const lat=k[4]*Math.PI/180-.471239
   const Y=y-Math.sin(lat)*R
   ring(x,Y,20+(t-2.55)*25,gold,2);txt(k[0],x+44,Y+12,31,ivory,sans,700);c.restore()
 }
 const a=ramp(t,opening?0:-.42,1.12)
 txt('TYPE ATLAS    /    '+(opening?'PROLOGUE':last?'EPILOGUE':'CHAPTER  0'+i+'   OF   08'),113,128,23,gold,mono,400)
 line(114,328,114+100*a,328,gold,4)
 txt(opening?'世界平面设计史':last?'一场跨越千年的排版旅行':(i===2?'约 1455':k[3])+'    /    '+studies[i][0],113,400,34,gold,sans,500)
 c.save();c.globalAlpha=a
 txt(opening||last?'字里世界':k[0],102,603+51*(1-a),146,ivory,serif,690,'left',814)
 txt(opening?'A WORLD OF TYPE':k[2],114,697,65,gold,serif,500,'left',810)
 txt(opening?'文字，如何改变我们观看世界的方式':last?'世界平面设计史  ·  868 — 1984':k[1],116,805,36,'#bbcadb',serif,500)
 c.restore()
}
import {sequence as study} from './sequences.js'
function plate(c,i,s){
 const {rect,line,txt}=pens(c),phase=ramp(s,20.4,26.7)
 c.save()
 setting(c,i)
 const vignette=c.createLinearGradient(0,0,1920,0)
 vignette.addColorStop(0,'#0b0909f5');vignette.addColorStop(.32,'#0b0909bc');vignette.addColorStop(.74,'#0a080300')
 rect(0,0,1920,1080,vignette)
 const light=c.createLinearGradient(0,0,0,1080)
 light.addColorStop(.48,'#0000');light.addColorStop(1,'#0e0c09a0')
 rect(0,0,1920,1080,light)
 txt('0'+i+'    /    '+story[i][2]+'    —    '+story[i][0],111,150,29,ivory,mono,500)
 line(111,191,111+668*phase,191,'#f5e7cc99',1.5)
 txt(i===2?'约 1455':story[i][3],94,501,213,gold,serif,570,'left',702)
 txt(studies[i][4],99,650-22*phase,65,ivory,serif,680,'left',872)
 txt(studies[i][5],111,724-10*phase,31,ivory,sans,450,'left',790)
 line(112,845,162,845,gold,3)
 txt('工坊场景演绎    /    AI',181,853,24,'#dfd6c7',mono,450)
 c.restore()
}
export function paintFilm(canvas,t,subtitles=true){
 const c=canvas.getContext('2d'),i=chapter(t),s=t-begin(i)
 c.save();c.scale(canvas.width/1920,canvas.height/1080)
 const {rect,txt}=pens(c)
 if(!i||i===9)globe(c,i,s)
 if(i>0&&i<9){
  const cut=[0,13.5,12,18,12.5,11,11,18,10][i]
  if(s<5.5)globe(c,i,s)
  const act=(ctx,late)=>{ctx.save();study(ctx,i,s,late);ctx.restore()}
  if(s>3.35&&s<23.35){
   if(s<5.5)dissolve(c,(s-3.35)/2.15,b=>act(b,false),2)
   else if(s<cut-.78)act(c,false)
   else if(s<cut+.78){act(c,false);dissolve(c,(s-cut+.78)/1.56,b=>act(b,true),[0,3,1,0,1,2,0,2,0][i])}
   else act(c,true)
  }
  if(s>20.95)dissolve(c,(s-20.95)/2.4,ctx=>plate(ctx,i,s),i===1?3:i===8?2:0)
  if(s>25.15)dissolve(c,(s-25.15)/1.85,ctx=>globe(ctx,i+1,s-27),0)
 }
 if(!i&&s>10.3)dissolve(c,(s-10.3)/1.7,ctx=>globe(ctx,1,s-12),0)
 if(i===9&&s<6.5){
   for(let j=0;j<8;j++){
     const a=ramp(s,j*.16,1.8+j*.16)*(1-ramp(s,4+j*.12,5.4+j*.12))
     if(a>0){c.save();c.translate(1012+j%4*216,237+Math.floor(j/4)*276);c.globalAlpha=a;c.translate(0,(1-a)*36);print(c,j+1,0,0,200,250);c.restore()}
   }
 }
 const cue=cues.find(v=>v.start<=t&&t<v.end)
 if(subtitles&&cue){
   c.save();c.globalAlpha=ramp(t,cue.start,cue.start+.12)*(1-ramp(t,cue.end-.14,cue.end));c.font='500 37px '+sans
   const len=Math.min(c.measureText(cue.text).width+76,1770)
   rect(960-len/2,950,len,78,'#0e0d0bec')
   txt(cue.text,960,1001,37,'#fffdf6',sans,500,'center',1694);c.restore()
 }
 c.restore()
}

