/* Checkout form, order summary, validation and placing the order. */
/* checkout */
const INP="mt-2 w-full rounded-2xl border-2 border-beige bg-cream px-4 py-3 text-base text-cocoa transition focus:border-caramel focus:bg-milk focus:outline-none";
const PHONE_RE=/^(?:\+?20|0)?1[0125]\d{8}$/, EMAIL_RE=/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const normPhone=s=>s.replace(/[\s\-().]/g,"").replace(/^00/,"+");
let co={};
function cf(id,label,{attrs="",tag="input",hint="",full=false,opt=false,options=""}={}){
  const desc=hint?`aria-describedby="co-${id}-hint"`:"";
  const ctl=tag==="select"?`<select id="co-${id}" name="${id}" ${desc} class="${INP}">${options}</select>`:tag==="textarea"?`<textarea id="co-${id}" name="${id}" rows="3" ${attrs} ${desc} class="${INP} resize-y"></textarea>`:`<input id="co-${id}" name="${id}" ${attrs} ${desc} class="${INP}">`;
  return `<div class="${full?"lk-full":""}"><label for="co-${id}" class="font-semibold text-choco">${label}${opt?' <span class="lk-normal text-choco/60">(optional)</span>':""}</label>${ctl}${hint?`<p id="co-${id}-hint" class="lk-hint">${hint}</p>`:""}<p id="co-${id}-err" class="lk-err"></p></div>`;
}
const dateChips=dates=>dates.map(d=>`<label class="lk-chip"><input type="radio" name="date" value="${d}" ${co.date===d?"checked":""}><span><b>${dayName(d)}</b><small>${fmtDate(d,{day:"numeric",month:"short"})}</small></span></label>`).join("")||`<p class="lk-empty-slots">No ${co.method==="pickup"?"pickup":"delivery"} days available right now.</p>`;
const whenSub=()=>co.method==="pickup"?`Choose when you'll collect, with at least ${DLV.leadHours} hours' notice.`:`We deliver in time windows every day, with at least ${DLV.leadHours} hours' notice.`;
const payOpts=()=>DLV.payments.map(p=>{const pk=co.method==="pickup";return `<label class="lk-opt"><input type="radio" name="payment" value="${p.id}" ${co.payment===p.id?"checked":""}><span><b>${esc(pk&&p.pickupLabel||p.label)}</b><small>${esc(pk&&p.pickupNote||p.note)}</small></span></label>`}).join("");
const slotChips=date=>{if(!date)return `<p class="lk-empty-slots">Pick a day first to see delivery times.</p>`;const s=slotsFor(date);return s.length?s.map(x=>`<label class="lk-chip"><input type="radio" name="slot" value="${x.id}" ${co.slot===x.id?"checked":""}><span><b>${esc(x.label)}</b></span></label>`).join(""):`<p class="lk-empty-slots">No times left on this day. Please choose another.</p>`};
function checkout(){
  if(!cart.length)return wrap(emptyCart(false),"py-20");
  const saved=LS.get(DETAILS_KEY,null);
  co={...(saved||{}),remember:true,date:null,slot:null,payment:"cash",notes:""};
  co.method=co.method==="pickup"&&PICK?"pickup":"delivery";
  const pickup=co.method==="pickup";
  const dates=deliveryDates(); if(dates.length){co.date=dates[0]}
  const sec=(n,t,sub,body)=>`<section class="lk-card" aria-labelledby="co-s${n}"><h2 id="co-s${n}" class="lk-h"><span class="lk-num" aria-hidden="true">${n}</span>${t}</h2>${sub?`<p class="lk-sub">${sub}</p>`:""}${body}</section>`;
  return `<section class="relative overflow-hidden bg-beige/55"><div aria-hidden="true" class="bg-dots absolute inset-0 opacity-50"></div>${wrap(`<nav aria-label="Breadcrumb" class="text-sm"><ol class="flex flex-wrap items-center gap-2 text-choco/60"><li><a href="#cookies" class="hover:text-choco">Our Cookies</a></li><li aria-hidden="true">/</li><li><button type="button" data-open-cart class="hover:text-choco">Cart</button></li><li aria-hidden="true">/</li><li aria-current="page" class="font-semibold text-choco">Checkout</li></ol></nav><h1 class="mt-4 text-[2.6rem] sm:text-6xl">Checkout</h1><p class="mt-3 max-w-2xl text-lg text-choco/80">A few details and your cookies go into the oven. You pay ${PICK?"on delivery or at pickup":"when they arrive"}.</p>`,"relative animate-fade-up pt-12 pb-12 sm:pt-16 sm:pb-16")}</section>`+
  wrap(`<form id="co-form" novalidate class="lk-co"><div class="lk-stack">
    ${ONLINE?"":`<p class="lk-note">${ic("whatsapp",20)}<span><b>You're viewing the site as a local file,</b> so this order will be sent to us on WhatsApp. Run the server (see README) to take orders online.</span></p>`}
    ${sec(1,"Your details","We'll call or WhatsApp this number to confirm your order.",`<div class="lk-grid">${cf("name","Full name",{attrs:'autocomplete="name" maxlength="80"'})}${cf("phone","Mobile number",{attrs:'type="tel" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="010 1234 5678"'})}${cf("email","Email",{attrs:'type="email" autocomplete="email" maxlength="120"',opt:true,hint:"For an order receipt, if you'd like one.",full:true})}</div>`)}
    ${sec(2,PICK?"Delivery or pickup":"Delivery address","",`${PICK?`<fieldset class="lk-group"><legend class="sr-only">How would you like to get your order?</legend><div id="co-method-g" class="lk-methods">
      <label class="lk-method"><input type="radio" name="method" value="delivery" ${pickup?"":"checked"}><span><span class="lk-method-ic" aria-hidden="true">🚚</span><b>Home delivery</b><small>Delivered to your doorstep.</small><em class="lk-method-tag"><span id="co-from">${fromFee()}</span></em></span></label>
      <label class="lk-method"><input type="radio" name="method" value="pickup" ${pickup?"checked":""}><span><span class="lk-method-ic" aria-hidden="true">🏪</span><b>Store pickup</b><small>Pick up your favorite cookies for FREE.</small><em class="lk-method-tag is-free">FREE</em></span></label>
    </div><p id="co-method-err" class="lk-err"></p></fieldset>`:""}
    <fieldset id="co-dlv" class="lk-plain" ${pickup?"hidden disabled":""}><legend class="sr-only">Delivery address</legend><div class="lk-grid">${cf("area","Area",{tag:"select",options:areaOptions(),hint:freeHint(),full:true})}${cf("address","Street and building",{attrs:'autocomplete="street-address" maxlength="200" placeholder="12 Road 9, Building 4"',full:true})}${cf("details","Floor and apartment",{attrs:'maxlength="120" placeholder="3rd floor, apt 7"',opt:true})}${cf("landmark","Nearby landmark",{attrs:'maxlength="120"',opt:true})}</div></fieldset>
    ${PICK?`<div id="co-pick" class="lk-pick" ${pickup?"":"hidden"}><div class="lk-pick-row">${ic("pin",20)}<div><b>Pickup location</b><p>${esc(PICK.location)}</p></div></div><div class="lk-pick-row">${ic("clock",20)}<div><b>Pickup hours</b>${(PICK.hours||[]).map(([d,t])=>`<p>${esc(d)}: ${esc(t)}</p>`).join("")}</div></div><div class="lk-pick-row">${ic("check",20)}<div><b>How pickup works</b><p>${esc(PICK.instructions)}</p></div></div></div>`:""}`)}
    ${sec(3,`<span id="co-when-t">${pickup?"Pickup time":"Delivery time"}</span>`,`<span id="co-when-sub">${whenSub()}</span>`,`<fieldset class="lk-group"><legend>Day</legend><div id="co-date-g" class="lk-chips">${dateChips(dates)}</div><p id="co-date-err" class="lk-err"></p></fieldset><fieldset class="lk-group"><legend>Time</legend><div id="co-slot-g" class="lk-chips">${slotChips(co.date)}</div><p id="co-slot-err" class="lk-err"></p></fieldset>`)}
    ${sec(4,"Payment","No card needed online.",`<fieldset class="lk-group"><legend class="sr-only">Payment method</legend><div id="co-payment-g" class="lk-opts">${payOpts()}</div><p id="co-payment-err" class="lk-err"></p></fieldset><div class="lk-grid">${cf("notes","Notes for the kitchen or driver",{tag:"textarea",attrs:'maxlength="500" placeholder="Gift message, gate code, flavours for your box…"',opt:true,full:true})}</div><label class="lk-check"><input id="co-remember" type="checkbox" ${co.remember?"checked":""}> Remember my details on this device</label>`)}
    <div class="lk-hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>
  </div>
  <aside class="lk-co-aside" aria-label="Order summary"><div class="lk-card"><div id="co-summary"></div>
    <div id="co-alert" class="lk-alert" role="alert"></div>
    <button id="co-submit" type="submit" class="${BTN} ${V.primary} mt-5 w-full text-base"></button>
    <p class="lk-small mt-3 text-center">${ONLINE?"By placing your order you agree to pay on delivery or at pickup.":"This opens WhatsApp with your order ready to send."}</p>
    ${ONLINE?`<div class="lk-or"><span>or</span></div><a id="co-wa" href="${wa()}" target="_blank" rel="noopener noreferrer" class="lk-wa-alt">${ic("whatsapp",20)} Order via WhatsApp instead</a><p class="lk-small mt-2 text-center">Opens WhatsApp with this order written out for you. It's only an order once we confirm it with you in the chat.</p>`:""}</div>
    ${demo("Demo areas, fees and prices, to be replaced before launch","mt-4")}</aside></form>`,"pb-24 pt-8 sm:pt-10");
}
function renderSummary(){
  const box=document.getElementById("co-summary"); if(!box)return;
  const pickup=co.method==="pickup", q=quoteNow(), a=pickup?null:areaOf(co.area), fee=q.deliveryMinor;
  const focusId=document.activeElement&&box.contains(document.activeElement)?document.activeElement.id:null;
  box.innerHTML=`<div class="lk-sum-head"><h2 class="text-2xl">Your order</h2><button type="button" data-open-cart class="lk-link lk-tight">Edit</button></div>
  <ul class="lk-sum-items">${cart.map(l=>{const{p,v,total}=lineOf(l);return `<li class="lk-sum-item">${thumb(p,`<span class="lk-q">${l.q}</span>`)}<p>${esc(p.name)}<small>${l.q} × ${esc(v.label)}</small></p><span class="lk-line-total">${egp(total)}</span></li>`}).join("")}</ul>
  ${pickup?"":`<div class="mt-5">${freeBar(q.afterDiscountMinor)}</div>`}
  <div class="mt-5">${promoBox("co-promo")}</div>
  <div class="lk-rows"><div><span>Products subtotal</span><span>${egp(q.subtotalMinor)}</span></div>
  ${promo?`<div class="lk-disc"><span>Promo code: ${esc(promo.code)}<small>Discount: −${promoOff(promo)}</small></span><span>−${egp(q.discountMinor)}</span></div>`:""}
  <div><span>Delivery method</span><span>${pickup?esc(PICK.label):"Home delivery"}</span></div>
  <div><span>${pickup?"Pickup fee":"Delivery fee"+(a?" ("+esc(a.name)+")":"")}</span>${fee===null?'<span class="text-choco/60">Choose area</span>':fee===0?'<span class="lk-free-tag">'+(pickup?"EGP 0 · Free":"Free")+"</span>":`<span>${egp(fee)}</span>`}</div>
  <div class="lk-total"><span>Final total</span><b>${egp(q.totalMinor)}</b></div></div>
  ${q.subtotalMinor<DLV.minOrderMinor?`<p class="lk-warn mt-3">The minimum order is ${egp(DLV.minOrderMinor)}.</p>`:""}`;
  if(focusId){const el=document.getElementById(focusId);el&&el.focus()}
  const b=document.getElementById("co-submit");
  if(b&&!b.classList.contains("lk-busy"))b.innerHTML=ONLINE?`Place order · ${egp(q.totalMinor)}`:`${ic("whatsapp",20)} Send order on WhatsApp`;
}
const CO_FIELDS=["name","phone","email","area","address","details","landmark","notes"];
function readCo(f){CO_FIELDS.forEach(k=>co[k]=(f.elements[k].value||"").trim());const pick=n=>f.querySelector(`input[name="${n}"]:checked`)?.value||null;co.method=PICK&&pick("method")==="pickup"?"pickup":"delivery";co.date=pick("date");co.slot=pick("slot");co.payment=pick("payment");co.remember=document.getElementById("co-remember").checked;co.website=f.elements.website.value;return co}
function validateCo(v){const e={};
  if(v.name.length<2)e.name="Please tell us your name.";
  if(!PHONE_RE.test(normPhone(v.phone)))e.phone="Enter an Egyptian mobile number, like 010 1234 5678.";
  if(v.email&&!EMAIL_RE.test(v.email))e.email="That email doesn't look right.";
  const pk=v.method==="pickup";
  if(!pk&&!v.area)e.area="Choose your delivery area.";
  if(!pk&&v.address.length<5)e.address="Add your street and building.";
  if(!v.date)e.date=pk?"Choose a pickup day.":"Choose a delivery day.";
  else if(!v.slot||!slotsFor(v.date).some(s=>s.id===v.slot))e.slot=pk?"Choose a pickup time.":"Choose a delivery time.";
  if(!v.payment)e.payment="Choose how you'd like to pay.";
  return e}
function showErrs(errs,prefix,keys){
  keys.forEach(k=>{const er=document.getElementById(`${prefix}-${k}-err`);if(!er)return;const el=document.getElementById(`${prefix}-${k}`),g=document.getElementById(`${prefix}-${k}-g`),msg=errs[k]||"";er.textContent=msg;if(prefix==="c")er.classList.toggle("hidden",!msg);
    if(el){el.classList.toggle("!border-berry",!!msg);el.setAttribute("aria-invalid",!!msg);const hint=document.getElementById(`${prefix}-${k}-hint`);const ids=[hint&&hint.id,msg&&er.id].filter(Boolean).join(" ");ids?el.setAttribute("aria-describedby",ids):el.removeAttribute("aria-describedby")}
    if(g){g.classList.toggle("is-invalid",!!msg);g.querySelectorAll("input").forEach(i=>{i.setAttribute("aria-invalid",!!msg);msg?i.setAttribute("aria-describedby",er.id):i.removeAttribute("aria-describedby")})}});
  const first=keys.find(k=>errs[k]);if(first){const el=document.getElementById(`${prefix}-${first}`)||document.querySelector(`#${prefix}-${first}-g input:checked, #${prefix}-${first}-g input`);el?.focus();el?.scrollIntoView({block:"center",behavior:"smooth"})}
  return !!first}
/* the order written out for WhatsApp; opening WhatsApp does not save anything on the website */
function orderText(v){
  const pk=v.method==="pickup", q=quoteNow(v.method,v.area), a=pk?null:areaOf(v.area), sl=v.date&&v.slot?slotsFor(v.date,v.method).find(x=>x.id===v.slot):null, pay=DLV.payments.find(x=>x.id===v.payment);
  return ["Hello Loki's Cookies! 🍪","I'd like to place an order.","","Products:",...cart.map(l=>{const{p,v:vv,total}=lineOf(l);return `• ${l.q} × ${p.name} (${vv.label}) = ${egp(total)}`}),"",
    `Subtotal: ${egp(q.subtotalMinor)}`,`Promo code: ${promo?promo.code:"None"}`,`Discount: ${q.discountMinor?`-${egp(q.discountMinor)}${promo?` (${promoOff(promo)})`:""}`:egp(0)}`,
    `Delivery/Pickup: ${pk?"Store pickup":"Home delivery"+(a?` (${a.name})`:"")}`,`Delivery fee: ${q.deliveryMinor==null?"depends on area":q.deliveryMinor?egp(q.deliveryMinor):egp(0)+" (free)"}`,`Total: ${egp(q.totalMinor)}`,"",
    `Customer name: ${v.name}`,`Phone: ${v.phone}`,pk?"":`Address: ${[v.address,v.details,v.landmark&&"near "+v.landmark,a&&a.name].filter(Boolean).join(", ")}`,
    v.date&&sl?`${pk?"Pickup":"Delivery"} time: ${longDate(v.date)}, ${sl.label}`:"",pay?`Payment: ${pk&&pay.pickupLabel||pay.label}`:"",v.notes?`Notes: ${v.notes}`:"",
    "","Please confirm my order. Thank you!"].filter((x,i,arr)=>x!==""||arr[i-1]!=="").join("\n").replace(/\n{3,}/g,"\n\n").trim()}
function bindCheckout(){
  const f=document.getElementById("co-form"); if(!f)return;
  CO_FIELDS.forEach(k=>{if(co[k])f.elements[k].value=co[k]});
  if(co.area&&!DLV.areas.some(a=>a.id===co.area))f.elements.area.value="";
  co.area=f.elements.area.value;
  renderSummary();
  f.elements.area.onchange=()=>{co.area=f.elements.area.value;renderSummary()};
  f.addEventListener("change",e=>{
    if(e.target.name==="method"){co.method=e.target.value==="pickup"?"pickup":"delivery";const pk=co.method==="pickup",dl=document.getElementById("co-dlv");dl.hidden=pk;dl.disabled=pk;document.getElementById("co-pick").hidden=!pk;
      document.getElementById("co-when-t").textContent=pk?"Pickup time":"Delivery time";document.getElementById("co-when-sub").textContent=whenSub();
      const ds=deliveryDates();if(!ds.includes(co.date))co.date=ds[0]||null;if(co.slot&&!(co.date&&slotsFor(co.date).some(s=>s.id===co.slot)))co.slot=null;
      document.getElementById("co-date-g").innerHTML=dateChips(ds);document.getElementById("co-slot-g").innerHTML=slotChips(co.date);
      co.payment=f.querySelector('input[name="payment"]:checked')?.value||co.payment;document.getElementById("co-payment-g").innerHTML=payOpts();
      showErrs({},"co",["area","address","date","slot","method"]);renderSummary()}
    if(e.target.name==="date"){co.date=e.target.value;if(co.slot&&!slotsFor(co.date).some(s=>s.id===co.slot))co.slot=null;document.getElementById("co-slot-g").innerHTML=slotChips(co.date);showErrs({},"co",["date","slot"])}
    if(e.target.name==="slot"){co.slot=e.target.value;showErrs({},"co",["slot"])}
    if(e.target.name==="payment")showErrs({},"co",["payment"]);
  });
  f.addEventListener("input",e=>{const k=e.target.name;if(e.target.getAttribute("aria-invalid")==="true")showErrs({},"co",[k])});
  f.onsubmit=async e=>{
    e.preventDefault();
    const v=readCo(f), alertBox=document.getElementById("co-alert"); alertBox.innerHTML="";
    if(showErrs(validateCo(v),"co",["name","phone","email","area","address","date","slot","payment"]))return;
    if(subtotal()<DLV.minOrderMinor){alertBox.textContent=`The minimum order is ${egp(DLV.minOrderMinor)}.`;return}
    LS.set(DETAILS_KEY,v.remember?{name:v.name,phone:v.phone,email:v.email,area:v.area,address:v.address,details:v.details,landmark:v.landmark,method:v.method}:null);
    if(!ONLINE){window.open(wa(orderText(v)),"_blank","noopener");return}
    const b=document.getElementById("co-submit");b.classList.add("lk-busy");b.disabled=true;b.innerHTML='<span class="size-4 animate-spin rounded-full border-2 border-milk/40 border-t-milk" aria-hidden="true"></span> Placing your order…';
    const fail=msg=>{alertBox.innerHTML=`<p class="font-bold">${esc(msg)}</p><a href="${wa(orderText(v))}" target="_blank" rel="noopener noreferrer">${ic("whatsapp",18)} Send this order on WhatsApp instead</a>`;alertBox.scrollIntoView({block:"center",behavior:"smooth"})};
    try{
      const r=await fetch("api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:cart.map(l=>({slug:l.slug,variant:l.v,qty:l.q})),customer:{name:v.name,phone:v.phone,email:v.email},delivery:v.method==="pickup"?{method:"pickup",date:v.date,slot:v.slot}:{method:"delivery",area:v.area,address:v.address,details:v.details,landmark:v.landmark,date:v.date,slot:v.slot},promoCode:promo?promo.code:undefined,payment:v.payment,notes:v.notes,website:v.website})});
      const j=await r.json().catch(()=>({}));
      if(r.ok&&j.order){LS.set(LAST_KEY,j.order);cart=[];LS.set(CART_KEY,[]);promo=null;LS.set(PROMO_KEY,null);promoUI.msg="";promoUI.draft="";renderCart();location.hash="#order-"+j.order.number;return}
      if(r.ok&&j.fake){location.hash="#home";return}
      if(r.status===422&&j.errors&&j.errors.promo){dropPromo(j.errors.promo);alertBox.innerHTML=`<p class="font-bold">${esc(j.errors.promo)}</p><p>We removed the code and updated your total. Please check it and place your order again.</p>`;alertBox.scrollIntoView({block:"center",behavior:"smooth"})}
      else if(r.status===422&&j.errors&&j.errors.method){alertBox.textContent=j.errors.method}
      else if(r.status===422&&j.errors){showErrs(j.errors,"co",["name","phone","email","area","address","date","slot","payment"]);if(j.errors.slot||j.errors.date){document.getElementById("co-slot-g").innerHTML=slotChips(co.date)}}
      else fail(j.error||"We couldn't place your order just now.");
    }catch{fail("We couldn't reach our kitchen. Check your connection and try again.")}
    finally{if(document.contains(b)){b.disabled=false;b.classList.remove("lk-busy");renderSummary()}}
  };
  const waBtn=document.getElementById("co-wa");
  if(waBtn)waBtn.onclick=e=>{
    const v=readCo(f), e2=validateCo(v); delete e2.date; delete e2.slot; delete e2.payment; // the time and payment can be agreed in the chat
    if(showErrs(e2,"co",["name","phone","email","area","address"])){e.preventDefault();return}
    waBtn.href=wa(orderText(v)); // opens WhatsApp; nothing is saved on the website
  };
}
