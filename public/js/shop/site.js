/* Shop details (phone, WhatsApp, hours, map) and small helpers used by every other shop script. */
const DATA = window.LOKI_CATALOG;
/* seasonal products leave the menu after their last day (Egypt date) */
{const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 for(const k of ["products","categories"])DATA[k]=DATA[k].filter(x=>DATA.onMenu(x,today))}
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
