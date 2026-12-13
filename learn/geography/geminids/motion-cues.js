// Visual phase boundaries from the approved separate narration clips. Sentence
// pauses measured using silencedetect anchor the main transitions. Phrase-level
// in/out positions are editorial approximations within those boundaries.
export const CUES={
 learn:{
  asteroid:{duration:11.672625,cometEnd:2.76,asteroidIn:3.02,orbitIn:8.12},
  orbit:{duration:13.048333333333334,earthIn:4.16},
  entry:{duration:11.671708333333333,speedIn:1.42,entry:5.06,ground:9.28},
  radiant:{duration:14.548958333333333,constellation:2.35,roadIn:8.25,roadOut:12.05},
  colors:{duration:10.141083333333333,labels:[2.0,3.76,5.1]},
  guide:{duration:21.751333333333335,moonEnd:3.9,peakIn:4.25,clockIn:9.65,cityOut:13.15,darkIn:16.1}
 },
 short:{
  asteroid:{duration:8.384916666666667,cometEnd:2.75,asteroidIn:3.03,orbitIn:Infinity},
  orbit:{duration:7.1505,earthIn:3.78},
  entry:{duration:7.369958333333333,speedIn:1.06,entry:3.72,ground:Infinity},
  radiant:{duration:6.765833333333333,constellation:1.18,roadIn:Infinity,roadOut:Infinity},
  colors:{duration:6.156541666666667,labels:[.2,1.73,3.38]},
  guide:{duration:10.265333333333333,moonEnd:2.22,peakIn:Infinity,clockIn:2.42,cityOut:5.34,darkIn:7.82}
 }
};
export const clamp01=v=>Math.max(0,Math.min(1,v));
export const smooth=v=>{const n=clamp01(v);return n*n*(3-2*n);};
export const pulse=(sec,at,duration=.42)=>smooth((sec-at)/duration);
export const range=(sec,start,end)=>clamp01((sec-start)/(end-start));
export function sceneCue(id,short,p){const a=CUES[short?'short':'learn'][id];return a?{...a,sec:p*a.duration}:null;}
export function comparisonState(short,p){const c=sceneCue('asteroid',short,p),rock=pulse(c.sec,c.cometEnd,.65),orb=short?0:pulse(c.sec,c.orbitIn,.75);return{...c,cometAlpha:1-rock,rockAlpha:rock*(1-orb),orbitAlpha:orb};}
export function viewingState(short,p){const c=sceneCue('guide',short,p),pull=smooth(range(c.sec,c.cityOut,c.darkIn));return {...c,pull,dark:pull,city:1-pull,clock:pulse(c.sec,c.clockIn,.4)*(1-pulse(c.sec,c.cityOut-.12,.5)),moon:1-pulse(c.sec,c.moonEnd-.65,.8)};}
