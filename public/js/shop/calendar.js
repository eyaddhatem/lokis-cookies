/* Delivery and pickup days and time slots, in Egypt time. */
/* delivery calendar, in Egypt time (Africa/Cairo, same clock as Alexandria; the server checks the same rules) */
function cairoNow(){const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:DLV.timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,hour:+p.hour+ +p.minute/60}}
const addDays=(iso,n)=>{const d=new Date(iso+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const slotsFor=(iso,m=co.method)=>{const n=cairoNow(),fri=new Date(iso+"T12:00:00Z").getUTCDay()===5,list=m==="pickup"&&PICK&&Array.isArray(PICK.slots)?PICK.slots:DLV.slots;return list.filter(s=>!(s.notFriday&&fri)&&(iso!==n.date||s.from>=n.hour+DLV.leadHours))};
const deliveryDates=(m=co.method)=>{const t=cairoNow().date,o=[];for(let i=0;i<DLV.daysAhead;i++){const d=addDays(t,i);if(slotsFor(d,m).length)o.push(d)}return o};
const fmtDate=(iso,opt)=>new Date(iso+"T12:00:00Z").toLocaleDateString("en-GB",{...opt,timeZone:"UTC"});
const dayName=iso=>{const t=cairoNow().date;return iso===t?"Today":iso===addDays(t,1)?"Tomorrow":fmtDate(iso,{weekday:"long"})};
const longDate=iso=>`${dayName(iso)==="Today"||dayName(iso)==="Tomorrow"?dayName(iso)+", ":""}${fmtDate(iso,{weekday:"long",day:"numeric",month:"long"})}`;
