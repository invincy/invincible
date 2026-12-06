import {protectionAudio} from './audio/family-value-v2.mjs';
import {familyValueFor} from './protection-model.mjs?v=2';
const money=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const words={
 hi:{title:'Income + Family Cover',year:'Policy Year end',age:'लगभग उम्र',received:'Income पहले ही मिल चुकी',withdrawn:'वास्तविक Flexi Withdrawals',paid:'मिली हुई Regular Income',bridge:'और उसके बाद भी…',death:'अगर इस उम्र में मृत्यु हो',total:'परिवार को मिलने वाली रकम*',cover:'Sum Assured on Death',ga:'Guaranteed Additions',reserve:'बचा Reserve + ब्याज',topUp:'105% minimum adjustment',lifetime:'जीवित रहने पर',yearly:'हर साल · जीवनभर*',note:'* Policy in force · सभी due Premium भरे हुए',indicative:'* Indicative premium पर आधारित · official LIC quote जाँचें',details:'गणना और शर्तें',formula:'Death Benefit = BSA या 7× Annualized Premium, जो अधिक हो, + जमा Guaranteed Additions; कम से कम eligible premiums paid का 105%। GA केवल PPT तक जुड़ते हैं। ऊपर की Income इस year तक वास्तव में मिली रकम है। इसे Death Benefit में नहीं जोड़ते, और न ही घटाते हैं। बचे Flexi Reserve में निकाली रकम दोबारा शामिल नहीं है। मृत्यु के बाद annual Income बंद होती है। Loans, riders, lapse और paid-up adjustments शामिल नहीं। Annual-anniversary illustration; actual servicing completed months के अनुसार।',source:'निर्णय से पहले official LIC Benefit Illustration जाँचें।'},
 gu:{title:'Income + Family Cover',year:'Policy Year end',age:'અંદાજિત ઉંમર',received:'Income પહેલાં જ મળી ચૂકી',withdrawn:'વાસ્તવિક Flexi Withdrawals',paid:'મળેલી Regular Income',bridge:'અને ત્યાર પછી પણ…',death:'જો આ ઉંમરે મૃત્યુ થાય',total:'પરિવારને મળતી રકમ*',cover:'Sum Assured on Death',ga:'Guaranteed Additions',reserve:'બાકી Reserve + વ્યાજ',topUp:'105% minimum adjustment',lifetime:'જીવિત રહેવા પર',yearly:'દર વર્ષે · જીવનભર*',note:'* Policy in force · બધા due Premium ભરેલા',indicative:'* Indicative premium પર આધારિત · official LIC quote ચકાસો',details:'ગણતરી અને શરતો',formula:'Death Benefit = BSA અથવા 7× Annualized Premium, જે વધુ હોય, + જમા Guaranteed Additions; ઓછામાં ઓછો eligible premiums paid ના 105%. GA ફક્ત PPT સુધી ઉમેરાય છે. ઉપરની Income આ year સુધી ખરેખર મળેલી રકમ છે. તેને Death Benefit માં ઉમેરતા કે ઘટાડતા નથી. બાકી Flexi Reserve માં ઉપાડેલી રકમ ફરી સામેલ નથી. મૃત્યુ પછી annual Income બંધ થાય છે. Loans, riders, lapse અને paid-up adjustments સામેલ નથી. Annual-anniversary illustration; actual servicing completed months મુજબ.',source:'નિર્ણય પહેલાં official LIC Benefit Illustration ચકાસો.'}
};
export function mountFamilyProtection(root,{profile,language='hi',mode,rows,year,lastYear,onInspect=()=>{}}){
 const c=words[language]||words.hi;
 root.classList.add('family-protection-scene','combined-value-scene');
 root.innerHTML='<div class="protection-page"><h1>'+c.title+'</h1><label class="protection-year">'+c.year+' <select id="protectionYear" aria-label="'+c.year+'">'+Array.from({length:lastYear},(_,i)=>'<option value="'+(i+1)+'"'+(i+1===year?' selected':'')+'>'+(i+1)+'</option>').join('')+'</select><span id="protectionAge"></span></label><section class="received-value" aria-labelledby="receivedLabel"><div><span id="receivedLabel">'+c.received+'</span><small>'+(mode==='regular'?c.paid:c.withdrawn)+'</small></div><strong id="incomeReceived"></strong></section><div class="protection-bridge" aria-hidden="true">↓ <span>'+c.bridge+'</span></div><section class="family-value" aria-labelledby="protectionDeathLabel"><header><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 21 6v7c0 5-5 8-9 10-4-2-9-5-9-10V6Z M8 12l3 3 5-6"/></svg><span id="protectionDeathLabel">'+c.death+'</span></header><div class="protection-total"><span>'+c.total+'</span><strong id="protectionTotal"></strong></div><div class="protection-breakdown"><div><span>'+c.cover+'</span><b id="protectionCover"></b></div><div><span>+ '+c.ga+'</span><b id="protectionGa"></b></div><div data-protection-part="minimum" hidden><span>+ '+c.topUp+'</span><b id="protectionMinimum"></b></div><div data-protection-part="reserve" '+(mode==='regular'?'hidden':'')+'><span>+ '+c.reserve+'</span><b id="protectionReserve"></b></div></div></section><p class="protection-lifetime"><span>'+c.lifetime+'</span> <strong>'+money(profile.bsa/10)+'</strong> '+c.yearly+'</p><small class="protection-assumptions"></small><details class="protection-details"><summary>'+c.details+'</summary><p>'+c.formula+'</p><p>'+c.source+'</p><a href="https://licindia.in/en/web/guest/lic-s-jeevan-utsav2" target="_blank" rel="noopener">Official LIC Plan 771 ↗</a></details></div>';
 const find=id=>root.querySelector('#'+id);
 let current=null;
 function show(selected){
  current=familyValueFor(profile,{year:selected,mode,rows});
  const a=current.amounts;
  root.dataset.protectionYear=String(selected);root.dataset.incomeReceived=String(current.incomeReceived);
  root.dataset.protectionTotal=a?String(a.total):'';root.dataset.protectionReserve=a?String(a.reserve):'';
  find('protectionAge').textContent=c.age+' '+(profile.age+selected);
  find('incomeReceived').textContent=money(current.incomeReceived);
  for(const [id,key] of [['protectionCover','sumAssuredOnDeath'],['protectionGa','guaranteedAdditions'],['protectionReserve','reserve'],['protectionTotal','total'],['protectionMinimum','minimumTopUp']])find(id).textContent=a?money(a[key]):'—';
  root.querySelector('[data-protection-part="minimum"]').hidden=!(a?.minimumTopUp>0);
  root.querySelector('.protection-assumptions').textContent=current.premium?.status==='indicative'?c.indicative:c.note;
 }
 function seek(fraction){
  const timing=protectionAudio[language][mode],seconds=Math.max(0,fraction)*timing.duration;
  root.dataset.protectionStage=seconds>=timing.baseDuration?'total':'income';
  // The semantic transition is the measured speech join, evaluated absolutely.
  root.style.setProperty('--protection-arrival',String(Math.max(0,Math.min(1,(seconds-timing.baseDuration)/.7))));
 }
 show(year);seek(0);
 find('protectionYear').onchange=e=>{onInspect();show(Number(e.target.value));seek(1);};
 root.querySelector('summary').onclick=onInspect;
 return {seek,show,getState:()=>current};
}
