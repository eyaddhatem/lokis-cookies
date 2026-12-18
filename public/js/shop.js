/* The shop page: menu, cart, checkout, contact form. Needs catalog.js and pricing.js loaded first. */
{
const DATA = window.LOKI_CATALOG;
const SITE = {
  name:"Loki's Cookies", tagline:"Warm Melted Chocolate Treats",
  phone:"+20 155 280 9358", wa:"201552809358", ig:"lokiscookies", /* wa: WhatsApp number in international format, digits only (01552809358 = +20 155 280 9358) */
  address:"Cloud kitchen in Alexandria, Egypt", delivery:"Delivery only, no walk-in shop. We deliver across Alexandria.",
  /* cloud kitchen: the map shows the Alexandria delivery area, not a shop */
  map:{lat:31.2150, lng:29.9550, label:"Alexandria, Egypt"},
  hours:[["Saturday – Thursday","12:00 PM – 11:00 PM"],["Friday","3:00 PM – 11:00 PM"]]
};
const mapEmbed=()=>{const{lat,lng}=SITE.map,dx=0.16,dy=0.08;const bbox=[lng-dx,lat-dy,lng+dx,lat+dy].map(n=>n.toFixed(4)).join("%2C");return `<iframe title="Our delivery area: ${esc(SITE.map.label)}" src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&amp;layer=mapnik" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="display:block;width:100%;height:260px;border:0"></iframe>`};
const NAV=[["home","Home"],["cookies","Our Cookies"],["about","About Us"],["contact","Contact"]];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const egp=m=>"EGP "+(m/100).toLocaleString("en-EG",{maximumFractionDigits:2});
const low=p=>Math.min(...p.variants.map(v=>v.priceMinor));
const wa=msg=>"https://wa.me/"+SITE.wa+(msg?"?text="+encodeURIComponent(msg):"");
const IG="https://instagram.com/"+SITE.ig;
const P=s=>DATA.products.find(p=>p.slug===s);
const CAT=s=>DATA.categories.find(c=>c.slug===s);

const I={
 oven:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 8h18"/><rect x="7" y="11" width="10" height="7" rx="1.5"/><path d="M7 5.5h.01M10 5.5h.01M17 5.5h-3"/>',
 wheat:'<path d="M12 21V8"/><path d="M12 8c0-2.5 1.5-4.5 3.5-5-.2 2.6-1.6 4.4-3.5 5Zm0 0C12 5.5 10.5 3.5 8.5 3c.2 2.6 1.6 4.4 3.5 5Z"/><path d="M12 13c1-2.2 2.8-3.4 5-3.4-.6 2.3-2.5 3.5-5 3.4Zm0 0c-1-2.2-2.8-3.4-5-3.4.6 2.3 2.5 3.5 5 3.4Z"/><path d="M12 18c1-2.2 2.8-3.4 5-3.4-.6 2.3-2.5 3.5-5 3.4Zm0 0c-1-2.2-2.8-3.4-5-3.4.6 2.3 2.5 3.5 5 3.4Z"/>',
 heart:'<path d="M12 20s-7.5-4.6-9-9.4C2 7.4 4.2 4.5 7.3 4.5c2 0 3.5 1.1 4.7 2.8 1.2-1.7 2.7-2.8 4.7-2.8 3.1 0 5.3 2.9 4.3 6.1C19.5 15.4 12 20 12 20Z"/>',
 box:'<path d="M3.5 8 12 3.5 20.5 8v8L12 20.5 3.5 16V8Z"/><path d="M3.5 8 12 12.5 20.5 8M12 12.5v8"/><path d="m7.8 5.7 8.4 4.6"/>',
 cookie:'<path d="M20.9 12.6A9 9 0 1 1 11.4 3.1a3 3 0 0 0 3.7 3.7 3 3 0 0 0 3.6 3.6 3 3 0 0 0 2.2 2.2Z"/><path d="M8.5 9.5h.01M13 15h.01M8 15.5h.01M15.5 11.5h.01" stroke-width="2.6"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', menu:'<path d="M4 7h16M4 12h16M4 17h10"/>', close:'<path d="M6 6l12 12M18 6 6 18"/>',
 bag:'<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
 phone:'<path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4Z"/>',
 pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', minus:'<path d="M6 12h12"/>', plus:'<path d="M12 6v12M6 12h12"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>', chevron:'<path d="m6 9 6 6 6-6"/>',
 instagram:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01" stroke-width="2.6"/>'
};
const WA='<path fill="currentColor" stroke="none" d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.2-.3-.2-.5-.3Z"/>';
const ic=(n,s=24,c="")=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${c}">${n==="whatsapp"?WA:I[n]}</svg>`;
document.querySelectorAll("[data-ic]").forEach(a=>a.insertAdjacentHTML("afterbegin",ic(a.dataset.ic,19)));
{const hi=wa("Hello Loki's Cookies! 🍪");const b=document.getElementById("wa-btn");b.href=hi;b.innerHTML=ic("whatsapp",22);const m=document.getElementById("wa-m");m.href=hi;m.insertAdjacentHTML("afterbegin",ic("whatsapp",19))}

const BTN="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-[0.98rem] font-bold transition-all duration-300 hover:-translate-y-0.5";
const V={primary:"bg-choco text-milk hover:bg-cocoa shadow-soft hover:shadow-lift",secondary:"border-2 border-choco/80 text-choco hover:bg-choco hover:text-milk",caramel:"bg-caramel text-cocoa hover:bg-[#b77a48] shadow-soft",ghost:"text-choco hover:bg-beige/60"};
const btn=(href,label,v="primary",extra="",ext=false)=>`<a href="${href}" class="${BTN} ${V[v]} ${extra}" ${ext?'target="_blank" rel="noopener noreferrer"':""}>${label}</a>`;
const wrap=(c,cls="")=>`<div class="mx-auto w-full max-w-7xl px-5 sm:px-8 ${cls}">${c}</div>`;
const demo=(t,cls="")=>`<p class="inline-flex items-center gap-2 rounded-full bg-beige/70 px-3 py-1 text-[0.8rem] font-semibold text-choco/80 ${cls}"><span aria-hidden="true" class="size-1.5 rounded-full bg-caramel"></span>${t}</p>`;
const heading=(k,t,intro,center)=>`<div data-reveal class="max-w-2xl ${center?"mx-auto text-center":""}">${k?`<p class="mb-3 font-serif text-lg italic text-caramel-deep">${k}</p>`:""}<h2 class="text-[2.1rem] sm:text-5xl">${t}</h2>${intro?`<p class="mt-4 text-lg text-choco/80">${intro}</p>`:""}</div>`;
const badgeTone=b=>b==="Best seller"?"bg-choco text-milk":b==="New"?"bg-berry text-milk":"bg-caramel text-cocoa";
const ILLU="bg-[radial-gradient(circle_at_50%_40%,#f7e7d3,#e8d2b6)]";
const pimg=(im,extra="",zoom=true)=>im.kind==="cutout"?`<div class="lk-cut relative aspect-square overflow-hidden ${extra}"><img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy" class="absolute inset-0 h-full w-full transition-transform duration-700 ease-out ${zoom?"group-hover:scale-[1.05]":""}"></div>`:`<div class="relative aspect-square overflow-hidden ${im.kind==="illustration"?ILLU:"bg-sand"} ${extra}"><img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy" class="absolute inset-0 h-full w-full transition-transform duration-700 ease-out ${im.kind==="illustration"?"object-contain p-[9%]":"object-cover"} ${zoom?"group-hover:scale-[1.05]":""}"></div>`;

function card(p,{sizes=true,cta="Discover",d=0}={}){
  return `<article data-reveal style="--d:${d}ms" class="lk-pcard group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-milk shadow-soft ring-1 ring-choco/5 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift">
  <div class="relative">${pimg(p.images[0])}
    ${p.badge?`<span class="absolute left-4 top-4 inline-flex rounded-full px-3 py-1 text-xs font-bold ${badgeTone(p.badge)}">${p.badge}</span>`:""}
    ${p.available===false?`<span class="absolute right-4 top-4 inline-flex rounded-full bg-milk px-3 py-1 text-xs font-bold text-berry ring-1 ring-berry/30">Sold out</span>`:""}
    ${p.photoPending?`<span class="absolute bottom-3 right-3 rounded-full bg-milk/90 px-2.5 py-1 text-[0.72rem] font-semibold text-choco/70">Photo coming soon</span>`:""}
  </div>
  <div class="flex flex-1 flex-col p-5 sm:p-6">
    <h3 class="text-[1.45rem]"><a href="#cookie-${p.slug}" class="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">${esc(p.name)}</a></h3>
    <p class="mt-1.5 text-[0.98rem] leading-snug text-choco/75">${esc(p.tagline)}</p>
    ${sizes?`<ul class="lk-sizes mt-4 flex flex-wrap gap-1.5" aria-label="Available sizes">${p.variants.map(v=>`<li class="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-choco/80 ring-1 ring-beige">${esc(v.label)}</li>`).join("")}</ul>`:""}
    <div class="mt-auto flex items-end justify-between gap-3 pt-5">
      <p class="whitespace-nowrap leading-tight">${p.variants.length>1?'<span class="block text-xs font-semibold text-choco/60">From</span>':""}<span class="font-serif text-xl font-semibold text-choco">${egp(low(p))}</span></p>
      <span class="lk-cta inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-sm font-bold text-choco transition-colors group-hover:bg-choco group-hover:text-milk"><span class="lk-cta-label">${cta}</span>${ic("arrow",16)}</span>
    </div>
  </div></article>`;
}

function pageHeader(k,t,intro,mascot,alt,extra=""){
  return `<section class="relative overflow-hidden bg-beige/55"><div aria-hidden="true" class="bg-dots absolute inset-0 opacity-50"></div>
  ${wrap(`<div class="animate-fade-up pb-12 sm:pb-16"><p class="font-serif text-lg italic text-caramel-deep">${k}</p><h1 class="mt-3 text-[2.6rem] sm:text-6xl">${t}</h1><p class="mt-5 max-w-2xl text-lg text-choco/80 sm:text-xl">${intro}</p>${extra}</div>
  ${mascot?`<img src="${mascot}" alt="${alt}" class="hidden w-60 animate-fade-up self-end [animation-delay:120ms] md:block lg:w-72">`:""}`,"relative grid items-end gap-6 pt-12 sm:pt-16 md:grid-cols-[1fr_auto]")}</section>`;
}

/* ---------- pages ---------- */
function home(){
  const best=DATA.products.filter(p=>p.bestSeller).slice(0,4);
  const why=[["oven","Freshly baked","Every batch is baked the same day it's delivered, so your cookies arrive soft, warm and fragrant."],["wheat","Quality ingredients","Real butter, real chocolate and simple pantry ingredients. Nothing we wouldn't serve at home."],["heart","Made with love","Small batches, shaped by hand and checked one by one before they leave the kitchen."],["box","Carefully packaged","Sturdy, pretty boxes that keep every cookie in one piece, ready to share or gift."]];
  const reviews=[["The cookie dough pan arrived still warm. We ate the whole thing with spoons before anyone thought to take a photo.","Cookie Dough Pan"],["Ordered a box for my daughter's birthday. The packaging was so cute and every cookie was soft in the middle.","The Loki Box"],["The Kinder cookie is dangerous. I keep telling myself I'll save one for later and it never happens.","Kinder Cookie"]];
  const tiles=[["prod-skillet-a","Cookie dough pan with melted chocolate"],["loki-giggle","Loki giggling with cookie crumbs",1],["prod-sprinkle-b","Birthday cake sprinkle cookies"],["prod-chunk-b","Chocolate chunk cookies, one broken open"],["loki-thumbs","Loki giving a thumbs up",1],["prod-chunk-a","Stacked chocolate cookies"]];
  return `
<section class="relative overflow-hidden">
  <div aria-hidden="true" class="pointer-events-none absolute -right-40 top-10 size-[44rem] rounded-full bg-[radial-gradient(circle,#f3dcc0_0%,transparent_65%)]"></div>
  ${wrap(`<div class="animate-fade-up">
      <p class="inline-flex items-center gap-2 rounded-full bg-milk px-4 py-2 text-sm font-semibold text-choco shadow-soft ring-1 ring-choco/5">${ic("oven",18,"text-caramel-deep")}Baked fresh every single day</p>
      <h1 class="mt-6 text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-[4.4rem]">A Little Cookie,<br>A Lot of <em class="font-medium">Happiness.</em></h1>
      <p class="mt-6 max-w-lg text-lg text-choco/80 sm:text-xl">Thick, gooey, homemade cookies with golden edges and pools of melted chocolate. Baked in small batches and delivered warm, straight from our oven to your door.</p>
      <div class="mt-8 flex flex-wrap gap-3">${btn("#cookies","Explore Our Cookies "+ic("arrow",18),"primary","px-7 text-base")}${btn("#about","Our Story","secondary","px-7 text-base")}</div>
      <dl class="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-beige pt-6">${[["7","signature flavours"],["Daily","fresh batches"],["Warm","on delivery"]].map(([k,v])=>`<div><dt class="sr-only">${v}</dt><dd class="font-serif text-2xl font-semibold text-choco sm:text-3xl">${k}</dd><dd class="text-sm text-choco/65">${v}</dd></div>`).join("")}</dl>
    </div>
    <div class="relative mx-auto w-full max-w-xl animate-fade-up [animation-delay:120ms] lg:max-w-none">
      <div class="relative aspect-[4/4.2] overflow-hidden rounded-[2.5rem] rounded-tr-[9rem] shadow-lift sm:aspect-[4/3.6]">
        <img src="images/prod-skillet-a.webp" alt="A warm cookie dough pan with melted chocolate and white chocolate pieces" class="absolute inset-0 h-full w-full object-cover">
        <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-t from-cocoa/35 via-transparent to-transparent"></div>
      </div>
      <img src="images/loki-bite.webp" alt="Loki, our mascot, biting into a cookie" class="absolute -bottom-8 -left-3 w-[42%] max-w-[15rem] drop-shadow-[0_18px_24px_rgb(45_27_22/0.3)] sm:-left-8">
      <div class="absolute -right-2 top-8 rotate-3 rounded-3xl bg-milk px-5 py-4 shadow-lift sm:-right-6"><p class="text-xs font-bold text-caramel-deep">Out of the oven</p><p class="font-serif text-lg font-semibold leading-tight text-choco">Cookie Dough Pan</p></div>
      <div class="absolute bottom-6 right-5 flex items-center gap-2 rounded-full bg-cocoa/85 px-4 py-2 text-sm font-semibold text-milk backdrop-blur">${ic("heart",16,"text-caramel")}Warm melted chocolate treats</div>
    </div>`,"relative grid items-center gap-12 pb-16 pt-8 sm:pt-12 lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pb-24 lg:pt-14")}
</section>

${wrap(`<a href="#cookies" data-reveal class="group relative block aspect-[16/7] overflow-hidden rounded-[2.5rem] shadow-lift sm:aspect-[3/1]">
  <img src="images/photo-spread-b.webp" alt="Chocolate chunk cookies, a cookie dough pan and birthday cake cookies on a wooden board" class="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-[1.03]">
  <span class="absolute bottom-5 left-5 rounded-full bg-milk/90 px-5 py-2.5 font-semibold text-choco shadow-soft backdrop-blur">See the full menu →</span></a>`)}

<section class="py-20 sm:py-24" aria-labelledby="best-sellers">${wrap(`
  <div class="flex flex-wrap items-end justify-between gap-6">${heading("Most loved",'<span id="best-sellers">Our best sellers</span>',"The cookies our customers come back for again and again.")}
  ${btn("#cookies","View all cookies "+ic("arrow",18),"ghost","px-4")}</div>
  <div class="lk-pgrid mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">${best.map((p,i)=>card(p,{sizes:false,d:i*80})).join("")}</div>
  ${demo("Demo products and prices, to be replaced with the real menu","mt-8")}`)}</section>

<section class="relative overflow-hidden bg-beige/60 py-20 sm:py-28" aria-labelledby="brand-story"><div aria-hidden="true" class="bg-dots absolute inset-0 opacity-60"></div>
${wrap(`<div data-reveal class="relative mx-auto w-full max-w-md"><div class="aspect-square rounded-full bg-cream shadow-lift ring-8 ring-milk/70"></div><img src="images/loki-tray.webp" alt="Loki proudly holding a tray of freshly baked cookies" class="absolute inset-x-[6%] bottom-0 w-[88%]"></div>
  <div>${heading("Meet Loki",'<span id="brand-story">Homemade, the way cookies should be</span>')}
  <div data-reveal class="mt-6 space-y-4 text-lg text-choco/85"><p>Loki's Cookies started in a home kitchen with one simple idea: a cookie should make you smile before you even take a bite. The kind with crisp edges, a soft middle and chocolate that stretches when you break it in half.</p><p>Every batch is still mixed, shaped and baked by hand, in small quantities, so each box tastes like it came straight from a friend's oven. Our little mascot Loki says it best: one bite, and you'll understand.</p></div>
  <div data-reveal class="mt-8">${btn("#about","Read our story "+ic("arrow",18),"secondary")}</div></div>`,"relative grid items-center gap-12 lg:grid-cols-2")}</section>

<section class="py-20 sm:py-28" aria-labelledby="why-us">${wrap(`${heading("Why Loki's",'<span id="why-us">Little details, big difference</span>',"",true)}
  <ul class="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">${why.map(([i,t,x],n)=>`<li data-reveal style="--d:${n*80}ms" class="rounded-[1.75rem] bg-milk p-7 shadow-soft ring-1 ring-choco/5 transition duration-500 hover:-translate-y-1 hover:shadow-lift"><span class="grid size-14 place-items-center rounded-2xl bg-cream text-caramel-deep ring-1 ring-beige">${ic(i,28)}</span><h3 class="mt-6 text-2xl">${t}</h3><p class="mt-2 text-choco/75">${x}</p></li>`).join("")}</ul>`)}</section>

<section class="bg-choco py-20 text-milk sm:py-28" aria-labelledby="testimonials">${wrap(`
  <div data-reveal class="flex flex-wrap items-end justify-between gap-6"><div class="max-w-2xl"><p class="mb-3 font-serif text-lg italic text-caramel">Kind words</p><h2 id="testimonials" class="text-[2.1rem] !text-milk sm:text-5xl">Happy people, empty boxes</h2></div>
  <p class="rounded-full bg-white/10 px-3 py-1 text-[0.8rem] font-semibold text-milk/80">Sample reviews, replace with real customer reviews before launch</p></div>
  <ul class="mt-12 grid gap-6 md:grid-cols-3">${reviews.map(([q,d],i)=>`<li data-reveal style="--d:${i*90}ms" class="flex flex-col rounded-[1.75rem] bg-cocoa/60 p-7 ring-1 ring-white/10"><div class="flex gap-1 text-caramel" aria-label="5 out of 5">${ic("cookie",18).repeat(5)}</div><blockquote class="mt-5 flex-1 font-serif text-xl leading-relaxed text-milk [font-variation-settings:'SOFT'_100]">“${q}”</blockquote><p class="mt-6 text-sm text-milk/65">Sample review · ${d}</p></li>`).join("")}</ul>`)}</section>

<section class="py-20 sm:py-28" aria-labelledby="instagram">${wrap(`
  <div class="flex flex-wrap items-end justify-between gap-6">${heading("@"+SITE.ig,'<span id="instagram">Follow the crumbs</span>',"New flavours, behind-the-scenes bakes and lots of melted chocolate.")}
  ${btn(IG,ic("instagram",20)+" Follow on Instagram","secondary","",true)}</div>
  <ul class="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">${tiles.map(([s,a,il],i)=>`<li data-reveal style="--d:${i*60}ms"><a href="${IG}" target="_blank" rel="noopener noreferrer" class="group relative block aspect-square overflow-hidden rounded-3xl bg-beige"><img src="images/${s}.webp" alt="${a}" loading="lazy" class="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105 ${il?"object-contain p-3":"object-cover"}"><span class="absolute inset-0 grid place-items-center bg-cocoa/0 text-milk opacity-0 transition group-hover:bg-cocoa/40 group-hover:opacity-100">${ic("instagram",30)}</span></a></li>`).join("")}</ul>
  ${demo("Instagram handle is a placeholder","mt-6")}`)}</section>

<section class="pb-20 sm:pb-28" aria-labelledby="promo">${wrap(`<div data-reveal class="relative overflow-hidden rounded-[2.5rem] bg-cocoa px-7 py-12 text-milk sm:px-14 sm:py-16">
  <div aria-hidden="true" class="absolute -right-24 -top-24 size-96 rounded-full bg-caramel/25 blur-2xl"></div>
  <div class="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]"><div><p class="font-serif text-lg italic text-caramel">This week only</p><h2 id="promo" class="mt-2 text-4xl !text-milk sm:text-5xl">${freeHead()}</h2>
  <p class="mt-4 max-w-lg text-lg text-milk/80">Treat the whole family to a Party Box or build your own Loki Box. We'll bring it warm, on us.</p>
  <div class="mt-8 flex flex-wrap items-center gap-4">${btn("#cookies-boxes","Shop cookie boxes "+ic("arrow",18),"caramel")}<span class="text-sm text-milk/60">Demo offer, set real promotions in Phase 3</span></div></div>
  <img src="images/loki-cheer.webp" alt="Loki cheering with a cookie held high" loading="lazy" class="mx-auto w-56 sm:w-72 md:-mb-16 md:w-full md:max-w-xs"></div></div>`)}</section>`;
}

let filter="all";
function cookies(){
  const chips=[["all","All cookies",DATA.products.length],...DATA.categories.map(c=>[c.slug,c.name,DATA.products.filter(p=>p.category===c.slug).length])];
  const cats=filter==="all"?DATA.categories:DATA.categories.filter(c=>c.slug===filter);
  return pageHeader("The menu","Our Cookies","Baked fresh in small batches every day. Pick a favourite, try something new, or fill a box with a little of everything.","images/loki-thumbs.webp","Loki giving a thumbs up while holding a cookie",demo("Sample catalog: names from the brand menu, all prices and details are demo content","mt-6"))+
  wrap(`<div class="sticky top-[4.5rem] z-30 -mx-5 bg-cream/90 px-5 py-3 backdrop-blur-md sm:mx-0 sm:px-0"><div role="group" aria-label="Filter by category" class="noscroll flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
  ${chips.map(([s,l,n])=>`<button type="button" data-filter="${s}" aria-pressed="${filter===s}" class="flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 font-semibold transition ${filter===s?"bg-choco text-milk shadow-soft":"bg-milk text-choco ring-1 ring-beige hover:ring-caramel"}">${l}<span class="text-xs ${filter===s?"text-milk/70":"text-choco/50"}">${n}</span></button>`).join("")}</div></div>
  <div class="mt-8 space-y-16">${cats.map(c=>{const items=DATA.products.filter(p=>p.category===c.slug);return `<section aria-labelledby="cat-${c.slug}"><div class="mb-6 flex flex-wrap items-end justify-between gap-2"><div><h2 id="cat-${c.slug}" class="text-3xl sm:text-4xl">${c.name}</h2><p class="mt-2 max-w-xl text-choco/75">${c.description}</p></div><p class="text-sm font-semibold text-choco/55">${items.length} ${items.length===1?"item":"items"}</p></div>
  <div class="lk-pgrid grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">${items.map((p,i)=>card(p,{cta:"Details",d:i*70})).join("")}</div></section>`}).join("")}</div>`,"pb-24 pt-6");
}

let sel={};
const prodMsg=(p,v,q)=>`Hello Loki's Cookies! 🍪\nI'd like to order:\n${q} × ${p.name} (${v.label}) = ${egp(v.priceMinor*q)}\n\nIs it available?`;
function product(p){
  const c=CAT(p.category); sel={v:p.variants[0].id,q:1,img:0,p};
  const related=[...DATA.products.filter(x=>x.slug!==p.slug&&x.category===p.category),...DATA.products.filter(x=>x.slug!==p.slug&&x.category!==p.category&&x.bestSeller)].slice(0,3);
  const det=(t,body,open)=>`<details class="group py-5" ${open?"open":""}><summary class="flex cursor-pointer list-none items-center justify-between font-bold text-choco [&::-webkit-details-marker]:hidden">${t}${ic("chevron",20,"transition group-open:rotate-180")}</summary>${body}</details>`;
  return wrap(`
  <nav aria-label="Breadcrumb" class="mb-6 text-sm"><ol class="flex flex-wrap items-center gap-2 text-choco/60"><li><a href="#home" class="hover:text-choco">Home</a></li><li aria-hidden="true">/</li><li><a href="#cookies" class="hover:text-choco">Our Cookies</a></li><li aria-hidden="true">/</li><li>${c.name}</li><li aria-hidden="true">/</li><li aria-current="page" class="font-semibold text-choco">${esc(p.name)}</li></ol></nav>
  <div class="grid gap-10 lg:grid-cols-2 lg:gap-14">
    <div class="lg:sticky lg:top-28 lg:self-start"><div class="flex flex-col gap-4"><div id="gal-main" class="overflow-hidden rounded-[2rem] shadow-soft ring-1 ring-choco/5">${pimg(p.images[0],"",false)}</div>
      ${p.images.length>1?`<div role="group" aria-label="${esc(p.name)} photos" class="flex gap-3">${p.images.map((im,i)=>`<button type="button" data-thumb="${i}" aria-pressed="${i===0}" aria-label="Show photo ${i+1} of ${p.images.length}" class="relative size-20 overflow-hidden rounded-2xl ring-2 transition sm:size-24 ${i===0?"ring-caramel":"ring-transparent opacity-75 hover:opacity-100"} ${im.kind==="illustration"?"bg-beige":im.kind==="cutout"?"lk-cut":"bg-sand"}"><img src="${im.src}" alt="" class="absolute inset-0 h-full w-full ${im.kind==="illustration"?"object-contain p-1.5":im.kind==="cutout"?"":"object-cover"}"></button>`).join("")}</div>`:""}</div>
      ${p.photoPending?'<p class="mt-3 text-sm text-choco/60">Illustration shown until the product photo is ready.</p>':""}</div>
    <div class="animate-fade-up">
      <div class="flex flex-wrap items-center gap-2">${p.badge?`<span class="inline-flex rounded-full px-3 py-1 text-xs font-bold ${badgeTone(p.badge)}">${p.badge}</span>`:""}<span class="rounded-full bg-beige/70 px-3 py-1 text-xs font-bold text-choco/80">${c.name}</span></div>
      <h1 class="mt-4 text-[2.6rem] sm:text-6xl">${esc(p.name)}</h1>
      <p class="mt-3 font-serif text-xl italic text-caramel-deep">${esc(p.tagline)}</p>
      <p class="mt-5 text-lg text-choco/85">${esc(p.description)}</p>
      <div class="mt-8 rounded-[1.75rem] bg-milk p-5 shadow-soft ring-1 ring-choco/5 sm:p-7">
        <fieldset><legend class="font-bold text-choco">Choose a size</legend><div class="mt-3 grid gap-2.5 sm:grid-cols-2">${p.variants.map((v,i)=>`<label data-var class="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 transition ${i===0?"border-choco bg-cream":"border-beige hover:border-caramel"}"><span><input type="radio" name="variant" value="${v.id}" ${i===0?"checked":""} class="sr-only"><span class="block font-semibold text-choco">${esc(v.label)}</span>${v.note?`<span class="block text-sm text-choco/65">${esc(v.note)}</span>`:""}</span><span class="font-serif font-semibold text-choco">${egp(v.priceMinor)}</span></label>`).join("")}</div></fieldset>
        <div class="mt-6 flex flex-wrap items-center gap-4"><div><span id="qty-l" class="mb-2 block font-bold text-choco">Quantity</span><div role="group" aria-labelledby="qty-l" class="inline-flex items-center rounded-full border-2 border-beige bg-cream">
          <button type="button" data-q="-1" class="grid size-12 place-items-center rounded-full text-choco hover:bg-beige disabled:opacity-40" aria-label="Decrease quantity" disabled>${ic("minus",20)}</button>
          <output id="qty" aria-live="polite" class="w-10 text-center text-lg font-bold text-choco">1</output>
          <button type="button" data-q="1" class="grid size-12 place-items-center rounded-full text-choco hover:bg-beige disabled:opacity-40" aria-label="Increase quantity">${ic("plus",20)}</button></div></div>
          <div class="ml-auto text-right"><span class="block text-sm text-choco/65">Total</span><span id="total" class="font-serif text-3xl font-semibold text-choco">${egp(p.variants[0].priceMinor)}</span></div></div>
        ${p.available===false?`<button id="add" type="button" class="${BTN} ${V.primary} mt-6 w-full text-base opacity-50" disabled>Sold out for now</button>`:`<button id="add" type="button" class="${BTN} ${V.primary} mt-6 w-full text-base">${ic("bag",20)}Add to cart</button>`}
        <a id="wa-prod" href="${wa(prodMsg(p,p.variants[0],1))}" target="_blank" rel="noopener noreferrer" class="lk-wa-alt mt-3">${ic("whatsapp",20)} Order on WhatsApp</a>
        <div id="notice" aria-live="polite"></div>
      </div>
      <div class="mt-8 divide-y divide-beige rounded-[1.75rem] bg-milk px-6 shadow-soft ring-1 ring-choco/5">
        ${det("Ingredients",`<p class="mt-3 text-choco/80">${p.ingredients.map(esc).join(", ")}.</p>`,true)}
        ${det("Allergens",`<div class="mt-3 space-y-3 text-choco/80"><p><span class="font-semibold text-choco">Contains: </span>${p.allergens.map(esc).join(", ")}.</p><p><span class="font-semibold text-choco">May contain: </span>${p.mayContain.map(esc).join(", ")} (made in a kitchen that handles these).</p></div>`,true)}
        ${det("Storage & freshness",'<p class="mt-3 text-choco/80">Best enjoyed within 3 days. Keep in an airtight container at room temperature, and warm for 10 seconds in the microwave for that fresh-from-the-oven melt.</p>')}
      </div>
      ${demo("Demo ingredients and allergen info, must be confirmed against the real recipes before launch","mt-5")}
    </div></div>`,"pb-20 pt-6 sm:pt-10")+
  `<section class="bg-beige/50 py-20" aria-labelledby="related">${wrap(`${heading("You might also love",'<span id="related">More from the oven</span>')}<div class="lk-pgrid mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${related.map((x,i)=>card(x,{d:i*80})).join("")}</div>`)}</section>`;
}

function about(){
  const ch=[["It started at home","A home oven, a well-loved baking tray and a recipe tested again and again until the edges were crisp and the centre stayed gooey.","loki-think","Loki thinking about the perfect cookie"],["Friends asked for more","Cookies shared with family and friends turned into requests, then into orders. Every box went out with the same care as the first batch.","loki-giggle","Loki laughing with cookie crumbs on her cheeks"],["Loki's Cookies was born","Today we bake fresh every day and deliver warm, happy boxes across the city, still by hand, still in small batches.","loki-wave","Loki waving hello with a cookie in hand"]];
  const ph=[["oven","Fresh, never frozen","We bake to order each day so every cookie reaches you at its best."],["wheat","Honest ingredients","Real butter, real chocolate, real vanilla. If we wouldn't eat it, it doesn't go in."],["heart","Joy in every box","From the first bite to the last crumb, we want our cookies to feel like a hug."]];
  return pageHeader("About Loki's Cookies","Baked with love, shared with happiness","We're a small, homemade cookie brand with a big soft spot for warm, melted chocolate.","images/loki-wave.webp","Loki waving hello",demo("Draft story, edit with the real details before launch","mt-6"))+
  `<section class="py-20 sm:py-28">${wrap(`${heading("How it started","From one tray to a lot of happy people")}<ol class="mt-14 grid gap-6 md:grid-cols-3">${ch.map(([t,x,im,a],i)=>`<li data-reveal style="--d:${i*100}ms" class="overflow-hidden rounded-[1.75rem] bg-milk shadow-soft ring-1 ring-choco/5"><div class="relative aspect-[4/3] bg-[radial-gradient(circle_at_50%_45%,#f7e7d3,#e8d2b6)]"><img src="images/${im}.webp" alt="${a}" loading="lazy" class="absolute inset-0 h-full w-full object-contain p-6"><span class="absolute left-5 top-5 grid size-10 place-items-center rounded-full bg-choco font-serif text-lg text-milk">${i+1}</span></div><div class="p-7"><h3 class="text-2xl">${t}</h3><p class="mt-2 text-choco/75">${x}</p></div></li>`).join("")}</ol>`)}</section>
  <section class="bg-choco py-20 text-milk sm:py-28">${wrap(`<div data-reveal><p class="font-serif text-lg italic text-caramel">Our philosophy</p><h2 class="mt-3 text-4xl !text-milk sm:text-5xl">A cookie should make you smile before the first bite</h2><p class="mt-6 text-lg text-milk/80">We keep things simple: great ingredients, patient baking and a lot of heart. No shortcuts, no compromises on the chocolate.</p></div>
  <ul class="grid gap-4">${ph.map(([i,t,x],n)=>`<li data-reveal style="--d:${n*90}ms" class="flex gap-5 rounded-[1.5rem] bg-cocoa/60 p-6 ring-1 ring-white/10"><span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-caramel text-cocoa">${ic(i,24)}</span><div><h3 class="text-xl !text-milk">${t}</h3><p class="mt-1 text-milk/75">${x}</p></div></li>`).join("")}</ul>`,"grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]")}</section>
  <section class="py-20 sm:py-28">${wrap(`<div data-reveal class="overflow-hidden rounded-[2.5rem] shadow-lift"><img src="images/prod-chunk-b.webp" alt="Chocolate chunk cookies with a gooey, melted centre" loading="lazy" class="aspect-[5/4] w-full object-cover"></div>
  <div>${heading("What makes them special","Crisp edges, gooey centres, real chocolate")}<ul data-reveal class="mt-8 space-y-4">${["Thick, generous cookies, never flat or dry","Chunks of chocolate, not tiny chips, for those melty pools","Dough rested overnight for deeper caramel flavour","Baked the same day they reach you"].map(t=>`<li class="flex gap-3 text-lg text-choco/85"><span class="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-caramel text-cocoa">${ic("check",15)}</span>${t}</li>`).join("")}</ul></div>`,"grid items-center gap-12 lg:grid-cols-2")}</section>
  <section class="bg-beige/55 py-20 sm:py-28">${wrap(`<div>${heading("The people &amp; passion","Meet the hands behind the cookies")}<div data-reveal class="mt-6 space-y-4 text-lg text-choco/85"><p>Behind every box is a small team that genuinely loves baking. We taste every new flavour (many, many times), fuss over every batch and pack each order by hand.</p><p>And then there's Loki, the cookie-loving face of our brand and our toughest critic. If a cookie doesn't get Loki's big smile, it doesn't make the menu.</p></div>
  <div data-reveal class="mt-8 flex flex-wrap gap-3">${btn("#cookies","Taste the difference "+ic("arrow",18))}${btn("#contact","Say hello","secondary")}</div></div>
  <div data-reveal class="grid grid-cols-3 gap-3">${["bite","wink","cheer","thumbs","giggle","tray"].map(n=>`<div class="aspect-square rounded-3xl bg-cream p-2 shadow-soft"><img src="images/loki-${n}.webp" alt="" loading="lazy" class="h-full w-full object-contain"></div>`).join("")}</div>`,"grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]")}</section>`;
}

function contact(){
  const inp="mt-2 w-full rounded-2xl border-2 border-beige bg-cream px-4 py-3 text-base text-cocoa transition focus:border-caramel focus:bg-milk focus:outline-none";
  const row=(icn,t,body,col="text-caramel-deep")=>`<li class="flex gap-4"><span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-cream ${col} ring-1 ring-beige">${ic(icn,20)}</span><div><p class="font-bold text-choco">${t}</p>${body}</div></li>`;
  const field=(id,label,attrs="",tag="input")=>`<div class="${tag==="textarea"||id==="topic"?"sm:col-span-2":""}"><label for="c-${id}" class="font-semibold text-choco">${label}</label>${tag==="textarea"?`<textarea id="c-${id}" rows="5" maxlength="1000" class="${inp} resize-y"></textarea>`:tag==="select"?`<select id="c-${id}" class="${inp}"><option>General question</option><option>Custom or bulk order</option><option>Birthday or event</option><option>Feedback</option></select>`:`<input id="c-${id}" ${attrs} class="${inp}">`}<p id="c-${id}-err" class="mt-1.5 hidden text-sm font-semibold text-berry"></p></div>`;
  return pageHeader("Contact","We'd love to hear from you","Craving cookies, planning a party or just want to say hi? The fastest way to reach us is WhatsApp.","images/loki-wave.webp","Loki waving hello",
    `<div class="mt-8 flex flex-wrap gap-3">${btn(wa("Hi Loki's Cookies! I have a question."),ic("whatsapp",20)+" Chat on WhatsApp","primary","!bg-[#1f7a4d] hover:!bg-[#17603c]",true)}${btn(IG,ic("instagram",20)+" @"+SITE.ig,"secondary","",true)}</div>`)+
  wrap(`<div data-reveal id="form-box"><form id="cform" novalidate class="rounded-[1.75rem] bg-milk p-6 shadow-soft ring-1 ring-choco/5 sm:p-8"><h2 class="text-3xl">Send us a message</h2><p class="mt-2 text-choco/70">Questions, custom orders or events. We usually reply the same day.</p>
    <div class="mt-6 grid gap-5 sm:grid-cols-2">${field("name","Your name",'autocomplete="name"')}${field("contact","Phone or email",'autocomplete="tel" inputmode="email"')}${field("topic","Topic","","select")}${field("message","Message","","textarea")}</div>
    <div class="lk-hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <div id="c-alert" class="lk-alert" role="alert"></div>
    <button type="submit" class="${BTN} ${V.primary} mt-6 w-full sm:w-auto">Send message ${ic("arrow",18)}</button></form></div>
  <aside class="space-y-5" aria-label="Contact details">
    <div data-reveal class="rounded-[1.75rem] bg-milk p-6 shadow-soft ring-1 ring-choco/5 sm:p-7"><ul class="space-y-5">
      ${row("phone","Phone",`<p class="text-choco/80">${SITE.phone}</p>`)}
      ${row("whatsapp","WhatsApp",`<a href="${wa()}" target="_blank" rel="noopener noreferrer" class="text-choco/80 hover:text-choco">${SITE.phone}</a>`,"text-[#1f7a4d]")}
      ${row("instagram","Instagram",`<a href="${IG}" target="_blank" rel="noopener noreferrer" class="text-choco/80 hover:text-choco">@${SITE.ig}</a>`)}
      ${row("pin","Delivery area",`<p class="text-choco/80">${SITE.address}</p><p class="text-sm text-choco/60">${SITE.delivery}</p>`)}</ul></div>
    <div data-reveal class="overflow-hidden rounded-[1.75rem] bg-milk shadow-soft ring-1 ring-choco/5">${mapEmbed()}<a href="https://www.google.com/maps/search/?api=1&query=Alexandria%2C%20Egypt" target="_blank" rel="noopener noreferrer" class="flex items-center gap-2 p-4 font-semibold text-choco hover:text-caramel-deep">${ic("pin",18,"text-caramel")}We deliver across ${esc(SITE.map.label)}</a></div>
    <div data-reveal class="rounded-[1.75rem] bg-choco p-6 text-milk shadow-soft sm:p-7"><div class="flex items-center gap-3">${ic("clock",22,"text-caramel")}<h2 class="text-2xl !text-milk">Business hours</h2></div><dl class="mt-4 divide-y divide-white/10">${SITE.hours.map(([d,t])=>`<div class="flex justify-between gap-4 py-3"><dt class="text-milk/80">${d}</dt><dd class="font-semibold">${t}</dd></div>`).join("")}</dl></div>
    <div data-reveal class="relative overflow-hidden rounded-[1.75rem] bg-beige/70 p-6 sm:p-7"><p class="max-w-[60%] font-serif text-xl text-choco [font-variation-settings:'SOFT'_100]">Custom boxes for birthdays, offices and events, just ask!</p><img src="images/loki-tray.webp" alt="" class="absolute -bottom-6 -right-2 w-36"></div>
    ${demo("Instagram handle and hours are still placeholders")}
  </aside>`,"grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.25fr_1fr]");
}

function notFound(){return wrap(`<img src="images/loki-think.webp" alt="Loki looking puzzled" class="w-48"><h1 class="mt-6 text-5xl">This page got eaten</h1><p class="mt-3 max-w-md text-lg text-choco/75">We looked everywhere, but all we found were crumbs. Let's get you back to the cookies.</p><div class="mt-8 flex flex-wrap justify-center gap-3">${btn("#cookies","Browse cookies")}${btn("#home","Go home","secondary")}</div>`,"grid place-items-center py-24 text-center")}

function footer(){
  const col=(t,items)=>`<div><h2 class="font-sans text-base font-bold !text-milk">${t}</h2><ul class="mt-4 space-y-2.5">${items}</ul></div>`;
  return wrap(`<div><a href="#home" class="inline-flex items-center gap-3"><img src="images/logo-round.webp" alt="" class="size-16"><span class="font-serif text-2xl text-milk [font-variation-settings:'SOFT'_100]">Loki's Cookies</span></a>
    <p class="mt-5 max-w-xs">${SITE.tagline}. Small-batch cookies baked fresh every day and delivered warm to your door.</p>
    <div class="mt-6 flex gap-3"><a href="${IG}" target="_blank" rel="noopener noreferrer" class="grid size-11 place-items-center rounded-full bg-white/10 text-milk transition hover:bg-caramel hover:text-cocoa" aria-label="Instagram">${ic("instagram",20)}</a><a href="${wa("Hi Loki's Cookies!")}" target="_blank" rel="noopener noreferrer" class="grid size-11 place-items-center rounded-full bg-white/10 text-milk transition hover:bg-caramel hover:text-cocoa" aria-label="WhatsApp">${ic("whatsapp",20)}</a></div></div>
    ${col("Explore",NAV.map(([h,l])=>`<li><a href="#${h}" class="hover:text-caramel">${l}</a></li>`).join(""))}
    ${col("Our cookies",DATA.categories.map(c=>`<li><a href="#cookies-${c.slug==="cookie-boxes"?"boxes":c.slug}" class="hover:text-caramel">${c.name}</a></li>`).join(""))}
    ${col("Contact",`<li class="flex gap-3">${ic("phone",20,"mt-0.5 shrink-0 text-caramel")}<span>${SITE.phone}</span></li><li class="flex gap-3">${ic("pin",20,"mt-0.5 shrink-0 text-caramel")}<span>${SITE.address}</span></li><li class="flex gap-3">${ic("clock",20,"mt-0.5 shrink-0 text-caramel")}<span>${SITE.hours.map(([d,t])=>`<span class="block">${d}: ${t}</span>`).join("")}</span></li>`)}`,"grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]")+
  `<div class="border-t border-white/10">${wrap(`<p>© ${new Date().getFullYear()} Loki's Cookies. All rights reserved.</p><p>Instagram handle and hours are placeholders until confirmed.</p>`,"flex flex-col gap-2 py-6 text-sm text-milk/60 sm:flex-row sm:items-center sm:justify-between")}</div>`;
}

/* ---------- Phase 2: cart, checkout, orders ---------- */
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
if(ONLINE)fetch("api/menu").then(r=>r.ok?r.json():null).then(applyMenu).catch(()=>{});
if(ONLINE)fetch("api/delivery").then(r=>r.ok?r.json():null).then(applyDelivery).catch(()=>{});
const quoteNow=(method=co.method,areaId=co.area)=>PR.quote({lines:cartLines(),promos:promo?[promo]:[],method:method==="pickup"?"pickup":"delivery",area:method==="pickup"?null:areaOf(areaId),delivery:DLV});
const promoOff=p=>p.discountType==="fixed"?egp(p.discountValue*100):p.discountValue+"%";
function setCart(next){cart=cleanCart(next);if(!cart.length)promoUI.msg="";LS.set(CART_KEY,cart);renderCart();if(location.hash==="#checkout"){if(cart.length)renderSummary();else route()}}
function addToCart(slug,v,q){const n=cart.map(l=>({...l})),l=n.find(x=>x.slug===slug&&x.v===v);l?l.q=Math.min(20,l.q+q):n.push({slug,v,q});setCart(n);const c=document.getElementById("cart-count");c.classList.remove("bump");void c.offsetWidth;c.classList.add("bump")}
addEventListener("storage",e=>{if(e.key===CART_KEY){cart=cleanCart(LS.get(CART_KEY,[]));renderCart();if(location.hash==="#checkout")cart.length?renderSummary():route()}});

const thumb=(p,extra="")=>{const im=p.images[0];return `<span class="lk-thumb ${im.kind==="illustration"?"is-illu":im.kind==="cutout"?"is-cut":""}"><img src="${esc(im.src)}" alt="" loading="lazy">${extra}</span>`};
const freeBar=s=>{if(!DLV.freeOverMinor)return "";const left=DLV.freeOverMinor-s,pct=Math.min(100,Math.round(s/DLV.freeOverMinor*100));return left>0?`<div class="lk-free"><p>Add <b>${egp(left)}</b> more for free delivery</p><div class="lk-bar" role="progressbar" aria-label="Progress to free delivery" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div></div>`:`<div class="lk-free is-done"><p>${ic("check",17)} You've unlocked free delivery</p><div class="lk-bar" aria-hidden="true"><span style="width:100%"></span></div></div>`};
function promoBox(id){
  const q=quoteNow(), info=promo&&q.promos[0], st=promoUI.msg?` ${promoUI.ok?"is-ok":"is-err"}`:"";
  return `<div class="lk-promo">${promo?`<div class="lk-promo-on"><span>${ic("check",17)}<span><b>${esc(promo.code)}</b> · ${promoOff(promo)} off</span></span><button type="button" class="lk-remove" data-promo-rm aria-label="Remove promo code ${esc(promo.code)}">Remove</button></div>${info&&info.belowMinimum?`<p class="lk-warn">Add ${egp(promo.minimumOrderMinor-q.subtotalMinor)} more to use ${esc(promo.code)}.</p>`:""}`:""}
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

/* delivery calendar, in Egypt time (Africa/Cairo, same clock as Alexandria; the server checks the same rules) */
function cairoNow(){const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:DLV.timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,hour:+p.hour+ +p.minute/60}}
const addDays=(iso,n)=>{const d=new Date(iso+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const slotsFor=(iso,m=co.method)=>{const n=cairoNow(),fri=new Date(iso+"T12:00:00Z").getUTCDay()===5,list=m==="pickup"&&PICK&&Array.isArray(PICK.slots)?PICK.slots:DLV.slots;return list.filter(s=>!(s.notFriday&&fri)&&(iso!==n.date||s.from>=n.hour+DLV.leadHours))};
const deliveryDates=(m=co.method)=>{const t=cairoNow().date,o=[];for(let i=0;i<DLV.daysAhead;i++){const d=addDays(t,i);if(slotsFor(d,m).length)o.push(d)}return o};
const fmtDate=(iso,opt)=>new Date(iso+"T12:00:00Z").toLocaleDateString("en-GB",{...opt,timeZone:"UTC"});
const dayName=iso=>{const t=cairoNow().date;return iso===t?"Today":iso===addDays(t,1)?"Tomorrow":fmtDate(iso,{weekday:"long"})};
const longDate=iso=>`${dayName(iso)==="Today"||dayName(iso)==="Tomorrow"?dayName(iso)+", ":""}${fmtDate(iso,{weekday:"long",day:"numeric",month:"long"})}`;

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

/* promo codes: the server checks the code; the page only shows the result */
function refreshPromo(focusId){renderCart();renderSummary();if(focusId){const el=document.getElementById(focusId);if(el&&el.offsetParent)el.focus()}}
function dropPromo(msg){promo=null;LS.set(PROMO_KEY,null);promoUI.msg=msg||"";promoUI.ok=false;refreshPromo()}
async function applyPromo(raw,inputId,btn){
  const code=String(raw||"").trim().toUpperCase().replace(/\s+/g,"");
  const say=(msg,ok)=>{promoUI.msg=msg;promoUI.ok=ok;refreshPromo(inputId)};
  if(!code)return say("Enter your promo code first.",false);
  if(promo&&promo.code===code){promoUI.draft="";return say("Promo code already applied.",true)}
  if(promo)return say(`Only one promo code can be used per order. Remove ${promo.code} first.`,false);
  if(!ONLINE)return say("Promo codes can only be checked on our live website.",false);
  if(btn){btn.disabled=true;btn.textContent="Checking…"}
  try{
    const r=await fetch("api/promo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code,items:cart.map(l=>({slug:l.slug,variant:l.v,qty:l.q}))})});
    const j=await r.json().catch(()=>({}));
    if(r.ok&&j.promo){promo=j.promo;LS.set(PROMO_KEY,promo);promoUI.draft="";say(j.message,true)}
    else say(j.error||"We couldn't check that code just now. Please try again.",false);
  }catch{say("We couldn't check that code. Check your connection and try again.",false)}
}
document.addEventListener("click",e=>{
  const ap=e.target.closest("[data-promo-apply]");
  if(ap){const inp=ap.parentElement.querySelector("[data-promo-in]");applyPromo(inp.value,inp.id,ap);return}
  const rm=e.target.closest("[data-promo-rm]");
  if(rm){const old=promo&&promo.code;promo=null;LS.set(PROMO_KEY,null);promoUI.msg=old?`Promo code ${old} removed.`:"";promoUI.ok=true;refreshPromo(document.querySelector("#co-promo")?"co-promo":"cart-promo")}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches&&e.target.matches("[data-promo-in]")){e.preventDefault();applyPromo(e.target.value,e.target.id,e.target.parentElement.querySelector("[data-promo-apply]"))}});
document.addEventListener("input",e=>{if(e.target.matches&&e.target.matches("[data-promo-in]"))promoUI.draft=e.target.value});
/* a code saved from an earlier visit is checked again, so an expired one disappears */
if(promo&&(!promo.code||promo.expirationDate&&cairoNow().date>promo.expirationDate))promo=null,LS.set(PROMO_KEY,null);
if(promo&&ONLINE)fetch("api/promo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:promo.code})}).then(async r=>{if(r.status===422){const j=await r.json().catch(()=>({}));dropPromo(j.error)}}).catch(()=>{});

/* confirmation */
/* a placed order written out for WhatsApp: the customer sends it to us with one tap and gets our reply (free, no API) */
function placedText(o){
  const a=o.delivery, pk=a.method==="pickup";
  return [`Hello Loki's Cookies! 🍪 Please confirm my order ${o.number}.`,"",...o.items.map(i=>`• ${i.qty} × ${i.name} (${i.variantLabel}) = ${egp(i.lineMinor)}`),"",
    o.promo&&o.discountMinor?`Promo code ${o.promo.code}: -${egp(o.discountMinor)}`:"",`${pk?"Store pickup":"Delivery"}: ${o.deliveryMinor?egp(o.deliveryMinor):"Free"}`,`Total: ${egp(o.totalMinor)} (${o.paymentLabel})`,"",
    `Name: ${o.customer.name}`,`Phone: ${o.customer.phone}`,pk?`Pickup at: ${a.location||"your pickup point"}`:`Address: ${[a.address,a.details,a.landmark&&"near "+a.landmark,a.areaName].filter(Boolean).join(", ")}`,
    `${pk?"Pickup":"Delivery"} time: ${longDate(a.date)}, ${a.slotLabel}`,o.notes?`Notes: ${o.notes}`:""].filter((x,i,arr)=>x!==""||arr[i-1]!=="").join("\n").trim()}
