const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};

export function summarySteps(model){
 const steps=[];
 if(model.buildRows.length)steps.push({key:'build',from:model.plan.startYear,to:model.firstDraw-1,value:model.builtReserve,count:model.buildRows.length});
 const taken=model.rows.filter(row=>row.withdrawn>0);
 if(taken.length)steps.push({key:'take',from:taken[0].year,to:taken.at(-1).year,value:model.totalWithdrawn,count:taken.length,uniform:taken.every(row=>row.withdrawn===taken[0].withdrawn)?taken[0].withdrawn:null});
 steps.push({key:'remain',from:model.lastYear,to:model.lastYear,value:model.reserve});
 return steps;
}

export const summaryVariant=model=>summarySteps(model).map(step=>step.key).join('-');

// Boundaries come from separately decoded speech segments, not guessed fractions.
export function summaryFrame(model,seconds,cues){
 const at=Math.max(0,cues.findLastIndex(cue=>seconds>=cue.start));
 const cue=cues[at],progress=clamp((seconds-cue.start)/cue.duration);
 const values={};let payment=null;
 for(const step of summarySteps(model)){
  const i=cues.findIndex(c=>c.key===step.key);
  if(i>at){values[step.key]=null;continue;}
  if(i<at||step.key==='remain'){values[step.key]=step.value;continue;}
  const rows=step.key==='build'?model.buildRows:model.rows.filter(row=>row.withdrawn>0);
  if(step.key==='take'){
   const count=Math.min(rows.length,1+Math.floor(clamp(progress/.82)*rows.length));
   values.take=Math.round(rows.slice(0,count).reduce((sum,row)=>sum+row.withdrawn,0)*100)/100;
   const row=rows[count-1];payment={count,total:rows.length,amount:row.withdrawn,year:row.year};
   continue;
  }
  const position=clamp(progress/.82)*rows.length;
  const n=Math.min(rows.length-1,Math.floor(position)),part=position>=rows.length?1:position-n;
  const before=step.key==='build'?rows[n].opening:rows.slice(0,n).reduce((sum,row)=>sum+row.withdrawn,0);
  const target=step.key==='build'?rows[n].remaining:before+rows[n].withdrawn;
  values[step.key]=before+(target-before)*ease(part);
 }
 return {active:cue.key,index:at,progress,values,payment};
}
