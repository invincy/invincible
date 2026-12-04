import {tr} from './locale.mjs';
import {FLEXI_TIMING,LEGACY_FLEXI_TIMING} from './flexi-timing.mjs?v=2';
import {growthFrame,hasNarratedCadence} from './flexi-growth.mjs';
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*clamp(t);
export function mountFlexiJourney(root,{language,p,goals,ledger,goalLabel,goalPhoto,money,locked,horizon,onSelect,active}){
 const clock=()=>{const set=hasNarratedCadence(goals,p.startAge)?FLEXI_TIMING:LEGACY_FLEXI_TIMING;return set[language]??set.gu;};
 let frame=0,last=-1,chapter=0;const t=s=>tr(language,s),m=n=>money(Math.round(n)),ordered=()=>[...goals].sort((a,b)=>a.age-b.age);
 root.innerHTML='<div class="journey-tabs" id="journeyTabs"></div><div class="journey-rail" aria-hidden="true"><i id="journeyPosition"></i></div><div class="journey-stage"><div class="journey-age" id="journeyAge"></div><div class="journey-tank"><svg viewBox="0 0 240 235" aria-label="Life Reserve"><defs><linearGradient id="tankGlass"><stop stop-color="#85e9dd" stop-opacity=".18"/><stop offset=".3" stop-color="#08191d" stop-opacity=".1"/><stop offset=".8" stop-color="#b4fff5" stop-opacity=".14"/><stop offset="1" stop-color="#93e9dc" stop-opacity=".35"/></linearGradient><linearGradient id="tankWater" x2="0" y2="1"><stop stop-color="#36f3d9" stop-opacity=".55"/><stop offset="1" stop-color="#0d756c" stop-opacity=".75"/></linearGradient><clipPath id="tankClip"><path d="M46 36V188Q120 215 194 188V36Z"/></clipPath></defs><ellipse cx="120" cy="215" rx="106" ry="12" fill="#1ee9ca" opacity=".16"/><path d="M28 194v16q92 29 184 0v-16" fill="#10292e" stroke="#69c4bb"/><ellipse cx="120" cy="194" rx="92" ry="19" fill="#133c40" stroke="#87ebdb"/><path d="M46 36V188Q120 215 194 188V36Z" fill="url(#tankGlass)" stroke="#b2f3eb" stroke-width="1.4"/><g clip-path="url(#tankClip)"><rect id="tankFill" x="46" y="190" width="148" height="0" fill="url(#tankWater)"/><ellipse id="tankSurface" cx="120" cy="190" rx="74" ry="15" fill="#42eacd" fill-opacity=".4" stroke="#9cffee" stroke-width="2"/>'+Array.from({length:8},(_,i)=>'<path class="tank-ring" d="M46 '+(187-i*19)+'Q120 '+(211-i*19)+' 194 '+(187-i*19)+'" stroke="#7effe8" stroke-opacity=".55" fill="none"/>').join('')+'</g><ellipse cx="120" cy="36" rx="74" ry="16" stroke="#bdfff6" stroke-width="1.7" fill="#d2fff8" fill-opacity=".06"/><path d="M54 38V188M186 38V188" stroke="#d9fff8" stroke-opacity=".25" stroke-width="3"/><text x="120" y="209" text-anchor="middle" font-size="11" font-weight="700" fill="#d4fff9" letter-spacing="2">LIFE RESERVE</text></svg><div class="tank-value"><small id="tankLabel"></small><strong id="tankBalance"></strong></div></div><div class="journey-milestone" id="journeyPhoto"><img id="journeyImage" class="journey-photo" alt=""><span class="journey-photo-shade" aria-hidden="true"></span><div><small id="journeyGoal"></small><strong id="journeyDraw"></strong></div></div><div class="journey-flow" id="journeyFlow">₹ →</div></div><div class="journey-bridge"><div id="journeyPhase"></div><b id="journeyCredit"></b></div><div class="journey-balances"><div><small>'+t('Before withdrawal')+'</small><b id="journeyBefore"></b></div><div><small>'+t('Reserve remaining')+'</small><b id="journeyAfter"></b></div></div>'+(locked?'':'<details class="journey-edit"><summary>'+t('Adjust milestone')+'</summary><label>'+t('Age')+' <input id="journeyEditAge" type="number" min="'+p.startAge+'" max="'+horizon+'"></label><label>'+t('Requested amount')+' <input id="journeyEditAmount" type="number" min="0" max="1000000000"></label><small id="journeyLimit"></small></details>')+'<p class="journey-note">'+t('Illustrative anniversary model. Once per policy year by application, up to 75% of accumulated eligible benefits. 5.5% yearly compounding on deferred benefits.')+'</p>';
 const $=id=>root.querySelector('#'+id);
 function chapterData(i){const gs=ordered(),g=gs[i],rows=ledger(),row=rows.find(r=>r.year===g.age-p.age),result=row.goals.find(x=>x.id===g.id),prev=gs[i-1],prevRow=prev?rows.find(r=>r.year===prev.age-p.age):null,steps=rows.filter(r=>r.year>(prevRow?.year??p.startYear-1)&&r.year<=row.year);const max=Math.max(p.annualIncome,...gs.map(x=>rows.find(r=>r.year===x.age-p.age).available));return {g,row,result,steps,base:prevRow?.remaining??0,max};}
 function tabs(){ $('journeyTabs').innerHTML=ordered().map((g,i)=>'<button data-i="'+i+'" type="button" aria-pressed="'+(i===chapter)+'">'+t(g.id==='venture'?'Business':g.id==='family'?'Family':g.id==='travel'?'Travel':goalLabel(g.id))+' <b>'+t('Age')+' '+g.age+'</b></button>').join('');$('journeyTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>manual(+b.dataset.i));}
 function draw(i,seconds){
  const cues=clock().goals,cue=cues[Math.min(i,cues.length-1)],ramp=(a,b)=>clamp((seconds-a)/(b-a));
  const {g,row,result,steps,base,max}=chapterData(i);
  const fillPart=ramp(cue.growStart,cue.growEnd),drawPart=ramp(cue.drawStart,cue.drawEnd);
  const growing=seconds<cue.growEnd,withdrawing=seconds>=cue.drawStart&&seconds<cue.drawEnd;
  const growth=growthFrame(steps,base,fillPart),at=growth.row;
  const balance=growing?growth.balance:mix(row.available,row.remaining,drawPart);
  root.dataset.phase=growing?'growing':withdrawing?'withdrawing':'holding';
  root.dataset.settled=String(!growing||growth.settled);
  const y=190-145*clamp(balance/max);
  $('tankFill').setAttribute('y',y);
  $('tankFill').setAttribute('height',190-y);
  $('tankSurface').setAttribute('cy',y);
  $('tankSurface').setAttribute('rx',growing?74+Math.sin(seconds*8)*1.5:74);
  root.querySelectorAll('.tank-ring').forEach((r,j)=>r.style.opacity=balance/max>j/8?1:.06);
  if(last!==i){
   last=i;chapter=i;tabs();
   $('journeyImage').src=new URL('assets/'+goalPhoto(g.id),import.meta.url).href;
   $('journeyGoal').textContent=t(g.id==='venture'?'Business':g.id==='family'?'Family':g.id==='travel'?'Travel':goalLabel(g.id));
   if(!locked){
    $('journeyEditAge').value=g.age;
    $('journeyEditAmount').value=g.requested;
    $('journeyLimit').textContent=t('Maximum this year')+' '+m(row.maxDraw);
   }
  }
  // Show each result when its narrated event happens, keeping its space reserved.
  $('journeyBefore').textContent=!growing?m(row.available):'—';
  $('journeyDraw').textContent=seconds>=cue.drawStart?m(result.draw*drawPart):'—';
  $('journeyAfter').textContent=seconds>=cue.drawEnd?m(row.remaining):'—';
  const year=growing&&at?at.year:row.year;
  const lastYear=ordered().at(-1).age-p.age;
  const position=clamp((year-p.startYear)/Math.max(1,lastYear-p.startYear));
  $('journeyPosition').style.transform='scaleX('+position+')';
  $('tankLabel').textContent=t('Life Reserve balance');
  $('tankBalance').textContent=m(balance);
  $('journeyAge').textContent=t('Age')+' '+(year+p.age)+' · '+t('Year')+' '+year;
  const from=i?ordered()[i-1].age-p.age:p.startYear-1,years=row.year-from;
  const waiting='» '+years+' '+t('years')+' · '+t('Year')+' '+from+' → '+row.year;
  $('journeyPhase').textContent=growing?waiting:seconds<cue.drawStart?t('Before withdrawal'):withdrawing?t('Illustrative withdrawal'):t('Reserve continues');
  $('journeyCredit').textContent=growing&&at?'+'+m(at.credit)+' · '+t('Interest')+' '+m(at.interest):seconds<cue.drawStart?m(row.available):withdrawing?'−'+m(result.draw*drawPart):m(row.remaining);
  $('journeyFlow').style.opacity=withdrawing&&result.draw>0?1:0;
  $('journeyFlow').style.transform='translateX('+drawPart*root.querySelector('.journey-stage').clientWidth*.22+'px)';
  $('journeyPhoto').style.opacity=String(.6+.4*drawPart);
 }
 function manual(i){cancelAnimationFrame(frame);onSelect(ordered()[i]);last=-1;const cues=clock().goals,cue=cues[Math.min(i,cues.length-1)],start=performance.now(),tick=now=>{const f=clamp((now-start)/6500);draw(i,mix(cue.growStart,cue.holdEnd,f));if(f<1&&root.isConnected)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);}
 if(!locked){const update=()=>{const g=ordered()[chapter],age=Number($('journeyEditAge').value),req=Number($('journeyEditAmount').value);if(Number.isInteger(age)&&age>=p.startAge&&age<=horizon&&Number.isFinite(req)&&req>=0&&req<=1e9){g.age=age;g.requested=Math.round(req);last=-1;manual(Math.max(0,ordered().indexOf(g)));}};$('journeyEditAge').onchange=update;$('journeyEditAmount').onchange=update;}
 draw(0,0);
 return {seek(f,force=false){if(!force&&!active())return;cancelAnimationFrame(frame);const timing=clock(),elapsed=clamp(f)*timing.duration,i=Math.min(ordered().length-1,timing.goals.findLastIndex(c=>elapsed>=c.growStart));draw(i,elapsed);},destroy(){cancelAnimationFrame(frame);}};
}
