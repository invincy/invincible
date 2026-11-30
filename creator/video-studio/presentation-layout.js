// Compile a same-origin presentation's styled geometry into native Canvas/SVG
// drawing operations. No screenshots, screen recording, foreignObject or pixel
// reads from the browser surface. The presentation owns layout and animation.
const split=value=>{let depth=0,start=0,out=[];for(let i=0;i<value.length;i++){if(value[i]==='(')depth++;if(value[i]===')')depth--;if(value[i]===','&&!depth){out.push(value.slice(start,i).trim());start=i+1;}}out.push(value.slice(start).trim());return out;};
const transparent=c=>!c||c==='transparent'||/rgba\([^)]*,\s*0\)$/.test(c);
const num=v=>parseFloat(v)||0;
function rounded(ctx,r,radius){ctx.beginPath();ctx.roundRect(r.x,r.y,Math.max(0,r.width),Math.max(0,r.height),Math.min(radius,r.width/2,r.height/2));}
function gradient(ctx,value,r){
 const radial=value.startsWith('radial'),parts=split(value.slice(value.indexOf('(')+1,-1));let direction=parts[0],stops=parts;
 if(!/^(#|rgb|hsl|transparent|[a-z]+\s+\d)/i.test(direction)||/^(to |at |circle|ellipse|-?\d+(?:\.\d+)?deg)/.test(direction))stops=parts.slice(1);else direction='';
 let g;
 if(radial){const at=direction.match(/at\s+([\d.]+)%\s+([\d.]+)%/),x=r.x+r.width*(at?+at[1]/100:.5),y=r.y+r.height*(at?+at[2]/100:.5),dx=Math.max(x-r.x,r.x+r.width-x),dy=Math.max(y-r.y,r.y+r.height-y);if(direction.includes('circle'))g=ctx.createRadialGradient(x,y,0,x,y,Math.hypot(dx,dy));else{ctx.save();ctx.translate(x,y);ctx.scale(Math.max(1,dx*Math.SQRT2),Math.max(1,dy*Math.SQRT2));g=ctx.createRadialGradient(0,0,0,0,0,1);ctx.restore();}}
 else{let angle=180;if(direction.includes('deg'))angle=num(direction);else if(direction.includes('right'))angle=direction.includes('bottom')?135:90;else if(direction.includes('top'))angle=0;else if(direction.includes('left'))angle=270;const a=angle*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a),length=Math.abs(r.width*dx)+Math.abs(r.height*dy),cx=r.x+r.width/2,cy=r.y+r.height/2;g=ctx.createLinearGradient(cx-dx*length/2,cy-dy*length/2,cx+dx*length/2,cy+dy*length/2);}
 let previous=0;stops.forEach((stop,i)=>{const m=stop.match(/^(.*?)(?:\s+([\d.]+)(%|px))?$/),color=m[1],position=m[2]===undefined?i/Math.max(1,stops.length-1):+m[2]/(m[3]==='%'?100:Math.max(r.width,r.height));const offset=Math.max(previous,Math.min(1,position));try{g.addColorStop(offset,color);}catch{g.addColorStop(offset,'transparent');}previous=offset;});return g;
}
function shadow(ctx,value){if(!value||value==='none')return;const item=split(value).find(v=>!v.includes('inset'));if(!item)return;const color=item.match(/rgba?\([^)]*\)|#[\da-f]+/i)?.[0]||'#000000',lengths=item.replace(color,'').match(/-?[\d.]+px/g)||[];ctx.shadowColor=color;const scale=Math.hypot(ctx.getTransform().a,ctx.getTransform().b);ctx.shadowOffsetX=num(lengths[0])*scale;ctx.shadowOffsetY=num(lengths[1])*scale;ctx.shadowBlur=num(lengths[2])*scale;}
const svgProperties=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-dasharray','stroke-dashoffset','stroke-linecap','stroke-linejoin','opacity','visibility','font-family','font-size','font-weight','letter-spacing','text-anchor','dominant-baseline','filter','clip-path','transform','transform-origin','paint-order','stop-color','stop-opacity','width','height','x','y','r','rx','ry','cx','cy'];
export async function createPresentationPainter(root,{exclude=()=>false}={}){
 const doc=root.ownerDocument,win=doc.defaultView,images=new Map(),svgImages=new Map(),masks=new WeakMap(),textRuns=new WeakMap();let destroyed=false;
 async function image(url){if(images.has(url))return images.get(url);const promise=(async()=>{const im=new win.Image();im.crossOrigin='anonymous';im.src=url;await im.decode();return im;})();images.set(url,promise);return promise;}
 const relative=(el,origin)=>{const b=el.getBoundingClientRect();return{x:b.x-origin.x,y:b.y-origin.y,width:b.width,height:b.height};};
 async function svgImage(el,ratio){
  const copy=el.cloneNode(true),originals=[el,...el.querySelectorAll('*')],copies=[copy,...copy.querySelectorAll('*')];
  originals.forEach((node,i)=>{const style=win.getComputedStyle(node);for(const key of svgProperties){let value=style.getPropertyValue(key);value=value.replace(/url\(["']?[^)]*#([^"')]+)["']?\)/g,'url(#$1)');if(value&&value!=='auto')copies[i].style.setProperty(key,value);}copies[i].style.animation='none';copies[i].style.transition='none';});
  copy.setAttribute('xmlns','http://www.w3.org/2000/svg');const box=el.getBoundingClientRect();copy.setAttribute('width',String(box.width*ratio));copy.setAttribute('height',String(box.height*ratio));copy.style.width=box.width*ratio+'px';copy.style.height=box.height*ratio+'px';copy.style.transform='none';copy.style.opacity='1';
  const source=new win.XMLSerializer().serializeToString(copy);const key=el;const cached=svgImages.get(key);if(cached?.source===source)return cached.image;
  const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));try{const im=new win.Image();im.src=url;await im.decode();const bitmap=await createImageBitmap(im);cached?.image.close?.();svgImages.set(key,{source,image:bitmap});return bitmap;}finally{URL.revokeObjectURL(url);}
 }
 function backgrounds(ctx,s,r){
  const radius=num(s.borderTopLeftRadius);shadow(ctx,s.boxShadow);
  if(!transparent(s.backgroundColor)){ctx.fillStyle=s.backgroundColor;rounded(ctx,r,radius);ctx.fill();}
  ctx.shadowColor='transparent';
  if(s.backgroundClip!=='text'&&s.webkitBackgroundClip!=='text'&&s.backgroundImage!=='none')for(const layer of split(s.backgroundImage).reverse())if(/^(linear|radial)-gradient/.test(layer)){ctx.fillStyle=gradient(ctx,layer,r);rounded(ctx,r,radius);ctx.fill();}
  const width=num(s.borderTopWidth);if(width&&!transparent(s.borderTopColor)&&s.borderTopStyle!=='none'){
   ctx.lineWidth=width;ctx.strokeStyle=s.borderTopColor;
   if(['Right','Bottom','Left'].every(side=>num(s['border'+side+'Width'])===width)){rounded(ctx,{x:r.x+width/2,y:r.y+width/2,width:r.width-width,height:r.height-width},Math.max(0,radius-width/2));ctx.stroke();}
   else{ctx.beginPath();if(s.borderTopLeftRadius.endsWith('%'))ctx.ellipse(r.x+r.width/2,r.y+r.height/2,r.width/2,r.height/2,0,Math.PI,2*Math.PI);else{ctx.moveTo(r.x,r.y+width/2);ctx.lineTo(r.x+r.width,r.y+width/2);}ctx.stroke();}
  }
 }
 function text(ctx,node,s,origin){
  if(!node.textContent.trim()||transparent(s.color)&&s.backgroundImage==='none')return;
  const box=node.parentElement.getBoundingClientRect(),key=[node.textContent,s.font,s.letterSpacing,box.x,box.y,box.width,box.height].join('|');let cached=textRuns.get(node),lines=cached?.key===key?cached.lines:null;
  if(!lines){const range=doc.createRange();lines=[];let current=null;
   // Native Range wrapping keeps Hindi shaping and complete font runs intact.
   for(let i=0;i<node.length;i++){range.setStart(node,i);range.setEnd(node,i+1);const b=range.getBoundingClientRect();if(!b.height)continue;if(!b.width){if(current)current.value+=node.textContent[i];continue;}if(!current||Math.abs(current.top-b.top)>1){current={top:b.top,left:b.left,height:b.height,value:''};lines.push(current);}current.value+=node.textContent[i];}range.detach();textRuns.set(node,{key,lines});
  }
  ctx.save();ctx.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;ctx.textAlign='left';ctx.textBaseline='alphabetic';if('letterSpacing'in ctx)ctx.letterSpacing=s.letterSpacing==='normal'?'0px':s.letterSpacing;
  const m=ctx.measureText('Hg'),ascent=m.fontBoundingBoxAscent??num(s.fontSize)*.8,descent=m.fontBoundingBoxDescent??num(s.fontSize)*.2;
  const parentBox=relative(node.parentElement,origin);ctx.fillStyle=(s.backgroundClip==='text'||s.webkitBackgroundClip==='text')&&s.backgroundImage!=='none'?gradient(ctx,split(s.backgroundImage)[0],parentBox):s.color;shadow(ctx,s.textShadow);
  for(const line of lines){let value=line.value;if(s.textTransform==='uppercase')value=value.toUpperCase();if(s.textTransform==='lowercase')value=value.toLowerCase();ctx.fillText(value,line.left-origin.x,line.top-origin.y+(line.height-ascent-descent)/2+ascent);}ctx.restore();
 }
 async function paint(ctx,el,origin){
  if(exclude(el))return;const s=win.getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return;const r=relative(el,origin);if(!r.width||!r.height)return;
  ctx.save();ctx.globalAlpha*=Number(s.opacity);if(s.mixBlendMode&&s.mixBlendMode!=='normal')ctx.globalCompositeOperation=s.mixBlendMode;
  if(s.filter&&s.filter!=='none'){const ratio=ctx.canvas.width/origin.width;ctx.filter=s.filter.replace(/(-?[\d.]+)px/g,(_,n)=>Number(n)*ratio+'px');}
  backgrounds(ctx,s,r);
  if(['hidden','clip','scroll','auto'].includes(s.overflowX)||['hidden','clip','scroll','auto'].includes(s.overflowY)){rounded(ctx,r,num(s.borderTopLeftRadius));ctx.clip();}
  if(el instanceof win.SVGElement){const im=await svgImage(el,ctx.canvas.width/origin.width);ctx.drawImage(im,r.x,r.y,r.width,r.height);ctx.restore();return;}
  if(el.tagName==='IMG'){
   const im=await image(el.currentSrc||el.src),fit=s.objectFit,scale=fit==='cover'?Math.max(r.width/im.width,r.height/im.height):fit==='contain'?Math.min(r.width/im.width,r.height/im.height):null;
   const w=scale===null?r.width:im.width*scale,h=scale===null?r.height:im.height*scale,positions=s.objectPosition.split(' '),position=(v,delta)=>v?.endsWith('%')?delta*num(v)/100:num(v),x=r.x+position(positions[0],r.width-w),y=r.y+position(positions[1],r.height-h);
   ctx.save();rounded(ctx,r,num(s.borderTopLeftRadius));ctx.clip();
   const ratio=ctx.canvas.width/origin.width,filter=ctx.filter,key=[el.currentSrc||el.src,r.width,r.height,s.objectFit,s.objectPosition,s.maskImage,filter,ratio].join('|');let cached=masks.get(el);
   if(!cached||cached.key!==key){const layer=cached?.canvas||doc.createElement('canvas'),mw=Math.max(1,Math.ceil(r.width*ratio)),mh=Math.max(1,Math.ceil(r.height*ratio));if(layer.width!==mw||layer.height!==mh){layer.width=mw;layer.height=mh;}const c=layer.getContext('2d');c.reset();c.scale(ratio,ratio);c.filter=filter;c.drawImage(im,x-r.x,y-r.y,w,h);c.filter='none';if(s.maskImage&&s.maskImage!=='none'){c.globalCompositeOperation='destination-in';c.fillStyle=gradient(c,s.maskImage,{x:0,y:0,width:r.width,height:r.height});c.fillRect(0,0,r.width,r.height);}cached={key,canvas:layer};masks.set(el,cached);}
   ctx.filter='none';ctx.drawImage(cached.canvas,r.x,r.y,r.width,r.height);ctx.restore();ctx.restore();return;
  }
  for(const pseudo of ['::before','::after']){const ps=win.getComputedStyle(el,pseudo);if(ps.content!=='none'&&ps.content!=='normal'&&ps.display!=='none'&&ps.position==='absolute'&&Number(ps.opacity)!==0){const auto=v=>v==='auto',px=(v,size)=>v.endsWith('%')?num(v)*size/100:num(v);const left=auto(ps.left)?0:px(ps.left,r.width),top=auto(ps.top)?0:px(ps.top,r.height),width=auto(ps.width)?r.width-left-(auto(ps.right)?0:px(ps.right,r.width)):px(ps.width,r.width),height=auto(ps.height)?r.height-top-(auto(ps.bottom)?0:px(ps.bottom,r.height)):px(ps.height,r.height);if(width>0&&height>0){ctx.save();ctx.globalAlpha*=Number(ps.opacity);if(ps.transform!=='none'){const m=new win.DOMMatrix(ps.transform),parts=ps.transformOrigin.split(' '),x=r.x+left+px(parts[0],width),y=r.y+top+px(parts[1],height);ctx.translate(x,y);ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);ctx.translate(-x,-y);}backgrounds(ctx,ps,{x:r.x+left,y:r.y+top,width,height});ctx.restore();}}}
  const children=[...el.childNodes],ordered=children.map((node,i)=>({node,i,z:node.nodeType===1?num(win.getComputedStyle(node).zIndex):0})).sort((a,b)=>a.z-b.z||a.i-b.i);
  for(const {node}of ordered){if(node.nodeType===3)text(ctx,node,s,origin);else if(node.nodeType===1)await paint(ctx,node,origin);}ctx.restore();
 }
 return {
  async draw(canvas){if(destroyed)throw new DOMException('Presentation painter closed','AbortError');const origin=root.getBoundingClientRect(),ctx=canvas.getContext('2d',{alpha:false});ctx.reset();ctx.fillStyle='#010814';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.scale(canvas.width/origin.width,canvas.height/origin.height);await paint(ctx,root,origin);},
  destroy(){destroyed=true;images.clear();for(const cached of svgImages.values())cached.image.close?.();svgImages.clear();}
 };
}
