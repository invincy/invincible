// Each composition compiles to normal editable overlays and project media.
export const studies=[
 {id:'atlas-pair',name:'History · India in 1765 and 1805',group:'History',seconds:9,study:true,fields:[['headline','Heading',38,'East India Company territories']]},
 {id:'orbit-model',name:'Science · Circular orbit',group:'Science',seconds:9,study:true,fields:[['headline','Heading',38,'Why satellites stay in orbit'],['cause','Tangential velocity',19,'Forward velocity'],['effect','Inward acceleration',19,'Gravity']]}
];
export function composeStudy(m,recipe,values,d){
 const history=recipe.id==='atlas-pair',portrait=m.aspectRatio==='9:16';
 const w=portrait?1080:1920,h=portrait?1920:1080,layers=[];
 const gold='#f6cb7c',cyan='#69e9ff',white='#f7f5e9',amber='#ffb45d';
 const preset=history?'history-archive-gold':'science-signal-blueprint';
 function asset(file,name,credit){
  const url=(new URL(import.meta.url).pathname.startsWith('/invincible/')?'/invincible':'')+'/creator/scene-media/'+file+'.webp';
  const known=m.assets.find(a=>a.url===url);
  if(known)return known.id;
  const id=crypto.randomUUID();
  m.assets.push({id,name,url,...(m.schemaVersion===2?{credit}:{})});return id;
 }
 function add(data,keys){
  const keyframes=keys.map(([t,props])=>({timeSeconds:t*d,easing:'smooth',...props}));
  layers.push({id:crypto.randomUUID(),startSeconds:keyframes[0].timeSeconds,...data,keyframes});
 }
 const fade=t=>[[t,{opacity:0}],[t+.065,{opacity:1}]];
 function text(value,x,y,size,role,ink,keys,span,plate=false){
  add({type:'text',text:value,x,y,width:span,fontSize:size,fontFamily:/\p{Script=Devanagari}/u.test(value)?'Invincible Hindi':history&&role!=='body'?'serif':'Invincible Sans',fontWeight:role==='body'?550:700,color:ink,styleRole:role,
   styleOverrides:{typography:{uppercaseTitles:false},plate:{enabled:plate,paddingX:40,paddingY:15,borderColor:history?gold:cyan,opacity:.98},ornament:{kind:history?'corner-brackets':'technical-corners'}}},keys);
 }
 if(history){
  const credit='Imperial Gazetteer of India, 1907, plate 27. Public domain. https://commons.wikimedia.org/wiki/File:India1765and1805b.jpg';
  const y=portrait?.484:.494;
  for(const [i,date] of ['1765','1805'].entries()){
   const x=portrait?.5:i?.705:.295;
   const keys=portrait?(i?[[.476,{opacity:0,scale:.98}],[.564,{opacity:1,scale:1}],[1,{scale:1.045}]]:
    [[0,{opacity:1,scale:.96}],[.477,{opacity:1,scale:1.045}],[.564,{opacity:0}]]):
    i?[[.39,{opacity:0,x:.755,scale:.96}],[.515,{opacity:1,x,scale:1}],[1,{scale:1.04}]]:
    [[0,{opacity:1,x:.5,scale:1.01}],[.31,{x:.5,scale:1.045}],[.49,{x,scale:1}],[1,{scale:1.04}]];
   add({type:'image',assetId:asset(date,'India · '+date,credit),x,y,width:portrait?.82:.36,height:portrait?.59:.629,styleRole:'portrait',
    styleOverrides:{ornament:{kind:'corner-brackets'},image:{kind:'framed',borderColor:gold,borderWidth:3,radius:1}}},keys);
   const dates=portrait?(i?fade(.515):[...fade(.04),[.445,{opacity:1}],[.51,{opacity:0}]]):i?fade(.46):[[.02,{x:.5,opacity:0}],[.09,{x:.5,opacity:1}],[.31,{x:.5}],[.49,{x}]];
   text(date,x,portrait?.842:.865,portrait?64:49,'label',white,dates,.27,true);
  }
  text(values.headline,.5,portrait?.105:.076,portrait?61:54,'title',white,fade(.015),.87);
  text('Imperial Gazetteer of India  ·  1907',.5,portrait?.919:.957,portrait?32:28,'body',gold,fade(.07),.83);
 }else{
  const x=portrait?.5:.68,y=portrait?.484:.5,R=portrait?352:370;
  add({type:'circle',x,y,width:2*R/w,height:2*R/h,styleRole:'ornament',styleOverrides:{ornament:{kind:'technical-corners'}}},[[0,{rotation:-155,easing:'linear'}],[1,{rotation:77}]]);
  const image=(file,name,size,keys)=>add({type:'image',assetId:asset(file,name,'Invincible Learn · satellite orbits'),x,y,width:size/w,height:size/h,styleOverrides:{image:{kind:'none',borderWidth:0,shadowBlur:0,radius:0}}},keys);
  image('earth','Earth',R*1.32,[[0,{scale:.92}],[.14,{scale:1}],[1,{scale:1}]]);
  // Tabulate the same circular path for the spacecraft and its two vectors.
  function track(offset,radial,rotation,start){
   return Array.from({length:81},(_,i)=>{
    const t=i===80?1:start+(1-start)*i/80,a=(-155+232*t)*Math.PI/180;
    return [t,{easing:'linear',x:x+((R+radial)*Math.cos(a)-offset*Math.sin(a))/w,y:y+((R+radial)*Math.sin(a)+offset*Math.cos(a))/h,rotation:a*180/Math.PI+rotation,opacity:Math.min(1,i/4)}];
   });
  }
  image('satellite','Satellite',portrait?166:178,track(0,0,90,0));
  add({type:'arrow',color:cyan,width:143/w,lineWidth:7},track(166,0,90,.14));
  add({type:'arrow',color:amber,width:82/w,lineWidth:7},track(0,-85,180,.365));
  const tx=portrait?.5:.205;
  text(portrait?values.headline:values.headline.replace(/^Why satellites stay in orbit$/,'Why satellites\nstay in orbit'),tx,portrait?.116:.285,portrait?63:64,'title',white,fade(.02),portrait?.86:.35);
  text(values.cause,tx,portrait?.787:.505,44,'label',cyan,fade(.14),portrait?.72:.31,true);
  text(values.effect,tx,portrait?.865:.65,44,'label',amber,fade(.365),portrait?.72:.31,true);
  text('Illustration  ·  Not to scale',tx,portrait?.936:.843,29,'body','#a8becf',fade(.045),portrait?.7:.33);
 }
 m.scenes.push({id:crypto.randomUUID(),name:recipe.name,startSeconds:Math.max(0,...m.scenes.map(s=>s.startSeconds+s.durationSeconds)),durationSeconds:d,engineType:'graphic',engineData:{background:history?'#101c29':'#030c1b'},overlays:layers,visualStylePresetId:preset,styleOverrides:{ornament:{opacity:history?.64:0},plate:{enabled:false}}});
}
