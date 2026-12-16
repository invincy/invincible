import {mountUtsavSetup} from './setup.mjs?v=1';
import {mountFamilyProtection} from './family-protection.mjs?v=2';
import {protectionAudio} from './audio/family-value-v2.mjs';
import {premiumFor} from './premium.mjs?v=2';
import {mountFlexiJourney} from './flexi-journey.mjs?v=5';
import {hasNarratedCadence} from './flexi-growth.mjs';
import {localize, tr} from './locale.mjs?v=1';
import {createNarration} from './narration.mjs?v=6';
import {openingMarkup,openingFrame,openingAudio} from './opening.mjs?v=8';
import {directScene} from './scene-motion.mjs?v=9';
import {revisedAudio} from './revised-audio.mjs?v=8';
import {directRevisedScene} from './revised-motion.mjs?v=5';
import {PLAN,validPpts,planFor,stepBsa,isValidBsa} from './eligibility.mjs';
import {flexiLedger} from './flexiLedger.mjs';
import {getPlan,sharingFor} from '../shared/plans.mjs?v=7';
const $=id=>document.getElementById(id);
const shareView=sharingFor(getPlan('771')).read(location.search);
const composition=new URLSearchParams(location.search).get('render')==='video'&&window.parent!==window&&(()=>{try{return window.parent.location.origin===location.origin;}catch{return false;}})();
if(shareView.shared)document.body.dataset.shared='true';
const stage = document.querySelector('.stage');
let exploring = false;
let goalEditor = false;
let configTimer=0;
let advanceTimer=0;
function clearAdvance(){clearTimeout(advanceTimer);advanceTimer=0;}
function canAdvance(){return narration.enabled && state.scene!==2 && !exploring && state.scene!==6 && !$('next').disabled && !$('voiceSetup').open;}
function stopConfig(){clearInterval(configTimer);configTimer=0;const e=$('configCountdown');if(e)e.textContent='Ready when you are';}
function startConfig(){stopConfig();let remaining=15;const e=$('configCountdown');if(!e)return;e.textContent=`Continuing in ${remaining}s`;configTimer=setInterval(()=>{if(state.scene!==2){stopConfig();return;}e.textContent=`Continuing in ${--remaining}s`;if(remaining<=0){stopConfig();if(!$('next').disabled)go(3);}},1000);}
const route=composition?[0,2,3,4,5,6]:[0,3,4,5,6];
let setupComplete=shareView.shared||composition;
const sceneLabels={0:'Your future',2:'Plan details',3:'Premium journey',4:'Income choices',5:'Life Reserve',6:'Family protection'};
const sceneStrip=composition?null:window.createLICSceneNavigation({root:$('progress'),onSelect(scene){if(state.scene===2&&$('next').disabled&&scene>2)return;goalEditor=false;exploring=false;go(scene);if(!narration.enabled)void narration.play();}});
if(!composition){document.body.classList.add('lic-scene-controls');document.querySelector('.footer').append($('progress'));}
let showGoal = null;
let flexiMotion=null,flexiCleanup=null;
let showCredit = null;
let motion = null;
const language = shareView.result?.lang || (new URLSearchParams(location.search).get('lang') === 'gu' ? 'gu' : 'hi');
document.documentElement.lang=language;
let openingStarted = true;
let openingTimer = 0;
function stopOpeningPreview(){cancelAnimationFrame(openingTimer);openingTimer=0;}
function previewOpening(){
 stopOpeningPreview();const start=performance.now();
 const tick=now=>{if(state.scene!==0||!openingStarted||!$('voiceAudio').paused)return;const f=Math.min(1,(now-start)/8500);openingFrame($('scene'),f,language);if(f<1)openingTimer=requestAnimationFrame(tick);};
 openingTimer=requestAnimationFrame(tick);
}
function beginOpening(){
 openingStarted=true; $('scene').classList.add('opening-started'); $('next').innerHTML=tr(language,'Continue')+' <span>→</span>';
 openingFrame($('scene'),0,language); if(!openingAudio[language])previewOpening(); void narration.play();
}

