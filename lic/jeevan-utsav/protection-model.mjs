import {planFor} from './eligibility.mjs';
import {premiumFor} from './premium.mjs';

// In-force adult policy, at the stated policy-year end, after that year's draw.
// LIC 512N363V02 Part C 1.A, 1.B and 2. No loan, rider or paid-up adjustments.
export function protectionAmounts({bsa,ppt,year,annualizedPremium,flexiReserve=0}){
 if(!Number.isSafeInteger(bsa)||bsa<=0||!Number.isInteger(ppt)||ppt<5||ppt>16||!Number.isInteger(year)||year<1||year>150||!Number.isFinite(annualizedPremium)||annualizedPremium<=0||!Number.isFinite(flexiReserve)||flexiReserve<0)throw new RangeError('Invalid protection illustration.');
 const cents=n=>Math.round(n*100);
 const sumAssuredOnDeath=Math.max(cents(bsa),7*cents(annualizedPremium));
 const guaranteedAdditions=cents(bsa*.04)*Math.min(year,ppt);
 const premiumsPaid=cents(annualizedPremium)*Math.min(year,ppt);
 const minimumBenefit=Math.round(premiumsPaid*1.05);
 const minimumTopUp=Math.max(0,minimumBenefit-sumAssuredOnDeath-guaranteedAdditions);
 const deathBenefit=sumAssuredOnDeath+guaranteedAdditions+minimumTopUp;
 const reserve=cents(flexiReserve);
 return Object.fromEntries(Object.entries({sumAssuredOnDeath,guaranteedAdditions,premiumsPaid,minimumBenefit,minimumTopUp,deathBenefit,reserve,total:deathBenefit+reserve}).map(([key,value])=>[key,value/100]));
}

export function protectionFor(profile,{year,mode,rows=[]}){
 const plan=planFor(profile.age,profile.ppt,profile.bsa);
 if(!['regular','flexi'].includes(mode)||!Number.isInteger(year)||year<1||year>150)throw new RangeError('Invalid protection year or option.');
 const premium=premiumFor(plan.age,plan.ppt,plan.bsa);
 // A missing anniversary must never silently erase a Flexi reserve.
 const row=year>=plan.startYear&&mode==='flexi'?rows.find(r=>r.year===year):null;
 if(year>=plan.startYear&&mode==='flexi'&&!row)throw new RangeError('Missing illustrated Flexi year.');
 if(!premium)return {plan,year,premium,amounts:null};
 return {plan,year,premium,amounts:protectionAmounts({bsa:plan.bsa,ppt:plan.ppt,year,annualizedPremium:premium.annual,flexiReserve:row?.remaining??0})};
}

// Income actually paid by this anniversary, kept distinct from the death claim.
export function familyValueFor(profile,{year,mode,rows=[]}){
 const result=protectionFor(profile,{year,mode,rows});
 const eligibleYears=Math.max(0,year-result.plan.startYear+1);
 let incomeReceived;
 if(mode==='regular')incomeReceived=Math.round(result.plan.annualIncome*100)*eligibleYears/100;
 else{
  const paid=rows.filter(r=>r.year<=year);
  if(paid.some(r=>!Number.isFinite(r.withdrawn)||r.withdrawn<0))throw new RangeError('Invalid withdrawal history.');
  incomeReceived=paid.reduce((sum,r)=>sum+Math.round(r.withdrawn*100),0)/100;
 }
 return {...result,incomeReceived,eligibleYears};
}
