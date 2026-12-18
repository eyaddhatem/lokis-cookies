/* The kitchen dashboard (/admin.html): orders, messages, menu prices, delivery areas, promo codes. Needs catalog.js loaded first. */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const egp=m=>"EGP "+(m/100).toLocaleString("en-EG",{maximumFractionDigits:2});
const LABEL={"new":"New","confirmed":"Confirmed","baking":"Baking","out-for-delivery":"Out for delivery","delivered":"Delivered","cancelled":"Cancelled"};
const when=iso=>new Date(iso).toLocaleString("en-GB",{timeZone:"Africa/Cairo",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const day=iso=>new Date(iso+"T12:00:00Z").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
const waNum=p=>p.replace(/\D/g,"");
let state={orders:[],messages:[],promos:[],statuses:Object.keys(LABEL),filter:"open",tab:"orders"};
const PST={active:"Active",scheduled:"Not started",expired:"Expired",inactive:"Switched off"};
const dateLong=iso=>iso?new Date(iso+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):"–";

async function api(path,opt={}){
  const r=await fetch("api/admin/"+path,{credentials:"same-origin",...opt,headers:{"Content-Type":"application/json",...(opt.headers||{})}});
  const j=await r.json().catch(()=>({}));
  if(r.status===401){show("login");throw new Error("auth")}
  if(!r.ok)throw new Error(j.error||"Request failed ("+r.status+")");
  return j;
}
function show(which){$("login").hidden=which!=="login";$("app").hidden=which!=="app";$("logout").hidden=which!=="app";$("nav").hidden=which!=="app";document.body.classList.toggle("signed-in",which==="app");if(which==="login")setTimeout(()=>$("pw").focus(),30)}
function err(msg){$("err").textContent=msg||""}

async function load(){
  try{
    const [o,m,pr]=await Promise.all([api("orders"),api("messages"),api("promos").catch(e=>{if(e.message==="auth")throw e;return {promos:[]}})]);
    state.orders=o.orders;state.statuses=o.statuses;state.messages=m.messages;state.promos=pr.promos||[];
    show("app");err("");render();
    $("updated").textContent="Updated "+new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
  }catch(e){if(e.message!=="auth")err(e.message)}
}
function render(){
  const os=state.orders, newN=os.filter(o=>o.status==="new").length, unread=state.messages.filter(m=>!m.read).length;
  $("n-orders").textContent=newN;$("n-orders").hidden=!newN;$("n-messages").textContent=unread;$("n-messages").hidden=!unread;
  document.title=(newN+unread?`(${newN+unread}) `:"")+"Kitchen dashboard | Loki's Cookies";
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"}).format(new Date());
  const open=os.filter(o=>!["delivered","cancelled"].includes(o.status));
  const todays=os.filter(o=>o.delivery.date===today&&o.status!=="cancelled");
  const revenue=os.filter(o=>o.status==="delivered").reduce((s,o)=>s+o.totalMinor,0);
  $("stats").innerHTML=[[newN,"new orders"],[open.length,"open orders"],[todays.length,"due today"],[egp(revenue),"delivered, all time"]].map(([b,s])=>`<div class="ad-stat"><b>${b}</b><span>${s}</span></div>`).join("");
  const F=[["open","Open",open.length],["all","All",os.length],...state.statuses.map(s=>[s,LABEL[s],os.filter(o=>o.status===s).length])];
  $("filters").innerHTML=F.map(([k,l,n])=>`<button type="button" class="ad-filter" data-f="${k}" aria-pressed="${state.filter===k}">${l} · ${n}</button>`).join("");
  const list=state.filter==="all"?os:state.filter==="open"?open:os.filter(o=>o.status===state.filter);
  $("orders").innerHTML=!list.length?`<p class="ad-empty">No orders here yet.</p>`:WIDE.matches?orderTable(list):list.map(orderCard).join("");
  $("messages").innerHTML=state.messages.length?state.messages.map(msgCard).join(""):`<p class="ad-empty">No messages yet.</p>`;
  $("promos").innerHTML=state.promos.length?`<table class="ad-table"><thead><tr><th>Code</th><th>Discount</th><th>Status</th><th>Starts</th><th>Ends</th><th>Min. order</th><th>Used</th><th>Discount given</th></tr></thead><tbody>${state.promos.map(p=>`<tr><td><b>${esc(p.code)}</b></td><td>${p.discountType==="fixed"?egp(p.discountValue*100):esc(p.discountValue)+"%"}${p.eligible&&p.eligible!=="all"?' <span class="ad-meta">(some items)</span>':""}</td><td><span class="st st-${esc(p.status)}">${PST[p.status]||esc(p.status)}</span></td><td>${dateLong(p.startDate)}</td><td>${dateLong(p.expirationDate)}</td><td>${p.minimumOrderMinor?egp(p.minimumOrderMinor):"None"}</td><td>${p.usageCount}${p.usageLimit!=null?" / "+p.usageLimit:""}</td><td>${egp(p.discountGivenMinor)}</td></tr>`).join("")}</tbody></table>`:`<p class="ad-empty">No promo codes set up.</p>`;
}
/* laptop: one row per order; click a row to open the full order under it */
const WIDE=matchMedia("(min-width:900px)");
WIDE.addEventListener("change",()=>{if(!$("app").hidden)render()});
function orderTable(list){
  const td=(x,cls="")=>`<td class="${cls}">${x}</td>`;
  return `<div class="ad-card" style="padding:.25rem .5rem"><div class="ad-scroll"><table class="ad-table ad-otable"><thead><tr><th>Order</th><th>Customer</th><th>Area</th><th>When</th><th>Total</th><th>Status</th></tr></thead><tbody>${list.map(o=>{
    const d=o.delivery,open=state.open===o.id;
    return `<tr class="row ${o.status==="new"?"is-new":""} ${open?"open":""}" data-open="${o.id}">${td(`<button type="button" class="ad-no" aria-expanded="${open}" style="font-size:1rem">${esc(o.number)}</button>`)}${td(`${esc(o.customer.name)}<div class="ad-meta">${esc(o.customer.phone)}</div>`)}${td(d.method==="pickup"?"Pickup":esc(d.areaName))}${td(`${esc(day(d.date))}<div class="ad-meta">${esc(d.slotLabel)}</div>`)}${td(`<b>${egp(o.totalMinor)}</b>`)}${td(`<span class="st st-${o.status}">${LABEL[o.status]}</span>`)}</tr>${open?`<tr><td colspan="6" class="detail">${orderCard(o)}</td></tr>`:""}`}).join("")}</tbody></table></div></div>`;
}
/* the big button on each order: the usual next step */
function nextStep(o){
  const pk=o.delivery.method==="pickup";
  return {new:["confirmed","Confirm order"],confirmed:["baking","Start baking"],baking:pk?["delivered","Collected by customer"]:["out-for-delivery","Out for delivery"],"out-for-delivery":["delivered","Mark delivered"]}[o.status]||null;
}
function orderCard(o){
  const d=o.delivery,c=o.customer,pk=d.method==="pickup";
  const waText=`Hi ${c.name.split(" ")[0]}, this is Loki's Cookies about your order ${o.number} (${egp(o.totalMinor)}). `;
  return `<article class="ad-card ${o.status==="new"?"is-new":""}" aria-labelledby="o-${o.id}">
  <div class="ad-head"><div><span id="o-${o.id}" class="ad-no">${esc(o.number)}</span> <span class="st st-${o.status}">${LABEL[o.status]}</span><p class="ad-meta">Placed ${when(o.createdAt)}</p></div><p class="font-serif text-2xl font-semibold text-choco">${egp(o.totalMinor)}</p></div>
  <div class="ad-grid">
    <div><h3>Items</h3><ul class="ad-items">${o.items.map(i=>`<li><span>${i.qty} × ${esc(i.name)} <span class="ad-meta">(${esc(i.variantLabel)})</span></span><span>${egp(i.lineMinor)}</span></li>`).join("")}</ul>
      <div class="ad-meta" style="margin-top:.4rem">Subtotal ${egp(o.subtotalMinor)}${o.promo?` · Promo <b>${esc(o.promo.code)}</b> −${egp(o.discountMinor||0)}`:""} · ${pk?"Pickup free":"Delivery "+(o.deliveryMinor?egp(o.deliveryMinor):"free")}</div>
      <div class="ad-tot"><span>${esc(o.paymentLabel)}</span><span>${egp(o.totalMinor)}</span></div></div>
    ${pk?`<div><h3>Pickup <span class="ad-tag">FREE</span></h3><p><b>${esc(day(d.date))}</b>, ${esc(d.slotLabel)}</p><p>Customer collects${d.location?` at ${esc(d.location)}`:""}</p></div>`:`<div><h3>Deliver</h3><p><b>${esc(day(d.date))}</b>, ${esc(d.slotLabel)}</p><p>${esc(d.address)}${d.details?", "+esc(d.details):""}</p><p>${esc(d.areaName)}${d.landmark?` · near ${esc(d.landmark)}`:""}</p></div>`}
    <div><h3>Customer</h3><p><b>${esc(c.name)}</b></p><p><a href="tel:${esc(c.phone)}" class="underline">${esc(c.phone)}</a></p>${c.email?`<p><a href="mailto:${esc(c.email)}" class="underline">${esc(c.email)}</a></p>`:""}${o.notes?`<p style="margin-top:.5rem"><b>Notes:</b> ${esc(o.notes)}</p>`:""}</div>
  </div>
  <div class="ad-actions">${(n=>n?`<button type="button" class="ad-btn dark ad-next" data-next="${o.id}" data-to="${n[0]}">${n[1]}</button>`:"")(nextStep(o))}<label class="ad-meta" for="s-${o.id}">Status</label><select id="s-${o.id}" class="ad-select" data-status="${o.id}">${state.statuses.map(s=>`<option value="${s}" ${s===o.status?"selected":""}>${LABEL[s]}</option>`).join("")}</select>
    <a class="ad-btn" href="tel:${esc(c.phone)}">Call</a><a class="ad-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/${waNum(c.phone)}?text=${encodeURIComponent(waText)}">WhatsApp</a>
    <span class="ad-meta" style="margin-left:auto">${o.history.length>1?"Last change "+when(o.history[o.history.length-1].at):""}</span></div>
  </article>`;
}
function msgCard(m){
  const isPhone=/^\+?\d{10,}$/.test(m.contact);
  return `<article class="ad-card ad-msg ${m.read?"":"is-new"}"><div class="ad-head"><div><span class="ad-no">${esc(m.name)}</span> <span class="st ${m.read?"st-cancelled":"st-new"}">${m.read?"Read":"Unread"}</span><p class="ad-meta">${esc(m.topic)} · ${when(m.createdAt)}</p></div></div>
  <p class="body">${esc(m.message)}</p>
  <div class="ad-actions">${isPhone?`<a class="ad-btn" href="tel:${esc(m.contact)}">Call ${esc(m.contact)}</a><a class="ad-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/${waNum(m.contact)}">WhatsApp</a>`:`<a class="ad-btn" href="mailto:${esc(m.contact)}?subject=${encodeURIComponent("Re: "+m.topic)}">Email ${esc(m.contact)}</a>`}
  <button type="button" class="ad-btn" data-read="${m.id}" data-v="${!m.read}" style="margin-left:auto">Mark as ${m.read?"unread":"read"}</button></div></article>`;
}

$("login-form").onsubmit=async e=>{
  e.preventDefault();$("login-err").textContent="";
  try{const r=await fetch("api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:$("pw").value})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Sign in failed.");$("pw").value="";load()}
  catch(x){$("login-err").textContent=x.message}
};
$("logout").onclick=$("logout2").onclick=async()=>{await fetch("api/admin/logout",{method:"POST"});show("login")};
$("refresh").onclick=load;
const TITLE={orders:"Orders",messages:"Messages",menu:"Menu prices",delivery:"Delivery areas",promos:"Promo codes"};
document.querySelectorAll('[role="tab"]').forEach(t=>t.onclick=()=>{state.tab=t.id.slice(2);$("page-title").textContent=TITLE[state.tab];scrollTo(0,0);document.querySelectorAll('[role="tab"]').forEach(x=>x.setAttribute("aria-selected",x===t));["orders","messages","promos","menu","delivery"].forEach(k=>$("p-"+k).hidden=state.tab!==k);$("stats").hidden=state.tab!=="orders";if(state.tab==="delivery"&&!dl.loaded)loadDelivery();if(state.tab==="menu"&&!mn.loaded)loadMenu()});

/* ---------- menu prices ---------- */
/* Prices per size, and a sold-out switch per product. Saved on the server ("settings" tab of the Google Sheet). */
const mn={loaded:false,dirty:false,busy:false,products:[],categories:[],saved:null,warning:""};
async function loadMenu(){
  $("menu").innerHTML=`<p class="ad-empty">Loading…</p>`;
  try{const j=await api("menu");
    Object.assign(mn,{loaded:true,dirty:false,categories:j.categories,saved:j.saved,warning:j.warning||"",products:j.products.map(p=>({...p,variants:p.variants.map(v=>({...v,price:pounds(v.priceMinor),def:pounds(v.defaultMinor)}))}))});
    renderMenu();
  }catch(x){if(x.message!=="auth")$("menu").innerHTML=`<p class="lk-alert">${esc(x.message)}</p>`}
}
function menuDirty(){mn.dirty=true;$("menu").querySelector(".ad-savebar")?.classList.add("is-dirty");const s=$("mn-status");if(s)s.textContent="You have unsaved changes.";["mn-save","mn-undo"].forEach(id=>{const b=$(id);if(b)b.disabled=false})}
function renderMenu(){
  $("menu").innerHTML=`${mn.warning?`<p class="ad-warn" style="margin-bottom:1rem">${esc(mn.warning)}</p>`:""}
  <p class="ad-meta" style="margin-bottom:1rem">Change any price (in Egyptian pounds) and press Save. Untick <b>On the menu</b> to show an item as sold out. The menu, cart and checkout use the new prices straight away.</p>
  ${mn.categories.map(c=>{const list=mn.products.map((p,i)=>({p,i})).filter(({p})=>p.category===c.slug);return list.length?`<div class="ad-card" style="margin-top:1rem"><h2 class="ad-h2">${esc(c.name)}</h2>
    <div class="ad-scroll" style="margin-top:.5rem"><table class="ad-table ad-mtable"><thead><tr><th style="white-space:nowrap">On the menu</th><th>Product</th><th>Sizes and prices (EGP)</th></tr></thead><tbody>
    ${list.map(({p,i})=>`<tr class="${p.available?"":"is-off"}"><td class="tight"><label style="display:flex;gap:.4rem;align-items:center"><input type="checkbox" data-p="${i}" data-k="available" ${p.available?"checked":""} style="width:1.2rem;height:1.2rem"> ${p.available?"Yes":"Sold out"}</label></td>
      <td><div style="display:flex;gap:.6rem;align-items:center">${p.image?`<img src="${esc(p.image)}" alt="" width="44" height="44" style="width:44px;height:44px;object-fit:contain;border-radius:.6rem;background:var(--color-cream)">`:""}<b>${esc(p.name)}</b></div></td>
      <td><div style="display:flex;flex-wrap:wrap;align-items:flex-start;gap:.75rem 1.25rem">${p.variants.map((v,j)=>`<label style="display:grid;align-content:start;gap:.25rem;font-size:.85rem;color:var(--color-choco)">${esc(v.label)}<input class="ad-in money" type="number" min="1" step="1" inputmode="decimal" data-p="${i}" data-v="${j}" value="${esc(v.price)}" aria-label="${esc(p.name)}, ${esc(v.label)} price">${v.price!==""&&+v.price!==v.def?`<span class="ad-meta">was ${v.def}</span>`:""}</label>`).join("")}</div></td></tr>`).join("")}
    </tbody></table></div></div>`:""}).join("")}
  ${sheetNote(mn.warning)}
  <div class="ad-savebar ${mn.dirty?"is-dirty":""}"><button type="button" id="mn-save" class="ad-btn dark" ${mn.dirty&&!mn.busy?"":"disabled"}>${mn.busy?"Saving…":"Save changes"}</button>
    <button type="button" id="mn-undo" class="ad-btn" ${mn.dirty&&!mn.busy?"":"disabled"}>Undo changes</button>
    <span id="mn-status" class="ad-meta" role="status">${mn.dirty?"You have unsaved changes.":mn.saved?"Saved "+when(mn.saved.updatedAt)+". The website uses these prices.":"Showing the starting prices. Nothing has been changed here yet."}</span></div>`;
}
$("menu").addEventListener("input",e=>{const t=e.target;if(t.dataset.v==null)return;mn.products[+t.dataset.p].variants[+t.dataset.v].price=t.value;menuDirty()});
$("menu").addEventListener("change",e=>{const t=e.target;if(t.dataset.k==="available"){mn.products[+t.dataset.p].available=t.checked;menuDirty();renderMenu()}});
$("menu").addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.id==="mn-undo")return loadMenu();
  if(b.id!=="mn-save")return;
  mn.busy=true;renderMenu();
  try{
    const products={};mn.products.forEach(p=>{products[p.slug]={available:p.available,variants:Object.fromEntries(p.variants.map(v=>[v.id,v.price]))}});
    await api("menu",{method:"PUT",body:JSON.stringify({products})});
    mn.busy=false;await loadMenu();$("mn-status").textContent="Saved. Customers see the new prices now.";
  }catch(x){mn.busy=false;renderMenu();if(x.message!=="auth"){const s=$("mn-status");s.textContent=x.message;s.style.color="#8c2a1d"}}
});

