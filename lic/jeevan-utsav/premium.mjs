// Plan 771, UIN 512N363V02. Brochure/worked rates override the candidate matrix.
// Source data and verification are recorded in docs/lic-life-reserve.md.
import candidate from './premium-rates.candidate.mjs';
// 14 Oct 2025 LIC brochure p.11 (Rs 5 lakh, offline, annual, standard life).
// CO/PD/239 30 Sep 2024 worked example: age 30, PPT 10, rate 112.95.
import {validPpts,isValidBsa} from './eligibility.mjs';
const rates=Object.freeze({10:{5:219.15,8:145.2,12:88.5,16:59.8},30:{5:220.3,8:145.2,10:112.95,12:88.55,16:60.05},50:{5:237.25,8:145.2,12:90.45,16:66.95}});
const rebates=[[2.5,4.5,5.75],[2.3,4.25,5.5],[2.2,4,5.25],[2.1,3.75,5],[2,3.6,4.75],[1.9,3.5,4.5],[1.8,3.4,4.25],[1.7,3.3,4],[1.6,3.2,3.75],[1.5,3.1,3.5],[1.4,3,3.25],[1.3,2.9,3]];
export function premiumFor(age,ppt,bsa){
 if(!validPpts(age).includes(ppt)||!isValidBsa(bsa))return null;
 const verifiedRate=rates[age]?.[ppt];
 const rate=verifiedRate??candidate.rates[age]?.[ppt];
 if(!Number.isFinite(rate))return null;
 const slab=bsa>=5e6?2:bsa>=25e5?1:bsa>=1e6?0:-1;
 const rebate=slab<0?0:rebates[ppt-5][slab];
 const annual=Math.round((rate-rebate)*bsa/1000);
 const source=verifiedRate===undefined?'LICPlanCalc · indicative':age===30&&ppt===10?'2024 worked rate':'2025 LIC brochure';
 return {annual,total:annual*ppt,source,rate,rebate,status:verifiedRate===undefined?'indicative':'source-backed'};
}
