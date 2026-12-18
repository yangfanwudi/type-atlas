import {drawArt,runner,serif,sans,mono,mix,pens,ramp} from './art.js'
import {print} from './prints.js'
import story from './story.json'
// The animation clock is chapter-local. Every drawing is seekable, including the wipes.
const paper='#f3efe4',black='#12141a',red='#db3025',blue='#1739cd',lemon='#f5cf24'
const slugs=['','经卷与雕版','双栏与字面','套色与动势','几何与方向','网格与层级','摄影与留白','轮廓与重复','点阵与笔画']
// Inverse of subtractive overprint. Offsets applied to the individual ink plates,
 // then multiplied back on paper, show why accurate registration matters.
const layers=new Map()
function plates(id){
 if(layers.has(id))return layers.get(id)
 const ims=[0,1,2].map(channel=>{
  const cel=document.createElement('canvas');cel.width=640;cel.height=800
  const ctx=cel.getContext('2d',{willReadFrequently:true})
  print(ctx,id,0,0,640,800)
  const pixels=ctx.getImageData(0,0,640,800),data=pixels.data
  for(let n=0;n<data.length;n+=4)for(let k=0;k<3;k++)if(k!==channel)data[n+k]=255
  ctx.putImageData(pixels,0,0)
  return cel
 })
 layers.set(id,ims);return ims
}
export function sequence(c,i,t,late){
 const {rect,disc,ring,line,poly,turn,txt}=pens(c)
 const step=(a,b)=>ramp(t,a,b),q=step(4,26),right=step(14,19)
 const poster=(x,y,scale,rot=0,opt={},progress=1)=>turn(x,y,rot,()=>{c.translate(-400,-500);drawArt(c,i,opt,progress)},scale)
 const tag=(color=black)=>{
  txt('0'+i+'   /   '+story[i][2],75,65,24,color,mono,500)
  txt(slugs[i],1845,65,25,color,sans,580,'right')
  line(75,90,1845,90,color,1)
 }
 const note=(s,x,y,color=black)=>txt(s,x,y,25,color,mono,500)
 if(i===1){
  const tan='#ead8b2',sepia='#331e13',vermilion='#9c3720'
  rect(0,0,1920,1080,tan)
  if(!late){
   // From the right hand illustration to the long columns of a rolled scroll.
   const slide=step(6,13.6)
   const X=929+slide*908
   c.save();c.beginPath();c.rect(0,118,1920,773);c.clip()
   rect(0,118,1920,773,'#dbc497')
   print(c,1,X,119,623,776)
   rect(X+623,118,1298,774,sepia)
   for(const x of [X-6,X-16,X+629,X+638])line(x,119,x,889,sepia,3)
   ;[...'般若波羅蜜'].forEach((v,n)=>txt(v,X-65,253+n*98,63,sepia,serif,700,'center'))
   for(let j=0;j<25;j++){
    const bx=X-167-86*j
    if(bx<-100||bx>1920)continue
    line(bx+41,125,bx+41,887,'#8b693d',2)
    const s='如是我聞一時佛在舍衛國祇樹給孤獨園與大比丘眾千二百五十人俱爾時世尊食時著衣持鉢入舍衛大城乞食於其城中次第乞已還至本處飯食訖收衣鉢洗足已敷座而坐時長老須菩提在大眾中即從座起偏袒右肩右膝著地合掌恭敬而白佛言希有世尊如來善護念諸菩薩善付囑諸菩薩世尊善男子善女人發阿耨多羅三藐三菩提心應云何住云何降伏其心佛言善哉善哉須菩提如汝所說如來善護念諸菩薩善付囑諸菩薩汝今諦聽當為汝說善男子善女人發阿耨多羅三藐三菩提心應如是住如是降伏其心唯然世尊願樂欲聞佛告須菩提諸菩薩摩訶薩應如是降伏其心所有一切眾生之類若卵生若胎生若濕生若化生若有色若無色若有想若無想若非有想非無想我皆令入無餘涅槃而滅度之'
    for(let m=0;m<12;m++)txt(s[(12*j+m)%s.length],bx,186+60*m,44,sepia,serif,750,'center')
   }
   c.restore()
   for(const Y of [119,130,879,890])line(0,Y,1920,Y,sepia,3)
   rect(0,0,1920,112,tan);txt('金 剛 般 若 波 羅 蜜 經',69,76,44,sepia,serif,800)
   txt('敦煌藏经洞　 /　卷首示意　 /　0868',1850,74,25,sepia,mono,500,'right')
  }else{
   const a=step(13.5,16),b=step(16.8,19.2),d=step(20,25)
   txt('印',71,742,668,vermilion,serif,900)
   txt('雕版印刷',78,858,57,sepia,serif,800)
   note('反向刻字    /    正向拓印',83,908,sepia)
   turn(1330,509,0,()=>{
    c.scale(Math.cos(b*Math.PI),1)
    rect(-401,-396,802,792,b<.5?sepia:'#fff0cf')
    c.scale(-1,1)
    const cols=['一切有為法','如夢幻泡影','如露亦如電','應作如是觀']
    cols.forEach((s,v)=>{[...s].forEach((ch,z)=>{
      c.globalAlpha=step(13.5+v*.34+z*.2,14+v*.34+z*.2)
      txt(ch,252-v*164,-229+z*139,101,b<.5?tan:sepia,serif,800,'center')
      c.globalAlpha=1
    })})
   })
   line(1660,116,1660-672*d,116,vermilion,5)
   disc(1660-672*d,116,9,vermilion)
   if(a<1){rect(0,0,1920*(1-a),1080,sepia)}
   tag(sepia)
  }
 }else if(i===2){
  const cream='#e6d4b3',brick='#9e2d1b'
  rect(0,0,1920,1080,cream)
  if(!late){
   txt('Gutenberg',67,346,228,black,serif,860,'left',1270)
   c.save();c.beginPath();c.rect(1422,120,415,293);c.clip();print(c,2,1422,120,435,544);c.restore()
   const word='MOGUNTIA'
   for(let j=0;j<word.length;j++){
    const a=step(4+j*.76,6.15+j*.76)
    turn(169+j*225,693-178*(1-a),(.25-j%3*.22)*(1-a),()=>{
     rect(-103,-160,214,320,'#584433');rect(-108,-168,206,304,j%3===0?brick:black)
     txt(word[j],-2,64,186,cream,serif,900,'center',183)
     note('0'+(j+1),-92,115,cream)
    })
   }
   tag()
  }else{
   const a=step(12,18),b=step(17,21)
   txt('42',49,693,604,brick,serif,900)
   txt('行的秩序',85,815,76,black,serif,840);note('BIBLIA LATINA   /   约 1455',89,885)
   poster(1352,487,.9,0,{b:10+a*64},.22+a*.78)
   for(let j=0;j<42;j++){
    const Y=137+17.55*j
    line(1673,Y,1673+(j%5===1?62:27)*b,Y,brick,2.25)
    if([0,20,41].includes(j))txt(j+1,1792,Y+7,25,black,mono,500,'right')
   }
   line(1352,80,1352,80+810*b,brick,2)
  }
 }else if(i===3){
  const paperParis='#f9f1de'
  rect(0,0,1920,1080,paperParis)
  const a=step(4,7),b=step(10.9,16.3),d=step(16,22)
  if(!late){
   const colors=['#098d9b','#c92150','#c98002']
   const inks=plates(3)
   for(let j=0;j<3;j++){
    const x=mix(350+610*j,955,b),y=520
    const w=547+74*b,h=w*1.25,appear=step(3.92+j*.96,6.14+j*.96)
    c.save()
    c.globalAlpha=appear
    c.globalCompositeOperation='multiply'
    c.drawImage(inks[j],x-w/2,y-h/2,w,h)
    c.restore()
    c.save();c.globalAlpha=appear*(1-b)
    txt(['01   /   青','02   /   品红','03   /   黄'][j],x,910,26,colors[j],mono,600,'center')
    c.restore()
    for(const side of [-1,1])for(const end of [-1,1]){
     const X=x+(w/2+12)*side,Y=y+(h/2+12)*end
     line(X-8,Y,X+8,Y,black,1);line(X,Y-8,X,Y+8,black,1)
    }
   }
   c.save();c.globalAlpha=b
   txt('套',307,625,314,'#bb3122',serif,800,'center')
   txt('印',1610,625,314,'#bb3122',serif,800,'center')
   c.restore();tag()
  }else{
   const v=step(17.25,21.7)
   rect(0,0,1920,1080,'#181219')
   print(c,3,0,-157,882,1102.5)
   rect(0,940,882,140,'#181219')
   txt('Moulin',958,337,200,paper,serif,900)
   txt('Rouge',958,550,225,'#fe6d4c',serif,900)
   line(972,630,972+811*v,630,paper,2)
   txt('朱尔·谢雷',974,735,56,paper,serif,720)
   note('PARIS    /    1889    /    红磨坊舞会',976,811,paper)
  }
 }else if(i===4){
  rect(0,0,1920,1080,'#f8f5e9')
  const a=step(4,10),b=step(10,16),d=step(16,21)
  for(let j=0;j<20;j++)line(72+94*j,90,72+94*j,910,'#10203b28')
  for(let j=0;j<10;j++)line(72,90+91*j,1846,90+91*j,'#10203b28')
  if(!late){
   // The left half of the face and its profile share the same eye line.
   const join=step(7.2,11.5),X=mix(408,905,join),Y=mix(490,454,join)
   const radius=mix(250,303,join)
   disc(X,Y,radius*a,red)
   for(let j=0;j<4;j++)ring(X,Y,(radius-j*44)*a,black,18,Math.PI/2,Math.PI/2+Math.PI*step(6.7+j*.4,9+j*.4))
   const u=step(4.9,7.45)
   turn(mix(957,1040,join),mix(490,504,join),.35*(1-u),()=>{
     rect(-197,-197,394,394,blue)
   },u)
   turn(mix(1502,1233,join),mix(493,459,join),join*1.570796,()=>poly('M-239 211L0 -213L239 211Z',lemon),step(5.4,7.8)*(1-.58*join))
   c.save();c.globalAlpha=join
   poly('M905 151A303 303 0 0 1 1208 454H905Z',paper,black,8)
   for(let j=0;j<4;j++)ring(905,454,255-j*44,black,6,-Math.PI/2,0)
   rect(905,452,303,8,black);disc(1113,455,42,black)
   rect(935,694,111,153,black);rect(1131,602,108,14,black)
   c.restore()
   c.save();c.globalAlpha=1-join
   for(let j=0;j<3;j++)txt(['圆','方','三角'][j],[408,957,1502][j],863,39,black,serif,800,'center')
   c.restore();tag()
  }else {
   const v=step(12.5,18.9)
   turn(901,466,-.295*v,()=>{
     rect(-1320,-38,2640,69,black)
     txt('Bauhaus',-872,-104,199,black,sans,910,'left',779)
     txt('1923',-840,248,259,red,sans,890,'left',775)
     textRules()
     function textRules(){note('WEIMAR   /   几何构成',-812,308)}
   })
   turn(1393,502,Math.PI*.19*(1-v),()=>print(c,4,-343,-429,686,858))
  }
 }else if(i===5){
  rect(0,0,1920,1080,'#eeeee9')
  const a=step(4,9),b=step(11,18),fade=step(20,24)
  const left=95,W=144
  if(!late){
   const leftEdge=1033
   disc(1542,368,245*step(4.6,7.3),red)
   for(let j=0;j<10;j++){
    const y=161+71*j,k=step(4.15+.29*j,5.78+.29*j)
    rect(leftEdge+(j%5)*121,y,116*k,65,black)
    if(j>4)rect(leftEdge+((j+2)%5)*121,y,116*k,65,black)
   }
   line(1033,158,1033,158+724*a,black,2)
   txt('01  /  12',1808,876,28,black,mono,450,'right')
   txt('musica',64,440,230,black,sans,900,'left',710)
   txt('viva',64,668,264,black,sans,900)
   txt('1957',81,845,87,red,sans,700)
   tag()
  }else{
   const grid=step(11,13)*(1-step(18.8,20.8))
   c.save();c.globalAlpha=grid
   for(let j=0;j<=12;j++){
    line(left+W*j,96,left+W*j,916,'#b52226',1.7)
    if(j<12)note(String(j+1).padStart(2,'0'),left+W*j+8,136,red)
   }
   for(let j=0;j<=8;j++)line(left,j*96+148,1823,j*96+148,'#ad222572',1.25)
   c.restore()
   const title=step(12.1,16.2),time=step(14.4,18),place=step(15.8,19.4)
   disc(1506,430,235*b,red)
   for(let j=0;j<6;j++)rect(1236+j*99,573-j*64,88,43*b,black)
   txt('musica viva',mix(528,84,title),mix(523,430,title),mix(98,194,title),black,sans,880,'left',1118)
   txt('19.30',mix(136,95+4*W,time),mix(318,778,time),86,black,sans,800)
   txt('tonhalle',mix(882,95,place),mix(227,780,place),76,black,sans,810)
   txt('zürich',mix(1047,95,place),mix(821,860,place),74,black,sans,810)
   txt('donnerstag',mix(1296,95+4*W,time),mix(867,855,time),42,black,sans,630)
   line(left,673,left+1728*b,673,black,3)
   txt('1957',1371,844,158,black,sans,900)
   tag()
  }
 }else if(i===6){
  rect(0,0,1920,1080,paper)
  const a=step(4,10),b=step(11,17),space=step(15.3,23)
  if(!late){
   rect(0,144,1920,509,black)
   c.save();c.beginPath();c.rect(0,186,1920,426);c.clip()
   for(let j=-1;j<4;j++){
    const X=j*674+267*a
    c.save();c.beginPath();c.rect(X,186,654,426);c.clip()
    print(c,j%2?6:106,X,83,654,818);c.restore()
   }
   c.restore()
   for(let j=-1;j<39;j++){rect(j*52+33*a,154,29,17,paper);rect(j*52+33*a,624,29,17,paper)}
   txt('TOKYO 1964',77,861,234,black,sans,930,'left',1747);tag()
  }else{
   const x=mix(1115,445,step(13.5,19))
   c.save();c.globalCompositeOperation='multiply';print(c,106,x-325,108,650,812.5);c.restore()
   const y=552
   line(x+341,y,1808,y,red,2);disc(x+341,y,8,red);disc(1808,y,8,red)
   txt('余白', (x+2149)/2,510,50,black,serif,760,'center')
   txt('TOKYO 1964',1829,864,129,black,sans,880,'right',Math.max(260,1800-x-372))
   tag()
  }
 }else if(i===7){
  const a=step(4,12),b=step(12,18),d=step(18,25)
  rect(0,0,1920,1080,'#f9ebd6')
  if(!late){
   const X=1250-298*b
   for(let j=0;j<33;j++){
    const u=step(4+j*.29,7.4+j*.29)
    if(u)ring(X,486,34+j*35,[black,'#e13855',black,'#e38345','#1b7b77'][j%5],17,-Math.PI*.5,(u*2-.5)*Math.PI)
   }
   rect(52,210,715,619,'#f9ebd6')
   txt('68',67,692,550,black,sans,950,'left',659)
   for(let j=0;j<5;j++){c.strokeStyle=paper;c.lineWidth=2;c.strokeText('68',67+j*5*a,692-4*j*a,659)}
   txt('MÉXICO',84,782,102,black,sans,890)
   tag()
  }else{
   rect(0,0,1920,1080,'#181317')
   for(let j=-1;j<=4;j++){
    const x=-124+591*j+195*d
    poster(x,522+(j%2?32:-32),.69,.058,{scheme:(j+4)%4})
   }
   txt('MÉXICO      1967     /      UNA IDENTIDAD',80,74,27,paper,mono,500)
  }
 }else{
  const grey='#d6d7ca',a=step(4,10),b=step(10,18),d=step(18,24.5)
  rect(0,0,1920,1080,'#12294e')
  for(let j=0;j<66;j++)line(0,j*17,1920,j*17,'#bbd8ff21')
  const letter=['0011100','0110110','1100011','1100011','1111111','1100011','1100011']
  const size=89-71*step(16.35,21.05)
  const x=1384-3.5*size,y=509-3.5*size
  rect(73,159,1774,741,black);rect(60,147,1774,741,grey)
  for(let j=0;j<6;j++)rect(70,158+j*7,1748,3,black)
  rect(737,151,408,50,grey);txt('FONT EDITOR',941,191,33,black,mono,500,'center')
  for(let j=0;j<7;j++)for(let l=0;l<7;l++){
   const on=letter[j][l]==='1'
   rect(x+l*size,y+j*size+33,size-1,size-1,on&&j*7+l<49*step(4.5,11)?black:'#c9cabc')
  }
  rect(x+size,y+33,size-1,size-1,b>.28&&b<.78?red:'#c9cabc')
  txt('Chicago',104,493,183,black,mono,700,'left',805)
  txt('1984',104,717,151,black,mono,500)
  txt('07 × 07   /   GLYPH STUDY',116,828,34,black,mono,400)
  turn(1331-153*b,674-392*b,0,()=>poly('M0 0L0 140L33 110L62 164L91 151L63 97L111 94Z',black,paper,6),1-.6*d)
  tag(paper)
 }
 // A work label occupies the lower paper edge only when the construction settles.
 if(t>23.6){const a=step(23.6,24.2);c.save();c.globalAlpha=a
  rect(0,0,1920,91,'#141413');txt('原理示意　/　'+slugs[i],76,57,26,paper,sans,500)
  const work=['','《金刚经》敦煌卷  ·  868','古腾堡工坊  ·  约 1455','朱尔·谢雷  ·  1889','约斯特·施密特  ·  1923','穆勒-布罗克曼  ·  Musica Viva  ·  1957','龟仓雄策  ·  Tokyo 1964  ·  1962','特拉萨斯、怀曼  ·  Mexico 68  ·  1967','苏珊·凯尔  ·  Chicago  ·  1984']
  txt(work[i],1843,57,25,paper,sans,500,'right');c.restore()}
}

