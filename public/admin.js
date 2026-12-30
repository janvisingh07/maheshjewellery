let key=''
const $=s=>document.querySelector(s)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const notice=$('#notice'),desk=$('#desk')

const preview=location.hash==='#preview'
const sample={
 products:[{id:1,name:'Pearl Necklace',price:2499,stock:10},{id:2,name:'Gold Plated Earrings',price:799,stock:6}],
 orders:[{test:true,name:'Demo Customer',total:2499,status:'Confirmed',method:'offline',id:'DEMO-01',created:Date.now(),phone:'98XXXXXX00',address:'Sample address',pin:'110001',items:[{name:'Pearl Necklace',q:1,finish:'Gold',price:2499}],shipping:0,next:['Dispatched','Cancelled']}],
 messages:[{name:'Demo Customer',phone:'98XXXXXX00',date:Date.now(),message:'Is this necklace available in silver?'}],
 shop:{hours:'10 AM ? 7 PM'},gateway:false
}
function previewRequest(route,data){
 const order=sample.orders[0]
 if(route==='list')return sample
 if(route==='shop')sample.shop=data
 if(route==='product')Object.assign(sample.products.find(p=>p.id===data.id),{stock:data.stock,price:data.price})
 if(route==='received'){
  order.paid=true
  order.receivedAt=Date.now()
  order.next=order.status==='Dispatched'?['Delivered']:['Dispatched']
 }
 if(route==='status'){
  order.status=data.status
  order.next=data.status==='Dispatched'&&order.paid?['Delivered']:[]
  if(data.status==='Cancelled')sample.products[0].stock++
 }
}
async function request(route,data={}){
 if(preview)return previewRequest(route,data)
 const response=await fetch('/api/admin/'+route,{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(data)})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'Could not save')
 return result
}
function input(name,value,type='text'){
 return '<label>'+name+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(type==='number'?'min="0" required':'')+'></label>'
}
async function refresh(){
 const {products,orders,messages,shop,gateway}=await request('list')
 $('#login').hidden=true;desk.hidden=false
 desk.innerHTML=`<button class="btn" id="refresh">Refresh</button>
 <h3>Orders (${orders.length})</h3>
 ${orders.map(o=>`<article><strong>${(o.test?"TEST · ":"")+esc(o.name)} · ₹${o.total} · ${o.status} · ${o.paid?'Paid':o.method==='online'?'Online payment pending':'Pay on delivery'}</strong>
 <p>${o.id} · ${new Date(o.created).toLocaleString()}<br>${esc(o.phone)} · ${esc(o.address)} · ${o.pin}</p>
 ${o.items.map(i=>i.q+' × '+esc(i.name)+' · '+i.finish+' · ₹'+i.price).join('<br>')}<p>Delivery ₹${o.shipping}</p>
 ${o.next.map(s=>'<button class="btn" data-id="'+o.id+'" data-status="'+s+'">'+s+'</button>').join(' ')}
 ${(o.method==='online'||o.url)&&gateway&&!o.test&&o.status==='Confirmed'&&!o.paid?'<button data-id="'+o.id+'" class="btn">'+(o.url?'Verify payment':'Create payment link')+'</button>':''}
 ${!o.url&&!o.paid&&o.method==='offline'&&['Confirmed','Dispatched','Delivered'].includes(o.status)?'<button class="btn" data-receipt="'+o.id+'">Record payment received</button>':''}
 ${o.receivedAt?'<p>Receipt recorded '+new Date(o.receivedAt).toLocaleString()+'</p>':''}
 ${o.url?'<p><a href="'+esc(o.url)+'">Payment link</a></p>':''}</article>`).join('')||'<p>No orders yet</p>'}
 <h3>Enquiries (${messages.length})</h3>${messages.map(m=>'<article>'+esc(m.name)+' · '+esc(m.phone)+' · '+new Date(m.date).toLocaleString()+'<p>'+esc(m.message)+'</p></article>').join('')}
 <h3>Shop details</h3><p>WhatsApp with country code · Shipping in rupees · ${gateway?'Razorpay configured':'Offline payment only'}</p>
 <form data-route="shop">${['phone','address','hours','maps','instagram','facebook'].map(k=>input(k,shop[k])).join('')}${input('shipping',shop.shipping||0,'number')}
 <label><input type="checkbox" name="live" ${shop.live?'checked':''}> I verified all prices, availability, delivery and shop details. Accept live orders.</label><button class="btn">Save shop</button></form>
 <h3>Inventory</h3>${products.map(p=>`<form data-route="product"><strong>${esc(p.name)}</strong><input type="hidden" name="id" value="${p.id}">${input('price',p.price,'number')}${input('stock',p.stock,'number')}<button class="btn">Save item</button></form>`).join('')}`
}
async function act(fn){
 notice.textContent='Working…'
 try{await fn();await refresh();notice.textContent='Up to date'}catch(e){notice.textContent=e.message;notice.scrollIntoView({block:'center'})}
}
$('#login').onsubmit=e=>{e.preventDefault();key=$('#login input').value.trim();e.target.reset();act(()=>{})}
$('#logout').onclick=()=>{if(preview)location.hash='';else location.reload()}
desk.onclick=e=>{
 const {id,status,receipt}=e.target.dataset
 if(receipt&&confirm('Confirm you have received the full amount for this order?'))act(()=>request('received',{id:receipt}))
 if(e.target.id==='refresh')act(()=>{})
 if(id&&confirm(status?'Set order to '+status+'?':'Contact Razorpay for this order?'))act(()=>request(status?'status':'payment',{id,status}))
}
desk.onsubmit=e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(e.target))
 for(const k of ['stock','price','shipping','id'])if(k in data)data[k]=Number(data[k])
 data.live=data.live==='on'
 act(()=>request(e.target.dataset.route,data))
}


if(preview){
 $('#preview').hidden=true
 $('#demoNote').hidden=false
 $('#logout').textContent='Admin sign in'
 act(()=>{})
}

window.addEventListener('hashchange',()=>location.reload())
