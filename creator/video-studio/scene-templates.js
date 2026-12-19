import {directions,subjectOf} from './creative-direction.js';
import {getStylePreset} from './style-presets.js';
import {studies,composeStudy} from './motion-studies.js';
// Native, deterministic scene recipes. No model call or external media fetch.
// All output is ordinary editable Studio layers, not a separate renderer.
import {validateManifest} from './model.js?v=2026120607';

export const SCENE_TEMPLATES=Object.freeze([
 ...studies,
 {id:'headline',name:'News / headline',group:'Editorial',fields:[['headline','Headline',84],['source','Source / date',70]],seconds:5},
 {id:'impact',name:'Impact / key figure',group:'Campaign',fields:[['figure','Verified figure',22],['meaning','What it measures',80],['source','Source / reporting period',70]],seconds:5},
 {id:'action',name:'Awareness / call to action',group:'Campaign',fields:[['headline','Message',84],['action','Action / contact',78]],seconds:5},
 {id:'concept',name:'Concept / visual explanation',group:'Learn & AdiChimp',fields:[['headline','Concept',60],['cause','Cause / first idea',48],['effect','Effect / next idea',48]],seconds:7},
 {id:'recap',name:'Question / answer reveal',group:'Learn & AdiChimp',fields:[['question','Question',84],['answer','Answer',80]],seconds:7},
 {id:'photo-feature',name:'Framed photo / visual story',group:'Editorial & Campaign',fields:[['headline','Headline / subject',66],['source','Photo credit / context',72]],seconds:6,photo:true},
 {id:'media-label',name:'Footage / photo caption',group:'Editorial & Campaign',fields:[['headline','Caption',65],['source','Credit / context',68]],media:true}
].map(t=>Object.freeze({...t,fields:Object.freeze(t.fields.map(Object.freeze))})));

const THEMES={
 editorial:{name:'History / Archive',id:'history-archive-gold',kind:'corner-brackets',bg:'#09182b',fg:'#fff2d5',muted:'#e6d9bb',accent:'#efbe68',plate:'#17335b'},
 campaign:{name:'Campaign / NGO',id:'geography-field-atlas',kind:'none',bg:'#0a302e',fg:'#fff8e8',muted:'#cbe7dc',accent:'#ffb366',plate:'#113e39'},
 learn:{name:'Learn / Science',id:'science-signal-blueprint',kind:'technical-corners',bg:'#06152d',fg:'#effaff',muted:'#b9d9ee',accent:'#5ee8ff',plate:'#0d304b'},
 atlas:{name:'Geography / Atlas',id:'geography-field-atlas',kind:'survey-corners',bg:'#102932',fg:'#f6fff9',muted:'#c9dedc',accent:'#86ddcd',plate:'#113141'},
 finance:{name:'LIC / Finance',id:'finance-ledger-green',kind:'ledger-corners',bg:'#08241f',fg:'#fffdf3',muted:'#d2e3d5',accent:'#efcc81',plate:'#153933'}
};
export const TEMPLATE_THEMES=Object.freeze(Object.entries(THEMES).map(([id,t])=>Object.freeze({id,name:t.name})));
function chooseTheme(templateId,manifest,selected){
 const preset=manifest.visualStylePresetId||selected?.visualStylePresetId;
 if(!manifest.visualStylePresetId&&selected?.overlays?.some(l=>l.styleOverrides?.palette?.accent===THEMES.campaign.accent))return 'campaign';
 if(manifest.visualStylePresets?.some(p=>p.id===preset))return preset;
 const match=Object.keys(THEMES).find(k=>k!=='campaign'&&THEMES[k].id===preset);
 return match||directions[subjectOf(manifest,selected)]?.[2]||(/lic/i.test(manifest.brandPresetId||'')?'finance':
  ['concept','recap'].includes(templateId)?'learn':
  ['impact','action'].includes(templateId)?'campaign':'editorial');
}

