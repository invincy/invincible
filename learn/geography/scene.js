// Rendered scenery is a static art asset. All sunlight, heating, flow and
// pressure comparisons remain live and come from the shared scientific state.
const TAU=Math.PI*2;
const blend=(a,b,t)=>a+(b-a)*t;
const cubic=(p,t)=>{const s=1-t;return{x:s*s*s*p[0].x+3*s*s*t*p[1].x+3*s*t*t*p[2].x+t*t*t*p[3].x,y:s*s*s*p[0].y+3*s*s*t*p[1].y+3*s*t*t*p[2].y+t*t*t*p[3].y};};
const tangent=(p,t)=>{const s=1-t;return{x:3*s*s*(p[1].x-p[0].x)+6*s*t*(p[2].x-p[1].x)+3*t*t*(p[3].x-p[2].x),y:3*s*s*(p[1].y-p[0].y)+6*s*t*(p[2].y-p[1].y)+3*t*t*(p[3].y-p[2].y)};};
export function mountCirculationScene(host){
 host.innerHTML=`<div class="coastal-scene" role="img" aria-label="A rendered coast with live atmospheric circulation"><picture><source media="(orientation:portrait)" srcset="./geography/images/coastal-portrait-v2.webp"><img class="coast-art" src="./geography/images/coastal-landscape-v2.webp" alt="" fetchpriority="high"></picture><canvas aria-hidden="true"></canvas><div class="scene-label warm-label" data-label="warm" aria-hidden="true"><span>Warm land</span><i></i></div><div class="scene-label cool-label" data-label="cool" aria-hidden="true"><span>Cooler sea</span><i></i></div><div class="scene-label flow-label" data-label="flow" aria-hidden="true"><span>Airflow</span><i></i></div><div class="pressure-layer" hidden aria-hidden="true"><span class="pressure-badge" data-pressure="upper-warm"></span><span class="pressure-badge" data-pressure="upper-cool"></span><span class="pressure-badge" data-pressure="lower-warm"></span><span class="pressure-badge" data-pressure="lower-cool"></span><span class="same-height">Compare at the same height</span></div></div>`;
 const root=host.firstElementChild,image=root.querySelector('img'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),$=s=>root.querySelector(s);
 const globe=new Image();globe.src=new URL('./images/earth-blue-marble.webp',import.meta.url);
 let width=1,height=1,dpr=1,last=null,disposed=false;
 function resize(){
  const bounds=host.getBoundingClientRect();width=Math.max(1,bounds.width);height=Math.max(1,bounds.height);
  dpr=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1800000/(width*height)));
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  if(last)draw(last.state,last.options);
 }
 function positions(){
  const iw=image.naturalWidth||1672,ih=image.naturalHeight||941,scale=Math.max(width/iw,height/ih),rendered=iw*scale,offset=(width-rendered)/2;
  const warm=Math.max(width*.19,Math.min(width*.34,offset+rendered*.30)),cool=Math.max(width*.72,Math.min(width*(height>width?.82:.84),offset+rendered*.80));
  return{warm,cool,ground:height*(height>width?.75:.77),top:height*.24};
 }
 function glow(x,y,rx,ry,color,alpha){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,130,40,0)');ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.restore();}
 function curve(path){ctx.beginPath();ctx.moveTo(path[0].x,path[0].y);ctx.bezierCurveTo(path[1].x,path[1].y,path[2].x,path[2].y,path[3].x,path[3].y);}
 function streams(path,strength,time,kind,index,reduced){
  if(strength<.005)return;
  const color=t=>kind==='upper'?`rgb(${Math.round(blend(255,93,t))},${Math.round(blend(174,196,t))},${Math.round(blend(92,241,t))})`:kind==='warm'?'#ffb568':'#78d0f5';
  const mid=kind==='warm'?'#fca361':'#69c9ee';
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=mid;ctx.globalAlpha=.10+.16*strength;ctx.lineWidth=8+7*strength;curve(path);ctx.stroke();
  ctx.globalAlpha=.16+.20*strength;ctx.lineWidth=1.2+strength;curve(path);ctx.stroke();
  const arrows=width<500?3:4,dots=width<500?7:10;
  for(let i=0;i<arrows;i++){
   const t=(i/arrows+(reduced?0:time*(.022+.027*strength))+index*.11)%1,p=cubic(path,t),v=tangent(path,t),length=(width<500?16:28)*( .70+.45*strength),wing=length*.33;
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(v.y,v.x));ctx.strokeStyle=color(t);ctx.globalAlpha=(.42+.48*strength)*Math.sin(Math.PI*Math.max(.04,Math.min(.96,t)));ctx.lineWidth=width<500?2.3:3.8;
   ctx.beginPath();ctx.moveTo(-length,0);ctx.lineTo(0,0);ctx.lineTo(-wing,-wing);ctx.moveTo(0,0);ctx.lineTo(-wing,wing);ctx.stroke();ctx.restore();
  }
  for(let i=0;i<dots;i++){
   const t=(i/dots+(reduced?0:time*(.028+.033*strength))+index*.17)%1,p=cubic(path,t);
   ctx.fillStyle=color(t);ctx.globalAlpha=(.12+.45*strength)*Math.sin(Math.PI*t);ctx.beginPath();ctx.arc(p.x,p.y,(width<500?1:1.4)+(i%3)*.35,0,TAU);ctx.fill();
  }
  ctx.restore();
 }
 function draw(state,options={}){
  if(disposed)return;last={state,options};const{warm,cool,ground,top}=positions(),h=state.heating,time=options.reducedMotion?0:state.time;
  ctx.clearRect(0,0,width,height);
  // Live sunlight, rather than an arrow/text baked into the scene artwork.
  const sx=width*.14,sy=height*.19,sr=Math.max(25,Math.min(52,width*.035));
  glow(sx,sy,sr*3.4,sr*3.4,'rgba(255,183,75,.68)',.15+.75*h);
  ctx.save();ctx.globalAlpha=.65+.35*h;
  for(let i=0;i<3;i++){const ray=ctx.createLinearGradient(sx,sy,warm,ground);ray.addColorStop(0,'rgba(255,210,137,.16)');ray.addColorStop(1,'rgba(255,183,82,0)');ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(sx-sr*.4+i*sr*.3,sy);ctx.lineTo(warm-width*.13+i*width*.06,ground);ctx.lineTo(warm-width*.02+i*width*.06,ground);ctx.closePath();ctx.fill();}
  const sun=ctx.createRadialGradient(sx-sr*.25,sy-sr*.25,1,sx,sy,sr);sun.addColorStop(0,'#fff2b1');sun.addColorStop(.55,'#ffd178');sun.addColorStop(1,'#efa24b');ctx.fillStyle=sun;ctx.beginPath();ctx.arc(sx,sy,sr,0,TAU);ctx.fill();ctx.restore();
  ctx.save();ctx.globalCompositeOperation='screen';glow(warm,ground,width*.13,height*.035,'rgba(255,141,42,.95)',h*.8);glow(warm,ground,width*.07,height*.012,'rgba(255,208,115,.9)',h*.85);ctx.restore();
  const strengths={warm:h,upper:state.airflow.aloft,cool:state.airflow.surface,surface:state.airflow.surface};
  if(state.stage<1)strengths.warm=0;if(state.stage<2)strengths.upper=0;if(state.stage<3)strengths.surface=0;if(state.stage<4)strengths.cool=0;
  for(let i=0;i<3;i++){
   const o=(i-1)*width*.025,dy=(i-1)*height*.018;
   streams([{x:warm+o,y:ground},{x:warm-width*.09+o,y:height*.60},{x:warm-width*.08+o,y:height*.39},{x:warm+width*.04+o,y:top+dy}],strengths.warm,time,'warm',i,options.reducedMotion);
   streams([{x:warm+width*.04+o,y:top+dy},{x:warm+width*.22,y:height*.12+dy},{x:cool-width*.12,y:height*.13+dy},{x:cool-width*.02+o,y:top+dy}],strengths.upper,time,'upper',i,options.reducedMotion);
   streams([{x:cool-width*.02+o,y:top+dy},{x:cool+width*.09+o,y:height*.41},{x:cool+width*.09+o,y:height*.65},{x:cool+o,y:ground+height*.02}],strengths.cool,time,'cool',i,options.reducedMotion);
   streams([{x:cool+o,y:ground+height*.02},{x:cool-width*.14,y:height*(height>width?.81:.86)+dy},{x:warm+width*.18,y:height*(height>width?.80:.84)+dy},{x:warm+o,y:ground}],strengths.surface,time,'surface',i,options.reducedMotion);
  }
  // The aloft recording explicitly refers to this equal-height comparison.
  // It is a visual teaching cue, independent of pressure-label visibility.
  if(state.stage===2){ctx.save();ctx.strokeStyle='rgba(215,239,250,.62)';ctx.lineWidth=1;ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(warm,top);ctx.lineTo(cool,top);ctx.stroke();ctx.setLineDash([]);for(const x of [warm,cool]){ctx.beginPath();ctx.arc(x,top,4,0,TAU);ctx.stroke();}ctx.restore();}
  if(state.focus){
   const k=state.stage,n=state.part;
   ctx.save();
   if(k===0||k===1){
    // Mixing below the sea surface and expanding parcels above land.
    for(let j=0;j<36;j++){
     const a=j*2.4+time*.9,r=Math.sqrt(j/36);
     const water=k===0,spread=water?1:1+Math.min(1,state.fraction*2);
     const x=(water?cool:warm)+width*.086*spread*r*Math.cos(a);
     const y=water?ground+height*(.055+.045*r*Math.sin(a)):ground-height*(.16+.28*state.fraction+.063*spread*r*Math.sin(a));
     ctx.fillStyle=water?'#9de9ff':'#ffd188';ctx.beginPath();ctx.arc(x,y,2,0,TAU);ctx.fill();
    }
   }
   if(k===5&&n===2){
    // Shorter arrows nearest the rough surface.
    for(let j=0;j<3;j++){
     const x=width*.61,y=height*(.65-j*.057),end=x-width*(.07+.045*j)*(.95+.05*Math.sin(time*4));
     ctx.strokeStyle='#c6f4ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(end,y);ctx.lineTo(end+7,y-5);ctx.moveTo(end,y);ctx.lineTo(end+7,y+5);ctx.stroke();
    }
   }
   if(k===5&&n===3&&globe.naturalWidth){
    const r=Math.min(width,height)*.122;
    ctx.translate(width/2,height*.45);ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle='#10385c';ctx.fill();ctx.clip();ctx.drawImage(globe,-r-((time*.19)%1)*2*r,-r,4*r,2*r);ctx.drawImage(globe,3*r-((time*.19)%1)*2*r,-r,4*r,2*r);
   }
   ctx.restore();
  }
  const pin=(element,x,y)=>{element.style.left=x+'px';element.style.top=y+'px';};
  pin($('[data-label=warm]'),warm,ground-height*.075);pin($('[data-label=cool]'),cool,ground-height*.04);pin($('[data-label=flow]'),warm+width*.13,height*.43);
  $('[data-label=warm] span').textContent=h>.005?'Warm land':'Land';$('[data-label=cool] span').textContent=h>.005?'Cooler sea':'Sea';
  $('[data-label=flow]').hidden=h<.01;const pressure=state.showPressureLabels||state.focus&&(state.stage===2||state.stage===3);$('.pressure-layer').hidden=!pressure;
  $('[data-label=warm]').hidden=pressure;$('[data-label=cool]').hidden=pressure;
  const compare=(a,b)=>Math.abs(a-b)<.02?'Equal pressure':a>b?'Higher pressure':'Lower pressure';
  const fields=[['upper-warm',state.derivedPressure.upper.warm,state.derivedPressure.upper.cool,warm,top],['upper-cool',state.derivedPressure.upper.cool,state.derivedPressure.upper.warm,cool,top],['lower-warm',state.derivedPressure.lower.warm,state.derivedPressure.lower.cool,warm,ground-height*.05],['lower-cool',state.derivedPressure.lower.cool,state.derivedPressure.lower.warm,cool,ground-height*.05]];
  for(const[name,a,b,x,y]of fields){const badge=$('[data-pressure='+name+']');badge.hidden=!!state.focus&&((state.stage===2&&name.startsWith('lower'))||(state.stage===3&&name.startsWith('upper')));badge.textContent=compare(a,b);pin(badge,x,y);}
  $('.same-height').hidden=!!state.focus;pin($('.same-height'),(warm+cool)/2,top-height*.09);
  root.dataset.heating=h.toFixed(4);root.dataset.surfaceFlow=state.airflow.surface.toFixed(4);root.dataset.aloftFlow=state.airflow.aloft.toFixed(4);root.dataset.time=state.time.toFixed(4);
  root.setAttribute('aria-label',`Ground heating ${Math.round(h*100)} percent. ${h>.005?'Air rises over warmer land; the completed circulation returns cooler air from the sea.':'Equal temperatures with no organised circulation.'}`);
 }
 const observer=new ResizeObserver(resize);observer.observe(host);image.addEventListener('load',resize);resize();
 return{draw,root,resize,destroy(){disposed=true;observer.disconnect();image.removeEventListener('load',resize);host.replaceChildren();}};
}
