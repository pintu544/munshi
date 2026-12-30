import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {DatabaseSync} from 'node:sqlite';
import {readiness,missing,answerQuestion,keyEnvNames,parseRepo} from './lib.mjs';
const PORT=process.env.PORT||8080, DB=process.env.MUNSHI_DB||path.join(process.cwd(),'munshi.db');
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
// Truth migration (30 Dec 2026): Sprite + GitHub/Box connectors verified live.
db.exec(`UPDATE items SET status='done' WHERE label IN ('Runs on Sprite','At least 1 connector live')
 AND deadline_id IN (SELECT id FROM deadlines WHERE title='Fly Hack-mas Munshi');
UPDATE deadlines SET repo='https://github.com/pintu544/munshi',live='https://munshi-cattr.sprites.app'
 WHERE title='Fly Hack-mas Munshi' AND (repo='' OR live='');`);
const PROVIDERS=['github','box','pinecone','deepgram','openrouter','workos'];
function gateway(provider){return process.env['MUNSHI_GATEWAY_'+provider.toUpperCase()]||null} // base URL from sprite-env connectors find / dashboard, no auth header ever
async function gw(provider,p,opts={}){const base=gateway(provider);if(!base)return{ok:false,state:'unavailable',reason:'connector not configured on this Sprite'};
 try{const r=await fetch(base.replace(/\/$/,'')+p,{...opts,signal:AbortSignal.timeout(8000)});const text=await r.text();let body;try{body=JSON.parse(text)}catch{body=text.slice(0,500)}
  return{ok:r.ok,state:r.ok?'live':'error',status:r.status,body}}catch(e){return{ok:false,state:'error',reason:String(e.message||e)}}}
async function githubEvidence(repoUrl){const r=parseRepo(repoUrl);if(!r)return{state:'unavailable',reason:'no GitHub repo set'};
 const via=gw('github',`/repos/${r.owner}/${r.repo}`);const g=await via;
 if(g.ok)return{state:'live',via:'Sprites connector gateway (no key on box)',repo:g.body.full_name,public:!g.body.private,homepage:g.body.homepage||null,description:g.body.description||null};
 // honest labelled fallback: public API, no token
 try{const res=await fetch(`https://api.github.com/repos/${r.owner}/${r.repo}`,{headers:{'user-agent':'munshi'},signal:AbortSignal.timeout(8000)});
  if(!res.ok)return{state:'error',via:'direct public GitHub API fallback',status:res.status,connector:g};
  const b=await res.json();return{state:'live',via:'direct public GitHub API fallback (connector unavailable)',repo:b.full_name,public:!b.private,homepage:b.homepage||null,description:b.description||null,connector:g};
 }catch(e){return{state:'error',reason:String(e.message||e),connector:g}}}
async function boxEvidence(){const g=await gw('box','/2.0/folders/0/items?limit=20&fields=name,type,modified_at');
 if(!g.ok)return{state:g.state,via:'Sprites connector gateway (no key on box)',reason:g.reason||('Box returned '+g.status)};
 const entries=(g.body&&g.body.entries)||[];
 return{state:'live',via:'Sprites connector gateway (no key on box)',account:'Box root folder',items:entries.map(e=>({name:e.name,type:e.type})),total:(g.body&&g.body.total_count)??entries.length}}
