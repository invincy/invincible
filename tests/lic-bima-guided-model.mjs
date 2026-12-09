import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {loanIllustration,coverComponents,deferredBooster} from '../lic/bima-platinum/explore-model.mjs';
const context={};for(const file of ['premium-rates.js','benefits.js'])vm.runInNewContext(readFileSync(new URL('../lic/bima-platinum/'+file,import.meta.url),'utf8'),context);
const m=context.BimaPlatinumBenefits,r=m.calculate({...m.defaults,age:30});
test('loan illustrations respect completed first year, status and premium-period limits without quoting rupees',()=>{
 assert.equal(loanIllustration(r,0).eligible,false);assert.equal(loanIllustration(r,0).percent,0);
 assert.equal(loanIllustration(r,1).percent,50);assert.equal(loanIllustration(r,2).percent,75);
 assert.equal(loanIllustration(r,1,'paidup').percent,40);assert.equal(loanIllustration(r,2,'paidup').percent,65);
 assert.equal(loanIllustration(r,14).percent,75);assert.equal(loanIllustration(r,15).percent,65);
 assert.match(loanIllustration(r,15).note,/50%.*Regular Income/);
});
test('cover components use selected premiums and GA, without labelling the components as a final claim',()=>{
 const c=coverComponents(r,15);assert.equal(c.ga,r.ga);assert.equal(c.components,r.deathSA+r.ga);assert.equal(c.riskStarted,true);
 assert.equal(coverComponents(r,1).ga,r.annualPremium*.07);assert.equal(coverComponents(r,29).ga,r.ga);
 const child=m.calculate({...m.defaults,age:0,ppt:18,term:28});
 assert.equal(coverComponents(child,1).riskStarted,false);assert.equal(coverComponents(child,2).riskStarted,true);
});
test('Booster growth, zero-rate/zero-wait and entire-balance withdrawals preserve the selected plan',()=>{
 const before=JSON.stringify(r),p=deferredBooster(r,{rate:5.78,years:10},m);
 assert.equal(Math.round(p.value),368345);assert.equal(p.year,30);assert.equal(p.remaining,p.value);
 assert.equal(deferredBooster(r,{rate:0,years:10},m).value,r.booster);
 assert.equal(deferredBooster(r,{rate:5.78,years:0},m).value,r.booster);
 assert.equal(deferredBooster(r,{rate:5.78,years:10,withdrawn:true},m).remaining,0);
 assert.equal(JSON.stringify(r),before);
});
test('invalid exploratory inputs fail before a misleading illustration can be rendered',()=>{
 for(const year of [-1,30,NaN,1.5]){assert.throws(()=>loanIllustration(r,year));assert.throws(()=>coverComponents(r,year));}
 assert.throws(()=>loanIllustration(r,1,'unknown'));
 for(const options of [{rate:-1,years:10},{rate:13,years:10},{rate:5.78,years:11},{rate:5.78,years:1.5},{rate:NaN,years:0}])assert.throws(()=>deferredBooster(r,options,m));
});
