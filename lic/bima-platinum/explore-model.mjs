// Educational state only. It never mutates the locked policy or quotes a loan
// without LIC's surrender value, claim floors or underwriting information.
export function loanIllustration(policy,year,status='inforce') {
  if(!Number.isInteger(year)||year<0||year>=policy.term||!['inforce','paidup'].includes(status))throw Error('Invalid loan illustration');
  const eligible=year>=1;
  const duringPPT=year<policy.ppt;
  const percent=!eligible?0:!duringPPT?65:status==='inforce'?(year>=2?75:50):(year>=2?65:40);
  return {year,status,eligible,duringPPT,percent,
    note:!eligible?'पहला policy year और एक full year का premium पूरा होने पर।':duringPPT?'Surrender value पर limit · required premiums paid मानकर।':'Maximum 65% surrender value; effective annual loan interest ≤ 50% eligible Regular Income.'};
}

export function coverComponents(policy,year) {
  if(!Number.isInteger(year)||year<0||year>=policy.term)throw Error('Invalid illustrated year');
  const paidYears=Math.min(year,policy.ppt),ga=policy.annualPremium*policy.gaRate/1000*paidYears*(paidYears+1)/2;
  return {year,riskStarted:year>=policy.riskStart,deathSA:policy.deathSA,ga,
    paidPremiums:policy.annualOutgo*paidYears,components:policy.deathSA+ga};
}

export function deferredBooster(policy,{rate,years,withdrawn=false},model) {
  if(!Number.isFinite(rate)||rate<0||rate>12||!Number.isInteger(years)||years<0||years>policy.term-policy.boosterYear||typeof withdrawn!=='boolean')throw Error('Invalid deferral illustration');
  const p=model.boosterProjection(policy,rate/100,years*12);
  return {...p,year:policy.boosterYear+years,interest:p.value-p.principal,withdrawn,remaining:withdrawn?0:p.value};
}
