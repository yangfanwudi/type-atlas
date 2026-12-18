import fs from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const root=process.cwd(),stage=path.resolve('output/deck'),delivery=path.resolve('交付')
const lib=process.env.RUNTIME_NODE_MODULES,skill=process.env.ATLAS_SLIDE_SKILL
const {Presentation,PresentationFile}=await import(pathToFileURL(path.join(lib,'@oai/artifact-tool/dist/artifact_tool.mjs')))
const {finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')))
const P=Presentation.create({slideSize:{width:1280,height:720}})
const notes=[],dark='#0E1014',light='#F6F0E3',orange='#F3B571',muted='#D1CBC2'
const art='展馆自制图像，采用生成式风格演绎与 Canvas 排版实验，不是馆藏原图。'
const ids='馆藏目录 https://github.com/MuseumofModernArt/collection'
const caption='应用及媒体文件实际运行截图。'
const noLine={style:'solid',fill:'none',width:0}
function page(title,note,refs='',background=dark){
 const slide=P.slides.add();slide.background.fill=background
 slide.speakerNotes.text=note+'\n\n资料来源\n'+refs
 notes.push('## '+String(notes.length+1).padStart(2,'0')+'　'+title+'\n\n'+note+'\n')
 return slide
}
function text(s,t,x,y,w,h,sz,color=light,bold=false,face='Microsoft YaHei'){
 const item=s.shapes.add({name:t.slice(0,25),geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:noLine})
 item.text=t
 item.text.style={fontSize:sz,typeface:face,color,bold,verticalAlignment:'middle',wrap:'none',insets:{left:0,right:0,top:0,bottom:0}}
}
async function pic(s,file,x,y,w,h,alt){
 const image=await import(pathToFileURL(path.join(lib,'@napi-rs/canvas/index.js')))
 const src=await image.loadImage(path.resolve('output/playwright',file+'.png'))
 const factor=Math.min(1,w*1.7/src.width)
 const sheet=image.createCanvas(Math.round(src.width*factor),Math.round(src.height*factor))
 sheet.getContext('2d').drawImage(src,0,0,sheet.width,sheet.height)
 const data=await sheet.encode('jpeg',92)
 s.images.add({name:alt,blob:data,contentType:'image/jpeg',alt,fit:'contain',position:{left:x,top:y,width:w,height:h}})
}
function heading(s,t){text(s,t,67,44,1150,78,47,light,true)}
function statement(s,list,x=70,top=220,w=500,sz=25,color=muted,dy=50){
 list.forEach((v,i)=>text(s,v,x,top+i*dy,w,dy-2,sz,color))
}
const item1=page('字里世界','如果把一张海报上的字全部遮住，我们还能认出它来自哪个时代吗？我做了一个可以转动的世界平面设计史展馆。今天想邀请大家一边看，一边亲手验证版面怎样影响阅读。',art+'\nMoMA https://www.moma.org/collection/works/5545')
await pic(item1,'墨西哥城',704,0,576,720,'重复线条与 68 的风格演绎')
text(item1,'T Y P E    A T L A S',74,131,555,65,28,orange,true,'Georgia')
text(item1,'字里世界',62,228,620,150,113,light,true,'SimSun')
text(item1,'世界平面设计史互动展馆',74,433,590,70,34)
text(item1,'48 座城市    /    8 章主片    /    16 支短片',76,590,591,56,22,muted)
const p2=page('先看哪里？','先看左边这张图。有人会先注意倾斜的字，也有人会先看到头像。再看看右边，阅读路径有没有改变？我把这个小问题作为选题的起点。',art+'\nhttps://www.moma.org/collection/works/6235\nhttps://www.moma.org/collection/works/4885')
heading(p2,'面对两张海报，你先看哪里？')
await pic(p2,'魏玛',69,163,339,424,'魏玛几何海报演绎');await pic(p2,'苏黎世',437,163,339,424,'苏黎世网格海报演绎')
text(p2,'魏玛，1923',70,600,322,48,24,muted)
text(p2,'苏黎世，1957',436,600,330,48,24,muted)
statement(p2,['先找出第一眼看到的元素。','再沿着字的方向、色块的边缘，','说出目光接下来去了哪里。'],818,260,440,24,light,58)
text(p2,'图为风格演绎',818,547,361,38,19,muted)
const p3=page('选题与研究','目标观众是第一次系统接触设计史的学生。我的假设是，允许他们改变一个版面变量，会比只读风格说明更容易讲出构图依据。这是待验证的问题。本阶段完成了公开馆藏、同类产品和可运行原型研究，尚未收集同学访谈。',ids+'\nhttps://github.com/cooperhewitt/collection',light)
text(p3,'学习设计史时，怎么把风格说清楚？',65,62,1180,89,49,dark,true)
for(const [i,x,y] of [[0,'课堂情境','面对陌生海报，学生要说明文字与图形怎样组织信息。'],[1,'设计假设','让学生移动标题、改变栏数，再解释自己的阅读顺序。'],[2,'验证任务','换一张没看过的海报，观察学生能否独立说出两条证据。']]){
 text(p3,x,70,227+i*116,212,68,28,'#A43D22',true)
 text(p3,y,313,227+i*116,921,68,29,dark)
}
text(p3,'现有证据来自公开资料与原型检查。学生访谈和学习效果评估尚待开展。',70,625,1118,52,22,'#615D55')
async function shot(title,img,lines,speech,source){
 const s=page(title,speech,source+'\n'+caption)
 heading(s,title);await pic(s,img,66,164,770,433.125,title+'的运行画面')
 statement(s,lines,869,195,380,23,light,53)
}
await shot('地球是整场展览的目录','studio',['转动地球，寻找一座城市。','拖动年表，限定历史范围。','点选章节，跟随主片参观。','','不熟悉地理位置时，','可以直接搜索作品或人物。'],'World Monitor 的地球给了我空间索引的思路。Lemo 的工坊画廊启发我把目录放进场景里。现在打开展馆，地球可以旋转，旁边的八个标题也可以直接进入讲解。','https://github.com/koala73/worldmonitor\nhttps://lemomo-ai.github.io/lemo-opuscar/zh/')
await shot('48 座城市的档案','catalog',['可按城市、年代或风格查找。','每站都交代一件作品或事件，','说明它为何与当地有关。','','档案区分创作年、举办年','和出土地等不同口径。'],'例如敦煌是这件印本的发现地。东京奥运会在一九六四年举办，馆藏海报创作于一九六二年。我在档案里保留这两层信息，避免把地图上的点都误解为创作地点。',ids+'\nhttps://www.moma.org/collection/works/8780')
const p6=page('八章主片','四分钟的主片从一张纸如何复制文字开始，到屏幕上如何点亮像素结束。中间经历印刷品走向街头、文字进入几何构图、识别系统扩展到城市。图像是风格演绎，实际历史作品的出处保留在每一站。',art+'\nhttps://www.hrc.utexas.edu/gutenberg-bible/\nhttps://www.vam.ac.uk/articles/a-short-history-of-the-poster\nhttps://www.moma.org/collection/works/8780')
heading(p6,'四分钟里，文字换了哪些载体？')
for(const [n,file,sub] of [[0,'敦煌','敦煌的长卷'],[1,'美因茨','美因茨的书页'],[2,'巴黎','巴黎的街道'],[3,'东京','东京的赛场']]){
 await pic(p6,file,67+291*n,171,266,332.5,sub);text(p6,sub,67+n*291,521,273,59,24)
}
text(p6,'图为 AI 风格演绎。城市档案另列历史作品与资料来源。',67,613,1157,47,22,muted)
await shot('分镜可以回看，故事可以中断','plates',['有影片的城市各有四个分镜。','选中一帧，从对应秒数播放。','','在魏玛暂停，试着转动标题。','实验结束，回到刚才的镜头。'],'这一页是魏玛的四个分镜。先定位城市，再分解圆、方与三角，接着把字排在斜线上，最后展示完整的风格演绎。任何时刻都可以暂停探索。','https://lemomo-ai.github.io/lemo-opuscar/zh/styles/bauhaus-shapes/')
await shot('短片补充主线之外的城市','shortsample',['16 支短片，每支 18 秒。','单独观看，或在展馆里连播。','','上海讲封面怎样吸引读者。','伦敦讲乘客如何识别站名。','纽约讲地图如何取舍距离。'],'主片要适应答辩时长。于是我把其他案例做成短片，每支只解释一个现象。以《良友》为例，可以让观众想想，如果一直更换人物照片，什么东西还让人认得出刊物？','https://en.wikipedia.org/wiki/The_Young_Companion\nhttps://en.wikipedia.org/wiki/Johnston_(typeface)')
await shot('把同一句话换一种排法','typeset',['把标题改成自己的名字。','打开辅助网格，调整列数。','更改对齐，观察阅读入口。','','最后导出 1600 × 2000 像素','的个人海报。'],'我会在这里切换到离线网页，打开苏黎世的试排实验。同一句话居中或靠左，会改变它与下面的日期和地点之间的关系。观众能保存自己的结果。','https://lemomo-ai.github.io/lemo-opuscar/zh/styles/swiss-motion/\nhttps://sivan.github.io/heti/')
const p10=page('动画迭代','早期版本在同一章里也直接切画面。新版在过渡区间同时计算前后两幅画，用渐变遮罩和缓动曲线交接。我们抽样三十四个交界点，测量相邻帧平均亮度变化。数值只检查突变，主观流畅感还需要观众评价。','项目本地验证 tools/check_motion.py 与 output/motion.json\nhttps://github.com/gl-transitions/gl-transitions\nhttps://github.com/theatre-js/theatre',light)
text(p10,'镜头如何衔接得更自然？',66,65,1126,98,54,dark,true)
text(p10,'10.58   →   4.15',58,195,1120,164,114,'#B93F24',true,'Georgia')
statement(p10,['抽取 34 个镜头交界点，对比改版前后的画面亮度突变。','新版让两幅画面短暂重叠，以柔边遮罩逐步交接。'],73,390,1143,30,dark,60)
text(p10,'数值为各窗口内最大帧间平均灰度差的中位数，灰度范围为 0–255。此指标不衡量学习效果。',73,598,1155,66,21,'#635A4D')
const p11=page('验证计划','在断网的 Chrome 环境中，我们已逐一打开城市档案、进入试排和返回。机器可以验证按钮与视频，无法代替用户。我准备邀请五到八位同学，在不提示的条件下完成找城市、解释差别、暂停续播和导出，把首次成功率和卡点记录下来。','项目自动化验收记录 output/acceptance.json，测试脚本 tools/verify.py。真人样本尚未采集。')
heading(p11,'功能验收与学习效果要分开看')
text(p11,'已完成',70,185,420,66,33,orange,true)
text(p11,'待验证',666,185,494,66,33,orange,true)
statement(p11,['断网打开单文件，转动地球。','逐一进入 48 座城市及其试排页。','核对主片与 16 支短片的格式和时长。'],70,284,562,24,light,68)
statement(p11,['邀请 5–8 名设计专业学生独立试用。','记录寻找、比较、续播与导出过程。','目标是至少 80% 的同学独立完成。'],666,284,551,24,light,68)
text(p11,'截至本次答辩稿制作时，尚无真实用户完成率数据。',70,589,1100,66,23,muted)
const end=page('现场体验','最后请大家带着一个问题进入展馆。把同一句话分别放进魏玛与苏黎世的版面，哪一个字会先被看到？可以用自己导出的海报回答。谢谢大家。',art+'\nhttps://www.moma.org/collection/works/8780')
await pic(end,'东京',0,0,576,720,'东京的风格演绎')
text(end,'现场体验',650,142,480,55,27,orange)
text(end,'换一个位置，',643,248,592,97,68,light,true,'SimSun')
text(end,'先看到什么？',643,355,592,97,68,light,true,'SimSun')
text(end,'选择一座城市，亲手试排。',654,536,555,63,28,muted)
await fs.mkdir(stage,{recursive:true})
await fs.writeFile(path.join(delivery,'答辩演讲稿.md'),'# 字里世界 · 答辩演讲稿\n\n'+notes.join('\n'))
for(const [n,slide] of P.slides.items.entries()){
 const img=await P.export({slide,format:'png',scale:1})
 await fs.writeFile(path.join(stage,'page-'+(n+1)+'.png'),new Uint8Array(await img.arrayBuffer()))
}
const candidatePath=path.join(stage,'draft.pptx')
await(await PresentationFile.exportPptx(P)).save(candidatePath)
const {finalizePresentation:finish}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')))
const result=await finish({workspaceDir:root,candidatePath,finalPath:path.join(delivery,process.env.ATLAS_PPTX||'字里世界-项目答辩.pptx'),pythonExecutable:process.env.RUNTIME_PYTHON,integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry','--validate-heading-fit'],requiredNativeTableOwnerSlides:[],fontPolicy:{basis:'design',families:['Microsoft YaHei','SimSun','Georgia']},verifyArtifactToolImport:true,receiptPath:path.join(stage,'receipt-'+Date.now()+'.json')})
console.log('validated deck')

