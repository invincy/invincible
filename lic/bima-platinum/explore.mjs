import {compareFD,existingIncentive,exemptionIllustration} from '../shared/fd-comparison.mjs';
import {mountBimaGuide} from './guided-explore.mjs?v=2';
import {createPlanExplorer,animateExplorer} from '../shared/plan-explorer.mjs?v=2';

const model=globalThis.BimaPlatinumBenefits,money=model.money;
const percent=n=>n.toLocaleString('en-IN',{maximumFractionDigits:3})+'%';
const policyUrl='https://licindia.in/documents/20121/1860176/Final_Policy%2BDocument%2BLIC%27s%2BBima%2BPlatinum.pdf/9235a4a2-d3c7-0c4c-72e2-6c6f05c22603?t=1788330356571';
const brochureUrl='https://licindia.in/documents/20121/1860176/LIC%2BBima%2Bplatinum%2BSales%2Bbrochure.pdf/ae9590c9-2c2d-6dca-c180-5bbb3f956dab?t=1788330413553';
const icons={
 fd:'<svg viewBox="0 0 64 64"><path class="icon-tone" d="m8 23 24-13 24 13v27H8Z"/><path d="m7 23 25-13 25 13ZM10 49h44M7 54h50M15 28v16m11-16v16m12-16v16m11-16v16"/><circle cx="32" cy="19" r="2"/><ellipse class="icon-tone" cx="48" cy="47" rx="10" ry="5"/><path d="M39 47v7c0 5 19 5 19 0v-7M39 50c0 5 19 5 19 0"/><ellipse cx="48.5" cy="47" rx="9.5" ry="4.5"/></svg>',
 loan:'<svg viewBox="0 0 64 64"><circle class="icon-tone" cx="41" cy="19" r="13"/><circle cx="41" cy="19" r="11"/><path d="M37 14h8m-8 4h8m-7-4c6 0 6 7 0 7l7 5M9 39l9-5 12 5h10a4 4 0 0 1 0 8H29m15-7 8-5a4 4 0 0 1 5 6L42 54H24L11 48M7 35l7 1v21H7Z"/><path class="icon-tone" d="m15 38 9-4 12 6h7l10-5 4 6-15 13H24l-9-5Z"/></svg>',
 benefits:'<svg viewBox="0 0 64 64"><path class="icon-tone" d="m32 7 20 8v17c0 13-20 25-20 25S12 45 12 32V15Z"/><path d="m32 7 20 8v17c0 13-20 25-20 25S12 45 12 32V15Zm-11 25 8 8 15-17"/><path d="M8 14 5 11m51 3 3-3M7 28H3m54 0h4"/></svg>',
 flex:'<svg viewBox="0 0 64 64"><path class="icon-tone" d="M10 48h10V34H10Zm17 0h10V24H27Zm17 0h10V13H44Z"/><path d="M8 54h49M10 48h10V34H10Zm17 0h10V24H27Zm17 0h10V13H44ZM10 24l13-9 12 2L51 5m-8 0h8v8"/></svg>'
};
const facts=rows=>'<dl class="explore-facts">'+rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')+'</dl>';

