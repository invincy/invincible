const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const x=clamp(n);return 1-(1-x)**3;};

// Existing final-speed v7 recordings. These are pause-guided editorial cues,
// not word alignment: sentence pauses were measured with FFmpeg silencedetect.
// Internal Income/rate anchors are provisional; preserve the original speech.
export const focusCues=Object.freeze({
 hi:{commitment:[0,2.398542,3.78575,5.026375],benefit:[0,3.25,4.306208]},
 gu:{commitment:[0,2.76475,4.261792,5.621875],benefit:[0,4.127792,5.220792]}
});

// Absolute speech time keeps replay, pause and seeking on the same visual frame.
export function focusFrame(seconds,starts){
 const t=Math.max(0,Number.isFinite(seconds)?seconds:0);
 const index=Math.max(0,starts.findLastIndex(start=>t>=start));
 return {index,enter:ease((t-starts[index])/.48),states:starts.map((start,i)=>({
  state:i===index?'current':i<index?'past':'future',
  enter:ease((t-start)/.48)
 }))};
}

export function directFocus(scene,index,seconds,language){
 const set=(node,state,enter=1)=>{
  if(!node)return;
  node.dataset.focus=state;
  node.style.setProperty('--focus-enter',String(enter));
 };
 scene.style.setProperty('--orbit-turn',seconds*34+'deg');
 scene.style.setProperty('--orbit-counterturn',seconds*-23+'deg');
 scene.style.setProperty('--cash-flight',String((seconds%1.6)/1.6));
 if(index===1){
  const v=focusFrame(seconds,focusCues[language].commitment);
  scene.dataset.focusStage=['premium','wait','income','cover'][v.index];
  scene.querySelectorAll('.choice-timeline>div').forEach((node,i)=>{
   set(node,v.states[i].state,v.states[i].enter);
   node.dataset.active=String(i===v.index);
  });
  set(scene.querySelector('.commitment-orbit'),v.states[0].state,v.states[0].enter);
  set(scene.querySelector('.choice-start'),v.states[2].state,v.states[2].enter);
  set(scene.querySelector('.cover-chip'),v.states[3].state,v.states[3].enter);
 }
 if(index===2){
  const v=focusFrame(seconds,focusCues[language].benefit);
  scene.dataset.focusStage=['bsa','rate','income'][v.index];
  ['.equation-bsa','.equation-rate','.scene-amount'].forEach((selector,i)=>set(scene.querySelector(selector),v.states[i].state,v.states[i].enter));
  scene.querySelectorAll('.benefit-payouts>span').forEach((node,i)=>{
   const enter=focusFrame(seconds,[focusCues[language].benefit[2]+i*.24]).enter;
   set(node,seconds>=focusCues[language].benefit[2]+i*.24?'current':'future',enter);
  });
 }
 if(index===4&&scene.querySelector('.regular-stream')){
  scene.querySelectorAll('.regular-stream>div').forEach((node,i)=>{
   const start=.25+i*.55;
   set(node,seconds>=start?'current':'future',focusFrame(seconds,[start]).enter);
  });
 }
}
