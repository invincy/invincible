import {preparePresentationVideo} from '../shared/presentation-video.mjs';
export {exportPresentationVideo as exportPlanVideo} from '../shared/presentation-video.mjs';
export async function preparePlanVideo(profile,options={}){
 const model=globalThis.BimaPlatinumBenefits,result=model.calculate(profile),base=new URL('./',import.meta.url),url=new URL('index.html',base);
 for(const key of ['age','ppt','term','bsa','mode','channel','existing'])url.searchParams.set(key,String(result[key]));url.searchParams.set('view','shared');url.searchParams.set('render','video');
 const opening=[['business','Business','newpage1'],['market','Market volatility','newpage2'],['stability','Stability','newpage3'],['reveal','Bima Platinum','page4']].map(([id,name,file],i)=>({id:'bima-story-'+id,name,url:new URL('assets/audio/'+file+'.mp3',base).href,page:i+1}));
 const benefits=['Premium Paying Period','Guaranteed Additions','Regular Income','70% Booster','Maturity'].map((name,i)=>({id:'bima-'+['premium','additions','income','booster','maturity'][i],name,url:new URL('assets/audio/page6-step'+(i+1)+'.mp3',base).href,page:5,step:i}));
 return preparePresentationVideo({title:'Bima Platinum presentation',result,url:url.href,recordings:[...opening,...benefits]},options);
}
