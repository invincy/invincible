import {getPlan} from '../shared/plans.mjs';
import {prepareRecordedSlides} from '../shared/video-project.mjs';
export {exportPlanVideo} from '../shared/video-export.mjs';
export async function preparePlanVideo(profile,options={}){
 const r=getPlan('733').model().calculate(profile),base=new URL('./',import.meta.url),url=p=>new URL(p,base).href;
 const money=n=>n===null?'LIC quote required':'₹'+Math.round(n).toLocaleString('en-IN');
 const rows=[
  ['premium','Premium Paying Period','plan.premium',`${money(r.annual)} / year\nPay ${r.ppt} years · term ${r.term} years`,'path.png'],
  ['maturity','Survival Maturity','plan.maturity',`${money(r.guaranteedMaturity)} at year ${r.term}\nApplicable bonuses extra\nFuture bonuses not guaranteed`],
  ['premiums-stop','After an In-force Death','family.premiums-stop','Future base-policy premiums stop\nSubject to policy conditions','family.png'],
  ['family-income','Family Income After Death','family.annual-income',`${money(r.annualIncome)} / eligible year\nEligible anniversaries before maturity`],
  ['family-maturity','Family Maturity After Death','family.maturity',`${money(r.deathMaturity)} at year ${r.term}\nBonuses extra · LIC safeguards apply`]
 ];
 const terms='In-force base plan · all due premiums paid · riders excluded\nFuture bonuses not guaranteed; LIC quote and safeguards apply';
 // Existing maturity artwork says 100% BSA; never reuse it for the 110% death scenario.
 function visual(index){
  const labels=[`Pay for ${r.ppt} years`,'100% Basic Sum Assured','Future base premiums stop','10% BSA / eligible year','110% Basic Sum Assured'];
  const values=[money(r.annual),money(r.guaranteedMaturity),'After an in-force death',money(r.annualIncome),money(r.deathMaturity)];
  const arrows=[120,240,360,480,600].map(x=>`<path d="M${x} ${index===0?130:290}V${index===0?290:130}m-12 ${index===0?-16:16} 12 ${index===0?16:-16} 12 ${index===0?-16:16}" fill="none" stroke="${index===0?'#55c8f0':'#f4d477'}" stroke-width="5" stroke-linecap="round"/>`).join('');
  const diagram=[0,3].includes(index)?arrows:'<circle cx="360" cy="215" r="75" fill="#173b52" stroke="#f4d477" stroke-width="4"/><text x="360" y="236" text-anchor="middle" fill="#ffe39a" font-size="64">'+(index===2?'✓':'₹')+'</text>';
  return new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="580" viewBox="0 0 720 348"><rect x="2" y="2" width="716" height="344" rx="26" fill="#0b263d" stroke="#c7a64c"/><g font-family="system-ui,sans-serif" text-anchor="middle" fill="#ffe39a"><text x="360" y="58" font-size="32">${labels[index]}</text>${diagram}<text x="360" y="324" font-size="28">${values[index]}</text></g></svg>`],{type:'image/svg+xml'});
 }
 return prepareRecordedSlides({result:r,title:'Jeevan Lakshya',slides:rows.map(([id,title,audio,amount],index)=>({id:'733-'+id,title,audio:url('audio/'+audio+'.mp3'),amount,visual:visual(index)})),artwork:{logo:url('assets/lic-logo.svg'),advisor:url('assets/dad&daughter.png')},profile:`Age ${r.age} · Cover ${money(r.sa)} · ${r.ppt}-pay / ${r.term} years`,terms},options);
}
