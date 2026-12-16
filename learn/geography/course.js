import {clamp,beatAt} from './model.js?v=2026121626';
import {coriolisWatchState,coriolisState} from './coriolis/model.js';
export const chapters=[
 {id:'coast',title:'Why does wind blow?',short:'Wind & sea breeze',control:'Ground Heating',min:0,max:100,value:65,toggle:'Pressure',checked:false,cues:[]},
 {id:'heating',title:'Unequal heating of Earth',short:'Unequal heating',control:'Latitude',min:0,max:70,step:1,value:60,toggle:'Atmosphere',checked:true,cues:[]},
 {id:'coriolis',title:'Earth’s rotation',short:'Earth’s rotation',control:'Latitude',min:-60,max:60,value:30,toggle:'Rotation',checked:true,cues:['Rotation off · straight motion','Northern Hemisphere · travel-right','Southbound · still travel-right','Southern Hemisphere · travel-left','Equator · horizontal effect is zero','Try a different heading']},
 {id:'belts',title:'Pressure belts & cells',short:'Pressure belts',control:'Latitude',min:-90,max:90,step:30,value:30,toggle:'Pressure',checked:false,cues:['Equatorial low · rising air','Hadley cell · sinking near 30°','Hadley · Ferrel · Polar','Surface winds · named by origin']},
 {id:'seasons',title:'Seasons & ITCZ',short:'Seasons & ITCZ',control:'Month',min:1,max:12,value:7,toggle:'ITCZ',checked:true,cues:['Tilt shifts seasonal heating','Trade winds converge','South Asia · summer shift']},
 {id:'india',title:'India’s summer monsoon',short:'India’s monsoon',control:'Flow',min:1,max:3,value:3,toggle:'Pressure',checked:false,cues:['Seasonal pressure contrast','Crossing the equator','Arabian Sea + Bay of Bengal']},
 {id:'jets',title:'Jet streams & upper air',short:'Jet streams',control:'Layer',min:0,max:2,value:0,toggle:'Surface',checked:false,cues:['Somali jet · lower atmosphere','Subtropical westerly jet · upper air','Tropical easterly jet · upper air']},
 {id:'rain',title:'Rain, mountains & retreat',short:'Rain & retreat',control:'Process',min:0,max:2,value:0,toggle:'Break',checked:false,cues:['Moist air + lifting → rain','Trough shifts · rain redistributes','Retreat + northeast monsoon']},
 {id:'variability',title:'Why every monsoon differs',short:'Monsoon variability',control:'Ocean phase',min:-1,max:1,value:1,toggle:'IOD',checked:false,cues:['ENSO · Pacific influence','IOD · Indian Ocean contrast','A connected climate system']}
];
export function chapterState(chapter,{value=chapter.value,toggle=chapter.checked,time=0,heading=0,phase=null}={}){
 const id=chapter.id;const state={chapter:id,phase:phase??(id==='belts'?3:id==='seasons'?2:id==='india'?value-1:id==='jets'||id==='rain'?value:id==='variability'?(toggle?1:0):0),latitude:value,month:id==='seasons'?value:7,factor:value,toggle,time,heading};
 if(id==='coriolis'){if(phase===null)state.phase=!toggle?0:value===0?4:value<0?3:heading===180?2:1;Object.assign(state,coriolisState({latitude:value,heading,rotating:toggle,progress:(time%12)/12,time}),{chapter:id,toggle});}
 state.cue=chapter.cues[state.phase]||'';return state;
}
export function chapterWatchState(chapter,timeline,time,toggle=false){
 const beat=beatAt(timeline,time),phase=timeline.beats.indexOf(beat),elapsed=time-beat.startSeconds;
 if(chapter.id==='coriolis'){const s=coriolisWatchState(timeline,time,true);return{...s,chapter:chapter.id,phase,toggle:true,cue:chapter.cues[phase]};}
 const value=chapter.id==='belts'?30:chapter.id==='seasons'?(phase===0?1+Math.floor(clamp(elapsed/12)*11):phase===1?3:7):chapter.id==='india'?phase+1:chapter.id==='jets'||chapter.id==='rain'?phase:1;
 return{...chapterState(chapter,{value,toggle:chapter.id==='variability'?phase===1:toggle,time,phase}),cue:chapter.cues[phase]};
}
export function formatControl(chapter,value){
 if(chapter.id==='coast')return value+'%';
 if(['heating','coriolis','belts'].includes(chapter.id))return Math.abs(value)+'°'+(value>0?'N':value<0?'S':'');
 if(chapter.id==='seasons')return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][value-1];
 if(chapter.id==='india')return ['Pressure','Crossing','Branches'][value-1];
 if(chapter.id==='jets')return ['Somali','Westerly','Easterly'][value];
 if(chapter.id==='rain')return ['Lift','Trough','Retreat'][value];
 return value<0?'Cool phase':value>0?'Warm phase':'Neutral';
}
export async function chapterRecordings(chapter){return chapter.id==='coast'?(await import('./recordings.js?v=2026121626')).recordings:(await import(`./${chapter.id}/recordings.js?v=2026121626`)).recordings;}
