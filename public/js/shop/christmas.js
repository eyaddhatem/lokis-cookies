/* Christmas: the gingerbread house home page, box offers, string lights and snow.
   It all shows only while the "christmas-boxes" category is on the menu (see "lastDay" in js/catalog.js). */
const XMAS="christmas-boxes";
const christmasOn=()=>!!CAT(XMAS);

/* drawings: each stands on y=0 with its middle at x=0 */
const christmasScene=(()=>{
  const at=(x,y,s,g)=>`<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  const snowman=`<ellipse cy="2" rx="105" ry="13" fill="#0002"/>
 <g class="xm-sway" style="transform-origin:0% 100%"><path d="M66-165 122-222M104-204l2-24M112-212l25-4" stroke="#6b4226" stroke-width="8" stroke-linecap="round" fill="none"/></g>
 <path d="M-66-160-122-128M-104-138l-24-8M-108-135l-10 20" stroke="#6b4226" stroke-width="8" stroke-linecap="round" fill="none"/>
 <circle cy="-74" r="84" fill="#fff"/><path d="M-60-15A84 84 0 0 0 82-92 95 95 0 0 1-60-15" fill="#cfe3ee"/>
 <circle cy="-182" r="62" fill="#fff"/><path d="M-40-135A62 62 0 0 0 61-192 74 74 0 0 1-40-135" fill="#cfe3ee"/>
 <circle cy="-268" r="50" fill="#fff"/><path d="M-30-228A50 50 0 0 0 49-276 60 60 0 0 1-30-228" fill="#cfe3ee"/>
 <g fill="#3a221a"><circle cx="-17" cy="-278" r="6.5"/><circle cx="19" cy="-278" r="6.5"/><circle cy="-180" r="7"/><circle cy="-155" r="7"/><circle cy="-92" r="7"/></g>
 <path d="M-20-250q20 17 40 0" fill="none" stroke="#3a221a" stroke-width="5" stroke-linecap="round"/><path d="M0-274 48-261 0-256z" fill="#f08a24"/>
 <g fill="#f6b2a8"><circle cx="-31" cy="-259" r="8"/><circle cx="34" cy="-250" r="7"/></g>
 <path d="M-46-232Q0-206 46-232L50-212Q0-184-50-212z" fill="#c8322b"/><path d="M18-206l26-8 12 62-28 5z" fill="#a8231e"/><path d="M27-160l28-5" stroke="#fff" stroke-width="5"/>
 <path d="M-62-306H62v12H-62z" fill="#2d1b16"/><path d="M-39-372H39v68H-39z" fill="#2d1b16"/><path d="M-39-326H39v16H-39z" fill="#c8322b"/><circle cx="24" cy="-320" r="7" fill="#2f8a4e"/><circle cx="33" cy="-314" r="5" fill="#ffd257"/>`;
  const ginger=(bow="#c8322b")=>`<g class="xm-hop"><path d="M0-206a43 43 0 0 1 34 69q10 8 20 5l24-8a19 19 0 0 1 12 36l-39 13q-8 3-5 12l22 48a22 22 0 0 1-41 17L6-44q-6-9-12 0l-21 30a22 22 0 0 1-41-17l22-48q3-9-5-12l-39-13a19 19 0 0 1 12-36l24 8q10 3 20-5a43 43 0 0 1 34-69z" fill="#b8692e" stroke="#94501f" stroke-width="4"/>
 <g fill="none" stroke="#fffaf3" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M-82-116l7-10 5 13 8-10M82-116l-7-10-5 13-8-10M-58-31l11 1 4 9 10 0M58-31l-11 1-4 9-10 0M-17-150q17 15 34 0"/></g>
 <circle cx="-15" cy="-168" r="5" fill="#3a1f17"/><circle cx="15" cy="-168" r="5" fill="#3a1f17"/><circle cx="-26" cy="-156" r="6" fill="#e58a6c"/><circle cx="26" cy="-156" r="6" fill="#e58a6c"/>
 <path d="M0-124-20-134v20zM0-124 20-134v20z" fill="${bow}"/><circle cy="-124" r="6" fill="#ffd257"/><circle cy="-98" r="6" fill="#fffaf3"/><circle cy="-78" r="6" fill="#fffaf3"/></g>`;
  const tree=`<path d="M-12-30H12V0H-12z" fill="#6b4226"/><path d="M0-130 78-26H-78z" fill="#1c5a40"/><path d="M0-186 62-86H-62z" fill="#247050"/><path d="M0-240 45-148H-45z" fill="#2f8a62"/><path d="M0-240 22-195Q8-203 0-192-10-204-22-195zM-62-86q14-3 20-15 20 16 42 3 22 13 42-3 6 12 20 15L45-114H-45z" fill="#fff"/>${[[-20,-160],[18,-150],[-34,-60],[8,-70],[42,-44],[-4,-112]].map(([x,y],i)=>`<circle class="xm-bulb" style="--c:${["#ffd257","#ff6b5e","#8fe0ff"][i%3]};animation-delay:${-i*.5}s" cx="${x}" cy="${y}" r="6" fill="${["#ffd257","#ff6b5e","#8fe0ff"][i%3]}"/>`).join("")}`;
  const cane=`<path d="M0 0V-120a26 26 0 0 1 52 0v10" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/><path d="M0 0V-120a26 26 0 0 1 52 0v10" fill="none" stroke="#d4342c" stroke-width="18" stroke-dasharray="15 17"/>`;
  const gum=["#ff6b5e","#ffd257","#5cc48a","#8fd4f5","#ff9ec0"];
  const house=`<path d="M100-300h40v90h-40z" fill="#9a5524"/><path d="M92-308h56v18q-8 14-16 0-8 18-18 0-10 12-22 0z" fill="#fff"/>
 <path d="M-160-190 0-330 160-190V0H-160z" fill="#b8692e"/>
 <path d="M0-362 206-176 184-152 0-316-184-152-206-176z" fill="#fffaf3" stroke="#fffaf3" stroke-width="10" stroke-linejoin="round"/>
 ${[-180,-150,-120,-90,-60,-30,30,60,90,120,150,180].map((x,i)=>`<circle class="xm-bulb" style="--c:${gum[i%5]};animation-delay:${-i*.4}s" cx="${x}" cy="${-340+Math.abs(x)*.9}" r="10" fill="${gum[i%5]}"/>`).join("")}<circle cy="-346" r="14" fill="#d4342c"/>
 ${[-172,-136,-100,-64,64,100,136,172].map(x=>`<path d="M${x-9} ${-296+Math.abs(x)*.88}v18a9 9 0 0 0 18 0v-18z" fill="#fffaf3"/>`).join("")}
 <path d="M-46 0V-96a46 46 0 0 1 92 0V0z" fill="#fffaf3"/><path d="M-36 0V-94a36 36 0 0 1 72 0V0z" fill="#8f1d22"/><circle cx="22" cy="-52" r="6" fill="#ffd257"/>
 ${[-106,106].map(x=>`<rect x="${x-34}" y="-138" width="68" height="68" rx="10" fill="#ffd257" stroke="#fffaf3" stroke-width="9"/><path d="M${x}-138v68M${x-34}-104h68" stroke="#fffaf3" stroke-width="6"/><path d="M${x-44}-62h88" stroke="#fffaf3" stroke-width="12" stroke-linecap="round"/>`).join("")}
 <circle cy="-216" r="25" fill="#ffd257" stroke="#fffaf3" stroke-width="9"/><path d="M-160 0H160" stroke="#fffaf3" stroke-width="14" stroke-linecap="round" stroke-dasharray="1 26"/>`;
  return `<svg viewBox="0 0 1060 450" role="img" aria-label="A gingerbread house covered in lights, with gingerbread people, Loki and a snowman">${at(120,390,1.1,tree)}${at(940,390,1.1,tree)}${at(530,415,1.08,house)}${at(262,436,.9,ginger("#2f8a4e"))}${at(800,440,.8,snowman)}${at(405,444,.62,ginger())}<image href="images/loki-giggle.webp" x="572" y="281" width="165" height="165"/>${at(345,440,.7,cane)}</svg>`;
})();
const christmasLights=()=>{
  const c=["#ffd257","#ff5a4d","#58d68d","#6fd0ff"];
  return `<div class="xm-lights" aria-hidden="true">${Array.from({length:16},(_,i)=>`<svg viewBox="0 0 180 58"><path d="M0 7Q90 52 180 7" fill="none" stroke="#1d3326" stroke-width="3"/>${[[22,17],[67,28],[113,28],[158,17]].map(([x,y],j)=>`<rect x="${x-4}" y="${y-2}" width="8" height="8" fill="#1d3326"/><ellipse class="xm-bulb" style="--c:${c[j]};animation-delay:${-((i*4+j)%7)*.35}s" cx="${x}" cy="${y+15}" rx="8" ry="11" fill="${c[j]}"/>`).join("")}</svg>`).join("")}</div>`;
};

/* What the things in a box cost one by one, at today's menu prices (the dashboard can change them). */
const boughtApart=p=>p.contents.reduce((s,c)=>{const v=P(c.slug)?.variants.find(x=>x.id===c.variant);return s+(v?v.priceMinor*c.qty:0)},0);
const ICING='<svg class="xm-icing" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true"><path fill="#fff7ed" d="M0 0H300V12q-10 18-22 4-12-10-24 6-14 16-28 0-14-14-30 2-16 14-30-2-14-14-28 4-16 16-30-2-14-12-28 2-16 14-30-2-14-12-26 4-12 14-24-4z"/></svg>';
function christmasCards(){
  return `<ul class="xm-cards">${DATA.products.filter(p=>p.category===XMAS).map(p=>{
    const v=p.variants[0],apart=boughtApart(p),save=apart-v.priceMinor,free=DLV.freeOverMinor&&v.priceMinor>=DLV.freeOverMinor;
    return `<li class="xm-card">${ICING}<a class="xm-pic" href="#cookie-${p.slug}" tabindex="-1" aria-hidden="true">${p.images.map(im=>`<img src="${esc(im.src)}" alt="" loading="lazy">`).join("")}</a>
    <h3><a href="#cookie-${p.slug}">${esc(p.name)}</a></h3><p>${esc(p.description)}</p>
    <p class="xm-price"><b>${egp(v.priceMinor)}</b>${save>0?` <s><span class="sr-only">Bought one by one: </span>${egp(apart)}</s>`:""}</p>
    <p class="xm-save">${[save>0?`Save ${egp(save)}`:"",free?"Free delivery":""].filter(Boolean).join(" · ")}</p>
    ${p.available===false?'<button type="button" disabled>Sold out for now</button>':`<button type="button" data-xmas-add="${p.slug}" aria-label="Add ${esc(p.name)} to cart">Add to cart</button>`}</li>`}).join("")}</ul>`;
}
document.addEventListener("click",e=>{
  if(e.target.closest("[data-xmas-jump]")){document.getElementById("xm-offers").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});return}
  const b=e.target.closest("[data-xmas-add]");if(!b)return;
  const p=P(b.dataset.xmasAdd);if(!p||p.available===false)return;
  addToCart(p.slug,p.variants[0].id,1);toast(`Added ${p.name} to your cart`);openCart();
});

const christmasHome=()=>`<section class="xm-hero" aria-labelledby="xm-h">${christmasLights()}<canvas id="xm-snow" aria-hidden="true"></canvas>
  <svg class="xm-hill" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true"><path fill="#f1d3c4" d="M0 70Q260 0 620 60T1440 30V170H0z"/><path fill="#fff7ed" d="M0 110Q380 40 760 100T1440 85V170H0z"/></svg>
  <div class="xm-copy"><h1 id="xm-h">Christmas at Loki's cookie house</h1><p>Pick a box and share something sweet. Baked fresh and delivered across Alexandria.</p><button type="button" class="xm-go" data-xmas-jump>See the Christmas boxes</button></div>
  <div class="xm-stage">${christmasScene}</div></section>
<section class="py-20 sm:py-24" id="xm-offers" aria-labelledby="xm-boxes">${wrap(`${heading("",'<span id="xm-boxes">Christmas boxes</span>',CAT(XMAS).description)}${christmasCards()}`)}</section>`;

/* Falling snow behind the hero text. Runs only while the hero is on screen; still when the visitor prefers less motion. */
let stopSnow=()=>{};
function startSnow(){
  stopSnow();stopSnow=()=>{};
  const cv=document.getElementById("xm-snow");if(!cv)return;
  const g=cv.getContext("2d"),still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W=0,H=0,flakes=[],text=[],raf=0,last=0;
  const size=()=>{
    const b=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
    if(!b.width)return;
    const fresh=Math.abs(b.width-W)>1;W=b.width;H=b.height;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
    text=[...document.querySelectorAll(".xm-copy h1,.xm-copy p")].map(e=>{const r=e.getBoundingClientRect();return{l:r.left-b.left-9,r:r.right-b.left+9,t:r.top-b.top-9,b:r.bottom-b.top+9}});
    if(fresh)flakes=Array.from({length:Math.min(120,Math.max(45,W/10|0))},(_,i)=>({x:Math.random()*W,y:Math.random()*H,r:i%5?1.5+Math.random()*3:7+Math.random()*6,big:!(i%5),v:.4+Math.random()*.9,p:Math.random()*6}));
    draw(last);
  };
  const draw=t=>{
    g.clearRect(0,0,W,H);g.fillStyle=g.strokeStyle="#fff";g.lineCap="round";g.globalAlpha=.88;g.lineWidth=1.6;
    for(const f of flakes){
      if(text.some(b=>f.x>b.l&&f.x<b.r&&f.y>b.t&&f.y<b.b))continue; // keeps the words easy to read
      if(!f.big){g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill();continue}
      g.save();g.translate(f.x,f.y);g.rotate(f.p+t/3500);g.beginPath();
      for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.moveTo(0,0);g.lineTo(0,-f.r);g.moveTo(-f.r*.28,-f.r*.88);g.lineTo(0,-f.r*.6);g.lineTo(f.r*.28,-f.r*.88)}
      g.stroke();g.restore();
    }
  };
  const tick=t=>{
    const k=Math.min((t-last)/16,3);last=t;
    for(const f of flakes){f.y+=f.v*k;f.x+=Math.sin(t/1400+f.p)*.35*k;if(f.y>H+14){f.y=-14;f.x=Math.random()*W}}
    draw(t);raf=requestAnimationFrame(tick);
  };
  const ro=new ResizeObserver(size);ro.observe(cv);
  const seen=new IntersectionObserver(([e])=>{cancelAnimationFrame(raf);if(e.isIntersecting&&!still)raf=requestAnimationFrame(tick)});seen.observe(cv);
  stopSnow=()=>{cancelAnimationFrame(raf);ro.disconnect();seen.disconnect()};
}