export function applySceneTemplate(manifest,{templateId,themeId='auto',useCover=true,values={},duration,selectedId,mapAssets=[]}={}){
 const recipe=SCENE_TEMPLATES.find(t=>t.id===templateId);
 const chosen=themeId==='auto'?chooseTheme(templateId,manifest,manifest.scenes.find(s=>s.id===selectedId)):themeId;
 const saved=manifest.visualStylePresets?.some(p=>p.id===chosen)?getStylePreset(manifest,chosen):null;
 const t=saved?.tokens;
 const theme=t?{id:chosen,kind:t.ornament.kind,bg:t.palette.background,fg:t.palette.foreground,muted:t.palette.muted,
   accent:t.palette.accent,plate:t.palette.plate}:Object.hasOwn(THEMES,chosen)&&THEMES[chosen];
 if(!recipe||!theme)throw Error('Choose a valid template and visual theme.');
 const content={};
 for(const [key,label,max,fallback] of recipe.fields){
  const value=String(values[key]??fallback??'').trim().replace(/[\r\n]+/g,' ');
  if(!value||value.length>max)throw Error(label+' must be 1–'+max+' characters.');
  content[key]=value;
 }
 const next=structuredClone(manifest),selected=next.scenes.find(s=>s.id===selectedId);
 if(recipe.media&&(!selected||!['image','video'].includes(selected.engineType)))throw Error('Select an existing photo or video scene first.');
 if(recipe.photo&&selected?.engineType!=='image')throw Error('Select an existing image scene to reuse its artwork.');
 const d=recipe.media?selected.durationSeconds:Number(duration??recipe.seconds);
 if(!recipe.media&&(!Number.isFinite(d)||d<2||d>60))throw Error('Template duration must be 2–60 seconds.');
 if(recipe.study){composeStudy(next,recipe,content,d);return validateManifest(next,{mapAssets});}
 const layers=[],portrait=next.aspectRatio==='9:16';
 const key=()=>crypto.randomUUID();
 const cover=useCover&&!recipe.photo&&!recipe.media&&selected?.engineType==='image';
 const style={visualStylePresetId:theme.id};
 const ornament={kind:theme.kind};
 const palette={background:theme.bg,foreground:theme.fg,accent:theme.accent,plate:theme.plate};
 const add=(data,delay=0)=>{
  const at=delay*d,end=Math.min(at+Math.min(.46,d*.24),d),y=data.y;
  layers.push({id:key(),...data,startSeconds:at,keyframes:[
   {timeSeconds:at,opacity:0,y:y+(data.styleRole==='ornament'?0:.018),easing:'smooth'},
   {timeSeconds:end,opacity:1,y}]});
 };
 function text(value,y,size,role,delay,{x=.5,width=.78,color=theme.fg,plate=false,rows=2}={}){
  const family=/\p{Script=Devanagari}/u.test(value)?'Invincible Hindi':
   t?.typography.fontFamily||(chosen==='editorial'&&role!=='date'?'serif':'Invincible Sans');
  const weight=role==='date'?550:role==='title'||role==='number'?800:650;
  const context=globalThis.document?.createElement('canvas').getContext('2d');
  const limit=width*(portrait?1080:1920);
  function wrap(px){
   if(context)context.font=weight+' '+px+'px '+(family==='serif'?'serif':'"'+family+'", sans-serif');
   const measure=str=>context?context.measureText(str).width:str.length*px*.59;
   const lines=[];let line='';
   for(const word of value.split(' ')){
    const next=line?line+' '+word:word;
    if(measure(next)>limit&&line){lines.push(line);line=word;}else line=next;
   }
   if(line)lines.push(line);
   return {lines,width:Math.max(...lines.map(measure))};
  }
  let block=wrap(size);
  const height=(portrait?1920:1080)*({title:recipe.photo?.14:templateId==='concept'?.145:.25,number:.16,body:.145,label:.15,date:.116}[role]||.2);
  while(size>32&&(block.lines.length>rows||block.width>limit||block.lines.length*size*1.28>height)){size-=2;block=wrap(size);}
  if(block.lines.length>rows||block.width>limit*1.1)throw Error('Shorten the '+role+' for a readable fit.');
  add({...style,type:'text',text:block.lines.join('\n'),x,y,width,fontSize:size,fontFamily:family,fontWeight:weight,color,styleRole:role,
   styleOverrides:{palette,ornament:role==='date'?{kind:'none'}:ornament,plate:{enabled:plate,borderColor:theme.accent,borderWidth:2,radius:6,paddingX:36,paddingY:16,opacity:.97},typography:{uppercaseTitles:false}}},delay);
 }
 if(!recipe.photo&&!recipe.media){
  add({...style,type:'rectangle',styleRole:'ornament',x:.5,y:.5,width:1,height:1,color:theme.bg,styleOverrides:{ornament,palette}});
 }
 if(templateId==='headline'){
  text(content.headline,cover?(chosen==='finance'?.642:.565):.495,portrait?90:96,'title',.055,{rows:portrait?4:3});
  text(content.source,cover&&(chosen==='finance'||saved?.baseId===THEMES.finance.id)?.815:.734,40,'date',.25,{color:theme.accent,width:.72});
 }else if(templateId==='impact'){
  text(content.figure,portrait?.451:.415,portrait?184:155,'number',.05,{color:theme.accent,rows:1});
  text(content.meaning,.591,54,'body',.16,{rows:2});
  text(content.source,.752,38,'date',.32,{color:theme.muted,plate:false});
 }else if(templateId==='action'){
  text(content.headline,.49,portrait?88:94,'title',.05,{rows:portrait?4:3});
  text(content.action,.714,48,'label',.28,{color:theme.accent,plate:true,rows:3});
 }else if(templateId==='concept'){
  text(content.headline,portrait?.397:.427,62,'title',.045,{rows:2});
  const options={plate:true,width:portrait?.71:.32,rows:2};
  text(content.cause,portrait?.535:.665,48,'label',.14,{...options,x:portrait?.5:.272});
  add({type:'arrow',x:.5,y:portrait?.621:.665,width:portrait?.088:.075,lineWidth:5,rotation:portrait?90:0,color:theme.accent},.33);
  text(content.effect,portrait?.707:.665,48,'label',.47,{...options,x:portrait?.5:.728,color:theme.accent});
 }else if(templateId==='recap'){
  text(content.question,.466,portrait?74:72,'title',.04,{rows:portrait?4:3});
  text(content.answer,.702,50,'label',.46,{plate:true,color:theme.accent,rows:3});
 }else if(recipe.photo){
  add({...style,type:'image',assetId:selected.engineData.assetId,x:portrait?.5:.306,y:portrait?.37:.5,width:portrait?.82:.486,height:portrait?.48:.75,styleRole:'portrait',
   styleOverrides:{ornament,image:{kind:'framed',borderColor:theme.accent,borderWidth:4,radius:7,shadowBlur:28}}});
  const info={x:portrait?.5:.756,width:portrait?.77:.346,rows:3};
  text(content.headline,portrait?.676:.398,64,'title',.085,info);
  text(content.source,portrait?.805:.665,36,'date',.29,{...info,color:theme.accent});
 }else{
  text(content.headline,portrait?.663:.65,54,'label',0,{plate:true,width:.728,rows:3});
  text(content.source,portrait?.771:.812,36,'date',.18,{plate:true,color:theme.muted,width:.72});
 }
 if(recipe.media)selected.overlays.push(...layers);
 else{
  const start=Math.max(0,...next.scenes.map(s=>s.startSeconds+s.durationSeconds));
  next.scenes.push({id:key(),name:recipe.name,startSeconds:start,durationSeconds:d,engineType:'graphic',engineData:{background:theme.bg,...(cover?{backgroundStyle:'image',backgroundAssetId:selected.engineData.assetId,backgroundFit:'cover'}:{})},overlays:layers,visualStylePresetId:theme.id,styleOverrides:{ornament:{kind:'none'},plate:{enabled:false}}});
 }
 return validateManifest(next,{mapAssets});
}
