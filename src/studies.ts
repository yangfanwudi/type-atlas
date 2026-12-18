import {element,library,type Sheet,type Layer,type Kind} from './paper'
import {type City} from './collection'

// A reference must fit the work or the printing context, not just share a town.
// Other holdings are available only via an explicit visit to the independent catalogue.
const topics:Record<number,[string,string,string,string?]>={
 1:['卷首 竖栏 横题 卷首细节','从右向左排一行字，比较题签和经文之间的距离。','ink','diamond0'],
 2:['双栏书页 侧栏注释 竖题 书页局部','选中书页，在「完整」和「铺满」之间切换，比较栏线和页边距。','book','cma143873'],
 3:['冰场招贴 图文分栏 纵向标题 城市题名','这里选用谢雷 1893 年的《溜冰场》，与档案中的 1889 年《红磨坊舞会》同属彩色石版海报。缩小预览，检查题名能否远读。','broadside','cma149254'],
 4:['几何构成 斜向标题 形体平衡 展览版面','改变标题的角度，顺着色块边缘找一条阅读线。','school','weimar1'],
 5:['十二列网格 字级对比 音乐节奏 基线对齐','打开十二列网格，让时间和标题对齐，再关掉网格检查。','grid'],
 6:['起跑线 红日 剪影 速度与留白','将主体移向起点，比较它前方留下的空间。','track'],
 7:['等距轮廓 数字连线 暖色色带 冷色票面','选中轮廓字，改变重复次数和线宽，观察数字的内孔。','optical'],
 8:['像素字母 字形对照 点阵样张 屏幕窗口','调整点阵字的密度，看字母的弧线怎样变成阶梯。','pixel'],
 9:['直指书页 字列 横题 书口','改变题签的字距，留意墨色疏密。','ink','jikji'],
 10:['画报封面 刊头 肖像取景 期号','移动刊头，给封面人物的面部留出空间。','cover','sh1'],
 11:['报头 栏线 侧题 报纸页眉','比较窄栏和通栏的阅读距离。图版取自 1781 年刊期。','book','ind0'],
 12:['折线路径 山坡 远景 归途','让红点更小，看看路径显得更远还是更近。','path'],
 13:['袖珍书页 人文斜体 行宽 题名','对比正体与斜体，调整文字宽度。','book','ven0'],
 14:['站名字标 远距辨识 站台导向 出口字样','切到「站台导向」，改变箭头和出口文字的间距，缩小预览检查辨识度。','way'],
 15:['直角分割 色块与空白 水平节奏 宣言页','只移动一根栏线，观察相邻空白。图版为 1918 年宣言。','planes','leiden2'],
 16:['扩张的字 楔形 标题轴线 黑红对位','沿着楔形转动标题，让阅读方向像声音一样展开。','wedge'],
 17:['线路转折 换乘站 路线编号 导向网格','移动一条线路，让转折和换乘点保持清晰。','way'],
 18:['三联丝印 色版重叠 斜向印刷 套色','让同一个字错开少许，再改变两层油墨的颜色。','overprint'],
 19:['词的重复 远近阅读 字距 词与块','只改一个字母，LUXO（奢华）就成了 LIXO（垃圾）。试着通过位置和字距强调这个变化。','poem'],
 20:['杂志报头 三栏版 章节节奏 社论页','调整刊名的宽度，比较正文的三栏与两栏。','columns'],
 21:['右侧起读 阿文刊头 新月与字 栏边','让阿文刊头与右侧栏边对齐，注意保留连写。','arabic'],
 22:['封套圆心 唱片标签 色环 字标','改变圆心和标题的距离，比较两者的视觉重量。','record'],
 23:['折叠纸面 邀请函 折线叠色 折页标题','沿斜边移动三角形，试着让纸面出现折痕。','fold'],
 24:['运动姿态 跳跃 重心 动作分解','转动前臂和小腿，比较不同姿态的重心。','sport'],
 25:['印面 留白 朱文 白文','放大或缩小「京」字，比较红白面积。','seal'],
 26:['饾版花果 分版 题画 套色局部','比较图版局部与题签的比例，注意色版交界。','ink','nan3'],
 27:['装饰纸 竖行 长短句 留白','调整竖排字列与纸纹的间隔。','saga'],
 28:['圆与方孔 中轴构字 正负形 缩小辨识','选中方孔，改变开口大小。缩小预览，看看还能否读出「中」。','mark'],
 29:['三色旋转 旋心 叠色 回旋','调整三组曲线绕中心的角度。','whirl'],
 30:['航空招贴 航线 地名与航迹 飞行方向','改变航迹方向，让视线落到目的地。','flight'],
 31:['反白笔画 轮廓 间隙 小标识','缩小图形，检查反白的笔画是否还分得开。','stripes'],
 32:['双栏词典 条目 四栏 词头','通过改变词头大小，把条目和释义分开。','columns'],
 33:['剪贴字 断裂 重叠 字号拼接','把字拆散，尝试让两种字号共享一条斜线。','dada'],
 34:['模块字 母形对照 栅格 字符表','改变分辨率，寻找字母依然可读的最低密度。','pixel'],
 35:['边缘装饰 展览字样 金色节奏 大留白','把文字推向上沿，试着让中心保持空白。','ornament'],
 36:['运动网格 斜线 关节 姿态','用相同的线宽和角度搭出运动姿态。','sport'],
 37:['隐喻图形 单色招贴 眼睛与字 负形','只保留一个图形，试着用它代替说明文字。','eye'],
 38:['锥形包装 瓶身斜轴 对角构成 瓶贴','转动锥形和瓶口，观察轮廓何时像一只瓶子。','bottle'],
 39:['手势与点 动作 重心 轨迹','移开代表头部的圆点，观察人形何时消失。','sport'],
 40:['纵向节奏 高窄字 玫瑰窗 对称','调整细长竖线之间的空隙，保留标题周围的空气。','ornament'],
 41:['放射单元 向心 旋转阵列 重复轮廓','逐个改变放射单元的朝向，观察中心的空白。','radial'],
 42:['旋涡片头 旋转字幕 视觉震动 片名','改变线圈的间距，观察片名与旋涡的关系。','optical'],
 43:['世博招贴 建筑透视 展会字样 城市切片','移动标题，避开建筑的消失点。','cover','chic0'],
 44:['机构字标 字标比例 字距 规范页','检查同一字标在两种尺寸下的笔画连接。','identity'],
 45:['交叠色环 联结 轮廓与空隙 运动轨迹','改变三个环的位置，调整相邻负形。','whirl'],
 46:['荧光字绘 投影字 斜排招贴 手绘标题','拖动投影字层，观察明暗如何增加笔画厚度。','overprint'],
 47:['杂志刊头 封面留白 期号 照片版位','从本机导入有权使用的照片，试着让刊头给脸部留白。','magazine'],
 48:['装饰首字 母形细节 手稿开页 书页边饰','放大装饰首字。手稿约成于 800 年，1661 年转入都柏林。','book','ire1']
}
export function study(city:City){
 const [names,lesson,family,key]=topics[city.id]
 const works=library.filter(w=>w.city===city.id&&w.key===key)
 return {names:names.split(' '),family,lesson,works}
}