function orderDone(num){
  const o=LS.get(LAST_KEY,null);
  if(!o||o.number!==num)return wrap(`<img src="images/loki-think.webp" alt="" class="w-48"><h1 class="mt-6 text-4xl sm:text-5xl">We can't show that order here</h1><p class="mt-3 max-w-md text-lg text-choco/75">Order details are only kept on the device that placed the order. If you have a question about an order, message us and we'll help.</p><div class="mt-8 flex flex-wrap justify-center gap-3">${btn(wa(`Hi Loki's Cookies! I have a question about order ${num}.`),ic("whatsapp",20)+" Message us","primary","",true)}${btn("#cookies","Browse cookies","secondary")}</div>`,"grid place-items-center py-24 text-center");
  const first=o.customer.name.split(" ")[0], a=o.delivery, pk=a.method==="pickup";
  return pageHeader("Order received",`Thank you, ${esc(first)}!`,`Your order <span class="lk-ordno">${esc(o.number)}</span> is in. Tap the green button to send it to us on WhatsApp and get your confirmation right away.`,"images/loki-cheer.webp","Loki cheering with a cookie held high",`<div class="mt-8 flex flex-wrap gap-3">${btn(wa(placedText(o)),ic("whatsapp",20)+" Get my confirmation on WhatsApp","primary","!bg-[#1f7a4d] hover:!bg-[#17603c]",true)}${btn("#cookies","Keep browsing","secondary")}</div><p class="lk-small mt-3">Opens WhatsApp with your order written out. Just press send. If you'd rather not, we'll still call or message you on ${esc(o.customer.phone)}.</p>`)+
  wrap(`<div class="lk-stack"><section class="lk-card" aria-labelledby="nx"><h2 id="nx" class="text-3xl">What happens next</h2><ol class="lk-next"><li><b>We confirm your order</b><p>Send us your order on WhatsApp with the green button and we'll reply to confirm. Otherwise someone from our kitchen calls or messages you.</p></li><li><b>We bake it fresh</b><p>Your cookies are mixed, shaped and baked on the day.</p></li>${pk?`<li><b>Pick it up, free</b><p>${esc(longDate(a.date))}, ${esc(a.slotLabel)}, at ${esc(a.location||"our pickup point")}. Pay with ${esc(o.paymentLabel.replace(/ at pickup$/,"").toLowerCase()==="cash"?"cash":o.paymentLabel.replace(/ at pickup$/,""))} when you collect.</p></li>`:`<li><b>Delivered warm</b><p>${esc(longDate(a.date))}, ${esc(a.slotLabel)}. Pay the driver with ${esc(o.paymentLabel.replace(/ on delivery$/,"").toLowerCase()==="cash"?"cash":o.paymentLabel.replace(/ on delivery$/,""))}.</p></li>`}</ol></section>
    <section class="lk-card" aria-labelledby="dd"><h2 id="dd" class="text-3xl">${pk?"Pickup details":"Delivery details"}</h2><dl class="lk-dl">${pk?`<div><dt>Pick up at</dt><dd>${esc(a.location||"")}<br><span class="text-choco/65">We'll send the exact spot on WhatsApp.</span></dd></div>`:`<div><dt>Deliver to</dt><dd>${esc(o.customer.name)}<br>${esc([a.address,a.details].filter(Boolean).join(", "))}<br>${esc(a.areaName)}${a.landmark?`<br><span class="text-choco/65">Near ${esc(a.landmark)}</span>`:""}</dd></div>`}<div><dt>When</dt><dd>${esc(longDate(a.date))}<br>${esc(a.slotLabel)}</dd></div><div><dt>Payment</dt><dd>${esc(o.paymentLabel)}</dd></div><div><dt>Phone</dt><dd>${esc(o.customer.phone)}</dd></div>${o.notes?`<div class="lk-full"><dt>Notes</dt><dd>${esc(o.notes)}</dd></div>`:""}</dl></section></div>
  <aside class="lk-card lk-co-aside" aria-labelledby="os"><h2 id="os" class="text-2xl">Order ${esc(o.number)}</h2><ul class="lk-sum-items">${o.items.map(i=>{const p=P(i.slug);return `<li class="lk-sum-item">${p?thumb(p,`<span class="lk-q">${i.qty}</span>`):'<span></span>'}<p>${esc(i.name)}<small>${i.qty} × ${esc(i.variantLabel)}</small></p><span class="lk-line-total">${egp(i.lineMinor)}</span></li>`}).join("")}</ul>
    <div class="lk-rows"><div><span>Products subtotal</span><span>${egp(o.subtotalMinor)}</span></div>${o.promo&&o.discountMinor?`<div class="lk-disc"><span>Promo code: ${esc(o.promo.code)}<small>Discount: −${promoOff(o.promo)}</small></span><span>−${egp(o.discountMinor)}</span></div>`:""}<div><span>Delivery method</span><span>${pk?"Store pickup":"Home delivery"}</span></div><div><span>${pk?"Pickup fee":"Delivery fee"}</span>${o.deliveryMinor?`<span>${egp(o.deliveryMinor)}</span>`:'<span class="lk-free-tag">Free</span>'}</div><div class="lk-total"><span>Total to pay</span><b>${egp(o.totalMinor)}</b></div></div></aside>`,"lk-co pb-20 pt-6 sm:pt-10");
}
document.addEventListener("click",e=>{if(e.target.closest("[data-open-cart]")){e.preventDefault();openCart()}});

/* ---------- router ---------- */
const main=document.getElementById("main"), loader=document.getElementById("loader");
const TITLES={home:"Loki's Cookies | A Little Cookie, A Lot of Happiness",cookies:"Our Cookies | Loki's Cookies",about:"About Us | Loki's Cookies",contact:"Contact | Loki's Cookies",checkout:"Checkout | Loki's Cookies"};
const catHash={classic:"classic","chocolate-lovers":"chocolate-lovers","special-editions":"special-editions",boxes:"cookie-boxes",seasonal:"seasonal"};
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
  main.innerHTML=`<div class="animate-page-in">${html}</div>`;
  if(!first)window.scrollTo({top:0,behavior:"instant"});
  first=false;
  navs(section); closeMenu(); closeCart(false); reveal(); bind(); bindCheckout();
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
}
