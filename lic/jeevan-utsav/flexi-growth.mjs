const clamp=x=>Math.max(0,Math.min(1,x));
// Each anniversary builds, then holds its exact ledger amount for reading.
// The audio builder uses this same fraction for its annual credit sounds.
export const YEAR_RISE_FRACTION=.62;
export function hasNarratedCadence(goals,startAge){
 return goals.length===3&&[...goals].sort((a,b)=>a.age-b.age).every((g,i)=>g.age===startAge+2+i*4);
}
export function growthFrame(steps,base,progress){
 if(!steps.length)return {balance:base,row:null,settled:true};
 const position=clamp(progress)*steps.length;
 const index=Math.min(steps.length-1,Math.floor(position));
 const row=steps[index],part=clamp((position-index)/YEAR_RISE_FRACTION);
 const prior=index?steps[index-1].remaining:base;
 return {balance:prior+(row.available-prior)*part,row,settled:part===1};
}
