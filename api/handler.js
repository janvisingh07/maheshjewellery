const {Readable}=require('node:stream')
module.exports=async function handler(req,res){
 if(!(process.env.POSTGRES_URL||process.env.DATABASE_URL)||!process.env.ADMIN_KEY||process.env.ADMIN_KEY.length<24){
  res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'})
  return res.end(JSON.stringify({error:'Store configuration incomplete'}))
 }
 const path=new URL(req.url,'https://shop.invalid').pathname
 const route=path==='/api/handler'?req.query.route:path.slice(1)
 if(typeof route!=='string'||! /^(enquire|api\/(catalog|order|track|admin\/[a-z]+))$/.test(route)){
  res.writeHead(404)
  return res.end()
 }
 let input=req
 if(req.method==='POST'&&Number(req.headers['content-length'])>40000){res.writeHead(413);return res.end('{}')}
 if(req.method==='POST'&&req.body!==undefined){
  const body=typeof req.body==='string'?req.body:JSON.stringify(req.body)
  input=Object.assign(Readable.from([body]),{headers:req.headers,method:req.method})
 }
 input.url='/'+route
 return require('../store')(input,res)
}
