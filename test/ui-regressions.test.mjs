import test from 'node:test';import assert from 'node:assert';import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
test('locked checklist ticks are disabled and labelled read-only',()=>{
 assert.match(html,/disabled title="Locked - unlock edits/);
 assert.match(html,/Checklist is read-only while locked/);});
test('failed tick reverts instead of staying checked',()=>{
 assert.match(html,/cb\.checked=!wanted/);assert.match(html,/tick was reverted/);});
test('Ask button resets when the answer lands, before voice playback',()=>{
 const ask=html.indexOf("btn.textContent='Ask Munshi'");
 const speak=html.indexOf("fetch('/api/speak'");
 assert.ok(ask>0&&speak>ask);assert.match(html,/AbortSignal\.timeout\(8000\)/);});
test('Speak button resets on error, end, result, timeout and start failure',()=>{
 assert.match(html,/r\.onerror=\(\)=>\{reset\(\)/);assert.match(html,/r\.onend=reset/);
 assert.match(html,/Listening timed out/);assert.match(html,/Voice input could not start/);});
