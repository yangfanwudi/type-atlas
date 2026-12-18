import {build} from 'esbuild'
import fs from 'node:fs'
const out='交付/精修版/',docs=out+'资料/'
fs.mkdirSync(docs,{recursive:true})
const write=(path,s)=>fs.writeFileSync(path,s)
const mod=await build({entryPoints:['src/collection.ts'],bundle:true,write:false,format:'esm'})
const {cities,labs,byId}=await import('data:text/javascript;base64,'+Buffer.from(mod.outputFiles[0].contents).toString('base64'))
if(cities.length!==48||cities.some((c,i)=>c.id!==i+1||!c.source||c.links.some(k=>!byId(k))))throw Error('Incomplete collection')
write(docs+'城市档案.json',JSON.stringify(cities,null,2))
const sort=[...cities].sort((a,b)=>a.year-b.year)
const generated=cities.map(c=>c.id)
const sourceType=c=>c.source.includes('google.com')?'检索线索，待核对原始记录':c.source.includes('wiki')?'背景阅读，非作品授权依据':'馆藏或机构记录'
write(docs+'03 城市、年代与来源.md','# 48 座城市的设计档案\n\n按事件时间排序。作品年份、活动年份与发现地不一定一致。引用来源用于历史背景。数字展馆没有把 AI 生成的插图标成真实文物，标题、设计师和配色实验也不能替代馆藏鉴定。\n\n'+sort.map(c=>'## '+c.date+'　'+c.city+' · '+c.style+'\n\n'+c.work+'　'+c.artist+'\n\n'+c.story+'\n\n**观察练习**　'+c.lesson+'\n\n'+(generated.includes(c.id)?'图像为 AI 风格演绎，非原作。':'图像为程序绘制的版式实验，非原作。')+'　['+sourceType(c)+']('+c.source+')\n\n关联城市　'+c.links.map(n=>byId(n).city).join('、')+'\n').join('\n'))
const story=JSON.parse(fs.readFileSync('src/story.json')),cues=JSON.parse(fs.readFileSync('src/cues.json')),shorts=JSON.parse(fs.readFileSync('src/shorts.json'))
const fmt=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(Math.floor(x%60)).padStart(2,'0')+'.'+String(Math.round((x%1)*1000)).padStart(3,'0')
const cue=(i,a,b,t)=>(i+1)+'\n00:'+fmt(a).replace('.',',')+' --> 00:'+fmt(b).replace('.',',')+'\n'+t+'\n'
let transcript='字里世界　配音用时间表\n\n主片 04:00。中文配音版与无声底片共用画面。16 支短片无声。视频已带中文字幕。以下起止时间按 分:秒.毫秒 标注。SRT 供剪辑定位，避免重复叠字幕。\n'
for(let j=0;j<10;j++){transcript+='\n'+story[j][0]+'　'+story[j][1]+'\n';for(const c of cues.filter(c=>c.ch===j)){transcript+='['+fmt(c.start)+' – '+fmt(c.end)+']　'+c.text+'\n'}}
transcript+='\n\n城市短片　每支 00:18，三句台词，每句 6 秒。下列时间相对单支短片。\n'
const folder=out+'短片字幕/'
fs.mkdirSync(folder,{recursive:true})
shorts.forEach(([name,title,...phrases],j)=>{
 const id=String(j+1).padStart(2,'0')+'-'+name
 transcript+='\n'+id+'　'+title+'\n'
 phrases.forEach((s,i)=>{transcript+='['+fmt(6*i)+' – '+fmt(6*i+6)+']　'+s+'\n'})
 write(folder+id+'.srt','\ufeff'+phrases.map((s,i)=>cue(i,i*6,i*6+6,s)).join('\n'))
})
write(out+'配音时间表.txt','\ufeff'+transcript)
write(out+'字里世界.srt','\ufeff'+cues.map((c,i)=>cue(i,c.start,c.end,c.text)).join('\n'))
if(fs.existsSync('output/premiere-acceptance.json')){
 const result=JSON.parse(fs.readFileSync('output/premiere-acceptance.json'))
 if(result.cities.length!==48||result.errors.length||result.requests.length)throw Error('Check test results')
 write(docs+'自动化验收记录.json',JSON.stringify(result,null,2))
}
console.log('Wrote catalog, transcript and subtitles',cities.length,labs.length-1)
