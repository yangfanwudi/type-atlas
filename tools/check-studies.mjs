import {build} from 'esbuild'
import assert from 'node:assert/strict'
const result=await build({stdin:{contents:"export {cities} from './src/collection';export {study,layout,blank} from './src/studies';export {library} from './src/paper'",resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',write:false})
const {cities,study,layout,library,blank}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
assert.equal(cities.length,48)
let count=0
for(const city of cities){
 const {names,works,lesson}=study(city)
 assert.equal(new Set(names).size,4,city.city)
 assert.ok(lesson.length)
 const sheets=names.map((_,i)=>layout(city,i))
 assert.equal(layout(city,blank).layers.length,0)
 for(const sheet of sheets){
  assert.ok(sheet.layers.length)
  assert.ok(sheet.layers.some(v=>v.name==='主标题'&&v.text),city.city)
  for(const layer of sheet.layers){
   assert.ok([layer.x,layer.y,layer.w,layer.h,layer.angle].every(Number.isFinite)&&layer.w>0&&layer.h>0,city.city+' '+layer.name)
   if(layer.kind==='photo')assert.ok(works.some(w=>w.key===layer.image&&w.city===city.id),city.city+' '+layer.image)
  }
 }
 const variants=new Set(sheets.map(d=>JSON.stringify([d.paper,d.layers.map(({id,...layer})=>layer)])))
 assert.equal(variants.size,4,city.city)
 if(works.length)count++
 if(city.city==='香港')assert.ok(works.length===0&&sheets.every(s=>s.layers.some(l=>l.name==='方孔')))
 if(process.argv.includes('--list'))console.log(city.id,city.city,city.example,city.style,city.date,works.map(w=>w.title).join(' '))
}
assert.equal(library.length,21)
assert.equal(count,12)
console.log(cities.length+' cities × 4 layouts, '+count+' illustrated lessons, '+library.length+' independent library images OK')
