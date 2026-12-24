/* Icons and shared building blocks: buttons, product cards, page headers. */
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
