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
