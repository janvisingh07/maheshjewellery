const http=require('node:http')
const fs=require('node:fs/promises')
const path=require('node:path')
const api=require('./store')
const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/checkout.js':'checkout.js','/admin':'admin.html','/admin.js':'admin.js'}
for(let i=0;i<7;i++) files['/royal'+i+'.jpg']='royal'+i+'.jpg'
for(let i=0;i<5;i++) files['/look'+i+'.jpg']='look'+i+'.jpg'
const mime={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg'}
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
 if(req.url.startsWith('/api/')||req.url==='/enquire')return api(req,res)
 if(!Object.hasOwn(files,req.url)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end()}
 const name=files[req.url]
 try{
 const data=await fs.readFile(path.join(__dirname,'public',name))
 res.writeHead(200,{'Content-Type':mime[name.split('.')[1]],'Cache-Control':'no-cache'})
 res.end(data)
 }catch{res.writeHead(500);res.end()}
})
server.listen(Number(process.env.PORT||3002),process.env.HOST||'127.0.0.1',()=>console.log('Mahesh Jewellers listening on '+server.address().port))
