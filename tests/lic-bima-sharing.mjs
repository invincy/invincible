import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ctx={URL,URLSearchParams,location:{href:'https://invincy.github.io/invincible/lic/bima-platinum/calculator.html?private=ignored#dev'}};
for(const name of ['premium-rates.js','benefits.js','../shared/sharing.js','sharing.js'])vm.runInNewContext(readFileSync(new URL('../lic/bima-platinum/'+name,import.meta.url),'utf8'),ctx);
const model=ctx.BimaPlatinumBenefits,sharing=ctx.BimaSharing;
test('anniversary context survives sharing without adding unvalidated financial or identity fields',()=>{
  ctx.location.search='?scenario=anniversary&customerName=private';
  const link=new URL(sharing.url(model.calculate({...model.defaults})));
  assert.equal(link.searchParams.get('scenario'),'anniversary');
  assert.equal(link.searchParams.has('customerName'),false);
  assert.equal(sharing.read(link.search).result.installment,32220);
  const calc=new URL(sharing.url(sharing.read(link.search).result,'calculator.html'));
  assert.equal(calc.searchParams.get('scenario'),'anniversary');
  ctx.location.search='?scenario=unknown';
  assert.equal(new URL(sharing.url(model.calculate({...model.defaults}))).searchParams.has('scenario'),false);
  ctx.location.search='';
});
test('public links round trip every selected input and recalculate actual amounts',()=>{
  for(const ppt of [7,10,12,15,18]) {
    const result=model.calculate({...model.defaults,age:35,ppt,bsa:730000,mode:'monthly',existing:true,channel:'online'});
    const link=new URL(sharing.url(result));
    assert.equal(link.pathname,'/invincible/lic/bima-platinum/index.html');
    assert.equal(link.searchParams.get('view'),'shared');assert.equal(link.hash,'');
    assert.equal(link.searchParams.has('private'),false);
    const state=sharing.read(link.search);assert.equal(state.shared,true);
    for(const key of ['age','ppt','term','bsa','mode','existing','channel','installment','maturity','booster'])assert.equal(state.result[key],result[key]);
    const calc=new URL(sharing.url(state.result,'calculator.html'));assert.equal(calc.search,link.search);
  }
});
test('malformed public profiles never fall back to misleading sample amounts',()=>{
  const valid=new URL(sharing.url(model.calculate({...model.defaults})));
  for(const mutate of [p=>p.delete('age'),p=>p.set('existing','maybe'),p=>p.set('bsa','305000'),p=>p.append('term','40'),p=>p.set('age','<script>'),p=>p.set('bsa','Infinity'),p=>p.set('ppt','99'),p=>p.set('mode','unknown')]){
    const params=new URLSearchParams(valid.search);mutate(params);
    const state=sharing.read(params.toString());assert.equal(state.shared,true);assert.equal(state.result,null);
  }
  assert.equal(sharing.read('view=shared').result,null);assert.equal(sharing.read('').shared,false);
});
test('provided premiums and extra identity fields cannot alter public amounts or enter generated links',()=>{
  const r=model.calculate({...model.defaults,bsa:500000});
  const link=new URL(sharing.url({...r,customerName:'private',premium:1}));
  link.searchParams.set('installment','1');link.searchParams.set('customerName','private');
  const state=sharing.read(link.search);assert.equal(state.result.installment,53700);
  const clean=new URL(sharing.url(state.result));assert.equal(clean.searchParams.has('customerName'),false);assert.equal(clean.searchParams.has('installment'),false);
});
