import {validPpts,planFor} from './eligibility.mjs';
import {validateChoice} from './choice-model.mjs';
export function mountUtsavSetup(host,{profile,choice=false,onChange=()=>{}}){
 const fields=p=>[
  {key:'ppt',label:'Premium Paying Term (PPT)',numeric:true,options:validPpts(p.age)},
  {key:'bsa',label:'Sum Assured (₹)',min:500000,max:100000000,step:25000},
  ...(choice?[
   {key:'strategy',label:'Income option',options:[['regular','Regular Income'],['reserve','Flexi · When needed'],['annual','Flexi · Annual withdrawal']]},
   {key:'build',label:'Benefits to accumulate (years)',min:0,max:15,step:1,hidden:p.strategy==='regular'},
   {key:'draw',label:'Annual withdrawal (₹)',min:0,max:1000000000,step:1,hidden:p.strategy!=='annual'},
   {key:'lump',label:'One-time withdrawal (₹)',min:0,max:1000000000,step:1,hidden:p.strategy!=='reserve'}
  ]:[{key:'mode',label:'Income option',options:[['regular','Regular Income'],['flexi','Flexi Income']]}])
 ];
 let lastBsa=profile.bsa;
 return globalThis.LICPlanSetup.mount(host,{profile,fields,minAge:18,maxAge:65,
  normalize(p,key){if(!validPpts(p.age).includes(p.ppt))p.ppt=validPpts(p.age).at(-1);if(choice&&key==='bsa'){if(p.draw===lastBsa/10)p.draw=p.bsa/10;if(p.lump===lastBsa/5)p.lump=p.bsa/5;lastBsa=p.bsa;}return p;},
  validate(p){if(choice)return validateChoice(p);planFor(p.age,p.ppt,p.bsa);if(p.bsa>1e8||!['regular','flexi'].includes(p.mode))throw Error('Check plan inputs.');return p;},onChange
 });
}
