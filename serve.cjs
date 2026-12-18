// Zero dependencies. Bind to loopback only and expose the built exhibit.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'dist')
const type={html:'text/html; charset=UTF-8',css:'text/css',js:'application/javascript',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2',m4a:'audio/mp4',svg:'image/svg+xml',json:'application/json'}
const server=http.createServer((req,res)=>{
 const fail=code=>{res.writeHead(code);res.end()}
 let url
 try{url=decodeURIComponent(new URL(req.url,'http://localhost/').pathname)}catch{return fail(400)}
 const f=path.resolve(root,'.'+(url==='/'?'/index.html':url))
 if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return fail(404)
 const size=fs.statSync(f).size
 const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
 const start=range?Number(range[1]):0,end=range&&range[2]?Math.min(+range[2],size-1):size-1
 if(start>end)return fail(416)
 const headers={'Content-Type':type[f.split('.').pop()]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-cache'}
 if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
 res.writeHead(range?206:200,headers)
 if(req.method==='HEAD')return res.end()
 fs.createReadStream(f,{start,end}).pipe(res)
})
server.on('error',err=>{if(err.code==='EADDRINUSE'&&process.argv.includes('--open'))launch();else throw err})
function launch(){require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler','http://127.0.0.1:5273/'])}
server.listen(Number(process.env.ATLAS_PORT)||5273,'127.0.0.1',()=>{console.log('TYPE ATLAS  http://127.0.0.1:5273/   Ctrl+C to stop');if(process.argv.includes('--open'))launch()})
