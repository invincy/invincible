const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
const cueAt=(seconds,cues)=>{
 const index=Math.max(0,cues.findLastIndex(c=>seconds>=c.start));
 const cue=cues[index],local=Math.max(0,seconds-cue.start);
 return {cue,index,local,part:clamp(local/cue.duration)};
};

// Stages come from measured speech joins. Financial amounts only come from the ledger.
export function reserveVariant(model){
 const row=model.drawRows[0];
 return [model.buildRows.length?'build':null,'credit',row.interest?'interest':null,row.withdrawn?'withdraw':null,'hold'].filter(Boolean).join('-');
}

export function buildAnchors(model){
 const n=model.buildRows.length;
 return n<=3?model.buildRows.map((_,i)=>i):[0,Math.floor((n-1)/2),n-1];
}

export function accumulationAnchors(model){
 const last=model.buildRows.length;
 return last<4?Array.from({length:last+1},(_,i)=>i):[0,Math.floor(last/3),Math.floor(last*2/3),last];
}

export function reserveFrame(model,seconds,cues){
 const {cue,local,part}=cueAt(seconds,cues);
 let row=model.drawRows[0],index=model.buildRows.length;
 let credit=row.credit,interest=row.interest,withdrawal=0,transfer=0,flow=cue.key;
 let balance=row.available,waterBalance=balance;
 if(cue.key==='accumulate'){
  flow='accumulating';
  const anchors=accumulationAnchors(model),span=Math.max(1,cue.speechDuration-.25);
  const progress=clamp((local-.25)/span),position=Math.min(anchors.length-1,Math.floor(progress*anchors.length));
  index=anchors[position];row=model.rows[index];
  credit=local>=.25?row.credit:0;interest=local>=.25?row.interest:0;
  balance=local>=.25?row.available:0;
  const from=position?model.rows[anchors[position-1]].available:0;
  waterBalance=from+(balance-from)*ease((local-.25-position*span/anchors.length)/.35);
 }else if(cue.key==='build'){
  const anchors=buildAnchors(model),progress=clamp((local-.2)/Math.max(1,cue.speechDuration-.4));
  index=anchors[Math.min(anchors.length-1,Math.floor(progress*anchors.length))];row=model.rows[index];
  credit=local>=.2?row.credit:0;interest=local>=.2?row.interest:0;
  balance=waterBalance=local>=.2?row.remaining:0;
 }else if(cue.key==='credit'){
  credit=local>=.25?row.credit:0;interest=0;
  balance=waterBalance=row.opening+credit;
 }else if(cue.key==='interest'){
  interest=local>=.35?row.interest:0;
  balance=waterBalance=row.opening+credit+interest;
 }else if(cue.key==='withdraw'){
  flow='withdrawal';transfer=ease((local-.4)/1.6);
  withdrawal=transfer>=1?row.withdrawn:0;
  balance=row.available-withdrawal;
  waterBalance=row.available-row.withdrawn*transfer;
 }else{
  withdrawal=row.withdrawn;balance=waterBalance=row.remaining;transfer=withdrawal?1:0;
 }
 return {row,index,part,local,credit,interest,withdrawal,balance,waterBalance,transfer,flow,
  outflow:cue.key==='withdraw'&&local>=.4?row.withdrawn:0,
  interestReveal:cue.key==='accumulate'&&interest>0?1:cue.key==='interest'?ease(local/.45):0};
}

export function optionFrame(seconds,cues){
 const {index,local,part}=cueAt(seconds,cues);
 return {regular:1,flexi:index>1?1:index===1?ease(local/.4):0,interest:index>=2?ease(local/.45):0,
  deposit:index===0?0:index===1?1:2,stage:cues[index].key,part};
}