const narrationSource=n => n===6 ? protectionAudio[language][state.mode].path : n===0 ? openingAudio[language] : n===1 ? null : n===2 ? 'audio/'+language+'-config.mp3' : n===5&&state.mode==='flexi'&&state.goals.length>0&&!hasNarratedCadence(state.goals,plan().startAge) ? 'audio/v5-'+language+'-experience-flexi.mp3' : revisedAudio[language][n===5?'experience-'+state.mode:n] || null;
const narration = createNarration({
 audio: $('voiceAudio'), button: $('narrate'), status: $('voiceStatus'), progress: $('voiceProgress'),
 source: narrationSource,
 nextSource: n=>{const next=route[route.indexOf(n)+1];return next===undefined?null:narrationSource(next);},
 onTime: fraction => {if(state.scene===0){if(openingStarted&&$('voiceAudio').readyState>0){stopOpeningPreview();openingFrame($('scene'),fraction,language);}}else if(flexiMotion)flexiMotion(fraction);else motion?.(fraction);},
 onEnd: () => {
  if(!canAdvance())return;
  // Narration leads the walkthrough. Extra reading time is available with Pause.
  const hold=200;
  const finishedScene=state.scene;
  advanceTimer=setTimeout(()=>{
   if(state.scene!==finishedScene||!canAdvance())return;
   if(state.scene===0)openingFrame($('scene'),1,language);
   go(route[route.indexOf(state.scene)+1]??2);
  },hold);
 }
});
function inspectScene(){
 if(state.scene===0)return;
 clearAdvance();
 if(state.scene===2)stopConfig();
 exploring=true;
 stage.classList.remove('directed','voice-directed-v2');
}
$('scene').addEventListener('input',e=>{if(e.target.closest('input,select,textarea'))inspectScene();});
$('scene').addEventListener('click',e=>{
 // Choosing an income option keeps the common comparison narration moving.
 if(e.target.closest('summary,button:not([data-mode])'))inspectScene();
});
$('narrate').addEventListener('click',clearAdvance);
$('voiceAudio').addEventListener('play',()=>{clearAdvance();exploring=false;});
window.addEventListener('pagehide',clearAdvance);

const money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
const GOALS=[
 ['travel','Travel','M2 11l19-7-5 17-4-7-10-3zM12 14l9-10'],
 ['family','Family milestones','M12 20S2 14 2 7c0-4 6-5 10 0 4-5 10-4 10 0 0 7-10 13-10 13z'],
 ['venture','Start a business','M3 8h18v13H3zM2 8l3-5h14l3 5M8 21v-7h8v7M2 8h20'],
 ['freedom','Financial independence','M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM8 12l3 3 5-6'],
 ['other','Other personal goals','M12 2v20M2 12h20M5 5l14 14M5 19L19 5']
];
const goalPhoto=id=>({travel:'opening-travel.webp',family:'opening-family.webp',venture:'opening-business.webp'}[id]||'life-hero.webp');
const goalLabel=id=>GOALS.find(g=>g[0]===id)?.[1]??'Future goal';
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const state={scene:0,age:30,ppt:10,bsa:500000,selected:new Set(),goals:[],mode:'flexi',active:null};
if(shareView.result)Object.assign(state,{age:shareView.result.age,ppt:shareView.result.ppt,bsa:shareView.result.bsa,mode:shareView.result.mode});
if(!shareView.shared){const q=new URLSearchParams(location.search),p={age:30,ppt:10,bsa:500000,mode:'flexi'};for(const k of ['age','ppt','bsa'])if(q.has(k))p[k]=Number(q.get(k));if(q.has('mode'))p.mode=q.get('mode');try{planFor(p.age,p.ppt,p.bsa);if(!['flexi','regular'].includes(p.mode))throw Error();Object.assign(state,p);}catch{}}
let preparedProfile={age:state.age,ppt:state.ppt,bsa:state.bsa,mode:state.mode};

