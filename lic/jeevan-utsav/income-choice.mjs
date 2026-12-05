import {mountFamilyProtection} from './family-protection.mjs';
import {protectionAudio} from './audio/family-protection.mjs';
import {summarySteps,summaryVariant,summaryFrame} from './summary-motion.mjs?v=3';
import {pitchAudio} from './audio/direct-v7.mjs';
import {pacedAudio} from './audio/flow-v9.mjs';
import {lifetimeAudio,optionsAudio} from './audio/lifetime-v8.mjs';
import {summaryAudio} from './audio/reserve-v10.mjs';
import {reserveFrame,reserveVariant,optionFrame} from './choice-motion.mjs?v=4';
import {readChoice,validateChoice,choiceScenario,choiceUrl} from './choice-model.mjs';
import {validPpts} from './eligibility.mjs';
import {premiumFor} from './premium.mjs?v=2';
import {openingMarkup,openingFrame,openingAudio} from './opening.mjs?v=8';
import {directFocus} from './choice-focus.mjs?v=1';
import {optionTransferMarkup,drawOptionTransfers} from './option-transfer.mjs?v=1';

const $=id=>document.getElementById(id),audio=$('choiceAudio'),scene=$('choiceScene');
const shared=new URLSearchParams(location.search).get('view')==='shared';
const reviewTheme=new URLSearchParams(location.search).get('theme');
document.body.dataset.licTheme=['navy','blue'].includes(reviewTheme)?reviewTheme:'classic';
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,t)=>a+(b-a)*clamp(t);
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const icons={back:'M15 5l-7 7 7 7',play:'M8 5l11 7-11 7Z',pause:'M8 5v14M16 5v14',edit:'M4 20l4-1L20 7l-3-3L5 16Z M14 7l3 3',share:'M12 16V3M7 8l5-5 5 5M5 13v8h14v-8',replay:'M4 10a8 8 0 1 1 1 9M4 4v6h6',shield:'M12 3l8 3v6c0 4-4 7-8 10-4-3-8-6-8-10V6Z M8 12l3 3 5-6',receipt:'M5 3h14v18l-3-2-4 2-4-2-3 2Z M8 8h8M8 12h8',future:'M6 17l12-12M7 5h11v11'};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
$('backToPresentations').innerHTML=icon('back');$('choicePrev').innerHTML=icon('back');$('choicePlay').innerHTML=icon('play');$('editProfile').innerHTML=icon('edit');$('choiceQuickShare').innerHTML=icon('share');$('choiceQuickShare').onclick=share;
let profile;
try{profile=readChoice(location.search);}catch(error){scene.innerHTML='<h1>Check this illustration</h1><p>The link contains an invalid age, term, sum assured or withdrawal setting.</p><a href="presentations.html">Choose a presentation</a>';$('choiceNext').disabled=true;$('editProfile').hidden=true;throw error;}
const language=profile.lang,gu=language==='gu';
const C=gu?{
 next:'આગળ',finish:'ફરી જુઓ',commitment:'આજની તૈયારી.',annualPremium:'વાર્ષિક Base Premium*',indicative:'અંદાજિત વાર્ષિક Premium*',pay:'Premium',wait:'Wait',income:'Income',years:'વર્ષ',year:'વર્ષ',end:'અંતે',annual:'દર વર્ષે',benefit:'તમારો વાર્ષિક Benefit.',bsa:'Basic Sum Assured',options:'Income લો કે જમા રાખો.',regular:'Regular Income',flexi:'Flexi Income',receive:'દર વર્ષે લો',accumulate:'જમા રાખો',interest:'વ્યાજ',annualUse:'Annual Withdrawal',needed:'જરૂર પડે ત્યારે',build:'પહેલાં Reserve બનાવો.',reserve:'Life Reserve',credit:'નવી Income',withdraw:'Withdrawal',remaining:'બાકી Reserve',growing:'Reserve વધી રહ્યું છે',drawing:'Annual Withdrawal',once:'One-time Withdrawal',limit:'75% સુધી · Policy Year માં એક વખત*',summary:'તમારી Income. તમારો નિર્ણય.',received:'Total Withdrawn*',regularReceived:'કુલ મળતી Income*',balance:'બાકી Reserve*',quote:'Official LIC quote મેળવો',notes:'* Illustration અને શરતો',capped:'માંગેલી રકમ 75% ની મર્યાદા મુજબ ઘટાડી છે.*',profile:'તમારું ઉદાહરણ',after:'સુધી',first:'પહેલો Benefit',quoteMessage:'મને LIC Jeevan Utsav 771 માટે official quote અને Benefit Illustration જોઈએ છે.',sharing:'Presentation link',copied:'Link copied',tap:'Narration સાંભળવા Play દબાવો',recordingError:'Narration લોડ ન થયું. Play દબાવી ફરી પ્રયાસ કરો.'
}:{
 next:'आगे',finish:'फिर देखें',commitment:'आज की तैयारी.',annualPremium:'Annual Base Premium*',indicative:'Indicative Annual Premium*',pay:'Premium',wait:'Wait',income:'Income',years:'साल',year:'वर्ष',end:'के अंत में',annual:'हर साल',benefit:'आपका सालाना Benefit.',bsa:'Basic Sum Assured',options:'Income लें या जमा रखें.',regular:'Regular Income',flexi:'Flexi Income',receive:'हर साल लें',accumulate:'जमा रखें',interest:'ब्याज',annualUse:'Annual Withdrawal',needed:'ज़रूरत पर',build:'पहले Reserve बनाएं.',reserve:'Life Reserve',credit:'नई Income',withdraw:'Withdrawal',remaining:'बचा Reserve',growing:'Reserve बन रहा है',drawing:'Annual Withdrawal',once:'One-time Withdrawal',limit:'75% तक · Policy Year में एक बार*',summary:'आपकी Income. आपका चुनाव.',received:'Total Withdrawn*',regularReceived:'कुल मिली Income*',balance:'बचा Reserve*',quote:'Official LIC quote मंगवाएं',notes:'* Illustration और शर्तें',capped:'मांगी गई रकम 75% की सीमा के अनुसार घटाई गई है।*',profile:'आपका उदाहरण',after:'तक',first:'पहला Benefit',quoteMessage:'मुझे LIC Jeevan Utsav 771 का official quote और Benefit Illustration चाहिए।',sharing:'Presentation link',copied:'Link copied',tap:'Narration सुनने के लिए Play दबाएं',recordingError:'Narration लोड नहीं हुआ। Play दबाकर फिर कोशिश करें।'
};
document.documentElement.lang=language;
$('choiceNext').textContent=C.next;
$('backToPresentations').href='presentations.html?lang='+language;
$('editProfile').hidden=shared;
let started=shared;
let summaryReplay=0;
let index=0,model=choiceScenario(profile),frame=0,version=0,advance=0,auto=true,paused=false;
const route=()=>profile.strategy==='regular'?[0,1,2,3,6,5]:[0,1,2,3,4,6,5];
let protectionMotion=null;
const adjacent=delta=>{const pages=route();return pages[Math.max(0,Math.min(pages.length-1,pages.indexOf(index)+delta))];};
function refreshNavigation(){
 const pages=route();$('choiceCounter').textContent=(pages.indexOf(index)+1)+' / '+pages.length;
 $('choiceProgress').style.gridTemplateColumns='repeat('+pages.length+',1fr)';
 $('choiceProgress').innerHTML=pages.map(page=>'<i class="'+(page===index?'active':pages.indexOf(page)<pages.indexOf(index)?'done':'')+'"'+(page===index?' aria-current="step"':'')+'></i>').join('');
 $('choicePrev').disabled=index===0;$('choiceNext').textContent=index===5?C.finish:C.next;
}
const source=(page=index)=>{
 if(page===6)return protectionAudio[language][profile.strategy==='regular'?'regular':'flexi'].path;
 if(page===0)return openingAudio[language];
 if(page===1||page===2)return pitchAudio[language][page===1?'commitment':'benefit'].path;
 if(page===3)return optionsAudio[language].path;
 if(page===4&&profile.strategy!=='regular')return pacedAudio[language].variants[reserveVariant(choiceScenario(profile))].path;
 if(page===5)return profile.strategy==='regular'?lifetimeAudio[language].path:summaryTiming().path;
 if(page===4&&profile.strategy==='regular')return 'audio/v2-'+language+'-experience-regular.mp3';
 throw new RangeError('Unknown presentation scene.');
};
const title=text=>'<h1 class="choice-title">'+text+'</h1>';
const year=y=>C.year+' '+y;
const ageText=y=>'Age '+(profile.age+y);
const ageCaption=y=>'<small class="age-caption">'+ageText(y)+'</small>';
const ageRange=(a,b)=>'<small class="age-caption">Age '+(profile.age+a)+(b>a?'–'+(profile.age+b):'')+'</small>';
const profileLine=()=>'<span>BSA '+money(model.plan.bsa)+' · PPT '+model.plan.ppt+'</span><span>'+C.first+' · '+year(model.plan.startYear)+'</span>';
const buildHistory=()=>'<p class="reserve-history"><span>Premium · '+model.plan.ppt+' '+C.years+'</span><span>'+(gu?'Income ઉદાહરણ':'Income उदाहरण')+' · '+year(model.plan.startYear)+(model.firstDraw>model.plan.startYear?'–'+model.firstDraw:'')+'</span></p>';

