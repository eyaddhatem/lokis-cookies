/* Page routing, header and menu, forms, and starting the shop. Must load last. */
/* ---------- router ---------- */
const main=document.getElementById("main"), loader=document.getElementById("loader");
const TITLES={home:"Loki's Cookies | A Little Cookie, A Lot of Happiness",cookies:"Our Cookies | Loki's Cookies",about:"About Us | Loki's Cookies",contact:"Contact | Loki's Cookies",checkout:"Checkout | Loki's Cookies"};
const catHash={christmas:"christmas-boxes",classic:"classic","chocolate-lovers":"chocolate-lovers","special-editions":"special-editions",boxes:"cookie-boxes",seasonal:"seasonal"};
let first=true;
function route(){
  const h=(location.hash||"#home").slice(1);
  if(h==="main"){main.focus();return}
  let html,section=h,title;
  if(h==="home"||h===""){html=home();section="home"}
  else if(h==="cookies"||h.startsWith("cookies-")){const f=h.slice(8);filter=catHash[f]||"all";html=cookies();section="cookies"}
  else if(h.startsWith("cookie-")&&P(h.slice(7))){const p=P(h.slice(7));html=product(p);section="cookies";title=p.name+" | Loki's Cookies"}
  else if(h==="about"||h==="contact"){html=h==="about"?about():contact()}
  else if(h==="checkout"){html=checkout();section="";title=TITLES.checkout}
  else if(h.startsWith("order-")){html=orderDone(h.slice(6));section="";title="Order received | Loki's Cookies"}
  else if(h==="cart"){history.replaceState(null,"","#cookies");filter="all";html=cookies();section="cookies";setTimeout(openCart,0)}
  else {html=notFound();section="";title="Not found | Loki's Cookies"}
  document.title=title||TITLES[section]||document.title;
  if(!first){loader.classList.remove("hidden");loader.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:300}).onfinish=()=>loader.classList.add("hidden")}
  main.innerHTML=`<div class="animate-page-in">${christmasOn()&&section!=="home"&&h!=="checkout"?christmasLights():""}${html}</div>`;
  if(!first)window.scrollTo({top:0,behavior:"instant"});
  first=false;
  navs(section); closeMenu(); closeCart(false); reveal(); bind(); bindCheckout(); startSnow();
}
function navs(active){
  const d=NAV.map(([h,l])=>`<li><a href="#${h}" ${active===h?'aria-current="page"':""} class="relative rounded-full px-4 py-2 font-semibold transition-colors ${active===h?"text-choco":"text-choco/70 hover:text-choco"}">${l}<span aria-hidden="true" class="absolute inset-x-4 -bottom-0.5 h-0.5 origin-left rounded-full bg-caramel transition-transform duration-300 ${active===h?"scale-x-100":"scale-x-0"}"></span></a></li>`).join("");
  document.getElementById("nav-d").innerHTML=d;
  document.getElementById("nav-m").innerHTML=NAV.map(([h,l])=>`<li><a href="#${h}" ${active===h?'aria-current="page"':""} class="flex items-center justify-between rounded-2xl px-4 py-4 font-serif text-2xl ${active===h?"bg-cream text-choco":"text-choco/80"}">${l}${ic("arrow",20,"text-caramel")}</a></li>`).join("");
}
let io;
function reveal(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;
  document.documentElement.classList.add("js-ready");
  io&&io.disconnect();
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("is-visible");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px",threshold:.08});
  document.querySelectorAll("[data-reveal]").forEach(el=>io.observe(el));
}

