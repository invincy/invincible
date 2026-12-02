// The first chapter is deliberately independent of the financial-engine scenes.
export const openingCopy = Object.freeze({
 gu: {headline:'સપનાં અનેક.',message:'વધારાની Income, વધુ વિકલ્પો.',script:'સપનાં બદલાય છે, જરૂરિયાતો બદલાય છે. પણ એક વધારાની Income હોય, તો જીવનમાં વિકલ્પો પણ વધે છે.'},
 hi: {headline:'सपने अनेक.',message:'Extra Income, ज़्यादा विकल्प.',script:'सपने बदलते हैं, ज़रूरतें बदलती हैं। लेकिन एक Extra Income हो, तो ज़िंदगी में विकल्प भी बढ़ जाते हैं।'}
});
// Populate these paths only once the approved Aoede recordings have been verified.
export const openingAudio = Object.freeze({gu:null,hi:null});
const aspirations = [
 ['Career','career','#57d8ff','M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v3h4v-3'],
 ['Family','family','#f3a5bb','M12 20S2 14 2 7c0-4 6-5 10 0 4-5 10-4 10 0 0 7-10 13-10 13z'],
 ['Business','business','#75e2b2','M3 9h18v12H3zM2 9l3-6h14l3 6M8 21v-7h8v7M2 9h20'],
 ['Travel','travel','#edc37b','M2 11l19-7-5 17-4-7-10-3zM12 14l9-10']
];
export function openingMarkup(language,reserve){
 const copy=openingCopy[language];
 return `<div class="opening-intro" lang="${language}"><p class="opening-brand">Life Reserve</p><h1>${copy.headline}</h1></div>
 <div class="opening-language" aria-label="Presentation language"><button data-language="gu" aria-pressed="${language==='gu'}">Gujarati</button><button data-language="hi" aria-pressed="${language==='hi'}">Hindi</button></div>
 <div class="opening-cinema" aria-hidden="true">
  <div class="opening-portrait"></div>
  <div class="opening-panels">
   <div class="chapter-panel panel-career"><div class="chapter-img career-photo"></div><span class="chapter-name">Career</span></div>
   <div class="chapter-panel panel-family"><div class="chapter-img family-photo"></div><span class="chapter-name">Family</span></div>
   <div class="chapter-panel panel-business"><div class="chapter-img business-photo"></div><span class="chapter-name">Business</span></div>
   <div class="chapter-panel panel-travel"><div class="chapter-img travel-photo"></div><span class="chapter-name">Travel</span></div>
  </div>
  <div class="opening-reserve"><div class="reserve-light"></div>${reserve}<div class="reserve-caption" lang="${language}">${copy.message}</div></div>
 </div>
 <div class="opening-aspirations">${aspirations.map(([label,id,color,path])=>`<div class="aspiration ${id}" style="--goal-color:${color}"><span class="aspiration-symbol"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></span><strong>${label}</strong></div>`).join('')}</div>`;
}
const clamp=n=>Math.max(0,Math.min(1,n));
const ramp=(n,a,b)=>clamp((n-a)/(b-a));
export function openingFrame(scene, fraction){
 const f=clamp(fraction);
 const reveal=ramp(f,.52,.83);
 const vars={'--opening-time':f,'--career-in':ramp(f,.00,.13),'--family-in':ramp(f,.12,.25),'--business-in':ramp(f,.24,.39),'--travel-in':ramp(f,.36,.49),'--reserve-in':reveal,'--photos-out':1-ramp(f,.50,.75)};
 for(const [key,val] of Object.entries(vars)) scene.style.setProperty(key,val.toFixed(4));
}
