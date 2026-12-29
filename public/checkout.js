const cataloguePreview=Boolean(document.querySelector('meta[name="store-preview"]'))
let inventory=[]
function previewNotice(){
 main.innerHTML='<section><h2>Catalogue Preview</h2><p>Ordering and tracking will open when the shop launches.</p><a class="btn" href="#collections">Continue browsing</a></section>'
}
const defaultShop={phone:'919024962067',address:'',hours:'',maps:'',instagram:'',facebook:'',shipping:0,live:false}
function safe(v){return String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
async function send(route,data){
 const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const d=await r.json()
 if(!r.ok)throw Error(d.error||'Please try again')
 return d
}
async function loadShop(){
 if(cataloguePreview){
  inventory=prices.map((price,id)=>({id,price,stock:10}))
  Object.assign(shop,defaultShop,{phone:''})
  $('footer p').textContent='Catalogue preview · Illustrative designs and sample prices'
  return
 }
 const r=await fetch('/api/catalog')
 if(!r.ok)throw Error('Catalogue unavailable')
 const d=await r.json()
 inventory=d.products
 shop.gateway=d.gateway
 Object.assign(shop,defaultShop,d.shop)
 inventory.forEach(p=>prices[p.id]=p.price)
 $('footer p').textContent=shop.live?'Illustrated designs · Orders subject to confirmation':'Preview store · Sample prices and stock · Test orders only'
}
function orderForm(){
 if(!lines().length){main.innerHTML='<section><h2>Your bag is empty</h2><a class="btn" href="#collections">Shop jewellery</a></section>';return}
 const amount=lines().reduce((n,l)=>n+l.sum,shop.shipping)
 const items=lines().map(({k,q})=>({k,q}))
 const token=crypto.randomUUID()
 main.innerHTML=`<section class="split"><article><h2>Review order</h2>${lines().map(l=>'<p>'+l.q+' × '+l.title+'　'+price(l.sum)+'</p>').join('')}<p>Delivery　${price(shop.shipping)}</p><h3>Total　${price(amount)}</h3><p>${shop.live?'We confirm stock before dispatch. For online orders, use Track Order after confirmation to open the payment link.':'Preview only. No payment or delivery will be requested.'}</p><button id="editBag">Edit bag →</button></article>
 <form><h3>Delivery details</h3><label>Full name<input name="name" autocomplete="name" required maxlength="100"></label>
 <label>Phone number<input type="tel" name="phone" pattern="[+]?[0-9]{10,15}" required autocomplete="tel"></label>
 <label>Street, city and state<textarea name="address" autocomplete="street-address" rows="3" maxlength="500" required></textarea></label>
 <label>PIN code<input name="pin" inputmode="numeric" pattern="[1-9][0-9]{5}" required autocomplete="postal-code"></label>
 <label>Payment<select name="method"><option value="offline">Pay on delivery</option>${shop.live&&shop.gateway?'<option value="online">Razorpay after confirmation</option>':''}</select></label>
 <button class="btn">${shop.live?'Place order request':'Place test order'}</button><p role="status"></p></form></section>`
 $('#editBag').onclick=bag
 $('form').onsubmit=async e=>{
 e.preventDefault()
 const f=e.target,btn=f.querySelector('button')
 btn.disabled=true
 const data={...Object.fromEntries(new FormData(f)),id:token,items,total:amount,live:!!shop.live}
 try{
 const r=await send('order',data)
 localStorage.lastOrder=r.id
 cart={};save()
 inventory.forEach(p=>p.stock-=items.filter(l=>Number(l.k.split('-')[0])===p.id).reduce((n,l)=>n+l.q,0))
 if(!f.isConnected)return
 const message='Mahesh Jewellers · Order '+r.id+' · '+price(amount)
 main.innerHTML=`<section><h2>${shop.live?'Order request received':'Test order saved'}</h2><p>Keep this order ID for tracking</p><strong>${r.id}</strong><p>Requested · ${price(amount)} · No payment taken</p><a class="btn" href="#track">Track order</a> <a class="btn" href="https://wa.me/${shop.phone}?text=${encodeURIComponent(message)}">Share on WhatsApp</a></section>`
 window.scrollTo(0,0)
 }catch(err){btn.disabled=false;f.querySelector('p').textContent=err.message}
 }
}
function tracking(){
 main.innerHTML=`<section class="split"><h2>Track your order</h2><form><label>Order ID<input name="id" value="${safe(localStorage.lastOrder)}" required></label><label>Phone number<input type="tel" name="phone" required></label><button class="btn">Check status</button><p role="status"></p></form></section>`
 $('form').onsubmit=async e=>{
 e.preventDefault()
 const result=e.target.querySelector('p')
 try{
 const o=await send('track',Object.fromEntries(new FormData(e.target)))
 result.innerHTML=(o.status==='Cancelled'?'':o.method==='online'?'Razorpay · ':'Pay on delivery · ')+o.status+' · '+price(o.total)+(o.paid?' · Paid':o.url?' <a class="btn" href="'+safe(o.url)+'">Pay online</a>':'')
 }catch(err){result.textContent=err.message}
 }
}