export function mountFDComparison(host,getPolicy,settings={rate:6.05,taxSlab:15,cess:true},{onExplain=null,animate=true}={}) {
  host.classList.add('fd-comparison');
  host.innerHTML=`<p class="fd-eyebrow">Same money. Same withdrawals.</p><h2>FD में invest करें तो?</h2><p class="fd-subtitle" data-fd-profile></p><button class="fd-listen" type="button" data-fd-explain>▶ सुनकर समझें</button>
    <div class="fd-controls"><label>FD rate · % p.a.<input data-fd-rate type="number" min="0" max="20" step="0.05" inputmode="decimal" aria-label="FD annual interest rate"></label><label>Tax slab · on FD interest<select data-fd-tax aria-label="Tax slab on FD interest">${[0,5,10,15,20,25,30].map(n=>`<option value="${n}">${n===0?'0% · No tax':n+'%'}</option>`).join('')}</select></label></div>
    <div class="fd-assumptions-row"><label class="fd-checkbox"><input data-fd-cess type="checkbox">Include 4% cess</label><p class="fd-effective" data-fd-effective></p></div>
    <p class="fd-household">Couple’s combined income · ₹15 lakh / year<br><small>15% is an editable FD-interest tax assumption, not a household tax assessment.</small></p><p class="fd-error" role="status" data-fd-error></p>
    <div class="fd-output" aria-live="polite" data-fd-output></div>`;
  const explainButton=host.querySelector('[data-fd-explain]');explainButton.hidden=!onExplain;if(onExplain)explainButton.addEventListener('click',onExplain);
  const q=selector=>host.querySelector(selector),rate=q('[data-fd-rate]'),tax=q('[data-fd-tax]'),cess=q('[data-fd-cess]'),output=q('[data-fd-output]');
  rate.value=settings.rate;tax.value=settings.taxSlab;cess.checked=settings.cess;
  function update(){
    const r=getPolicy();host.hidden=!r;if(!r){output.replaceChildren();return;}
    let c;try{
      if(rate.value.trim()==='')throw new Error();
      c=compareFD(r,{rate:Number(rate.value),taxSlab:Number(tax.value),cess:cess.checked});
    }catch{q('[data-fd-error]').textContent='FD rate 0% से 20% के बीच रखें।';output.replaceChildren();return;}
    settings.rate=c.rate;settings.taxSlab=c.taxSlab;settings.cess=c.cess;
    q('[data-fd-error]').textContent='';
    q('[data-fd-profile]').textContent=`${money(r.installment)} / ${r.period} · ${r.ppt} years · ${money(r.bsa)} BSA`;
    q('[data-fd-effective]').textContent=`Effective tax ${percent(c.taxRate*100)}`;
    const eligible=exemptionIllustration(r),comparable=c.taxSlab===0||eligible;
    const difference=Math.abs(c.difference),max=Math.max(r.maturity,c.balance,1);
    const verdict=!c.funded?`FD year ${c.firstShortfallYear} में पूरी withdrawal fund नहीं कर पाती। कुल ${money(c.shortfall)} की कमी।`
      :!comparable?'इस premium पर LIC tax exemption assume नहीं की गई है। LIC figure before tax है; after-tax winner नहीं दिखाया गया।'
      :difference<1?'इन assumptions पर दोनों का final amount लगभग बराबर है।'
      :`${c.difference>0?'FD में':'Bima Platinum में'} ${money(difference)} अधिक ${c.taxSlab?'· eligible LIC payouts tax-exempt':'· before tax'}।`;
    output.innerHTML=`<div class="fd-matched" data-explore-enter><span aria-hidden="true">⇄</span><span><b>${money(r.regular)} / year</b> · years ${r.ppt}–${r.term-1}<br><b>+ ${money(r.booster)} Booster</b> · year ${r.boosterYear}</span></div>
      <div class="fd-endpoint"><span>इन withdrawals के बाद</span><strong>Year ${r.term}</strong></div>
      <div class="fd-bars"><div class="fd-lic" data-explore-enter><div class="fd-bar-head"><span>Bima Platinum<br><small>${eligible?'Tax-exempt payouts*':'Before tax · exemption not assumed'}</small></span><strong data-fd-lic>${money(r.maturity)}</strong></div><div class="fd-bar-track"><i data-compare-bar style="width:${r.maturity/max*100}%"></i></div></div>
      <div class="fd-fd" data-explore-enter><div class="fd-bar-head"><span>FD balance<br><small>${c.taxSlab?'After assumed tax':'Before tax'}</small></span><strong data-fd-balance>${money(c.balance)}</strong></div><div class="fd-bar-track"><i data-compare-bar style="width:${c.balance/max*100}%"></i></div></div></div>
      <p class="fd-verdict" data-shortfall="${!c.funded}" data-fd-verdict>${verdict}</p>
      <p class="fd-tax-note" data-fd-tax-note>${eligible?'LIC payouts tax-exempt* · eligible-policy illustration.':'Selected premium exceeds the illustrated exemption limits.'} <small>*Aggregate eligible non-ULIP annual premiums ≤ ₹5 lakh; premium ≤ 10% of actual capital sum assured. Other-policy and statutory exclusions apply.</small></p><p class="fd-rate-note">Constant-rate illustration · future FD renewal rates बदल सकती हैं।</p>
      <div class="fd-metrics"><span>LIC annualised return<b data-fd-irr>${c.policyIRR===null?'—':percent(c.policyIRR*100)}</b></span><span>FD effective annual growth<b>${percent(c.effectiveAnnual*100)}</b></span></div>
      <details class="fd-method"><summary>Assumptions & year-wise figures</summary>
      <p>FD rate ${percent(c.rate)} पूरे ${r.term} years और हर renewal पर same मानी है; future rates guaranteed नहीं हैं। Quarterly compounding, selected payment mode की exact deposit dates और anniversary withdrawals use किए हैं। Modal deposits के लिए quarterly growth को monthly intervals में proportion किया है।</p>
      <p>Tax slab ${percent(c.taxSlab)}${c.cess?' + 4% cess':''} FD interest पर लागू मानी है और investment से deduct की है। Tax timing approximation; surcharge, rebates और deductions excluded. LIC exemption illustration assumes an eligible individual policy and eligible aggregate premiums within ₹5 lakh annually; premium must stay within 10% of actual capital sum assured. Other policies and personal exclusions are not assessed. Death claims have separate exemption rules.</p>
      <p>यह receive-as-due comparison है: Booster year ${r.boosterYear} में withdraw होता है। दोनों में ${money(c.totalDeposits)} invest होते हैं; scheduled pre-maturity withdrawals ${money(c.scheduledWithdrawals)} हैं। FD में shortfall हो तो extra deposits या negative-balance borrowing नहीं जोड़ी गई है।</p>
      <p>LIC figure = 100% BSA + GA. Earlier income या Booster maturity से deduct नहीं होते। Life cover इस investment-only comparison में price नहीं किया है। FD maturities withdrawals से match मानी हैं; premature penalties, riders और underwriting extras excluded.</p>
      <p>6.05% starting reference: <a href="https://sbi.bank.in/web/interest-rates/deposit-rates/retail-domestic-term-deposits" target="_blank" rel="noopener">SBI 5–10 year public FD rate</a>, checked 9 Dec 2026. <a href="https://sbi.bank.in/web/personal-banking/investments-deposits/deposits/reinvestment-plan" target="_blank" rel="noopener">Compounding</a> · <a href="${policyUrl}" target="_blank" rel="noopener">LIC policy</a> · <a href="https://wm.incometaxindia.gov.in/w/schedule-ii-9" target="_blank" rel="noopener">Insurance tax conditions</a></p>
      <div class="fd-table-wrap"><table><caption>FD balance after that anniversary’s withdrawals; start-of-year deposits at their due dates.</caption><thead><tr><th>Year</th><th>Withdrawal due</th><th>FD balance</th><th>Unfunded</th></tr></thead><tbody>${c.years.map(y=>`<tr><td>${y.year}</td><td>${money(y.withdrawal)}</td><td>${money(y.balance)}</td><td>${y.shortfall>.005?money(y.shortfall):'—'}</td></tr>`).join('')}</tbody></table></div></details>`;
    if(animate)animateExplorer(output);
    else output.querySelectorAll('[data-explore-enter]').forEach(el=>el.removeAttribute('data-explore-enter'));
  }
  const events=[[rate,'input'],[tax,'change'],[cess,'change']];events.forEach(([el,event])=>el.addEventListener(event,update));
  update();return {update,sync(){rate.value=settings.rate;tax.value=settings.taxSlab;cess.checked=settings.cess;update();},destroy(){events.forEach(([el,event])=>el.removeEventListener(event,update));output.__exploreMotion?.destroy();}};
}

