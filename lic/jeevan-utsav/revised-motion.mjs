import {PREMIUM_TIMING} from './flexi-timing.mjs?v=2';
// Cues measured from final-speed MP3 word timestamps. Audio is the only clock.
const cueSets={
 hi:{3:{duration:7.25,times:[0,2.28,3.48]},4:{duration:9.341125,times:[0,2.64]},'experience-regular':{duration:7.778,times:[2.68,3.18,3.68,4.18]},'experience-flexi':{duration:10.9555,times:[.44,3.68,4.98,6.1,7.48,10.92]},6:{duration:9.1794375,times:[0,5.24,6.4]}},
 gu:{3:{duration:8.211875,times:[0,3.48,4.36]},4:{duration:7.37,times:[0,2.16]},'experience-regular':{duration:7.5226875,times:[2.36,2.86,3.36,3.86]},'experience-flexi':{duration:11.47175,times:[.3,3.54,5.08,6.2,7.54,11.44]},6:{duration:9.1815,times:[0,5.26,6.48]}}
};
export function directRevisedScene(scene,index,{language,mode,active,showGoal}){
 const stage=scene.closest('.stage'), key=index===5?'experience-'+mode:index, cue=index===3?PREMIUM_TIMING[language]:cueSets[language]?.[key];
 if(!cue)return null;
 const all=sel=>[...scene.querySelectorAll(sel)];
 const nodes=index===3?all('.journey-step'):index===4?all('.story-choice'):index===5&&mode==='regular'?all('.payout-years>div'):index===5?[...all('.goal-tabs button'),scene.querySelector('.reserve-side'),scene.querySelector('.milestone-side'),scene.querySelector('.remaining-line')]:[scene.querySelector('.family-hero'),scene.querySelector('.summary-story>div:first-child'),scene.querySelector('.summary-protection')];
 return fraction=>{
  if(!active()||!Number.isFinite(fraction))return;
  const t=cue.duration*Math.min(1,Math.max(0,fraction));
  stage.classList.add('voice-directed-v2');
  nodes.forEach((el,i)=>{if(!el)return;const start=cue.times[i]??0,end=cue.times[i+1]??cue.duration;
   el.classList.add('voice-cue-v2');
   el.style.setProperty('--cue-reveal',String(Math.max(.55,Math.min(1,.55+(t-start)*2.8))));
   el.classList.toggle('cue-active-v2',t>=start&&t<end);
  });
  if(index===5&&mode==='flexi'){const i=t>=cue.times[2]?2:t>=cue.times[1]?1:0;showGoal?.(i);const start=cue.times[i],end=i===2?cue.times[3]:cue.times[i+1];scene.style.setProperty('--draw-progress',String(Math.max(0,Math.min(1,(t-start)/Math.max(.1,end-start)))));}
  if(index===3){const ticks=all('.year-ticks i'),end=cue.times[1];ticks.forEach((el,i)=>el.style.setProperty('--cue-tick',String(i/ticks.length<=t/end?1:.16)));}
 };
}
