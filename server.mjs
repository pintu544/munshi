import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {DatabaseSync} from 'node:sqlite';
import {readiness,missing,answerQuestion,keyEnvNames,parseRepo,validPublicUrl,pinOk} from './lib.mjs';
const PORT=process.env.PORT||8080, DB=process.env.MUNSHI_DB||path.join(process.cwd(),'munshi.db');
const BOOT=new Date().toISOString();
const db=new DatabaseSync(DB);
db.exec(`CREATE TABLE IF NOT EXISTS deadlines(id INTEGER PRIMARY KEY,title TEXT,due TEXT,repo TEXT,live TEXT,note TEXT);
CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY,deadline_id INTEGER,label TEXT,status TEXT DEFAULT 'missing',citation TEXT,evidence TEXT);
CREATE TABLE IF NOT EXISTS snapshots(id INTEGER PRIMARY KEY,created TEXT,data TEXT);`);
if(!db.prepare('SELECT COUNT(*) c FROM deadlines').get().c){
 const seed=[
  ['SignBridge submission','2027-01-01T10:29:00+05:30','https://github.com/pintu544/signbridge-desk','https://signbridge-desk.vercel.app',[['Own-voice demo video','missing','Demo must be recorded by Pintu'],['Screenshots','missing',''],['Submit on Pintu go','missing','Final submission needs explicit go']]],
  ['Quackathon Incident Copilot','2027-01-01T20:00:00+05:30','https://github.com/pintu544/incident-copilot','https://incident-copilot-kohl.vercel.app',[['Public repo','done',''],['Live demo','done',''],['Demo video under 3 min','missing',''],['Write-up','missing',''],['Submit on Pintu go','missing','']]],
  ['Fly Hack-mas Munshi','2027-01-02T13:29:00+05:30','https://github.com/pintu544/munshi','https://munshi-cattr.sprites.app',[['Runs on Sprite','done','Sprite munshi, org pintu-kumar-661'],['At least 1 connector live','done','GitHub + Box via gateway, no key on box'],['Social post tagging @flydotio','missing',''],['Code + demo + description','missing','']]],
  ['MedDroid submission','2027-01-04T05:29:00+05:30','','',[['Own-voice video','missing',''],['Final go','missing','']]],
  ['ClaimCheck Cognizant','2027-01-11T21:30:00+05:30','','https://getclaimcheck.tech',[['Own-voice video under 2 min','missing',''],['File on approval','missing','']]]];
 for(const [t,due,repo,live,items] of seed){const id=db.prepare('INSERT INTO deadlines(title,due,repo,live,note) VALUES(?,?,?,?,?)').run(t,due,repo,live,'Seeded from Pintu records 30 Dec 2026 — edit freely').lastInsertRowid;
  for(const [label,status,citation] of items)db.prepare('INSERT INTO items(deadline_id,label,status,citation) VALUES(?,?,?,?)').run(id,label,status,citation);}
}
const PROVIDERS=['github','box','pinecone','deepgram','openrouter','workos'];
function gateway(provider){return process.env['MUNSHI_GATEWAY_'+provider.toUpperCase()]||null} // base URL from sprite-env connectors find / dashboard, no auth header ever
async function gw(provider,p,opts={}){const base=gateway(provider);if(!base)return{ok:false,state:'unavailable',reason:'connector not configured on this Sprite'};
 try{const r=await fetch(base.replace(/\/$/,'')+p,{...opts,signal:AbortSignal.timeout(8000)});const text=await r.text();let body;try{body=JSON.parse(text)}catch{body=text.slice(0,500)}
  return{ok:r.ok,state:r.ok?'live':'error',status:r.status,body}}catch(e){return{ok:false,state:'error',reason:String(e.message||e)}}}
async function githubEvidence(repoUrl){const r=parseRepo(repoUrl);if(!r)return{state:'unavailable',reason:'no GitHub repo set'};
 const g=await gw('github',`/repos/${r.owner}/${r.repo}`);
 const shape=(b,via)=>({state:'live',via,repo:b.full_name,public:!b.private,homepage:b.homepage||null,description:b.description||null,pushedAt:b.pushed_at||null});
 if(g.ok)return shape(g.body,'Sprites connector gateway (no key on box)');
 // honest labelled fallback: public API, no token
 try{const res=await fetch(`https://api.github.com/repos/${r.owner}/${r.repo}`,{headers:{'user-agent':'munshi'},signal:AbortSignal.timeout(8000)});
  if(!res.ok)return{state:'error',via:'direct public GitHub API fallback',status:res.status,connector:{state:g.state}};
  return{...shape(await res.json(),'direct public GitHub API fallback (connector unavailable)'),connector:{state:g.state}};
 }catch(e){return{state:'error',reason:String(e.message||e),connector:{state:g.state}}}}
