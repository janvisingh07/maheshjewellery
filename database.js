const {AsyncLocalStorage}=require('node:async_hooks')
const path=require('node:path')
const connectionString=process.env.DATABASE_URL
const context=new AsyncLocalStorage()
const pool=connectionString?new (require('pg').Pool)({connectionString,max:3,connectionTimeoutMillis:8000,idleTimeoutMillis:10000,allowExitOnIdle:true}):null
const db=pool?null:new (require('node:sqlite').DatabaseSync)(path.join(process.env.DATA_DIR||path.join(__dirname,'data'),'shop.sqlite'))

function sql(text){
 if(db)return db.prepare(text)
 let index=0
 text=text.replace(/\?/g,()=>'$'+(++index))
 if(context.getStore()&&/^SELECT .* FROM (orders|products) WHERE id=/.test(text))text+=' FOR UPDATE'
 const execute=args=>(context.getStore()||pool).query(text,args)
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
   await client.query(schema.replace('messages(id INTEGER','messages(id SERIAL').replace('total INTEGER','total DOUBLE PRECISION'))
  }
  const seed=sql('INSERT INTO products VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING')
  for(const [id,name] of names.entries())await seed.run(id,name,prices[id],10)
 })
}
module.exports={sql,transaction,initialize}
