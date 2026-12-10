import {mountGuidedExplanation} from '../shared/guided-explanation.mjs';
import {exploreRecordings} from './explore-recordings.mjs?v=2';
import {existingIncentive} from '../shared/fd-comparison.mjs';
import {loanIllustration,coverComponents,deferredBooster} from './explore-model.mjs';

const model=globalThis.BimaPlatinumBenefits,money=model.money;
const range=(field,label,min,max,value,step=1)=>`<label class="guide-range">${label}<input type="range" data-guide-field="${field}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const choice=(field,items,value)=>`<div class="guide-choice" role="group">${items.map(([key,label])=>`<label><input type="radio" name="guide-${field}" data-guide-field="${field}" value="${key}" ${key===value?'checked':''}><span>${label}</span></label>`).join('')}</div>`;
const valueCard=(label,value,note='',extra='')=>`<article class="guide-value" data-guide-enter ${extra}><p>${label}</p><strong>${value}</strong>${note?`<small>${note}</small>`:''}</article>`;
const coin='<span class="guide-coin" data-guide-flow aria-hidden="true">₹</span>';
const arrow='<span class="guide-arrow" aria-hidden="true">↓</span>';
const flow=(label,value)=>`<div class="guide-transfer" data-guide-flow><span>${label}</span><b>${value}</b><span aria-hidden="true">→</span></div>`;
const note=text=>`<p class="guide-note">${text}</p>`;

export function mountBimaGuide(root,{topic,policy,fdTool=null}) {
  const r=policy,inc=existingIncentive(r,model);
  const state={year:1,status:'inforce',outstanding:true,existing:r.existing,coverYear:r.ppt,
    choice:'defer',rate:5.78,years:r.term-r.boosterYear,withdrawn:false,cancelled:false};
  const steps=exploreRecordings.filter(s=>s.topic===topic).map(s=>({...s,url:new URL(`./assets/audio/explore/${s.id}.mp3?v=${s.sha256.slice(0,12)}`,import.meta.url).href}));
  function figure(index){
    if(topic==='fd'){
      if(index===0)return `<div class="guide-person" data-guide-enter><span>आपका investment</span><strong>${money(r.installment)} / ${r.period}</strong><small>Same dates · ${r.ppt} years</small></div><div class="guide-split">${coin}${arrow}${coin}</div><div class="guide-two">${valueCard('Bima Platinum',money(r.totalPremium),'Total deposits','data-guide-beat="1" data-comparison-side="lic"')}${valueCard('FD',money(r.totalPremium),'Total deposits','data-guide-beat="1" data-comparison-side="fd"')}</div>${note('एक ही payment schedule। दोनों में बराबर रकम invest होती है।')}`;
      if(index===1)return `<div class="guide-equal" data-guide-enter><span>Bima Platinum</span><b>=</b><span>FD withdrawals</span></div><div class="guide-stack">${valueCard('Regular Income',money(r.regular)+' / year',`Years ${r.ppt}–${r.term-1} · ${r.regularCount} payments`,'data-guide-beat="0"')}${flow('Same annual withdrawal','दोनों से')}${valueCard('70% Booster',money(r.booster),`Year ${r.boosterYear} · additional withdrawal`,'data-guide-beat="1"')}</div>${note('FD से income और पूरा Booster निकालने के बाद बचा balance compare करेंगे।')}`;
      return `<p class="guide-compare-cue" data-guide-enter>अब FD rate और tax बदलें। Same withdrawals के बाद बची रकम देखें।</p>`;
    }
    if(topic==='loan'){
      const l=loanIllustration(r,state.year,state.status);
      if(index===0)return `<div class="guide-year" data-guide-enter><small>Illustrated policy year</small><strong>${state.year}</strong><span>${l.eligible?'Eligibility reached':'अभी eligible नहीं'}</span></div><div class="guide-milestones"><span data-guide-beat="0">Policy starts</span><i></i><span data-guide-beat="1">1 year complete</span><i></i><span data-guide-beat="2">Premium paid</span></div>${note('एक policy year पूरा और एक full year का premium paid होना चाहिए। नीचे year बदलकर देखें।')}`;
      if(index===1)return `${valueCard('Maximum loan limit',l.eligible?l.percent+'%':'Not yet','of surrender value · BSA पर नहीं','data-guide-beat="1"')}<div class="guide-equal" data-guide-enter><span>Policy year ${state.year}</span><span>${l.duringPPT?'During PPT':'After PPT'}</span><span>${state.status==='inforce'?'In-force':'Paid-up'}</span></div>${note(l.note)}${note('यह eligibility/percentage illustration है। Exact loan amount के लिए LIC की current surrender value और बाकी conditions चाहिए।')}`;
      return `<div class="guide-stack">${valueCard(state.outstanding?'Outstanding loan':'Loan repaid',state.outstanding?'Loan + interest':'No loan recovery illustrated','Educational example','data-guide-beat="0"')}${flow(state.outstanding?'Recovery from':'Scheduled benefit','Income / claim')}${valueCard('Income deferral',state.outstanding?'Loan से प्रभावित':'Policy conditions apply','Loan terms और sanction-date interest rate LIC से confirm करें।','data-guide-beat="2"')}</div>`;
    }
    if(topic==='benefits'){
      if(index===0)return `<div class="guide-three">${valueCard('Annual Income',money(r.regular),`${r.regularCount} payments`,'data-guide-beat="0"')}${valueCard('Booster',money(r.booster),`Year ${r.boosterYear}`,'data-guide-beat="1"')}${valueCard('Maturity',money(r.maturity),`Year ${r.term}`,'data-guide-beat="2"')}</div><div class="guide-equation" data-guide-enter><span>Full BSA<br><b>${money(r.bsa)}</b></span><i>+</i><span>Accrued GA<br><b>${money(r.ga)}</b></span></div>${note('Earlier Income और Booster maturity से deduct नहीं होते।')}`;
      if(index===1){const preview=state.existing?inc.withIncentive:inc.without;return `<div class="guide-two">${valueCard('Premium',money(preview.installment)+' / '+preview.period,'Premium वही','data-guide-beat="0"')}${valueCard('Extra GA',state.existing?'+'+money(inc.extraGA):money(0),state.existing?'Incentive illustrated':'Without incentive','data-guide-beat="1"')}</div>${valueCard('Illustrated maturity',money(preview.maturity),state.existing?'With eligible existing-holder incentive':'Without existing-holder incentive','data-guide-beat="2"')}${note('Eligibility comparison only · आपका original selected/shared profile नहीं बदलता।')}`;}
      const c=coverComponents(r,state.coverYear);
      if(!c.riskStarted)return `${valueCard('Before risk commencement','Premiums paid return','Without interest · policy conditions apply')}${note(`Risk starts after ${r.riskStart} years for this selected age. यह final claim quote नहीं है।`)}`;
      return `<div class="guide-equation" data-guide-enter><span>Sum Assured on Death<br><b>${money(c.deathSA)}</b></span><i>+</i><span>Accrued GA<br><b>${money(c.ga)}</b></span></div>${valueCard('Illustrated cover components',money(c.components),`At policy year ${state.coverYear} · before claim floors / deductions`,'data-guide-beat="1"')}${note('105% premiums-paid और surrender-value floors, risk commencement और बाकी claim conditions लागू हैं। Final death claim LIC calculate करेगी।')}`;
    }
    if(topic==='flex'){
      const p=deferredBooster(r,state,model);
      if(index===0)return `<div class="guide-person" data-guide-enter><span>Your Booster · year ${r.boosterYear}</span><strong>${money(r.booster)}</strong></div><div class="guide-two">${valueCard('Receive',state.choice==='receive'?'Your goal':'When due',money(r.booster),'data-guide-beat="0"')}${valueCard('Defer',state.choice==='defer'?'LIC accumulation':'For later','Maximum maturity तक','data-guide-beat="1"')}</div>${flow('Selected choice',state.choice==='receive'?'Receive when due':'Keep for later')}${note('Regular Income और Booster को independently defer कर सकते हैं। यहाँ Booster-only illustration है।')}`;
      if(index===1)return `<div class="guide-two">${valueCard('Original Booster',money(p.principal),`Due at year ${r.boosterYear}`,'data-guide-beat="0"')}${valueCard('Illustrative growth','+'+money(p.interest),`${state.rate.toFixed(2)}% assumed · ${state.years} years`,'data-guide-beat="1"')}</div>${valueCard('If Booster is deferred',money(p.value),`At policy year ${p.year}`,'data-guide-beat="2"')}${note('Future rate is set for each benefit’s due-date cohort. 5.78% is only the May 2026–Apr 2027 reference; not a guarantee for your future benefits.')}`;
      return `<div class="guide-two">${valueCard('Illustrated accumulated Booster',money(p.value),`After ${state.years} years`,'data-guide-beat="0"')}${valueCard('Balance after simulated withdrawal',money(p.remaining),p.withdrawn?'Entire balance withdrawn':'Still accumulated','data-guide-beat="1"')}</div>${state.withdrawn?flow('Entire balance → your goal',money(p.value)):note('नीचे Withdraw पर tap करके पूरा balance goal तक जाते देखें।')}<div class="guide-cancel-state" data-guide-enter>Future deferral: <strong>${state.cancelled?'Cancelled · later payments as due':'Continues until cancelled'}</strong></div>${note('Written request और policy conditions apply. यह local illustration है, कोई actual withdrawal request नहीं।')}`;
    }
    return '';
  }
  function controls(index){
    if(topic==='loan')return index<2?range('year','Policy year',0,r.term-1,state.year)+(index===1?choice('status',[['inforce','In-force'],['paidup','Paid-up']],state.status):''):choice('outstanding',[['true','Loan outstanding'],['false','Repaid']],String(state.outstanding));
    if(topic==='benefits')return index===1?choice('existing',[['false','Without incentive'],['true','With incentive']],String(state.existing)):index===2?range('coverYear','Illustrated policy year',0,r.term-1,state.coverYear):'';
    if(topic==='flex')return index===0?choice('choice',[['receive','Receive'],['defer','Defer']],state.choice):index===1?range('years','Waiting period · years',0,r.term-r.boosterYear,state.years)+range('rate','Assumed accumulation rate · %',0,12,state.rate,.01):`<button type="button" class="guide-withdraw" data-guide-action="withdraw">Withdraw entire illustrated balance</button>`+choice('cancelled',[['false','Keep future deferral'],['true','Cancel future deferral']],String(state.cancelled));
    return '';
  }
  const guide=mountGuidedExplanation(root,{topic,steps,renderFigure:figure,renderControls:controls,
    onStep(index){if(fdTool)fdTool.hidden=index!==2;},
    onInput(event,api){
      const el=event.target.closest('[data-guide-field],[data-guide-action]');if(!el)return;
      if(el.dataset.guideAction==='withdraw'){if(event.type!=='click')return;state.withdrawn=!state.withdrawn;el.textContent=state.withdrawn?'Reset illustration':'Withdraw entire illustrated balance';}
      else {if(!['input','change'].includes(event.type))return;const field=el.dataset.guideField;if(['year','coverYear','years','rate'].includes(field))state[field]=Number(el.value);else if(['existing','outstanding','cancelled'].includes(field))state[field]=el.value==='true';else state[field]=el.value;if(['rate','years'].includes(field))state.withdrawn=false;}
      api.refresh();
    }});
  return guide;
}
