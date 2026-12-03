import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {getPlan,planIds,sharingFor} from '../lic/shared/plans.mjs';
vm.runInThisContext(readFileSync(new URL('../lic/shared/sharing.js',import.meta.url),'utf8'));

test('plan registry supplies its own options and exact premium evidence',()=>{
 assert.deepEqual([...planIds].sort(),['733','770','771']);
 const plan=getPlan('733'),r=plan.model().calculate({age:35,term:25,sa:200000,goal:'Career'});
 assert.equal(r.installment,9535);assert.equal(r.ppt,22);assert.equal(r.guaranteedMaturity,200000);
 assert.equal(plan.model().calculate({age:31,term:25,sa:1000000,goal:'Career'}).installment,41354);
 assert.ok(plan.fields({age:50}).find(f=>f.key==='term').options.every(([n])=>n<=15));
 assert.throws(()=>getPlan('unknown'));
});
test('shared links whitelist plan-specific fields and recalculate benefits',()=>{
 const plan=getPlan('733'),sharing=sharingFor(plan),r=plan.model().calculate({age:35,term:25,sa:200000,goal:'Career'});
 const link=new URL(sharing.url({...r,name:'Private customer',premium:1}));
 assert.ok(link.pathname.endsWith('/jeevan-lakshya/index.html'));assert.equal(link.searchParams.has('name'),false);assert.equal(link.searchParams.has('premium'),false);
 const roundTrip=sharing.read(link.search);assert.equal(roundTrip.shared,true);assert.equal(roundTrip.result.annual,9535);assert.equal(roundTrip.result.goal,'Career');
 for(const mutate of [p=>p.delete('goal'),p=>p.set('goal','<script>'),p=>p.append('age','35'),p=>p.set('sa','205000'),p=>p.set('age','31x'),p=>p.set('term','50')]){
  const p=new URLSearchParams(link.search);mutate(p);assert.equal(sharing.read(p.toString()).result,null);
 }
 assert.equal(sharing.read('?view=shared&age=35&ppt=12&term=25&bsa=1000000&mode=yearly&channel=agent&existing=false').result,null);
});
