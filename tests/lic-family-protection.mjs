import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {protectionAmounts,protectionFor} from '../lic/jeevan-utsav/protection-model.mjs';
import {choiceScenario} from '../lic/jeevan-utsav/choice-model.mjs';

test('source-backed default: 5 lakh cover plus 2 lakh GA after 10 premiums',()=>{
 const model=choiceScenario({strategy:'regular'});
 const {amounts:a}=protectionFor(model.profile,{year:model.lastYear,mode:'regular',rows:model.rows});
 assert.equal(a.sumAssuredOnDeath,500000);assert.equal(a.guaranteedAdditions,200000);
 assert.equal(a.reserve,0);assert.equal(a.total,700000);
 assert.equal(model.totalWithdrawn,650000,'already-paid regular income is never deducted');
});
test('short PPT uses seven annualized premiums when higher than BSA',()=>{
 const {amounts:a}=protectionFor({age:30,ppt:5,bsa:500000},{year:5,mode:'regular'});
 assert.equal(a.sumAssuredOnDeath,771050);assert.equal(a.guaranteedAdditions,100000);assert.equal(a.total,871050);
});
test('GA only accrues to the illustrated year, stopping at PPT',()=>{
 const p={age:30,ppt:10,bsa:500000};
 for(const [year,ga] of [[1,20000],[5,100000],[10,200000],[12,200000]])assert.equal(protectionFor(p,{year,mode:'regular'}).amounts.guaranteedAdditions,ga);
});
test('105% safeguard applies before adding Flexi, without double counting',()=>{
 const a=protectionAmounts({bsa:500000,ppt:16,year:16,annualizedPremium:100000,flexiReserve:12345.67});
 assert.equal(a.minimumBenefit,1680000);assert.equal(a.minimumTopUp,660000);
 assert.equal(a.deathBenefit,1680000);assert.equal(a.total,1692345.67);
});
test('selected year uses actual post-withdrawal reserve including compound interest',()=>{
 const m=choiceScenario({bsa:1000000,draw:100000});
 for(const year of [13,15,16,25]){
  const a=protectionFor(m.profile,{year,mode:'flexi',rows:m.rows}).amounts;
  assert.equal(a.reserve,m.rows.find(r=>r.year===year).remaining);
  assert.equal(a.total,Math.round((1400000+a.reserve)*100)/100);
 }
 assert.equal(protectionFor(m.profile,{year:25,mode:'flexi',rows:m.rows}).amounts.total,1941144.44);
 assert.equal(protectionFor(m.profile,{year:12,mode:'flexi',rows:m.rows}).amounts.reserve,0);
});
test('zero draws increase payout; capped draws use only actual remainder',()=>{
 for(const profile of [{draw:0},{build:0,draw:1e9},{strategy:'reserve',lump:1e9}]){
  const m=choiceScenario(profile),a=protectionFor(m.profile,{year:m.lastYear,mode:'flexi',rows:m.rows}).amounts;
  assert.equal(a.reserve,m.reserve);assert.equal(a.total,Math.round((700000+m.reserve)*100)/100);
 }
 const m=choiceScenario({draw:0});
 assert.ok(protectionFor(m.profile,{year:25,mode:'flexi',rows:m.rows}).amounts.total>protectionFor(m.profile,{year:15,mode:'flexi',rows:m.rows}).amounts.total);
});
test('indicative rate status propagates; invalid years and missing ledger rows fail',()=>{
 assert.equal(protectionFor({age:31,ppt:10,bsa:500000},{year:10,mode:'regular'}).premium.status,'indicative');
 const p={age:30,ppt:10,bsa:500000};
 for(const year of [0,-1,NaN,1.5,151])assert.throws(()=>protectionFor(p,{year,mode:'regular'}),RangeError);
 assert.throws(()=>protectionFor(p,{year:13,mode:'flexi',rows:[]}),/Missing illustrated/);
});
test('published bilingual recordings match byte identities and measured semantic joins',async()=>{
 const {protectionAudio}=await import('../lic/jeevan-utsav/audio/family-protection.mjs');
 const raw=JSON.parse(await readFile(new URL('../lic/jeevan-utsav/audio/family-protection-recordings.json',import.meta.url),'utf8'));
 assert.equal(raw.recordings.length,6);
 for(const clip of [...raw.recordings,...Object.values(protectionAudio).flatMap(lang=>Object.values(lang))]){
  const bytes=await readFile(new URL('../lic/jeevan-utsav/'+clip.path,import.meta.url));
  assert.equal(bytes.length,clip.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),clip.sha256);
  assert.equal(clip.finalSpeed,1.2);assert.equal(clip.playbackRate,1);
  if(clip.baseDuration)assert.ok(clip.baseDuration>0&&clip.baseDuration<clip.duration);
 }
});

