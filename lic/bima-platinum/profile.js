/* Shared sender setup, backed by the existing Bima model. DOB is never serialized. */
(function(root){
 'use strict';const model=root.BimaPlatinumBenefits;
 root.mountBimaProfile=function(host,onChange){
  const params=new URLSearchParams(location.search);let profile={...model.defaults};
  for(const k of ['age','ppt','term','bsa'])if(params.has(k))profile[k]=Number(params.get(k));
  for(const k of ['mode','channel'])if(params.has(k))profile[k]=params.get(k);
  if(params.has('existing'))profile.existing=params.get('existing')==='true';
  try{model.calculate(profile);}catch{profile={...model.defaults};}
  const fields=p=>[
   {key:'ppt',label:'Premium Paying Term (PPT)',numeric:true,options:model.validPpts(p.age)},
   {key:'bsa',label:'Sum Assured (₹)',min:300000,step:10000},
   {key:'term',label:'Policy term',numeric:true,options:model.validTerms(p.age,p.ppt)},
   {key:'mode',label:'Payment mode',options:[['yearly','Yearly'],['halfYearly','Half-yearly'],['quarterly','Quarterly'],['monthly','Monthly']]},
   {key:'channel',advanced:true,label:'Purchase channel',options:[['agent','Through agent'],...(p.age>=18?[['online','Direct online']]:[]),['cis','LIC employee (CIS)']]},
   {key:'existing',advanced:true,label:'Eligible existing LIC policyholder',type:'checkbox'}
  ];
  host.innerHTML='<div id="policyCommonSetup"></div><p id="policyExistingPreview" class="policy-existing-preview"></p><p id="policyProfileError" class="policy-profile-error" role="status"></p><p id="policyPremiumPreview" class="policy-premium-preview" aria-live="polite"></p>';
  const picker=host.querySelector('#policyCommonSetup');let result=null;
  const controller=root.LICPlanSetup.mount(picker,{profile,minAge:0,maxAge:55,fields,
   ids:{age:'policyExampleAge',ppt:'policyExamplePpt',bsa:'policyExampleBsa',term:'policyExampleTerm',mode:'policyExampleMode',channel:'policyExampleChannel',existing:'policyExampleExisting'},
   normalize(p,key,info){
    if(info&&info.days<30)throw Error('Entry requires at least 30 completed days.');p.existing=String(p.existing)==='true';if(p.age<18&&p.channel==='online')p.channel='agent';
    const ppts=model.validPpts(p.age).filter(t=>!info||(info.completed>=model.rules[t][0]&&(info.completed>0||info.days>=30)));
    if(!ppts.includes(p.ppt))p.ppt=ppts[0];
    const terms=model.validTerms(p.age,p.ppt);if(!terms.includes(p.term))p.term=terms.reduce((best,n)=>Math.abs(n-p.term)<Math.abs(best-p.term)?n:best,terms[0]);return p;
   },
   validate(p,info){if(info&&(info.completed<model.rules[p.ppt]?.[0]||info.days<30))throw Error('Date of birth is not eligible for this PPT.');return model.calculate(p);},
   onChange(value,p){result=value;profile=p;host.querySelector('#policyPremiumPreview').textContent=value?'Premium '+model.money(value.installment)+' / '+value.period:'';
    host.querySelector('#policyExistingPreview').textContent=value?'Guaranteed Additions '+model.money(value.ga):'';onChange(value);}
  });
  return {getResult:()=>result,url(path){const url=new URL(path,location.href);for(const [k,v] of Object.entries(controller.getProfile()))url.searchParams.set(k,String(v));const scenario=params.get('scenario');if(['business','anniversary'].includes(scenario))url.searchParams.set('scenario',scenario);return url.href;}};
 };
})(globalThis);
