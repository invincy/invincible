/* Cash-flow comparison, not an FD quote. Rates and marginal tax are explicit
 * constant assumptions. Quarterly net growth is interpolated for modal deposits.
 * No borrowing, unreported top-ups, surrender values or life-cover valuation. */
export function policyCashflows(policy) {
  const {term,ppt,frequency,installment,regular,booster,boosterYear,maturity}=policy;
  if (![term,ppt,frequency,installment,regular,booster,boosterYear,maturity].every(Number.isFinite) ||
      !Number.isInteger(term) || !Number.isInteger(ppt) || ppt<=0 || term<=ppt ||
      ![1,2,4,12].includes(frequency) || installment<=0 || regular<0 || booster<0 || maturity<0 ||
      !Number.isInteger(boosterYear) || boosterYear<ppt || boosterYear>=term) throw new Error('Invalid policy cash flows');
  const events=Array.from({length:term*12+1},(_,month)=>({month,deposit:0,regular:0,booster:0,maturity:0}));
  for(let month=0;month<ppt*12;month+=12/frequency)events[month].deposit=installment;
  for(let year=ppt;year<term;year++)events[year*12].regular=regular;
  events[boosterYear*12].booster=booster;
  events[term*12].maturity=maturity;
  return events;
}

export function annualIRR(events) {
  const npv=rate=>events.reduce((sum,e)=>sum+(e.regular+e.booster+e.maturity-e.deposit)/Math.pow(1+rate,e.month/12),0);
  let low=-.95,high=1;
  while(npv(high)>0 && high<128)high*=2;
  if(npv(low)<0 || npv(high)>0)return null;
  for(let i=0;i<120;i++){const mid=(low+high)/2;if(npv(mid)>0)low=mid;else high=mid;}
  return (low+high)/2;
}

export function compareFD(policy,{rate=6.05,taxSlab=0,cess=true}={}) {
  if(!Number.isFinite(rate)||rate<0||rate>20||!Number.isFinite(taxSlab)||taxSlab<0||taxSlab>40||typeof cess!=='boolean')throw new Error('Invalid FD assumptions');
  const events=policyCashflows(policy),taxRate=taxSlab/100*(cess?1.04:1);
  const quarterNet=rate/400*(1-taxRate),monthlyFactor=Math.pow(1+quarterNet,1/3);
  let balance=0,shortfall=0,firstShortfallYear=null,totalDeposits=0,totalWithdrawals=0;
  const years=[];
  for(const event of events){
    if(event.month)balance*=monthlyFactor;
    balance+=event.deposit;totalDeposits+=event.deposit;
    const due=event.regular+event.booster,paid=Math.min(balance,due);
    balance-=paid;totalWithdrawals+=paid;
    if(due-paid>.000001){shortfall+=due-paid;firstShortfallYear??=event.month/12;}
    if(event.month%12===0)years.push({year:event.month/12,balance,deposit:event.deposit,withdrawal:due,shortfall:due-paid});
  }
  const difference=balance-policy.maturity;
  return {rate,taxSlab,taxRate,cess,effectiveAnnual:Math.pow(1+quarterNet,4)-1,
    balance,difference,shortfall,firstShortfallYear,totalDeposits,totalWithdrawals,years,
    scheduledWithdrawals:policy.regular*(policy.term-policy.ppt)+policy.booster,
    policyIRR:annualIRR(events),funded:shortfall<.005};
}

export function existingIncentive(policy,model) {
  const without=model.calculate({...policy,existing:false}),withIncentive=model.calculate({...policy,existing:true});
  return {without,withIncentive,extraGA:withIncentive.ga-without.ga,
    extraRate:withIncentive.gaRate-without.gaRate,selected:policy.existing};
}

// Illustration eligibility only: other policies and personal exclusions are outside this model.
export function exemptionIllustration(policy) {
  return Number.isFinite(policy.annualOutgo)&&Number.isFinite(policy.deathSA)&&policy.annualOutgo<=500000&&policy.annualOutgo<=policy.deathSA*.1;
}
