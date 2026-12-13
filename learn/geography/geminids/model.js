// Schematic orbital model, not a live ephemeris or scale model.
export const W=540,H=960;
export const scenes=[
 {id:'hook',title:'Shooting stars',kicker:'GEMINIDS',subtitle:'Every December',fact:'Not falling stars. Flying fragments.'},
 {id:'asteroid',title:'Meet Phaethon',kicker:'THE SOURCE',subtitle:'3200 Phaethon',fact:'A rocky asteroid · 524-day orbit'},
 {id:'heat',title:'Near the Sun',kicker:'SOLAR HEATING',subtitle:'Possible ancient breakup',fact:'Intense heat may crack rock; the origin of the debris stream remains uncertain'},
 {id:'orbit',title:'Why December?',kicker:'THE DEBRIS STREAM',subtitle:'Earth crosses its orbit',fact:'Same debris stream, every year'},
 {id:'entry',title:'A flash of light',kicker:'ATMOSPHERIC ENTRY',subtitle:'35 km/s',fact:'Collisions heat and excite the gases'},
 {id:'radiant',title:'Why Geminids?',kicker:'THE RADIANT',subtitle:'Gemini constellation',fact:'Meteors appear across the whole sky'},
 {id:'colors',title:'Lights of many colours',kicker:'METEOR SPECTRA',subtitle:'Different light, different elements',fact:'Colour also depends on speed and other factors'},
 {id:'guide',title:'Look up tonight',kicker:'2026 VIEWING GUIDE · INDIA',subtitle:'13–14 & 14–15 Dec',fact:'Clear, dark skies · look up unaided'},
];
export const guide={year:2026,peakIST:'14 Dec · 7:30 PM',nights:'13–14 & 14–15 Dec',window:'From about 10 PM · best around 2 AM',moon:'~16% lit on peak night',moonset:'Ahmedabad · ~9:35 PM (13 Dec)',sources:['https://science.nasa.gov/solar-system/meteors-meteorites/geminids/','https://science.nasa.gov/blogs/parker-solar-probe/2023/06/14/scientists-shed-light-on-the-unusual-origin-of-a-familiar-meteor-shower/','https://www.imo.net/2026/12/viewing-the-2026-geminid-meteor-shower/','https://www.amsmeteors.org/meteor-showers/meteor-shower-calendar/','https://www.prokerala.com/astrology/gujarati-panchang/2026-december-13.html']};
export const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
export const mix=(a,b,p)=>a+(b-a)*p;
export const orbit={a:150,e:.89,earthRadius:117,rotation:-.38};
export function phaethon(E){const {a,e,rotation:r}=orbit,x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E);return{x:x*Math.cos(r)-y*Math.sin(r),y:x*Math.sin(r)+y*Math.cos(r)};}
export const crossingE=Math.acos((1-orbit.earthRadius/orbit.a)/orbit.e);
export const cross=phaethon(crossingE);
export const crossingAngle=Math.atan2(cross.y,cross.x);
export function earthAt(progress){const a=crossingAngle+mix(-1.18,.45,clamp(progress));return{x:orbit.earthRadius*Math.cos(a),y:orbit.earthRadius*Math.sin(a),angle:a};}
export const crossingProgress=1.18/1.63;
export function beatIndex(timeline,time){return Math.max(0,timeline.beats.findLastIndex(beat=>beat.startSeconds<=time+1e-7));}
