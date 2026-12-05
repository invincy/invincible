const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};

// Visual stages consume the canonical ledger; no financial rules live here.
export function reserveFrame(model,fraction){
 const f=clamp(fraction),at=f*model.rows.length;
 const index=Math.min(model.rows.length-1,Math.floor(at));
 const row=model.rows[index],part=f===1?1:at-index;
 const credit=part>=.06?row.credit:0;
 const interest=part>=.28?row.interest:0;
 const withdrawal=part>=.66?row.withdrawn:0;
 const flow=part<.28?'credit':part<.55?'interest':row.withdrawn&&part>=.66?'withdrawal':'hold';
 return {row,index,part,credit,interest,withdrawal,
  balance:f===1?row.remaining:row.opening+credit+interest-withdrawal,flow};
}

export function optionFrame(fraction){
 const f=clamp(fraction);
 return {regular:ease(f/.2),flexi:ease((f-.2)/.2),interest:ease((f-.46)/.2),deposit:f<.42?0:f<.76?1:2};
}
