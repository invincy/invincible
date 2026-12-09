import {preparePresentationVideo} from '../shared/presentation-video.mjs';
import './booster.js?v=5';
export {exportPresentationVideo as exportPlanVideo} from '../shared/presentation-video.mjs';
export async function preparePlanVideo(profile,options={}){
 const model=globalThis.BimaPlatinumBenefits,result=model.calculate(profile),base=new URL('./',import.meta.url),url=new URL('index.html',base);
 const anniversary=profile.scenario==='anniversary'||new URLSearchParams(globalThis.location?.search||'').get('scenario')==='anniversary';
 if(anniversary)url.searchParams.set('scenario','anniversary');
 for(const key of ['age','ppt','term','bsa','mode','channel','existing'])url.searchParams.set(key,String(result[key]));url.searchParams.set('view','shared');url.searchParams.set('render','video');
 const opening=[['business','Business','newpage1'],['market','Market volatility','newpage2'],['stability','Stability','newpage3'],['reveal','Bima Platinum','page4']].map(([id,name,file],i)=>({id:'bima-story-'+id,name,url:new URL('assets/audio/'+file+'.mp3',base).href,page:i+1}));
 if(anniversary)opening[3].url=new URL('assets/audio/anniversary-reveal-limited.mp3',base).href;
 const benefitFiles=anniversary?['anniversary-premium-explained','ga-simple','anniversary-income','anniversary-booster','anniversary-maturity']:['page6-step1','ga-simple','page6-step3','page6-step4','page6-step5'];
 const benefits=['Premium Paying Period','Guaranteed Additions','Regular Income','70% Booster','Maturity'].map((name,i)=>({id:'bima-'+['premium','additions','income','booster','maturity'][i],name,url:new URL('assets/audio/'+benefitFiles[i]+'.mp3',base).href,page:5,step:i}));
 const choices=globalThis.BimaBoosterRecordings(anniversary).map((clip,step)=>({id:'bima-booster-choice-'+clip.phase,name:['Booster due','Receive or compound','Illustrative Booster growth'][step],url:new URL('assets/audio/'+clip.file,base).href,page:6,step}));
 const prepared=await preparePresentationVideo({title:'Bima Platinum presentation',result,url:url.href,recordings:[...(anniversary?opening.slice(3):opening),...benefits,...choices]},options);
 if(!anniversary)return prepared;
 const {prependAnniversary}=await import('./anniversary-video.mjs?v=1');
 return prependAnniversary(prepared,options);
}
