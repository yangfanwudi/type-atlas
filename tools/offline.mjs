// One portable HTML with the same entry point as the served build.
import {build} from 'vite'
import fs from 'node:fs'
const encoding=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64')
const result=await build({configFile:false,base:'./',publicDir:false,logLevel:'error',build:{
 write:false,assetsInlineLimit:0,rollupOptions:{input:'index.html',output:{inlineDynamicImports:true}},modulePreload:false}})
const files=result.output
const get=(ext)=>files.find(f=>f.fileName.endsWith(ext))
let js=get('.js').code
const photo=encoding('public/earth/atlas.jpg','image/jpeg')
const studio=encoding('public/studio.png','image/png')
const icon=encoding('public/mark.svg','image/svg+xml')
const modern=encoding('public/modern.png','image/png'),classic=encoding('public/classic.png','image/png')
js=js.replaceAll('./earth/atlas.jpg',photo).replaceAll('./studio.png',studio).replaceAll('./mark.svg',icon).replaceAll('./classic.png',classic).replaceAll('./modern.png',modern)
for(const asset of fs.readdirSync('public/proofs')){
 const path='./proofs/'+asset
 if(!js.includes(path))continue
 const data=encoding('public/proofs/'+asset,'image/png')
 js=js.replaceAll(path,()=>data)
}
for(const asset of fs.readdirSync('public/archive')){
 const path='./archive/'+asset
 if(!js.includes(path))throw Error('Missing museum reference '+asset)
 const data=encoding('public/archive/'+asset,asset.endsWith('.png')?'image/png':'image/jpeg')
 js=js.replaceAll(path,()=>data)
}
js=js.replaceAll('./voice/guide.m4a',()=>encoding('public/voice/guide.m4a','audio/mp4'))
js=js.replaceAll('./voice/shorts.m4a',()=>encoding('public/voice/shorts.m4a','audio/mp4'))
let css=get('.css').source
const maps={}
for (const item of files){
 if(!/\.(woff2?|jpg|png)$/.test(item.fileName))continue
 const mime=item.fileName.endsWith('jpg')?'image/jpeg':item.fileName.endsWith('png')?'image/png':'font/'+item.fileName.split('.').pop()
 const data='data:'+mime+';base64,'+Buffer.from(item.source).toString('base64')
 maps['./'+item.fileName.split('/').pop()]=data
}
css=css.replace(/url\(([^)]+)\)/g,(m,k)=>maps[k]?'url('+maps[k]+')':m)
const html=fs.readFileSync('index.html','utf8').replace('./mark.svg',icon).replace('</head>',()=>'<style>'+css+'</style></head>').replace('<script type="module" src="/src/main.tsx"></script>',()=>'<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>')
fs.writeFileSync('dist/offline.html',html)
fs.mkdirSync('交付/排字台版',{recursive:true})
fs.writeFileSync('交付/排字台版/字里世界-双击离线展馆.html',html)
console.log('Offline archive',html.length)
