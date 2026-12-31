import {createHash,timingSafeEqual} from 'node:crypto';
export function readiness(items){if(!items.length)return 0;const done=items.filter(i=>i.status==='done').length;return Math.round(done/items.length*100)}
export function missing(items){return items.filter(i=>i.status!=='done')}
export function fmtDue(iso){const d=new Date(iso);if(isNaN(d))return String(iso);
 return d.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true})+' IST'}
export function relDue(iso,now=new Date()){const ms=new Date(iso)-now;if(isNaN(ms))return'';
 const abs=Math.abs(ms),h=Math.floor(abs/36e5),d=Math.floor(h/24);
 const s=d>=1?`${d}d ${h%24}h`:`${h}h ${Math.floor(abs%36e5/6e4)}m`;
 return ms>=0?`in ${s}`:`${s} overdue`}
export function isHindi(q){return /[\u0900-\u097F]/.test(q||'')||/\b(kya|bacha|kab|hai|batao|munshi)\b/i.test(q||'')}
export function nextAction(deadlines,now=new Date()){
 const sorted=[...deadlines].sort((a,b)=>new Date(a.due)-new Date(b.due));
 for(const d of sorted){const m=missing(d.items||[]);
  if(m.length)return{title:d.title,due:d.due,rel:relDue(d.due,now),readiness:readiness(d.items||[]),
   action:m[0].label,missingCount:m.length,overdue:new Date(d.due)<now}}
 return null}
export function answerQuestion(q,deadlines,now=new Date()){
 const hindi=isHindi(q);
 const sorted=[...deadlines].sort((a,b)=>new Date(a.due)-new Date(b.due));
 if(!sorted.length)return hindi?'अभी कोई deadline नहीं है।':'No deadlines yet.';
 // Named deadline wins: "signbridge ka kya bacha hai?" answers about SignBridge.
 const words=String(q||'').toLowerCase().split(/[^a-z0-9]+/)
  .filter(w=>w.length>3&&!['munshi','submission','hackathon','kya','bacha','batao'].includes(w));
 const named=sorted.find(d=>words.some(w=>d.title.toLowerCase().includes(w)));
 // "sab / all / total" -> one-line summary of every open deadline.
 if(!named&&/\b(sab|all|total|saare|sare)\b/i.test(q||'')){
  const open=sorted.filter(d=>missing(d.items||[]).length);
  if(hindi)return open.length?`कुल ${open.length} काम बाकी: `+open.map(d=>`${d.title} ${readiness(d.items||[])}% (${missing(d.items||[]).length} बचा)`).join('; ')+'।':'सब तैयार है। कुछ नहीं बचा।';
  return open.length?`${open.length} open: `+open.map(d=>`${d.title} ${readiness(d.items||[])}% (${missing(d.items||[]).length} missing)`).join('; ')+'.':'All ready. Nothing missing.'}
 // Default ask = earliest UNFINISHED deadline, same as nextAction — never a
 // completed earlier row while later work is still missing.
 const d=named||sorted.find(x=>missing(x.items||[]).length)||sorted[0],m=missing(d.items||[]),r=readiness(d.items||[]);
 const late=new Date(d.due)<now;
 if(hindi)return `${late?'देरी हो गई! ':''}${named?'':'सबसे पहले '}${d.title} — ${fmtDue(d.due)} (${relDue(d.due,now)}), ${r}% तैयार। बचा है: ${m.length?m.map(x=>x.label).join(', '):'कुछ नहीं'}।`;
 return `${late?'Overdue! ':''}${named?'':'First up: '}${d.title}, due ${fmtDue(d.due)} (${relDue(d.due,now)}), ${r}% ready. Missing: ${m.length?m.map(x=>x.label).join(', '):'nothing'}.`}
export function keyEnvNames(env=process.env){return Object.keys(env).filter(k=>/(KEY|TOKEN|SECRET|PASSWORD)/i.test(k)).sort()}
export function parseRepo(url){const m=String(url||'').match(/github\.com\/([\w.-]+)\/([\w.-]+)/);return m?{owner:m[1],repo:m[2].replace(/\.git$/,'')}:null}
export function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
// Only public https URLs may be stored/fetched — blocks SSRF to loopback/private hosts.
export function validPublicUrl(url){
 let u;try{u=new URL(String(url))}catch{return false}
 if(u.protocol!=='https:')return false;
 const h=u.hostname.toLowerCase();
 if(h==='localhost'||h.endsWith('.local')||h.endsWith('.internal'))return false;
 if(/^\d+\.\d+\.\d+\.\d+$/.test(h)){const[a,b]=h.split('.').map(Number);
  if(a===10||a===127||a===0||(a===172&&b>=16&&b<=31)||(a===192&&b===168)||(a===169&&b===254))return false}
 if(h.includes(':'))return false; // raw IPv6 literal
 return true}
export function pinHash(pin){return createHash('sha256').update(String(pin)).digest('hex')}
export function pinOk(pin,hash){
 if(!pin||!hash)return false;
 const a=Buffer.from(pinHash(pin)),b=Buffer.from(String(hash).toLowerCase());
 return a.length===b.length&&timingSafeEqual(a,b)}

// Box citation pick: only a rules-like doc whose filename actually matches the
// deadline title may be cited. Zero match -> null (no wrong-document citation).
export function pickBoxDoc(title,entries){
 const kw=String(title||'').toLowerCase().split(/[^a-z0-9]+/)
  .filter(w=>w.length>2&&!['submission','hackathon','munshi','fly','the'].includes(w));
 const docs=(entries||[]).filter(e=>e.type==='file'&&/\.(txt|md)$/i.test(e.name||'')
  &&/(rules|brief|requirements)/i.test(e.name||''));
 const scored=docs.map(e=>({e,n:kw.filter(w=>e.name.toLowerCase().includes(w)).length}))
  .filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
 return scored[0]?.e||null}
// Grounding guard for the OpenRouter brain: a non-"sab" answer must name the
// earliest unfinished deadline; otherwise the rule answer wins.
export function brainAnswerOk(q,deadlines,txt){
 if(!txt||txt.length>600)return false;
 if(/\b(sab|all|total|saare|sare)\b/i.test(q||''))return true;
 const sorted=[...deadlines].sort((a,b)=>new Date(a.due)-new Date(b.due));
 const words=String(q||'').toLowerCase().split(/[^a-z0-9]+/)
  .filter(w=>w.length>3&&!['munshi','submission','hackathon','kya','bacha','batao'].includes(w));
 const target=sorted.find(d=>words.some(w=>d.title.toLowerCase().includes(w)))
  ||sorted.find(d=>missing(d.items||[]).length)||sorted[0];
 if(!target)return false;
 const key=target.title.toLowerCase().split(/[^a-z0-9]+/).find(w=>w.length>3);
 return !!key&&txt.toLowerCase().includes(key)}
// Voice routing: Deepgram Aura model here is English; Devanagari answers use
// the labelled browser Hindi voice instead of garbled English-model audio.
export function voiceFor(text){return /[\u0900-\u097F]/.test(text||'')?'browser-hi':'deepgram'}