test('combined page separates paid income from the claim at the same year',async()=>{
 const {familyValueFor}=await import('../lic/jeevan-utsav/protection-model.mjs');
 const p={age:30,ppt:10,bsa:1000000};
 const m=choiceScenario({...p,draw:100000});
 const v=familyValueFor(p,{year:25,mode:'flexi',rows:m.rows});
 assert.equal(v.incomeReceived,1000000);assert.equal(v.amounts.total,1941144.44);
 assert.equal(familyValueFor(p,{year:15,mode:'flexi',rows:m.rows}).incomeReceived,0);
 assert.equal(familyValueFor(p,{year:16,mode:'flexi',rows:m.rows}).incomeReceived,100000);
 const r=familyValueFor(p,{year:25,mode:'regular',rows:[]});
 assert.equal(r.incomeReceived,1300000);assert.equal(r.amounts.total,1400000);
 assert.equal(familyValueFor(p,{year:12,mode:'regular'}).incomeReceived,0);
});
test('zero/capped/single withdrawals use actual paid sums, never credited reserve',async()=>{
 const {familyValueFor}=await import('../lic/jeevan-utsav/protection-model.mjs');
 for(const profile of [{draw:0},{build:0,draw:200000},{strategy:'reserve',lump:1e9}]){
  const m=choiceScenario(profile),v=familyValueFor(m.profile,{year:m.lastYear,mode:'flexi',rows:m.rows});
  assert.equal(v.incomeReceived,m.totalWithdrawn);assert.equal(v.amounts.reserve,m.reserve);
 }
});
test('combined closing recordings preserve bytes, joins and final playback speed',async()=>{
 const {protectionAudio}=await import('../lic/jeevan-utsav/audio/family-value-v2.mjs');
 const raw=JSON.parse(await readFile(new URL('../lic/jeevan-utsav/audio/family-value-v2-recordings.json',import.meta.url),'utf8'));
 assert.equal(raw.recordings.length,6);
 for(const clip of [...raw.recordings,...Object.values(protectionAudio).flatMap(Object.values)]){
  const b=await readFile(new URL('../lic/jeevan-utsav/'+clip.path,import.meta.url));
  assert.equal(b.length,clip.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),clip.sha256);
  assert.equal(clip.playbackRate,1);assert.equal(clip.finalSpeed,1.2);
  if(clip.baseDuration){assert.ok(clip.baseDuration<clip.duration);assert.ok(clip.paddingSamples<=10);}
 }
});

test('the 31-year illustration uses that profile term and the same paid-income cutoff',async()=>{
 const {familyValueFor}=await import('../lic/jeevan-utsav/protection-model.mjs');
 const m=choiceScenario({age:30,ppt:16,bsa:1000000,draw:100000});
 assert.equal(m.lastYear,31);
 const v=familyValueFor(m.profile,{year:31,mode:'flexi',rows:m.rows});
 assert.equal(v.incomeReceived,1000000);assert.equal(v.amounts.guaranteedAdditions,640000);assert.equal(v.amounts.total,2181144.44);
});
