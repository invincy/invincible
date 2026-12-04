// The first chapter is deliberately independent of the financial-engine scenes.
export const openingCopy = Object.freeze({
 gu: {headline:'સપનાં અનેક.',message:'વધારાની Income, વધુ વિકલ્પો.',script:'સપનાં બદલાય છે, જરૂરિયાતો બદલાય છે. પણ એક વધારાની Income હોય, તો જીવનમાં વિકલ્પો પણ વધે છે.'},
 hi: {headline:'सपने अनेक.',message:'Extra Income, ज़्यादा विकल्प.',script:'सपने बदलते हैं, ज़रूरतें बदलती हैं। लेकिन एक Extra Income हो, तो ज़िंदगी में विकल्प भी बढ़ जाते हैं।'}
});
// Populate these paths only once the approved Aoede recordings have been verified.
export const openingAudio = Object.freeze({gu:'audio/gu-scene-1.mp3',hi:'audio/hi-opening.mp3'});
export function openingMarkup(language){
 const copy=openingCopy[language];
 return `<div class="opening-intro" lang="${language}"><p class="opening-brand">Life Reserve</p><h1>${copy.headline}</h1><p class="opening-subtitle">${copy.message}</p></div>
 <div class="opening-cinema" aria-hidden="true">
  <div class="opening-portrait"></div>
  <div class="opening-panels">
   <div class="chapter-panel panel-career"><div class="chapter-img career-photo"></div><span class="chapter-name">Career</span></div>
   <div class="chapter-panel panel-family"><div class="chapter-img family-photo"></div><span class="chapter-name">Family</span></div>
   <div class="chapter-panel panel-business"><div class="chapter-img business-photo"></div><span class="chapter-name">Business</span></div>
   <div class="chapter-panel panel-travel"><div class="chapter-img travel-photo"></div><span class="chapter-name">Travel</span></div>
  </div>
 </div>
 `;
}
const clamp=n=>Math.max(0,Math.min(1,n));
const ramp=(n,a,b)=>clamp((n-a)/(b-a));
// Word offsets measured against the final 1.2x MP3s, not estimated from script length.
const openingCues = Object.freeze({hi:{duration:8.87775,career:[2.38,2.76],family:[2.96,3.38],business:[4.18,4.54],travel:[4.68,5.20]},gu:{duration:11.2858125,career:[2.02,2.40],family:[2.74,3.18],business:[4.26,4.62],travel:[5.64,5.88]}});
export function openingFrame(scene, fraction, language='hi'){
 const f=clamp(fraction), cues=openingCues[language]||openingCues.hi;
 const vars={'--opening-time':f,'--photos-out':1};
 for(const goal of ['career','family','business','travel']) vars['--'+goal+'-in']=ramp(f,...cues[goal].map(t=>t/cues.duration));
 for(const [key,val] of Object.entries(vars)) scene.style.setProperty(key,val.toFixed(4));
}
