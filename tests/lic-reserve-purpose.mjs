import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {choiceScenario} from '../lic/jeevan-utsav/choice-model.mjs';
import {flexiLedger} from '../lic/jeevan-utsav/flexiLedger.mjs';
import {summaryVariant,summaryFrame} from '../lic/jeevan-utsav/summary-motion.mjs';
import {summaryAudio} from '../lic/jeevan-utsav/audio/reserve-v10.mjs';
import {summaryAudio as previous} from '../lic/jeevan-utsav/audio/lifetime-v8.mjs';

test('ten illustrative withdrawals do not prevent an eleventh eligible annual withdrawal',()=>{
 const model=choiceScenario({bsa:1000000,draw:100000});
 assert.equal(model.totalWithdrawn,1000000);assert.equal(model.reserve,541144.44);
 const goals=Array.from({length:11},(_,i)=>({id:'example-'+i,year:model.firstDraw+i,requested:100000}));
 const rows=flexiLedger({firstYear:model.plan.startYear,annualIncome:model.plan.annualIncome,lastYear:26,goals});
 assert.equal(rows.at(-1).credit,100000);assert.equal(rows.at(-1).withdrawn,100000);
 assert.ok(rows.at(-1).remaining>model.reserve);
});

test('new reserve explanation preserves the example totals and measured semantic joins',()=>{
 for(const lang of ['hi','gu'])for(const profile of [{bsa:1000000,draw:100000},{build:0,draw:200000},{strategy:'reserve'},{draw:0}]){
  const model=choiceScenario(profile),variant=summaryVariant(model),timing=summaryAudio[lang].variants[variant];
  const before=previous[lang].variants[variant];
  assert.deepEqual(timing.cues.map(c=>c.key),before.cues.map(c=>c.key));
  assert.equal(timing.reservePurposeAfterWithdrawals,model.totalWithdrawn>0);
  if(!model.totalWithdrawn)assert.equal(timing.cues.find(c=>c.key==='remain').speechDuration,before.cues.find(c=>c.key==='remain').speechDuration);
  const frame=summaryFrame(model,timing.duration,timing.cues);
  assert.equal(frame.values.remain,model.reserve);
  if(model.totalWithdrawn)assert.equal(frame.values.take,model.totalWithdrawn);
  let end=0;for(const cue of timing.cues){assert.ok(Math.abs(cue.start-end)<1e-7);end+=cue.duration;}
  assert.ok(Math.abs(end-timing.duration)<1e-7);
 }
});

test('new raw and joined reserve narrations match their retained file identities',async()=>{
 const raw=JSON.parse(await readFile(new URL('../lic/jeevan-utsav/audio/reserve-v10-recordings.json',import.meta.url),'utf8'));
 assert.equal(raw.recordings.length,2);
 for(const clip of [...raw.recordings,...['hi','gu'].flatMap(lang=>Object.values(summaryAudio[lang].variants))]){
  const bytes=await readFile(new URL('../lic/jeevan-utsav/audio/'+clip.filename,import.meta.url));
  assert.equal(bytes.length,clip.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),clip.sha256);
 }
});
