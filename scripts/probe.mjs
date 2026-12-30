// Slice 0 probe — run INSIDE the Sprite. No tokens printed, no Authorization sent.
import fs from 'node:fs';import {execSync} from 'node:child_process';
const out={where:fs.existsSync('/.sprite')?'sprite':'not-a-sprite',checkpoints:fs.existsSync('/.sprite/checkpoints')?fs.readdirSync('/.sprite/checkpoints'):null,envNames:Object.keys(process.env).sort()};
try{out.spriteEnv=execSync('sprite-env connectors list 2>&1',{timeout:8000}).toString().slice(0,2000)}catch(e){out.spriteEnv='unavailable: '+String(e.stdout||e.message).slice(0,500)}
for(const base of ['http://sprite.internal/v1/gateway','https://api.sprites.dev/v1/gateway']){
 try{const r=await fetch(base,{signal:AbortSignal.timeout(5000)});out[base]={status:r.status,body:(await r.text()).slice(0,1000)}}catch(e){out[base]={error:String(e.message)}}}
console.log(JSON.stringify(out,null,2));
