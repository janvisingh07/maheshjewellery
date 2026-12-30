delete process.env.POSTGRES_URL
delete process.env.DATABASE_URL
delete process.env.VERCEL
﻿const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mjqa-'))
process.env.DATA_DIR=dir
process.env.ADMIN_KEY=crypto.randomUUID()
process.env.RAZORPAY_KEY_ID='test-local'
process.env.RAZORPAY_KEY_SECRET='mock'
const realFetch=global.fetch
let invoice,settled=false
global.fetch=async(url,opts)=>{
 if(!url.startsWith('https://api.razorpay.com/'))return realFetch(url,opts)
 if(opts.method==='POST')invoice=JSON.parse(opts.body)
 return Response.json({...invoice,id:'plink_mock',short_url:'https://example.org/mock',status:settled?'paid':'created',amount_paid:settled?invoice.amount:0})
}
const api=require('./store')
const http=require('node:http')
const server=http.createServer(api)
server.listen(0,'127.0.0.1',async()=>{
 let session=process.env.ADMIN_KEY
 const request=async(url,data,expected=200,admin=false)=>{
 const response=await fetch('http://127.0.0.1:'+server.address().port+url,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:admin?'Bearer '+session:''},body:JSON.stringify(data)})
 const result=await response.json()
 assert.equal(response.status,expected,JSON.stringify(result))
 return result
 }
 try{
 const admin=(route,b={},code=200)=>request('/api/admin/'+route,b,code,true)
 const stock=async()=> (await request('/api/catalog')).products[1].stock
 await request('/api/admin/list',{},401)
 await admin('list',{},401)
 const first=await admin('login')
 await admin('login',{},409)
 session=first.token
 await admin('logout')
 await admin('list',{},401)
 session=process.env.ADMIN_KEY
 session=(await admin('login')).token
 console.log('PASS single admin login, blocked duplicate, logout and re-login')
 const c={phone:'0000000000',name:'QA'}
 await request('/enquire',{...c,message:'test'})
 await request('/enquire',{...c,message:' ',phone:'0'},400)
 const o={...c,id:crypto.randomUUID(),items:[{k:'1-0',q:2}],address:'Test address',pin:'302001',total:17980}
 await request('/api/order',{...o,total:1},400)
 assert.equal(await stock(),10)
 await request('/api/order',o)
 await request('/api/order',o)
 assert.equal(await stock(),8)
 await request('/api/track',{...o,phone:'9999999999'},400)
 assert.equal((await request('/api/track',o)).status,'Requested')
 assert.equal((await admin('list')).messages.length,1)
 await admin('status',{id:o.id,status:'Confirmed'})
 await admin('status',{id:o.id,status:'Cancelled'})
 assert.equal(await stock(),10)
 await admin('status',{id:o.id,status:'Cancelled'},400)
 await admin('product',{id:1,price:100,stock:1})
 await request('/api/order',{...o,id:crypto.randomUUID(),total:200},400)
 await admin('shop',{phone:'919024962067',shipping:30})
 const id=crypto.randomUUID()
 await request('/api/order',{...o,id,items:[{k:'1-1',q:1}],total:130})
 for(const status of ['Confirmed','Dispatched'])await admin('status',{id,status})
 await admin('status',{id,status:'Delivered'},400)
 await admin('received',{id})
 await admin('received',{id},400)
 await admin('status',{id,status:'Delivered'})
 await admin('shop',{phone:'919024962067',address:'QA',hours:'QA',live:true,shipping:0})
 const online={...o,id:crypto.randomUUID(),method:'online',items:[{k:'0-1',q:1}],total:2450}
 await request('/api/order',online)
 await admin('status',{id:online.id,status:'Confirmed'})
 await admin('status',{id:online.id,status:'Dispatched'},400)
 await admin('received',{id:online.id},400)
 assert.equal((await admin('payment',{id:online.id})).url,'https://example.org/mock')
 assert.equal(invoice.amount,245000)
 settled=true
 assert.equal((await request('/api/track',online)).paid,true)
 await admin('status',{id:online.id,status:'Dispatched'})
 console.log('PASS cash receipt and simulated Razorpay payment')
 assert.equal((await request('/api/track',{id,phone:c.phone})).status,'Delivered')
 console.log('PASS admin access, enquiries, stock, pricing, duplicate order, cancellation, tracking, delivery')
 }catch(e){console.error(e);process.exitCode=1}finally{server.close()}
})