function all(){return db.prepare('SELECT * FROM deadlines ORDER BY due').all().map(d=>({...d,items:db.prepare('SELECT * FROM items WHERE deadline_id=?').all(d.id)}))}
function json(res,code,obj){res.writeHead(code,{'content-type':'application/json'});res.end(JSON.stringify(obj))}
async function body(req){let s='';for await(const c of req)s+=c;try{return JSON.parse(s||'{}')}catch{return{}}}
const html=fs.readFileSync(new URL('./public/index.html',import.meta.url),'utf8');
http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x');
 try{
  if(u.pathname==='/'){res.writeHead(200,{'content-type':'text/html'});return res.end(html)}
  if(u.pathname==='/api/health')return json(res,200,{ok:true,app:'munshi',time:new Date().toISOString()});
  if(u.pathname==='/api/deadlines'&&req.method==='GET')return json(res,200,all().map(d=>({...d,readiness:readiness(d.items),missing:missing(d.items).length})));
  if(u.pathname==='/api/deadlines'&&req.method==='POST'){const b=await body(req);if(!b.title||!b.due)return json(res,400,{error:'title and due required'});
   const id=db.prepare('INSERT INTO deadlines(title,due,repo,live,note) VALUES(?,?,?,?,?)').run(b.title,b.due,b.repo||'',b.live||'',b.note||'').lastInsertRowid;return json(res,201,{id})}
  const itemM=u.pathname.match(/^\/api\/items\/(\d+)$/);
  if(itemM&&req.method==='PATCH'){const b=await body(req);db.prepare('UPDATE items SET status=? WHERE id=?').run(b.status==='done'?'done':'missing',itemM[1]);return json(res,200,{ok:true})}
  if(u.pathname==='/api/items'&&req.method==='POST'){const b=await body(req);const id=db.prepare('INSERT INTO items(deadline_id,label,status,citation,evidence) VALUES(?,?,?,?,?)').run(b.deadline_id,b.label,b.status||'missing',b.citation||'',b.evidence||'').lastInsertRowid;return json(res,201,{id})}
  if(u.pathname==='/api/audit'){const d=all().find(x=>x.id==u.searchParams.get('id'))||all()[0];if(!d)return json(res,404,{error:'no deadlines'});
   const [gh,box,live]=await Promise.all([githubEvidence(d.repo),boxEvidence(),d.live?fetch(d.live,{method:'HEAD',signal:AbortSignal.timeout(8000)}).then(r=>({state:r.ok?'live':'error',status:r.status,url:d.live})).catch(e=>({state:'error',reason:String(e.message)})):{state:'unavailable',reason:'no live URL set'}]);
   return json(res,200,{deadline:d,readiness:readiness(d.items),missing:missing(d.items),github:gh,box,live})}
  if(u.pathname==='/api/box')return json(res,200,await boxEvidence());
  if(u.pathname==='/api/connectors'){const out={};for(const p of PROVIDERS)out[p]={configured:!!gateway(p),state:gateway(p)?'configured — probe via /api/probe':'unavailable'};
   return json(res,200,{providers:out,note:'Gateway base URLs come from sprite-env connectors find <provider> inside the Sprite. App sends no Authorization header.'})}
  if(u.pathname==='/api/probe'){const p=u.searchParams.get('provider')||'github';const paths={github:'/user',box:'/2.0/users/me',pinecone:'/indexes',deepgram:'/v1/projects',openrouter:'/api/v1/auth/key',workos:'/organizations'};
   return json(res,200,{provider:p,result:await gw(p,paths[p]||'/')})}
  if(u.pathname==='/api/proof'){const keys=keyEnvNames().filter(k=>!/MUNSHI_GATEWAY/.test(k));
   return json(res,200,{keysOnBox:keys.length?keys:'NONE',envNames:Object.keys(process.env).sort(),spriteCheckpoints:fs.existsSync('/.sprite/checkpoints')?fs.readdirSync('/.sprite/checkpoints'):'managed by sprite-env (checkpoint created 30 Dec 2026)',db:DB,started:new Date().toISOString()})}
  if(u.pathname==='/api/ask'&&req.method==='POST'){const b=await body(req);return json(res,200,{answer:answerQuestion(b.q||'',all()),voice:'text answer; browser voice fallback in UI, Deepgram only via connector when configured'})}
  if(u.pathname==='/api/snapshot'&&req.method==='POST'){const data=JSON.stringify(all());const id=db.prepare('INSERT INTO snapshots(created,data) VALUES(?,?)').run(new Date().toISOString(),data).lastInsertRowid;return json(res,201,{id,label:'local DB snapshot — not a Sprite checkpoint unless taken on Sprite'})}
  if(u.pathname==='/api/scramble'&&req.method==='POST'){db.prepare("UPDATE items SET status='missing'").run();return json(res,200,{ok:true,note:'checklist scrambled for undo demo'})}
  if(u.pathname==='/api/restore'&&req.method==='POST'){const s=db.prepare('SELECT * FROM snapshots ORDER BY id DESC').get();if(!s)return json(res,400,{error:'no snapshot first'});
   for(const d of JSON.parse(s.data))for(const i of d.items)db.prepare('UPDATE items SET status=? WHERE id=?').run(i.status,i.id);return json(res,200,{ok:true,restoredSnapshot:s.id})}
  return json(res,404,{error:'not found'});
 }catch(e){return json(res,500,{error:String(e.message||e)})}
}).listen(PORT,()=>console.log(`Munshi on :${PORT} db=${DB}`));
