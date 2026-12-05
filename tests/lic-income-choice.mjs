import test from 'node:test';
import assert from 'node:assert/strict';
import {readChoice,choiceScenario,choiceUrl} from '../lic/jeevan-utsav/choice-model.mjs';

test('three retained benefits followed by annual benefit withdrawals preserve compounded interest',()=>{
 const m=choiceScenario({age:30,ppt:10,bsa:1000000,build:3,draw:100000});
 assert.equal(m.firstDraw,16);assert.equal(m.builtReserve,316802.5);
 assert.equal(m.drawRows.length,10);assert.equal(m.totalWithdrawn,1000000);
 assert.equal(m.drawRows[0].interest,17424.14);assert.equal(m.drawRows[0].withdrawn,100000);
 assert.ok(Math.abs(m.reserve-541144.43)<.1);
 assert.ok(Math.abs(m.rows.find(r=>r.year===24).remaining-512933.11)<.1);
});
test('custom annual draws obey the cap without disguising a capped request',()=>{
 const m=choiceScenario({build:0,draw:200000});
 assert.equal(m.builtReserve,0);assert.equal(m.drawRows[0].withdrawn,37500);
 assert.equal(m.drawRows[0].remaining,12500);assert.equal(m.capped,true);
 for(const row of m.rows){assert.ok(row.withdrawn<=row.maxDraw);assert.ok(row.remaining>=0);assert.equal(row.goals.length,1);}
});
test('regular and one-time Flexi use the same horizon and distinct cash flows',()=>{
 const regular=choiceScenario({strategy:'regular'}),reserve=choiceScenario({strategy:'reserve',lump:100000});
 assert.equal(regular.lastYear,reserve.lastYear);assert.equal(regular.reserve,0);
 assert.equal(regular.totalWithdrawn,650000);assert.equal(reserve.totalWithdrawn,100000);
 assert.ok(regular.rows.every(r=>r.interest===0&&r.remaining===0&&r.withdrawn===r.credit));
 assert.equal(reserve.rows.filter(r=>r.withdrawn>0).length,1);
 assert.equal(reserve.rows.find(r=>r.withdrawn>0).year,16);
});
test('shared URLs round-trip the new presentation, language and custom strategy',()=>{
 const p=readChoice('?age=50&ppt=12&bsa=1000000&lang=gu&strategy=annual&build=2&draw=111300&lump=250000');
 const u=choiceUrl(p,'https://invincy.github.io/invincible/lic/jeevan-utsav/income-choice.html?old=1#old');
 const url=new URL(u);assert.equal(url.pathname,'/invincible/lic/jeevan-utsav/income-choice.html');
 assert.equal(url.searchParams.get('view'),'shared');assert.equal(url.hash,'');
 assert.deepEqual(readChoice(url.search),p);
 assert.equal(readChoice('?bsa=1000000').draw,100000);
 for(const query of ['?age=66','?ppt=20','?bsa=510000','?build=-1','?draw=NaN','?strategy=business','?lang=en','?age=65&ppt=16'])assert.throws(()=>readChoice(query),RangeError);
});

test('active narration states the pitch without screen-reading prompts',async()=>{
 const {readFile}=await import('node:fs/promises');
 const pitch=JSON.parse(await readFile(new URL('../lic/jeevan-utsav/audio/direct-v7-scripts.json',import.meta.url),'utf8'));
 const current=JSON.parse(await readFile(new URL('../lic/jeevan-utsav/audio/income-choice-scripts.json',import.meta.url),'utf8'));
 for(const lang of ['hi','gu'])for(const text of [...Object.values(pitch.segments[lang]),...Object.values(current[lang])])assert.doesNotMatch(text,/स्क्रीन|સ્ક્રીન|screen|देखिए|જુઓ|नीचे दिख|નીચે દેખ/i);
});
