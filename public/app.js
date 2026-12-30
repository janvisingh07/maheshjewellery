const $=s=>document.querySelector(s)
const main=$('main'), modal=$('dialog')
const pages={home:'Home',collections:'Collections',heritage:'Royal Heritage',guide:'Jewellery Guide',bridal:'Bridal Styling',about:'About Us',contact:'Contact Us'}
const names=['Kesar Borla & Rakhdi','Rajwada Aad','Mewar Rani Haar','Panna Rajputi Kanthi','Gulab Nath','Mayur Bajuband','Padma Hathphool','Sheesh Kamarband','Chand Bor & Tikka','Aabha Jhumka Earrings','Suhag Chooda & Bangles','Suraj Timaniya']
const details=['A rounded forehead jewel edged with tiny pearl drops','A wide, rectangular choker with cascading kundan-style flowers and green drops','Long strands of pearl-like beads with three floral medallions and matching earrings','A close-fitting necklace with a crimson crescent pendant and matching earrings','A slender hoop with a ruby-coloured flower and side chain','A sculpted upper-arm band with a red floral centre','A floral ring linked to a bracelet by three beaded strands','A waist ornament draped in loops of delicate beads','A forehead pendant with a round floral centre','Bell-shaped earrings with a moving pearl fringe','Crimson bangles framed by stone-set kadas','A band of pearl-like beads with three floral motifs and swinging tassels']
const prices=[2450,8990,12900,5750,1850,4250,3950,7650,2250,3200,4990,6450]
const price=n=>'₹'+n.toLocaleString('en-IN')
const ids=names.map((_,i)=>i)
const pic=i=>`<div class="frame"><div class="piece" role="img" aria-label="${names[i]}" style="background-image:url(/royal${3+Math.floor(i/3)}.jpg);background-position:${[0.3,50,99.7][i%3]}% var(--angle,0.6%)"></div></div>`
const grid=list=>!inventory.length?`<p data-items="${list.join(',')}">Loading collection…</p>`:'<div class="grid">'+list.map(i=>`<a href="#product/${i}">${pic(i)}<h3>${names[i]}</h3>${price(prices[i])}<small>View Details　→</small></a>`).join('')+'</div>'
const motif='<div class="motif">✧ ❖ ✧</div>'
const section=(title,list)=>`<section>${motif}<h2>${title}</h2>${grid(list)}</section>`
let timer,cart=JSON.parse(localStorage.bag||'{}')
function save(){
 localStorage.bag=JSON.stringify(cart)
 $('sup').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
}
save()
function home(){
 main.innerHTML=`<div class="hero">
 ${['Navy blue','Sage green','Mustard','Red','Blush pink'].map((color,i)=>`<img class="art palace ${i?'':'active'}" src="/look${i}.jpg" fetchpriority="${i?'auto':'high'}" style="--focus:${[85,79,81,81,78][i]}%" alt="AI model in ${color} Rajputi poshak and traditional jewellery at a palace">`).join('')}
 <div class="shade"></div>
 ${Array.from({length:27},(_,i)=>`<i style="left:${Math.random()*98}%;top:${Math.random()*100}%;animation-delay:-${i*.37}s"></i>`).join('')}
 <div class="copy">${motif}<small>THE ROYAL HERITAGE OF RAJPUTANA</small>
 <h1>Mahesh<br>Jewellers</h1>
 <p>WHERE ROYAL HERITAGE MEETS TIMELESS ELEGANCE</p>
 <a class="btn" href="#collections">Explore Collection　 ⟶</a></div>
 <div class="controls"><button aria-label="Previous">‹</button>${ids.slice(0,5).map(i=>`<button aria-label="Rajputi look ${i+1}" class="dot ${i?'':'on'}"></button>`).join('')}<button aria-label="Next">›</button><button aria-label="Pause slideshow">Ⅱ</button></div></div> <section class="intro"><small>Rajasthan · Adornment &amp; Tradition</small><h2>Rajputi Jewellery</h2>
 <p>In a traditional Rajputi poshak, the round Borla rests just beneath the edge of the odhni. A wide Aad frames the neck, while the longer strands of a Rani Haar fall over the embroidered kurti. Look closely and you’ll see the same little flower repeated in a pendant, a pair of jhumkas and the ring of a Hathphool.</p>
  <p>At a wedding, a bride might pair her grandmother’s Nath with a new set of bangles. A red enamel petal can echo the border of her odhni, while tiny pearl drops move beneath the Aad as she walks. Each family brings its own colours, heirlooms and customs to the ensemble.</p>
 <p>One way to recognise a Rajputi ensemble is to follow its shapes. The rounded Borla draws the eye to the forehead, the broad Aad sits across the neckline, and the long curves of the Rani Haar lead down to a pendant. A floral motif may appear again on the Bajuband at the upper arm and the Hathphool across the hand.</p><p><a href="#guide">Jewellery Guide →</a>　 · 　<a href="#bridal">Bridal Styling →</a></p><a href="#heritage">Explore Rajputi traditions　→</a></section> ${section('Featured Collections',[1,0,2,9])}<a class="btn" href="#collections">Shop Now　→</a>
 ${section('Best Sellers',[4,6,10,5])}<section class="story"><h2>Our Royal Heritage</h2><p>From the curve of a borla to the layered strands of a Rani Haar, discover the jewellery of Rajputana.</p><a href="#heritage">Read the story　→</a></section>`
 let index=0
 const controls=[...document.querySelectorAll('.controls button')]
 function show(n){
 index=(n+5)%5
 document.querySelectorAll('.art').forEach((el,j)=>{el.classList.toggle('active',index===j);controls[j+1].classList.toggle('on',index===j)})
 }
 function play(run){
 clearInterval(timer)
 timer=run?setInterval(()=>show(index+1),3000):null
 controls[7].textContent=run?'Ⅱ':'▶'
 controls[7].ariaLabel=run?'Pause slideshow':'Play slideshow'
 }
 controls.forEach((b,j)=>b.onclick=()=>{if(j!==7)show(j===0?index-1:j===6?index+1:j-1);play(j===7&&!timer)})
 play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function product(i){
 main.innerHTML=`<section class="split"><div>${pic(i)}<button id="angle" aria-pressed="false">Side view</button><button id="zoom">＋ Zoom detail</button></div><article><a href="#collections">← Collections</a><h2>${names[i]}</h2><h3>${price(prices[i])} · ${shop.live?"Price":"Sample price"} · ${inventory[i].stock?"In stock":"Sold out"}</h3><p>${details[i]}.</p><p>Proposed materials · Gold-tone alloy, imitation stones and beads. Confirm finish and sizing with the shop.</p>
 <label>Preferred finish<select><option>Antique Gold</option><option>Bright Gold</option></select></label>
 <button class="btn" id="add">Add to Cart</button> <button class="btn outline" id="buy">Buy Now</button><p>Orders subject to confirmation</p></article></section>${section('You May Also Like',ids.filter(j=>j!==i).slice(0,4))}`
 $('#angle').onclick=e=>{
 const side=$('.piece').classList.toggle('side')
 e.target.setAttribute('aria-pressed',String(side))
 e.target.textContent=side?'Front view':'Side view'
 }
 $('#zoom').onclick=e=>e.target.textContent=$('.piece').classList.toggle('large')?'− Full view':'＋ Zoom detail'
 if(!inventory[i].stock){document.querySelectorAll("#add,#buy").forEach(b=>b.disabled=true)}
 function add(){const k=i+'-'+$('select').selectedIndex;cart[k]=(cart[k]||0)+1;save()}
 $('#add').onclick=()=>{add();bag()}
 $('#buy').onclick=()=>{add();location.hash='checkout'}
}
function lines(){
 return Object.entries(cart).map(([k,q])=>{
 const [i,v]=k.split('-')
 return {k,i,q,title:names[i]+' · '+(+v?'Bright':'Antique')+' Gold',sum:prices[i]*q}
 })
}
const total=()=>price(lines().reduce((n,l)=>n+l.sum,0))
function bag(){
 modal.innerHTML='<button class="close" aria-label="Close">×</button><h2>Shopping Bag</h2>'+lines().map(l=>`<div class="line">${pic(l.i)}<div>${l.title}<p><button data-key="${l.k}" data-step="-1">−</button> ${l.q} <button data-key="${l.k}" data-step="1">+</button>　${price(l.sum)}</p></div></div>`).join('')+(lines().length?`<h3>Estimated total　${total()}</h3><a class="btn" href="#checkout">Checkout</a>`:'<p>Your bag is empty.</p><a class="btn" href="#collections">Browse Collection</a>')
 if(cataloguePreview&&lines().length){
 const link=modal.querySelector('a[href="#checkout"]')
 if(link){link.href='#collections';link.textContent='Continue browsing'}
}
modal.onclick=e=>{
 const {key,step}=e.target.dataset
 if(key){if(!(cart[key]+=Number(step)))delete cart[key];save();if(location.hash==='#checkout')orderForm();bag()}
 if(e.target.closest('a,.close'))modal.close()
 }
 modal.showModal()
}
$('#bag').onclick=bag
const shop={phone:'',address:'',hours:'',maps:'',instagram:'',facebook:''}
function contact(order){
 const summary=order?lines().map(l=>l.q+' × '+l.title).join('\n')+'\nEstimated total '+total():''
 main.innerHTML=`<section class="split"><article><h2>${order?'Order Enquiry':'Contact Us'}</h2><p style="white-space:pre-line">${summary}</p><h3>Mahesh Jewellers</h3>${Object.entries(shop).filter(([k])=>['phone','address','hours','maps','instagram','facebook'].includes(k)).map(([k,v])=>'<p>'+k.toUpperCase()+' · '+(!v?'Coming soon':v.startsWith('https://')?'<a href="'+safe(v)+'">Open ↗</a>':safe(v))+'</p>').join('')}<a class="btn" href="https://wa.me/${shop.phone}?text=${encodeURIComponent('Mahesh Jewellers enquiry '+summary)}">WhatsApp ${shop.phone?'Enquiry':'· Share enquiry'}</a></article>
 <form><h3>Send an enquiry</h3><input required aria-label="Full name" name="name" placeholder="Full name" maxlength="100"><input required aria-label="Phone" name="phone" type="tel" pattern="[+]?[0-9]{10,15}" placeholder="Phone number (10–15 digits)"><textarea aria-label="Enquiry" name="message" rows="6" maxlength="3000" required placeholder="How can we help?">${summary}</textarea><button class="btn">Submit Enquiry</button><p role="status"></p></form></section>`
 $('form').onsubmit=async e=>{
 e.preventDefault()
 const f=e.target
 f.querySelector('button').disabled=true
 try{
 const res=await fetch('/enquire',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))})
 if(!res.ok)throw Error()
 f.innerHTML='<h3>Enquiry saved</h3><p>Thank you. Availability and final pricing are pending confirmation.</p>'
 if(order){cart={};save()}
 }catch{f.querySelector('button').disabled=false;f.querySelector('p').textContent='Unable to save. Please check your details and retry.'}
 }
}
function story(about){
 const chapters=about?[
 ['Mahesh Jewellers','Our collection is devoted to Rajputi jewellery. We start with the poshak and choose ornaments that complement its colour, neckline and embroidery.'],
 ['Our design philosophy','A single red stone in a borla can echo a bridal chooda. Repeating a pearl border across the Aad and jhumkas brings the whole ensemble together.'],
 ['Our approach to quality','A beautiful piece should also feel comfortable. We encourage you to check the clasp, the smoothness of the edges and the way a pendant sits against your poshak. Ask us about finish and fit before ordering.'],['Choosing your piece','Comfort matters as much as ornament. Ask about the weight, fastening, material and fit of your chosen design before confirming your order.']
 ]:[
 ['The landscapes of Rajputana','Rajputana was a historical name for a region of princely states covering much of present-day Rajasthan. The courts of Mewar and Marwar each fostered distinctive traditions of dress and decorative art.'],
 ['The Rajputi poshak','A flared ghagra, a fitted kanchli, a kurti and a flowing odhni form a traditional ensemble. A translucent veil lets the jewels at the hairline catch the light.'],
 ['Borla and Rakhdi','The rounded borla rests at the centre of the forehead. In many families the rakhdi carries associations with marriage. Names and customs vary across communities.'],
 ['Layers at the neckline','The broad Aad sits high at the neck. A close-fitting Timaniya can be paired with a longer Rani Haar, whose pendant falls against the embroidered kurti.'],
 ['Colour and craftsmanship','In kundan work, artisans use refined gold foil to secure stones. Meenakari brings colour through enamel, sometimes hiding intricate floral patterns on the reverse of a jewel.'],
 ['A wedding ensemble','A bride may pair a chained nath with a chooda and delicate hathphool. At Mahesh Jewellers, these combinations inspire our collection and the way we pair individual designs.']]
 main.innerHTML=`<section class="split"><div class="portrait" role="img" aria-label="Rajputi jewellery at the palace" style="background-position:${about?0:100}% center"></div><article>${motif}<h2>${about?'About Us':'Our Royal Heritage'}</h2>${chapters.map(([t,p])=>'<h3>'+t+'</h3><p>'+p+'</p>').join('')}<a class="btn" href="#collections">Explore Collection</a></article></section>${about?"":heritageGuides()}`
}
const guides={
 bridal:['The Bridal Ensemble','Build a wedding set around one piece you love.',[
 [1,'Begin with the Aad','Try the broad Aad against the neckline of your kurti. A row of little drops should have room to move when you turn your head. Leave a little plain fabric beneath the fringe so its pattern stays visible.'],
 [2,'Layer the Rani Haar','Let the long pendant sit below the Aad. With a richly embroidered ghagra, simple strands of beads can carry the colour of the odhni down the front of the poshak.'],
 [6,'Dress the hands','Try the Hathphool with your chooda. Open and close your hand to check that the chains between the ring and bracelet move comfortably.']]],
 styling:['Styling the Poshak','Three ways to pair colour, embroidery and jewellery.',[
 [0,'Maroon and gold','With a maroon odhni, repeat a small red accent in the Borla. Place it along the centre parting and set the veil just behind it so the embroidered edge frames the ornament.'],
 [11,'Emerald and ivory','Against deep green, a pearl-style Timaniya creates a pale band of light at the neckline. Pick up the green again in a pair of drop earrings.'],
 [3,'Mustard and crimson','A crimson crescent pendant stands out against a mustard kurti. A few red bangles echo the pendant and leave the gold embroidery at the cuffs visible.']]],
 guide:['A Guide to Rajputi Jewels','Recognise the ornaments by their shapes and where they are worn.',[
 [0,'Borla and Rakhdi','Look for a rounded ornament at the centre of the forehead, just below the hairline. The dome of a Borla catches light from the sides as well as the front. Names and shapes vary between families.'],
 [4,'Nath','A hoop worn at the nose, sometimes joined to the hair by a fine chain. A small cluster of stones or beads sits on the curve of the ring.'],
 [5,'Bajuband','This ornament circles the upper arm. Its centre often carries a floral design, while the narrower sides follow the curve of the arm.'],
 [7,'Kamarband','Worn around the waist, the Kamarband marks the line where the kurti meets the ghagra. Draped chains move with the folds of the skirt.']]],
 craft:['The Art of Adornment','Look closely at the details that give a jewel its character.',[
 [8,'Kundan setting','In traditional kundan work, a craftsperson presses thin layers of highly refined gold around a stone to hold it in place. Notice how a narrow rim around each petal draws the eye towards the flower’s centre.'],
 [9,'Meenakari','For enamel work, the artisan fills prepared recesses in metal with coloured enamel and fires the piece. On some traditional jewels, the reverse conceals a second floral design.'],
 [2,'Beads and balance','Look at the spacing between the strands of a Rani Haar. Small differences in length allow the strands to fall in separate curves around a central pendant. The catalogue illustrates these styles. Ask us to confirm each piece’s materials.']]],
 care:['Jewellery Care','Simple habits for getting ready, travelling and storing your set.',[
 [4,'Before wearing','Apply perfume and hair products first and allow them to dry. Fasten the nath chain after arranging the odhni so it does not catch in the embroidery.'],
 [1,'After a celebration','Wipe each piece lightly with a clean, soft, dry cloth. Avoid soaking or scrubbing stone settings. Ask a jeweller about cleaning methods suited to the metal, finish and stones.'],
 [2,'Between occasions','Lay strands flat in a lined box and separate pendants from earrings. For travel, fasten clasps and wrap each piece individually to prevent tangles.']]]
}
function heritageGuides(){
 return '<section class="library"><h2>Explore the traditions</h2>'+[guides.styling,guides.craft,guides.care].map(([title,sub,rows])=>
 '<details><summary>'+title+'</summary><p>'+sub+'</p>'+rows.map(([i,t,p])=>'<article><h3>'+t+'</h3><p>'+p+'</p><a href="#product/'+i+'">View '+names[i]+' →</a></article>').join('')+'</details>').join('')+'</section>'
}
function jewelJournal(key){
 const bridal=key==='bridal'
 const [title,sub,rows]=guides[key]
 const extras=bridal?[
 [11,'Blush pink and pearl drops','With a pale pink poshak, try a Timaniya with ivory strands. The small green drops can pick up the colour of a stone in your Nath. Let the gold edge of the odhni frame the necklace when you look in the mirror.'],
 [9,'Try the veil with your earrings','Put on the jhumkas before pinning the odhni. Turn your head in both directions and see where the fringe falls. A slight change in the drape can keep an embroidered edge from catching on a bell or a bead.'],
 [10,'A final fitting','Wear your bangles and kadas with the finished sleeves. Try holding a potli and bringing your hands together. If the stacks press against the cuff, move a kada to the other wrist or leave a little more room between pieces.']
 ]:[
 [1,'Aad and Timaniya','The broad, often rectangular front of an Aad sits high on the chest. Rows of little pendants hang from its lower edge. In the Timaniya shown in our collection, parallel strands hold three round floral ornaments close to the neck. Compare the outlines and you can see how differently the two styles frame a kurti.'],
 [2,'Rani Haar','Follow the long strands down to the pendant. Their varying lengths form a series of soft arcs that fall below a shorter necklace. Small floral spacers along the strands can echo the petals in an earring or a Borla.'],
 [6,'Hathphool','The name evokes a flower on the hand. A ring and a wrist ornament are joined by fine chains across the back of the hand. In this design, small flowers sit between beads along three strands. Other versions fan out to several fingers.'],
 [9,'Jhumka','A dome suspended below the ear gives a jhumka its bell shape. As the wearer turns, the fringe of little beads moves separately from the dome. A repeated red petal or green drop can connect it visually to the necklace.']
 ]
 main.innerHTML=`<section class="reading"><small>Mahesh Jewellers · Rajputana</small><h2>${title}</h2><p>${sub}</p>
 <img src="/look${bridal?4:2}.jpg" alt="Rajputi poshak with layered necklaces and traditional forehead jewellery">
 ${rows.concat(extras).map(([id,label,copy],i)=>`<article><a href="#product/${id}">${pic(id)}</a><div><small>0${i+1}　✦</small><h3>${label}</h3><p>${copy}</p><a href="#product/${id}">View ${names[id]} →</a></div></article>`).join('')}
 <a class="btn" href="#${bridal?'guide':'bridal'}">${bridal?'Jewellery Guide':'Bridal Styling'} →</a></section>`
}
function render(){
 clearInterval(timer);modal.close()
 const [page,id]=location.hash.slice(1).split('/')
 $('nav').className=''
 $('nav').innerHTML=Object.entries(pages).map(([k,t])=>`<a class="${k===(page||'home')?'current':''}" href="#${k}">${t}</a>`).join('')
 document.title=(!page||page==='home')?'Mahesh Jewellers | Rajputi Jewellery & Bridal Designs':(guides[page]?.[0]||pages[page]||names[id]||'Rajputi Jewellery')+' | Mahesh Jewellers'
 if(page==='product'&&ids.includes(Number(id)))product(+id)
 else if(page==='collections'||page==='search'){
 main.innerHTML='<section>'+motif+'<h2>Rajputi Jewellery</h2><input type="search" placeholder="Search by name or ornament…" aria-label="Search collection"><div id="results">'+grid(ids)+'</div></section>'
 $('input').oninput=e=>{const list=ids.filter(i=>names[i].toLowerCase().includes(e.target.value.trim().toLowerCase()));$('#results').innerHTML=list.length?grid(list):'<p>No matching jewellery found.</p>'}
 if(page==='search')$('input').focus()
 }else if(page==='checkout')orderForm()
 else if(page==='track')tracking()
 else if(page==='contact')contact(false)
 else if(['heritage','about'].includes(page))story(page==='about')
 else if(page==='guide'||page==='bridal')jewelJournal(page)
 else if(Object.hasOwn(guides,page))story(false)
 else home()
 if(cataloguePreview){
  if(['checkout','track'].includes(page))previewNotice()
  if(page==='contact')main.innerHTML='<section><h2>Contact Mahesh Jewellers</h2><p>Shop details and enquiries will open at launch.</p><a class="btn" href="#collections">View the collection</a></section>'
  if($('#buy')){$('#buy').hidden=true;$('#buy').closest('article').lastElementChild.textContent='Catalogue preview · Orders open at launch'}
 }
 observer.disconnect()
 main.querySelectorAll('.reading article,.grid a,.intro,.story').forEach(el=>observer.observe(el))
 window.scrollTo(0,0)
}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
$('nav').onclick=e=>{if(e.target.closest('a')){$('nav').className=''}}
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.classList.add('revealed');observer.unobserve(target)}
}))

const openingHome=()=>!location.hash||location.hash==='#home'
if(openingHome())render()
else main.textContent='Loading Mahesh Jewellers…'
loadShop().then(()=>{
 window.onhashchange=render
 if(openingHome()&&main.querySelector('.hero')){
  main.querySelectorAll('[data-items]').forEach(el=>{el.outerHTML=grid(el.dataset.items.split(',').map(Number))})
  main.querySelectorAll('.grid a').forEach(el=>observer.observe(el))
 }else render()
}).catch(err=>{
 clearInterval(timer)
 main.textContent='Store unavailable. Please refresh the page.'
 console.error(err)
})


