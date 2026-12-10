import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {exemptionIllustration,compareFD,policyCashflows,annualIRR,existingIncentive} from '../lic/shared/fd-comparison.mjs';
const context={};
for(const file of ['premium-rates.js','benefits.js'])vm.runInNewContext(readFileSync(new URL('../lic/bima-platinum/'+file,import.meta.url),'utf8'),context);
const model=context.BimaPlatinumBenefits,calculate=changes=>model.calculate({...model.defaults,age:30,...changes});
const close=(actual,expected,tolerance=.00001)=>assert.ok(Math.abs(actual-expected)<tolerance,`${actual} ≠ ${expected}`);

test('annual premium dates and all three benefits give the independently verified 5.270464% IRR',()=>{
  const r=calculate(),events=policyCashflows(r);
  assert.equal(events[0].deposit,32295);assert.equal(events[14*12].deposit,32295);assert.equal(events[15*12].deposit,0);
  assert.equal(events[15*12].regular,30000);assert.equal(events[29*12].regular,30000);assert.equal(events[30*12].regular,0);
  assert.equal(events[20*12].booster,210000);assert.equal(events.at(-1).maturity,571278);
  close(annualIRR(events),.05270464028992146,1e-12);
});
test('FD pays identical withdrawals and leaves 858088.08 at 6.05%, compounding quarterly',()=>{
  const c=compareFD(calculate());
  close(c.balance,858088.0775668237,.001);assert.equal(c.totalDeposits,484425);
  assert.equal(c.scheduledWithdrawals,660000);assert.equal(c.totalWithdrawals,660000);assert.equal(c.funded,true);
  close(c.difference,286810.0775668237,.001);close(c.effectiveAnnual,(1+.0605/4)**4-1,1e-12);
});
test('tax reduces interest throughout the holding period, includes optional cess and never taxes the withdrawal principal',()=>{
  const r=calculate(),net20=compareFD(r,{rate:6.05,taxSlab:20,cess:true}),net30=compareFD(r,{rate:6.05,taxSlab:30,cess:true});
  close(net20.taxRate,.208);close(net30.taxRate,.312);
  close(net20.balance,468776.6089174138,.001);close(net30.balance,321250.8552834491,.001);
  assert.equal(net20.totalWithdrawals,660000);assert.equal(net30.totalWithdrawals,660000);
  assert.ok(compareFD(r,{rate:6.05,taxSlab:20,cess:false}).balance>net20.balance);
});
test('modal FD deposits use actual installment dates and loadings rather than a fabricated yearly equivalent',()=>{
  for(const mode of ['halfYearly','quarterly','monthly']){
    const r=calculate({mode}),events=policyCashflows(r),c=compareFD(r,{rate:6.05,taxSlab:0,cess:false});
    assert.equal(events.filter(e=>e.deposit).length,r.ppt*r.frequency);
    assert.equal(events[12/r.frequency].deposit,r.installment);
    assert.equal(events[r.ppt*12-12/r.frequency].deposit,r.installment);
    assert.equal(c.totalDeposits,r.totalPremium);
    // Independent present-value accumulation at the final date.
    const growth=(1+.0605/4)**4;
    const expected=Array.from({length:r.ppt*r.frequency},(_,i)=>r.installment*growth**(r.term-i/r.frequency)).reduce((a,b)=>a+b,0)
      -Array.from({length:r.regularCount},(_,i)=>r.regular*growth**(r.term-r.ppt-i)).reduce((a,b)=>a+b,0)-r.booster*growth**(r.term-r.boosterYear);
    close(c.balance,expected,.001);
  }
});
test('existing-holder incentive leaves deposits and withdrawals unchanged and adds 6781.95 to maturity',()=>{
  const r=calculate(),i=existingIncentive(r,model),c=compareFD(i.withIncentive);
  close(i.extraGA,6781.95);close(i.extraRate,1.75);assert.equal(i.without.installment,i.withIncentive.installment);
  assert.equal(i.without.regular,i.withIncentive.regular);assert.equal(i.without.booster,i.withIncentive.booster);
  close(i.withIncentive.maturity,578059.95);close(c.policyIRR,.052949923590822956,1e-12);
  close(c.balance,compareFD(i.without).balance,1e-8);
  for(const ppt of [7,10,12,15,18])for(const bsa of [300000,500000,700000,1000000]){
    const x=existingIncentive(calculate({ppt,bsa,channel:'online'}),model);
    close(x.extraGA,x.without.annualPremium*({7:1,10:1.25,12:1.5,15:1.75,18:2}[ppt])/1000*ppt*(ppt+1)/2);
  }
});
test('a depleted FD flags unfunded withdrawals without silently borrowing or accepting extra deposits',()=>{
  const c=compareFD(calculate(),{rate:0,taxSlab:30,cess:true});
  assert.equal(c.funded,false);assert.equal(c.balance,0);assert.equal(c.firstShortfallYear,24);
  close(c.shortfall,175575);assert.equal(c.totalDeposits,484425);
  close(c.totalWithdrawals+c.shortfall,c.scheduledWithdrawals);
  assert.ok(c.years.every(y=>y.balance>=0));
});
test('all selected PPTs preserve the full maturity and count each anniversary payment once',()=>{
  for(const ppt of [7,10,12,15,18]){
    const r=calculate({ppt}),events=policyCashflows(r),c=compareFD(r);
    assert.equal(events.filter(e=>e.regular).length,r.term-ppt);
    assert.equal(events.filter(e=>e.booster).length,1);
    assert.equal(events.reduce((sum,e)=>sum+e.regular+e.booster+e.maturity,0),r.totalBenefits);
    assert.equal(c.years.length,r.term+1);
  }
});
test('invalid rates, tax assumptions and cash flows are rejected rather than displaying stale comparisons',()=>{
  for(const settings of [{rate:-1},{rate:NaN},{rate:Infinity},{rate:21},{taxSlab:NaN},{taxSlab:41},{taxSlab:-1},{cess:'yes'}])assert.throws(()=>compareFD(calculate(),settings));
  for(const change of [{frequency:3},{term:15},{ppt:0},{installment:-1},{boosterYear:30},{maturity:NaN}])assert.throws(()=>policyCashflows({...calculate(),...change}));
});

test('exemption illustration checks actual death sum assured and both premium limits',()=>{
  assert.equal(exemptionIllustration(calculate()),true);
  assert.equal(exemptionIllustration({annualOutgo:500000,deathSA:5000000}),true);
  assert.equal(exemptionIllustration({annualOutgo:500001,deathSA:6000000}),false);
  assert.equal(exemptionIllustration({annualOutgo:100001,deathSA:1000000}),false);
  assert.equal(exemptionIllustration({annualOutgo:NaN,deathSA:1000000}),false);
});
test('15% assumed slab plus cess is 15.6% effective, not a household assessment',()=>{
  const c=compareFD(calculate(),{taxSlab:15});
  close(c.taxRate,.156);
  assert.ok(c.balance<compareFD(calculate(),{taxSlab:0}).balance);
  assert.ok(c.balance>compareFD(calculate(),{taxSlab:20}).balance);
});
