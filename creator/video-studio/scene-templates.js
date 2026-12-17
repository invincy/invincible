// Native, deterministic scene recipes. No model call or external media fetch.
// All output is ordinary editable Studio layers, not a separate renderer.
import {validateManifest} from './model.js?v=2026120607';

export const SCENE_TEMPLATES=Object.freeze([
 {id:'headline',name:'News / headline',group:'Editorial',fields:[['headline','Headline',84],['source','Source / date',70]],seconds:5},
 {id:'impact',name:'Impact / key figure',group:'Campaign',fields:[['figure','Verified figure',22],['meaning','What it measures',80],['source','Source / reporting period',70]],seconds:5},
 {id:'action',name:'Awareness / call to action',group:'Campaign',fields:[['headline','Message',84],['action','Action / contact',78]],seconds:5},
 {id:'concept',name:'Concept / visual explanation',group:'Learn & AdiChimp',fields:[['headline','Concept',60],['cause','Cause / first idea',48],['effect','Effect / next idea',48]],seconds:7},
 {id:'recap',name:'Question / answer reveal',group:'Learn & AdiChimp',fields:[['question','Question',84],['answer','Answer',80]],seconds:7},
 {id:'photo-feature',name:'Framed photo / visual story',group:'Editorial & Campaign',fields:[['headline','Headline / subject',66],['source','Photo credit / context',72]],seconds:6,photo:true},
 {id:'media-label',name:'Footage / photo caption',group:'Editorial & Campaign',fields:[['headline','Caption',65],['source','Credit / context',68]],media:true}
].map(t=>Object.freeze({...t,fields:Object.freeze(t.fields.map(Object.freeze))})));

const THEMES={
 editorial:{id:'history-archive-gold',bg:'#10151E',fg:'#F6F1E7',muted:'#B8C4D0',accent:'#E2BC73'},
 campaign:{id:'geography-field-atlas',bg:'#0A2025',fg:'#EFFAF6',muted:'#B7D1CE',accent:'#68DAC1'},
 learn:{id:'science-signal-blueprint',bg:'#081B2F',fg:'#F0F7FF',muted:'#B3CBDE',accent:'#5DDCE5'}
};
export const TEMPLATE_THEMES=Object.freeze([{id:'editorial',name:'Editorial / AdiChimp'},{id:'campaign',name:'Campaign / NGO'},{id:'learn',name:'Learn / Science'}].map(Object.freeze));

