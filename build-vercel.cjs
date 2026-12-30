const fs=require('node:fs')
if(!(process.env.POSTGRES_URL||process.env.DATABASE_URL)||!process.env.ADMIN_KEY||process.env.ADMIN_KEY.length<24){
 throw Error('Configure DATABASE_URL and ADMIN_KEY before deploying the shop')
}
fs.mkdirSync('dist/web',{recursive:true})
for(const name of fs.readdirSync('public')){
 if(['robots.txt','sitemap.xml'].includes(name)||/\.(html|js|css|jpg)$/.test(name))fs.copyFileSync('public/'+name,'dist/web/'+name)
}