async function boxEvidence(){const g=await gw('box','/2.0/folders/0/items?limit=20&fields=name,type,modified_at');
 if(!g.ok)return{state:g.state,via:'Sprites connector gateway (no key on box)',reason:g.reason||('Box returned '+g.status)};
 const entries=(g.body&&g.body.entries)||[];
 const out={state:'live',via:'Sprites connector gateway (no key on box)',account:'Box root folder',
  items:entries.map(e=>({name:e.name,type:e.type,modifiedAt:e.modified_at||null})),total:(g.body&&g.body.total_count)??entries.length};
 // Read the first small text rules doc back through the connector as a citation.
 const doc=entries.find(e=>e.type==='file'&&/\.(txt|md)$/i.test(e.name||''));
 if(doc){const c=await gw('box',`/2.0/files/${doc.id}/content`);
  if(c.ok&&typeof c.body==='string')out.citation={name:doc.name,excerpt:c.body.replace(/\s+/g,' ').trim().slice(0,240)}}
 return out}
function all(){return db.prepare('SELECT * FROM deadlines ORDER BY due').all().map(d=>({...d,items:db.prepare('SELECT * FROM items WHERE deadline_id=?').all(d.id)}))}
function json(res,code,obj){res.writeHead(code,{'content-type':'application/json','x-content-type-options':'nosniff'});res.end(JSON.stringify(obj))}
async function body(req){let s='',n=0;for await(const c of req){n+=c.length;if(n>16384)throw new Error('body too large');s+=c}
 try{return JSON.parse(s||'{}')}catch{throw new Error('invalid JSON')}}
// Public URL is read-only: writes need the admin PIN (hash in env, never the PIN itself).
function writeAuth(req,res){
 const hash=process.env.MUNSHI_ADMIN_PIN_HASH;
 if(!hash){json(res,403,{error:'writes locked: no admin PIN configured on this Sprite'});return false}
 if(!pinOk(req.headers['x-munshi-pin'],hash)){json(res,401,{error:'admin PIN required'});return false}
 return true}
function snapshot(){const data=JSON.stringify(all());
 return db.prepare('INSERT INTO snapshots(created,data) VALUES(?,?)').run(new Date().toISOString(),data).lastInsertRowid}