const sharedProfile=()=>({age:state.age,ppt:state.ppt,bsa:state.bsa,mode:state.mode,lang:language});
globalThis.LICLifeReserveContext={getProfile:sharedProfile};
const plan=()=>planFor(state.age,state.ppt,state.bsa);
const premiumExample=p=>{const q=premiumFor(p.age,p.ppt,p.bsa);return q?money(q.annual)+' / '+tr(language,'year')+' · '+q.source+' · '+tr(language,'Base premium; confirm current quote.'):'Official LIC quote required';};
const horizon=()=>Math.max(100,plan().startAge+25);
function syncGoals(reset=false){
 const p=plan(),old=new Map(state.goals.map(g=>[g.id,g]));
 state.goals=[...state.selected].map((id,i)=>{
  const previous=old.get(id);
  return {id,age:Math.min(horizon(),Math.max(p.startAge,previous&&!reset?previous.age:p.startAge+2+i*4)),requested:previous&&!reset?previous.requested:p.annualIncome*({travel:1.5,family:3,venture:4}[id]??1.5)};
 });
 if(!state.goals.some(g=>g.id===state.active))state.active=state.goals[0]?.id??null;
}
syncGoals();
function ledger(){
 const p=plan(),goals=state.mode==='flexi'?state.goals.map(g=>({id:g.id,year:g.age-p.age,requested:g.requested})):[];
 return flexiLedger({firstYear:p.startYear,annualIncome:p.annualIncome,lastYear:horizon()-p.age,goals});
}
function actual(g,rows=ledger()){const row=rows.find(r=>r.year===g.age-state.age);return {row,result:row?.goals.find(x=>x.id===g.id)};}
function reserve({rings=5,fill=0,draw=0,small=false,tiny=false,structure=false}={}){
 const cl=small?' small':tiny?' tiny':'';
 const count=Math.max(0,Math.min(8,rings));const gold=Math.max(0,Math.min(1,fill));const removed=Math.max(0,Math.min(1,draw));
 return '<svg class="reserve'+cl+'" viewBox="0 0 320 240" role="img" aria-label="'+(structure?'Illustrative structure, not cash balance':'Symbolic reserve of eligible Flexi benefits')+'">'+
 '<defs><linearGradient id="glass" x1="0" x2="1"><stop stop-color="#92c7cf" stop-opacity=".18"/><stop offset=".14" stop-color="#c1f7ff" stop-opacity=".06"/><stop offset=".82" stop-color="#9fdde2" stop-opacity=".07"/><stop offset="1" stop-color="#c1f7ff" stop-opacity=".24"/></linearGradient><linearGradient id="base" x2="0" y2="1"><stop stop-color="#3a555a"/><stop offset="1" stop-color="#071015"/></linearGradient><linearGradient id="coin" x2="0" y2="1"><stop stop-color="#fce3a0"/><stop offset="1" stop-color="#9d7028"/></linearGradient></defs>'+
 '<ellipse cx="160" cy="219" rx="113" ry="15" fill="#00e5ff" opacity=".055" class="pulse"/><path d="M71 195v14c0 13 178 13 178 0v-14" fill="url(#base)" stroke="#375c65"/><ellipse cx="160" cy="195" rx="89" ry="15" fill="#13282d" stroke="#56828a"/>'+
 '<g class="shell"><path d="M89 42v145c0 20 142 20 142 0V42" fill="url(#glass)" stroke="#a0d7df" stroke-opacity=".55"/>'+
 '<ellipse cx="160" cy="42" rx="71" ry="17" fill="#152c33" fill-opacity=".35" stroke="#b4dce1" stroke-width="1.5"/><path d="M96 44v141M222 44v141" stroke="#e9ffff" stroke-opacity=".3" stroke-width="3"/>'+
 Array.from({length:count},(_,i)=>{const y=179-i*17;const color=structure?'#00e5ff':i<count*gold?'#e6b84c':'#00e5ff';const opacity=i>=count*(1-removed)?'.35':'.85';return '<g class="ring" style="--i:'+i+'" opacity="'+opacity+'"><path d="M94 '+y+'v5c0 17 132 17 132 0v-5" fill="'+color+'" fill-opacity=".19" stroke="'+color+'" stroke-opacity=".6"/><ellipse cx="160" cy="'+y+'" rx="66" ry="12" fill="'+color+'" fill-opacity=".24" stroke="'+color+'" stroke-width="1.5"/></g>';}).join('')+
 '<path d="M89 42v145c0 20 142 20 142 0V42" fill="none" stroke="#c3eaf0" stroke-opacity=".42"/></g><text x="160" y="211" fill="#daeef0" text-anchor="middle" font-size="10" font-weight="650" letter-spacing="2">LIFE RESERVE</text></svg>';
}
const metric=(label,value,cls='')=>'<div class="metric"><span>'+label+'</span><b class="'+cls+'">'+value+'</b></div>';
const symbol=(path,cls='')=>'<svg class="story-symbol '+cls+'" viewBox="0 0 64 64" aria-hidden="true"><path d="'+path+'"/></svg>';
const symbols={
 wallet:'M10 19h44v34H10zM10 19l35-9 4 9M43 32h15v12H43a6 6 0 0 1 0-12zM44 38h1',
 calendar:'M12 15h40v38H12zM12 26h40M22 9v13M42 9v13M24 39l6 6 11-12',
 hourglass:'M17 10h30M17 54h30M21 10v8c0 7 5 11 11 14-6 3-11 7-11 14v8M43 10v8c0 7-5 11-11 14 6 3 11 7 11 14v8M25 48h14l-7-8z',
 shield:'M32 7l22 9v17c0 12-9 20-22 26C19 53 10 45 10 33V16zM22 32l7 7 14-15',
 family:'M32 8l25 10v14c0 13-10 22-25 29C17 54 7 45 7 32V18zM25 28a5 5 0 1 0 0-10 5 5 0 0 0 0 10M39 28a5 5 0 1 0 0-10 5 5 0 0 0 0 10M15 44v-4a10 10 0 0 1 20 0v4M31 44v-4a10 10 0 0 1 20 0v4',
 stack:'M12 44h40v9H12zM16 30h36v9H16zM21 16h31v9H21z',
 bank:'M6 23L32 8l26 15zM12 29h40M15 29v20M29 29v20M43 29v20M6 50h52v6H6z'
};
const coins=(n=3)=>'<span class="story-coins" aria-hidden="true">'+Array.from({length:n},(_,i)=>'<i style="--coin:'+i+'">₹</i>').join('')+'</span>';
const details=(copy)=>'<details class="story-details"><summary>Plan details</summary><div>'+copy+'</div></details>';
const conditions='Income benefits apply on survival and payment of all due premiums.';
const headline=(eyebrow,title,sub='')=>'<div class="headline"><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1>'+(sub?'<p class="muted">'+sub+'</p>':'')+'</div>';
function timeline(p){
 return '<div class="timeline" aria-label="Policy timeline">'+[
 ['Today','Age '+p.age],['Premiums end','Age ≈ '+p.premiumCeaseAge],['Waiting ends','Year '+p.startYear+' end'],['Income starts','Age ≈ '+p.startAge]].map(([a,b])=>'<div class="time-unit"><i></i><strong>'+b+'</strong>'+a+'</div>').join('')+'</div>';
}
function render(){
 flexiCleanup?.();flexiCleanup=null;flexiMotion=null;
 exploring = false;
 showGoal = null;
 showCredit = null;
 stage.classList.remove('directed','voice-directed-v2');
 const p=plan(),s=state.scene; $('scene').classList.remove('family-protection-scene'); delete $('scene').dataset.protectionStage; sceneStrip?.update(route.map(id=>({id,label:sceneLabels[id]})),s);
 $('counter').textContent=(goalEditor?'Goals':(route.indexOf(s)+1)+' / '+route.length);$('prev').disabled=s===0;
 $('next').innerHTML=(s===6?'Start over':'Continue')+' <span>→</span>';
 $('scene').className='scene scene-'+s+' '+(s===0?'hero-center':''); document.querySelector('.stage').dataset.scene=s;
 const el=$('scene');
 if(s===0){
 el.innerHTML=openingMarkup(language);
 if(openingStarted){el.classList.add('opening-started');openingFrame(el,0,language);}
 }
 if(s===1){el.innerHTML=headline('01 · Discover','Your future, your choices.','Choose your nearer-birthday age and as many goals as you like.')+
 '<div class="panel"><div class="row"><label for="age">Entry age (nearer birthday)</label><strong id="ageValue" class="cyan">'+state.age+'</strong></div><input id="age" type="range" min="18" max="65" value="'+state.age+'"><p class="note" id="ageInfo"></p></div>'+
 '<div class="goals">'+GOALS.map(([id,name,d])=>'<button class="goal" data-goal="'+id+'" aria-pressed="'+state.selected.has(id)+'">'+icon(d)+name+'</button>').join('')+'</div><p class="note">All aspirations remain available at every adult age.</p>';
 const update=()=>{const options=validPpts(state.age);$('ageValue').textContent=state.age;$('ageInfo').textContent='Eligible PPT: '+options[0]+'–'+options.at(-1)+' years · earliest income at approximately age '+(state.age+11);};
 $('age').addEventListener('input',e=>{state.age=+e.target.value;const terms=validPpts(state.age);if(!terms.includes(state.ppt))state.ppt=terms.at(-1);syncGoals();update();});update();
 el.querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{const id=b.dataset.goal;state.selected.has(id)?state.selected.delete(id):state.selected.add(id);b.setAttribute('aria-pressed',state.selected.has(id));syncGoals();});}
 if(s===2){el.innerHTML=headline('Configure','Build your plan.')+'<p id="configCountdown" class="note" role="status">Continuing in 15s</p>'+
 '<div class="panel"><div class="row"><label for="configAge">Entry age (nearer birthday)</label><strong id="configAgeValue" class="cyan">'+state.age+'</strong></div><input id="configAge" type="range" min="18" max="65" value="'+state.age+'"><label for="ppt">Premium-paying term</label><select id="ppt">'+validPpts(state.age).map(t=>'<option value="'+t+'" '+(t===state.ppt?'selected':'')+'>'+t+' years</option>').join('')+'</select>'+
 '<label for="bsa">Basic Sum Assured</label><div class="step-row"><button id="bsaDown" aria-label="Decrease sum assured">−</button><input id="bsa" type="number" min="500000" value="'+p.bsa+'" inputmode="numeric"><button id="bsaUp" aria-label="Increase sum assured">+</button></div><p class="message" id="bsaError" role="status"></p></div>'+
 '<div class="metric-grid" id="builderMetrics"></div><div id="builderTimeline"></div><p class="note" id="configPremium"></p>';
 function update(){const q=plan();$('builderMetrics').innerHTML=metric('Annual eligible income',money(q.annualIncome),'cyan')+metric('First income', 'Year '+q.startYear+' · age ≈ '+q.startAge);$('builderTimeline').innerHTML=timeline(q);$('configPremium').textContent=premiumExample(q);localize($('builderMetrics'),language);localize($('builderTimeline'),language);$('bsaDown').disabled=q.bsa===PLAN.minBsa;}
 function applyBsa(value){if(!isValidBsa(value)||value>100000000){$('bsaError').textContent='Enter a valid BSA: ₹5L+, ₹25k steps to ₹24L, ₹1L steps above; planner up to ₹10 crore.';$('next').disabled=true;return;}state.bsa=value;$('bsaError').textContent='';$('next').disabled=false;syncGoals();update();}
 $('bsa').addEventListener('input',e=>applyBsa(+e.target.value));
 $('bsaDown').onclick=()=>{$('bsa').value=stepBsa(state.bsa,-1);applyBsa(+$('bsa').value);};$('bsaUp').onclick=()=>{$('bsa').value=stepBsa(state.bsa,1);applyBsa(+$('bsa').value);};
 $('configAge').oninput=e=>{state.age=+e.target.value;const terms=validPpts(state.age);if(!terms.includes(state.ppt))state.ppt=terms.at(-1);$('configAgeValue').textContent=state.age;$('ppt').innerHTML=terms.map(t=>'<option value="'+t+'" '+(t===state.ppt?'selected':'')+'>'+t+' years</option>').join('');syncGoals();update();};
 $('ppt').onchange=e=>{state.ppt=+e.target.value;syncGoals();update();};
 update();}
 if(s===3){el.innerHTML=headline(tr(language,'Age')+' '+p.age+' · '+tr(language,'Your journey'),language==='gu'?'ભવિષ્યની Income બનાવો.':'अपनी future income बनाइए।')+
 '<div class="journey-steps"><div class="journey-step pay-step"><div class="journey-icon">'+symbol(symbols.wallet)+'</div><div><span class="story-kicker">PAY PREMIUMS</span><strong>'+p.ppt+' '+tr(language,'years')+'</strong><div class="year-ticks" aria-hidden="true">'+Array.from({length:p.ppt},(_,i)=>'<i style="--tick:'+i+'"></i>').join('')+'</div></div></div>'+
 '<div class="journey-step wait-step"><div class="journey-icon">'+symbol(symbols.hourglass)+'</div><div><span class="story-kicker">WAIT FOR INCOME</span><strong>'+ (p.startYear-p.ppt)+' '+tr(language,'years')+'</strong><small>No further scheduled premiums</small></div></div>'+
 '<div class="journey-step earn-step"><div class="earn-reserve">'+reserve({rings:3,structure:true})+'</div><div><span class="story-kicker">ANNUAL INCOME FROM YEAR '+p.startYear+' END</span><strong class="cyan">'+money(p.annualIncome)+'</strong><small>Every year while eligible</small></div>'+coins(3)+'</div></div>'+
 '<div class="premium-commitment"><div><small>'+tr(language,premiumFor(p.age,p.ppt,p.bsa)?.status==='indicative'?'Indicative annual premium':'Annual base premium')+'</small><strong>'+ (premiumFor(p.age,p.ppt,p.bsa)?money(premiumFor(p.age,p.ppt,p.bsa).annual):'—')+'</strong><span>'+p.ppt+' '+tr(language,'years')+'</span></div><div><small>'+tr(language,'Total base premiums')+'</small><strong>'+(premiumFor(p.age,p.ppt,p.bsa)?money(premiumFor(p.age,p.ppt,p.bsa).total):'—')+'</strong><span>'+tr(language,'Before extras/taxes')+'</span></div></div><p class="premium-example">'+premiumExample(p)+'</p>'+ (p.startAge<=75 ? '<div class="benefit-anchor"><strong>'+money((75-p.age-p.startYear+1)*p.annualIncome)+'</strong><span>'+ (language==='gu'?'લગભગ 75 વર્ષની ઉંમર સુધીના કુલ પાત્ર Benefits':'लगभग 75 की उम्र तक के कुल eligible Benefits')+'</span><small>'+ (language==='gu'?'જીવિત રહેવા અને બધા Premium ભરવાની શરતે. Flexi credits; વ્યાજ અલગ.':'जीवित रहने व सभी Premium भरने पर। Flexi credits; ब्याज अलग।')+'</small></div>' : '')+'<p class="story-foot">'+conditions+'</p>'+details('<p>First benefit at approximately age '+p.startAge+'. Premium amount: '+premiumExample(p)+' Guaranteed additions: '+money(p.gaAnnual)+' per premium-paying year, forming part of the death benefit, not the Flexi balance.</p>');}
 if(s===4){el.innerHTML=headline('Income options',language==='gu'?'Income લો કે જમા રાખો.':'Income लें या जमा रखें।')+
 '<div class="annual-source"><span class="story-kicker">ANNUAL ELIGIBLE BENEFIT</span><strong>'+money(p.annualIncome)+'</strong></div>'+
 '<div class="story-choices"><button class="story-choice" data-mode="regular" aria-pressed="'+(state.mode==='regular')+'"><div class="choice-visual">'+[0,1,2].map(i=>'<span class="regular-credit"><small>Year '+(p.startYear+i)+'</small><b>'+money(p.annualIncome)+'</b></span>').join('')+'</div><div class="choice-label"><b>Regular Income</b><span>'+money(p.annualIncome*3)+' · '+(language==='gu'?'3 વર્ષમાં મળતી Income':'3 साल में मिलने वाली Income')+'</span></div><span class="selection-dot" aria-hidden="true"></span></button>'+
 '<button class="story-choice" data-mode="flexi" aria-pressed="'+(state.mode==='flexi')+'"><div class="choice-visual">'+reserve({rings:5,fill:1})+'<span class="flexi-credit"><small>After 3 annual credits</small><b>'+money(flexiLedger({firstYear:p.startYear,annualIncome:p.annualIncome,lastYear:p.startYear+2,goals:[]}).at(-1).available)+'</b></span>'+'</div><div class="choice-label"><b>Flexi Income</b><span>Defer benefits · 5.5% p.a.</span></div><span class="selection-dot" aria-hidden="true"></span></button></div>'+
 '<p class="story-foot">5.5% yearly compounding applies only to deferred Flexi benefits, not premiums.</p>'+details('<p>'+conditions+' Annual benefit is 10% of Basic Sum Assured, not an investment return. Change option by six months before the start of policy year '+p.startYear+'.</p>');
 el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;el.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));});}
 if(s===5){
 if(state.mode==='regular'){el.innerHTML=headline('Regular Income','Income, year after year.')+
 '<div class="regular-hero">'+symbol(symbols.bank)+ '<div class="regular-value"><strong>'+money(p.annualIncome)+'</strong><span>Every eligible year</span></div></div><div class="payout-years">'+[0,1,2,3].map((i)=>'<div style="--tick:'+i+'">'+symbol(symbols.calendar)+'<b>'+money(p.annualIncome)+'</b><small>Year '+(p.startYear+i)+'</small></div>').join('')+'<span class="more-years">…</span></div><p class="story-foot">From the end of policy year '+p.startYear+' on survival, with all due premiums paid.</p>';}
 else if(!state.goals.length){el.innerHTML=headline('Flexi Income','Let your benefits grow.')+
 '<div class="flexi-example">'+reserve({rings:7,fill:1})+'<div><span class="story-kicker">AFTER FIVE ANNUAL CREDITS</span><strong class="gold">'+money(ledger()[4].available)+'</strong></div></div><p class="story-foot">Anniversary illustration, 5.5% yearly compounding on deferred benefits. Withdrawals subject to policy rules.</p>';}
 else {
 el.innerHTML=headline('Flexi Income',language==='gu'?'તમારા સપના માટે.':'अपने सपनों के लिए।')+'<div id="flexiJourney"></div>';
 const journey=mountFlexiJourney($('flexiJourney'),{language,p,goals:state.goals,ledger,goalLabel,goalPhoto,money,locked:shareView.shared||composition,horizon:horizon(),onSelect:g=>{state.active=g.id;exploring=true;narration.stop();narration.scene(5);},active:()=>!exploring&&!$('voiceAudio').paused});
 flexiMotion=journey.seek;flexiCleanup=journey.destroy;
 }}

 if(s===6){
  const rows=ledger(),goals=[...state.goals].sort((a,b)=>a.age-b.age),lastYear=rows.at(-1).year;
  const year=state.mode==='flexi'&&goals.length?Math.max(...goals.map(g=>g.age-p.age)):p.startYear+2;
  const protection=mountFamilyProtection(el,{profile:sharedProfile(),language,mode:state.mode,rows,year,lastYear,onInspect:()=>{clearAdvance();exploring=true;narration.stop();}});
  motion=protection.seek;
  el.insertAdjacentHTML('beforeend','<div class="actions"><button id="share">'+(language==='gu'?'સારાંશ શેર કરો':'सारांश शेयर करें')+'</button><button id="edit">'+(language==='gu'?'Plan બદલો':'Plan बदलें')+'</button></div><p class="message" id="shareStatus" role="status"></p>');
  $('share').onclick=()=>shareSummary(rows,goals,protection.getState());$('edit').onclick=()=>go(2);
  if(shareView.shared){
   const quoteUrl=new URL(location.href);quoteUrl.searchParams.set('mode',state.mode);
   const request=(language==='gu'?'મને LIC Jeevan Utsav 771 માટે official quote અને Benefit Illustration જોઈએ છે.':'मुझे LIC Jeevan Utsav 771 का official quote और Benefit Illustration चाहिए।')+'\nAge: '+p.age+' · PPT: '+p.ppt+' years · BSA: '+money(p.bsa)+' · '+(state.mode==='flexi'?'Flexi Income':'Regular Income')+'\n'+quoteUrl.href;
   const quote=document.createElement('a');quote.id='requestQuote';quote.className='quote-cta';quote.target='_blank';quote.rel='noopener noreferrer';quote.href='https://wa.me/?text='+encodeURIComponent(request);quote.textContent=language==='gu'?'Official LIC quote મેળવો':'Official LIC quote मंगवाएं';
   $('edit').replaceWith(quote);
  }
 }
 if(s!==6)motion = s >= 3 && !flexiMotion ? directRevisedScene(el,s,{language,mode:state.mode,active:()=>!exploring&&!$('voiceAudio').paused,showGoal}) : directScene(el, s, {
   language,
   active: () => !exploring && !$('voiceAudio').paused,
   goalCount: state.goals.length, showGoal, showCredit
 });
 if(shareView.shared){el.querySelectorAll('input,select:not(#protectionYear),#bsaDown,#bsaUp,#edit').forEach(e=>e.disabled=true);}
 localize(el,language);localize(document.querySelector('.footer'),language);
 $('next').disabled=false;
}
async function shareSummary(rows,goals,family){
 const p=plan(),canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const c=canvas.getContext('2d');
 c.fillStyle='#071013';c.fillRect(0,0,1080,1920);c.fillStyle='#00e5ff';c.fillRect(72,72,936,5);
 const line=(txt,y,size=38,color='#eaf5f5',weight=500)=>{c.fillStyle=color;c.font=weight+' '+size+'px system-ui';c.fillText(txt,72,y,936);};
 line('INVINCIBLE · LIC JEEVAN UTSAV 771',156,32,'#00e5ff',750);line('One plan. Many chapters of life.',242,49,'#eaf5f5',800);line('Educational planning summary · not an official quote',302,29,'#a7bcc0');
 const entries=[['Entry age (nearer birthday)',String(p.age)],['Basic Sum Assured',money(p.bsa)],['Premium-paying term',p.ppt+' years'],['First benefit', 'Year '+p.startYear+' end · age ≈ '+p.startAge],['Annual eligible benefit',money(p.annualIncome)],['Annual premium',premiumFor(p.age,p.ppt,p.bsa)?money(premiumFor(p.age,p.ppt,p.bsa).annual)+(premiumFor(p.age,p.ppt,p.bsa).status==='indicative'?' (indicative; verify LIC quote)':' (base; verify LIC quote)'):'Awaiting official quote'],['Income option',state.mode==='flexi'?'Flexi':'Regular']];
 if(family)entries.push(['Illustrated policy year / approximate age',family.year+' / '+(p.age+family.year)],['Income already received',money(family.incomeReceived)],['Family payout if death at this age',family.amounts?money(family.amounts.total):'Official LIC quote required']);
 let y=400;for(const [key,value] of entries){line(key,y,29,'#a7bcc0');line(value,y+44,39,key==='Family payout if death at this age'?'#ffb4b9':key==='Income already received'?'#b4d0ff':'#eaf5f5',650);y+=105;}
 if(!family&&state.mode==='flexi'&&goals.length){line('Illustrative multi-goal withdrawals',y+8,34,'#e6b84c',700);y+=70;for(const g of goals){const {row,result}=actual(g,rows);line('Age '+g.age+' · '+goalLabel(g.id)+' — '+money(result.draw)+(result.status==='blocked'?' (blocked)':result.status==='capped'?' (capped)':''),y,28,'#e6b84c');line('Reserve after: '+money(row.remaining),y+30,23,'#a7bcc0');y+=67;}}
 const notes=['Whole-life cover: death benefit payable under policy terms.','Non-linked, non-participating; no maturity benefit.','Income on survival and payment of all due premiums.','Flexi: 5.5% p.a. on deferred benefits; up to 75% once per','policy year by written application. Anniversary illustration only.','Confirm terms with official LIC BI. UIN 512N363V02.'];
 let fy=1600;for(const n of notes){line(n,fy,25,'#a7bcc0');fy+=40;}
 try{const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');const file=new File([blob],'Life-Reserve-771.png',{type:'image/png'});if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Life Reserve · Jeevan Utsav'});$('shareStatus').textContent='';return;}catch(e){if(e.name==='AbortError')return;}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);$('shareStatus').textContent='Summary image prepared.';$('share').textContent='Image ready';}catch{$('shareStatus').textContent='Unable to create image. Try again.';$('share').textContent='Retry save';}
}
function go(s){if(!setupComplete)return;clearAdvance();stopOpeningPreview();stopConfig();state.scene=Math.min(6,Math.max(0,s));if(state.scene===5&&state.mode==='flexi'&&!state.goals.length&&!goalEditor&&!state.demoInitialized){state.demoInitialized=true;state.selected=new Set(['travel','family','venture']);syncGoals(true);}render();narration.scene(state.scene);if(state.scene===0)beginOpening();}
function reset(){clearAdvance();stopConfig();goalEditor=false;state.demoInitialized=false;stopOpeningPreview();openingStarted=true;Object.assign(state,{scene:0,age:preparedProfile.age,ppt:preparedProfile.ppt,bsa:preparedProfile.bsa,selected:new Set(),goals:[],mode:preparedProfile.mode,active:null});syncGoals(true);render();narration.stop();narration.scene(0);beginOpening();}
$('next').onclick=()=>{stopConfig();if(goalEditor){goalEditor=false;go(5);return;}if(state.scene===6){reset();}else go(route[route.indexOf(state.scene)+1]);};$('prev').onclick=()=>{if(goalEditor){goalEditor=false;go(5);return;}go(route[Math.max(0,route.indexOf(state.scene)-1)]);};
 $('voiceSettings').onclick=()=>{clearAdvance();$('voiceSetup').showModal();};$('closeVoiceSetup').onclick=()=>$('voiceSetup').close();$('voicePack').onchange=async e=>{try{await narration.loadPack(e.target.files[0]);$('packStatus').textContent='Existing recordings loaded; revised scenes await new narration.';$('voiceSetup').close();}catch(err){$('packStatus').textContent=err.message;} };
