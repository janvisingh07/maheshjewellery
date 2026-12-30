
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const dir=path.resolve(process.env.DATA_DIR||path.join(__dirname,'data'))
const env=process.env
const remote=Boolean((env.POSTGRES_URL||env.DATABASE_URL))
const local=!remote&&!env.VERCEL&&(!env.HOST||env.HOST==='127.0.0.1')
if(env.VERCEL&&!remote)throw Error('DATABASE_URL required')
if(!remote)fs.mkdirSync(dir,{recursive:true})
const file=path.join(dir,'admin-key.txt')
if(!local&&!env.ADMIN_KEY)throw Error('Configure ADMIN_KEY on the host')
if(!env.ADMIN_KEY&&!fs.existsSync(file))fs.writeFileSync(file,crypto.randomBytes(24).toString('hex'),{mode:0o600})
const key=env.ADMIN_KEY||fs.readFileSync(file,'utf8').trim()
if(key.length<24)throw Error('Admin key too short')
const names=['Kesar Borla & Rakhdi','Rajwada Aad','Mewar Rani Haar','Panna Rajputi Kanthi','Gulab Nath','Mayur Bajuband','Padma Hathphool','Sheesh Kamarband','Chand Bor & Tikka','Aabha Jhumka Earrings','Suhag Chooda & Bangles','Suraj Timaniya']
const prices=[2450,8990,12900,5750,1850,4250,3950,7650,2250,3200,4990,6450]
const {sql,transaction,initialize}=require('./database')
const schema=`CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,name TEXT,price INTEGER,stock INTEGER);
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,created TEXT,status TEXT,total INTEGER,body TEXT,link TEXT,paid INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,date TEXT,name TEXT,phone TEXT,message TEXT);
CREATE TABLE IF NOT EXISTS admin_session(id INTEGER PRIMARY KEY,token TEXT NOT NULL,expires BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS settings(id INTEGER PRIMARY KEY,body TEXT);`
let ready
const gateway=Boolean(env.RAZORPAY_KEY_ID&&env.RAZORPAY_KEY_SECRET)
const config=async()=>JSON.parse((await sql('SELECT body FROM settings WHERE id=1').get())?.body||'{}')
const catalog=async()=>({products:await sql('SELECT * FROM products ORDER BY id').all(),shop:{phone:"919024962067",...(await config())},gateway})
function check(ok,error='Invalid details'){if(!ok)throw Object.assign(Error(error),{status:400})}
const valid=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n
const phone=p=>typeof p==='string'&&/^\+?\d{10,15}$/.test(p)
const customer=b=>check(valid(b.name,100)&&phone(b.phone),'Check name and phone number')
async function create(b){
 customer(b)
 check(valid(b.address,500)&&/^[1-9]\d{5}$/.test(b.pin)&&typeof b.pin==='string','Enter address and six-digit PIN')
 check(Array.isArray(b.items)&&b.items.length&&b.items.length<=24)
 check(typeof b.id==='string'&&/^[a-f0-9-]{36}$/.test(b.id))
 if(remote)await sql('SELECT pg_advisory_xact_lock(hashtext(?))').get(b.id)
 const old=await sql('SELECT body FROM orders WHERE id=?').get(b.id)
 if(old){check(JSON.parse(old.body).phone===b.phone);return {id:b.id}}
 const settings=await config()
 let total=settings.shipping||0
 const items=[]
 for(const item of b.items){
 check(item&&typeof item.k==='string'&&/^(?:[0-9]|1[01])-[01]$/.test(item.k)&&Number.isInteger(item.q)&&item.q>0&&item.q<=99)
 const [id,v]=item.k.split('-')
 const p=await sql('SELECT * FROM products WHERE id=?').get(id)
 check((await sql('UPDATE products SET stock=stock-? WHERE id=? AND stock>=?').run(item.q,id,item.q)).changes,p.name+' unavailable in that quantity. Refresh the catalogue.')
 total+=p.price*item.q
 items.push({id:p.id,name:p.name,finish:v==='1'?'Bright Gold':'Antique Gold',price:p.price,q:item.q})
 }
 check(total===b.total,'Prices changed. Reload and review the total.')
 const method=b.method||'offline'
 check(method==='offline'||(method==='online'&&gateway&&settings.live),'Payment option unavailable')
 check(b.live===undefined||b.live===Boolean(settings.live),'Store mode changed. Reload before ordering.')
 const body={method,test:!settings.live,name:b.name,phone:b.phone,address:b.address,pin:b.pin,items,shipping:settings.shipping||0}
 await sql('INSERT INTO orders(id,created,status,total,body) VALUES(?,?,?,?,?)').run(b.id,new Date().toISOString(),'Requested',total,JSON.stringify(body))
 return {id:b.id}
}
const find=async id=>{check(typeof id==='string');const row=await sql('SELECT * FROM orders WHERE id=?').get(id);check(row,'Order not found');return row}
const view=r=>({id:r.id,status:r.status,total:r.total,method:JSON.parse(r.body).method||'offline',paid:!!r.paid,url:r.link&&!r.paid?JSON.parse(r.link).short_url:null})
const transitions={Requested:['Confirmed','Cancelled'],Confirmed:['Dispatched','Cancelled'],Dispatched:['Delivered'],Cancelled:[],Delivered:[]}
async function razor(endpoint,body){
 const r=await fetch('https://api.razorpay.com/v1/payment_links'+endpoint,{method:body?'POST':'GET',headers:{Authorization:'Basic '+Buffer.from(env.RAZORPAY_KEY_ID+':'+env.RAZORPAY_KEY_SECRET).toString('base64'),'Content-Type':'application/json'},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(12000)})
 check(r.ok,'Payment provider could not complete request. Check merchant dashboard.')
 return r.json()
}
const pending=new Set()
const lastCheck=new Map()
async function refreshLink(r){
 if(!gateway||r.paid||!r.link||r.status!=='Confirmed'||pending.has(r.id))return view(r)
 if(Date.now()-(lastCheck.get(r.id)||0)<15000)return view(r)
 lastCheck.set(r.id,Date.now())
 try{return await payment(r)}catch{return view(await find(r.id))}
}
if(gateway&&!remote){
 let busy=false
 setInterval(async()=>{
  if(busy||!ready)return
  busy=true
  try{
   for(const r of await sql("SELECT * FROM orders WHERE link IS NOT NULL AND paid=0 AND status='Confirmed'").all())await refreshLink(await find(r.id))
  }finally{busy=false}
 },60000).unref()
}
async function payment(r){
 if(remote)return transaction(async()=>processPayment(await find(r.id)))
 return processPayment(r)
}
async function processPayment(r){
 check((view(r).method==='online'||r.link)&&!JSON.parse(r.body).test&&gateway&&r.status==='Confirmed'&&!r.paid&&!pending.has(r.id))
 pending.add(r.id)
 try{
 const link=r.link?await razor('/'+JSON.parse(r.link).id):await razor('',{amount:r.total*100,currency:'INR',reference_id:r.id,description:'Mahesh Jewellers '+r.id.slice(0,8)})
 check(link.reference_id===r.id&&link.currency==='INR'&&link.amount===r.total*100&&/^https:\/\//.test(link.short_url))
 const paid=link.status==='paid'&&link.amount_paid===link.amount
 await sql('UPDATE orders SET link=?,paid=? WHERE id=?').run(['expired','cancelled'].includes(link.status)?null:JSON.stringify({id:link.id,short_url:link.short_url}),paid?1:0,r.id)
 return view(await find(r.id))
 }finally{pending.delete(r.id)}
}
async function api(req,res){
 const send=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 try{
 ready??=initialize(schema,names,prices).catch(e=>{ready=null;throw e})
 await ready
 const url=req.url.split('?')[0]
 if(req.method==='GET'&&url==='/api/catalog')return send(await catalog())
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return send({},415)
 if(url.startsWith('/api/admin/')){
  const now=Date.now(),expires=now+15*60*1000
  const digest=token=>crypto.createHmac('sha256',key).update(token).digest('hex')
  if(url==='/api/admin/login'){
   if(req.headers.authorization!=='Bearer '+key)return send({error:'Invalid admin key'},401)
   const token=crypto.randomBytes(32).toString('hex')
   const claim=await sql('INSERT INTO admin_session(id,token,expires) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET token=excluded.token,expires=excluded.expires WHERE admin_session.expires<=?').run(digest(token),expires,now)
   if(!claim.changes)return send({error:'An admin is already signed in. Sign out there or wait 15 minutes after the last action.'},409)
   return send({token})
  }
  const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1]
  if(!token)return send({error:'Sign in required'},401)
  const logout=url==='/api/admin/logout'
  const updated=await sql('UPDATE admin_session SET expires=? WHERE id=1 AND token=? AND expires>?').run(logout?0:expires,digest(token),now)
  if(!updated.changes)return send({error:'Session expired. Sign in again.'},401)
  if(logout)return send({ok:true})
 }
 let raw=''
 req.setEncoding('utf8')
 for await(const chunk of req){raw+=chunk;if(raw.length>10000)return send({},413)}
 const b=JSON.parse(raw)
 check(b&&typeof b==='object')
 if(url==='/enquire'){
 customer(b);check(valid(b.message,3000))
 await sql('INSERT INTO messages(date,name,phone,message) VALUES(?,?,?,?)').run(new Date().toISOString(),b.name,b.phone,b.message)
 return send({saved:true})
 }
 if(url==='/api/order')return send(await transaction(async()=>create(b)))
 if(url==='/api/track'){
 const r=await find(b.id);check(JSON.parse(r.body).phone===b.phone,'Order details do not match')
 return send(await refreshLink(r))
 }
 if(url==='/api/admin/list')return send({...await catalog(),orders:(await sql('SELECT * FROM orders ORDER BY created DESC').all()).map(r=>({...view(r),...JSON.parse(r.body),created:r.created,next:transitions[r.status]})),messages:await sql('SELECT * FROM messages ORDER BY id DESC').all()})
 if(url==='/api/admin/received')return send(await transaction(async()=>{
 const r=await find(b.id)
 check(!r.link&&!r.paid&&!pending.has(r.id)&&view(r).method==='offline'&&['Confirmed','Dispatched','Delivered'].includes(r.status),'This order cannot accept an offline receipt')
 const body={...JSON.parse(r.body),receivedAt:new Date().toISOString()}
 await sql('UPDATE orders SET paid=1,body=? WHERE id=?').run(JSON.stringify(body),r.id)
 return view(await find(r.id))
 }))
 if(url==='/api/admin/payment')return send(await payment(await find(b.id)))
 if(url==='/api/admin/status')return send(await transaction(async()=>{
 const r=await find(b.id)
 check(transitions[r.status].includes(b.status)&&!pending.has(r.id))
 if(b.status==='Delivered')check(r.paid,'Record receipt before completing delivery')
 if(b.status==='Cancelled'){
 check(!r.link&&!r.paid,'Cancel unpaid link on Razorpay and refresh first.')
 for(const i of JSON.parse(r.body).items)await sql('UPDATE products SET stock=stock+? WHERE id=?').run(i.q,i.id)
 }
 if(b.status==='Dispatched')check((view(r).method==='offline'&&!r.link)||r.paid,'Verify payment before dispatch')
 await sql('UPDATE orders SET status=? WHERE id=?').run(b.status,b.id)
 return view(await find(b.id))
 }))
 if(url==='/api/admin/product'){
 check(Number.isInteger(b.price)&&b.price>0&&b.price<=10000000&&Number.isInteger(b.stock)&&b.stock>=0&&b.stock<=100000)
 check((await sql('UPDATE products SET price=?,stock=? WHERE id=?').run(b.price,b.stock,b.id)).changes)
 return send({saved:true})
 }
 if(url==='/api/admin/shop'){
 const shop={}
 for(const k of ['phone','hours','address','instagram','facebook','maps']){
 const v=b[k]||''
 check(typeof v==='string'&&v.length<=500&&!/[<>"\x00-\x1f]/.test(v))
 if(v&&k==='phone')check(/^\d{10,15}$/.test(v),'Enter country code and number, digits only')
 if(v&&['maps','instagram','facebook'].includes(k))check(/^https:\/\/[^\s'"]+$/.test(v),'Use HTTPS links')
 shop[k]=v
 }
 check(Number.isInteger(b.shipping)&&b.shipping>=0&&b.shipping<=100000)
 shop.shipping=b.shipping;shop.live=b.live===true
 check(!shop.live||(shop.phone&&shop.address&&shop.hours),'Complete shop details first')
 await sql('INSERT INTO settings VALUES(1,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body').run(JSON.stringify(shop))
 return send({saved:true})
 }
 send({},404)
 }catch(e){if(!e.status&&env.VERCEL)console.error('Store failure',e.name,e.code,e.routine,e.cause?.code,e.stack?.split('\n').filter(line=>line.startsWith('    at ')).slice(0,3));send({error:e.status?e.message:'Request failed'},e.status||(e instanceof SyntaxError?400:500))}
}
module.exports=api

