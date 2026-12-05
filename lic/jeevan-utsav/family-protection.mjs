import {protectionAudio} from './audio/family-protection.mjs';
import {protectionFor} from './protection-model.mjs';

const money=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const words={
 hi:{title:'आपके परिवार की सुरक्षा.',year:'Policy Year के अंत में',age:'लगभग उम्र',cover:'Sum Assured on Death',ga:'जमा Guaranteed Additions',reserve:'बचा Life Reserve + ब्याज',total:'मृत्यु पर नॉमिनी को कुल*',regular:'पहले मिली Regular Income से Death Benefit कम नहीं होता।',flexi:'बचा Reserve बढ़े, तो परिवार को मिलने वाली कुल रकम भी बढ़े।',note:'Policy in force · सभी due Premium भरे हुए · Illustration*',indicative:'* Indicative premium पर आधारित; official LIC quote से पुष्टि करें।',sourceBacked:'* Policy की शर्तों के अनुसार। Official LIC quote से पुष्टि करें।',rule:'Life cover स्थिर रहता है। GA केवल PPT तक जुड़ते हैं। Withdrawals के बाद का Reserve शामिल है।',formula:'Cover = BSA या 7× Annualized Premium, जो अधिक हो। Death Benefit कम से कम eligible premiums paid का 105%। Loans, riders और paid-up adjustments शामिल नहीं। मृत्यु के बाद annual Income बंद होती है।',topUp:'105% minimum का अतिरिक्त लाभ',details:'गणना और शर्तें',pending:'Official LIC quote चाहिए'},
 gu:{title:'તમારા પરિવારની સુરક્ષા.',year:'Policy Year ના અંતે',age:'અંદાજિત ઉંમર',cover:'Sum Assured on Death',ga:'જમા Guaranteed Additions',reserve:'બાકી Life Reserve + વ્યાજ',total:'મૃત્યુ પર નોમિનીને કુલ*',regular:'અગાઉ મળેલી Regular Income થી Death Benefit ઘટતો નથી.',flexi:'બાકી Reserve વધે, તેમ પરિવારને મળતી કુલ રકમ પણ વધે.',note:'Policy in force · બધા due Premium ભરેલા · Illustration*',indicative:'* Indicative premium પર આધારિત; official LIC quote થી ખાતરી કરો.',sourceBacked:'* Policy ની શરતો મુજબ. Official LIC quote થી ખાતરી કરો.',rule:'Life cover સ્થિર રહે છે. GA ફક્ત PPT સુધી ઉમેરાય છે. Withdrawals પછીનો Reserve સામેલ છે.',formula:'Cover = BSA અથવા 7× Annualized Premium, જે વધુ હોય. Death Benefit ઓછામાં ઓછો eligible premiums paid ના 105%. Loans, riders અને paid-up adjustments સામેલ નથી. મૃત્યુ પછી annual Income બંધ થાય છે.',topUp:'105% minimum નો વધારાનો લાભ',details:'ગણતરી અને શરતો',pending:'Official LIC quote જરૂરી'}
};

export function mountFamilyProtection(root,{profile,language='hi',mode,rows,year,lastYear,onInspect=()=>{}}){
 const c=words[language]||words.hi;
 root.classList.add('family-protection-scene');
 root.innerHTML='<div class="protection-page"><h1>'+c.title+'</h1><label class="protection-year">'+c.year+' <select id="protectionYear" aria-label="'+c.year+'">'+Array.from({length:lastYear},(_,i)=>'<option value="'+(i+1)+'"'+(i+1===year?' selected':'')+'>'+(i+1)+'</option>').join('')+'</select><span id="protectionAge"></span></label><div class="protection-visual" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M50 8 83 22v27c0 21-15 34-33 43C32 83 17 70 17 49V22Z"/><circle cx="39" cy="39" r="7"/><circle cx="62" cy="39" r="7"/><path d="M26 65v-5a13 13 0 0 1 26 0v5M49 65v-5a13 13 0 0 1 26 0v5"/></svg><div class="protection-reserve-symbol" '+(mode==='regular'?'hidden':'')+'><span>Life Reserve</span><b>+ ₹</b><i>→</i></div></div><div class="protection-breakdown"><div data-protection-part="cover"><span>'+c.cover+'</span><strong id="protectionCover"></strong></div><div data-protection-part="ga"><span>+ '+c.ga+'</span><strong id="protectionGa"></strong></div><div data-protection-part="minimum" hidden><span>+ '+c.topUp+'</span><strong id="protectionMinimum"></strong></div><div data-protection-part="reserve" '+(mode==='regular'?'hidden':'')+'><span>+ '+c.reserve+'</span><strong id="protectionReserve"></strong></div></div><div class="protection-total" aria-live="polite"><span>'+c.total+'</span><strong id="protectionTotal"></strong></div><p class="protection-message">'+(mode==='regular'?c.regular:c.flexi)+'</p><small class="protection-assumptions">'+c.note+'</small><details class="protection-details"><summary>'+c.details+'</summary><p id="protectionPremiumNote"></p><p>'+c.rule+'</p><p>'+c.formula+'</p></details></div>';
 const find=id=>root.querySelector('#'+id);
 let currentAmounts=null;
 function show(selected){
  const result=protectionFor(profile,{year:selected,mode,rows}),a=result.amounts;
  currentAmounts=a;
  root.dataset.protectionYear=String(selected);
  find('protectionAge').textContent=c.age+' '+(profile.age+selected);
  for(const [id,key] of [['protectionCover','sumAssuredOnDeath'],['protectionGa','guaranteedAdditions'],['protectionReserve','reserve'],['protectionTotal','total'],['protectionMinimum','minimumTopUp']])find(id).textContent=a?money(a[key]):'—';
  root.querySelector('[data-protection-part="minimum"]').hidden=!(a?.minimumTopUp>0);
  find('protectionPremiumNote').textContent=!result.premium?c.pending:result.premium.status==='indicative'?c.indicative:c.sourceBacked;
  root.dataset.protectionTotal=a?String(a.total):'';
  root.dataset.protectionReserve=a?String(a.reserve):'';
  // Keep indicative status visible even when the detailed formula is collapsed.
  root.querySelector('.protection-assumptions').textContent=result.premium?.status==='indicative'?c.indicative:c.note;
 }
 show(year);
 find('protectionYear').onchange=e=>{onInspect();show(Number(e.target.value));seek(1);};
 root.querySelector('summary').onclick=onInspect;
 function seek(fraction){
  const seconds=fraction*protectionAudio[language][mode].duration,join=protectionAudio[language][mode].baseDuration;
  root.dataset.protectionStage=seconds>=join?'total':'cover';
  const addition=Math.max(0,Math.min(1,(seconds-join)/.9));
  if(currentAmounts)find('protectionTotal').textContent=money(currentAmounts.deathBenefit+Math.round(currentAmounts.reserve*addition*100)/100);
 }
 seek(0);
 return {seek,show};
}
