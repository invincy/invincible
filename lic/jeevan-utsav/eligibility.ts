// LIC Jeevan Utsav 771 · 512N363V02. Official brochure effective 22 Sep 2025.
// Age at entry: minimum completed age, maximum nearer birthday. Adult UI uses nearer-birthday age.
export const PLAN = Object.freeze({number:771,uin:'512N363V02',minBsa:500000,annualRate:.1,flexiRate:.055,maxDraw:.75});
export const TERMS = Object.freeze(Array.from({length:12},(_,i)=>{
  const ppt=i+5;
  return {ppt,minCompleted:ppt<=8?8:ppt===16?0:16-ppt,
    minDays:ppt===16?30:0,maxNearest:Math.min(65,75-ppt),startYear:ppt<=8?11:ppt+3};
}));
export type EntryAge={nearest:number;completed:number;days?:number};
export function validPpts(age:EntryAge|number):number[]{
  const a=typeof age==='number'?{nearest:age,completed:age}:age;
  if(!Number.isInteger(a.nearest)||!Number.isInteger(a.completed)||a.completed<0||
     a.nearest<a.completed||a.nearest>a.completed+1||a.nearest>65)return [];
  return TERMS.filter(t=>a.nearest<=t.maxNearest&&a.completed>=t.minCompleted&&
    (!t.minDays||a.completed>0||(a.days??0)>=t.minDays)&&
    a.completed+t.startYear-1>=18).map(t=>t.ppt);
}
export function incomeStartYear(ppt:number):number {
  const t=TERMS.find(x=>x.ppt===ppt);if(!t)throw new RangeError('PPT must be 5–16 years');return t.startYear;
}
export function isValidBsa(bsa:number):boolean{
  return Number.isSafeInteger(bsa)&&bsa>=PLAN.minBsa&&
    (bsa<=2400000?bsa%25000===0:bsa%100000===0);
}
export function stepBsa(bsa:number,direction:number):number{
  if(!isValidBsa(bsa))throw new RangeError('Invalid Basic Sum Assured');
  if(direction>0)return bsa+(bsa<2400000?25000:100000);
  return Math.max(PLAN.minBsa,bsa-(bsa<=2400000?25000:100000));
}
export function planFor(age:number,ppt:number,bsa:number){
  if(!validPpts(age).includes(ppt))throw new RangeError('PPT not eligible for age');
  if(!isValidBsa(bsa))throw new RangeError('Invalid Basic Sum Assured');
  const first=incomeStartYear(ppt);
  return {age,ppt,bsa,annualIncome:bsa/10,startYear:first,startAge:age+first,
    premiumCeaseAge:age+ppt,gaAnnual:bsa*40/1000,gaTotal:bsa*40/1000*ppt,
    switchDeadlineYears:first-1.5};
}
