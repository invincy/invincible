import {preparePresentationVideo} from '../shared/presentation-video.mjs';
export {exportPresentationVideo as exportPlanVideo} from '../shared/presentation-video.mjs';
export async function preparePlanVideo(profile,options={}){
 const model=globalThis.BimaPlatinumBenefits,result=model.calculate(profile),base=new URL('./',import.meta.url),url=new URL('index.html',base);
 const anniversary=profile.scenario==='anniversary'||new URLSearchParams(globalThis.location?.search||'').get('scenario')==='anniversary';
 if(anniversary)url.searchParams.set('scenario','anniversary');
 for(const key of ['age','ppt','term','bsa','mode','channel','existing'])url.searchParams.set(key,String(result[key]));url.searchParams.set('view','shared');url.searchParams.set('render','video');
 const opening=[['business','Business','newpage1'],['market','Market volatility','newpage2'],['stability','Stability','newpage3'],['reveal','Bima Platinum','page4']].map(([id,name,file],i)=>({id:'bima-story-'+id,name,url:new URL('assets/audio/'+file+'.mp3',base).href,page:i+1}));
 const benefits=['Premium Paying Period','Guaranteed Additions','Regular Income','70% Booster','Maturity'].map((name,i)=>({id:'bima-'+['premium','additions','income','booster','maturity'][i],name,url:new URL('assets/audio/page6-step'+(i+1)+'.mp3',base).href,page:5,step:i}));
 const prepared=await preparePresentationVideo({title:'Bima Platinum presentation',result,url:url.href,recordings:[...(anniversary?opening.slice(3):opening),...benefits]},options);
 if(!anniversary)return prepared;
 const {prependAnniversary}=await import('./anniversary-video.mjs?v=1');
 return prependAnniversary(prepared,options);
}
