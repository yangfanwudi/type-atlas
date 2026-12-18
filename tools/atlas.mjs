// Natural Earth coastline, hypsometry, city lights and engraved graticule for both renderers
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {geoEquirectangular,geoPath,geoGraticule10} from 'd3-geo'
import {feature} from 'topojson-client'
import fs from 'node:fs'
const w=4096,h=w/2,cv=createCanvas(w,h),c=cv.getContext('2d')
const raw=JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json','utf8'))
const land=feature(raw,raw.objects.land),path=geoPath(geoEquirectangular().scale(w/(2*Math.PI)).translate([w/2,h/2]),c)
const pixels=()=>c.getImageData(0,0,w,h)
c.fillStyle='white';c.beginPath();path(land);c.fill()
const mask=pixels().data
const load=async name=>{c.drawImage(await loadImage('public/earth/'+name),0,0,w,h);return pixels().data}
const ht=await load('relief.png'),lights=await load('lights.jpg'),res=pixels()
let seed=326; const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let i=0;i<w*h;i++){
 const x=i%w,y=i/w|0,k=i*4,terrain=ht[k]/255
 const edge=((ht[k-4]||0)-(ht[k+4]||0)+(ht[k-4*w]||0)-(ht[k+w*4]||0))*.95
 const l=mask[k+3]/255
 const glow=Math.min(1,(Math.max(0,lights[k]-18)/195)**.98)
 const dot=((x+Math.floor(y/3)%2*1.5)%3<1.4&&y%3===0)?1:0
 const n=(rand()-.5)*(9+l*20)+edge*l
 const val=l*(.76+terrain*.7+dot*.33)
 res.data[k]=6+val*47+n+glow*234
 res.data[k+1]=17+val*71+n+glow*153
 res.data[k+2]=33+val*89+n+glow*59
 res.data[k+3]=255
}
c.putImageData(res,0,0)
for (const [size,clr] of [[5,'#86cee022'],[1.65,'#bde2f290']]){
 c.beginPath();path(land);c.strokeStyle=clr;c.lineWidth=size;c.stroke()
}
c.beginPath();path(geoGraticule10());c.strokeStyle='#c0dfff49';c.lineWidth=.9;c.stroke()
fs.writeFileSync('public/earth/atlas.jpg',cv.toBuffer('image/jpeg',94))

