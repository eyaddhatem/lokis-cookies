/* Cart: saved items, totals, the cart drawer, live menu and delivery settings. */
/* ---------- cart, checkout, orders ---------- */
const ONLINE=/^https?:$/.test(location.protocol); // opened as a file: orders fall back to WhatsApp
const DLV=DATA.delivery;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const CART_KEY="loki-cart-v1", LAST_KEY="loki-last-order", DETAILS_KEY="loki-details";
const cleanCart=list=>{const out=[];(Array.isArray(list)?list:[]).forEach(l=>{const p=l&&P(l.slug);if(!p||p.available===false||!p.variants.some(v=>v.id===l.v))return;const q=Math.min(20,Math.max(1,Math.trunc(+l.q)||1));const ex=out.find(x=>x.slug===l.slug&&x.v===l.v);ex?ex.q=Math.min(20,ex.q+q):out.push({slug:l.slug,v:l.v,q})});return out};
let cart=cleanCart(LS.get(CART_KEY,[]));
const lineOf=l=>{const p=P(l.slug),v=p.variants.find(x=>x.id===l.v);return{p,v,total:v.priceMinor*l.q}};
const subtotal=()=>cart.reduce((s,l)=>s+lineOf(l).total,0);
const itemCount=()=>cart.reduce((s,l)=>s+l.q,0);
/* prices: the same maths as the server (js/pricing.js); the server recalculates every order anyway */
const PR=window.LOKI_PRICING;
const PICK=DLV.pickup&&DLV.pickup.enabled?DLV.pickup:null; // pickup can be switched off in catalog.js
const PROMO_KEY="loki-promo";
let promo=LS.get(PROMO_KEY,null); // a code the server accepted: {code,discountType,discountValue,...}
const promoUI={msg:"",ok:false,draft:""};
const cartLines=()=>cart.map(l=>{const{p,total}=lineOf(l);return{slug:p.slug,category:p.category,lineMinor:total}});
const areaOf=id=>DLV.areas.find(a=>a.id===id)||null;
/* the area list at checkout, grouped by zone; an area with its own price shows it */
const both=(a,b)=>[a,b].filter(Boolean).map(esc).join(" · ");
const areaOptions=()=>`<option value="">Choose your area</option>`+DLV.zones.map(z=>{const list=DLV.areas.filter(a=>a.zone===z.id);return list.length?`<optgroup label="${both(z.name,z.nameAr)} · ${egp(z.feeMinor)}">${list.map(a=>`<option value="${esc(a.id)}">${both(a.name,a.nameAr)}${a.feeMinor!==z.feeMinor?" · "+egp(a.feeMinor):""}</option>`).join("")}</optgroup>`:""}).join("");
const freeHint=()=>DLV.freeOverMinor?`Free delivery on orders over ${egp(DLV.freeOverMinor)}.`:"";
const freeHead=()=>DLV.freeOverMinor?`Free delivery on orders over ${egp(DLV.freeOverMinor)}`:"Fresh cookies delivered across Alexandria";
const fromFee=()=>DLV.areas.length?"From "+egp(Math.min(...DLV.areas.map(a=>a.feeMinor))):"";
/* delivery areas and prices are edited in the kitchen dashboard: load the live ones over the catalog.js defaults */
function applyDelivery(d){
  if(!d||!Array.isArray(d.zones)||!Array.isArray(d.areas)||!d.areas.length)return;
  Object.assign(DLV,{zones:d.zones,areas:d.areas,freeOverMinor:d.freeOverMinor,minOrderMinor:d.minOrderMinor});
  const an=document.getElementById("announce-free");if(an)an.textContent=freeHead();const ph=document.getElementById("promo");if(ph)ph.textContent=freeHead();
  const sel=document.getElementById("co-area");
  if(sel){const v=sel.value;sel.innerHTML=areaOptions();sel.value=DLV.areas.some(a=>a.id===v)?v:"";if(!sel.value&&co.area)co.area="";
    const h=document.getElementById("co-area-hint");if(h)h.textContent=freeHint();
    const f=document.getElementById("co-from");if(f)f.textContent=fromFee();renderSummary()}
  renderCart();
}
/* menu prices and sold-out items are edited in the kitchen dashboard: load the live ones over the catalog.js defaults */
function applyMenu(d){
  if(!d||!Array.isArray(d.products))return;
  let changed=false;
  d.products.forEach(x=>{const p=P(x.slug);if(!p)return;
    if(typeof x.available==="boolean"&&(p.available!==false)!==x.available){p.available=x.available;changed=true}
    (x.variants||[]).forEach(y=>{const v=p.variants.find(z=>z.id===y.id);if(v&&Number.isInteger(y.priceMinor)&&v.priceMinor!==y.priceMinor){v.priceMinor=y.priceMinor;changed=true}})});
  if(!changed)return;
  const before=cart.length;cart=cleanCart(cart);if(cart.length!==before)LS.set(CART_KEY,cart);
  renderCart();
  const h=location.hash;
  if(h==="#checkout"){cart.length?renderSummary():route();return}
  if(h.startsWith("#order-")||document.getElementById("co-summary"))return;
  if(document.activeElement&&main.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return; // don't wipe what someone is typing
  const y=scrollY;first=true;route();scrollTo(0,y);
}
const quoteNow=(method=co.method,areaId=co.area)=>PR.quote({lines:cartLines(),promos:promo?[promo]:[],method:method==="pickup"?"pickup":"delivery",area:method==="pickup"?null:areaOf(areaId),delivery:DLV});
const promoOff=p=>p.discountType==="fixed"?egp(p.discountValue*100):p.discountValue+"%";
function setCart(next){cart=cleanCart(next);if(!cart.length)promoUI.msg="";LS.set(CART_KEY,cart);renderCart();if(location.hash==="#checkout"){if(cart.length)renderSummary();else route()}}
function addToCart(slug,v,q){const n=cart.map(l=>({...l})),l=n.find(x=>x.slug===slug&&x.v===v);l?l.q=Math.min(20,l.q+q):n.push({slug,v,q});setCart(n);const c=document.getElementById("cart-count");c.classList.remove("bump");void c.offsetWidth;c.classList.add("bump")}
addEventListener("storage",e=>{if(e.key===CART_KEY){cart=cleanCart(LS.get(CART_KEY,[]));renderCart();if(location.hash==="#checkout")cart.length?renderSummary():route()}});

const thumb=(p,extra="")=>{const im=p.images[0];return `<span class="lk-thumb ${im.kind==="illustration"?"is-illu":im.kind==="cutout"?"is-cut":""}"><img src="${esc(im.src)}" alt="" loading="lazy">${extra}</span>`};
const freeBar=s=>{if(!DLV.freeOverMinor)return "";const left=DLV.freeOverMinor-s,pct=Math.min(100,Math.round(s/DLV.freeOverMinor*100));return left>0?`<div class="lk-free"><p>Add <b>${egp(left)}</b> more for free delivery</p><div class="lk-bar" role="progressbar" aria-label="Progress to free delivery" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div></div>`:`<div class="lk-free is-done"><p>${ic("check",17)} You've unlocked free delivery</p><div class="lk-bar" aria-hidden="true"><span style="width:100%"></span></div></div>`};
function promoBox(id){
  const q=quoteNow(), info=promo&&q.promos[0], st=promoUI.msg?` ${promoUI.ok?"is-ok":"is-err"}`:"";
  return `<div class="lk-promo">${promo?`<div class="lk-promo-on"><span>${ic("check",17)}<span><b>${esc(promo.code)}</b> · ${promoOff(promo)} off</span></span><button type="button" class="lk-remove" data-promo-rm aria-label="Remove promo code ${esc(promo.code)}">Remove</button></div>${info&&info.belowMinimum?`<p class="lk-warn">Add ${egp(promo.minimumOrderMinor-q.subtotalMinor)} more to use ${esc(promo.code)}.</p>`:info&&info.eligibleMinor<q.subtotalMinor?`<p class="lk-small">${esc(promo.code)} doesn't apply to ${esc(cart.map(l=>lineOf(l).p).filter(p=>!PR.isEligible(promo,{slug:p.slug,category:p.category})).map(p=>p.name).join(", "))}.</p>`:""}`:""}
  <label for="${id}" class="lk-promo-l">${promo?"Have another code?":"Promo code"}</label><div class="lk-promo-row"><input id="${id}" data-promo-in type="text" placeholder="Enter your promo code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" value="${esc(promoUI.draft)}" aria-describedby="${id}-msg"><button type="button" data-promo-apply>Apply</button></div>
  <p id="${id}-msg" class="lk-promo-msg${st}" role="status" aria-live="polite">${promoUI.msg?ic(promoUI.ok?"check":"close",16)+esc(promoUI.msg):""}</p></div>`;
}
const stepper=(i,q,label)=>`<div class="lk-step" role="group" aria-label="Quantity of ${esc(label)}"><button type="button" data-cq="${i}" data-d="-1" aria-label="Decrease quantity" ${q<=1?"disabled":""}>${ic("minus",16)}</button><output>${q}</output><button type="button" data-cq="${i}" data-d="1" aria-label="Increase quantity" ${q>=20?"disabled":""}>${ic("plus",16)}</button></div>`;
const emptyCart=(close)=>`<div class="lk-empty"><img src="images/loki-think.webp" alt=""><p class="lk-empty-t">Your cart is empty</p><p>Let's fix that. Every cookie is baked fresh on the day it's delivered.</p><a href="#cookies" class="${BTN} ${V.primary} mt-3" ${close?"data-close":""}>Browse cookies ${ic("arrow",18)}</a></div>`;

/* drawer */
const drawer=document.getElementById("cart"), cartBtn=document.getElementById("cart-btn");
function renderCart(){
  const n=itemCount(), s=subtotal(), q=quoteNow(), c=document.getElementById("cart-count");
  c.textContent=n>99?"99+":n; c.hidden=!n;
  cartBtn.setAttribute("aria-label",`Cart, ${n} ${n===1?"item":"items"}`);
  document.getElementById("cart-title-n").textContent=n?`(${n})`:"";
  const body=document.getElementById("cart-body"), foot=document.getElementById("cart-foot");
  if(!cart.length){body.innerHTML=emptyCart(true);foot.innerHTML="";return}
  body.innerHTML=freeBar(q.afterDiscountMinor)+`<ul class="lk-lines">${cart.map((l,i)=>{const{p,v,total}=lineOf(l);return `<li class="lk-line"><a href="#cookie-${p.slug}" data-close tabindex="-1" aria-hidden="true">${thumb(p)}</a><div><a href="#cookie-${p.slug}" data-close class="lk-line-name">${esc(p.name)}</a><p class="lk-line-meta">${esc(v.label)} · ${egp(v.priceMinor)} each</p><div class="lk-line-row">${stepper(i,l.q,p.name+", "+v.label)}<button type="button" class="lk-remove" data-rm="${i}" aria-label="Remove ${esc(p.name)}, ${esc(v.label)}">Remove</button></div></div><p class="lk-line-total">${egp(total)}</p></li>`}).join("")}</ul>`+promoBox("cart-promo");
  const low=s<DLV.minOrderMinor;
  foot.innerHTML=`${q.discountMinor?`<div class="lk-rows lk-rows-tight"><div><span>Products subtotal</span><span>${egp(s)}</span></div><div class="lk-disc"><span>Promo ${esc(promo.code)} (−${promoOff(promo)})</span><span>−${egp(q.discountMinor)}</span></div></div>`:""}<div class="lk-sum-row"><span>${q.discountMinor?"After discount":"Subtotal"}</span><b>${egp(q.afterDiscountMinor)}</b></div><p class="lk-small">${q.afterDiscountMinor>=DLV.freeOverMinor?"Delivery is on us.":"Delivery fee depends on your area and is added at checkout."}${PICK?" Pickup is always free.":""}</p>${low?`<p class="lk-warn">The minimum order is ${egp(DLV.minOrderMinor)}. Add ${egp(DLV.minOrderMinor-s)} more to check out.</p>`:""}<a href="#checkout" data-close class="${BTN} ${V.primary} w-full text-base ${low?"lk-disabled":""}" ${low?'aria-disabled="true"':""}>Checkout ${ic("arrow",18)}</a><button type="button" data-close class="lk-link">Continue shopping</button>`;
}
let cartOpen=false, cartReturn=null;
function openCart(){if(cartOpen)return;if(open)closeMenu();cartOpen=true;cartReturn=document.activeElement;renderCart();drawer.hidden=false;document.body.style.overflow="hidden";cartBtn.setAttribute("aria-expanded","true");requestAnimationFrame(()=>requestAnimationFrame(()=>drawer.classList.add("is-open")));setTimeout(()=>document.getElementById("cart-x").focus(),60)}
function closeCart(restore=true){if(!cartOpen)return;cartOpen=false;drawer.classList.remove("is-open");document.body.style.overflow="";cartBtn.setAttribute("aria-expanded","false");setTimeout(()=>{if(!cartOpen)drawer.hidden=true},320);if(restore&&cartReturn&&document.contains(cartReturn))cartReturn.focus()}
cartBtn.onclick=()=>cartOpen?closeCart():openCart();
drawer.addEventListener("click",e=>{
  const t=e.target.closest("[data-cq],[data-rm],[data-close]"); if(!t)return;
  if(t.getAttribute("aria-disabled")==="true"){e.preventDefault();return}
  if(t.dataset.cq!=null){const i=+t.dataset.cq,d=t.dataset.d,n=cart.map(l=>({...l}));n[i].q=Math.min(20,Math.max(1,n[i].q+ +d));setCart(n);(drawer.querySelector(`[data-cq="${i}"][data-d="${d}"]:not(:disabled)`)||drawer.querySelector(`[data-cq="${i}"]:not(:disabled)`))?.focus();return}
  if(t.dataset.rm!=null){const i=+t.dataset.rm,{p}=lineOf(cart[i]);setCart(cart.filter((_,j)=>j!==i));toast(`Removed ${p.name}`);(drawer.querySelector(`[data-rm="${Math.min(i,cart.length-1)}"]`)||drawer.querySelector("#cart-body a")||document.getElementById("cart-x")).focus();return}
  closeCart(!t.matches("a"));
});
drawer.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const f=[...drawer.querySelectorAll('a[href]:not([tabindex="-1"]),button:not(:disabled)')].filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
function toast(msg){const t=document.getElementById("toast");t.innerHTML=`${ic("check",18)}<span>${esc(msg)}</span>`;t.classList.remove("is-on");void t.offsetWidth;t.classList.add("is-on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("is-on"),2600)}
