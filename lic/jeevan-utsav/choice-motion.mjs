const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};

// Visual stages consume the canonical ledger; no financial rules live here.
export function reserveFrame(model,fraction){
 const f=clamp(fraction),at=f*model.rows.length;
 const index=Math.min(model.rows.length-1,Math.floor(at));
 const row=model.rows[index],part=f===1?1:at-index;
 const credit=row.credit*ease(part/.28);
 const interest=row.interest*ease((part-.28)/.27);
 const withdrawal=row.withdrawn*ease((part-.66)/.24);
 const flow=part<.28?'credit':part<.55?'interest':row.withdrawn&&part>=.66?'withdrawal':'hold';
 return {row,index,part,credit,interest,withdrawal,
  balance:f===1?row.remaining:row.opening+credit+interest-withdrawal,flow};
}

export function optionFrame(fraction){
 const f=clamp(fraction);
 return {regular:ease(f/.2),flexi:ease((f-.2)/.2),interest:ease((f-.46)/.2)};
}