function showInitialSetup(){
 setupComplete=false;clearAdvance();stopConfig();stopOpeningPreview();narration.stop();
 document.body.append($('goalsSetup'));
 $('goalsSetupShare').onclick=()=>document.querySelector('[data-life-share-header] .lic-share-trigger')?.click();
 document.body.classList.add('lic-setup-open');$('goalsSetup').hidden=false;$('scene').hidden=true;$('progress').hidden=true;document.querySelector('.footer').hidden=true;
 const picker=mountUtsavSetup($('goalsSetupFields'),{profile:preparedProfile,onChange:value=>{$('startGoals').disabled=!value;$('goalsSetupShare').disabled=!value;if(value)Object.assign(state,value);}});
 $('goalsSetupForm').onsubmit=e=>{e.preventDefault();const p=picker.getResult();if(!p)return;Object.assign(state,p);preparedProfile={...p};syncGoals();setupComplete=true;document.body.classList.remove('lic-setup-open');$('goalsSetup').hidden=true;$('scene').hidden=false;$('progress').hidden=false;document.querySelector('.footer').hidden=false;go(0);};
}
if(!shareView.shared&&!composition){const edit=document.createElement('button');edit.id='editPlanDetails';edit.className='small-btn';edit.type='button';edit.textContent='✎';edit.setAttribute('aria-label','Edit plan details');edit.onclick=showInitialSetup;stage.querySelector('.top').append(edit);}
if(setupComplete){render();if(!composition){narration.scene(0);beginOpening();}}else showInitialSetup();