const motionTiming=(page=index)=>page===3?optionsAudio[language]:pacedAudio[language].variants[reserveVariant(model)];
const summaryTiming=()=>summaryAudio[language].variants[summaryVariant(model)];
const withdrawalCaption=count=>{const noun=count===1?'Withdrawal':'Withdrawals';return gu?'ઉદાહરણમાં '+count+' '+noun+' પછી':'उदाहरण में '+count+' '+noun+' के बाद';};
function lifetimeMarkup(){
 const caption=gu?'આંકડા '+year(model.lastYear)+' સુધીનું ઉદાહરણ છે.':'आंकड़े '+year(model.lastYear)+' तक का उदाहरण हैं।';
 return '<p id="summarySnapshot" class="summary-snapshot" hidden>'+caption+' · '+ageText(model.lastYear)+'</p>'+
 '<section id="lifetimeFinale" class="lifetime-banner" hidden aria-label="Income Benefit continues throughout life">'+
 '<svg class="lifetime-symbol" viewBox="0 0 120 60" role="img" aria-label="Lifetime"><path class="infinity-track" d="M60 30C40 0 5 0 5 30S40 60 60 30S115 0 115 30S80 60 60 30"/><path class="infinity-light" pathLength="1" d="M60 30C40 0 5 0 5 30S40 60 60 30S115 0 115 30S80 60 60 30"/></svg>'+
 '<div class="lifetime-copy"><h2>'+(gu?'દર વર્ષે. જીવનભર.':'हर साल। जीवनभर।')+'</h2><strong>'+money(model.plan.annualIncome)+' / '+C.year+'</strong><span>Income Benefit · '+(profile.strategy==='regular'?'Regular':'Flexi')+'</span></div>'+
 '<div class="lifetime-years" aria-hidden="true">'+[1,2,3].map((n,i)=>'<span style="--year-slot:'+i+'">'+year(model.lastYear+n)+'</span>').join('')+'<b>→ ∞</b></div>'+
 '<small class="lifetime-condition">'+(gu?'જીવિત રહેવા અને બધા due Premium ભરવાની શરતે.*':'जीवित रहने और सभी due Premium भरने पर।*')+'</small></section>';
}
function animateLifetime(seconds,cue){
 const showing=seconds>=cue.start,local=Math.max(0,seconds-cue.start);
 scene.classList.toggle('lifetime-finale',showing);
 $('lifetimeFinale').hidden=!showing;$('summarySnapshot').hidden=!showing;
 scene.style.setProperty('--lifetime-progress',String(clamp(local/2.4)));
 scene.style.setProperty('--lifetime-travel',String((local%3)/3));
}
function summaryJourney(){
 const names=gu?{build:'પહેલાં Income જમા રાખી',take:'ઉદાહરણમાં મળેલી રકમ',remain:'બાકી Flexi Reserve'}:{build:'पहले Income जमा रखी',take:'उदाहरण में मिली रकम',remain:'बचा Flexi Reserve'};
 return '<div class="summary-journey summary-figures" aria-label="Income journey explained">'+summarySteps(model).map(step=>{
  const tag=step.key==='build'?'div':'button';
  const period=year(step.from)+(step.to>step.from?'–'+step.to:'')+' · Age '+(profile.age+step.from)+(step.to>step.from?'–'+(profile.age+step.to):'');
  const detail=step.key==='build'?step.count+' Income Benefits':step.key==='take'?withdrawalCaption(step.count):(gu?'જરૂરિયાતો અને emergency માટે':'ज़रूरतों और emergency के लिए');
  return '<'+tag+(tag==='button'?' type="button"':'')+' class="summary-step" data-summary-key="'+step.key+'" aria-label="'+(tag==='button'?'Replay '+step.key+' explanation':'Previously retained benefits')+'"><span class="summary-marker" aria-hidden="true">'+icon(step.key==='remain'?'future':'receipt')+'</span><span class="summary-step-content"><span class="summary-step-label">'+names[step.key]+'</span><small class="summary-step-period" data-period="'+period+'">'+period+'</small><strong id="summary-'+step.key+'">—</strong><small class="summary-step-detail" data-detail="'+detail+'">'+detail+'</small></span></'+tag+'>';
 }).join('')+'</div>';
}
function animateSummary(f){
 if(profile.strategy==='regular'){
  scene.dataset.summaryStage='lifetime';animateLifetime(f*lifetimeAudio[language].duration,lifetimeAudio[language].cues[0]);return;
 }
 const timing=summaryTiming(),state=summaryFrame(model,f*timing.duration,timing.cues);
 const enter=clamp(state.progress*timing.cues[state.index].duration/.45);
 scene.dataset.summaryStage=state.active;scene.dataset.paymentCount=String(state.payment?.count??0);
 animateLifetime(f*timing.duration,timing.cues.find(c=>c.key==='lifetime'));
 scene.querySelectorAll('.summary-step').forEach(el=>{
  const key=el.dataset.summaryKey,value=state.values[key];
  const cueIndex=timing.cues.findIndex(c=>c.key===key);
  const label=el.querySelector('.summary-step-label');
  if(!label.dataset.full)label.dataset.full=label.textContent;
  label.textContent=state.active==='lifetime'?({build:gu?'જમા Benefits':'जमा Benefits',take:'Withdrawn',remain:'Future Reserve'}[key]):label.dataset.full;
  el.classList.toggle('current',key===state.active);el.classList.toggle('complete',cueIndex<state.index);el.dataset.revealed=String(value!==null);
  el.style.setProperty('--summary-enter',String(key===state.active?enter:cueIndex<state.index?1:0));
  if(key===state.active)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
  $('summary-'+key).textContent=value===null?'—':money(value);
  const period=el.querySelector('.summary-step-period'),detail=el.querySelector('.summary-step-detail');
  period.textContent=key==='take'&&state.payment?year(state.payment.year)+' · '+ageText(state.payment.year):period.dataset.period;
  detail.textContent=key==='take'&&state.payment?withdrawalCaption(state.payment.count):detail.dataset.detail;
  if(key==='take'&&state.payment&&el.dataset.receipt!==String(state.payment.count)){el.dataset.receipt=String(state.payment.count);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('summary-take').animate?.([{opacity:.6,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});}
 });
 scene.style.setProperty('--summary-enter',String(enter));
 scene.style.setProperty('--summary-progress',String((state.index+state.progress)/timing.cues.length));
}
async function replaySummary(key){
 const timing=summaryTiming(),cue=timing.cues.find(c=>c.key===key);if(!cue)return;
 const fraction=(cue.start+.01)/timing.duration;
 const ticket=++summaryReplay,audioVersion=version;
 auto=false;stopClock();audio.pause();updateMotion(fraction);
 if(audio.readyState===0)await new Promise(resolve=>{
  const ready=()=>{audio.removeEventListener('loadedmetadata',ready);audio.removeEventListener('error',ready);resolve();};
  audio.addEventListener('loadedmetadata',ready);audio.addEventListener('error',ready);
 });
 if(ticket!==summaryReplay||audioVersion!==version||index!==5||audio.error)return;
 audio.currentTime=fraction*audio.duration;updateMotion(fraction);void play();
}

function timelineMarkup(){return '<aside class="reserve-timeline" aria-label="Year-by-year reserve"><div class="rail-heading">'+(gu?'Income વર્ષ · Age':'Income वर्ष · Age')+'</div><div class="rail-window"><ol class="rail-list">'+model.rows.slice(0,model.buildRows.length+1).map((row,i)=>'<li class="rail-event" data-row="'+i+'"><span>'+year(row.year)+' <small>'+ageText(row.year)+'</small></span><b class="rail-withdrawal"></b><small class="rail-balance"></small></li>').join('')+'</ol></div></aside>';}

function cylinder(){return '<div class="reserve-cinema"><div class="reserve-visual"><button class="reserve-replay" id="reserveReplay" aria-label="Replay reserve animation">↻</button><div class="choice-cylinder"><svg viewBox="45 15 190 230" role="img" aria-label="Life Reserve balance"><defs><linearGradient id="choiceGlass"><stop stop-color="#8ff8ed" stop-opacity=".22"/><stop offset=".35" stop-color="#8ff8ed" stop-opacity=".02"/><stop offset="1" stop-color="#8ff8ed" stop-opacity=".2"/></linearGradient><linearGradient id="choiceWater" x2="0" y2="1"><stop stop-color="#00e5ff" stop-opacity=".5"/><stop offset="1" stop-color="#078f91" stop-opacity=".65"/></linearGradient><clipPath id="choiceClip"><path d="M54 40V209Q140 242 226 209V40Z"/></clipPath></defs><ellipse cx="140" cy="235" rx="110" ry="14" fill="#00e5ff" opacity=".08"/><path d="M54 40V209Q140 242 226 209V40Z" fill="url(#choiceGlass)" stroke="#a0e9e2" stroke-width="1.5"/><g clip-path="url(#choiceClip)"><rect id="choiceFill" x="54" y="225" width="172" height="0" fill="url(#choiceWater)"/><ellipse id="choiceSurface" cx="140" cy="225" rx="86" ry="20" fill="#00e5ff" fill-opacity=".23" stroke="#73f4e4" stroke-width="1.5"/>'+Array.from({length:7},(_,i)=>'<path d="M54 '+(205-i*24)+'Q140 '+(238-i*24)+' 226 '+(205-i*24)+'" fill="none" stroke="#5fd4ca" stroke-opacity=".18"/>').join('')+'</g><ellipse cx="140" cy="40" rx="86" ry="22" fill="#d5fffc" fill-opacity=".035" stroke="#c6fffa" stroke-width="1.5"/><path d="M62 44v165M218 44v165" stroke="#e5fff9" stroke-opacity=".12" stroke-width="3"/></svg><div class="cylinder-amount"><small>'+C.reserve+'</small><strong id="reserveBalance">₹0</strong></div></div><div class="interest-callout" aria-hidden="true"><b>5.5%</b><small>p.a.*</small></div></div>'+timelineMarkup()+'<svg class="withdraw-route" aria-hidden="true"><path id="withdrawRoute" pathLength="1"/></svg><span id="withdrawTransfer" class="withdraw-transfer" aria-hidden="true"></span><span id="reserveYear" class="sr-only"></span></div>';}

function render(){
 protectionMotion=null;
 if(index===4&&profile.strategy==='regular')index=6;
 scene.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
 for(const key of ['focusStage','optionStage','flow','summaryStage','paymentCount'])delete scene.dataset[key];
 scene.removeAttribute('style');
 model=choiceScenario(profile);const p=model.plan;
 document.querySelector('.choice-stage').classList.toggle('opening-dark',index===0);
 document.body.classList.toggle('opening-active',index===0);
 document.querySelector('meta[name="theme-color"]').content=index===0?'#0b1b30':'#1d4e9e';
 scene.className='scene choice-center scene-'+index;
 refreshNavigation();
 if(index===0){scene.classList.add('hero-center','opening-started');scene.innerHTML=openingMarkup(language);openingFrame(scene,0,language);}
 if(index===1){const premium=premiumFor(p.age,p.ppt,p.bsa);scene.innerHTML=title(C.commitment)+'<div class="commitment-orbit"><span class="premium-satellite" aria-hidden="true"></span><span class="premium-satellite secondary" aria-hidden="true"></span><div class="commitment-stack"><span>'+(premium?(premium.status==='indicative'?C.indicative:C.annualPremium):'Official LIC quote')+'</span><strong>'+(premium?money(premium.annual):'—')+'</strong><span>× '+p.ppt+' '+C.years+'</span></div><span class="cover-chip">'+icon('shield')+' Life Cover</span></div><div class="choice-timeline"><div>'+C.pay+'<b>'+year(1)+'–'+p.ppt+'</b>'+ageRange(1,p.ppt)+'</div><div>'+C.wait+'<b>'+year(p.ppt+1)+'–'+(p.startYear-1)+'</b>'+ageRange(p.ppt+1,p.startYear-1)+'</div><div>'+C.income+'<b>'+year(p.startYear)+'</b>'+ageCaption(p.startYear)+'</div></div><div class="choice-start">'+C.first+' · '+year(p.startYear)+' '+C.end+' · '+ageText(p.startYear)+'</div>';}
 if(index===2){scene.innerHTML=title(C.benefit)+'<div class="benefit-equation"><span class="equation-bsa"><small>'+C.bsa+'</small><b>'+money(p.bsa)+'</b></span><span class="equation-rate">× 10%</span></div><div class="choice-amount scene-amount">'+money(p.annualIncome)+'<sup>*</sup><span class="benefit-cash" aria-hidden="true">₹</span></div><span class="choice-sub">'+C.annual+'</span><div class="benefit-payouts">'+[0,1,2].map(i=>'<span>'+year(p.startYear+i)+ageCaption(p.startYear+i)+'<b>'+money(p.annualIncome)+'</b></span>').join('')+'</div>';}
 if(index===3){scene.innerHTML=title(C.options)+'<div class="policy-choices"><button class="policy-card" data-policy="regular" aria-pressed="'+(profile.strategy==='regular')+'">'+optionTransferMarkup('regular')+'<strong>'+C.regular+'</strong><small>'+C.receive+'</small></button><button class="policy-card" data-policy="flexi" aria-pressed="'+(profile.strategy!=='regular')+'">'+optionTransferMarkup('flexi')+'<strong>'+C.flexi+'</strong><small>'+C.accumulate+'</small></button></div>';scene.querySelectorAll('[data-policy]').forEach(b=>b.onclick=()=>{profile.strategy=b.dataset.policy==='regular'?'regular':'annual';scene.querySelectorAll('[data-policy]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.policy===(profile.strategy==='regular'?'regular':'flexi'))));refreshNavigation();preloadNext();});}

 if(index===4){
  scene.innerHTML=title(profile.strategy==='regular'?C.receive:gu?'તમારો Flexi Reserve.':'आपका Flexi Reserve.')+(profile.strategy==='regular'?'':'<span class="usage-label">'+(profile.strategy==='reserve'?C.once:C.annualUse)+'</span>')+(profile.strategy==='regular'?'<div class="choice-amount">'+money(p.annualIncome)+'</div><span class="choice-sub">'+C.annual+'</span><div class="regular-stream">'+[0,1,2].map(i=>'<div><span class="payout-receipt" aria-hidden="true">'+icon('receipt')+'</span><small>'+year(p.startYear+i)+'</small><b>'+money(p.annualIncome)+'</b></div>').join('')+'</div>':buildHistory()+cylinder()+'<div class="reserve-phase"><span id="reservePhase"></span><b id="reserveBuild"></b></div><div class="flow-values"><div><small>10% BSA</small><b id="creditValue"></b></div><div><small>'+C.interest+'</small><b id="interestValue"></b></div><div class="withdraw-value"><small>'+C.withdraw+'</small><b id="withdrawValue"></b></div></div><span class="withdrawal-limit">* Illustration</span>')+(model.capped?'<p class="cap-warning">'+C.capped+'</p>':'');
  if($('reserveReplay'))$('reserveReplay').onclick=()=>{auto=true;audio.currentTime=0;void play();};
 }
 if(index===6){protectionMotion=mountFamilyProtection(scene,{profile,language,mode:profile.strategy==='regular'?'regular':'flexi',rows:model.rows,year:model.lastYear,lastYear:model.lastYear,onInspect:()=>{auto=false;paused=true;stopClock();audio.pause();}}).seek;}
 if(index===5){
  const url=choiceUrl(profile,location.href),request=C.quoteMessage+'\nAge: '+p.age+' · PPT: '+p.ppt+' · BSA: '+money(p.bsa)+'\n'+url;
  const regular=profile.strategy==='regular';
  const figures=regular?'<div class="summary-figures"><div><small>'+C.regularReceived+'</small><strong>'+money(model.totalWithdrawn)+'</strong></div><div><small>'+C.balance+'</small><strong>'+money(model.reserve)+'</strong></div></div>':summaryJourney();
  scene.innerHTML=title('Life Reserve')+'<p class="summary-profile summary-details">'+profileLine()+'</p>'+figures+(regular?'<span class="choice-sub">'+year(model.lastYear)+' '+C.after+' · '+ageText(model.lastYear)+'</span><p class="summary-profile">'+C.regular+'</p>':'')+lifetimeMarkup()+'<div class="summary-actions"><a id="choiceQuote" href="https://wa.me/?text='+encodeURIComponent(request)+'" target="_blank" rel="noopener">'+C.quote+'</a><button id="choiceShare" aria-label="Share this illustration" title="Share illustration">↥</button></div><button id="openNotes" class="footnote-link">'+C.notes+'</button>';
  scene.classList.toggle('connected-summary',!regular);
  scene.querySelectorAll('button[data-summary-key]').forEach(el=>el.onclick=()=>replaySummary(el.dataset.summaryKey));
  $('openNotes').onclick=()=>openDialog('choiceNotes');$('choiceShare').onclick=share;
 }

 if(index===4&&profile.strategy!=='regular'){$('reserveReplay').innerHTML=icon('replay');if(model.capped){scene.querySelector('.cap-warning')?.remove();scene.querySelector('.withdrawal-limit').textContent='* Actual Withdrawal shown';}}
 if(index===5)$('choiceShare').innerHTML=icon('share');
 updateMotion(0);
}

function drawReserve(f){
 const timing=motionTiming(),v=reserveFrame(model,f*timing.duration,timing.cues);
 const {row,index:at,credit,interest,withdrawal:draw,balance:bal,flow}=v;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const max=Math.max(model.plan.annualIncome,model.drawRows[0].available),y=225-175*clamp((reduced?bal:v.waterBalance)/max);
 $('choiceFill').setAttribute('y',y);$('choiceFill').setAttribute('height',225-y);$('choiceSurface').setAttribute('cy',y);
 $('reserveBalance').textContent=money(bal);$('reserveYear').textContent=year(row.year)+' · '+ageText(row.year);
 $('reservePhase').textContent=flow==='credit'?C.credit:flow==='interest'?(gu?'વ્યાજ ઉમેરાયું':'Interest जुड़ा'):flow==='withdrawal'?C.withdraw:flow==='hold'?C.remaining:C.growing;
 $('reserveBuild').textContent=flow==='build'?(at+1)+' / '+profile.build:'';
 $('creditValue').textContent=credit?'+'+money(credit):'—';$('interestValue').textContent=interest?'+'+money(interest):'—';$('withdrawValue').textContent=draw>0?'−'+money(draw):'—';
 const cinema=scene.querySelector('.reserve-cinema');cinema.dataset.flow=flow;
 cinema.style.setProperty('--interest-progress',String(v.interestReveal));
 const events=scene.querySelectorAll('.rail-event');
 events.forEach((el,i)=>{
  const r=model.rows[i],visited=i<=at,amount=i<at?r.withdrawn:draw,balance=i<at?r.remaining:bal;
  el.classList.toggle('current',i===at);el.classList.toggle('past',i<at);el.classList.toggle('received',visited&&amount>0);el.toggleAttribute('aria-current',i===at);
  if(i===at)el.setAttribute('aria-current','step');
  el.querySelector('.rail-withdrawal').textContent=visited?(r.year<model.firstDraw||flow==='accumulating'?'+'+money(i<at?r.credit:credit):amount>0?'−'+money(amount):'—'):'—';
  el.querySelector('.rail-balance').textContent=visited?'Reserve '+money(balance):'';
 });
 cinema.style.setProperty('--rail-offset',String(Math.max(0,at-1)));
 const packet=$('withdrawTransfer'),path=$('withdrawRoute');
 packet.textContent=v.outflow?'−'+money(v.outflow):'';
 const moving=v.outflow>0&&v.transfer<1&&!reduced;
 packet.hidden=!moving;path.style.opacity=v.outflow||flow==='hold'&&draw?'.65':'0';
 if(v.outflow||flow==='hold'&&draw){
  const box=cinema.getBoundingClientRect(),glass=cinema.querySelector('.choice-cylinder').getBoundingClientRect(),target=events[at].querySelector('.rail-withdrawal').getBoundingClientRect();
  const x0=glass.right-box.left-30,y0=glass.top-box.top+glass.height*.49;
  const x1=target.left-box.left+8,y1=target.top-box.top+target.height/2;
  path.setAttribute('d','M '+x0+' '+y0+' Q '+((x0+x1)/2)+' '+(Math.max(y0,y1)+18)+' '+x1+' '+y1);
  path.style.strokeDashoffset=String(reduced?(draw?0:1):1-v.transfer);
  packet.style.transform='translate('+mix(x0-40,x1-36,v.transfer)+'px,'+(mix(y0-15,y1-15,v.transfer)+Math.sin(v.transfer*Math.PI)*16)+'px)';
 }
 scene.dataset.policyYear=row.year;scene.dataset.balance=String(Math.round(bal*100)/100);scene.dataset.waterBalance=String(v.waterBalance);scene.dataset.flow=flow;scene.dataset.transfer=String(v.transfer);
}

function updateMotion(f){
 f=clamp(f);
 if(index===0)openingFrame(scene,f,language);
 const seconds=f*(Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:index===1?pitchAudio[language].commitment.durationSeconds:index===2?pitchAudio[language].benefit.durationSeconds:1);
 directFocus(scene,index,seconds,language);
 if(index===3){const timing=motionTiming(),m=optionFrame(f*timing.duration,timing.cues);
  drawOptionTransfers(scene,f*timing.duration,timing.cues);
  scene.style.setProperty('--reveal',String(m.regular));scene.style.setProperty('--flexi-reveal',String(m.flexi));scene.dataset.optionStage=m.stage;
  scene.querySelectorAll('[data-policy]').forEach(node=>{
   const focused=node.dataset.policy===(m.stage==='regular'?'regular':'flexi');
   node.dataset.focus=focused?'current':'past';
   node.style.setProperty('--focus-enter',String(focused?clamp((f*timing.duration-timing.cues.find(c=>c.key===(m.stage==='regular'?'regular':'flexi')).start)/.45):1));
  });
 }
 if(index===4&&profile.strategy!=='regular')drawReserve(f);
 if(index===5)animateSummary(f);
 if(index===6)protectionMotion?.(f);
}
function stopClock(){cancelAnimationFrame(frame);clearTimeout(advance);advance=0;}
function tick(){if(Number.isFinite(audio.duration)&&audio.duration>0){const f=clamp(audio.currentTime/audio.duration);$('choiceAudioProgress').style.transform='scaleX('+f+')';updateMotion(f);}if(!audio.paused)frame=requestAnimationFrame(tick);}
async function play(){paused=false;const ticket=version;try{await audio.play();if(ticket!==version)return;$('choiceStatus').textContent='Narration';}catch(error){if(ticket!==version||error.name==='AbortError')return;$('choiceStatus').textContent=C.tap;}}
const upcoming=new Audio();upcoming.preload='auto';
function preloadNext(){const next=route()[route().indexOf(index)+1];if(next!==undefined){upcoming.src=new URL(source(next),import.meta.url).href;upcoming.load();}else{upcoming.removeAttribute('src');upcoming.load();}}
function loadAudio(shouldPlay=true){version++;stopClock();audio.pause();audio.src=new URL(source(),import.meta.url).href;audio.defaultPlaybackRate=1;audio.playbackRate=1;audio.load();preloadNext();$('choiceAudioProgress').style.transform='scaleX(0)';if(shouldPlay)void play();}
function go(next){if(!started)return;stopClock();index=clamp(next/6)*6;index=Math.round(index);auto=!paused;render();loadAudio(!paused);}
audio.addEventListener('play',()=>{$('choicePlay').innerHTML=icon('pause');$('choicePlay').setAttribute('aria-label','Pause narration');stopClock();tick();});
audio.addEventListener('pause',()=>{$('choicePlay').innerHTML=icon('play');$('choicePlay').setAttribute('aria-label','Play narration');cancelAnimationFrame(frame);});
audio.addEventListener('timeupdate',()=>{if(audio.duration>0)updateMotion(audio.currentTime/audio.duration);});
audio.addEventListener('ended',()=>{updateMotion(1);if(auto&&index!==5){const completed=index,ticket=version;advance=setTimeout(()=>{if(ticket===version&&index===completed&&auto&&!paused&&!$('choiceSettings').open&&!$('choiceNotes').open&&!$('choiceShareDialog').open)go(adjacent(1));},300);}});
audio.addEventListener('error',()=>{$('choiceStatus').textContent=C.recordingError;$('choicePlay').innerHTML=icon('play');});
$('choicePlay').onclick=()=>{if(audio.paused){auto=true;if(audio.ended)audio.currentTime=0;void play();}else{paused=true;auto=false;stopClock();audio.pause();}};
$('choicePrev').onclick=()=>go(adjacent(-1));$('choiceNext').onclick=()=>go(index===5?0:adjacent(1));

function openDialog(id){auto=false;paused=true;stopClock();audio.pause();$(id).showModal();}
function settings(){const form=$('choiceForm');for(const key of ['age','bsa','draw','lump'])form.elements[key].value=profile[key];form.elements.ppt.innerHTML=validPpts(profile.age).map(p=>'<option value="'+p+'">'+p+' '+C.years+'</option>').join('');form.elements.ppt.value=profile.ppt;form.elements.strategy.innerHTML=['regular','annual','reserve'].map(key=>'<option value="'+key+'">'+({regular:C.regular,annual:C.annualUse,reserve:C.once}[key])+'</option>').join('');form.elements.strategy.value=profile.strategy;form.elements.build.innerHTML=Array.from({length:16},(_,i)=>'<option value="'+i+'">'+i+' '+C.years+'</option>').join('');form.elements.build.value=profile.build;$('settingsError').textContent='';openDialog('choiceSettings');}
$('editProfile').onclick=settings;
$('choiceForm').elements.age.oninput=()=>{const form=$('choiceForm'),terms=validPpts(Number(form.elements.age.value)),selected=Number(form.elements.ppt.value);form.elements.ppt.innerHTML=terms.map(p=>'<option value="'+p+'">'+p+' '+C.years+'</option>').join('');form.elements.ppt.value=terms.includes(selected)?selected:(terms.at(-1)??'');};
$('choiceForm').onsubmit=e=>{e.preventDefault();const form=$('choiceForm'),next={...profile,strategy:form.elements.strategy.value};for(const key of ['age','ppt','bsa','build','draw','lump'])next[key]=Number(form.elements[key].value);try{profile=validateChoice(next);$('choiceSettings').close();render();loadAudio(false);}catch(error){$('settingsError').textContent=error.message;}};
$('closeSettings').onclick=()=>$('choiceSettings').close();
$('keepAnnual').onclick=()=>{$('choiceForm').elements.draw.value=Number($('choiceForm').elements.bsa.value)/10;};
$('takeInterest').onclick=()=>{try{const form=$('choiceForm'),p={...profile};for(const key of ['age','ppt','bsa','build','lump'])p[key]=Number(form.elements[key].value);p.draw=p.bsa/10;const m=choiceScenario(p);form.elements.draw.value=Math.floor(m.plan.annualIncome+m.builtReserve*.055);}catch(error){$('settingsError').textContent=error.message;}};
$('closeNotes').onclick=()=>$('choiceNotes').close();
$('notesContent').innerHTML=gu?'<p>આ શૈક્ષણિક annual-anniversary illustration છે; official quotation કે servicing calculation નથી. Premium indicative હોઈ શકે છે. Riders, extras અને લાગુ taxes સામેલ નથી.</p><p>10% એ Basic Sum Assured નો annual Income Benefit છે. Benefit જીવિત રહેવા અને બધા due Premium ભરવાની શરતે છે. પહેલી Income નો policy year મુખ્ય timeline માં છે; ઉંમર અંદાજિત છે.</p><p>Flexi ના deferred benefits પર 5.5% p.a. yearly compounding છે. વાસ્તવિક interest completed months મુજબ ગણાય છે. લેખિત અરજી દ્વારા એક Policy Year માં એક વખત, eligible accumulated benefits અને interest ના 75% સુધી Withdrawal. Custom request વધુ હોય તો illustration તેને cap કરે છે.</p><p>Regular અને Flexi બે policy options છે; presets Flexi ઉપયોગનાં ઉદાહરણ છે. Option બદલી શકાય તે deadline: પ્રથમ Benefit વાળા policy year ની શરૂઆતના છ મહિના પહેલાં. પછીથી Withdrawal કરવાથી શરૂઆતની Income deferred થાય છે; તે વધારાનું મફત return નથી.</p><p>Summary એ બતાવેલા policy year સુધીની કુલ actual model withdrawals અને બાકી Flexi reserve છે; તેમાં death benefit કે surrender value સામેલ નથી. Guaranteed Additions Flexi balance માં ઉમેરાતા નથી. Loans, lapse, paid-up અને tax adjustments સામેલ નથી. Whole-life cover policy terms મુજબ છે.</p><p>ટેક્સ લાભ લાગુ કાયદા અને પાત્રતા મુજબ. નિર્ણય પહેલાં official LIC Benefit Illustration વાંચો. UIN 512N363V02.</p>':'<p>यह शैक्षणिक annual-anniversary illustration है; official quotation या servicing calculation नहीं। Premium indicative हो सकता है। Riders, extras और लागू taxes शामिल नहीं हैं।</p><p>10% Basic Sum Assured का annual Income Benefit है। Benefit जीवित रहने और सभी due Premium भरने की शर्त पर है। पहली Income का policy year मुख्य timeline में है; उम्र अनुमानित है।</p><p>Flexi के deferred benefits पर 5.5% p.a. yearly compounding है। वास्तविक interest completed months के अनुसार होता है। लिखित अनुरोध से एक Policy Year में एक बार eligible accumulated benefits और interest का 75% तक निकाला जा सकता है। अधिक custom request को illustration cap करता है।</p><p>Regular और Flexi दो policy options हैं; presets Flexi के इस्तेमाल के उदाहरण हैं। Option बदलने की deadline: पहले Benefit वाले policy year की शुरुआत से छह महीने पहले। देर से Withdrawal के लिए शुरुआती Income deferred होती है; यह अतिरिक्त मुफ्त return नहीं।</p><p>Summary दिखाए गए policy year तक की कुल actual model withdrawals और बचा Flexi reserve है; इसमें death benefit या surrender value शामिल नहीं। Guaranteed Additions Flexi balance में नहीं जुड़ते। Loans, lapse, paid-up और tax adjustments शामिल नहीं हैं। Whole-life cover policy terms के अनुसार है।</p><p>Tax benefits लागू कानून और पात्रता पर निर्भर हैं। निर्णय से पहले official LIC Benefit Illustration पढ़ें। UIN 512N363V02.</p>';
const official=document.createElement('a');official.href='https://licindia.in/en/web/guest/lic-s-jeevan-utsav2';official.target='_blank';official.rel='noopener';official.textContent='Official LIC Plan 771 documents';$('notesContent').append(official);
let shareNoticeTimer=0;
function shareNotice(text){clearTimeout(shareNoticeTimer);$('choiceShareNotice').textContent=text;$('choiceShareNotice').hidden=false;shareNoticeTimer=setTimeout(()=>{$('choiceShareNotice').hidden=true;},2400);}
function setupProfile(){
 const form=$('setupForm'),next={...profile};for(const key of ['age','ppt','bsa'])next[key]=Number(form.elements[key].value);
 if(profile.draw===profile.bsa/10)next.draw=next.bsa/10;if(profile.lump===profile.bsa/5)next.lump=next.bsa/5;
 return validateChoice(next);
}
async function share(){
 let selected=profile;
 if(!started){if(!$('setupForm').reportValidity())return;try{selected=setupProfile();$('setupError').textContent='';}catch(error){$('setupError').textContent=error.message;return;}}
 const url=choiceUrl(selected,location.href);auto=false;paused=true;stopClock();audio.pause();
 if(navigator.share){try{await navigator.share({title:'Jeevan Utsav · Income & Choice',url});return;}catch(error){if(error.name==='AbortError')return;}}
 try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(url);shareNotice(C.copied);}
 catch{$('choiceShareLink').value=url;$('choiceShareMessage').textContent='';$('choiceShareDialog').showModal();$('choiceShareLink').focus();$('choiceShareLink').select();}
}
$('closeChoiceShare').onclick=()=>$('choiceShareDialog').close();
$('copyChoiceLink').onclick=async()=>{const input=$('choiceShareLink');try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(input.value);$('choiceShareMessage').textContent=C.copied;}catch{input.focus();input.select();$('choiceShareMessage').textContent='Select and copy the link.';}};

document.addEventListener('keydown',e=>{if(!started||$('choiceSettings').open||$('choiceNotes').open||$('choiceShareDialog').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();go(adjacent(1));}if(e.key==='ArrowLeft'){e.preventDefault();go(adjacent(-1));}});
window.addEventListener('pagehide',()=>{version++;stopClock();audio.pause();});
// Presentation inspection and clock-consistent seek for composition/QA.
window.LICIncomeChoice={getProfile:()=>({...profile}),getScenario:()=>choiceScenario(profile),getSummaryTiming:()=>profile.strategy==='regular'?null:summaryTiming(),getMotionTiming:()=>index===3||index===4&&profile.strategy!=='regular'?motionTiming():null,seek:f=>{const at=clamp(f);auto=false;stopClock();audio.pause();if(audio.duration>0)audio.currentTime=at*audio.duration;updateMotion(at);}};
function showSetup(){
 $('choiceSetup').hidden=false;$('choiceProgress').hidden=true;scene.hidden=true;document.querySelector('.choice-footer').hidden=true;$('editProfile').hidden=true;
 $('setupTitle').textContent=gu?'તમારું ઉદાહરણ બનાવો.':'आपका उदाहरण बनाएं.';
 $('setupPrompt').textContent=gu?'Age, Premium Term અને Sum Assured પસંદ કરો.':'Age, Premium Term और Sum Assured चुनें.';
 $('startChoice').textContent=gu?'Presentation શરૂ કરો':'Presentation शुरू करें';
 const form=$('setupForm');form.elements.age.value=profile.age;form.elements.bsa.value=profile.bsa;
 function terms(){const allowed=validPpts(Number(form.elements.age.value)),selected=Number(form.elements.ppt.value)||profile.ppt;form.elements.ppt.innerHTML=allowed.map(p=>'<option value="'+p+'">'+p+' '+C.years+'</option>').join('');form.elements.ppt.value=allowed.includes(selected)?selected:(allowed.at(-1)??'');}
 terms();form.elements.age.oninput=terms;
 form.onsubmit=e=>{
  e.preventDefault();
  try{profile=setupProfile();started=true;index=0;auto=true;paused=false;$('choiceSetup').hidden=true;$('choiceProgress').hidden=false;scene.hidden=false;document.querySelector('.choice-footer').hidden=false;$('editProfile').hidden=shared;render();loadAudio(true);}catch(error){$('setupError').textContent=error.message;}
 };
}
if(shared){render();loadAudio(true);}else showSetup();
