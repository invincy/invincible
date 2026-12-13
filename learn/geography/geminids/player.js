import {scenes,guide,beatIndex} from './model.js?v=2026121303';
import {makeGeminidRenderer} from './renderer.js?v=2026121304';
import {recordings} from './recordings.js?v=2026121303';
import {lessonTimeline} from '../model.js';
import {createPresentationController} from '../../../creator/presentation/controller.js?v=2026121203';
import {createPresentationAudio} from '../../../creator/presentation/audio.js?v=2026121203';
import {formatTime} from '../../../creator/presentation/model.js?v=2026121201';

const playPath='M8 4v16l13-8z',pausePath='M6 5h4v14H6zM14 5h4v14h-4z';
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const loadGSAP=()=>new Promise((resolve,reject)=>{if(globalThis.gsap)return resolve(globalThis.gsap);const script=document.createElement('script');script.src=new URL('../../../lic/shared/vendor/gsap.min.js',import.meta.url).href;script.onload=()=>resolve(globalThis.gsap);script.onerror=()=>reject(Error('Motion library unavailable'));document.head.append(script);});
export const timeline=lessonTimeline(recordings.map(r=>({...r,url:new URL('./audio/'+r.file,import.meta.url).href})));
export async function exportGeminids({signal,onProgress=()=>{},first=0,count=scenes.length,gsap=globalThis.gsap}={}){
 const {loadAudioTracks}=await import('../../../creator/video-studio/audio.js?v=2026112201');
 const {encodeStudioVideo}=await import('../../../creator/video-studio/export.js?v=2026120605');
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
 const renderer=await makeGeminidRenderer(canvas,{gsap});
 const start=timeline.beats[first].startSeconds,last=timeline.beats[first+count-1];
 const duration=last.startSeconds+last.durationSeconds-start,clips=timeline.audioClips.filter(clip=>clip.startSeconds>=start&&clip.startSeconds<start+duration-1e-6);
 const audioTracks=(await loadAudioTracks({scenes:[],audioClips:clips},()=>null)).map(clip=>({...clip,startSeconds:clip.startSeconds-start}));
 try{return await encodeStudioVideo({canvas,timeline:{duration},audioTracks,signal,onProgress,drawFrame:time=>renderer.draw(time+start,timeline)});}
 finally{renderer.destroy();canvas.width=canvas.height=1;}
}
export async function openGeminids(){
 document.title='Geminids Meteor Shower · Invincible Learn';document.body.className='geography geminids-page';
 const geographyURL=new URL('../../?subject=geography',import.meta.url).href;
 const host=document.querySelector('#lesson');host.className='geminids-player';host.dataset.ready='true';
 host.innerHTML='<header class="gem-bar"><a href="'+geographyURL+'" aria-label="Back to geography">'+icon('m14 6-6 6 6 6')+' Geography</a><strong>Geminids</strong><button id="gemMenu" aria-label="More options">'+icon('M5 12h.01M12 12h.01M19 12h.01')+'</button></header><section class="gem-stage"><canvas class="gem-picture" id="gemCanvas" width="1080" height="1920" role="img" aria-label="Animated meteor shower learning presentation"></canvas><div class="gem-status" id="gemStatus" role="status">Preparing the presentation…</div></section><nav class="gem-controls" aria-label="Presentation playback"><div class="gem-step-rail">'+scenes.map((s,i)=>'<button class="gem-step" aria-label="Scene '+(i+1)+': '+s.title+'" data-scene="'+i+'">'+(i+1)+'</button>').join('')+'</div><input class="gem-scrub" type="range" id="gemSeek" min="0" step=".01" value="0" aria-label="Presentation position"><div class="gem-control-row"><button class="gem-button gem-play" id="gemPlay" disabled>'+icon(playPath)+'<span>Play</span></button><span id="gemTime" class="gem-time">0:00 / '+formatTime(timeline.duration)+'</span><button class="gem-button" id="gemReplay" aria-label="Restart">'+icon('M4 10a8 8 0 1 1 1 8M4 4v6h6')+'</button><button class="gem-button" id="gemNext" aria-label="Next scene">'+icon('m10 6 6 6-6 6')+'</button></div></nav><dialog id="gemDialog" class="gem-dialog"><button class="gem-close" id="gemClose" aria-label="Close">×</button><h2>Geminids</h2><button class="gem-button" id="gemExport">Download portrait MP4</button><button class="gem-button" id="gemCancel" hidden>Cancel export</button><p class="gem-export-note" id="gemExportStatus" role="status">1080 × 1920 · voiced presentation</p><details><summary>Science & 2026 sources</summary><p>Orbits and astronomical sizes are schematic; the Sun is at an ellipse focus. Phaethon artwork is an illustration, not an observed surface. Near-Sun heating may crack rocks, but the large Geminid stream may instead have formed in a past catastrophic event; its exact origin is uncertain. Earth uses the course\'s NASA Blue Marble imagery. The radiant drawing is a perspective illustration. Predicted maximum and viewing time are not the same. Geminids can be visible before midnight (from about 10 PM), with the radiant highest near 2 AM. Conditions vary locally. Ahmedabad moonset on 13 December 2026 is approximately 9:35 PM IST; this is a city-specific estimate.</p><ul>'+guide.sources.map(url=>'<li><a target="_blank" rel="noopener" href="'+url+'">'+new URL(url).hostname+'</a></li>').join('')+'</ul></details><details><summary>Read the current narration</summary><p id="gemTranscript"></p></details></dialog>';
 const $=id=>document.getElementById(id);
 const status=s=>{$('gemStatus').textContent=s;};
 const gsap=await loadGSAP();await document.fonts.load('600 22px "Invincible Sans"');const renderer=await makeGeminidRenderer($('gemCanvas'),{gsap,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches});
 host.dataset.motionEngine=renderer.motionEngine;
 const audio=createPresentationAudio(timeline,clip=>clip.url);let index=0,exportAbort=null,scrubbing=false,resumeSeek=false;
 host.style.setProperty('--gem-scenes',scenes.length);
 const rail=[...host.querySelectorAll('.gem-step')];
 const update=state=>{const i=beatIndex(timeline,state.time);index=i;host.dataset.scene=scenes[i].id;host.dataset.playing=String(state.playing);host.dataset.playhead=String(state.time);rail.forEach((b,n)=>{b.setAttribute('aria-current',n===i?'step':'false');b.dataset.done=String(n<i);});$('gemPlay').querySelector('path').setAttribute('d',state.playing?pausePath:playPath);$('gemPlay').querySelector('span').textContent=state.playing?'Pause':state.time>=timeline.duration-.01?'Replay':'Play';$('gemPlay').setAttribute('aria-label',state.playing?'Pause narration':'Play narration');if(!scrubbing)$('gemSeek').value=state.time;$('gemTime').textContent=formatTime(state.time)+' / '+formatTime(timeline.duration);$('gemNext').disabled=i===scenes.length-1;$('gemTranscript').textContent=recordings[i].text;$('gemCanvas').setAttribute('aria-label',scenes[i].title+'. '+scenes[i].fact);status(state.error?'Tap Play to retry narration.':state.busy?'Loading narration…':'');};
 const controller=createPresentationController({renderer:{draw:time=>renderer.draw(time,timeline),isReady:renderer.isReady,destroy:renderer.destroy},audio,duration:timeline.duration,onState:update});
 const run=task=>Promise.resolve().then(task).catch(()=>status('Could not play narration. Tap Play to retry.'));
 $('gemSeek').max=timeline.duration;$('gemPlay').disabled=false;
 function jump(i,play=controller.state.playing){run(()=>controller.seek(timeline.beats[i].startSeconds,{resume:play}));}
 rail.forEach((button,i)=>button.onclick=()=>jump(i));$('gemPlay').onclick=()=>run(()=>controller.state.playing?controller.pause():controller.play());$('gemNext').onclick=()=>jump(Math.min(index+1,scenes.length-1));$('gemReplay').onclick=()=>jump(0,true);
 $('gemSeek').addEventListener('input',()=>{if(!scrubbing){scrubbing=true;resumeSeek=controller.state.playing;controller.pause();}renderer.draw(Number($('gemSeek').value),timeline);});
 $('gemSeek').addEventListener('change',()=>{const time=Number($('gemSeek').value);scrubbing=false;run(()=>controller.seek(time,{resume:resumeSeek}));});
 $('gemMenu').onclick=()=>{controller.pause();$('gemDialog').showModal();};$('gemClose').onclick=()=>$('gemDialog').close();
 $('gemExport').onclick=async()=>{if(exportAbort)return;controller.pause();exportAbort=new AbortController();$('gemExport').disabled=true;$('gemCancel').hidden=false;const target=$('gemExportStatus');target.textContent='Preparing original narration…';try{const blob=await exportGeminids({signal:exportAbort.signal,gsap,onProgress:({progress})=>{target.textContent='Rendering '+Math.round(progress*100)+'%';}});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Geminids-Learn-2026.mp4';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);target.textContent='Portrait MP4 ready.';}catch(e){target.textContent=e.name==='AbortError'?'Export cancelled.':e.message;}finally{exportAbort=null;$('gemExport').disabled=false;$('gemCancel').hidden=true;}};
 $('gemCancel').onclick=()=>exportAbort?.abort();document.addEventListener('visibilitychange',()=>{if(document.hidden)controller.pause();});window.addEventListener('pagehide',event=>{controller.pause();if(!event.persisted){exportAbort?.abort();void controller.destroy();}},{once:true});
 document.addEventListener('keydown',e=>{if(e.code==='Space'&&!/INPUT|BUTTON|A|TEXTAREA|SUMMARY/.test(e.target.tagName)&&!$('gemDialog').open){e.preventDefault();$('gemPlay').click();}});
 renderer.draw(0,timeline);update(controller.state);status('');
 const start=Number(new URL(location.href).searchParams.get('scene'));if(Number.isInteger(start)&&start>=1&&start<=scenes.length)jump(start-1,false);
 if(new URL(location.href).searchParams.get('autoplay')==='1')run(()=>controller.play());
 return {controller,renderer,timeline};
}
