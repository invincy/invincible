import {createNarration} from './narration.mjs?v=4';
import {openingMarkup,openingFrame,openingAudio} from './opening.mjs?v=7';
import {directScene} from './scene-motion.mjs?v=9';
import {PLAN,validPpts,planFor,stepBsa,isValidBsa} from './eligibility.mjs';
import {flexiLedger} from './flexiLedger.mjs';
const $=id=>document.getElementById(id);
const stage = document.querySelector('.stage');
let exploring = false;
let goalEditor = false;
let configTimer=0;
function stopConfig(){clearInterval(configTimer);configTimer=0;const e=$('configCountdown');if(e)e.textContent='Ready when you are';}
function startConfig(){stopConfig();let remaining=15;const e=$('configCountdown');if(!e)return;e.textContent=`Continuing in ${remaining}s`;configTimer=setInterval(()=>{if(state.scene!==2){stopConfig();return;}e.textContent=`Continuing in ${--remaining}s`;if(remaining<=0){stopConfig();if(!$('next').disabled)go(3);}},1000);}
const route=[0,2,3,4,5,6];
let showGoal = null;
let showCredit = null;
let motion = null;
const language = new URLSearchParams(location.search).get('lang') === 'gu' ? 'gu' : 'hi';
let openingStarted = true;
let openingTimer = 0;
function stopOpeningPreview(){cancelAnimationFrame(openingTimer);openingTimer=0;}
function previewOpening(){
 stopOpeningPreview();const start=performance.now();
 const tick=now=>{if(state.scene!==0||!openingStarted||!$('voiceAudio').paused)return;const f=Math.min(1,(now-start)/8500);openingFrame($('scene'),f,language);if(f<1)openingTimer=requestAnimationFrame(tick);};
 openingTimer=requestAnimationFrame(tick);
}
function beginOpening(){
 openingStarted=true; $('scene').classList.add('opening-started'); $('next').innerHTML='Continue <span>→</span>';
 openingFrame($('scene'),0,language); if(!openingAudio[language])previewOpening(); void narration.play();
}

const narration = createNarration({
 audio: $('voiceAudio'), button: $('narrate'), status: $('voiceStatus'), progress: $('voiceProgress'),
 source: n => n===0 ? openingAudio[language] : n===1 ? null : n===2 ? 'audio/'+language+'-config.mp3' : language==='hi' ? 'audio/scene-'+(n+1)+'.mp3' : 'audio/gu-'+({3:'build',4:'style',5:'draw',6:'summary'}[n])+'.mp3',
 onTime: fraction => {if(state.scene===0){if(openingStarted&&$('voiceAudio').readyState>0){stopOpeningPreview();openingFrame($('scene'),fraction,language);}}else motion?.(fraction);},
 onEnd: () => {
  if (state.scene!==2 && !exploring && state.scene < 6 && !$('next').disabled && !$('voiceSetup').open) {if(state.scene===0)openingFrame($('scene'),1,language);go(state.scene===4&&state.mode==='regular'?6:(route[route.indexOf(state.scene)+1]??2));}
 }
});
for (const event of ['pointerdown','keydown','input']) {
 $('scene').addEventListener(event, () => { if(state.scene!==0){if(state.scene===2)stopConfig();exploring = true; stage.classList.remove('directed');} });
}

