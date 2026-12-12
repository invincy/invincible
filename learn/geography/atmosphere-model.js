// Deliberately idealised annual-mean belts and regional seasonal anchors.
// These are explanatory parameters, never observations or forecasts.
import {clamp} from './model.js';
export const PRESSURE_BELTS=Object.freeze([
 {latitude:-90,kind:'high',name:'Polar high'}, {latitude:-60,kind:'low',name:'Subpolar low'},
 {latitude:-30,kind:'high',name:'Subtropical high'}, {latitude:0,kind:'low',name:'Equatorial low'},
 {latitude:30,kind:'high',name:'Subtropical high'}, {latitude:60,kind:'low',name:'Subpolar low'},
 {latitude:90,kind:'high',name:'Polar high'}
]);
export function nearestPressureBelt(latitude){return PRESSURE_BELTS.reduce((best,belt)=>Math.abs(belt.latitude-latitude)<Math.abs(best.latitude-latitude)?belt:best);}
export function seasonalState(month){month=Math.round(clamp(month,1,12));return{month,
 // Mid-month solar-declination illustration (June/December extrema).
 solarLatitude:23.44*Math.cos((month-6)/12*Math.PI*2),
 // Indian Ocean/South Asia schematic: Jan ~5S, July ~20N.
 itczLatitude:7.5+12.5*Math.cos((month-7)/12*Math.PI*2)};}
export const SURFACE_WIND_FAMILIES=Object.freeze([
 {name:'Trades',from:30,to:0,zonal:'westward'},
 {name:'Westerlies',from:30,to:60,zonal:'eastward'},
 {name:'Polar easterlies',from:90,to:60,zonal:'westward'}
]);
export function jetState(layer,month=7){const summer=month>=5&&month<=9;return layer===0?{name:'Somali low-level jet',direction:'cross-equatorial',heightKm:[1,1.5]}:layer===1?{name:'Subtropical westerly jet',direction:'eastward',latitude:summer?40:27,upper:true}:{name:'Tropical easterly jet',direction:'westward',latitude:14,upper:true};}
