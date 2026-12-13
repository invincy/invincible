import {lessonTimeline,beatAt} from '../model.js';
export const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,Number(v)||0));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
export const interval=(p,a,b)=>smooth((p-a)/(b-a));
export const TAU=Math.PI*2;
// A deliberately hypothetical ellipse (AU). The Sun is at the focus.
// Eccentric anomaly is used for exploration, NOT uniform physical time.
export const ORBIT={a:2,e:.775};
const norm=(x,y)=>{const n=Math.hypot(x,y)||1;return{x:x/n,y:y/n}};
export function orbitState(phase){
 phase=clamp(phase);const E=mix(-Math.PI,Math.PI,phase),{a,e}=ORBIT;
 const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E);
 const distance=Math.hypot(x,y),radial=norm(x,y),velocity=norm(-Math.sin(E),Math.sqrt(1-e*e)*Math.cos(E));
 // Relative activity only: actual activity depends on volatile species,
 // surface composition, outgassing history and solar-wind conditions.
 const activity=clamp((3.1-distance)/(3.1-a*(1-e)));
 const dot=radial.x*velocity.x+radial.y*velocity.y;
 return {phase,E,x,y,distance,radial,velocity,activity,dot,leg:Math.abs(phase-.5)<.004?'Perihelion':phase<.5?'Approaching Sun':'Leaving Sun'};
}
export const scenes=[
 {id:'hook',title:'A tail in front?',fact:'A tail can point ahead of an outbound comet.'},
 {id:'nucleus',title:'The nucleus',fact:'Comets contain ices, dust and rock.'},
 {id:'approach',title:'Ice becomes gas',fact:'Sublimation releases gas and dust, producing a coma.'},
 {id:'ion',title:'Ion tail',fact:'Ionized gas interacts with the solar wind; the ion tail points away from the Sun.'},
 {id:'dust',title:'Dust tail',fact:'Solar radiation pressure pushes dust away; its orbital motion makes the tail curve.'},
 {id:'return',title:'Leaving the Sun',fact:'Both tails generally point away from the Sun even as motion changes.'}
];
export const sources=[
 ['Comets – NASA Science','https://science.nasa.gov/solar-system/comets/'],
 ['Comet nucleus, coma, sublimation and radiation pressure – NASA glossary','https://science.nasa.gov/universe/glossary-3/a-g/'],
 ['Comet NEOWISE: ion and dust tails – NASA APOD','https://science.nasa.gov/image-article/apod-2020-july-22-structured-tails-comet-neowise/'],
 ['Solar wind – NASA Science','https://science.nasa.gov/resource/the-solar-wind-across-our-solar-system/']
];
export const orders={learn:scenes.map(s=>s.id),short:scenes.map(s=>s.id),documentary:['bridge','nucleus','approach','ion','dust','return','link']};
export function makeTimeline(rows,variant='learn'){
 const selection=orders[variant].map(id=>{const r=rows.find(row=>row.id===id);if(!r)throw Error('Missing narration '+id);
  return {...r,sourceDurationSeconds:r.durationSeconds,durationSeconds:r.durationSeconds-(r.trimStart||0)-(r.trimEnd||0),url:new URL('./audio/'+r.file,import.meta.url).href}
 });
 const t=lessonTimeline(selection);return {...t,audioClips:t.audioClips.map((clip,i)=>({...clip,sourceDurationSeconds:selection[i].sourceDurationSeconds,trimStart:selection[i].trimStart||0}))};
}
export function getBeat(timeline,time){const beat=beatAt(timeline,clamp(time,0,timeline.duration));return {beat,p:clamp((time-beat.startSeconds)/beat.durationSeconds)};}