const money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
const GOALS=[
 ['travel','Travel','M2 11l19-7-5 17-4-7-10-3zM12 14l9-10'],
 ['family','Family milestones','M12 20S2 14 2 7c0-4 6-5 10 0 4-5 10-4 10 0 0 7-10 13-10 13z'],
 ['venture','Start a business','M3 8h18v13H3zM2 8l3-5h14l3 5M8 21v-7h8v7M2 8h20'],
 ['freedom','Financial independence','M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM8 12l3 3 5-6'],
 ['other','Other personal goals','M12 2v20M2 12h20M5 5l14 14M5 19L19 5']
];
const goalLabel=id=>GOALS.find(g=>g[0]===id)?.[1]??'Future goal';
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const state={scene:0,age:30,ppt:10,bsa:500000,selected:new Set(),goals:[],mode:'flexi',active:null};
const plan=()=>planFor(state.age,state.ppt,state.bsa);
const horizon=()=>Math.max(100,plan().startAge+25);
function syncGoals(reset=false){
 const p=plan(),old=new Map(state.goals.map(g=>[g.id,g]));
 state.goals=[...state.selected].map((id,i)=>{
  const previous=old.get(id);
  return {id,age:Math.min(horizon(),Math.max(p.startAge,previous&&!reset?previous.age:p.startAge+2+i*4)),requested:previous&&!reset?previous.requested:p.annualIncome*1.5};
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
const headline=(eyebrow,title,sub='')=>'<div class="headline"><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1>'+(sub?'<p class="muted">'+sub+'</p>':'')+'</div>';
function timeline(p){
 return '<div class="timeline" aria-label="Policy timeline">'+[
 ['Today','Age '+p.age],['Premiums end','Age ≈ '+p.premiumCeaseAge],['Waiting ends','Year '+p.startYear+' end'],['Income starts','Age ≈ '+p.startAge]].map(([a,b])=>'<div class="time-unit"><i></i><strong>'+b+'</strong>'+a+'</div>').join('')+'</div>';
}
function render(){
 exploring = false;
 showGoal = null;
 showCredit = null;
 stage.classList.remove('directed');
 const p=plan(),s=state.scene; $('progress').innerHTML=route.map(i=>'<i class="'+(i===s?'active':i<s?'done':'')+'"></i>').join(''); $('progress').style.gridTemplateColumns='repeat(6,1fr)';
 $('counter').textContent=(goalEditor?'Goals':(route.indexOf(s)+1)+' / 6');$('prev').disabled=s===0;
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
 '<div class="metric-grid" id="builderMetrics"></div><div id="builderTimeline"></div><p class="note">Annual premium: obtain official LIC Benefit Illustration. No estimated rates.</p>';
 function update(){const q=plan();$('builderMetrics').innerHTML=metric('Annual eligible income',money(q.annualIncome),'cyan')+metric('First income', 'Year '+q.startYear+' · age ≈ '+q.startAge);$('builderTimeline').innerHTML=timeline(q);$('bsaDown').disabled=q.bsa===PLAN.minBsa;}
 function applyBsa(value){if(!isValidBsa(value)||value>100000000){$('bsaError').textContent='Enter a valid BSA: ₹5L+, ₹25k steps to ₹24L, ₹1L steps above; planner up to ₹10 crore.';$('next').disabled=true;return;}state.bsa=value;$('bsaError').textContent='';$('next').disabled=false;syncGoals();update();}
 $('bsa').addEventListener('input',e=>applyBsa(+e.target.value));
 $('bsaDown').onclick=()=>{$('bsa').value=stepBsa(state.bsa,-1);applyBsa(+$('bsa').value);};$('bsaUp').onclick=()=>{$('bsa').value=stepBsa(state.bsa,1);applyBsa(+$('bsa').value);};
 $('configAge').oninput=e=>{state.age=+e.target.value;const terms=validPpts(state.age);if(!terms.includes(state.ppt))state.ppt=terms.at(-1);$('configAgeValue').textContent=state.age;$('ppt').innerHTML=terms.map(t=>'<option value="'+t+'" '+(t===state.ppt?'selected':'')+'>'+t+' years</option>').join('');syncGoals();update();};
 $('ppt').onchange=e=>{state.ppt=+e.target.value;syncGoals();update();};
 update();}
 if(s===3){el.innerHTML=headline('Life Reserve','Build your future income.')+reserve({rings:Math.min(8,p.ppt),structure:true})+'<div class="phase-motion" aria-hidden="true"><span>PAY</span><i style="--part:'+p.ppt+'"></i><span>WAIT</span><i style="--part:'+(p.startYear-p.ppt)+'"></i><span>INCOME</span></div>'+timeline(p)+
 '<div class="metric-grid">'+metric('Premium-paying term',p.ppt+' years','cyan')+metric('Guaranteed additions/year',money(p.gaAnnual))+metric('GA over full PPT',money(p.gaTotal))+metric('First annual benefit',money(p.annualIncome),'cyan')+'</div>'+
 '<div class="panel compact"><h2>Whole-life protection</h2><p class="note">Death benefit: higher of BSA or 7× annualized premium, plus GA; at least 105% of eligible premiums paid.</p><p class="note">Switch option by 6 months before policy year '+p.startYear+' (≈ '+p.switchDeadlineYears+' years after commencement).</p></div><p class="note">GA is not a Flexi balance. All due premiums must be paid.</p>';}
 if(s===4){el.innerHTML=headline('Life Reserve','Choose your income style.')+
 '<div class="choices"><button class="choice" data-mode="regular" aria-pressed="'+(state.mode==='regular')+'"><div class="row"><span class="income-icon" aria-hidden="true">'+icon('M4 6h16v15H4zM7 3v5M17 3v5M4 11h16M8 16l3 3 5-5')+' </span>Regular annual payouts <span class="cyan">'+money(p.annualIncome)+'/yr</span></div><p><span class="income-flow regular-flow" aria-hidden="true"><i></i><i></i><i></i></span>Receive the scheduled annual amount from the end of policy year '+p.startYear+'.</p></button><button class="choice" data-mode="flexi" aria-pressed="'+(state.mode==='flexi')+'"><div class="row"><span class="income-icon" aria-hidden="true">'+icon('M3 18h4v3H3zM10 13h4v8h-4zM17 7h4v14h-4zM3 10l7-4 5 1 6-5')+' </span>Flexi accumulation <span class="gold">5.5% p.a.</span></div><p><span class="income-flow flexi-flow" aria-hidden="true"><i></i><i></i><i></i></span>Accumulate eligible unwithdrawn benefits, compounded yearly. Request permitted partial withdrawals.</p></button></div>'+
 '<p class="note">5.5% applies only to deferred eligible Flexi benefits. 10% of BSA is not an investment return. Options are not freely switchable after activation.</p>';
 el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;el.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));});}
 if(s===5){
 if(state.mode==='regular'){el.innerHTML=headline('05 · Experience','Regular annual income.','Your chosen option pays the eligible benefit each year.')+reserve({rings:4,structure:true})+'<div class="metric-grid">'+metric('Annual benefit',money(p.annualIncome),'cyan')+metric('First benefit','Age ≈ '+p.startAge)+'</div><p class="note">Multi-goal Flexi withdrawals are not available under Regular Income. Go back to explore Flexi.</p>'; }
 else if(!state.goals.length){el.innerHTML=headline('05 · Experience','Let your reserve grow.','No goals selected. Explore a no-withdrawal example.')+reserve({rings:7,fill:1})+'<div class="metric-grid">'+metric('First income',money(p.annualIncome),'gold')+metric('After five credits',money(ledger()[4].available),'gold')+'</div><p class="note">5.5% yearly compounding, anniversary example. Select goals only if you want to simulate withdrawals.</p>';
 const credits=ledger().slice(0,5);
 const label=el.querySelector('.metric:last-child span'), value=el.querySelector('.metric:last-child b');
 showCredit=n=>{label.textContent='After '+n+(n===1?' credit':' credits');value.textContent=money(credits[n-1].available);};
 }
 else {
 el.innerHTML=headline('Life Reserve','Make your income flexible.','Illustrative withdrawals')+
 '<div class="goal-tabs" id="goalTabs"></div><div class="milestone-rail" id="milestoneRail" aria-hidden="true"></div><div id="heroReserve"></div>'+
 '<div class="metric-grid three" id="ledgerMetrics"></div>'+
 '<div class="panel draw-panel"><div class="row"><label for="goalAge">Milestone age (approx.)</label><strong id="goalAgeValue" class="cyan"></strong></div><input type="range" id="goalAge" min="'+p.startAge+'" max="'+horizon()+'">'+
 '<div class="row"><label for="request">Requested withdrawal</label><input id="request" type="number" min="0" inputmode="numeric" step="1"></div><input id="drawSlider" aria-label="Requested withdrawal amount" type="range" min="0" step="1"><div class="message" id="drawMessage" role="status"></div></div>'+
 '<p class="note">75% max · once per policy year on written request · 5.5% p.a. on deferred benefits. Anniversary model; not a bank account.</p>';
 showGoal = index => {
   const goal = [...state.goals].sort((a,b)=>a.age-b.age)[index];
   if(goal && goal.id !== state.active){state.active=goal.id;update();}
 };
 function active(){return state.goals.find(g=>g.id===state.active);}
 function update(){
 const g=active(),rows=ledger(),{row,result}=actual(g,rows);
 $('goalTabs').innerHTML=state.goals.map(g=>'<button data-active="'+g.id+'" aria-pressed="'+(g.id===state.active)+'">'+({travel:'Travel',family:'Family',venture:'Business',freedom:'Independence',other:'Other'}[g.id])+'<b>Age '+g.age+'</b></button>').join('');
 $('goalTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.active=b.dataset.active;update();});
 $('milestoneRail').innerHTML='<span>Age '+p.startAge+'</span><div class="rail-line">'+state.goals.map(g=>'<i class="'+(g.id===state.active?'current':'')+'" style="left:'+((g.age-p.startAge)/(horizon()-p.startAge)*100)+'%"></i>').join('')+'</div><span>'+horizon()+'</span>';
 const hero=$('heroReserve');const count=Math.max(2,Math.min(8,Math.ceil(row.available/p.annualIncome)));
 if(!hero.querySelector('svg')||hero.dataset.rings!==String(count)){hero.innerHTML=reserve({rings:count,fill:1,draw:0,tiny:true});hero.dataset.rings=count;}
 hero.style.setProperty('--remaining',row.remaining/row.available);hero.querySelectorAll('.ring').forEach((ring,i)=>{
   const withdrawn=Math.min(1,Math.max(0,i+1-count*row.remaining/row.available));
   ring.dataset.withdrawal=String(withdrawn);
   ring.classList.toggle('withdrawn',withdrawn>0);
 });
 $('ledgerMetrics').innerHTML=metric('Accumulated',money(row.available),'gold')+metric('Actual draw',money(result.draw),'gold')+metric('Remaining',money(row.remaining),'gold');
 $('goalAge').value=g.age;$('goalAgeValue').textContent=g.age;$('request').value=g.requested;
 $('drawSlider').disabled=result.status==='blocked';$('drawSlider').max=result.status==='blocked'?1:Math.max(1,Math.floor(row.maxDraw));$('drawSlider').value=result.status==='blocked'?0:Math.min(g.requested,Math.floor(row.maxDraw));
 $('drawMessage').textContent=result.status==='blocked'?'Another goal uses this policy year. Move one goal to a different year.':result.status==='capped'?'Requested amount capped at '+money(result.draw)+' (75% limit).':'Maximum this year: '+money(row.maxDraw);
 }
 $('goalAge').oninput=e=>{active().age=+e.target.value;update();};$('drawSlider').oninput=e=>{active().requested=+e.target.value;update();};
 $('request').onchange=e=>{const n=+e.target.value;active().requested=Number.isFinite(n)?Math.max(0,Math.min(1000000000,Math.trunc(n))):0;update();};update();
 }}
 if(s===6){const rows=ledger(),goals=[...state.goals].sort((a,b)=>a.age-b.age);
 el.innerHTML=headline('Life Reserve','Your future income journey.')+reserve({rings:4,structure:true,small:true})+
 '<div class="metric-grid">'+metric('Basic Sum Assured',money(p.bsa))+metric('Annual eligible benefit',money(p.annualIncome),'cyan')+metric('Premium term',p.ppt+' years')+metric('Income starts','Year '+p.startYear+' · age ≈ '+p.startAge)+'</div>'+
 '<p class="note">Premium: Official quote required · '+(state.mode==='flexi'?'Flexi Income':'Regular Income')+'</p>'+
 (state.mode==='flexi'&&goals.length?'<div class="summary-goals"><div class="note">Illustrative goal withdrawals</div>'+goals.map(g=>{const {row,result}=actual(g,rows);return '<div class="summary-line"><span>Age '+g.age+' · '+goalLabel(g.id)+'<small>Reserve after: '+money(row.remaining)+'</small></span><strong class="gold">'+money(result.draw)+(result.status==='blocked'?' · blocked':result.status==='capped'?' · capped':'')+'</strong></div>';}).join('')+'</div>':'<p class="note">No Flexi withdrawals in this scenario.</p>')+
 '<p class="disclaimer">Non-linked, non-participating whole-life savings insurance. No maturity benefit. Not a bank account. Assumes survival and all due premiums paid. Verify with LIC Benefit Illustration.</p><a class="official" target="_blank" rel="noopener" href="https://licindia.in/en/web/guest/lic-s-jeevan-utsav2">Official LIC Plan 771 documents ↗</a><div class="actions"><button id="share">Save / share</button><button id="edit">Edit plan</button></div><p class="message" id="shareStatus" role="status"></p>';
 $('share').onclick=()=>shareSummary(rows,goals);$('edit').onclick=()=>go(2);
 }
 if(s===5&&state.mode==='flexi'){const edit=document.createElement('button');edit.type='button';edit.textContent='Choose withdrawal goals';edit.onclick=()=>{goalEditor=true;narration.stop();go(1);};el.append(edit);}
 motion = directScene(el, s, {
   language,
   active: () => !exploring && !$('voiceAudio').paused,
   goalCount: state.goals.length, showGoal, showCredit
 });
 $('next').disabled=false;
}
async function shareSummary(rows,goals){
 const p=plan(),canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const c=canvas.getContext('2d');
 c.fillStyle='#071013';c.fillRect(0,0,1080,1920);c.fillStyle='#00e5ff';c.fillRect(72,72,936,5);
 const line=(txt,y,size=38,color='#eaf5f5',weight=500)=>{c.fillStyle=color;c.font=weight+' '+size+'px system-ui';c.fillText(txt,72,y,936);};
 line('INVINCIBLE · LIC JEEVAN UTSAV 771',156,32,'#00e5ff',750);line('Your Life Reserve',242,66,'#eaf5f5',800);line('Educational planning summary · not an official quote',302,29,'#a7bcc0');
 const entries=[['Entry age (nearer birthday)',String(p.age)],['Basic Sum Assured',money(p.bsa)],['Premium-paying term',p.ppt+' years'],['First benefit', 'Year '+p.startYear+' end · age ≈ '+p.startAge],['Annual eligible benefit',money(p.annualIncome)],['Annual premium','Awaiting official quote'],['Income option',state.mode==='flexi'?'Flexi':'Regular']];
 let y=400;for(const [key,value] of entries){line(key,y,29,'#a7bcc0');line(value,y+44,39,'#eaf5f5',650);y+=105;}
 if(state.mode==='flexi'&&goals.length){line('Illustrative multi-goal withdrawals',y+8,34,'#e6b84c',700);y+=70;for(const g of goals){const {row,result}=actual(g,rows);line('Age '+g.age+' · '+goalLabel(g.id)+' — '+money(result.draw)+(result.status==='blocked'?' (blocked)':result.status==='capped'?' (capped)':''),y,28,'#e6b84c');line('Reserve after: '+money(row.remaining),y+30,23,'#a7bcc0');y+=67;}}
 const notes=['Non-linked, non-participating whole-life savings insurance.','No maturity benefit; not a bank account. Benefits conditional on','survival and payment of all due premiums. Flexi: 5.5% p.a. on','deferred benefits; up to 75%, once per policy year in writing.','Annual-anniversary simulation. Verify exact premium, eligibility','and benefits with LIC official Benefit Illustration. UIN 512N363V02.'];
 let fy=1600;for(const n of notes){line(n,fy,25,'#a7bcc0');fy+=40;}
 try{const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');const file=new File([blob],'Life-Reserve-771.png',{type:'image/png'});if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Life Reserve · Jeevan Utsav'});$('shareStatus').textContent='';return;}catch(e){if(e.name==='AbortError')return;}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);$('shareStatus').textContent='Summary image prepared.';$('share').textContent='Image ready';}catch{$('shareStatus').textContent='Unable to create image. Try again.';$('share').textContent='Retry save';}
}
function go(s){stopOpeningPreview();stopConfig();state.scene=Math.min(6,Math.max(0,s));if(state.scene===5&&state.mode==='flexi'&&!state.goals.length&&!goalEditor&&!state.demoInitialized){state.demoInitialized=true;state.selected=new Set(['travel','family','venture']);syncGoals(true);}render();narration.scene(state.scene);if(state.scene===0)beginOpening();if(state.scene===2)startConfig();}
function reset(){stopConfig();goalEditor=false;state.demoInitialized=false;stopOpeningPreview();openingStarted=true;Object.assign(state,{scene:0,age:30,ppt:10,bsa:500000,selected:new Set(),goals:[],mode:'flexi',active:null});syncGoals(true);render();narration.stop();narration.scene(0);beginOpening();}
$('next').onclick=()=>{stopConfig();if(goalEditor){goalEditor=false;go(5);return;}if(state.scene===6){reset();}else go(state.scene===4&&state.mode==='regular'?6:route[route.indexOf(state.scene)+1]);};$('prev').onclick=()=>{if(goalEditor){goalEditor=false;go(5);return;}go(state.scene===6&&state.mode==='regular'?4:route[Math.max(0,route.indexOf(state.scene)-1)]);};
 $('voiceSettings').onclick=()=>$('voiceSetup').showModal();$('closeVoiceSetup').onclick=()=>$('voiceSetup').close();$('voicePack').onchange=async e=>{try{await narration.loadPack(e.target.files[0]);$('packStatus').textContent='Seven recordings loaded.';$('voiceSetup').close();}catch(err){$('packStatus').textContent=err.message;}};render();narration.scene(0);beginOpening();

const studioPreview = new URL('../../creator/tts.html',location.href).href;
if (new URLSearchParams(location.search).has('studio') || document.referrer.split('?')[0] === studioPreview) import('./audio/pack-cache.mjs').then(m=>m.getPack()).then(p=>{if(p)return narration.loadPack(p);}).catch(()=>{});
