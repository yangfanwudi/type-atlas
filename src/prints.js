// Source scans and interpreted designs are kept separate for the film credits.
import works from './works.json'
const plates=[[1,2,3,6],[4,5,7,8,10,14,16,17,18],[9,11,12,13,15,19],[20,21,22,23,24,25],[26,27,28,29,30,31],[32,33,34,35,36,37],[38,39,40,41,42,43],[44,45,46,47,48,106]]
const cells=new Map()
plates.forEach((ids,sheet)=>ids.forEach((id,slot)=>cells.set(id,[sheet,slot])))
const source=['./classic.png','./modern.png','./proofs/proof1.png','./proofs/proof2.png','./proofs/proof3.png','./proofs/proof4.png','./proofs/proof5.png','./proofs/proof6.png','./proofs/bench1.png','./proofs/bench2.png']
const images=[]
const records=Object.fromEntries(['jikji','ind0','ven0'].map(key=>{
 const work=works.find(w=>w.key===key)
 return [work.city,work]
}))
const scans=new Map(),posters=new Map()
export const hasScan=id=>!!records[id]
export function showScan(c,id,cx,cy,w,h){
 const image=scans.get(id)
 const scale=Math.min(w/image.width,h/image.height)
 const width=image.width*scale,height=image.height*scale
 c.drawImage(image,cx-width/2,cy-height/2,width,height)
 return {x:cx-width/2,y:cy-height/2,width,height}
}
let issue,liangyou
let task
export function loadPrints(){
 return task??=Promise.all([...source,'./archive/sh1.jpg',...Object.values(records).map(w=>w.file)].map(async (file,i)=>{
  const im=new Image();im.src=file;await im.decode();images[i]=im
 })).then(()=>{
  issue=images[source.length]
  Object.values(records).forEach((w,i)=>scans.set(w.city,images[source.length+1+i]))
  for(const id of [16,18,20,22])posters.set(id,letteredStudy(id))
  // The historic masthead reads right to left. Keep it separate from the portrait.
  liangyou=[0,1,2].map(variant=>{
   const sheet=document.createElement('canvas')
   sheet.width=960;sheet.height=1200
   const c=sheet.getContext('2d')
   c.imageSmoothingQuality='high'
   c.fillStyle='#fffbed';c.fillRect(0,0,960,1200)
   c.drawImage(issue,65,63,833,303,116,25,728,265)
   c.drawImage(issue,193,410,596,36,225,295,510,31)
   c.fillStyle='#583f52';c.fillRect(134,334,692,850)
   c.fillStyle='#fffbed';c.fillRect(142,342,676,834)
   c.save();c.beginPath();c.rect(150,350,660,818);c.clip()
   if(variant===1)c.drawImage(issue,178,523,604,703,128,350,704,818)
   else if(variant===2)drawTile(c,1,4,51,320,867,1084)
   else drawTile(c,1,4,150,350,660,825)
   c.restore()
   return sheet
  })
 }).catch(err=>{task=undefined;throw err})
}
function letteredStudy(id){
 const sheet=document.createElement('canvas')
 sheet.width=960;sheet.height=1200
 const c=sheet.getContext('2d'),[j,s]=cells.get(id)
 const title=(str,x,y,size,width,ink)=>{
  c.font='900 '+size+'px Arial, sans-serif';c.fillStyle=ink;c.fillText(str,x,y,width)
 }
 const fill=(color,y,h)=>{c.fillStyle=color;c.fillRect(0,y,960,h)}
 drawTile(c,j,s,0,0,960,1200)
 if(id===16){
  // The inscription on the teaching wedge must be the same word spoken in this lesson.
  c.fillStyle='#cd301c';c.beginPath();c.moveTo(351,686);c.lineTo(397,525)
  c.lineTo(960,0);c.lineTo(960,867);c.closePath();c.fill()
  const chars='КНИГИ!'
  for(let k=0;k<chars.length;k++){
   c.save();c.translate(429+k*88,675+k*13);c.rotate(-.16)
   c.scale(.56,1+k*.32);title(chars[k],0,0,210,148,'#1b1716');c.restore()
  }
 }else if(id===18){
  fill('#241936',1004,196);title('LUCÍA',36,1160,160,700,'#ffd46e')
  title('1968',729,1155,72,190,'#f63a76')
 }else if(id===20){
  fill('#f3d9a7',0,282);title('MARTÍN',34,102,92,720,'#281b17')
  title('1924',738,98,64,181,'#bb3d1e');title('FIERRO',27,263,196,910,'#753a1e')
 }else{
  fill('#151410',0,249);title('YELLOW FEVER',28,154,147,902,'#ffc327')
  title('FELA KUTI',37,222,51,555,'#fd592e');title('LAGOS   1976',633,222,47,289,'#ffe193')
 }
 return sheet
}
export function firstIssue(c,cx,cy,height){
 const width=height*issue.naturalWidth/issue.naturalHeight
 c.drawImage(issue,cx-width/2,cy-height/2,width,height)
}
export function coverStudy(c,variant,x,y,w,h,shade=0){
 c.drawImage(liangyou[variant],x,y,w,h)
 if(shade>0){
  c.save();c.globalAlpha*=shade;c.fillStyle='#221914'
  c.fillRect(x+150*w/960,y+350*h/1200,660*w/960,818*h/1200)
  c.restore()
 }
}
export const illustrated=id=>cells.has(id)
function drawTile(c,j,s,x,y,w,h){
 const im=images[j];if(!im)return false
 const rows=j===1?[0,467/1402,935/1402,1]:[0,.5,1]
 const cols=j===1?[0,351/1122,730/1122,1]:j===0||j>=8?[0,.5,1]:[0,1/3,2/3,1]
 const i=s%(cols.length-1),a=Math.floor(s/(cols.length-1)),pad=j>=8?5:3
 c.drawImage(im,cols[i]*im.width+pad,rows[a]*im.height+pad,(cols[i+1]-cols[i])*im.width-2*pad,(rows[a+1]-rows[a])*im.height-2*pad,x,y,w,h)
 return true
}
export function print(c,id,x=0,y=0,w=800,h=1000){
 if(id===10&&liangyou){coverStudy(c,0,x,y,w,h);return true}
 if(posters.has(id)){c.drawImage(posters.get(id),x,y,w,h);return true}
 const cell=cells.get(id)
 return cell?drawTile(c,cell[0],cell[1],x,y,w,h):false
}
export function setting(c,id){
 if(id<1||id>8)return
 drawTile(c,8+Math.floor((id-1)/4),(id-1)%4,0,0,1920,1080)
}