const studioPreview = new URL('../../creator/tts.html',location.href).href;
if (new URLSearchParams(location.search).has('studio') || document.referrer.split('?')[0] === studioPreview) import('./audio/pack-cache.mjs').then(m=>m.getPack()).then(p=>{if(p)return narration.loadPack(p);}).catch(()=>{});


// Native sharing uses the same deterministic rendering bridge as Plans 770 and 733.
document.addEventListener('lic:share-open',()=>{stopConfig();narration.stop();});
if(shareView.shared&&!shareView.result){const note=document.createElement('p');note.className='note';note.textContent='Invalid shared plan link. Default educational example shown.';stage.prepend(note);}
if(composition){document.body.classList.add('composition-export');let seekMotion=null;window.LICPresentationComposition={root:stage,setScene(page){state.scene=Number(page);if(state.scene===5&&state.mode==='flexi'&&!state.goals.length){state.selected=new Set(['travel','family','venture']);syncGoals(true);}render();seekMotion=state.scene===6?motion:state.scene>=3?directRevisedScene($('scene'),state.scene,{language,mode:state.mode,active:()=>true,showGoal}):null;},seek(seconds,duration){const f=duration>0?seconds/duration:0;if(state.scene===0)openingFrame($('scene'),f,language);if(flexiMotion)flexiMotion(f,true);else seekMotion?.(f);for(const a of stage.getAnimations({subtree:true})){a.pause();a.currentTime=seconds*1000;}},stop(){narration.stop();stopConfig();}};}
