import test from 'node:test';
import assert from 'node:assert/strict';
import {choiceScenario} from '../lic/jeevan-utsav/choice-model.mjs';
import {reserveFrame,optionFrame} from '../lic/jeevan-utsav/choice-motion.mjs';

test('every animated anniversary starts and ends at the canonical ledger balance',()=>{
 for(const settings of [{build:3},{build:0,draw:200000},{build:2,strategy:'reserve',lump:100000}]){
  const model=choiceScenario(settings),count=model.rows.length;
  for(let i=0;i<count;i++){
   const first=reserveFrame(model,(i+1e-8)/count),last=reserveFrame(model,(i+.99999999)/count),row=model.rows[i];
   assert.equal(first.row.year,row.year);assert.ok(Math.abs(first.balance-row.opening)<.01);
   assert.ok(Math.abs(last.balance-row.remaining)<.01);assert.ok(last.withdrawal<=row.maxDraw);
  }
  assert.equal(reserveFrame(model,1).balance,model.reserve);
 }
});

test('credit, interest and withdrawal are separate visible stages of the same year',()=>{
 const model=choiceScenario({build:3}),count=model.rows.length,i=3;
 const credit=reserveFrame(model,(i+.2)/count),interest=reserveFrame(model,(i+.45)/count),draw=reserveFrame(model,(i+.8)/count);
 assert.equal(credit.flow,'credit');assert.equal(credit.interest,0);assert.equal(credit.withdrawal,0);
 assert.equal(interest.flow,'interest');assert.ok(interest.interest>0);assert.equal(interest.withdrawal,0);
 assert.equal(draw.flow,'withdrawal');assert.ok(draw.withdrawal>0);assert.ok(draw.balance<draw.row.available);
 assert.equal(optionFrame(.2).interest,0);assert.equal(optionFrame(.9).interest,1);
});

test('reserve values are complete ledger events, including between stage boundaries',()=>{
 const model=choiceScenario({bsa:1000000,draw:100000});
 for(let i=0;i<model.rows.length;i++)for(let part=0;part<1;part+=.017){
  const row=model.rows[i],v=reserveFrame(model,(i+part)/model.rows.length);
  assert.ok([0,row.credit].includes(v.credit));assert.ok([0,row.interest].includes(v.interest));assert.ok([0,row.withdrawn].includes(v.withdrawal));
  assert.ok([row.opening,row.opening+row.credit,row.available,row.remaining].some(n=>Math.abs(n-v.balance)<.01));
 }
 assert.deepEqual([.1,.55,.9].map(f=>optionFrame(f).deposit),[0,1,2]);
});
