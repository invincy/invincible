// Anniversary-only model (whole annual intervals). Actual servicing uses completed months.
// Integer paise arithmetic; 75% cap rounded DOWN to avoid exceeding contract limit.
// Only accrued annual survival benefits enter this ledger, never premium or guaranteed additions.
export type Goal={id:string;year:number;requested:number};
export type LedgerRow={year:number;opening:number;interest:number;credit:number;available:number;
  maxDraw:number;withdrawn:number;remaining:number;goals:Array<{id:string;requested:number;draw:number;status:string}>};
export function flexiLedger({firstYear,annualIncome,lastYear,goals=[]}:{
  firstYear:number;annualIncome:number;lastYear:number;goals?:Goal[]
}):LedgerRow[]{
  if(!Number.isInteger(firstYear)||firstYear<1||!Number.isInteger(lastYear)||lastYear<firstYear||
     lastYear>150||!Number.isFinite(annualIncome)||annualIncome<=0)throw new RangeError('Invalid ledger parameters');
  const ids=new Set<string>();
  for(const g of goals){
    if(!g.id||ids.has(g.id)||!Number.isInteger(g.year)||g.year<firstYear||g.year>lastYear||
       !Number.isFinite(g.requested)||g.requested<0)throw new RangeError('Invalid goal');
    ids.add(g.id);
  }
  const credit=Math.round(annualIncome*100);
  if(!Number.isSafeInteger(credit))throw new RangeError('Income too large');
  const money=(p:number)=>p/100; const rows:LedgerRow[]=[];let balance=0;
  for(let year=firstYear;year<=lastYear;year++){
    const opening=balance;
    const interest=year===firstYear?0:Math.round(opening*55/1000);
    const available=opening+interest+credit;
    if(!Number.isSafeInteger(available))throw new RangeError('Balance exceeds supported precision');
    const cap=Math.floor(available*3/4);let draw=0;let used=false;
    const results:LedgerRow['goals']=[];
    for(const g of goals.filter(x=>x.year===year)){
      const requested=Math.round(g.requested*100);
      if(!Number.isSafeInteger(requested))throw new RangeError('Requested amount too large');
      const allowed=used?0:Math.min(requested,cap);
      let status=used&&requested>0?'blocked':allowed<requested?'capped':allowed>0?'drawn':'deferred';
      if(allowed>0){used=true;draw=allowed;}
      results.push({id:g.id,requested:money(requested),draw:money(allowed),status});
    }
    balance=available-draw;
    rows.push({year,opening:money(opening),interest:money(interest),credit:money(credit),available:money(available),
      maxDraw:money(cap),withdrawn:money(draw),remaining:money(balance),goals:results});
  }
  return rows;
}