export function applySceneTemplate(manifest,{templateId,themeId='editorial',values={},duration,selectedId,mapAssets=[]}={}){
 const recipe=SCENE_TEMPLATES.find(t=>t.id===templateId),theme=THEMES[themeId];
 if(!recipe||!theme)throw Error('Choose a valid template and visual theme.');
 const content={};
 for(const [key,label,max] of recipe.fields){
  const value=String(values[key]??'').trim().replace(/[\r\n]+/g,' ');
  if(!value||value.length>max)throw Error(label+' must be 1–'+max+' characters.');
  content[key]=value;
 }
 const next=structuredClone(manifest),selected=next.scenes.find(s=>s.id===selectedId);
 if(recipe.media&&(!selected||!['image','video'].includes(selected.engineType)))throw Error('Select an existing photo or video scene first.');
 if(recipe.photo&&selected?.engineType!=='image')throw Error('Select an existing image scene to reuse its artwork.');
 const d=recipe.media?selected.durationSeconds:Number(duration??recipe.seconds);
 if(!recipe.media&&(!Number.isFinite(d)||d<2||d>60))throw Error('Template duration must be 2–60 seconds.');
 const layers=[],portrait=next.aspectRatio==='9:16';
 const key=()=>crypto.randomUUID();
 const lineBreak=(s,max)=>{let out=[],line='';for(const word of s.split(/\s+/)){if(line&&(line+' '+word).length>max){out.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)out.push(line);return out.join('\n');};
 const add=(data,delay=0)=>{
  const at=Math.min(delay*d,d*.8),end=Math.min(at+.35,d);
  layers.push({id:key(),...data,startSeconds:at,keyframes:[{timeSeconds:at,opacity:0,y:(data.y??.5)+.012,easing:'smooth'},{timeSeconds:end,opacity:1,y:data.y??.5}]});
 };
 const text=(value,x,y,size,role,delay=0,{plate=false,width=.78,color=theme.fg,max=portrait?27:45,weight=650}={})=>add({
  type:'text',text:lineBreak(value,max),x,y,width,fontSize:size,fontFamily:/\p{Script=Devanagari}/u.test(value)?'Invincible Hindi':'Invincible Sans',fontWeight:weight,color,styleRole:role,visualStylePresetId:theme.id,
  styleOverrides:{palette:{plate:theme.bg},plate:{enabled:plate,borderColor:theme.accent,borderWidth:1.5,radius:18},typography:{uppercaseTitles:false}}
 },delay);
 const bar=(x,y,w,h,delay=0,color=theme.accent)=>add({type:'rectangle',x,y,width:w,height:h,color},delay);
 if(templateId==='headline'){
  bar(.5,.32,.14,.006);
  text(content.headline,.5,.46,portrait?76:88,'title',.06,{max:portrait?23:40,weight:800});
  text(content.source,.5,.69,34,'date',.3,{plate:true,color:theme.muted,max:portrait?34:60});
 }else if(templateId==='impact'){
  text(content.figure,.5,.36,portrait?166:180,'number',0,{color:theme.accent,max:22,weight:800});
  bar(.5,.45,.22,.005,.16);
  text(content.meaning,.5,.53,52,'body',.2,{max:portrait?28:48});
  text(content.source,.5,.70,36,'date',.4,{plate:true,color:theme.muted,max:portrait?36:65});
 }else if(templateId==='action'){
  text(content.headline,.5,.38,portrait?70:84,'title',0,{weight:800,max:portrait?25:42});
  text(content.action,.5,.66,42,'label',.33,{plate:true,color:theme.accent,max:portrait?32:52});
 }else if(templateId==='concept'){
  text(content.headline,.5,.23,58,'title',0,{max:portrait?28:50,weight:800});
  if(portrait){
   text(content.cause,.5,.42,46,'label',.12,{plate:true,max:24});
   add({type:'arrow',x:.5,y:.53,width:.12,lineWidth:6,rotation:90,color:theme.accent},.36);
   text(content.effect,.5,.65,46,'label',.5,{plate:true,max:24});
  }else{
   text(content.cause,.25,.55,46,'label',.12,{plate:true,width:.34,max:23});
   add({type:'arrow',x:.5,y:.55,width:.11,lineWidth:6,color:theme.accent},.36);
   text(content.effect,.75,.55,46,'label',.5,{plate:true,width:.34,max:23});
  }
 }else if(templateId==='recap'){
  text(content.question,.5,.34,portrait?62:76,'title',0,{max:portrait?26:44,weight:800});
  bar(.5,.51,.14,.005,.43);
  text(content.answer,.5,.67,46,'label',.48,{plate:true,max:portrait?29:48});
 }else if(recipe.photo){
  // The selected source artwork is reused at its existing private asset ID.
  const y=portrait?.45:.48;
  add({type:'image',assetId:selected.engineData.assetId,x:portrait?.5:.32,y,width:portrait?.83:.52,height:portrait?.42:.69,styleRole:'portrait',visualStylePresetId:theme.id,styleOverrides:{image:{kind:'framed',borderColor:theme.accent,radius:24,shadowBlur:26}}});
  text(content.headline,portrait?.5:.76,portrait?.18:.36,portrait?58:60,'title',.08,{width:portrait?.78:.4,max:portrait?29:23,weight:800});
  text(content.source,portrait?.5:.76,portrait?.74:.68,32,'date',.36,{plate:true,width:portrait?.8:.39,color:theme.muted,max:portrait?36:26});
 }else{
  // Additive: original media, trim, overlays and audio remain untouched.
  text(content.headline,.5,portrait?.69:.74,portrait?43:52,'label',0,{plate:true,max:portrait?29:55});
  text(content.source,.5,portrait?.81:.88,30,'date',.2,{plate:true,color:theme.muted,max:portrait?35:62});
 }
 if(recipe.media)selected.overlays.push(...layers);
 else{
  const start=Math.max(0,...next.scenes.map(s=>s.startSeconds+s.durationSeconds));
  next.scenes.push({id:key(),name:recipe.name,startSeconds:start,durationSeconds:d,engineType:'graphic',engineData:{background:theme.bg},overlays:layers,visualStylePresetId:theme.id,styleOverrides:{ornament:{opacity:.42},plate:{enabled:false}}});
 }
 return validateManifest(next,{mapAssets});
}
