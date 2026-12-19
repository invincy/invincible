// Projected coastlines and graticules stay on the map. The paper is a fixed
// transparent sheet drawn before text, using a repeatable seed for export.
export function paperBase(style){
 style.layers[0].paint['background-color']='#94b4b2';
 style.sources.land.data=new URL('./history-data/paper-shore.geojson',import.meta.url).href;
 style.sources.waterways={type:'geojson',data:new URL('./history-data/paper-water.geojson',import.meta.url).href};
 const land=style.layers.find(l=>l.id==='land');
 land.paint['fill-color']='#eed6a1';
 const coast=(id,width,color,opacity)=>({id,type:'line',source:'land',
  layout:{'line-join':'round','line-cap':'round'},
  paint:{'line-width':width,'line-color':color,'line-opacity':opacity}});
 style.layers.splice(style.layers.indexOf(land),0,
  coast('shelf-outer',17,'#325955',.32),coast('shelf-gap',15,'#bad0bd',.95),
  coast('shelf-inner',10,'#345953',.52),coast('shelf-light',8,'#decc9c',1));
 style.layers.push(coast('ink-coast',1.5,'#483b26',.97));
 style.layers.push({id:'atlas-rivers',type:'line',source:'waterways',minzoom:2,
  paint:{'line-color':'#396772','line-opacity':.72,'line-width':['interpolate',['linear'],['zoom'],2,.55,5,1.35,8,2.1]}});
 const lines=[];
 for(let lon=-180;lon<180;lon+=5)lines.push([[lon,-85],[lon,85]]);
 for(let lat=-85;lat<=85;lat+=5)lines.push(Array.from({length:73},(_,i)=>[5*i-180,lat]));
 style.sources.graticule={type:'geojson',data:{type:'MultiLineString',coordinates:lines}};
 style.layers.push({id:'atlas-grid',type:'line',source:'graticule',paint:{'line-color':'#564b36','line-width':1,'line-opacity':.23,'line-dasharray':[5,3]}});
 return style;
}

let grain;
function stock(){
 if(grain)return grain;
 grain=document.createElement('canvas');grain.width=grain.height=512;
 const g=grain.getContext('2d'),pixels=g.createImageData(512,512);
 let state=9507;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<pixels.data.length;i+=4){
  const bright=random()>.55;
  pixels.data.set(bright?[255,242,194,random()*46]:[79,51,21,random()*44],i);
 }
 g.putImageData(pixels,0,0);
 for(let i=0;i<1300;i++){
  g.fillStyle='rgba(77,43,19,.11)';
  g.fillRect(random()*512,random()*512,random()*7,.7);
 }
 return grain;
}
export function drawPaper(ctx,width,height){
 ctx.save();
 const u=Math.min(width,height)/1080,w=width/u,h=height/u;
 ctx.scale(u,u);
 ctx.fillStyle=ctx.createPattern(stock(),'repeat');ctx.fillRect(0,0,w,h);
 for(const [x,y,r] of [[0,0,620],[w,h,780],[w,0,420],[0,h,470],[w*.32,h*.65,290]]){
  const wash=ctx.createRadialGradient(x,y,0,x,y,r);
  wash.addColorStop(0,'#75431a35');wash.addColorStop(1,'#75431a00');
  ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 ctx.strokeStyle='#503e2ac9';
 for(const pad of [12,19]){
  ctx.lineWidth=pad===12?3:1;
  ctx.strokeRect(pad,pad,w-2*pad,h-2*pad);
 }
 for(const x of [16,w-16])for(const y of [16,h-16]){
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
  ctx.fillStyle='#66401f';ctx.fillRect(-7,-7,14,14);
  ctx.fillStyle='#f3d69e';ctx.fillRect(-3,-3,6,6);ctx.restore();
 }
 ctx.restore();
}
export function paperPresentation(p){
 if(!p)return p;
 return {...p,cardRadius:4,cardColor:'#332e28',textColor:'#fff1ce',accentColor:'#deb968',cardOpacity:.96,
  fontFamily:'Georgia, serif',uppercase:false,letterSpacing:.45};
}
