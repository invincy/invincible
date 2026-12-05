import {getPlan} from '../shared/plans.mjs?v=7';
import {preparePresentationVideo} from '../shared/presentation-video.mjs';
import {protectionAudio} from './audio/family-protection.mjs';
import {openingAudio} from './opening.mjs?v=8';
import {revisedAudio} from './revised-audio.mjs?v=8';
export {exportPresentationVideo as exportPlanVideo} from '../shared/presentation-video.mjs';
export async function preparePlanVideo(profile,options={}){
 const result=getPlan('771').model().calculate(profile),base=new URL('./',import.meta.url),url=new URL('index.html',base);
 for(const key of ['age','ppt','bsa','mode','lang'])url.searchParams.set(key,String(result[key]));
 url.searchParams.set('view','shared');url.searchParams.set('render','video');
 const lang=result.lang,files=revisedAudio[lang];
 const defs=[[0,'Opening',openingAudio[lang]],[2,'Your plan','audio/'+lang+'-config.mp3'],[3,'Premium journey',files[3]],[4,'Income options',files[4]],[5,'Income experience',files['experience-'+result.mode]],[7,'Family protection',protectionAudio[lang][result.mode].path],[6,'Lifetime income',files[6]]];
 return preparePresentationVideo({title:'Life Reserve · Jeevan Utsav 771',result,url:url.href,recordings:defs.map(([page,name,file])=>({id:'771-'+page,name,page,url:new URL(file,base).href}))},options);
}