export const blank=12
export function layout(city:City,p=0):Sheet {
 const {family:f,works}=study(city)
 const L:Layer[]=[]
 const paperWhite='#f6f3e9',dark='#181917',red='#c92c20',blue='#153da4',gold='#e7ae26'
 let paper=paperWhite
 if(p===blank)return {paper,layers:L,preset:p}
 const id=city.id,X=city.example,E=city.en,Z=city.city,Y=city.date
 const add=(kind:Kind,x:number,y:number,w:number,h:number,color:string,extra:Partial<Layer>={})=>L.push(element(kind,x,y,w,h,color,extra))
 const box=(x:number,y:number,w:number,h:number,color=dark,angle=0,name='色块')=>add('box',x,y,w,h,color,{angle,name})
 const disc=(cx:number,cy:number,r:number,color:string,name='圆')=>add('dot',cx-r,cy-r,2*r,2*r,color,{name})
 const ring=(x:number,y:number,r:number,color:string,count:number,stroke:number)=>add('rings',x-r,y-r,2*r,2*r,color,{count,stroke})
 const line=(x:number,y:number,a:number,b:number,color:string,width:number,name='线条')=>{
  const w=Math.hypot(a-x,b-y)
  box((x+a-w)/2,(y+b-width)/2,w,width,color,Math.atan2(b-y,a-x)*180/Math.PI,name)
 }
 const type=(text:string,x:number,y:number,w:number,size:number,color=dark,extra:Partial<Layer>={})=>
   add('text',x,y,w,Math.ceil(size*(1.16+(text.split('\n').length-1)*(extra.leading??1.06))),color,{text,size,font:0,weight:720,leading:1.06,space:0,align:0,...extra})
 const title=(text:string,x:number,y:number,w:number,size:number,color=dark,extra:Partial<Layer>={})=>type(text,x,y,w,size,color,{name:'主标题',...extra})
 const photo=(x:number,y:number,w:number,h:number,focus=50)=>{
  const work=works[0]
  if(!work)throw Error('Missing reference for '+city.city)
  add('photo',x,y,w,h,dark,{image:work.key,fit:'cover',focus,name:work.title})
 }
 const ink=[red,blue,'#146049',dark][p]
 const foot=(color=dark,date=Y)=>{
  box(50,888,700,2,color)
  type(Z+'　'+city.style,50,913,360,24,color,{font:4,weight:560})
  type(E,414,916,216,20,color,{font:3,weight:400})
  type(date,630,913,120,24,color,{align:2})
 }
 if(f==='mark'){
  // Independent form studies, with each counter and stroke selectable.
  paper=p===2?'#af2119':'#f3f1e9'
  const c=p===2?paperWhite:p===3?dark:'#b7281c'
  const block=(x:number,y:number,r:number,k:number)=>{
   disc(x,y,r,c,'圆形外缘')
   box(x-r*.71,y-r*.53,1.42*r,1.06*r,paper,0,'内框')
   box(x-r*.56,y-r*.38,r*1.12,r*.76,c,0,'横向字面')
   box(x-r*k,y-r*k,2*r*k,2*r*k,paper,0,'方孔')
   box(x-r*.07,y-r*.83,r*.14,r*1.66,c,0,'中轴')
  }
  type('HONG KONG',52,39,465,34,c,{weight:850})
  type('1980',585,35,164,40,c,{align:2})
  box(52,103,696,2,c)
  if(p===0)block(400,462,260,.25)
  if(p===1){
   for(let j=0;j<8;j++){box(160+j*68,187,1,547,'#cfc8b6');box(126,220+j*68,546,1,'#cfc8b6')}
   box(233,313,334,316,c,0,'字框');box(282,353,236,236,paper,0,'方孔')
   box(376,203,48,521,c,0,'中轴')
   ring(400,463,493,c,1,3)
  }
  if(p===2){block(240,442,152,.28);box(407,144,340,599,c);disc(576,442,136,paper);type('中',462,302,228,220,c,{weight:870,align:1})}
  if(p===3){block(272,415,199,.36);block(614,328,106,.36);block(614,544,48,.36);block(614,674,20,.36)}
  title('中',48,793,94,85,c,{font:4,weight:720})
  type('现代标志　/　香港',169,826,430,33,c,{font:4,weight:590})
  box(52,916,696,2,c)
  type(['圆与方孔','中轴构字','正负形','缩小辨识'][p],52,936,360,22,c,{font:4,weight:500})
  type('FORM STUDY    0'+(p+1),448,936,300,20,c,{font:3,weight:400,align:2})
 }else if(f==='ink'||f==='saga'){
  paper=['#e9e1ca','#f3efdf','#e1dac3','#f6f0df'][p]
  const right=p%2===0||p===3
  const start=right?49:227
  if(f==='ink'){
   if(p===2)photo(48,52,702,470,18)
   else photo(start,54,520,684,p===0?46:p===1?10:86)
  }else{
   for(let i=0;i<7;i++)ring(start+38+73*i,140+(i%3)*128,78+p*7,'#c1a569',5,2)
   for(let j=0;j<4;j++)type(['伊勢','物語','いせ','ものがたり'][j],start+72+j*98,120+25*j,70,48,'#37342e',{font:1,weight:520,vertical:true,h:430})
  }
  if(p===2){
   box(48,553,702,2)
   title(X,47,575,710,91,dark,{font:1,weight:760,space:5})
   type(Z,48,731,250,43,red,{font:1})
  }else{
   const x=right?602:65
   for(const a of [-12,146])box(x+a,54,2,687)
   title(X,x,70,131,p===3?56:89,dark,{font:1,weight:670,vertical:true,h:644,align:1,space:p===3?32:8})
   box(x+25,762,80,80,'#9c3626');type(Z.slice(0,2),x+29,780,72,35,paperWhite,{font:1,align:1})
   type(city.style,start,762,484,46,dark,{font:1,space:5})
  }
  foot()
 }else if(f==='book'||f==='cover'||f==='broadside'){
  const art=works[0],poster=f!=='book'
  const col=poster?'#fff2ce':'#72241c'
  paper=poster?['#173831','#9c271c','#252c36','#2d211e'][p]:'#f2ebdb'
  const head=id===3?['Palais de Glace','Palais de Glace','GLACE','Paris'][p]:X
  const face=poster?(id===10?1:id===3?2:0):2
  const date=art.date.replace('c. 1450–1455','约 1455')
  if((p===0&&id===3)||p===3){
   photo(44,45,712,611,p===3?13:50)
   title(head,40,682,720,121,col,{align:1,font:face,weight:800})
   type(art.title,53,839,690,24,col,{font:1,align:1})
  }else if(p===2){
   photo(45,52,485,774,44)
   title(head,538,52,213,92,col,{font:face,vertical:true,align:1,h:765})
   box(44,855,702,3,col)
  }else{
   type(E,45,35,440,22,col,{font:3,weight:400,space:3})
   type(date,510,32,243,26,col,{align:2})
   box(45,78,710,3,col)
   title(head,43,90,714,124,col,{font:face,italic:id===13||id===2,align:1,weight:800})
   box(45,247,710,2,col)
   photo(45,270,p===1?397:710,565,poster?53:21)
   if(p===1){
    type(art.title,469,284,275,47,col,{font:1})
    box(471,389,270,2,col)
    type(art.by,470,427,273,26,col,{weight:450})
    type(date,469,682,272,75,col,{font:face})
   }
  }
  foot(col,date)
 }else if(f==='school'){
  paper='#f1e9d1'
  if(p===3){
   photo(48,44,432,770,37)
   title(X,507,48,245,98,dark,{vertical:true,h:765,align:1,weight:920})
  }else{
   type(E,43,46,377,34);type(Y,503,34,250,50,dark,{align:2})
   disc(296+p*59,405,245,red)
   ring(298+p*59,404,202,paper,4,9)
   box(432,164,235,391,blue,p===2?35:0)
   add('triangle',420,278,310,344,gold,{angle:p===1?0:90})
   const angle=[-15,12,0][p]
   box(-90,607,1003,37,dark,angle)
   title(X,86,651,644,118,dark,{angle,weight:920,space:-3})
  }
  foot()
 }else if(f==='planes'){
  paper='#f8f6ec'
  const x=[480,278,587,380][p]
  box(50,52,695,12);box(50,52,14,807);box(x,60,14,600)
  box(64,65,x-64,383,red);box(x+14,460,730-x,190,blue)
  box(50,448,694,12);box(50,650,694,12)
  if(p===3)photo(x+16,67,730-x,380)
  else type(Y,x+29,90,700-x,63)
  title(X,89,681,630,132,dark,{weight:900})
  foot(dark,p===3?'1918':Y)
 }else if(f==='grid'||f==='way'){
  const col=f==='grid'?red:blue
  if(f==='way'){
   if(id===14){
    ring(391,264,365,red,1,52)
    box(78,202,636,125,blue)
    type(X,99,214,593,85,paperWhite,{align:1,weight:590,space:p*3})
   }else{
    for(let j=0;j<5;j++){
     const x=65+j*128,h=170+(j%2)*p*28,t=56+18*p,color=['#ef5023','#137557','#eda815',blue,dark][j]
     line(x,33,x,h,color,24);line(x-4,h-4,x+t+4,h+t+4,color,24)
     line(x+t,h+t,x+t,p===2?355:443,color,24)
     for(let k=0;k<3;k++)disc(x,54+44*k,6,paper)
     if(p===1&&j===4){
      line(65,98,x,98,dark,10)
      for(let m=0;m<=j;m++)disc(65+128*m,98,10,paper)
     }
     if(p===2)type(String(j+1),x+t-28,366,56,46,dark,{align:1})
     if(p===3)for(let k=0;k<3;k++)disc(x+t,375+k*27,6,paper)
    }
   }
   title(id===14?['London','Station','Exit  →','Way out'][p]:X,40,528,720,143,dark,{weight:860})
   type(id===14?'Underground':'Subway',47,705,440,48,col)
   type(Y,540,690,210,78,dark,{align:2})
   foot()
  }else{
   const x=[341,52,371,212][p]
   disc(x+204,249,204,col)
   for(let i=0;i<7;i++)box(52+i*99,51+[i,6-i,i%3*2,Math.abs(i-3)*2][p]*55,99,54)
   title(p===1?'musica viva':'musica\nviva',39,462,727,158,dark,{leading:.86,space:-4,h:317,weight:850,align:p===3?2:0})
   box(50,799,700,3)
   type('Tonhalle\nZürich',50,826,278,34)
   type('Donnerstag\n19.30 Uhr',351,835,185,21,dark,{weight:520,leading:1.22})
   type(Y,536,817,218,80,col,{align:2,space:-3,weight:790})
  }
 }else if(f==='optical'){
  const mexico=id===7
  paper=mexico?'#f8eddb':'#161415'
  const col=mexico?'#141c24':'#f65231'
  ring(400,[330,0,150,304][p],731,mexico?['#d43159','#097169','#d75b24',blue][p]:col,22,12)
  box(0,295,800,445,paper)
  if(mexico){
   title('68',39,309,722,367,col,{kind:'outline',stroke:[3,4,5,3][p],count:[4,4,3,6][p],align:1,h:421,weight:900,space:p===1?-9:0})
  }else{
   title('VERTIGO',45,408,710,151,col,{kind:p===3?'text':'outline',angle:[0,-11,7,0][p],stroke:2,count:[2,2,3,1][p],align:1,h:187,weight:760})
  }
  box(0,736,800,264,col)
  type(mexico?'MÉXICO':E,37,751,726,127,paper,{weight:890,align:1})
  type(E+'     /     '+Y,46,920,709,23,paper,{font:3,weight:400,align:1,space:4})
 }else if(f==='pixel'){
  paper=id===8?'#233daa':'#20211e'
  type(E,47,45,525,23,paperWhite,{font:3,weight:400})
  type(Y,598,45,148,23,paperWhite,{font:3,align:2,weight:400})
  box(47,91,702,2,paperWhite)
  if(p===3){box(55,175,690,495,paperWhite);for(let j=0;j<4;j++)box(66,186+7*j,658,3,paper)}
  title(p===1?'Aa':p===2?'012':X.charAt(0),73,p===3?228:113,650,p>0?373:552,p===3?paper:paperWhite,{kind:'pixel',align:1,h:615,count:[22,26,35,19][p],font:3})
  box(47,770,702,2,paperWhite);type(X,46,778,702,93,paperWhite,{font:3,weight:400})
  type(city.style,51,919,676,23,paperWhite,{font:4,weight:520,space:6})
 }else if(f==='poem'||f==='identity'||f==='overprint'){
  paper=id===46?'#151514':id===18?'#efb739':'#f6f1e6'
  const col=id===46?'#ffe62e':dark
  if(f==='identity'){
   for(let i=0;i<5;i++)type(X,50,58+[0,251,442,582,685][i],700,[226,170,124,80,45][i],red,{space:p*4,align:p%3,weight:840,name:i===0?'主标题':'缩小样本'})
   foot()
  }else if(f==='poem'){
   for(let i=0;i<6;i++)type(i===p+1?'LIXO':'LUXO',41,3+i*144,718,148,i===p+1?red:dark,{font:1,weight:900,align:1,name:i===p+1?'主标题':'词组 '+(i+1),space:2+p*7})
   foot()
  }else{
   for(let j=0;j<3;j++)for(let z=1;z>=0;z--){
    const x=47+z*(10+6*p),y=106+j*237+z*13
    type(X,x,y,686,202,z?'#ee3378':j===1?'#16ac9b':col,{name:!z&&j===1?'主标题':z?'套色层':'字面',angle:p===2?-9:0,align:1,italic:id===46,weight:870})
   }
   foot(col)
  }
 }else if(f==='seal'||f==='stripes'){
  const rev=p===3||p===1
  paper=rev?red:paperWhite
  const color=rev?paperWhite:red
  if(f==='seal'){
   box(162,121,476,476,color)
   title('京',192,144,416,367-p*32,paper,{align:1,font:1,weight:840,angle:p===1?-7:0})
  }else{
   disc(398,374,249,color)
   for(let j=0;j<6;j++)box(240+j*45,185+j*53,316,12+p*5,paper,-13)
   title('S',289,188,186,288,paper,{align:1})
  }
  type(E,74,694,653,87,color,{align:1,space:3});foot(color)
 }else if(f==='wedge'||f==='dada'||f==='bottle'){
  paper=f==='dada'?'#e7dfca':'#d84627'
  const angle=[-16,9,-25,0][p]
  if(f==='wedge'){
   disc(150,365,145,dark)
   add('triangle',211,69,520,577,paperWhite,{angle:90+angle})
   title(X,279,301,436,105,dark,{angle,align:1,weight:930})
  }else if(f==='bottle'){
   box(-81,294,963,156,dark,angle)
   add('triangle',180,163,432,454,paperWhite,{angle:180+angle})
   box(333,114,111,68,blue,angle)
   title(X,111,643,600,131,dark,{angle:-7,align:1})
  }else{
   for(let i=0;i<4;i++){
    const x=70+i*157,y=160+(i%2)*(206+p*35)
    box(x,y,191,266,i%2?red:dark,i%2?angle:-angle)
    type(X[i],x,y+23,192,195,paperWhite,{align:1,font:i%2?0:1,angle:i%2?angle:-angle,name:i===0?'主标题':'剪贴字'})
   }
  }
  if(f!=='bottle')type(E,58,732,692,101,dark,{weight:880})
  foot()
 }else if(f==='columns'||f==='arabic'||f==='magazine'){
  const ar=f==='arabic'
  paper='#eee7d7'
  title(X,43,53,710,122,ar?'#144d53':red,{font:ar?4:f==='magazine'?0:1,align:ar?2:p%3,weight:ar?550:850})
  box(47,218,705,4)
  if(ar){disc(168,132,67,gold);disc(198,111,60,paper)}
  if(f==='magazine'){
   box(51,251,505,595,p===3?red:dark);type('DRUM',80,[313,496,665,528][p],453,126,paperWhite,{angle:[-12,0,7,-22][p],weight:890})
   type(Y,577,256,166,56,red);type('J\nH\nB',575,391,172,127,dark,{align:1})
  }else{
   const count=[2,3,4,1][p],step=709/count
   for(let j=0;j<count;j++){
    const x=46+step*j
    box(x,250,step-19,86,j===(ar?count-1:0)?red:dark)
    for(let i=0;i<17;i++){
     const w=(step-21)*(i%5===4?.53:1)
     box(ar?x+step-21-w:x,369+28*i,w,9,dark)
    }
   }
  }
  foot()
 }else if(f==='sport'||f==='track'){
  paper=id===24?'#075598':'#f4f2e9'
  const color=id===24?paperWhite:dark
  if(f==='track')disc(506-p*57,342,199,'#d53321')
  if(id===36)for(let j=0;j<10;j++){box(80+j*70,46,1,599,'#cad2ca');box(80,45+j*66,632,1,'#cad2ca')}
  const cx=259+47*p,cy=342-p*12,delta=28*p
  if(id===39){
   const a=[-11,13,-22,0][p]
   disc(423+p*25,124,51,blue,'头部')
   line(114,228,392,287,'#e34226',48,'左臂')
   line(372,292,667,213+5*a,'#e34226',58,'右臂')
   line(391,342,208+p*46,562,'#ebac13',65,'左腿')
   line(374,352,650-4*p,429-a*4,'#ebac13',56,'右腿')
  }else{
  const body=color,leg=id===24?'#ffca3c':color
  disc(cx+110,cy-149,47,color,'头部')
  line(cx-47,cy+25,cx+66,cy-92,body,67,'躯干')
  line(cx+55,cy-87,cx+165,cy-28,body,38,'上臂')
  line(cx+148,cy-29,cx+216,cy-108+delta,body,36,'前臂')
  line(cx-4,cy-72,cx-157,cy-105+delta,body,32)
  line(cx-67,cy+23,cx+101,cy+59,leg,53,'前腿')
  line(cx+69,cy+39,cx+143,cy+214,leg,44)
  line(cx-50,cy+23,cx-131,cy+149,leg,52,'后腿')
  line(cx-108,cy+138,cx-202,cy+125-delta,leg,41)
  }
  box(52,616,698,4,color)
  title(X,47,655,705,110,color,{align:p%3,weight:880})
  foot(color)
 }else if(f==='ornament'){
  paper='#f5ead6'
  for(let j=0;j<5;j++){
   const x=57+j*(13+p*4)
   box(x,61,3,730,dark);box(800-x,61,3,730,dark)
  }
  for(let j=0;j<7;j++)ring(179+j*74,149,60,id===40?'#743557':'#b29033',3,5)
  title(X,174,511-p*62,452,110,dark,{font:2,weight:500,align:1,space:5})
  box(54,789,689,5);foot()
 }else if(f==='path'||f==='flight'||f==='eye'||f==='fold'){
  if(f==='path'){
   paper='#224c43'
   const pts=[
    [[214,672],[581,519],[237,444],[540,321],[376,263],[564,189]],
    [[112,619],[618,542],[270,407],[511,209],[380,143],[475,70]],
    [[286,422],[509,377],[301,328],[454,297],[365,267],[417,232]],
    [[610,632],[202,516],[482,411],[303,276],[431,191],[380,123]]
   ][p]
   for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],gold,43-i*7)
   disc(pts[0][0],pts[0][1]-42,26-p*5,'#ff5e34')
   title(X,49,728,691,85,paperWhite,{font:1,weight:620})
   foot(paperWhite)
  }else{
   if(f==='flight'){
    disc(482-p*65,301,206,gold);line(68,555-p*116,653,167+p*92,red,8)
    add('triangle',355+p*32,181,226,376,blue,{angle:61+p*23})
    add('triangle',244+p*32,213,356,212,dark,{angle:-124+p*23})
   }else if(f==='eye'){
    paper='#f2c72e'
    add('dot',75,166,650,381,dark,{angle:-12+p*9})
    disc(411,338,157,paperWhite);disc(374+p*23,330,74,blue)
   }else{
    for(let i=0;i<3;i++)add('triangle',58+i*167,158,321,422,[red,blue,gold][i],{angle:(i%2?180:0)+15*p})
   }
   title(X,41,654,718,127,dark,{weight:860});foot()
  }
 }else if(f==='record'||f==='whirl'||f==='radial'){
  if(f==='record'){
   paper=['#e8b330','#f4e8c8','#f5b527','#f1eee3'][p]
   const x=[408,277,400,555][p],r=[292,332,271,378][p]
   disc(x,336,r,dark)
   ring(x,336,r-16,p===2?red:'#817558',p===2?8:22,p===2?14:2)
   disc(x,336,[107,183,91,137][p],p===1?'#2c764e':red);disc(x,336,15,paper)
  }else if(f==='whirl'){
   const palette=id===45?['#20704b','#2e73a6',gold]:[red,blue,gold]
   for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3+p*.32,r=id===45?97+p*12:134+p*10
    ring(400+r*Math.cos(a),351+r*Math.sin(a),id===45?284:190,palette[i],id===45?1:4,id===45?56:28)
   }
  }else{
   paper=red;const n=8+p*2
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,x=Math.cos(a),y=Math.sin(a)
    line(400+86*x,369+86*y,400+231*x,369+231*y,paperWhite,24)
    disc(400+278*x,369+278*y,22,paperWhite)
   }
  }
  const color=f==='radial'?paperWhite:dark
  title(X,47,689,705,121,color,{align:1,weight:900});foot(color)
 }else throw Error('Unknown exercise for '+city.city)
 return {paper,layers:L,preset:p}
}
