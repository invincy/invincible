import {compareFD,existingIncentive} from '../shared/fd-comparison.mjs';
import {createPlanExplorer,animateExplorer} from '../shared/plan-explorer.mjs';

const model=globalThis.BimaPlatinumBenefits,money=model.money;
const percent=n=>n.toLocaleString('en-IN',{maximumFractionDigits:3})+'%';
const policyUrl='https://licindia.in/documents/20121/1860176/Final_Policy%2BDocument%2BLIC%27s%2BBima%2BPlatinum.pdf/9235a4a2-d3c7-0c4c-72e2-6c6f05c22603?t=1788330356571';
const brochureUrl='https://licindia.in/documents/20121/1860176/LIC%2BBima%2Bplatinum%2BSales%2Bbrochure.pdf/ae9590c9-2c2d-6dca-c180-5bbb3f956dab?t=1788330413553';
const icons={fd:'<svg viewBox="0 0 28 28"><path d="M4 11h20M6 11v11m5-11v11m6-11v11m5-11v11M3 24h22M3 8l11-5 11 5Z"/></svg>',loan:'<svg viewBox="0 0 28 28"><path d="M4 16h5l4 4h7l4-5m-12 0h5a2 2 0 0 1 0 4M4 14v10m15-12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"/></svg>',benefits:'<svg viewBox="0 0 28 28"><path d="m14 3 9 4v7c0 6-9 11-9 11S5 20 5 14V7Zm-5 11 3 3 7-7"/></svg>',flex:'<svg viewBox="0 0 28 28"><path d="M4 23h20M6 19v-5m6 5V9m6 10V4m-11 6 5-5 5 2 6-4"/></svg>'};
const facts=rows=>'<dl class="explore-facts">'+rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')+'</dl>';

