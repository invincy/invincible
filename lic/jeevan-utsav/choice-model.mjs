import {planFor} from './eligibility.mjs';
import {flexiLedger} from './flexiLedger.mjs';

export const STRATEGIES = Object.freeze(['regular','reserve','annual']);
export const DEFAULT_CHOICE = Object.freeze({age:30,ppt:10,bsa:500000,lang:'hi',strategy:'annual',build:3,draw:50000,lump:100000});

export function validateChoice(profile){
 const p={...DEFAULT_CHOICE,...profile};
 const plan=planFor(p.age,p.ppt,p.bsa);
 if(!['hi','gu'].includes(p.lang)||!STRATEGIES.includes(p.strategy))throw new RangeError('Invalid presentation option.');
 if(!Number.isInteger(p.age)||p.age<18||p.age>65||p.bsa>1e8)throw new RangeError('Check age and Basic Sum Assured.');
 if(!Number.isInteger(p.build)||p.build<0||p.build>15)throw new RangeError('Choose 0–15 annual benefits to accumulate.');
 for(const key of ['draw','lump'])if(!Number.isSafeInteger(p[key])||p[key]<0||p[key]>1e9)throw new RangeError('Check the withdrawal amount.');
 return {...p,plan};
}

export function readChoice(search){
 const q=new URLSearchParams(search),p={...DEFAULT_CHOICE};
 for(const key of Object.keys(p))if(q.has(key))p[key]=['lang','strategy'].includes(key)?q.get(key):Number(q.get(key));
 if(!q.has('draw'))p.draw=p.bsa/10;
 if(!q.has('lump'))p.lump=p.bsa/5;
 return validateChoice(p);
}

export function choiceUrl(profile,base){
 const p=validateChoice(profile),url=new URL(base);
 url.search='';url.hash='';url.searchParams.set('view','shared');
 for(const key of Object.keys(DEFAULT_CHOICE))url.searchParams.set(key,String(p[key]));
 return url.href;
}

export function choiceScenario(profile){
 const p=validateChoice(profile),{plan}=p,firstDraw=plan.startYear+p.build;
 // All strategies use the same horizon: ten anniversaries from the selected draw start.
 const lastYear=firstDraw+9;
 const goals=p.strategy==='regular'?[]:Array.from({length:p.strategy==='annual'?10:1},(_,i)=>({id:'draw-'+i,year:firstDraw+i,requested:p.strategy==='annual'?p.draw:p.lump}));
 const flexiRows=flexiLedger({firstYear:plan.startYear,annualIncome:plan.annualIncome,lastYear,goals});
 const rows=p.strategy==='regular'?flexiRows.map(r=>({...r,opening:0,interest:0,available:r.credit,maxDraw:null,withdrawn:r.credit,remaining:0,goals:[]})):flexiRows;
 const buildRows=rows.filter(r=>r.year<firstDraw);
 const drawRows=rows.filter(r=>r.year>=firstDraw);
 const totalWithdrawn=p.strategy==='regular'?rows.length*plan.annualIncome:rows.reduce((sum,r)=>sum+r.withdrawn,0);
 return {profile:p,plan,firstDraw,lastYear,rows,buildRows,drawRows,builtReserve:buildRows.at(-1)?.remaining??0,totalWithdrawn:Math.round(totalWithdrawn*100)/100,reserve:p.strategy==='regular'?0:rows.at(-1).remaining,capped:rows.some(r=>r.goals.some(g=>g.status==='capped'))};
}
