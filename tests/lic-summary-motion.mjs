import test from 'node:test';
import assert from 'node:assert/strict';
import {choiceScenario} from '../lic/jeevan-utsav/choice-model.mjs';
import {summarySteps,summaryVariant,summaryFrame} from '../lic/jeevan-utsav/summary-motion.mjs';
import {summaryAudio} from '../lic/jeevan-utsav/audio/summary-v4.mjs';

test('closing journey explains the ten-lakh example with its actual build, withdrawals and remaining balance',()=>{
 const model=choiceScenario({bsa:1000000,draw:100000}),steps=summarySteps(model);
 assert.deepEqual(steps.map(s=>[s.key,s.from,s.to,s.value]),[
  ['build',13,15,316802.5],['take',16,25,1000000],['remain',25,25,541144.44]
 ]);
 assert.equal(steps[1].count,10);assert.equal(steps[1].uniform,100000);
});

test('no-build, no-withdrawal and capped examples retain their actual story',()=>{
 assert.equal(summaryVariant(choiceScenario({build:0})),'take-remain');
 assert.equal(summaryVariant(choiceScenario({draw:0})),'build-remain');
 assert.equal(summaryVariant(choiceScenario({build:0,draw:0})),'remain');
 const capped=summarySteps(choiceScenario({build:0,draw:200000}));
 assert.equal(capped[0].uniform,null);assert.notEqual(capped[0].value,2000000);
 const once=summarySteps(choiceScenario({strategy:'reserve'}));assert.equal(once[1].count,1);
});

test('future amounts appear only at their recorded speech boundary',()=>{
 const model=choiceScenario({}),cues=[{key:'build',start:0,duration:6},{key:'take',start:6,duration:8},{key:'remain',start:14,duration:10}];
 const before=summaryFrame(model,5.99,cues),taking=summaryFrame(model,6,cues),left=summaryFrame(model,14,cues);
 assert.equal(before.active,'build');assert.equal(before.values.take,null);assert.equal(before.values.remain,null);
 assert.equal(taking.active,'take');assert.equal(taking.values.build,model.builtReserve);assert.equal(taking.values.remain,null);
 assert.equal(left.active,'remain');assert.equal(left.values.take,model.totalWithdrawn);assert.equal(left.values.remain,model.reserve);
});

test('each language and valid story variant has contiguous measured narration cues',()=>{
 for(const lang of ['hi','gu'])for(const variant of ['build-take-remain','take-remain','build-remain','remain']){
  const audio=summaryAudio[lang].variants[variant];assert.ok(audio.path.includes('journey-'+variant));
  assert.deepEqual(audio.cues.map(c=>c.key),variant.split('-'));
  let end=0;for(const cue of audio.cues){assert.ok(Math.abs(cue.start-end)<1e-7);assert.ok(cue.duration>0);end+=cue.duration;}
  assert.ok(Math.abs(end-audio.duration)<1e-7);
 }
});

test('withdrawal totals advance in complete actual payments rather than rupee increments',()=>{
 const model=choiceScenario({bsa:1000000,draw:100000});
 const cues=[{key:'build',start:0,duration:6},{key:'take',start:6,duration:10},{key:'remain',start:16,duration:10}];
 for(let i=0;i<10;i++){
  const frame=summaryFrame(model,6+10*.82*(i+.02)/10,cues);
  assert.equal(frame.values.take,(i+1)*100000);assert.equal(frame.payment.amount,100000);
  assert.equal(frame.payment.count,i+1);assert.equal(frame.payment.year,16+i);
 }
 const capped=choiceScenario({build:0,draw:200000}),actual=summaryFrame(capped,.01,[{key:'take',start:0,duration:10},{key:'remain',start:10,duration:5}]);
 assert.equal(actual.values.take,37500);assert.equal(actual.payment.amount,37500);
});

test('closing accumulation advances through full annual benefits and interest',()=>{
 const model=choiceScenario({}),cues=[{key:'build',start:0,duration:6},{key:'take',start:6,duration:8},{key:'remain',start:14,duration:10}];
 const allowed=model.buildRows.flatMap(r=>[r.opening+r.credit,r.remaining]);
 for(let t=0;t<6;t+=.017)assert.ok(allowed.includes(summaryFrame(model,t,cues).values.build));
});
