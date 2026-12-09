document.addEventListener('DOMContentLoaded',()=>{
  const model=globalThis.BimaPlatinumBenefits;
  const get=id=>document.getElementById(id);
  const money=model.money;
  const sharing=globalThis.BimaSharing,view=sharing.read(window.location.search);
  document.body.dataset.shared=String(view.shared);
  let controller;
  const shareTools=null;
  const videoHost=get('policyVideoTools');
  videoHost.hidden=view.shared;
  const videoTools=null;
  let currentResult=null;
  const fdSettings={rate:6.05,taxSlab:0,cess:true,licExempt:false};
  const fdComparison=globalThis.mountBimaFDComparison?.(get('fdComparison'),()=>currentResult,fdSettings,{onExplain:()=>explorer?.open('fd')});
  const explorer=globalThis.mountBimaExplore?.(get('calculatorExploreHost'),{getResult:()=>currentResult,fdSettings,onClose:()=>fdComparison?.sync()});
  get('calculatorExploreButton').disabled=!explorer;
  get('calculatorExploreButton').addEventListener('click',()=>explorer?.open());
  function render(result) {
    currentResult=result;
    fdComparison?.update();explorer?.update();
    get('calculatorExploreEntry').hidden=!result;
    get('policyResults').hidden=get('cashflowSection').hidden=!result;
    get('presentationLink').hidden=!result;
    shareTools?.update();
    videoTools?.update();
    if(!result) {
      for(const id of ['benefitSummary','policyDetails','cashflowRows'])get(id).replaceChildren();
      return;
    }
    const r=result;
    const gaPercent=(r.gaRate/10).toLocaleString('en-IN',{maximumFractionDigits:3});
    const cards=[['Premium',`${money(r.installment)} / ${r.period}`,`${r.ppt} years तक`],
      ['Regular income',`${money(r.regular)} / year`,`Year ${r.ppt} end से ${r.term-1} तक`],
      ['70% Booster',money(r.booster),`Year ${r.boosterYear} end पर`],
      [`Guaranteed Additions · ${gaPercent}%`,money(r.ga),'हर साल, अब तक pay किए गए कुल Annualized Premiums पर'],
      ['Maturity',money(r.maturity),`Year ${r.term} पर`],
      ['Total premiums',money(r.totalPremium),`${r.frequency} payment${r.frequency===1?'':'s'} / year`]];
    const without=model.calculate({...r,existing:false}),withIncentive=model.calculate({...r,existing:true});
    cards.push([r.existing?'Existing policyholder · extra GA included':'Existing policyholder · extra GA if eligible',
      '+'+money(withIncentive.ga-without.ga),
      `${(without.gaRate/10).toLocaleString('en-IN',{maximumFractionDigits:3})}% → ${(withIncentive.gaRate/10).toLocaleString('en-IN',{maximumFractionDigits:3})}% GA · premium वही`]);
    get('benefitSummary').innerHTML=cards.map(([label,value,note])=>`<article><h2>${label}</h2><strong>${value}</strong><p>${note}</p></article>`).join('');
    const details=[['Cover amount',money(r.bsa)],['Life cover (Sum Assured on Death)',money(r.deathSA)],
      ['Annualized premium (without modal loading)',money(r.annualPremium)],['Annual outgo in selected mode',money(r.annualOutgo)],
      ['Applicable GA rate on cumulative annualized premiums',`${gaPercent}% (₹${r.gaRate} per ₹1,000)`],['Regular income payments',String(r.regularCount)],
      ['Total scheduled survival benefits',money(r.totalBenefits)]];
    get('policyDetails').innerHTML=details.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
    get('riskNote').textContent=r.riskStart?'Below age 8: risk starts after two years or the anniversary at/after age 8, whichever is earlier. Before risk starts, death benefit is premiums paid without interest.':'Risk cover starts on acceptance of risk.';
    get('cashflowCaption').textContent=`${r.term}-year schedule · ${money(r.bsa)} cover`;
    get('cashflowRows').innerHTML=model.schedule(r).map(e=>`<tr><th scope="row">${e.year}</th>${['premium','regular','booster','maturity'].map(k=>`<td>${e[k]?money(e[k]):'—'}</td>`).join('')}</tr>`).join('');
    if(controller)get('presentationLink').href=controller.url(view.shared?'index.html':'presentations.html');
  }
  if(view.shared) {
    get('policyShareTools').hidden=true;
    document.querySelector('.intro').textContent='आपका plan · बिना login के देखें';
    sharing.summary(get('policyExampleSelection'),view.result);
    controller={getResult:()=>view.result,url:path=>view.result?sharing.url(view.result,path):path};
    render(view.result);
  } else controller=window.mountBimaProfile(get('policyExampleSelection'),result=>{render(result);});
  get('presentationLink').href=controller.url(view.shared?'index.html':'presentations.html');
  shareTools?.update();
  videoTools?.update();
});
