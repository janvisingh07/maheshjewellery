const {AsyncLocalStorage}=require('node:async_hooks')
const path=require('node:path')
const connectionString=(process.env.POSTGRES_URL||process.env.DATABASE_URL)
function connectionOptions(url){
 const parsed=new URL(url)
 if(!parsed.hostname.endsWith('.supabase.com')&&!parsed.hostname.endsWith('.supabase.co'))return {connectionString:url}
 parsed.searchParams.delete('sslmode')
 const ca=require('node:fs').readFileSync(path.join(__dirname,'supabase-ca.crt'),'utf8')
 return {connectionString:parsed.href,ssl:{rejectUnauthorized:true,ca:[...require('node:tls').rootCertificates,ca]}}
}
const context=new AsyncLocalStorage()
const pool=connectionString?new (require('pg').Pool)({...connectionOptions(connectionString),max:3,connectionTimeoutMillis:8000,idleTimeoutMillis:10000,allowExitOnIdle:true}):null
const db=pool?null:new (require('node:sqlite').DatabaseSync)(path.join(process.env.DATA_DIR||path.join(__dirname,'data'),'shop.sqlite'))

// Keep customer data outside the public Supabase Data API schema.
function privateTables(statement){
 return statement.replace(/\b(FROM|UPDATE|INTO|CREATE TABLE IF NOT EXISTS) (products|orders|messages|settings|admin_session)\b/g,'$1 mahesh_store.$2')
}
function sql(text){
 if(db)return db.prepare(text)
 let index=0
 text=text.replace(/\?/g,()=>'$'+(++index))
 if(context.getStore()&&/^SELECT .* FROM (orders|products) WHERE id=/.test(text))text+=' FOR UPDATE'
 const execute=args=>(context.getStore()||pool).query(privateTables(text),args)
 return {
  get:async(...args)=>(await execute(args)).rows[0],
  all:async(...args)=>(await execute(args)).rows,
  run:async(...args)=>({changes:(await execute(args)).rowCount})
 }
}
let queue=Promise.resolve()
async function transaction(fn){
 if(db){
  const result=queue.then(async()=>{
   db.exec('BEGIN IMMEDIATE')
   try{const value=await fn();db.exec('COMMIT');return value}
   catch(error){db.exec('ROLLBACK');throw error}
  })
  queue=result.catch(()=>{})
  return result
 }
 const client=await pool.connect()
 try{
  await client.query('BEGIN')
  const value=await context.run(client,fn)
  await client.query('COMMIT')
  return value
 }catch(error){await client.query('ROLLBACK');throw error}
 finally{client.release()}
}

async function initialize(schema,names,prices){
 if(db)db.exec('PRAGMA journal_mode=WAL;'+schema)
 await transaction(async()=>{
  if(pool){
   const client=context.getStore()
   await client.query('SELECT pg_advisory_xact_lock(293408)')
   await client.query('CREATE SCHEMA IF NOT EXISTS mahesh_store')
   await client.query('REVOKE ALL ON SCHEMA mahesh_store FROM PUBLIC')
   await client.query(privateTables(schema).replace('messages(id INTEGER','messages(id SERIAL').replace('total INTEGER','total DOUBLE PRECISION'))
  }
  const seed=sql('INSERT INTO products VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING')
  for(const [id,name] of names.entries())await seed.run(id,name,prices[id],10)
 })
}
module.exports={sql,transaction,initialize}