globalThis.mountBimaExplore=function(host,{getResult,onOpen=()=>{},onClose=()=>{},fdSettings=null,presentation=false}){
  const settings=fdSettings||{rate:6.05,taxSlab:15,cess:true};
  const article=(body,content)=>{body.innerHTML='<article class="explore-article" data-explore-enter>'+content+'</article>';};
  const explorer=createPlanExplorer({host,title:'Bima Platinum',morePlans:new URL('../agent/',location.href).href,presentation,summary:()=>{const r=getResult();return r?`${money(r.bsa)} cover · ${money(r.installment)} / ${r.period}`:'';},onOpen,onClose,topics:[
    {id:'fd',title:'FD से तुलना',description:'Same investment. Same withdrawals.',icon:icons.fd,render(body){const r=getResult();if(!r)return;const tool=mountFDComparison(body.appendChild(document.createElement('section')),()=>getResult(),settings,{animate:false});return()=>tool.destroy();}},
    {id:'loan',title:'Policy पर Loan',description:'ज़रूरत पर access करें',icon:icons.loan,render(body){article(body,`<p class="fd-eyebrow">Access when needed</p><h3 class="explore-lead">Policy के against loan</h3><p>पहला policy year पूरा होने और एक full year का premium pay होने पर loan उपलब्ध है। Limit surrender value पर है, BSA पर नहीं।</p>${facts([['During PPT · in-force','50% SV before 2 full years’ premiums; 75% after'],['During PPT · paid-up','40% SV before 2 full years’ premiums; 65% after'],['After PPT','Up to 65% SV; loan interest ≤ 50% Regular Income']])}<p>Loan और interest benefits से recover हो सकते हैं। Loan लेने से income deferral प्रभावित होती है; unpaid interest से policy foreclosure भी हो सकता है।</p><details class="fd-method"><summary>Interest rate & official terms</summary><p>1 May 2026–30 Apr 2027 में sanctioned loans के लिए 9.5% p.a., compounding half-yearly, उस loan के term के लिए। भविष्य के sanction rates अलग हो सकते हैं। Exact eligible loan के लिए current surrender value और LIC quote चाहिए।</p><a href="${policyUrl}" target="_blank" rel="noopener">LIC policy · Part D, clause 5 ↗</a></details>`);}},
    {id:'benefits',title:'आपके Benefits',description:'Income, cover & extra GA',icon:icons.benefits,render(body){const r=getResult();if(!r)return;const inc=existingIncentive(r,model);article(body,`<p class="fd-eyebrow">Your selected policy</p><h3 class="explore-lead">${money(r.maturity)}<br>at maturity</h3>${facts([['Regular Income',`${money(r.regular)} × ${r.regularCount}`],['Booster · year '+r.boosterYear,money(r.booster)],['Full Basic Sum Assured',money(r.bsa)],['Accrued Guaranteed Additions',money(r.ga)],['Existing-holder extra GA',`${r.existing?'Included':'If eligible'} · +${money(inc.extraGA)}`],['GA rate · without → with incentive',`${percent(inc.without.gaRate/10)} → ${percent(inc.withIncentive.gaRate/10)}`]])}<p>Existing policyholder incentive premium कम नहीं करता। ${r.existing?'आपकी maturity में extra GA included है।':'Eligibility select करने पर maturity में extra GA जुड़ता है।'} Annual Income और Booster वही रहते हैं।</p><p>Life cover: Sum Assured on Death ${money(r.deathSA)} + accrued GA; policy floors, risk commencement और claim conditions लागू हैं। All premiums paid और survival पर scheduled benefits मिलते हैं।</p><a href="${brochureUrl}" target="_blank" rel="noopener">Benefits & incentive eligibility · LIC brochure ↗</a>`);}},
    {id:'flex',title:'Income की Choice',description:'अभी लें या बाद के लिए रखें',icon:icons.flex,render(body){const r=getResult();if(!r)return;article(body,`<p class="fd-eyebrow">Your income choice</p><h3 class="explore-lead">लें। या accumulate करें।</h3><p>Regular Income ${money(r.regular)} और Booster ${money(r.booster)} को अलग-अलग defer कर सकते हैं, maximum maturity तक।</p>${facts([['Written request','At least 3 months before the benefit is due'],['Outstanding policy loan','Must be nil when electing deferral'],['Withdrawal','Entire accumulated Regular / Booster balance'],['Accumulation','From each benefit’s due date; completed months']])}<p>Rate हर benefit की due-date cohort पर set होती है: previous financial year के last trading day की 5-year semi-annual G-Sec yield minus 1 percentage point। 5.78% reference केवल 1 May 2026–30 Apr 2027 में due benefits के लिए है; आपके future payouts की rate अभी guaranteed नहीं है।</p><p>Withdrawal करने से future deferral अपने-आप cancel नहीं होती। Cancel करने पर future payments फिर due dates पर आते हैं। Loan लेने पर अलग restrictions लागू हैं। FD comparison receive-as-due option use करता है।</p><a href="${policyUrl}" target="_blank" rel="noopener">LIC policy · Part D, clause 10 ↗</a>`);}}
  ].map(item=>({...item,render(body){
    const policy=getResult();if(!policy)return;
    const guideRoot=document.createElement('section');body.append(guideRoot);
    let reference,content;
    if(item.id==='fd'){reference=document.createElement('div');reference.className='guide-tool';body.append(reference);content=reference;}
    else {reference=document.createElement('details');reference.className='guide-policy-details';reference.innerHTML='<summary>Policy terms & sources</summary><div></div>';body.append(reference);content=reference.querySelector('div');}
    const oldCleanup=item.render(content);
    const guide=mountBimaGuide(guideRoot,{topic:item.id,policy,fdTool:item.id==='fd'?reference:null});
    if(item.id==='fd')guideRoot.insertBefore(reference,guideRoot.querySelector('[data-guide-status]'));
    return()=>{guide.destroy();oldCleanup?.();};
  }}))});
  return {...explorer,update(){if(!getResult())explorer.close();else explorer.refresh();}};
};
globalThis.mountBimaFDComparison=mountFDComparison;
