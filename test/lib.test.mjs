import test from 'node:test';import assert from 'node:assert';
import {readiness,missing,answerQuestion,nextAction,parseRepo,keyEnvNames,relDue,fmtDue,esc,validPublicUrl,pinHash,pinOk,isHindi,pickBoxDoc,brainAnswerOk,voiceFor} from '../lib.mjs';
test('readiness',()=>{assert.equal(readiness([{status:'done'},{status:'missing'}]),50);assert.equal(readiness([]),0)});
test('hindi answer short + Devanagari',()=>{const a=answerQuestion('kya bacha hai',[{title:'X',due:'2027-01-01',items:[{label:'video',status:'missing'}]}]);
 assert.match(a,/बचा है/);assert.match(a,/video/);assert.ok(a.split(/\s+/).length<30,a)});
test('devanagari question triggers hindi',()=>{assert.equal(isHindi('क्या बचा है?'),true);
 assert.match(answerQuestion('क्या बचा है?',[{title:'X',due:'2027-01-01',items:[]}]),/तैयार/)});
test('english answer nearest only',()=>{const a=answerQuestion('what is left',[
 {title:'Later',due:'2027-02-01',items:[{label:'b',status:'missing'}]},
 {title:'Soon',due:'2027-01-01',items:[{label:'a',status:'missing'}]}]);
 assert.match(a,/Soon/);assert.doesNotMatch(a,/Later/)});
test('repo parse',()=>{assert.deepEqual(parseRepo('https://github.com/pintu544/incident-copilot'),{owner:'pintu544',repo:'incident-copilot'})});
test('key names only',()=>{assert.deepEqual(keyEnvNames({FOO_KEY:'x',PATH:'/bin'}),['FOO_KEY'])});
test('relative due',()=>{assert.match(relDue('2027-01-02T00:00:00Z',new Date('2027-01-01T00:00:00Z')),/in 1d/);assert.match(relDue('2026-12-31T00:00:00Z',new Date('2027-01-01T00:00:00Z')),/overdue/)});
test('fmt + esc',()=>{assert.match(fmtDue('2027-01-01T10:29:00+05:30'),/IST/);assert.equal(esc('<b>"x"</b>'),'&lt;b&gt;&quot;x&quot;&lt;/b&gt;')});
test('public url guard (SSRF)',()=>{assert.equal(validPublicUrl('https://example.com/x'),true);
 for(const bad of['http://example.com','https://localhost/x','https://127.0.0.1/x','https://10.0.0.5/x',
  'https://192.168.1.1/x','https://169.254.169.254/latest','https://foo.internal/x','not a url'])
  assert.equal(validPublicUrl(bad),false,bad)});
test('pin hash check',()=>{const h=pinHash('123456');assert.equal(pinOk('123456',h),true);
 assert.equal(pinOk('000000',h),false);assert.equal(pinOk('',h),false);assert.equal(pinOk('123456',''),false)});
const DL=[{title:'SignBridge submission',due:'2027-01-01T10:29:00+05:30',items:[{label:'video',status:'missing'}]},
 {title:'Fly Hack-mas Munshi',due:'2027-01-02T13:29:00+05:30',items:[{label:'post',status:'missing'},{label:'sprite',status:'done'}]}];
test('named deadline answer',()=>{const a=answerQuestion('Hack-mas ka kya bacha hai',DL);
 assert.match(a,/Fly Hack-mas/);assert.match(a,/post/);assert.doesNotMatch(a,/video/)});
test('sab summary',()=>{const a=answerQuestion('sab batao',DL);
 assert.match(a,/कुल 2/);assert.match(a,/SignBridge/);assert.match(a,/Hack-mas/)});
test('overdue flagged',()=>{assert.match(answerQuestion('what is left',DL,new Date('2027-02-01')),/Overdue/)});
test('nextAction',()=>{const n=nextAction(DL,new Date('2026-12-30'));
 assert.equal(n.action,'video');assert.equal(n.missingCount,1);assert.equal(n.overdue,false);
 assert.equal(nextAction([{title:'X',due:'2027-01-01',items:[{label:'a',status:'done'}]}]),null)});
test('default munshi ask = nearest, not Hack-mas title match',()=>{const a=answerQuestion('Munshi, kya bacha hai?',DL);assert.match(a,/SignBridge/)});

test('default ask skips completed earliest deadline',()=>{
 const dl=[{title:'Done First',due:'2027-01-01',items:[{label:'a',status:'done'}]},
  {title:'Open Second',due:'2027-01-02',items:[{label:'b',status:'missing'}]}];
 const a=answerQuestion('Munshi, kya bacha hai?',dl);
 assert.match(a,/Open Second/);assert.doesNotMatch(a,/Done First/)});
test('box citation requires a real filename match',()=>{
 const entries=[{name:'fly-hackmas-rules.txt',type:'file',id:'1'},
  {name:'signbridge-requirements.txt',type:'file',id:'2'},
  {name:'munshi-submission-pack.txt',type:'file',id:'3'}];
 assert.equal(pickBoxDoc('Fly Hack-mas Munshi',entries).id,'1');
 assert.equal(pickBoxDoc('SignBridge submission',entries).id,'2');
 assert.equal(pickBoxDoc('MedDroid submission',entries),null);
 assert.equal(pickBoxDoc('ClaimCheck Cognizant',entries),null)});
test('brain grounding guard',()=>{
 assert.equal(brainAnswerOk('Munshi, kya bacha hai?',DL,'SignBridge video bacha hai'),true);
 assert.equal(brainAnswerOk('Munshi, kya bacha hai?',DL,'MedDroid video bacha hai'),false);
 assert.equal(brainAnswerOk('sab batao',DL,'sab kuch'),true);
 assert.equal(brainAnswerOk('kya bacha hai',DL,''),false)});
test('voice routing by script',()=>{
 assert.equal(voiceFor('SignBridge video missing'),'deepgram');
 assert.equal(voiceFor('बचा है: video'),'browser-hi')});
