import {createGSAPFrameAdapter} from './vendor/hyperframes-gsap.mjs';

let sharedAudio=null,ownerSequence=0;
const clock=seconds=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;

// A bounded recorded walkthrough. Its visual clock is the actual MP3 clock;
// input changes rebuild only the illustration, preserving recording and focus.
export function mountGuidedExplanation(root,{topic,steps,renderFigure,renderControls=()=>'',onInput=()=>{},onStep=()=>{},autoplay=true}) {
  if(!steps.length)throw Error('A guided explanation needs recorded steps');
  const audio=sharedAudio??=new Audio(),owner=++ownerSequence;
  root.classList.add('guided-explanation');root.dataset.guideTopic=topic;
  root.innerHTML=`<div class="guide-player"><div class="guide-heading"><p>समझें · सुनें · Explore करें</p><h3 data-guide-title></h3></div><button class="guide-play" type="button" data-guide-play aria-label="Pause explanation">Ⅱ</button><button class="guide-replay" type="button" data-guide-replay aria-label="Replay walkthrough">↻</button><div class="guide-progress" role="progressbar" aria-label="Narration progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><span class="guide-clock" data-guide-clock>0:00</span></div>
    <nav class="guide-steps" aria-label="Explanation steps">${steps.map((step,i)=>`<button type="button" data-guide-step="${i}" aria-label="Step ${i+1}: ${step.title}"><span>${i+1}</span>${step.shortTitle||step.title}</button>`).join('')}</nav>
    <div class="guide-figure" data-guide-figure></div><div class="guide-controls" data-guide-controls></div><p class="guide-status" data-guide-status role="status"></p>
    <details class="guide-transcript"><summary>Narration text</summary><p data-guide-transcript></p></details>`;
  const q=s=>root.querySelector(s),figure=q('[data-guide-figure]'),controls=q('[data-guide-controls]');
  let index=0,intent=false,mode='idle',generation=0,attempt=0,events=null,raf=null,timeout=null,timeline=null,adapter=null,alive=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const active=()=>alive&&owner===ownerSequence;
  const duration=()=>Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:steps[index].durationSeconds;
  function paint(seconds=audio.currentTime||0){
    const length=duration(),at=Math.max(0,Math.min(seconds,length));
    adapter?.seekFrame((reduced?length:at)*60);
    root.dataset.guideTime=String(at);
    const fraction=length?at/length:0;q('.guide-progress i').style.transform=`scaleX(${fraction})`;
    q('.guide-progress').setAttribute('aria-valuenow',String(Math.round(fraction*100)));
    q('[data-guide-clock]').textContent=`${clock(at)} / ${clock(length)}`;
  }
  function tick(){if(raf!==null)cancelAnimationFrame(raf);raf=null;if(!active())return;paint();if(intent&&!audio.paused&&!audio.ended)raf=requestAnimationFrame(tick);}
  function buildMotion(){
    timeline?.kill();timeline=null;adapter=null;
    const gsap=globalThis.gsap,d=duration();
    if(gsap){
      timeline=gsap.timeline({paused:true});timeline.to({},{duration:d},0);
      const enter=[...figure.querySelectorAll('[data-guide-enter]')];
      if(enter.length)timeline.fromTo(enter,{opacity:0,y:14},{opacity:1,y:0,duration:.65,stagger:.13,ease:'power3.out'},0);
      for(const el of figure.querySelectorAll('[data-guide-beat]')){const beat=Number(el.dataset.guideBeat);timeline.fromTo(el,{opacity:.6,scale:.96},{opacity:1,scale:1,duration:.8,ease:'power2.out'},Math.min(d-.8,beat*d*.27));}
      for(const el of figure.querySelectorAll('[data-guide-flow]'))timeline.fromTo(el,{opacity:0,x:Number(el.dataset.fromX||-30),y:Number(el.dataset.fromY||0)},{opacity:1,x:0,y:0,duration:1.2,ease:'power2.out'},Math.min(d-1.2,d*.2));
      adapter=createGSAPFrameAdapter({timeline,fps:60,id:'guided-'+topic});adapter.init();root.dataset.motionEngine='hyperframes-gsap';
    }
    paint();
  }
  function updatePlayer(){
    root.dataset.guideState=mode;
    const button=q('[data-guide-play]');button.textContent=intent?'Ⅱ':mode==='complete'?'↻':'▶';
    button.setAttribute('aria-label',intent?'Pause explanation':mode==='complete'?'Replay walkthrough':'Play explanation');button.setAttribute('aria-pressed',String(intent));
  }
  function clearRecording(){generation++;attempt++;events?.abort();events=null;clearTimeout(timeout);timeout=null;if(raf!==null)cancelAnimationFrame(raf);raf=null;audio.pause();}
  function unavailable(message){intent=false;mode='unavailable';clearTimeout(timeout);audio.pause();q('[data-guide-status]').textContent=message;q('.guide-transcript').open=true;paint();updatePlayer();}
  function play(){
    if(!active())return;
    if(mode==='complete'){select(0,true);return;}
    if(mode==='unavailable'){select(index,true);return;}
    intent=true;mode='loading';updatePlayer();
    const token=generation,request=++attempt;
    const failed=error=>{if(!active()||token!==generation||request!==attempt)return;
      if(error?.name==='NotAllowedError'){intent=false;mode='paused';clearTimeout(timeout);q('[data-guide-status]').textContent='Play पर tap करके explanation सुनें।';updatePlayer();}
      else if(error?.name!=='AbortError')unavailable('Recording unavailable · illustration और narration text explore करें।');
    };
    clearTimeout(timeout);timeout=setTimeout(()=>{if(active()&&token===generation&&intent)unavailable('Recording could not load · tap Play to retry.');},15000);
    try{Promise.resolve(audio.play()).then(()=>{if(!active()||token!==generation||request!==attempt)return;if(!intent)audio.pause();else{mode='playing';clearTimeout(timeout);updatePlayer();tick();}}).catch(failed);}catch(error){failed(error);}
  }
  function pause(){if(!active())return;intent=false;attempt++;clearTimeout(timeout);audio.pause();mode='paused';tick();updatePlayer();}
  function refresh(){if(!active())return;figure.innerHTML=renderFigure(index);figure.hidden=!figure.innerHTML;buildMotion();}
  function select(next,shouldPlay=true){
    if(!active()||next<0||next>=steps.length)return;
    clearRecording();index=next;intent=false;mode='paused';
    root.dataset.guideStep=String(index);q('[data-guide-title]').textContent=steps[index].title;q('[data-guide-transcript]').textContent=steps[index].text;
    q('[data-guide-status]').textContent='Hindi + English · Recorded explanation';q('.guide-transcript').open=false;
    for(const el of root.querySelectorAll('[data-guide-step]'))el.setAttribute('aria-current',Number(el.dataset.guideStep)===index?'step':'false');
    audio.preload='auto';audio.src=steps[index].url;audio.playbackRate=1;audio.currentTime=0;
    controls.innerHTML=renderControls(index);onStep(index);
    const token=generation;events=new AbortController();const options={signal:events.signal};
    const current=()=>active()&&token===generation;
    for(const event of ['timeupdate','seeked','pause'])audio.addEventListener(event,()=>{if(current())tick();},options);
    for(const event of ['loadedmetadata','durationchange'])audio.addEventListener(event,()=>{if(current())buildMotion();},options);
    audio.addEventListener('playing',()=>{if(!current())return;if(!intent){audio.pause();return;}clearTimeout(timeout);mode='playing';updatePlayer();tick();},options);
    audio.addEventListener('ended',()=>{if(!current()||!intent)return;if(index<steps.length-1)select(index+1,true);else{intent=false;mode='complete';paint(duration());updatePlayer();}},options);
    audio.addEventListener('error',()=>{if(current())unavailable('Recording unavailable · illustration और narration text explore करें।');},options);
    refresh();updatePlayer();if(shouldPlay)play();
  }
  const api={pause,play,refresh,select,seek(seconds){const at=Math.max(0,Math.min(seconds,duration()));if(Number.isFinite(audio.duration))audio.currentTime=at;paint(at);},get audio(){return audio;},get index(){return index;},destroy(){if(!alive)return;clearRecording();timeline?.kill();alive=false;document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',pause);}};
  root.addEventListener('click',event=>{const step=event.target.closest('button[data-guide-step]');if(step){select(Number(step.dataset.guideStep),true);return;}if(event.target.closest('[data-guide-play]')){intent?pause():play();return;}if(event.target.closest('[data-guide-replay]'))select(0,true);});
  for(const event of ['input','change','click'])controls.addEventListener(event,e=>{if(active())onInput(e,api,index);});
  function hidden(){if(document.hidden)pause();}
  document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',pause);
  root.__guidedExplanation=api;
  select(0,autoplay);return api;
}
