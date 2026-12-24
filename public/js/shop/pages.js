/* Page content: home, menu, product, about, contact, not found, footer. */
/* ---------- pages ---------- */
function home(){
  const best=DATA.products.filter(p=>p.bestSeller).slice(0,4);
  const why=[["oven","Freshly baked","Every batch is baked the same day it's delivered, so your cookies arrive soft, warm and fragrant."],["wheat","Quality ingredients","Real butter, real chocolate and simple pantry ingredients. Nothing we wouldn't serve at home."],["heart","Made with love","Small batches, shaped by hand and checked one by one before they leave the kitchen."],["box","Carefully packaged","Sturdy, pretty boxes that keep every cookie in one piece, ready to share or gift."]];
  const reviews=[["The cookie dough pan arrived still warm. We ate the whole thing with spoons before anyone thought to take a photo.","Cookie Dough Pan"],["Ordered a box for my daughter's birthday. The packaging was so cute and every cookie was soft in the middle.","The Loki Box"],["The Kinder cookie is dangerous. I keep telling myself I'll save one for later and it never happens.","Kinder Cookie"]];
  const tiles=[["prod-skillet-a","Cookie dough pan with melted chocolate"],["loki-giggle","Loki giggling with cookie crumbs",1],["prod-sprinkle-b","Birthday cake sprinkle cookies"],["prod-chunk-b","Chocolate chunk cookies, one broken open"],["loki-thumbs","Loki giving a thumbs up",1],["prod-chunk-a","Stacked chocolate cookies"]];
  return `${christmasOn()?christmasHome():`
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
</section>`}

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
  ${c.slug===XMAS?christmasCards():`<div class="lk-pgrid grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">${items.map((p,i)=>card(p,{cta:"Details",d:i*70})).join("")}</div>`}</section>`}).join("")}</div>`,"pb-24 pt-6");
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