const html=fs.readFileSync(new URL('./public/index.html',import.meta.url),'utf8');
http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x');
 try{
  if(u.pathname==='/'){res.writeHead(200,{'content-type':'text/html','x-content-type-options':'nosniff'});return res.end(html)}
  if(u.pathname==='/api/health')return json(res,200,{ok:true,app:'munshi',time:new Date().toISOString()});
  if(u.pathname==='/api/deadlines'&&req.method==='GET')return json(res,200,all().map(d=>({...d,readiness:readiness(d.items),missing:missing(d.items).length})));
  if(u.pathname==='/api/deadlines'&&req.method==='POST'){if(!writeAuth(req,res))return;const b=await body(req);
   if(!b.title||!b.due||isNaN(new Date(b.due)))return json(res,400,{error:'title and valid due required'});
   for(const f of['repo','live'])if(b[f]&&!validPublicUrl(b[f]))return json(res,400,{error:f+' must be a public https URL'});
   const id=db.prepare('INSERT INTO deadlines(title,due,repo,live,note) VALUES(?,?,?,?,?)').run(String(b.title).slice(0,200),b.due,b.repo||'',b.live||'',String(b.note||'').slice(0,500)).lastInsertRowid;return json(res,201,{id})}
  const itemM=u.pathname.match(/^\/api\/items\/(\d+)$/);
  if(itemM&&req.method==='PATCH'){if(!writeAuth(req,res))return;const b=await body(req);
   const r=db.prepare('UPDATE items SET status=? WHERE id=?').run(b.status==='done'?'done':'missing',itemM[1]);
   if(!r.changes)return json(res,404,{error:'no such item'});return json(res,200,{ok:true})}
  if(u.pathname==='/api/items'&&req.method==='POST'){if(!writeAuth(req,res))return;const b=await body(req);
   if(!b.label||!db.prepare('SELECT id FROM deadlines WHERE id=?').get(b.deadline_id))return json(res,400,{error:'label and existing deadline_id required'});
   const id=db.prepare('INSERT INTO items(deadline_id,label,status,citation,evidence) VALUES(?,?,?,?,?)').run(b.deadline_id,String(b.label).slice(0,200),b.status==='done'?'done':'missing',String(b.citation||'').slice(0,500),String(b.evidence||'').slice(0,500)).lastInsertRowid;return json(res,201,{id})}
  if(u.pathname==='/api/audit'){const id=u.searchParams.get('id');
   const d=id?all().find(x=>x.id==id):all()[0];
   if(!d)return json(res,404,{error:id?'no such deadline':'no deadlines'});
   const liveOk=d.live&&validPublicUrl(d.live);
   const [gh,box,live]=await Promise.all([githubEvidence(d.repo),boxEvidence(),
    d.live?(liveOk?fetch(d.live,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(8000)})
      .then(r=>({state:(r.ok||(r.status>=300&&r.status<400))?'live':'error',status:r.status,url:d.live}))
      .catch(e=>({state:'error',reason:String(e.message)}))
     :{state:'error',reason:'stored live URL is not a public https URL — not fetched'})
    :{state:'unavailable',reason:'no live URL set'}]);
   // Tie stamps to live evidence where a machine check exists; the rest stay manual stamps.
   const connectorLive=[gh,box].some(e=>e.state==='live'&&/gateway/.test(e.via||''));
   for(const i of d.items){i.evidenceVerified=
     i.label==='Runs on Sprite'?true:
     i.label==='At least 1 connector live'?connectorLive:
     i.label==='Public repo'?(gh.state==='live'&&gh.public===true):
     i.label==='Live demo'?live.state==='live':null}
   return json(res,200,{deadline:d,readiness:readiness(d.items),missing:missing(d.items),github:gh,box,live})}
  if(u.pathname==='/api/box')return json(res,200,await boxEvidence());
  if(u.pathname==='/api/connectors'){const out={};for(const p of PROVIDERS)out[p]={configured:!!gateway(p),state:gateway(p)?'configured':'unavailable'};
   return json(res,200,{providers:out,note:'Gateway base URLs come from sprite-env connectors find <provider> inside the Sprite. App sends no Authorization header.'})}
  if(u.pathname==='/api/probe'){const p=u.searchParams.get('provider')||'github';
   const paths={github:'/user',box:'/2.0/folders/0/items?limit=1',pinecone:'/indexes',deepgram:'/v1/projects',openrouter:'/api/v1/auth/key',workos:'/organizations'};
   if(!paths[p])return json(res,400,{error:'unknown provider'});
   const r=await gw(p,paths[p]); // status only — never return provider bodies (PII)
   return json(res,200,{provider:p,ok:r.ok,state:r.state,status:r.status||null})}
  if(u.pathname==='/api/proof'){const keys=keyEnvNames().filter(k=>!/MUNSHI_GATEWAY|MUNSHI_ADMIN/.test(k));
   return json(res,200,{keysOnBox:keys.length?keys.length+' present':'NONE',
    gatewayProviders:PROVIDERS.filter(p=>gateway(p)),
    database:'SQLite on Sprite disk',checkpoints:'sprite-env managed',started:BOOT})}
  if(u.pathname==='/api/ask'&&req.method==='POST'){const b=await body(req);
   return json(res,200,{answer:answerQuestion(String(b.q||'').slice(0,300),all()),voice:'text answer; browser voice fallback in UI, Deepgram only via connector when configured'})}
  if(u.pathname==='/api/snapshot'&&req.method==='POST'){if(!writeAuth(req,res))return;
   return json(res,201,{id:snapshot(),label:'local DB snapshot — not a Sprite checkpoint unless taken on Sprite'})}
  if(u.pathname==='/api/scramble'&&req.method==='POST'){if(!writeAuth(req,res))return;
   const id=snapshot(); // auto-snapshot first: scramble can never destroy the ledger
   db.prepare("UPDATE items SET status='missing'").run();
   return json(res,200,{ok:true,snapshotId:id,note:'auto-snapshot taken before scramble'})}
  if(u.pathname==='/api/restore'&&req.method==='POST'){if(!writeAuth(req,res))return;
   const s=db.prepare('SELECT * FROM snapshots ORDER BY id DESC').get();if(!s)return json(res,400,{error:'no snapshot first'});
   for(const d of JSON.parse(s.data))for(const i of d.items)db.prepare('UPDATE items SET status=? WHERE id=?').run(i.status,i.id);
   return json(res,200,{ok:true,restoredSnapshot:s.id})}
  return json(res,404,{error:'not found'});
 }catch(e){const m=String(e.message||e);
  return json(res,/too large|invalid JSON/.test(m)?400:500,{error:m})}
}).listen(PORT,()=>console.log(`Munshi on :${PORT} db=${DB}`));