/* ---------- interactions ---------- */
function bind(){
  main.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{const f=b.dataset.filter;const key=Object.keys(catHash).find(k=>catHash[k]===f);history.replaceState(null,"",f==="all"?"#cookies":"#cookies-"+key);filter=f;const y=scrollY;main.innerHTML=`<div>${cookies()}</div>`;scrollTo(0,y);reveal();bind()});
  const p=sel.p, add=document.getElementById("add");
  if(add&&p){
    const upd=()=>{const v=p.variants.find(x=>x.id===sel.v);document.getElementById("wa-prod").href=wa(prodMsg(p,v,sel.q));document.getElementById("qty").textContent=sel.q;document.getElementById("total").textContent=egp(v.priceMinor*sel.q);main.querySelector('[data-q="-1"]').disabled=sel.q<=1;main.querySelector('[data-q="1"]').disabled=sel.q>=20;document.getElementById("notice").innerHTML=""};
    main.querySelectorAll("[data-var]").forEach(l=>{const r=l.querySelector("input");r.onchange=()=>{sel.v=r.value;main.querySelectorAll("[data-var]").forEach(x=>{const on=x.querySelector("input").checked;x.className=x.className.replace(/border-choco bg-cream|border-beige hover:border-caramel/,on?"border-choco bg-cream":"border-beige hover:border-caramel")});upd()}});
    main.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{sel.q=Math.min(20,Math.max(1,sel.q+ +b.dataset.q));upd()});
    main.querySelectorAll("[data-thumb]").forEach(b=>b.onclick=()=>{const i=+b.dataset.thumb;document.getElementById("gal-main").innerHTML=`<div class="animate-page-in">${pimg(p.images[i],"",false)}</div>`;main.querySelectorAll("[data-thumb]").forEach(t=>{const on=+t.dataset.thumb===i;t.setAttribute("aria-pressed",on);t.classList.toggle("ring-caramel",on);t.classList.toggle("ring-transparent",!on);t.classList.toggle("opacity-75",!on)})});
    add.onclick=()=>{const v=p.variants.find(x=>x.id===sel.v);addToCart(p.slug,v.id,sel.q);toast(`Added ${sel.q} × ${p.name} to your cart`);document.getElementById("notice").innerHTML=`<p class="mt-4 text-center text-[0.95rem] text-choco/80">In your cart. <button type="button" data-open-cart class="font-bold text-caramel-deep underline underline-offset-4">View cart</button> or <a href="#checkout" class="font-bold text-caramel-deep underline underline-offset-4">check out</a></p>`;openCart()};
  }
  const form=document.getElementById("cform");
  if(form) form.onsubmit=e=>{
    e.preventDefault();
    const g=id=>document.getElementById("c-"+id), v={name:g("name").value.trim(),contact:g("contact").value.trim(),message:g("message").value.trim()};
    const errs={};
    if(v.name.length<2)errs.name="Please tell us your name.";
    if(!v.contact)errs.contact="Add a phone number or email so we can reply.";
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.contact)&&!/^\+?[0-9\s-]{8,16}$/.test(v.contact))errs.contact="That doesn't look like a valid phone number or email.";
    if(v.message.length<10)errs.message="Your message needs at least 10 characters.";
    ["name","contact","message"].forEach(k=>{const el=g(k),er=g(k+"-err");el.classList.toggle("!border-berry",!!errs[k]);el.setAttribute("aria-invalid",!!errs[k]);if(errs[k]){el.setAttribute("aria-describedby","c-"+k+"-err");er.textContent=errs[k];er.classList.remove("hidden")}else{el.removeAttribute("aria-describedby");er.classList.add("hidden")}});
    const firstErr=Object.keys(errs)[0]; if(firstErr){g(firstErr).focus();return}
    const b=form.querySelector("button[type=submit]"),label=b.innerHTML,topic=g("topic").value,hp=form.elements.website.value;
    const waMsg=`Hi Loki's Cookies! (${topic})\n\n${v.message}\n\n${v.name} · ${v.contact}`;
    const done=sent=>{document.getElementById("form-box").innerHTML=`<div role="status" tabindex="-1" id="c-done" class="rounded-[1.75rem] bg-milk p-8 text-center shadow-soft ring-1 ring-choco/5"><span class="mx-auto grid size-14 place-items-center rounded-full bg-caramel text-cocoa">${ic(sent?"check":"whatsapp",28)}</span><h3 class="mt-5 text-2xl">${sent?`Thanks, ${esc(v.name.split(" ")[0])}!`:"Almost there"}</h3><p class="mx-auto mt-2 max-w-sm text-choco/75">${sent?"Your message is with us. We usually reply the same day, by phone or email.":"You're viewing the site as a local file, so messages can't be sent from here. Send it on WhatsApp instead, it's already written for you."}</p><div class="mt-6 flex flex-wrap justify-center gap-3">${sent?"":btn(wa(waMsg),ic("whatsapp",20)+" Send on WhatsApp","primary","",true)}<a href="#contact" onclick="location.hash='#home';location.hash='#contact';return false" class="${BTN} ${V.secondary}">Write another message</a></div></div>`;document.getElementById("c-done").focus()};
    if(!ONLINE){done(false);return}
    b.disabled=true;b.innerHTML='<span class="size-4 animate-spin rounded-full border-2 border-milk/40 border-t-milk" aria-hidden="true"></span> Sending…';
    const al=document.getElementById("c-alert");al.innerHTML="";
    const fail=msg=>{al.innerHTML=`<p class="font-bold">${esc(msg)}</p><a href="${wa(waMsg)}" target="_blank" rel="noopener noreferrer">${ic("whatsapp",18)} Send it on WhatsApp instead</a>`};
    fetch("api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:v.name,contact:v.contact,topic,message:v.message,website:hp})})
      .then(async r=>{const j=await r.json().catch(()=>({}));if(r.ok)return done(true);if(r.status===422&&j.errors){showErrs(j.errors,"c",["name","contact","message"]);return}fail(j.error||"We couldn't send your message just now.")})
      .catch(()=>fail("We couldn't reach our kitchen. Check your connection and try again."))
      .finally(()=>{if(document.contains(b)){b.disabled=false;b.innerHTML=label}});
  };
}