export function mountFDComparison(host,getPolicy,settings={rate:6.05,taxSlab:0,cess:true,licExempt:false}) {
  host.classList.add('fd-comparison');
  host.innerHTML=`<p class="fd-eyebrow">Same money. Same withdrawals.</p><h2>FD में invest करें तो?</h2><p class="fd-subtitle" data-fd-profile></p>
    <div class="fd-controls"><label>FD rate · % p.a.<input data-fd-rate type="number" min="0" max="20" step="0.05" inputmode="decimal" aria-label="FD annual interest rate"></label><label>Tax slab · on FD interest<select data-fd-tax aria-label="Tax slab on FD interest">${[0,5,10,15,20,25,30].map(n=>`<option value="${n}">${n===0?'0% · No tax':n+'%'}</option>`).join('')}</select></label></div>
    <div class="fd-assumptions-row"><label class="fd-checkbox"><input data-fd-cess type="checkbox">Include 4% cess</label><p class="fd-effective" data-fd-effective></p></div>
    <label class="fd-checkbox" data-fd-exemption-label hidden><input data-fd-exempt type="checkbox">Assume LIC payouts are tax-exempt</label><p class="fd-error" role="status" data-fd-error></p>
    <div class="fd-output" aria-live="polite" data-fd-output></div>`;
  const q=selector=>host.querySelector(selector),rate=q('[data-fd-rate]'),tax=q('[data-fd-tax]'),cess=q('[data-fd-cess]'),exempt=q('[data-fd-exempt]'),output=q('[data-fd-output]');
  rate.value=settings.rate;tax.value=settings.taxSlab;cess.checked=settings.cess;exempt.checked=settings.licExempt;
  function update(){
    const r=getPolicy();host.hidden=!r;if(!r){output.replaceChildren();return;}
    let c;try{
      if(rate.value.trim()==='')throw new Error();
      c=compareFD(r,{rate:Number(rate.value),taxSlab:Number(tax.value),cess:cess.checked});
    }catch{q('[data-fd-error]').textContent='FD rate 0% से 20% के बीच रखें।';output.replaceChildren();return;}
    settings.rate=c.rate;settings.taxSlab=c.taxSlab;settings.cess=c.cess;settings.licExempt=exempt.checked;
    q('[data-fd-error]').textContent='';q('[data-fd-exemption-label]').hidden=c.taxSlab===0;
    q('[data-fd-profile]').textContent=`${money(r.installment)} / ${r.period} · ${r.ppt} years · ${money(r.bsa)} BSA`;
    q('[data-fd-effective]').textContent=`Effective tax ${percent(c.taxRate*100)}`;
    const comparable=c.taxSlab===0||settings.licExempt;
    const difference=Math.abs(c.difference),max=Math.max(r.maturity,c.balance,1);
    const verdict=!c.funded?`FD year ${c.firstShortfallYear} में पूरी withdrawal fund नहीं कर पाती। कुल ${money(c.shortfall)} की कमी।`
      :!comparable?'FD amount tax के बाद है। Fair after-tax comparison के लिए LIC की tax eligibility confirm करें।'
      :difference<1?'इन assumptions पर दोनों का final amount लगभग बराबर है।'
      :`${c.difference>0?'FD में':'Bima Platinum में'} ${money(difference)} अधिक ${c.taxSlab?'· LIC payouts tax-exempt मानने पर':'· before tax'}।`;
    output.innerHTML=`<div class="fd-matched" data-explore-enter><span aria-hidden="true">⇄</span><span><b>${money(r.regular)} / year</b> · years ${r.ppt}–${r.term-1}<br><b>+ ${money(r.booster)} Booster</b> · year ${r.boosterYear}</span></div>
      <div class="fd-endpoint"><span>इन withdrawals के बाद</span><strong>Year ${r.term}</strong></div>
      <div class="fd-bars"><div class="fd-lic" data-explore-enter><div class="fd-bar-head"><span>Bima Platinum<br><small>${c.taxSlab&&settings.licExempt?'Tax-exempt assumed':'Contractual maturity'}</small></span><strong data-fd-lic>${money(r.maturity)}</strong></div><div class="fd-bar-track"><i data-compare-bar style="width:${r.maturity/max*100}%"></i></div></div>
      <div class="fd-fd" data-explore-enter><div class="fd-bar-head"><span>FD balance<br><small>${c.taxSlab?'After assumed tax':'Before tax'}</small></span><strong data-fd-balance>${money(c.balance)}</strong></div><div class="fd-bar-track"><i data-compare-bar style="width:${c.balance/max*100}%"></i></div></div></div>
      <p class="fd-verdict" data-shortfall="${!c.funded}" data-fd-verdict>${verdict}</p>
      <p class="fd-rate-note">Constant-rate illustration · future FD renewal rates बदल सकती हैं।</p>
      <div class="fd-metrics"><span>LIC annualised return<b data-fd-irr>${c.policyIRR===null?'—':percent(c.policyIRR*100)}</b></span><span>FD effective annual growth<b>${percent(c.effectiveAnnual*100)}</b></span></div>
      <details class="fd-method"><summary>Assumptions & year-wise figures</summary>
      <p>FD rate ${percent(c.rate)} पूरे ${r.term} years और हर renewal पर same मानी है; future rates guaranteed नहीं हैं। Quarterly compounding, selected payment mode की exact deposit dates और anniversary withdrawals use किए हैं। Modal deposits के लिए quarterly growth को monthly intervals में proportion किया है।</p>
      <p>Tax slab ${percent(c.taxSlab)}${c.cess?' + 4% cess':''} FD interest पर लागू मानी है और investment से deduct की है। Tax timing approximation; surcharge, rebates और deductions excluded. LIC amounts contractual हैं; tax exemption automatic confirm नहीं की गई है।</p>
      <p>यह receive-as-due comparison है: Booster year ${r.boosterYear} में withdraw होता है। दोनों में ${money(c.totalDeposits)} invest होते हैं; scheduled pre-maturity withdrawals ${money(c.scheduledWithdrawals)} हैं। FD में shortfall हो तो extra deposits या negative-balance borrowing नहीं जोड़ी गई है।</p>
      <p>LIC figure = 100% BSA + GA. Earlier income या Booster maturity से deduct नहीं होते। Life cover इस investment-only comparison में price नहीं किया है। FD maturities withdrawals से match मानी हैं; premature penalties, riders और underwriting extras excluded.</p>
      <p>6.05% starting reference: <a href="https://sbi.bank.in/web/interest-rates/deposit-rates/retail-domestic-term-deposits" target="_blank" rel="noopener">SBI 5–10 year public FD rate</a>, checked 9 Dec 2026. <a href="https://sbi.bank.in/web/personal-banking/investments-deposits/deposits/reinvestment-plan" target="_blank" rel="noopener">Compounding</a> · <a href="${policyUrl}" target="_blank" rel="noopener">LIC policy</a> · <a href="https://wm.incometaxindia.gov.in/w/schedule-ii-9" target="_blank" rel="noopener">Insurance tax conditions</a></p>
      <div class="fd-table-wrap"><table><caption>FD balance after that anniversary’s withdrawals; start-of-year deposits at their due dates.</caption><thead><tr><th>Year</th><th>Withdrawal due</th><th>FD balance</th><th>Unfunded</th></tr></thead><tbody>${c.years.map(y=>`<tr><td>${y.year}</td><td>${money(y.withdrawal)}</td><td>${money(y.balance)}</td><td>${y.shortfall>.005?money(y.shortfall):'—'}</td></tr>`).join('')}</tbody></table></div></details>`;
    animateExplorer(output);
  }
  const events=[[rate,'input'],[tax,'change'],[cess,'change'],[exempt,'change']];events.forEach(([el,event])=>el.addEventListener(event,update));
  update();return {update,sync(){rate.value=settings.rate;tax.value=settings.taxSlab;cess.checked=settings.cess;exempt.checked=settings.licExempt;update();},destroy(){events.forEach(([el,event])=>el.removeEventListener(event,update));output.__exploreMotion?.destroy();}};
}

