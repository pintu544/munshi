import test from 'node:test';import assert from 'node:assert';
import {readiness,missing,answerQuestion,parseRepo,keyEnvNames} from '../lib.mjs';
test('readiness',()=>{assert.equal(readiness([{status:'done'},{status:'missing'}]),50);assert.equal(readiness([]),0)});
test('missing+answer hindi',()=>{const a=answerQuestion('kya bacha hai',[{title:'X',due:'2027-01-01',items:[{label:'video',status:'missing'}]}]);assert.match(a,/bacha/);assert.match(a,/video/)});
test('repo parse',()=>{assert.deepEqual(parseRepo('https://github.com/pintu544/incident-copilot'),{owner:'pintu544',repo:'incident-copilot'})});
test('key names only',()=>{assert.deepEqual(keyEnvNames({FOO_KEY:'x',PATH:'/bin'}),['FOO_KEY'])});
import {relDue,fmtDue,esc} from '../lib.mjs';
test('relative due',()=>{assert.match(relDue('2027-01-02T00:00:00Z',new Date('2027-01-01T00:00:00Z')),/in 1d/);assert.match(relDue('2026-12-31T00:00:00Z',new Date('2027-01-01T00:00:00Z')),/overdue/)});
test('fmt + esc',()=>{assert.match(fmtDue('2027-01-01T10:29:00+05:30'),/IST/);assert.equal(esc('<b>"x"</b>'),'&lt;b&gt;&quot;x&quot;&lt;/b&gt;')});
