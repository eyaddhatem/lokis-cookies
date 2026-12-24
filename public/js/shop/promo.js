/* Promo codes: apply, remove, and drop expired ones. */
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
