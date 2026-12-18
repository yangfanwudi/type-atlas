// Author a standalone, searchable reading guide. External links open only upon user action.
import fs from 'node:fs'
import {build} from 'esbuild'
import {loadImage,createCanvas} from '@napi-rs/canvas'
const root='交付/精修版/'
const {categories,cityStyle,styles}=JSON.parse(fs.readFileSync('tools/references.json','utf8'))
const mod=await build({entryPoints:['src/collection.ts'],bundle:true,write:false,format:'esm'})
const {cities}=await import('data:text/javascript;base64,'+Buffer.from(mod.outputFiles[0].contents).toString('base64'))
const groups=categories.flatMap(([label,n])=>Array(n).fill(label))
if(groups.length!==99||styles.length!==99||new Set(styles.map(row=>row[1])).size!==99||cityStyle.length!==48)throw Error('Wrong reference count')
const base='https://lemomo-ai.github.io/lemo-opuscar/zh/'
const link=(i)=>base+'styles/'+styles[i][1]+'/'
const file=f=>root+'48城风格演绎图/'+f
const files=fs.readdirSync(file('')).filter(f=>f.endsWith('.jpg'))
if(files.length!==48)throw Error('Run verify.py first')
const tag=(k,word)=>'<a target="_blank" rel="noreferrer" href="'+k+'">'+word+' ↗</a>'
const cards=[]
for(const f of files){
 const row=cities.find(r=>f.endsWith('-'+r.city+'.jpg'))
 const idx=cityStyle[row.id-1]-1
 const im=await loadImage(file(f))
 const thumb=createCanvas(336,420);thumb.getContext('2d').drawImage(im,0,0,336,420)
 const image=thumb.toBuffer('image/jpeg',88).toString('base64')
 cards.push('<article data-gr="'+groups[idx]+'"><img alt="'+row.city+'风格演绎" src="data:image/jpeg;base64,'+image+'"><small>'+row.date+'　/　'+row.en+'</small><h3>'+row.city+'</h3><strong>'+row.style+'</strong><p>'+row.lesson+'</p>'+tag(link(idx),'看样片 · '+styles[idx][0])+'</article>')
}
const list=styles.map(([name,slug],i)=>'<section data-gr="'+groups[i]+'"><small>'+String(i+1).padStart(2,'0')+'　/　'+groups[i]+'</small>'+tag(link(i),name)+'<em>'+slug+'</em></section>').join('')
const html=`<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>字里世界　/　风格对照册</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#100f0e;color:#f7eedd;font:16px/1.8 system-ui,"Microsoft Yahei";padding:5vh 6vw}main{max-width:1700px;margin:auto}h1,h2,h3{font:600 54px/1.25 "Noto Serif SC",SimSun,serif;letter-spacing:.03em}h1{margin:24px 0}h2{font-size:31px;margin:40px 0 25px}h3{margin:5px 0 8px;font-size:25px}small,em{font:13px/1.5 Consolas,monospace;letter-spacing:.06em;color:#d1b896}p{max-width:54em;color:#c8c2b7;margin:9px 0 18px}article p{font-size:14px}strong{font-weight:500}a{color:#f0b573;text-decoration:none}a:hover{color:white;text-decoration:underline}article a{margin-top:auto;font-size:14px}section a{font:600 19px/1.9 SimSun,serif}section,article{display:flex;flex-direction:column;min-width:0}section{padding:20px 0;border-top:1px solid #99897960}img{width:100%;margin-bottom:13px}article:hover img{outline:1px solid #d5b180}.cards,.catalog{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:38px 24px}.catalog{gap:5px 26px}nav{position:sticky;top:0;padding:14px 0;display:flex;gap:13px;flex-wrap:wrap;background:#100f0ef7;border-bottom:1px solid #8a7e7033;align-items:center}select,input{font-size:15px;color:inherit;padding:9px;background:#24201c;border:1px solid #867360aa}input{width:min(310px,70vw);flex:1}nav a{font-size:14px}h2{scroll-margin-top:145px}footer{color:#c5baaa;font-size:13px;padding:45px 0}[hidden]{display:none!important}@media(max-width:600px){h1{font-size:38px}.cards,.catalog{grid-template-columns:1fr 1fr;gap:30px 13px}em{overflow-wrap:anywhere}h3{font-size:22px}section a{font-size:16px}nav{gap:8px}select{max-width:37vw}nav a{width:44%}}
</style><main><small>TYPE ATLAS　　 /　　 FIELD NOTES　　 01 — 99</small>
<h1>从一张图，看到一种拍法</h1>
<p>先看每座城市的版式练习，再对照 Lemo-Opuscar 的影片。试着找出两者共同使用的线条、比例或叙事手法。本站插图由 AI 演绎，供观察和试排。外部样片来自原作者，点击后需联网。</p>
<nav><input type="search" aria-label="搜索" placeholder="城市、工艺或英文名…"><select aria-label="工位"><option value="">全部 15 类</option>${categories.map(([v])=>'<option>'+v+'</option>').join('')}</select><a href="#studies">城市对照 <b>48</b> ↓</a><a href="#all">风格目录 <b>99</b> ↓</a></nav>
<h2 id="studies">01　城市对照</h2><div class="cards">${cards.join('')}</div>
<h2 id="all">02　风格目录</h2><div class="catalog">${list}</div>
<footer>样片与风格目录　${tag(base,'Lemo-Opuscar by Lemomo (LemoLab)')}　·　${tag('https://github.com/lemomo-ai/lemo-opuscar','GitHub')}　·　${tag('https://github.com/lemomo-ai/lemo-opuscar/blob/main/LICENSE','分项授权')}<br>城市配对是本展馆的阅读建议。展馆自制动画、插图和声音与原站样片相互独立。参考页整理于 2026 年 12 月 14 日。</footer></main>
<script>
const q=document.querySelector('input'),cat=document.querySelector('select'),counts=document.querySelectorAll('nav b')
function refresh(){
 for(const [j,key] of ['article','section'].entries()){
  let n=0
  for(const el of document.querySelectorAll(key)){
   el.hidden=(cat.value!==''&&el.dataset.gr!==cat.value)||!(el.textContent+' '+el.dataset.gr).toLowerCase().includes(q.value.toLowerCase().trim())
   if(!el.hidden)n++
  }
  counts[j].textContent=n
 }
}
q.oninput=refresh;cat.onchange=refresh
</script></html>`
fs.writeFileSync(root+'48城与99种影片风格对照册.html',html)
console.log('Guide',cards.length,styles.length,html.length)
