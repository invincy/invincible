import {computePlan,eligibleTerms} from '../jeevan-lakshya/benefits.mjs?v=2';
import {premiumFor} from '../jeevan-utsav/premium.mjs?v=2';
import {planFor,validPpts} from '../jeevan-utsav/eligibility.mjs';
const money=n=>n===null?'LIC quote required':'₹'+Math.round(n).toLocaleString('en-IN');
const number=(key,label,min,max,step=1)=>({key,label,type:'number',min,max,step});
const select=(key,label,values)=>({key,label,type:'select',options:values.map(v=>Array.isArray(v)?v:[v,String(v)])});
const domValue=(id,fallback)=>document.getElementById(id)?.value??fallback;
const definitions={
 '771':{
  id:'771',title:'Jeevan Utsav · Life Reserve',folder:'jeevan-utsav',defaults:{age:30,ppt:10,bsa:500000,mode:'flexi',lang:'hi'},keys:['age','ppt','bsa','mode','lang'],numeric:['age','ppt','bsa'],booleans:[],
  model:()=>({calculate:p=>{if(!Number.isInteger(p.age)||p.age<18||p.age>65||p.bsa>1e8||!['regular','flexi'].includes(p.mode)||!['hi','gu'].includes(p.lang))throw Error('Invalid Life Reserve profile.');return {...planFor(p.age,p.ppt,p.bsa),premium:premiumFor(p.age,p.ppt,p.bsa)?.annual??null,premiumStatus:premiumFor(p.age,p.ppt,p.bsa)?.status??'unavailable',mode:p.mode,lang:p.lang};},money}),cover:r=>r.bsa,
  current(){return globalThis.LICLifeReserveContext?.getProfile?.()||this.defaults;},
  fields(p){return [select('age','Entry age',Array.from({length:48},(_,i)=>18+i)),select('ppt','Premium-paying term',validPpts(p.age)),number('bsa','Basic Sum Assured (₹)',500000,1e8,25000),select('mode','Income option',[['regular','Regular Income'],['flexi','Flexi Income']]),select('lang','Narration',[['hi','Hindi'],['gu','Gujarati']])];},
  normalize(p,key){if(key==='age'&&!validPpts(p.age).includes(p.ppt))p.ppt=validPpts(p.age).at(-1);return p;},
  preview:r=>`Annual eligible benefit ${money(r.annualIncome)} · Pay ${r.ppt} years · Base annual premium (${r.premiumStatus}) ${money(r.premium)}\nFirst benefit: policy year ${r.startYear} end · ${r.mode==='flexi'?'Flexi':'Regular'} Income`,
  note:'Illustrative plan inputs only. Premium and exact benefits require an official LIC Benefit Illustration. Income subject to survival and all due premiums paid.',
  videoNote:'Narrated presentation · illustration only, not a binding quote.',loadVideo:()=>import('../jeevan-utsav/video.mjs?v=3')
 },
 '770':{
  id:'770',context:{scenario:['anniversary']},title:'Bima Platinum',folder:'bima-platinum',defaults:{age:25,ppt:15,term:30,bsa:300000,mode:'yearly',channel:'agent',existing:false},keys:['age','ppt','term','bsa','mode','channel','existing'],numeric:['age','ppt','term','bsa'],booleans:['existing'],
  model:()=>globalThis.BimaPlatinumBenefits,cover:r=>r.bsa,
  current(){const selected=globalThis.BimaPlanContext?.getProfile?.();if(selected)return selected;const p={...this.defaults};for(const k of this.keys){const id={age:'Age',ppt:'Ppt',term:'Term',bsa:'Bsa',mode:'Mode',channel:'Channel',existing:'Existing'}[k],el=document.getElementById('policyExample'+id);if(el)p[k]=k==='existing'?el.checked:this.numeric.includes(k)?Number(el.value):el.value;}return p;},
  fields(p){const m=this.model();return [select('age','Entry age',Array.from({length:56},(_,i)=>[i,i===0?'Under 1 (30+ days)':i+' years'])),number('bsa','Cover amount (₹)',300000,1e9,10000),select('ppt','Pay for (PPT)',m.validPpts(p.age)),select('term','Policy term',m.validTerms(p.age,p.ppt)),select('mode','Payment mode',[['yearly','Yearly'],['halfYearly','Half-yearly'],['quarterly','Quarterly'],['monthly','Monthly (NACH / salary)']]),select('channel','Purchase channel',[['agent','Through agent'],['online','Direct online'],['cis','LIC employee (CIS)']]),{key:'existing',label:'Eligible existing LIC policyholder / beneficiary',type:'checkbox'}];},
  normalize(p,key){const m=this.model();if(key==='age'){const ppts=m.validPpts(p.age);if(!ppts.includes(p.ppt))p.ppt=ppts[0];if(p.age<18&&p.channel==='online')p.channel='agent';}if(['age','ppt'].includes(key)){const terms=m.validTerms(p.age,p.ppt);if(!terms.includes(p.term))p.term=terms.reduce((a,b)=>Math.abs(a-p.term)<Math.abs(b-p.term)?a:b,terms[0]);}return p;},
  preview:r=>`Premium ${money(r.installment)} / ${r.period} · Pay ${r.ppt} years\nIncome ${money(r.regular)} / year · Booster ${money(r.booster)}\nMaturity ${money(r.maturity)}`,
  note:'Standard-life base plan · riders / extras excluded · LIC quote से final confirmation',
  videoNote:'Presentation layout and original recordings. Booster deferral stays in the interactive link.',
  loadVideo:()=>import('../bima-platinum/video.mjs?v=6')
 },
 '733':{
  id:'733',title:'Jeevan Lakshya',folder:'jeevan-lakshya',defaults:{age:30,term:25,sa:200000,goal:'Education'},keys:['age','term','sa','goal'],numeric:['age','term','sa'],booleans:[],
  model:()=>({calculate:p=>{if(!['Education','Career','Marriage','Other'].includes(p.goal))throw Error('Choose a listed goal.');const result=computePlan({age:p.age,term:p.term,sumAssured:p.sa});return {...result,sa:p.sa,goal:p.goal,installment:result.annual,period:'year'};},money}),cover:r=>r.sa,
  current(){return globalThis.LICPlanContext?.getProfile?.()||{age:Number(domValue('customerAge',30)),term:Number(domValue('policyTerm',25)),sa:Number(domValue('targetSumAssured',200000)),goal:'Education'};},
  fields(p){return [select('age','Entry age',Array.from({length:33},(_,i)=>i+18)),select('term','Policy term (PPT = term − 3)',eligibleTerms(p.age)),number('sa','Cover amount (₹)',200000,1e9,10000),select('goal','Child’s goal',['Education','Career','Marriage','Other'])];},
  normalize(p,key){if(key==='age'&&!eligibleTerms(p.age).includes(p.term))p.term=eligibleTerms(p.age).at(-1);return p;},
  preview:r=>`Annual base premium (${r.premiumStatus}): ${money(r.annual)} · Pay ${r.ppt} years\nSurvival maturity: ${money(r.guaranteedMaturity)} + applicable bonuses\nAfter an in-force death: ${money(r.annualIncome)} / eligible year; ${money(r.deathMaturity)} at maturity, subject to safeguards`,
  note:'Premiums are indicative except for exact brochure samples. Confirm with LIC before quoting. Flagged rates are unavailable. Future bonuses are not guaranteed. Premium excludes rider charges and assumed bonuses.',
  videoNote:'Presentation includes an optional Term Rider scenario; rider premium quoted separately. Future bonuses are not guaranteed.',
  loadVideo:()=>import('../jeevan-lakshya/video.mjs?v=3')
 }
};
export const planIds=Object.freeze(Object.keys(definitions));
export function getPlan(id){const plan=definitions[id];if(!plan)throw Error('This plan is not registered.');return plan;}
export function sharingFor(plan){return globalThis.createPlanSharing({...plan,model:plan.model(),base:new URL('../'+plan.folder+'/',import.meta.url).href});}
