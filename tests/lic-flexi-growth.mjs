import test from 'node:test';
import assert from 'node:assert/strict';
import {growthFrame,hasNarratedCadence} from '../lic/jeevan-utsav/flexi-growth.mjs';
import {flexiLedger} from '../lic/jeevan-utsav/flexiLedger.mjs';

test('Annual holds use ledger balances for default and edited goal intervals',()=>{
 for(const years of [1,3,4,7]){
  const rows=flexiLedger({firstYear:13,annualIncome:50000,lastYear:13+years,goals:[{id:'first',year:13,requested:37500}]});
  const base=rows[0].remaining,steps=rows.slice(1);
  assert.equal(growthFrame(steps,base,0).balance,base);
  for(let i=0;i<years;i++){
   const hold=growthFrame(steps,base,(i+.82)/years);
   assert.equal(hold.balance,steps[i].available);
   assert.equal(hold.row.year,steps[i].year);
   assert.equal(hold.settled,true);
  }
  assert.equal(growthFrame(steps,base,1).balance,steps.at(-1).available);
 }
});
test('Fixed sound mix is used only with its matching three/four/four-year cadence',()=>{
 assert.equal(hasNarratedCadence([{age:45},{age:49},{age:53}],43),true);
 assert.equal(hasNarratedCadence([{age:45},{age:50},{age:53}],43),false);
 assert.equal(hasNarratedCadence([{age:45}],43),false);
 assert.deepEqual(growthFrame([],12500,.5),{balance:12500,row:null,settled:true});
});
