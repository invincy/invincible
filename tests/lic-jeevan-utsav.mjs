import test from 'node:test';import assert from 'node:assert/strict';
import {validPpts,planFor,incomeStartYear,isValidBsa,stepBsa} from '../lic/jeevan-utsav/eligibility.mjs';
import {flexiLedger} from '../lic/jeevan-utsav/flexiLedger.mjs';
test('PPT and age caps including 65 and 59',()=>{
 assert.deepEqual(validPpts(65),[5,6,7,8,9,10]);assert.equal(validPpts(59).at(-1),16);
 assert.equal(validPpts(60).at(-1),15);assert.deepEqual(validPpts(66),[]);
 assert.deepEqual(validPpts({nearest:0,completed:0,days:29}),[]);
 assert.equal(validPpts({nearest:8,completed:8})[0],5);
 assert.throws(()=>planFor(65,16,500000));assert.throws(()=>planFor(30,8,510000));
});
test('exact commencement table, BSA and guaranteed additions',()=>{
 assert.deepEqual(Array.from({length:12},(_,i)=>incomeStartYear(i+5)),[11,11,11,11,12,13,14,15,16,17,18,19]);
 const p=planFor(30,8,1000000);assert.equal(p.startAge,41);assert.equal(p.annualIncome,100000);assert.equal(p.gaTotal,320000);
 assert.equal(p.switchDeadlineYears,9.5);assert.equal(isValidBsa(2425000),false);assert.equal(stepBsa(2400000,1),2500000);assert.equal(stepBsa(2500000,-1),2400000);
});
test('five annual credits, sequential withdrawal and interest after withdrawal',()=>{
 const r=flexiLedger({firstYear:15,annualIncome:100000,lastYear:20,goals:[{id:'travel',year:19,requested:250000}]});
 assert.equal(r[0].available,100000);assert.equal(r[4].available,558109.11);assert.equal(r[4].remaining,308109.11);assert.equal(r[5].available,425055.11);
});
test('cap, duplicate year, next year allowed, no early withdrawals',()=>{
 const r=flexiLedger({firstYear:11,annualIncome:50000,lastYear:12,goals:[{id:'a',year:11,requested:90000},{id:'b',year:11,requested:1000},{id:'c',year:12,requested:99999}]});
 assert.equal(r[0].withdrawn,37500);assert.equal(r[0].goals[1].status,'blocked');assert.equal(r[0].remaining,12500);
 assert.equal(r[1].available,63187.5);assert.equal(r[1].withdrawn,47390.62);
 assert.throws(()=>flexiLedger({firstYear:11,annualIncome:50000,lastYear:12,goals:[{id:'early',year:10,requested:1}]}));
});

test('candidate premium matrix covers every eligible age/PPT with no interpolation',async()=>{
 const {default:matrix}=await import('../lic/jeevan-utsav/premium-rates.candidate.mjs');
 const {premiumFor}=await import('../lic/jeevan-utsav/premium.mjs');
 let count=0;
 for(let age=0;age<=65;age++){
  const eligible=validPpts(age===0?{nearest:0,completed:0,days:30}:age);
  assert.deepEqual(Object.keys(matrix.rates[age]).map(Number),eligible);
  for(const ppt of eligible){
   const rate=matrix.rates[age][ppt];assert.ok(rate>0);
   assert.ok(Math.abs(rate*20-Math.round(rate*20))<1e-6);
   if(matrix.rates[age-1]?.[ppt])assert.ok(rate>=matrix.rates[age-1][ppt]);
   if(age>=18){const q=premiumFor(age,ppt,500000);assert.equal(q.annual,Math.round(rate*500));}
   count++;
  }
 }
 assert.equal(count,711);
 assert.equal(premiumFor(31,10,500000).status,'indicative');
 assert.equal(premiumFor(65,11,500000),null);
 assert.equal(premiumFor(31,10,510000),null);
});
test('all sourced premium samples remain authoritative',async()=>{
 const {premiumFor}=await import('../lic/jeevan-utsav/premium.mjs');
 for(const [age,ppt,annual]of [[10,5,109575],[10,8,72600],[10,12,44250],[10,16,29900],
 [30,5,110150],[30,8,72600],[30,10,56475],[30,12,44275],[30,16,30025],
 [50,5,118625],[50,8,72600],[50,12,45225],[50,16,33475]]){
  const q=premiumFor(age,ppt,500000);assert.equal(q.annual,annual);assert.equal(q.status,'source-backed');
 }
});
test('premium BSA slabs apply the PPT-specific rebate once',async()=>{
 const {premiumFor}=await import('../lic/jeevan-utsav/premium.mjs');
 for(const [bsa,rebate]of [[500000,0],[1000000,1.9],[2500000,3.5],[5000000,4.5]]){
  const q=premiumFor(31,10,bsa);assert.equal(q.rebate,rebate);
  assert.equal(q.annual,Math.round((112.95-rebate)*bsa/1000));assert.equal(q.total,q.annual*10);
 }
 assert.equal(premiumFor(31,16,5000000).rebate,3);
});
