const fs=require('node:fs')
const path=require('node:path')
const out=path.join(__dirname,'dist')
fs.mkdirSync(out,{recursive:true})
const assets=['index.html','style.css','checkout.js','app.js',...Array.from({length:5},(_,i)=>'look'+i+'.jpg'),...Array.from({length:7},(_,i)=>'royal'+i+'.jpg')]
for(const file of assets){
 const dest=path.join(out,file)
 const source=path.join(__dirname,'public',file)
 if(file==='index.html'){
  const html=fs.readFileSync(source,'utf8').replace('<head>','<head><meta name="robots" content="noindex,nofollow"><meta name="store-preview" content="catalogue">').replace(/<a href="#track">Track Order<\/a>/,'<a href="#collections">Collections</a>')
  fs.writeFileSync(dest,html)
 }else fs.copyFileSync(source,dest)
}
console.log('Catalogue preview built')
