export function readiness(items){if(!items.length)return 0;const done=items.filter(i=>i.status==='done').length;return Math.round(done/items.length*100)}
export function missing(items){return items.filter(i=>i.status!=='done')}
export function fmtDue(iso){const d=new Date(iso);if(isNaN(d))return String(iso);
 return d.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true})+' IST'}
export function relDue(iso,now=new Date()){const ms=new Date(iso)-now;if(isNaN(ms))return'';
 const abs=Math.abs(ms),h=Math.floor(abs/36e5),d=Math.floor(h/24);
 const s=d>=1?`${d}d ${h%24}h`:`${h}h ${Math.floor(abs%36e5/6e4)}m`;
 return ms>=0?`in ${s}`:`${s} overdue`}
export function answerQuestion(q,deadlines,now=new Date()){
 const hindi=/kya|bacha|kab|hai|batao/i.test(q||'');
 const sorted=[...deadlines].sort((a,b)=>new Date(a.due)-new Date(b.due));
 if(!sorted.length)return hindi?'Abhi koi deadline nahi hai.':'No deadlines yet.';
 const lines=sorted.slice(0,3).map(d=>{const m=missing(d.items||[]);
  return `${d.title}, due ${fmtDue(d.due)} (${relDue(d.due,now)}), ${readiness(d.items||[])}% ready, ${m.length} missing${m.length?': '+m.map(x=>x.label).join(', '):''}`});
 return (hindi?'Sabse pehle ye bacha hai. ':'Here is what is left. ')+lines.join('. ')+'.'}
export function keyEnvNames(env=process.env){return Object.keys(env).filter(k=>/(KEY|TOKEN|SECRET|PASSWORD)/i.test(k)).sort()}
export function parseRepo(url){const m=String(url||'').match(/github\.com\/([\w.-]+)\/([\w.-]+)/);return m?{owner:m[1],repo:m[2].replace(/\.git$/,'')}:null}
export function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
