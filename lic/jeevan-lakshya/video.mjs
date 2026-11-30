import {getPlan} from '../shared/plans.mjs';
import {preparePresentationVideo} from '../shared/presentation-video.mjs';
export {exportPresentationVideo as exportPlanVideo} from '../shared/presentation-video.mjs';
export async function preparePlanVideo(profile,options={}){
 const result=getPlan('733').model().calculate(profile),base=new URL('./',import.meta.url),url=new URL('index.html',base);
 for(const key of ['age','term','sa','goal'])url.searchParams.set(key,String(result[key]));url.searchParams.set('view','shared');url.searchParams.set('render','video');
 const definitions=[['premium','Premium Paying Period','plan.premium','premium',0],['maturity','Survival Maturity','plan.maturity','maturity',0],['whatif','A Change in the Journey','family.whatif','whatif',0],['rider','Optional Term Rider','family.rider','protection',0],['premiums-stop','After an In-force Death','family.premiums-stop','protection',1],['family-income','Family Income After Death','family.annual-income','protection',2],['family-maturity','Family Maturity After Death','family.maturity','protection',3]];
 const recordings=definitions.map(([id,name,file,page,step])=>({id:'733-'+id,name,url:new URL('audio/'+file+'.mp3',base).href,page,step}));
 return preparePresentationVideo({title:'Jeevan Lakshya presentation',result,url:url.href,recordings},options);
}
