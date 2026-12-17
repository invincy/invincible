import {mountWindWatch} from './wind-sequence.js?v=2026121627';
import {mountWeather} from './weather.js?v=2026121504';
import {direct} from './direction.js?v=2026121504';
import {circulationState,lessonTimeline,watchState,clamp} from './model.js?v=2026121627';
import {mountRainScene} from './rain-scene.js?v=2026121504';
import {chapters,chapterState,chapterWatchState,chapterRecordings,formatControl} from './course.js?v=2026121627';
import {createPresentationAudio} from '../../creator/presentation/audio.js?v=2026121203';
import {createPresentationController} from '../../creator/presentation/controller.js?v=2026121203';

export function openMonsoon(){
 document.title='Indian Monsoon · Visual learning';document.body.className='geography presentation-open';
 const host=document.querySelector('#lesson');host.className='monsoon-player';host.dataset.ready='true';
 host.innerHTML=`<header class="monsoon-bar"><nav class="breadcrumb" aria-label="Learn, Geography, Indian Monsoon"><a href="?subject=geography">Invincible Learn</a><span class="chevron">›</span><a class="geo-crumb" href="?subject=geography">Geography</a><span class="chevron geo-chevron">›</span><a href="?subject=geography&topic=monsoon">Indian Monsoon</a></nav><button id="stageMenu" class="stage-pill" aria-label="Learning stages and sources"><i></i><span class="stage-long">Stage 1 · Why does wind blow?</span><span class="stage-short">1 · Wind & sea breeze</span></button></header><section id="monsoonStage" class="monsoon-stage" aria-label="Visual animated learning"><div id="coastalHost" class="visual-host"></div><div id="earthHost" class="visual-host" hidden></div><div id="rainHost" class="visual-host" hidden></div><button id="headingControl" class="heading-control" hidden aria-label="Change initial direction">Heading · North ↑</button><button id="seasonControl" class="season-control" hidden>July · Summer</button><button id="sceneNext" class="scene-next" hidden>Next →</button><div id="sceneStatus" class="scene-status" role="status"></div><div class="learning-dock" role="group" aria-label="Presentation controls"><div class="mode-switch" role="group" aria-label="Watch or explore"><button id="watchMode" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path id="watchIcon" d="m8 5 11 7-11 7z"/></svg><span>Watch</span></button><button id="exploreMode" aria-pressed="true">Explore</button></div><div class="heat-control"><label for="heating">Ground Heating</label><output id="heatValue" for="heating">65%</output><input id="heating" type="range" min="0" max="100" step="1" value="65" aria-label="Ground Heating"></div><label class="pressure-control"><span>Pressure</span><input id="pressureLabels" type="checkbox" aria-label="Show pressure"></label><button id="geoReplay" class="replay-control" aria-label="Replay narration"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 0 5M4 4v6h6"/></svg><span>Replay</span></button><div class="dock-progress" role="progressbar" aria-label="Narration progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div></div></section><dialog id="lessonDialog" class="lesson-dialog"><button id="closeDialog" class="dialog-close" aria-label="Close">×</button><h2>Indian Monsoon</h2>${chapters.map((c,i)=>`<button class="stage-choice" data-chapter="${i}" ${i===0?'id="firstStage"':''}>${String(i+1).padStart(2,'0')} · ${c.title}</button>`).join('')}<button class="stage-choice" id="geoFullscreen">Full screen ↗</button><a class="stage-choice" href="?subject=geography">Geography topics →</a><details><summary>Sources & model</summary><p>Illustrative coast; NASA Blue Marble July 2004 satellite mosaic on the globe. Airflow, atmospheric height and ocean anomalies are schematic, not weather forecasts. Global cells and belts show idealised averages. ITCZ positions vary by longitude. Coriolis uses a local horizontal f-plane model, with its path magnified eight times for visibility. Pressure always decreases with altitude; high/low comparisons are at the same height.</p><p>Original Hindi+English narration: Creator Studio, Aoede, Chapter 1 at final 1.1×, earlier chapters retain their original recording speed. PMF IAS guides the topic sequence; the scientific references below govern the explanations.</p><p><a href="https://cimss.ssec.wisc.edu/wxwise/gifs/seabrz.html" target="_blank" rel="noopener">UW–Madison: sea breeze</a><br><a href="https://www.noaa.gov/jetstream/global/global-atmospheric-circulations" target="_blank" rel="noopener">NOAA: global circulation</a><br><a href="https://oceanservice.noaa.gov/education/tutorial_currents/04currents1.html" target="_blank" rel="noopener">NOAA: Coriolis</a><br><a href="https://weather.metoffice.gov.uk/learn-about/weather/atmosphere/global-circulation-patterns" target="_blank" rel="noopener">Met Office: circulation cells</a><br><a href="https://www.ncert.nic.in/textbook/pdf/kegy104.pdf" target="_blank" rel="noopener">NCERT: Climate</a><br><a href="https://mausam.imd.gov.in/imd_latest/monsoonfaq.pdf" target="_blank" rel="noopener">IMD: monsoon FAQ</a><br><a href="https://www.data.jma.go.jp/tcc/tcc/products/elnino/iodevents.html" target="_blank" rel="noopener">JMA: Indian Ocean Dipole</a><br><a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/" target="_blank" rel="noopener">NASA Earth Observatory: imagery</a></p></details></dialog>`;
 const $=id=>document.getElementById(id),wind=mountWindWatch($('coastalHost')),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 wind.canvas.hidden=true;wind.canvas.style.display='none';
 let weather;
 let mode='explore',labels=false,state=null,clock=0,frame=0,last=0,closed=false,toastTimer=0,advanceTimer=0,chapterIndex=0,controller=null,timeline=null,earth=null,loadToken=0,heading=0,month=7,rain=null,rainToggles={0:false,1:false,2:true};
 const focus=document.createElement('div');
 focus.className='focus-line';$('monsoonStage').append(focus);
 const effects=new Map();
 let sound;
 function playCue(next){
  const file=/rain|condensation|waves/i.test(next.focus)?'shower-fx':
   /wind|air|breeze|moisture|friction|jet/i.test(next.focus)?'breeze-fx':
   next.part===0?'turn-fx':'pulse';
  sound?.pause();
  if(!effects.has(file))effects.set(file,new Audio(new URL('./audio/'+file+'.mp3',import.meta.url)));
  sound=effects.get(file);sound.volume=.28;sound.currentTime=0;
  sound.play().catch(()=>{});
 }
 let lastFocus='';
 const chapter=()=>chapters[chapterIndex];
 const status=(message='')=>{$('sceneStatus').textContent=message;clearTimeout(toastTimer);if(message)toastTimer=setTimeout(()=>{if(!closed)$('sceneStatus').textContent='';},6000);};
 const sunCanvas=document.createElement('canvas');
 sunCanvas.style.cssText='display:none;position:absolute;inset:0;width:100%;height:100%';
 $('coastalHost').append(sunCanvas);
 let sunDraw;
 function draw(next){
  const solar=chapter().id==='heating';
  sunCanvas.style.display=solar?'block':'none';
  state=next;
  const film=!!(chapterIndex&&mode==='watch'&&next.focus&&!(next.chapter==='rain'&&next.phase===0&&next.fraction<.79));
  if(weather)weather.canvas.hidden=!film;
  const windWatch=chapterIndex===0&&mode==='watch'&&!!next.beatId;
  wind.canvas.style.display=chapterIndex===0?'block':'none';wind.canvas.hidden=chapterIndex!==0;
  focus.hidden=solar||film||windWatch;
  if(next.focus){
   if(next.focus!==lastFocus){
    focus.textContent=lastFocus=next.focus;
    if(mode==='watch'&&host.dataset.playing==='true'&&!document.hidden)playCue(next);
   }
   focus.style.opacity=next.fade;focus.style.transform='translateY('+((1-next.fade)*9)+'px)';
  }if(chapterIndex===0){if(windWatch)wind.draw(next.beatId,next.fraction,reduced.matches?0:next.time);else wind.draw('explore',1,reduced.matches?0:next.time,state);}else if(solar){
    const rect=$('coastalHost').getBoundingClientRect(),limit=dock.getBoundingClientRect().top;
    const height=Math.max(1,Math.min(rect.height,limit-rect.top-4)),scale=Math.min(1.6,devicePixelRatio||1);
    const w=Math.max(1,Math.round(rect.width*scale)),h=Math.round(height*scale);
    if(sunCanvas.width!==w||sunCanvas.height!==h){sunCanvas.width=w;sunCanvas.height=h;sunCanvas.style.height=height+'px'}
    sunDraw?.(next.time,mode==='watch'?null:next.latitude,next.toggle);
   }else if(film){$('earthHost').hidden=$('rainHost').hidden=true;weather.draw(next);}else{const lifting=chapter().id==='rain'&&state.phase===0&&!state.toggle;$('earthHost').hidden=lifting;$('rainHost').hidden=!lifting;if(lifting){rain??=mountRainScene($('rainHost'));rain.draw({...state,reduced:reduced.matches});}else earth?.draw({...state,reduced:reduced.matches,guided:mode==='watch'});}const c=chapter();$('seasonControl').hidden=c.id!=='jets'||state.phase!==1;if(c.id==='jets'){$('seasonControl').textContent=state.month===7?'July · Summer':'January · Winter';const toggleLabel=state.phase===0?'Bay flow':'Surface';document.querySelector('.pressure-control span').textContent=toggleLabel;$('pressureLabels').setAttribute('aria-label',toggleLabel);}if(c.id==='rain'){const toggleLabel=state.phase===1?'Break':state.phase===0?'Globe':'Clouds';document.querySelector('.pressure-control span').textContent=toggleLabel;$('pressureLabels').setAttribute('aria-label',toggleLabel);}if(c.id!=='coast'&&c.id!=='coriolis')$('pressureLabels').checked=!!state.toggle;const value=chapterIndex===0?Math.round(state.heating*100):c.id==='coriolis'?state.latitude:c.id==='belts'?state.latitude:c.id==='seasons'?state.month:c.id==='india'?state.phase+1:c.id==='jets'||c.id==='rain'?state.phase:state.factor;if(Number($('heating').value)!==value)$('heating').value=value;const formatted=c.id==='variability'&&state.phase===1?(value<0?'Negative':value>0?'Positive':'Neutral'):formatControl(c,value);if($('heatValue').value!==formatted)$('heatValue').value=formatted;$('heating').setAttribute('aria-valuetext',formatted);if(c.id==='coriolis'){$('pressureLabels').checked=state.rotating;$('headingControl').textContent='Heading · '+['North ↑','East →','South ↓','West ←'][Math.round(state.heading/90)%4];$('headingControl').setAttribute('aria-label','Initial heading '+['North','East','South','West'][Math.round(state.heading/90)%4]+'. Change direction');}host.dataset.mode=mode;host.dataset.chapter=c.id;host.dataset.phase=String(state.phase??state.stage);}
 function stopExplore(){cancelAnimationFrame(frame);frame=0;last=0;}
 function animate(now){if(closed||mode!=='explore'||document.hidden||reduced.matches)return;if(last&&now-last<30){frame=requestAnimationFrame(animate);return;}if(last)clock+=Math.min(.12,(now-last)/1000);last=now;if(state)draw({...state,time:clock,...(chapter().id==='coriolis'?{progress:(clock%12)/12}:{})});frame=requestAnimationFrame(animate);}
 function startExplore(){stopExplore();if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(animate);}

 const dock=host.querySelector('.learning-dock');
 const scrub=document.createElement('div');
 scrub.className='watch-seek';
 scrub.innerHTML='<select aria-label="Jump to scene"></select><time></time><input type="range" aria-label="Seek through narration" min="0" step="0.05" value="0"><time></time>';
 dock.append(scrub);
 const [jump,elapsed,slider,total]=scrub.children;
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 let dragging=false,stops=[];
 function displayTime(t){
  slider.value=t;elapsed.textContent=stamp(t);
  slider.style.setProperty('--played',100*t/timeline.duration+'%');
  jump.selectedIndex=Math.max(0,stops.findLastIndex(b=>b.start<=t+.001));
  slider.setAttribute('aria-valuetext',stamp(t)+' / '+total.textContent);
 }
 function initSeek(){
  dragging=false;
  const names=['Why wind blows','Land heats up','Ocean heating','Sea breeze','Sinking air','Return flow','Monsoon'];
  stops=timeline.beats.map((b,i)=>({start:b.startSeconds,title:chapterIndex?(b.title||b.id):names[i]}));
  if(!chapterIndex)stops.splice(2,0,{start:28.30,title:'Pressure aloft'});
  jump.replaceChildren(...stops.map(b=>new Option(b.title,String(b.start))));
  slider.max=timeline.duration;total.textContent=stamp(timeline.duration);
  displayTime(0);
 }
 function seekTo(t){
  if(!controller||mode!=='watch')return;
  const resume=controller.state.playing;
  clearTimeout(advanceTimer);advanceTimer=0;dragging=false;displayTime(t);
  run(()=>controller.seek(t,{resume}));
 }
 jump.onchange=()=>seekTo(Number(jump.value));
 slider.oninput=()=>{dragging=true;displayTime(Number(slider.value))};
 slider.onchange=()=>seekTo(Number(slider.value));
 slider.onpointercancel=()=>{dragging=false;displayTime(controller.state.time)};
 function setMode(next){if(next===mode)return;controller?.pause();clearTimeout(advanceTimer);stopExplore();mode=next;host.dataset.mode=mode;$('watchMode').setAttribute('aria-pressed',String(mode==='watch'));$('exploreMode').setAttribute('aria-pressed',String(mode==='explore'));status('');if(mode==='explore'){
   if(state){state={...state,focus:null};if(!chapterIndex){state={...circulationState({heating:state.heating||.65,showPressureLabels:labels}),stage:5,time:state.time};draw(state);}}
   clock=state?.time||0;if(chapterIndex&&typeof state?.toggle==='boolean')labels=state.toggle;if(chapter().id==='coriolis'&&state){labels=state.rotating;heading=state.heading;}if(state?.month)month=state.month;if(state&&chapterIndex)draw(state);startExplore();}}
 function run(task){Promise.resolve().then(task).catch(error=>{if(!closed&&error.name!=='AbortError'){host.dataset.loading='false';$('geoReplay').disabled=false;status(chapterIndex?'Could not load this chapter. Try Replay or choose another stage.':'Tap Watch to play the narration.');}});}
 async function loadChapter(index,{play=false,updateUrl=true}={}){
  sound?.pause();lastFocus='';focus.textContent='';const token=++loadToken;host.dataset.loading='true';$('watchMode').disabled=true;$('geoReplay').disabled=true;clearTimeout(advanceTimer);stopExplore();const previous=controller;controller=null;if(previous)await previous.destroy();if(closed||token!==loadToken)return;
  chapterIndex=Math.round(clamp(index,0,chapters.length-1));const c=chapter();labels=c.checked;heading=0;month=7;clock=0;state=null;host.dataset.chapter=c.id;document.querySelectorAll('button[data-chapter]').forEach(b=>b.setAttribute('aria-current',Number(b.dataset.chapter)===chapterIndex?'step':'false'));
  $('coastalHost').hidden=chapterIndex>1;$('earthHost').hidden=chapterIndex<2;$('rainHost').hidden=true;$('headingControl').hidden=c.id!=='coriolis';$('seasonControl').hidden=c.id!=='jets';$('sceneNext').hidden=true;
  $('stageMenu').querySelector('.stage-long').textContent=`Stage ${chapterIndex+1} · ${c.title}`;$('stageMenu').querySelector('.stage-short').textContent=`${chapterIndex+1} · ${c.short}`;
  const input=$('heating');input.min=c.min;input.max=c.max;input.step=c.step||1;input.value=c.value;input.setAttribute('aria-label',c.control);document.querySelector('.heat-control label').textContent=c.control;document.querySelector('.pressure-control span').textContent=c.toggle;$('pressureLabels').checked=labels;$('pressureLabels').setAttribute('aria-label',chapterIndex===0?'Show pressure':c.toggle);
  if(updateUrl){const url=new URL(location.href);url.searchParams.set('stage',chapterIndex+1);url.searchParams.delete('autoplay');history.replaceState(null,'',url);}
  mode=play?'watch':'explore';host.dataset.mode=mode;$('watchMode').setAttribute('aria-pressed',String(play));$('exploreMode').setAttribute('aria-pressed',String(!play));
  if(weather)weather.canvas.hidden=true;
  if(chapterIndex===1&&!sunDraw){const {solarScene}=await import('./heating/solar.js?v=2026121627');sunDraw=await solarScene(sunCanvas);if(closed||token!==loadToken)return;}
  if(chapterIndex>1&&!weather){weather=mountWeather($('monsoonStage'));weather.canvas.hidden=true;}
  if(chapterIndex>1){await weather.ready;if(closed||token!==loadToken)return;}
  if(chapterIndex>1&&!earth){status('Loading Earth…');const {mountEarthScene}=await import('./earth.mjs?v=2026121504');if(closed||token!==loadToken)return;earth=mountEarthScene($('earthHost'),{onGesture:()=>setMode('explore')});}
  if(!chapterIndex)await wind.ready;
  const rows=await chapterRecordings(c);if(closed||token!==loadToken)return;
  timeline=lessonTimeline(rows.map(r=>({...r,url:new URL((chapterIndex?'./'+c.id+'/audio/':'./audio/')+r.file,import.meta.url).href})));
  initSeek();
  const renderer={draw(time){if(mode!=='watch'||closed||token!==loadToken)return;const next=chapterIndex===0?watchState(timeline,time,labels):chapterWatchState(c,timeline,time,labels);if(chapterIndex===0){const beat=timeline.beats[next.stage];next.fraction=clamp((time-beat.startSeconds)/beat.durationSeconds);draw(next);}else if(chapterIndex===1)draw(chapterState(c,{value:Number($('heating').value),toggle:labels,time}));else draw(direct(next,chapterIndex-1,timeline,time));},isReady:()=>true,destroy(){}};
  const audio=createPresentationAudio(timeline,clip=>clip.url);
  controller=createPresentationController({renderer,audio,duration:timeline.duration,onState(playback){
   if(closed||token!==loadToken)return;const playing=mode==='watch'&&playback.playing;if(!playing)sound?.pause();host.dataset.playing=String(playing);host.dataset.playhead=String(playback.time);host.dataset.duration=String(timeline.duration);
   $('watchIcon').setAttribute('d',playing?'M6 5h4v14H6zM14 5h4v14h-4z':'m8 5 11 7-11 7z');$('watchMode').setAttribute('aria-label',playing?'Pause narration':'Watch with narration');
   if(!dragging)displayTime(playback.time);
   const progress=document.querySelector('.dock-progress'),fraction=playback.time/timeline.duration;progress.setAttribute('aria-valuenow',Math.round(fraction*100));progress.firstElementChild.style.transform='scaleX('+fraction+')';
   if(playback.error&&mode==='watch')status('Tap Watch to retry the narration.');
   const ended=playback.time>=timeline.duration-.05;$('sceneNext').hidden=!ended;$('sceneNext').textContent=chapterIndex<chapters.length-1?'Next · '+chapters[chapterIndex+1].short+' →':'Explore the complete system ↻';
   if(ended&&mode==='watch'&&chapterIndex<chapters.length-1&&!advanceTimer)advanceTimer=setTimeout(()=>{advanceTimer=0;if(mode==='watch'&&!$('lessonDialog').open)run(()=>loadChapter(chapterIndex+1,{play:true}));},650);
  }});
  status('');host.dataset.loading='false';$('watchMode').disabled=false;$('geoReplay').disabled=false;draw(chapterIndex===0?{...circulationState({heating:.65,showPressureLabels:labels}),stage:5,time:0}:chapterState(c,{toggle:labels}));
  if(play&&!document.hidden)await controller.play();else if(!play)startExplore();
 }
 $('watchMode').onclick=()=>{if(!controller)return;if(mode!=='watch'){setMode('watch');run(()=>controller.seek(controller.state.time,{resume:true}));}else run(()=>controller.state.playing?controller.pause():controller.play());};
 $('exploreMode').onclick=()=>setMode('explore');
 $('heating').oninput=()=>{if(!state)return;if(mode!=='explore')setMode('explore');const value=Number($('heating').value);if(chapter().id==='rain')labels=rainToggles[value];draw(chapterIndex===0?{...circulationState({heating:clamp(value/100),showPressureLabels:labels}),stage:5,time:clock}: {...chapterState(chapter(),{value,toggle:labels,heading,time:clock}),...(chapter().id==='jets'?{month}:{})});};
 $('pressureLabels').onchange=()=>{const requested=$('pressureLabels').checked;if(!state)return;setMode('explore');labels=requested;if(chapter().id==='rain')rainToggles[state.phase]=labels;if(chapterIndex===0)draw({...state,showPressureLabels:labels});else if(chapter().id==='coriolis')draw(chapterState(chapter(),{value:state.latitude,toggle:labels,heading,time:clock}));else draw({...state,toggle:labels,...(chapter().id==='variability'?{phase:labels?1:0,cue:chapter().cues[labels?1:0]}:{})});};
 $('headingControl').onclick=()=>{setMode('explore');heading=(heading+90)%360;$('headingControl').textContent='Heading · '+['North ↑','East →','South ↓','West ←'][heading/90];clock=0;draw(chapterState(chapter(),{value:Number($('heating').value),toggle:labels,heading,time:0}));};
 $('seasonControl').onclick=()=>{setMode('explore');month=month===7?1:7;$('seasonControl').textContent=month===7?'July · Summer':'January · Winter';draw({...state,month});};
 $('geoReplay').onclick=()=>{if(!controller){run(()=>loadChapter(chapterIndex,{play:true}));return;}setMode('watch');run(()=>controller.seek(0,{resume:true}));};
 $('stageMenu').onclick=()=>{$('lessonDialog').showModal();controller?.pause();clearTimeout(advanceTimer);advanceTimer=0;stopExplore();};
 $('geoFullscreen').hidden=!document.documentElement.requestFullscreen;$('geoFullscreen').onclick=()=>{$('lessonDialog').close();const task=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();Promise.resolve(task).catch(()=>status('Full screen is unavailable in this browser.'));};
 $('closeDialog').onclick=()=>{$('lessonDialog').close();};$('lessonDialog').addEventListener('close',()=>{if(mode==='explore')startExplore();});
 document.querySelectorAll('button[data-chapter]').forEach(button=>button.onclick=()=>{$('lessonDialog').close();run(()=>loadChapter(Number(button.dataset.chapter),{play:true}));});
 $('sceneNext').onclick=()=>{if(chapterIndex<chapters.length-1)run(()=>loadChapter(chapterIndex+1,{play:mode==='watch'}));else{setMode('explore');$('sceneNext').hidden=true;}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){controller?.pause();clearTimeout(advanceTimer);advanceTimer=0;stopExplore();}else if(mode==='explore'&&!$('lessonDialog').open)startExplore();});
 reduced.addEventListener('change',()=>{if(state)draw(state);if(mode==='explore')startExplore();});
 window.addEventListener('pagehide',event=>{controller?.pause();clearTimeout(advanceTimer);stopExplore();if(!event.persisted){closed=true;void controller?.destroy();wind.destroy();rain?.destroy();earth?.destroy();}});
 window.addEventListener('pageshow',event=>{if(event.persisted&&mode==='explore')startExplore();});
 document.addEventListener('keydown',event=>{if(event.code==='Space'&&!/INPUT|BUTTON|A|SUMMARY|TEXTAREA|SELECT/.test(event.target.tagName)){event.preventDefault();$('watchMode').click();}});
 new ResizeObserver(()=>{if(!closed&&state&&chapterIndex===1&&sunDraw)draw(state)}).observe($('coastalHost'));
 const params=new URL(location.href).searchParams;run(()=>loadChapter((Number(params.get('stage'))||1)-1,{play:params.get('autoplay')==='1',updateUrl:false}));
 return{get controller(){return controller;},scene:wind,get state(){return state;},destroy(){closed=true;clearTimeout(toastTimer);clearTimeout(advanceTimer);stopExplore();wind.destroy();rain?.destroy();earth?.destroy();return controller?.destroy();}};
}
openMonsoon();