/* header + menu */
const hdr=document.getElementById("hdr"), mb=document.getElementById("menu-btn"), mm=document.getElementById("mobile-menu");
const setBtn=o=>{mb.innerHTML=ic(o?"close":"menu");mb.setAttribute("aria-expanded",o);mb.setAttribute("aria-label",o?"Close menu":"Open menu")};
let open=false;
function openMenu(){open=true;mm.classList.remove("invisible");mm.setAttribute("aria-hidden","false");document.getElementById("mm-bg").classList.replace("opacity-0","opacity-100");const pn=document.getElementById("mm-panel");pn.classList.remove("-translate-y-3","opacity-0");document.body.style.overflow="hidden";setBtn(true);setTimeout(()=>mm.querySelector("a")?.focus(),50)}
function closeMenu(){if(!open){setBtn(false);return}open=false;mm.setAttribute("aria-hidden","true");document.getElementById("mm-bg").classList.replace("opacity-100","opacity-0");document.getElementById("mm-panel").classList.add("-translate-y-3","opacity-0");document.body.style.overflow="";setBtn(false);setTimeout(()=>{if(!open)mm.classList.add("invisible")},300)}
mb.onclick=()=>open?closeMenu():openMenu();
document.getElementById("mm-bg").onclick=closeMenu;
addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(cartOpen){closeCart();return}if(open){closeMenu();mb.focus()}});
addEventListener("scroll",()=>{const s=scrollY>8;hdr.classList.toggle("bg-cream/90",s);hdr.classList.toggle("backdrop-blur-md",s);hdr.classList.toggle("shadow-[0_8px_24px_-18px_rgb(75_46_36/0.5)]",s);hdr.classList.toggle("bg-cream",!s)},{passive:true});
document.getElementById("announce-x").onclick=()=>document.getElementById("announce").remove();
document.getElementById("ftr").innerHTML=footer();
document.querySelector('a[href="#main"]').onclick=e=>{e.preventDefault();main.focus()};
addEventListener("hashchange",route);
renderCart();
route();

/* Requests start here, once every script has loaded: their replies use functions from all of them. */
if(ONLINE)fetch("api/menu").then(r=>r.ok?r.json():null).then(applyMenu).catch(()=>{});
if(ONLINE)fetch("api/delivery").then(r=>r.ok?r.json():null).then(applyDelivery).catch(()=>{});
if(promo&&ONLINE)fetch("api/promo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:promo.code})}).then(async r=>{if(r.status===422){const j=await r.json().catch(()=>({}));dropPromo(j.error)}else if(r.ok&&promo){const j=await r.json();promo=j.promo;LS.set(PROMO_KEY,promo);refreshPromo()}}).catch(()=>{});