/* ---------- delivery areas and prices ---------- */
/* Edited here, saved on the server ("settings" tab of the Google Sheet), used by the checkout straight away. Prices are typed in EGP. */
const dl={loaded:false,dirty:false,zones:[],areas:[],freeOver:"",minOrder:"",search:"",warning:"",saved:null,busy:false};
const pounds=m=>m==null?"":+(m/100).toFixed(2);
let newN=0;
async function loadDelivery(){
  $("delivery").innerHTML=`<p class="ad-empty">Loading…</p>`;
  try{
    const j=await api("delivery");
    Object.assign(dl,{loaded:true,dirty:false,warning:j.warning||"",saved:j.saved,freeOver:pounds(j.freeOverMinor),minOrder:pounds(j.minOrderMinor),
      zones:j.zones.map(z=>({id:z.id,name:z.name,nameAr:z.nameAr||"",fee:pounds(z.feeMinor)})),
      areas:j.areas.map(a=>({id:a.id,name:a.name,nameAr:a.nameAr||"",zone:a.zone,fee:pounds(a.feeMinor),active:a.active!==false}))});
    renderDelivery();
  }catch(x){if(x.message!=="auth")$("delivery").innerHTML=`<p class="lk-alert">${esc(x.message)}</p>`}
}
const sheetNote=w=>w&&/script/.test(w)?`<div class="ad-card" style="margin-top:1rem"><h2 class="ad-h2">One-time Google Sheet update</h2><ol class="ad-meta" style="margin-top:.5rem;list-style:decimal;padding-left:1.25rem;line-height:1.7"><li>Open your Google Sheet, then <b>Extensions → Apps Script</b> (الإضافات ← Apps Script).</li><li>Delete the code there, paste the new <b>google-sheet/Code.gs</b> from the website's files and click <b>Save</b>.</li><li><b>Deploy → Manage deployments</b> (نشر ← إدارة عمليات النشر), click the pencil, set <b>Version</b> to <b>New version</b> and click <b>Deploy</b>.</li><li>Come back here and click Save. The web app address doesn't change, so nothing else needs updating.</li></ol></div>`:"";
const zoneName=z=>[z.name,z.nameAr].filter(Boolean).join(" · ")||"New zone";
function markDirty(){dl.dirty=true;$("delivery").querySelector(".ad-savebar")?.classList.add("is-dirty");const s=$("dl-status");if(s)s.textContent="You have unsaved changes.";const b=$("dl-save");if(b)b.disabled=false}
function renderDelivery(){
  const q=dl.search.trim().toLowerCase();
  const zoneOpts=cur=>dl.zones.map(z=>`<option value="${esc(z.id)}" ${z.id===cur?"selected":""}>${esc(zoneName(z))}</option>`).join("");
  const rows=dl.areas.map((a,i)=>({a,i})).filter(({a})=>!q||(a.name+" "+a.nameAr).toLowerCase().includes(q));
  const zf=id=>{const z=dl.zones.find(x=>x.id===id);return z&&z.fee!==""?z.fee:""};
  $("delivery").innerHTML=`
  ${dl.warning?`<p class="ad-warn" style="margin-bottom:1rem">${esc(dl.warning)}</p>`:""}
  <div class="ad-card"><h2 class="ad-h2">Delivery prices</h2>
    <p class="ad-meta" style="margin:.3rem 0 1rem">Every area pays its zone's price, unless you give the area its own price below. All prices are in Egyptian pounds.</p>
    <div class="ad-row"><label>Free delivery from (EGP)<input class="ad-in money" type="number" min="0" step="1" inputmode="decimal" data-g="freeOver" value="${esc(dl.freeOver)}"></label>
    <label>Minimum order (EGP)<input class="ad-in money" type="number" min="0" step="1" inputmode="decimal" data-g="minOrder" value="${esc(dl.minOrder)}"></label></div>
    <p class="ad-meta" style="margin-top:.5rem">Set "Free delivery from" to 0 to never give free delivery.</p></div>

  <div class="ad-card" style="margin-top:1rem"><div class="ad-head"><h2 class="ad-h2">Zones</h2><button type="button" class="ad-btn" data-add="zone">+ Add zone</button></div>
    <div class="ad-scroll" style="margin-top:.75rem"><table class="ad-table"><thead><tr><th>Zone name</th><th>Arabic name</th><th>Delivery price (EGP)</th><th>Areas</th><th></th></tr></thead><tbody>
    ${dl.zones.map((z,i)=>`<tr><td><input class="ad-in" data-t="zones" data-i="${i}" data-k="name" maxlength="60" value="${esc(z.name)}" aria-label="Zone name"></td>
      <td><input class="ad-in" dir="rtl" data-t="zones" data-i="${i}" data-k="nameAr" maxlength="60" value="${esc(z.nameAr)}" aria-label="Arabic zone name"></td>
      <td><input class="ad-in money" type="number" min="0" step="1" inputmode="decimal" data-t="zones" data-i="${i}" data-k="fee" value="${esc(z.fee)}" aria-label="Delivery price for ${esc(zoneName(z))}"></td>
      <td class="tight">${dl.areas.filter(a=>a.zone===z.id).length}</td>
      <td class="tight"><button type="button" class="ad-btn del" data-del="zones" data-i="${i}">Delete</button></td></tr>`).join("")}
    </tbody></table></div></div>

  <div class="ad-card" style="margin-top:1rem"><div class="ad-head"><h2 class="ad-h2">Areas <span class="ad-meta">(${dl.areas.filter(a=>a.active).length} on, ${dl.areas.length} in total)</span></h2>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap"><input id="dl-search" class="ad-in" type="search" placeholder="Search areas" value="${esc(dl.search)}" style="width:13rem" aria-label="Search areas"><button type="button" class="ad-btn" data-add="area">+ Add area</button></div></div>
    <p class="ad-meta" style="margin-top:.5rem">Untick <b>On</b> to stop delivering to an area for now without deleting it. Leave <b>Own price</b> empty to use the zone's price.</p>
    <div class="ad-scroll" style="margin-top:.75rem"><table class="ad-table"><thead><tr><th>On</th><th>Area name</th><th>Arabic name</th><th>Zone</th><th>Own price (EGP)</th><th></th></tr></thead><tbody>
    ${rows.map(({a,i})=>`<tr class="${a.active?"":"is-off"}"><td class="tight"><input type="checkbox" data-t="areas" data-i="${i}" data-k="active" ${a.active?"checked":""} aria-label="Deliver to ${esc(a.name)}" style="width:1.2rem;height:1.2rem"></td>
      <td><input class="ad-in" data-t="areas" data-i="${i}" data-k="name" maxlength="60" value="${esc(a.name)}" aria-label="Area name"></td>
      <td><input class="ad-in" dir="rtl" data-t="areas" data-i="${i}" data-k="nameAr" maxlength="60" value="${esc(a.nameAr)}" aria-label="Arabic area name"></td>
      <td><select class="ad-select" data-t="areas" data-i="${i}" data-k="zone" aria-label="Zone for ${esc(a.name)}">${a.zone?"":`<option value="">Choose a zone</option>`}${zoneOpts(a.zone)}</select></td>
      <td><input class="ad-in money" type="number" min="0" step="1" inputmode="decimal" data-t="areas" data-i="${i}" data-k="fee" value="${esc(a.fee)}" placeholder="${esc(zf(a.zone))}" aria-label="Own delivery price for ${esc(a.name)}"></td>
      <td class="tight"><button type="button" class="ad-btn del" data-del="areas" data-i="${i}">Delete</button></td></tr>`).join("")||`<tr><td colspan="6" class="ad-meta">No areas match.</td></tr>`}
    </tbody></table></div></div>

  ${sheetNote(dl.warning)}

  <div class="ad-savebar ${dl.dirty?"is-dirty":""}"><button type="button" id="dl-save" class="ad-btn dark" ${dl.dirty&&!dl.busy?"":"disabled"}>${dl.busy?"Saving…":"Save changes"}</button>
    <button type="button" id="dl-undo" class="ad-btn" ${dl.dirty&&!dl.busy?"":"disabled"}>Undo changes</button>
    <span id="dl-status" class="ad-meta" role="status">${dl.dirty?"You have unsaved changes.":dl.saved?"Saved "+when(dl.saved.updatedAt)+". The website uses these prices.":"Showing the starting list. Nothing has been changed here yet."}</span></div>`;
}
$("delivery").addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="dl-search"){dl.search=t.value;const pos=t.selectionStart;renderDelivery();const n=$("dl-search");n.focus();n.setSelectionRange(pos,pos);return}
  if(t.dataset.g){dl[t.dataset.g]=t.value;markDirty();return}
  if(!t.dataset.t||t.type==="checkbox"||t.tagName==="SELECT")return;
  dl[t.dataset.t][+t.dataset.i][t.dataset.k]=t.value;markDirty();
});
$("delivery").addEventListener("change",e=>{
  const t=e.target;if(!t.dataset.t)return;
  const row=dl[t.dataset.t][+t.dataset.i];
  if(t.type==="checkbox"){row.active=t.checked;markDirty();renderDelivery()}
  else if(t.tagName==="SELECT"){row.zone=t.value;markDirty();renderDelivery()}
  else if(t.dataset.k==="name"&&t.dataset.t==="zones")renderDelivery(); // zone names appear in the area dropdowns
});
$("delivery").addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.add==="zone"){dl.zones.push({id:"new-"+(++newN),name:"",nameAr:"",fee:""});markDirty();renderDelivery();const ins=$("delivery").querySelectorAll('[data-t="zones"][data-k="name"]');ins[ins.length-1].focus();return}
  if(b.dataset.add==="area"){dl.search="";dl.areas.unshift({id:"new-"+(++newN),name:"",nameAr:"",zone:dl.zones[0]?dl.zones[0].id:"",fee:"",active:true});markDirty();renderDelivery();$("delivery").querySelector('[data-t="areas"][data-k="name"]').focus();return}
  if(b.dataset.del){
    const i=+b.dataset.i,list=dl[b.dataset.del],item=list[i];
    if(b.dataset.del==="zones"){const n=dl.areas.filter(a=>a.zone===item.id).length;if(n){$("dl-status").textContent=`Move or delete the ${n} area${n>1?"s":""} in ${zoneName(item)} first.`;return}}
    if(b.dataset.confirm!=="1"){b.dataset.confirm="1";b.textContent="Sure?";setTimeout(()=>{if(b.isConnected){b.dataset.confirm="";b.textContent="Delete"}},4000);return}
    list.splice(i,1);markDirty();renderDelivery();return}
  if(b.id==="dl-undo"){loadDelivery();return}
  if(b.id==="dl-save"){
    dl.busy=true;renderDelivery();
    try{
      const body={freeOver:dl.freeOver,minOrder:dl.minOrder,zones:dl.zones.map(z=>({id:z.id,name:z.name,nameAr:z.nameAr,fee:z.fee})),areas:dl.areas.map(a=>({id:a.id,name:a.name,nameAr:a.nameAr,zone:a.zone,fee:a.fee===""?null:a.fee,active:a.active}))};
      const j=await api("delivery",{method:"PUT",body:JSON.stringify(body)});
      dl.busy=false;await loadDelivery();$("dl-status").textContent="Saved. Customers see the new areas and prices at checkout now.";
    }catch(x){dl.busy=false;renderDelivery();if(x.message!=="auth"){$("dl-status").textContent=x.message;$("dl-status").style.color="#8c2a1d";setTimeout(()=>{const s=$("dl-status");if(s)s.style.color=""},6000)}}
  }
});
addEventListener("beforeunload",e=>{if(dl.dirty||mn.dirty){e.preventDefault();e.returnValue=""}});
$("filters").onclick=e=>{const b=e.target.closest("[data-f]");if(b){state.filter=b.dataset.f;render()}};
$("orders").onclick=async e=>{
  const nb=e.target.closest("[data-next]");
  if(nb){nb.disabled=true;try{const j=await api("orders/"+nb.dataset.next,{method:"PATCH",body:JSON.stringify({status:nb.dataset.to})});const i=state.orders.findIndex(o=>o.id===j.order.id);state.orders[i]=j.order;render();err("")}catch(x){if(x.message!=="auth")err(x.message);nb.disabled=false}return}
  const r=e.target.closest("tr[data-open]");
  if(r&&!e.target.closest("a,select")){state.open=state.open===r.dataset.open?null:r.dataset.open;render()}
};
$("orders").onchange=async e=>{const s=e.target.closest("[data-status]");if(!s)return;s.disabled=true;
  try{const j=await api("orders/"+s.dataset.status,{method:"PATCH",body:JSON.stringify({status:s.value})});const i=state.orders.findIndex(o=>o.id===j.order.id);state.orders[i]=j.order;render();err("")}catch(x){if(x.message!=="auth")err(x.message);s.disabled=false}};
$("messages").onclick=async e=>{const b=e.target.closest("[data-read]");if(!b)return;
  try{const j=await api("messages/"+b.dataset.read,{method:"PATCH",body:JSON.stringify({read:b.dataset.v==="true"})});const i=state.messages.findIndex(m=>m.id===j.message.id);state.messages[i]=j.message;render()}catch(x){if(x.message!=="auth")err(x.message)}};
if(!/^https?:$/.test(location.protocol)){err("The dashboard needs the server. Run: node server.js, then open http://localhost:3000/admin.html");}
else{
  fetch("api/admin/me").then(async r=>{if(r.status===503){const j=await r.json();err(j.error)}else if(r.ok)load();else show("login")}).catch(()=>err("Can't reach the server."));
  setInterval(()=>{if(!$("app").hidden&&!document.hidden&&!document.querySelector("select:focus"))load()},30000);
}
})();
