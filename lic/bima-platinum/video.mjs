import {prepareRecordedSlides} from '../shared/video-project.mjs?v=2';
export {exportPlanVideo} from '../shared/video-export.mjs';
export async function preparePlanVideo(profile,options={}){
 const r=globalThis.BimaPlatinumBenefits.calculate(profile),money=globalThis.BimaPlatinumBenefits.money,base=new URL('./',import.meta.url),url=p=>new URL(p,base).href;
 const titles=['Premium Paying Period','Guaranteed Additions','Regular Income Starts','70% Booster','Maturity'],ids=['premium','additions','income','booster','maturity'];
 const amounts=[`${money(r.installment)} / ${r.period}\n${r.ppt} years तक premium`,`${money(r.ga)} additions\nPremium period में जुड़ेंगे`,`${money(r.regular)} / year\nYear ${r.ppt} end से ${r.term-1}`,`${money(r.booster)}\nYear ${r.boosterYear} end पर`,`${money(r.maturity)}\nYear ${r.term} पर`];
 const slides=titles.map((title,step)=>{const root=document.createElement('div');globalThis.renderBimaFinancialJourney(root,{step,ppt:r.ppt,premium:r.annualPremium,age:r.age,boosterYear:r.boosterYear,baseSA:r.bsa,term:r.term,ga:r.ga,installment:r.installment,period:r.period});const svg=root.querySelector('svg');svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','1200');svg.setAttribute('height','518');return {id:'bima-'+ids[step],section:'benefits',title,amount:amounts[step],audio:url(`assets/audio/page6-step${step+1}.mp3`),visual:new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'})};});
 // Match the opening story and product reveal before the five benefit stages.
 const response=await fetch(url('index.html'),{signal:options.signal});if(!response.ok)throw Error('Opening story could not load.');
 const documentSource=new DOMParser().parseFromString(await response.text(),'text/html');
 const paths=['business','market','platinum'].map(name=>documentSource.querySelector('.scenario-'+name).getAttribute('d'));
 const opening=[
  ['business','Your Business','Business आपकी growth का engine है','Growth comes with ups and downs','newpage1.mp3','assets/scene-1-853.webp'],
  ['market','Market Volatility','बाकी savings भी market में?','Your overall volatility can increase','newpage2.mp3','assets/advisor-concerned-19292.jpg'],
  ['stability','A Stability Layer','Savings का एक हिस्सा stability के लिए','Plan for predictability alongside growth','newpage3.mp3','assets/advisor-reassuring-19294.jpg'],
  ['reveal','Bima Platinum','Growth के साथ stability','Now explore your selected plan','page4.mp3','assets/advisor-anniversary.webp']
 ].map(([id,title,amount,caption,audio,art],index)=>{
  const colors=['#55c8f0','#b6a0ff','#f4d477'];
  const curves=paths.slice(0,Math.min(index+1,3)).map((d,i)=>`<path d="${d}" fill="none" stroke="${colors[i]}" stroke-width="${i===2?5:3}" stroke-linecap="round"/>`).join('');
  const visual=new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="855" viewBox="0 0 350 285"><rect width="350" height="285" rx="18" fill="#0b263d"/><path d="M35 25V240H332" stroke="#71859c" fill="none"/>${curves}<g font-family="system-ui" font-size="12" fill="#dce6ef"><text x="43" y="262" fill="#55c8f0">Business</text>${index>=1?'<text x="135" y="262" fill="#b6a0ff">Market</text>':''}${index>=2?'<text x="227" y="262" fill="#f4d477">Stability</text>':''}</g></svg>`],{type:'image/svg+xml'});
  return {id:'bima-story-'+id,section:'opening',title,amount:amount+'\n'+caption,audio:url('assets/audio/'+audio),advisor:url(art),visual,terms:'Conceptual illustration · not a return forecast\nA stability allocation complements growth; it does not remove all risk'};
 });
 slides.unshift(...opening);
 return prepareRecordedSlides({result:r,title:'Bima Platinum',slides,artwork:{advisor:url('assets/advisor-anniversary.webp'),logo:url('assets/lic-logo.svg')},profile:`Age ${r.age} · Cover ${money(r.bsa)} · ${r.ppt}-pay / ${r.term} years`,terms:'Illustration · all premiums paid · base plan only\nSymbolic journey; not an investment account balance'},options);
}
