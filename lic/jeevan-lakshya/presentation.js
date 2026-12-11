import {eligibleTerms,computePlan} from './benefits.mjs?v=2';
import {createNarrator} from './narration.mjs?v=25';
import {getPlan,sharingFor} from '../shared/plans.mjs';
const COMPOSITION_EXPORT=new URLSearchParams(location.search).get('render')==='video'&&window.parent!==window&&(()=>{try{return window.parent.location.origin===window.location.origin;}catch{return false;}})();
const sharing=sharingFor(getPlan('733')),shareView=sharing.read(location.search);
document.body.dataset.shared=String(shareView.shared);
if(shareView.shared&&!shareView.result){document.body.replaceChildren(Object.assign(document.createElement('p'),{textContent:'This shared plan link is incomplete or invalid. Ask the sender for a new link.'}));}else{
const $=id=>document.getElementById(id),stage=$('stageContainer');
const money=n=>n===null?'LIC quote required':'₹'+n.toLocaleString('en-IN');
const shortMoney=n=>'₹'+Number((n/100000).toFixed(2)).toLocaleString('en-IN')+' lakh';
const panels=['scene1','selectionPanel','configurationPanel','previewPanel','whatIfPanel','protectionPanel','closingPanel','detailsPanel'];
const steps=['intro','selected','configure','preview','whatif','protection','closing','details'];
const copy={
 intro:['Child future · બાળકના સપના','Your Child’s <span class="gold">Lakshya</span>','બાળકનું લક્ષ્ય, માતા-પિતાનો સંકલ્પ',''],
 selected:['Your chosen goal','A future to <span class="gold">plan for</span>','તમારા બાળકનું લક્ષ્ય',''],
 configure:['Plan 733 · UIN 512N297V03','Your <span class="gold">plan</span>','',''],
 preview:['Planned journey','The <span class="gold">Golden Path</span>','બચત અને જીવન સુરક્ષા','Build savings along your child’s journey.'],
 whatif:['A change in the journey','What <span class="gold">if…?</span>','જો માતા કે પિતાનું અવસાન થાય તો?','For an in-force policy, with all due premiums paid.'],
 protection:['Family protection','The path <span class="gold">continues</span>','પરિવાર માટે આવકનો આધાર',''],
 closing:['','The day you <span class="gold">chose</span>','',''],
 details:['Plan 733','Explore the <span class="gold">details</span>','તમારા પરિવાર માટે આયોજન કરો','Review the assumptions and full cash-flow calculation.']
};
let state='configure',age=30,term=25,sa=200000,goal='Education',goalSrc='assets/study.png',hasGoal=false;
if(shareView.result){const r=shareView.result;age=r.age;term=r.term;sa=r.sa;goal=r.goal;goalSrc='assets/'+({Education:'study',Career:'career',Marriage:'marriage',Other:'goals'}[goal])+'.png';hasGoal=true;}
if(!shareView.shared){
 const preset=new URLSearchParams(location.search);
 if(['age','term','sa'].every(k=>/^\d+$/.test(preset.get(k)||''))){
  try{const p=computePlan({age:Number(preset.get('age')),term:Number(preset.get('term')),sumAssured:Number(preset.get('sa'))});age=p.age;term=p.term;sa=p.sumAssured;}catch{}
 }
}
let goalKey=goal.toLowerCase();
globalThis.LICPlanContext={getProfile:()=>({age,term,sa,goal})};
let compositionTime=0,compositionQueue=[];
let timers=new Set(),generation=0,ready=true,capturing=false,flyer=null,flight=null;
let incomeFrame=0,moneyFlights=[],paused=false,pausedAnimations=[],benefitIndex=-1,transitioning=false,beatMoving=false,exitAnimations=[];
const sceneRoute=(shareView.shared?[]:[{id:'configure',label:'Plan setup'},{id:'intro',label:'Your child’s goal'}]).concat([{id:'preview',label:'Premium and maturity'},{id:'whatif',label:'Family protection'},...['Rider benefit','Premiums cease','Family income','Family maturity'].map((label,index)=>({id:'benefit'+index,label})),{id:'closing',label:'Your promise'},{id:'details',label:'Plan summary'}]);
const sceneStrip=COMPOSITION_EXPORT?null:(()=>{const root=document.createElement('nav');document.querySelector('.stage-footer').append(root);return window.createLICSceneNavigation({root,onSelect(id){if(id.startsWith('benefit'))setState('protection',{immediate:true,benefitStart:Number(id.slice(7))});else setState(id,{immediate:true});}});})();
if(!COMPOSITION_EXPORT)document.body.classList.add('lic-scene-controls');
const BENEFIT_HOLD=4800;
const benefitIds=['riderPill','ceasesPill','incomePill','deathMaturityPill'];
const coin=$('goalCoin'),choices=$('goalChoices');
// Keep the visible artwork centred despite different transparent margins in the PNGs.
function coinArt(src){
 const artwork={
  'study.png':[232.5,272.5,329],
  'career.png':[235,245.5,338],
  'marriage.png':[259.5,242.5,371],
  'goals.png':[241.5,262.5,325],
  'jeevan-lakshya.png':[250,235.5,315],
  'maturity-coin.svg':[250,250,325]
 };
 const [x,y,diameter]=artwork[src.split('/').pop()];
 return{scale:325/diameter,dx:.5-x/500,dy:.5-y/500};
}
function centreCoinArt(img){
 const {scale,dx,dy}=coinArt(img.getAttribute('src'));
 img.style.transform=`translate(${dx*scale*100}%, ${dy*scale*100}%) scale(${scale})`;
}
choices.querySelectorAll('img').forEach(centreCoinArt);
function coinLanding(src){const r=coin.getBoundingClientRect(),a=coinArt(src),width=r.width*a.scale,height=r.height*a.scale;return{left:r.left+(r.width-width)/2+a.dx*width,top:r.top+(r.height-height)/2+a.dy*height,width,height};}
const sceneAssets=Promise.all([...document.querySelectorAll('.story-road,.story-family,#storyGoal,[data-goal] img')].map(img=>img.decode().catch(()=>{})));
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function arm(task){task.deadline=Date.now()+task.remaining;task.id=setTimeout(()=>{timers.delete(task);if(task.token===generation)task.fn();},task.remaining);}
function later(ms,fn){if(COMPOSITION_EXPORT){compositionQueue.push({at:compositionTime+ms,fn});return;}const task={remaining:ms,fn,token:generation,id:null,deadline:0};timers.add(task);if(!paused)arm(task);}
function cancelSequence(){cancelAnimationFrame(incomeFrame);incomeFrame=0;moneyFlights.forEach(f=>f.animation?.cancel());moneyFlights=[];stopVoice();generation++;exitAnimations.forEach(a=>a.cancel());exitAnimations=[];transitioning=false;stage.dataset.transitioning='false';for(const task of timers)clearTimeout(task.id);timers.clear();flight?.cancel();flight=null;flyer?.remove();flyer=null;capturing=false;pausedAnimations.forEach(a=>{try{a.cancel();}catch{}});pausedAnimations=[];}
function pauseTimeline(){if(paused)return;paused=true;narration.pause();for(const task of timers){clearTimeout(task.id);task.id=null;task.remaining=Math.max(0,task.deadline-Date.now());}pausedAnimations=stage.getAnimations({subtree:true}).filter(a=>a.playState==='running');pausedAnimations.forEach(a=>a.pause());control();}
function resumeTimeline(){if(!paused)return;paused=false;narration.resume();for(const task of timers)arm(task);pausedAnimations.forEach(a=>{try{a.play();}catch{}});pausedAnimations=[];control();}
const narration=createNarrator({
 schedule:later,
 onStatus({value,muted}){
  stage.dataset.audioStatus=value;
  const blocked=value==='blocked';
  const label=blocked?'Enable narration':muted?'Unmute narration':'Mute narration';
  const soundButton=$('advisorAudioBtn');
  soundButton.classList.toggle('is-playing',value==='playing'&&!muted);
  $('advisorAudioLabel').textContent=label;
  soundButton.title=label;
  soundButton.setAttribute('aria-label',label);
  soundButton.setAttribute('aria-pressed',String(!muted&&!blocked));
 }
});
function stopVoice(){narration.cancel();}
function voiceCue(key,done,fallback,onStart){if(COMPOSITION_EXPORT){onStart?.();return;}stage.dataset.voiceCue=key;stage.dispatchEvent(new CustomEvent('plan733:voice-cue',{detail:{key,goal,age,term,sumAssured:sa}}));narration.cue(key,done,fallback,onStart);}
function beginOpening(){
 stage.dataset.opening='family';
 voiceCue('intro.dreams',()=>{
  stage.dataset.opening='plan';
  $('subtitleText').hidden=false;
  $('subtitleText').textContent='Savings + life cover, planned around a goal.';
  voiceCue('intro.plan',chooseGoalReady,2800);
 },4200,()=>{
  later(300,()=>{stage.dataset.opening='path';});
  later(650,()=>{stage.dataset.opening='coin';});
  later(780,()=>{stage.dataset.opening='dreams';});
 });
}
function chooseGoalReady(){stage.dataset.opening='settled';ready=true;$('goalHint').hidden=false;$('goalHint').textContent='Choose your child’s goal';$('subtitleText').hidden=true;control();openGoals(true);voiceCue('goal.choose');}
function openGoals(open){if(open&&(state!=='intro'||!ready))return;stage.dataset.goalsOpen=String(open);$('scene1').classList.toggle('goals-open',open);coin.setAttribute('aria-expanded',String(open));choices.inert=!open;choices.setAttribute('aria-hidden',String(!open));}
function control(){
 sceneStrip?.update(sceneRoute,state==='protection'?'benefit'+Math.max(0,benefitIndex):state==='selected'?'intro':state);
 const n=sceneStrip?sceneRoute.findIndex(step=>step.id===(state==='protection'?'benefit'+Math.max(0,benefitIndex):state==='selected'?'intro':state)):steps.indexOf(state),total=sceneStrip?sceneRoute.length:steps.length;document.querySelector('.stage-counter-text').textContent=(n+1)+' / '+total;document.querySelector('.stage-progress-fill').style.width=((n+1)/total*100)+'%';$('ctaPrevBtn').disabled=state==='intro';
 const next=$('ctaNextBtn');next.hidden=['intro','selected','configure'].includes(state);next.disabled=transitioning||beatMoving||(!ready&&(state!=='protection'||benefitIndex===3));coin.disabled=transitioning||capturing||!ready||!['intro','selected'].includes(state);
 next.textContent=({preview:'What if the parent dies? →',whatif:'How does the plan help? →',protection:benefitIndex===3?'Continue →':'Next benefit →',closing:'View plan details →',details:'Open base-plan calculator →'})[state]||'Continue →';next.setAttribute('aria-label',next.textContent);
 const toggle=$('storyModeToggle');
 const introRunning=state==='intro'&&!ready&&!capturing;
 const replay=ready&&['protection','closing'].includes(state);
 toggle.hidden=!paused&&!introRunning&&!['preview','whatif','protection','closing'].includes(state);
 toggle.textContent=paused?'Resume':introRunning?'Skip intro':replay?'Replay':'Pause';
 toggle.setAttribute('aria-label',paused?'Resume automatic story':introRunning?'Skip introduction':replay?(state==='closing'?'Replay closing narration':'Replay benefit journey'):'Pause automatic story');
 toggle.setAttribute('aria-pressed',String(!paused));
 stage.dataset.sequenceReady=String(ready);stage.dataset.paused=String(paused);stage.dataset.capturing=String(capturing);
}
function model(){return computePlan({age,term,sumAssured:sa});}
function quote(){
 const valid=eligibleTerms(age);
 if(valid.length&&!valid.includes(term))term=valid.at(-1);
 const termInput=$('profileTerm');
 if([...termInput.options].map(o=>Number(o.value)).join(',')!==valid.join(','))termInput.innerHTML=valid.map(t=>`<option value="${t}">${t} years · pay ${t-3}</option>`).join('');
 $('profileAge').value=String(age);termInput.value=String(term);
 let p;
 try{if(!$('profileCover').checkValidity())throw Error('Enter cover of at least ₹2 lakh, in ₹10,000 steps.');p=model();}
 catch(error){$('setupError').textContent=error.message;$('setupPremium').textContent='—';$('setupTerm').textContent='';$('setupBasis').textContent='';$('openPreviewBtn').disabled=true;return null;}
 $('setupPremium').textContent=money(p.annual);
 $('setupTerm').textContent=`Pay ${p.ppt} years · ${p.term}-year policy · ${money(sa)} cover`;
 $('setupBasis').textContent=p.premiumStatus==='brochure'?'Brochure sample · yearly premium':p.annual===null?'Premium unavailable':'Indicative base premium · confirm with LIC';
 $('setupError').textContent=p.annual===null?'Premium is unavailable for this age and term. Choose another combination.':'';
 $('openPreviewBtn').disabled=p.annual===null;
 $('previewPremium').textContent=money(p.annual);$('premiumBasis').textContent=p.premiumStatus==='brochure'?'Brochure sample':p.annual===null?'LIC quote required':'Indicative · confirm with LIC';$('previewTerm').textContent='Pay '+p.ppt+' years · policy term '+p.term+' years';$('previewMaturity').textContent=shortMoney(p.guaranteedMaturity);$('previewMaturity').setAttribute('aria-label',money(p.guaranteedMaturity));$('incomeAmount').textContent=money(p.annualIncome)+' / year';$('deathMaturityAmount').textContent=shortMoney(p.deathMaturity);$('deathMaturityAmount').setAttribute('aria-label',money(p.deathMaturity));$('riderAmount').textContent=money(sa);$('riderScenarioAmount').textContent=money(sa)+' cover · equal to BSA';const url=shareView.shared?sharing.url(shareView.result,'calculator.html'):'calculator.html?'+new URLSearchParams({age,term,sa,goal});document.querySelectorAll('a[href^="calculator.html"]').forEach(a=>a.href=url);
 return p.annual===null?null:p;
}
function reveal(id){
 $(id).hidden=false;
 stage.dataset.reveal=id;
 if(id==='maturityPill'){
  $('previewBonusNote').hidden=state!=='preview';
  alignMaturity();
 }
}
function setCoin(role){
 const img=$('storyGoal');stage.dataset.coinRole=role;
 img.src=role==='plan'?'assets/jeevan-lakshya.png':role==='maturity'?'assets/maturity-coin.svg':hasGoal?goalSrc:'assets/jeevan-lakshya.png';
 img.alt=role==='plan'?'LIC Jeevan Lakshya · Plan 733':role==='maturity'?'Gold maturity coin':hasGoal?goal:'LIC Jeevan Lakshya';
 centreCoinArt(img);alignMaturity();
}
function alignMaturity(){const goal=coin.getBoundingClientRect(),body=$('sceneStageContent').getBoundingClientRect();const left=goal.left+goal.width*.825-body.left+7;stage.style.setProperty('--maturity-left',left+'px');stage.style.setProperty('--maturity-top',Math.max(8,goal.top+goal.height*.24-body.top)+'px');stage.style.setProperty('--maturity-width',Math.max(55,body.width-left)+'px');}
function layoutMoneyFlight(flow){
 const {node,kind}=flow,area=node.getBoundingClientRect(),c=coin.getBoundingClientRect(),family=document.querySelector('.story-family').getBoundingClientRect(),child=document.querySelector('.story-child').getBoundingClientRect();
 const childTransform=getComputedStyle(document.querySelector('.story-child')).transform,childShift=childTransform==='none'?0:new DOMMatrix(childTransform).f;
 const incoming=kind==='premium',recipient=state==='preview'?{x:family.left+family.width*.42,y:family.top+family.height*.63}:{x:child.left+child.width*.84,y:child.top-childShift+child.height*.35};
 const parent={x:family.left+family.width*.42,y:family.top+family.height*.62};
 const centre={x:c.left+c.width*.5,y:c.top+c.height*.5},radius=c.width*.325;
 const person=incoming?parent:recipient,dx=person.x-centre.x,dy=person.y-centre.y,length=Math.hypot(dx,dy)||1;
 const edge={x:centre.x+dx/length*radius,y:centre.y+dy/length*radius};
 const from=incoming?person:edge,to=incoming?edge:person;
 const packet=node.querySelector('.money-packet').getBoundingClientRect(),point=p=>({x:p.x-area.left,y:p.y-area.top}),a=point(from),b=point(to);
 const offset=p=>`${p.x-packet.width/2}px ${p.y-packet.height/2}px`;
 // A bowed flight, rather than a ruler-straight transfer or a visible guide line.
 const bend={x:(a.x+b.x)/2+(incoming?-1:1)*Math.min(75,area.width*.20),y:(a.y+b.y)/2-12};
 const at=t=>({x:(1-t)**2*a.x+2*(1-t)*t*bend.x+t*t*b.x,y:(1-t)**2*a.y+2*(1-t)*t*bend.y+t*t*b.y});
 flow.frames=Array.from({length:25},(_,i)=>{const t=i/24,p=at(t);return{translate:offset(p),opacity:t<.1?t/.1:incoming&&t>.9?(1-t)/.1:1,offset:t};});
 node.querySelector('svg').setAttribute('viewBox',`0 0 ${area.width} ${area.height}`);
 node.querySelector('.flow-line').setAttribute('d',`M${a.x} ${a.y} Q${bend.x} ${bend.y} ${b.x} ${b.y}`);
 node.dataset.direction=incoming?'parent-to-plan':'plan-to-family';
 node.dataset.from=JSON.stringify(a);node.dataset.to=JSON.stringify(b);
 if(flow.animation)flow.animation.effect.setKeyframes(flow.frames);
 else node.querySelector('.money-packet').style.translate=offset(b);
}
function startMoneyFlow(id,kind){
 const node=$(id);node.hidden=false;node.dataset.kind=kind;node.dataset.payout=kind==='rider'?'once':kind==='income'?'annual':kind;
 node.querySelector('img').src='assets/'+({premium:'premium-notes',rider:'rider-support',income:'income-coins',maturity:'maturity-stack'}[kind])+'.svg';
 node.querySelector('img').style.aspectRatio=({premium:'100 / 70',rider:'140 / 100',income:'100 / 90',maturity:'120 / 100'}[kind]);
 const flow={node,kind};layoutMoneyFlight(flow);
 if(!reduced())flow.animation=node.querySelector('.money-packet').animate(flow.frames,{duration:kind==='premium'?1700:1800,iterations:kind==='income'?5:['maturity','rider'].includes(kind)?1:3,easing:'ease-in-out',fill:'both'});
 moneyFlights.push(flow);return flow;
}
function setJourneyProgress(progress){
 stage.style.setProperty('--journey-progress',String(progress));
 const trail=$('benefitTrail'),point=trail.getPointAtLength(trail.getTotalLength()*progress);
 $('journeyOrb').setAttribute('cx',point.x);$('journeyOrb').setAttribute('cy',point.y);
}
function syncIncome(seconds,duration){
 const flow=moneyFlights.find(f=>f.kind==='income');if(!flow)return;
 // Five illustrative beats describe ongoing income; they are not a year-count illustration.
 const phase=Math.max(0,Math.min(5,seconds/Math.max(.1,duration)*5)),year=Math.floor(phase),local=phase-year;
 const arrival=Math.max(0,Math.min(1,(local-.68)/.28)),smooth=arrival*arrival*(3-2*arrival);
 const travelled=Math.min(5,year+smooth)/5;
 setJourneyProgress(reduced()?.90:.38+.52*travelled);stage.style.setProperty('--income-progress',String(reduced()?.95:.05+.90*travelled));
 if(flow.animation){flow.animation.pause();flow.animation.currentTime=Math.min(5,phase)*1800;}
 stage.dataset.incomeBeat=String(Math.min(5,year));
}
function startBenefitVisuals(index){
 if(index===1)return;if(index===3)setCoin('maturity');
 const flow=startMoneyFlow('benefitMoney',index===0?'rider':index===3?'maturity':'income');
 if(index!==2||COMPOSITION_EXPORT||reduced())return;
 let last=performance.now(),elapsed=0;const token=generation;
 const tick=now=>{if(token!==generation||state!=='protection'||benefitIndex!==2)return;
  if(!paused){const audio=$('storyNarration'),live=stage.dataset.audioStatus==='playing'&&Number.isFinite(audio.duration)&&audio.duration>0;
   elapsed=live?audio.currentTime:elapsed+(now-last)/1000;syncIncome(elapsed,live?audio.duration:BENEFIT_HOLD/1000);
  }last=now;incomeFrame=requestAnimationFrame(tick);
 };incomeFrame=requestAnimationFrame(tick);
}
for(const event of ['timeupdate','seeked'])$('storyNarration').addEventListener(event,()=>{
 const audio=$('storyNarration');if(!COMPOSITION_EXPORT&&state==='protection'&&benefitIndex===2&&Number.isFinite(audio.duration))syncIncome(audio.currentTime,audio.duration);
});
function showMaturity(){
 stage.dataset.previewBeat='maturity';setCoin('maturity');
 if(reduced()||COMPOSITION_EXPORT)reveal('maturityPill');else later(850,()=>reveal('maturityPill'));
 $('maturityMessage').hidden=false;startMoneyFlow('maturityMoney','maturity');
}

function setState(next,options={}){
 if(!shareView.shared&&!COMPOSITION_EXPORT&&state==='configure'&&next!=='configure'&&!quote())return;
 if(shareView.shared&&['intro','selected','configure'].includes(next))next='preview';
 if(reduced()||options.immediate||!stage.dataset.ready||next==='whatif'){renderState(next,options);return;}
 cancelSequence();paused=false;transitioning=true;stage.dataset.transitioning='true';control();
 for(const id of panels){const el=$(id);if(!el.hidden&&id!=='scene1')exitAnimations.push(el.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -6px'}],{duration:180,easing:'ease-out',fill:'forwards'}));}
 later(180,()=>renderState(next,options));
}
function renderState(next,{focus=true,restartOpening=false,benefitStart=0}={}){
 cancelSequence();paused=false;stopVoice();openGoals(false);state=next;ready=true;beatMoving=false;
 stage.dataset.flowStep=state;stage.dataset.storyStep=({intro:1,selected:1,configure:1,preview:2,whatif:3,protection:3,closing:3,details:4})[state];
 stage.classList.remove('pills-out','family-away','child-in','path-restored','goal-restored');benefitIndex=-1;delete stage.dataset.benefitStep;delete stage.dataset.previewBeat;stage.style.setProperty('--journey-progress','0');
 for(const id of panels)$(id).hidden=true;
 for(const id of ['maturityPill','maturityMoney','benefitMoney','maturityMessage','paymentMotion','previewBonusNote','familyBonusNote','whatIfCaption','assurancePill','riderPill','ceasesPill','incomePill','deathMaturityPill'])$(id).hidden=true;
 const visible=({intro:['scene1'],selected:['scene1','selectionPanel'],configure:['configurationPanel'],preview:['previewPanel'],whatif:['previewPanel','whatIfPanel'],protection:['protectionPanel'],closing:['closingPanel'],details:['detailsPanel']})[state];visible.forEach(id=>$(id).hidden=false);
 const data=copy[state];$('eyebrowChip').textContent=data[0];$('headlineMain').innerHTML=data[1];$('headlineIndic').textContent=data[2];$('subtitleText').textContent=data[3];$('subtitleText').hidden=!data[3];
 setCoin(['preview','protection'].includes(state)?'plan':state==='whatif'?'maturity':'goal');
 $('goalHint').textContent=hasGoal?goal+' · tap to change':'Tap coin to choose a goal';$('selectionTitle').textContent=goal+' selected';
 $('sceneStageContent').scrollTop=0;quote();alignMaturity();
 if(!reduced()&&stage.dataset.ready==='true')$('layerHeadline').animate([{opacity:.35,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:500,easing:'cubic-bezier(.16,1,.3,1)'});
 $('goalHint').hidden=state!=='intro';
 if(state==='intro'){
  paused=false;const token=generation;ready=false;coin.disabled=true;$('goalHint').hidden=true;
  stage.dataset.opening='family';
  if(restartOpening)beginOpening();
  else Promise.all([sceneAssets,narration.ready]).then(()=>{
   if(token!==generation||state!=='intro')return;
   const opening=hasGoal?chooseGoalReady:beginOpening;
   if(paused)later(0,opening);
   else opening();
  });
 }
 if(state==='selected'){voiceCue('goal.'+goalKey,()=>setState('preview'),1800);}
 if(state==='preview'){
  ready=false;
  voiceCue('plan.premium',()=>{
   $('paymentMotion').hidden=true;
   voiceCue('plan.maturity-question',()=>{
    showMaturity();
    voiceCue('plan.goal-maturity',()=>setState('whatif'),5000);
   },1800);
  },1500,()=>{
   startMoneyFlow('paymentMotion','premium');
   if(reduced())reveal('premiumPill');
   else later(550,()=>reveal('premiumPill'));
  });
 }
 if(state==='whatif'){
  ready=false;reveal('premiumPill');reveal('maturityPill');voiceCue('family.whatif',()=>setState('protection'),7200);
  later(1200,()=>{stage.classList.add('pills-out');reveal('whatIfCaption');});
  later(2000,()=>stage.classList.add('child-in'));
  later(2200,()=>stage.classList.add('family-away'));
  later(4700,()=>{$('previewPanel').hidden=true;ready=true;control();});
 }
 if(state==='protection'){stage.classList.add('family-away','child-in');showBenefit(benefitStart);}
 if(state==='closing'){
  ready=false;
  const message=$('closingMessage'),trust=$('closingTrust');
  message.hidden=true;
  trust.classList.remove('is-visible');
  voiceCue('story.close',()=>{
   message.hidden=false;
   trust.classList.add('is-visible');
   ready=true;
   control();
   setState('details');
  },9000,()=>{
   later(6120,()=>{message.hidden=false;});
   later(7340,()=>trust.classList.add('is-visible'));
  });
 }

 control();if(focus){const heading=state==='configure'?$('setupTitle'):$('headlineMain');heading.tabIndex=-1;heading.focus({preventScroll:true});}
}
function showBenefit(index){
 if(state!=='protection'||index<0||index>=benefitIds.length)return;cancelSequence();benefitIndex=index;beatMoving=!reduced();ready=false;
 const progress=[.08,.38,.38,1][index];stage.dataset.benefitStep=String(index+1);setJourneyProgress(progress);
 setCoin('plan');$('benefitMoney').hidden=true;

 stage.classList.toggle('path-restored',index>=2);stage.classList.toggle('goal-restored',index>=3);
 benefitIds.forEach((id,i)=>{$(id).hidden=i>index;$(id).classList.toggle('is-current',i===index);$(id).classList.toggle('is-settled',i<index);});
 $('journeyStatus').textContent=['1 / 4 · Term Rider payout','2 / 4 · Future premiums stop','3 / 4 · Income every eligible year','4 / 4 · Maturity'][index];
 $('familyBonusNote').hidden=index!==3;
 alignMaturity();control();if(beatMoving)later(1100,()=>{beatMoving=false;control();});
 if(index===3){
  voiceCue('family.maturity-question',()=>voiceCue('family.maturity',()=>{
   ready=true;
   control();
   setState('closing');
  },BENEFIT_HOLD,()=>startBenefitVisuals(3)),2600);
 }else voiceCue(['family.rider','family.premiums-stop','family.annual-income'][index],()=>showBenefit(index+1),BENEFIT_HOLD,()=>startBenefitVisuals(index));
}
function back(){const previous={intro:'configure',selected:'intro',preview:'intro',whatif:'preview',protection:'whatif',closing:'protection',details:'closing'}[state];if(previous)setState(previous,{benefitStart:state==='closing'?3:0});else if(capturing)setState('intro');}
function next(){if(transitioning||beatMoving)return;if(state==='protection'&&!ready){if(paused)resumeTimeline();showBenefit(benefitIndex+1);return;}if(!ready||capturing)return;const target={preview:'whatif',whatif:'protection',protection:'closing',closing:'details'}[state];if(target)setState(target);else if(state==='details')location.href=$('fullCalculatorLink').href;}
coin.addEventListener('click',()=>{
 if(state==='intro'&&!choices.inert)choices.querySelector('button').focus();
 else if(state==='selected')setState('intro');
});
document.querySelectorAll('[data-goal]').forEach(b=>b.addEventListener('click',async()=>{
 if(capturing||state!=='intro')return;stopVoice();capturing=true;ready=false;control();const token=generation;
 const source=b.querySelector('img'),from=source.getBoundingClientRect(),to=coinLanding(source.getAttribute('src'));
 flyer=source.cloneNode();flyer.dataset.captureGhost='true';flyer.alt='';flyer.setAttribute('aria-hidden','true');Object.assign(flyer.style,{position:'fixed',left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px',zIndex:1000,pointerEvents:'none',objectFit:'contain',transform:'none',transformOrigin:'0 0',filter:'drop-shadow(0 0 20px #ffe478)'});document.body.append(flyer);openGoals(false);
 if(!reduced()){flight=flyer.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+(to.left-from.left)+'px,'+(to.top-from.top)+'px) scale('+(to.width/from.width)+')'}],{duration:700,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});try{await flight.finished;}catch{}}
 if(token!==generation)return;goal=b.textContent.trim();goalKey=b.dataset.goal;goalSrc=source.getAttribute('src');hasGoal=true;document.querySelectorAll('[data-goal]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});setState('selected',{immediate:true});
}));
$('openPreviewBtn').addEventListener('click',()=>{if(quote()){hasGoal=false;setState('intro');}});
$('replayBtn').addEventListener('click',()=>{paused=false;hasGoal=false;setState('intro');});
$('ctaNextBtn').addEventListener('click',next);$('ctaPrevBtn').addEventListener('click',back);
$('profileAge').addEventListener('change',()=>{age=Number($('profileAge').value);quote();});
$('profileTerm').addEventListener('change',()=>{term=Number($('profileTerm').value);quote();});
$('profileCover').addEventListener('input',()=>{sa=Number($('profileCover').value);quote();});
$('advisorAudioBtn').addEventListener('click',()=>{
 if(stage.dataset.audioStatus==='blocked'&&state==='intro'&&!ready){
  renderState('intro',{focus:false,restartOpening:true});
 }else narration.toggle();
});
$('storyModeToggle').addEventListener('click',()=>{if(paused){resumeTimeline();return;}if(state==='intro'){cancelSequence();chooseGoalReady();return;}if(ready&&['protection','closing'].includes(state)){setState(state);}else if(paused)resumeTimeline();else pauseTimeline();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state==='intro'&&!coin.disabled)coin.focus();if(e.target.closest('button,a,input,select,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'){e.preventDefault();next();}if(e.key==='ArrowLeft'){e.preventDefault();back();}});
const wrapper=document.querySelector('.app-viewport-wrapper');function fit(){const vv=visualViewport;const height=vv&&Math.abs(vv.scale-1)<.01?vv.height:innerHeight;wrapper.style.setProperty('--presentation-height',Math.floor(height)+'px');if(stage.dataset.ready==='true'){alignMaturity();moneyFlights.forEach(layoutMoneyFlight);}}fit();addEventListener('resize',fit);visualViewport?.addEventListener('resize',fit);
addEventListener('pagehide',()=>{cancelSequence();stopVoice();});document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTimeline();});
const debug=new URLSearchParams(location.search).get('debug')==='1';$('inspectorFab').hidden=!debug;$('inspectorFab').addEventListener('click',()=>$('inspectorPanel').classList.toggle('open'));$('toggle3DExploded').addEventListener('click',()=>stage.classList.toggle('exploded-view'));$('toggleDeviceFrame').addEventListener('click',()=>$('deviceFrame').classList.toggle('mode-fullscreen'));document.querySelectorAll('.layer-toggle-input').forEach(input=>input.addEventListener('change',()=>{const target=$(input.dataset.target);if(target){target.style.opacity=input.checked?'1':'0';target.style.pointerEvents=input.checked?'':'none';}}));
addEventListener('pageshow',e=>{if(e.persisted)setState(state,{focus:false});});
if(shareView.shared){document.querySelectorAll('#profileAge,#profileTerm,#profileCover,[data-goal]').forEach(b=>{b.disabled=true;});document.querySelectorAll('a[href="/invincible/"],a[href="../agent/"]').forEach(a=>a.href=sharing.url(shareView.result));}
document.addEventListener('lic:share-open',()=>{if(state!=='configure')pauseTimeline();});
if(COMPOSITION_EXPORT){
 const exportStyle=document.createElement('style');exportStyle.textContent='.nav-btn,.story-mode-toggle,.lic-share-trigger,#advisorAudioBtn,#ctaNextBtn,#ctaPrevBtn,#replayBtn{visibility:hidden!important}';document.head.append(exportStyle);
 window.LICPresentationComposition={root:stage,setScene(page,step){compositionQueue=[];compositionTime=0;
  if(page==='premium'||page==='maturity'){renderState('preview',{focus:false});if(page==='maturity'){compositionQueue=[];moneyFlights.forEach(f=>f.animation?.cancel());moneyFlights=[];$('paymentMotion').hidden=true;showMaturity();}}
  else if(page==='whatif')renderState('whatif',{focus:false});
  else {renderState('protection',{focus:false,benefitStart:step});if(step===3)startBenefitVisuals(3);}
 },seek(seconds,duration){const target=seconds*1000;let next;while((next=compositionQueue.filter(t=>t.at<=target).sort((a,b)=>a.at-b.at)[0])){compositionQueue=compositionQueue.filter(t=>t!==next);compositionTime=next.at;next.fn();}compositionTime=target;for(const a of stage.getAnimations({subtree:true})){a.pause();a.currentTime=seconds*1000;}if(state==='protection'&&benefitIndex===2)syncIncome(seconds,duration);},stop:cancelSequence};
}
$('profileAge').innerHTML=Array.from({length:33},(_,i)=>`<option value="${i+18}">${i+18} years</option>`).join('');$('profileCover').value=String(sa);
setState(shareView.shared?'preview':'configure',{focus:false});stage.dataset.ready='true';document.fonts?.ready.then(alignMaturity);coin.addEventListener('transitionend',e=>{if(['width','height'].includes(e.propertyName))alignMaturity();});

}