globalThis.mountBimaExplore=function(host,{getResult,onOpen=()=>{},onClose=()=>{},fdSettings=null}){
  const settings=fdSettings||{rate:6.05,taxSlab:0,cess:true,licExempt:false};
  const article=(body,content)=>{body.innerHTML='<article class="explore-article" data-explore-enter>'+content+'</article>';};
  const explorer=createPlanExplorer({host,title:'Bima Platinum',morePlans:new URL('../agent/',location.href).href,onOpen,onClose,topics:[
    {id:'fd',title:'FD से compare करें',description:'Same deposits · same withdrawals',icon:icons.fd,render(body){const r=getResult();if(!r)return;const tool=mountFDComparison(body.appendChild(document.createElement('section')),()=>getResult(),settings);return()=>tool.destroy();}},
    {id:'loan',title:'Loan कैसे मिलेगा?',description:'Eligibility, limits & interest',icon:icons.loan,render(body){article(body,`<p class="fd-eyebrow">Access when needed</p><h3 class="explore-lead">Policy के against loan</h3><p>पहला policy year पूरा होने और एक full year का premium pay होने पर loan उपलब्ध है। Limit surrender value पर है, BSA पर नहीं।</p>${facts([['During PPT · in-force','50% SV before 2 full years’ premiums; 75% after'],['During PPT · paid-up','40% SV before 2 full years’ premiums; 65% after'],['After PPT','Up to 65% SV; loan interest ≤ 50% Regular Income']])}<p>Loan और interest benefits से recover हो सकते हैं। Loan लेने से income deferral प्रभावित होती है; unpaid interest से policy foreclosure भी हो सकता है।</p><details class="fd-method"><summary>Interest rate & official terms</summary><p>1 May 2026–30 Apr 2027 में sanctioned loans के लिए 9.5% p.a., compounding half-yearly, उस loan के term के लिए। भविष्य के sanction rates अलग हो सकते हैं। Exact eligible loan के लिए current surrender value और LIC quote चाहिए।</p><a href="${policyUrl}" target="_blank" rel="noopener">LIC policy · Part D, clause 5 ↗</a></details>`);}},
    {id:'benefits',title:'Benefits & extra GA',description:'आपके selected plan के exact figures',icon:icons.benefits,render(body){const r=getResult();if(!r)return;const inc=existingIncentive(r,model);article(body,`<p class="fd-eyebrow">Your selected policy</p><h3 class="explore-lead">${money(r.maturity)}<br>at maturity</h3>${facts([['Regular Income',`${money(r.regular)} × ${r.regularCount}`],['Booster · year '+r.boosterYear,money(r.booster)],['Full Basic Sum Assured',money(r.bsa)],['Accrued Guaranteed Additions',money(r.ga)],['Existing-holder extra GA',`${r.existing?'Included':'If eligible'} · +${money(inc.extraGA)}`],['GA rate · without → with incentive',`${percent(inc.without.gaRate/10)} → ${percent(inc.withIncentive.gaRate/10)}`]])}<p>Existing policyholder incentive premium कम नहीं करता। ${r.existing?'आपकी maturity में extra GA included है।':'Eligibility select करने पर maturity में extra GA जुड़ता है।'} Annual Income और Booster वही रहते हैं।</p><p>Life cover: Sum Assured on Death ${money(r.deathSA)} + accrued GA; policy floors, risk commencement और claim conditions लागू हैं। All premiums paid और survival पर scheduled benefits मिलते हैं।</p><a href="${brochureUrl}" target="_blank" rel="noopener">Benefits & incentive eligibility · LIC brochure ↗</a>`);}},
    {id:'flex',title:'Income अभी या बाद में?',description:'Regular Income & Booster deferral',icon:icons.flex,render(body){const r=getResult();if(!r)return;article(body,`<p class="fd-eyebrow">Your income choice</p><h3 class="explore-lead">लें। या accumulate करें।</h3><p>Regular Income ${money(r.regular)} और Booster ${money(r.booster)} को अलग-अलग defer कर सकते हैं, maximum maturity तक।</p>${facts([['Written request','At least 3 months before the benefit is due'],['Outstanding policy loan','Must be nil when electing deferral'],['Withdrawal','Entire accumulated Regular / Booster balance'],['Accumulation','From each benefit’s due date; completed months']])}<p>Rate हर benefit की due-date cohort पर set होती है: previous financial year के last trading day की 5-year semi-annual G-Sec yield minus 1 percentage point। 5.78% reference केवल 1 May 2026–30 Apr 2027 में due benefits के लिए है; आपके future payouts की rate अभी guaranteed नहीं है।</p><p>Withdrawal करने से future deferral अपने-आप cancel नहीं होती। Cancel करने पर future payments फिर due dates पर आते हैं। Loan लेने पर अलग restrictions लागू हैं। FD comparison receive-as-due option use करता है।</p><a href="${policyUrl}" target="_blank" rel="noopener">LIC policy · Part D, clause 10 ↗</a>`);}}
  ]});
  return {...explorer,update(){if(!getResult())explorer.close();else explorer.refresh();}};
};
globalThis.mountBimaFDComparison=mountFDComparison;
