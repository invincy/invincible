// Rendered scenery is a static art asset. All sunlight, heating, flow and
// pressure comparisons remain live and come from the shared scientific state.
const TAU=Math.PI*2;
const blend=(a,b,t)=>a+(b-a)*t;
const cubic=(p,t)=>{const s=1-t;return{x:s*s*s*p[0].x+3*s*s*t*p[1].x+3*s*t*t*p[2].x+t*t*t*p[3].x,y:s*s*s*p[0].y+3*s*s*t*p[1].y+3*s*t*t*p[2].y+t*t*t*p[3].y};};
const tangent=(p,t)=>{const s=1-t;return{x:3*s*s*(p[1].x-p[0].x)+6*s*t*(p[2].x-p[1].x)+3*t*t*(p[3].x-p[2].x),y:3*s*s*(p[1].y-p[0].y)+6*s*t*(p[2].y-p[1].y)+3*t*t*(p[3].y-p[2].y)};};
export function mountCirculationScene(host){
 host.innerHTML=`<div class="coastal-scene" role="img" aria-label="A rendered coast with live atmospheric circulation"><picture><source media="(orientation:portrait)" srcset="./geography/images/coastal-portrait-v2.webp"><img class="coast-art" src="./geography/images/coastal-landscape-v2.webp" alt="" fetchpriority="high"></picture><canvas aria-hidden="true"></canvas><div class="scene-label warm-label" data-label="warm" aria-hidden="true"><span>Warm land</span><i></i></div><div class="scene-label cool-label" data-label="cool" aria-hidden="true"><span>Cooler sea</span><i></i></div><div class="scene-label flow-label" data-label="flow" aria-hidden="true"><span>Airflow</span><i></i></div><div class="pressure-layer" hidden aria-hidden="true"><span class="pressure-badge" data-pressure="upper-warm"></span><span class="pressure-badge" data-pressure="upper-cool"></span><span class="pressure-badge" data-pressure="lower-warm"></span><span class="pressure-badge" data-pressure="lower-cool"></span><span class="same-height">Compare at the same height</span></div></div>`;
 const root=host.firstElementChild,image=root.querySelector('img'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),$=s=>root.querySelector(s);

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
 // A side view of successive crests. Breaking waves stir heat down into
 // the water, while the sand is heated mainly near its surface.
 function drawSwell(time,u,ground){
  const sat=x=>Math.max(0,Math.min(1,x)),mix=sat((u-.57)*6);
  const left=width*(height>width?.47:.43),w=width-left;
  ctx.save();
  ctx.globalAlpha=sat((u-.06)*6)*sat((1-u)*10);
  const still=ground+height*.005;
  const fill=ctx.createLinearGradient(0,still-height*.05,0,height);
  fill.addColorStop(0,'#8de8f0');fill.addColorStop(.22,'#1687ae');fill.addColorStop(1,'#03264c');
  const phase=q=>q*17+time*2.1;
  const y=q=>still-height*(.005+.028*mix)*Math.min(1,q*6)*
   (Math.sin(phase(q))+.36*Math.sin(phase(q)*2-.7)+.18*Math.cos(q*37+time*3));
  const contour=()=>{ctx.beginPath();for(let j=0;j<=220;j++){const q=j/220;ctx.lineTo(left+w*q,y(q));}};
  contour();ctx.lineTo(width,height);ctx.lineTo(left-w*.3,height);
  ctx.quadraticCurveTo(left+w*.14,still+height*.08,left,still);ctx.closePath();
  ctx.fillStyle=fill;ctx.fill();ctx.save();ctx.clip();
  const depth=height*(.022+.135*mix);
  const heat=ctx.createLinearGradient(0,still-height*.025,0,still+depth);
  heat.addColorStop(0,'#ffbd69b0');heat.addColorStop(1,'#ffab4f00');
  ctx.fillStyle=heat;ctx.fillRect(left,still-height*.06,w,depth+height*.06);
  for(let j=0;j<165;j++){
   const q=(j*.618034)%1,a=phase(q)+j*.23,r=.28+.72*((j*37)%83)/83;
   const x=left+w*(q+.035*mix*r*Math.cos(a));
   const py=still+depth*(.5+.45*r*Math.sin(a));
   ctx.fillStyle=j%3?'#ffdf96':'#b4f9ff';ctx.beginPath();ctx.arc(x,py,1.1+j%3*.42,0,TAU);ctx.fill();
  }
  ctx.restore();contour();ctx.strokeStyle='#e1feff';ctx.lineWidth=2;ctx.stroke();
  for(let j=0;j<380;j++){
   const q=j/380,crest=Math.sin(phase(q));
   if(crest<.48)continue;
   const f=(j*13.37+time*1.3)%1;
   ctx.fillStyle='rgba(228,255,255,'+(.8*(1-f)*mix)+')';ctx.beginPath();
   ctx.arc(left+w*q-9*f,y(q)-height*.016*Math.sin(f*Math.PI)*crest,1+j%3,0,TAU);ctx.fill();
  }
  ctx.restore();
 }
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
  const k=state.stage,n=state.part,u=state.fraction;
  const guided=Boolean(state.focus),ramp=x=>Math.max(0,Math.min(1,x));
  if(guided){
   // Isolate each leg until it is explained. Keep the physical model intact.
   strengths.warm*=k===0?ramp((u-.67)*8):k===2?.12:k===3?.3:1;
   strengths.upper*=k===1?.42*ramp((u-.46)*10):k===4?ramp((u-.74)*9):k===5?1:0;
   strengths.surface*=k===3?ramp((u-.44)*9):k===4?.22:k===5?1:0;
   strengths.cool*=k===5?ramp((u-.30)*10):0;
  }
  for(let i=0;i<3;i++){
   const o=(i-1)*width*.025,dy=(i-1)*height*.018;
   streams([{x:warm+o,y:ground},{x:warm-width*.09+o,y:height*.60},{x:warm-width*.08+o,y:height*.39},{x:warm+width*.04+o,y:top+dy}],strengths.warm,time,'warm',i,options.reducedMotion);
   streams([{x:warm+width*.04+o,y:top+dy},{x:warm+width*.22,y:height*.12+dy},{x:cool-width*.12,y:height*.13+dy},{x:cool-width*.02+o,y:top+dy}],strengths.upper,time,'upper',i,options.reducedMotion);
   streams([{x:cool-width*.02+o,y:top+dy},{x:cool+width*.09+o,y:height*.41},{x:cool+width*.09+o,y:height*.65},{x:cool+o,y:ground+height*.02}],strengths.cool,time,'cool',i,options.reducedMotion);
   streams([{x:cool+o,y:ground+height*.02},{x:cool-width*.14,y:height*(height>width?.81:.86)+dy},{x:warm+width*.18,y:height*(height>width?.80:.84)+dy},{x:warm+o,y:ground}],strengths.surface,time,'surface',i,options.reducedMotion);
  }
  // The aloft recording explicitly refers to this equal-height comparison.
  // It is a visual teaching cue, independent of pressure-label visibility.
  if(guided&&k===4&&n>=2){ctx.save();ctx.strokeStyle='rgba(215,239,250,.62)';ctx.lineWidth=1;ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(warm,top);ctx.lineTo(cool,top);ctx.stroke();ctx.setLineDash([]);for(const x of [warm,cool]){ctx.beginPath();ctx.arc(x,top,4,0,TAU);ctx.stroke();}ctx.restore();}
  if(guided){
   ctx.save();
   if(k===0&&u>.16){
    // The same particles spread out before their centre rises.
    const expansion=ramp((u-.25)*3),rise=ramp((u-.66)*3);
    for(let j=0;j<42;j++){
     const a=j*2.4+time*.52,r=Math.sqrt(j/42);
     const x=warm+width*(.043+.056*expansion)*r*Math.cos(a);
     const y=ground-height*(.04+.09*expansion+.31*rise+(.025+.065*expansion)*r*Math.sin(a));
     ctx.fillStyle='#ffda91';ctx.beginPath();ctx.arc(x,y,2.3,0,TAU);ctx.fill();
    }
   }
   if(k===1&&n<3){
    const weight=1-state.redistribution*.62;
    ctx.lineWidth=2;ctx.strokeStyle='#ffe6b6';ctx.globalAlpha=.78;
    for(const dx of [-.047,0,.047]){
     const x=warm+width*(dx+.15),y=ground-height*.18;
     ctx.beginPath();ctx.moveTo(x,y-height*.19*weight);ctx.lineTo(x,y);ctx.lineTo(x-5,y-8);ctx.moveTo(x,y);ctx.lineTo(x+5,y-8);ctx.stroke();
    }
   }
   if(k===2)drawSwell(time,u,ground);
   if(k===5&&u>.56){
    // Follow one parcel clockwise around the four legs of the breeze.
    const t=ramp((u-.56)/.42)*4,j=Math.min(3,Math.floor(t)),f=t-j;
    const x=[warm,warm,cool,cool,warm],y=[ground,top,top,ground,ground];
    const bend=Math.sin(f*Math.PI);
    const px=blend(x[j],x[j+1],f)+[-.064,0,.064,0][j]*width*bend;
    const py=blend(y[j],y[j+1],f)+[0,-.073,0,.055][j]*height*bend;
    glow(px,py,23,23,'rgba(255,244,190,.9)',1);
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px,py,5,0,TAU);ctx.fill();
   }
   ctx.restore();
  }
  const pin=(element,x,y)=>{element.style.left=x+'px';element.style.top=y+'px';};
  pin($('[data-label=warm]'),warm,ground-height*.075);pin($('[data-label=cool]'),cool,ground-height*.04);pin($('[data-label=flow]'),warm+width*.13,height*.43);
  $('[data-label=warm] span').textContent=h>.005?'Warm land':'Land';$('[data-label=cool] span').textContent=h>.005?'Cooler sea':'Sea';
  $('[data-label=flow]').hidden=guided||h<.01;
  const pressure=guided?((k===1&&n===3)||k===3||(k===4&&n>=2)):state.showPressureLabels;$('.pressure-layer').hidden=!pressure;
  $('[data-label=warm]').hidden=pressure;$('[data-label=cool]').hidden=pressure||guided&&k<2;
  const compare=(a,b)=>Math.abs(a-b)<.02?'Equal pressure':a>b?'Higher pressure':'Lower pressure';
  const fields=[['upper-warm',state.derivedPressure.upper.warm,state.derivedPressure.upper.cool,warm,top],['upper-cool',state.derivedPressure.upper.cool,state.derivedPressure.upper.warm,cool,top],['lower-warm',state.derivedPressure.lower.warm,state.derivedPressure.lower.cool,warm,ground-height*.05],['lower-cool',state.derivedPressure.lower.cool,state.derivedPressure.lower.warm,cool,ground-height*.05]];
  for(const[name,a,b,x,y]of fields){const badge=$('[data-pressure='+name+']');badge.hidden=guided&&((k===4&&name.startsWith('lower'))||(k!==4&&name.startsWith('upper'))||(k===1&&name.endsWith('cool')));badge.textContent=compare(a,b);pin(badge,x,y);}
  $('.same-height').hidden=!!state.focus;pin($('.same-height'),(warm+cool)/2,top-height*.09);
  root.dataset.heating=h.toFixed(4);root.dataset.surfaceFlow=state.airflow.surface.toFixed(4);root.dataset.aloftFlow=state.airflow.aloft.toFixed(4);root.dataset.time=state.time.toFixed(4);
  root.setAttribute('aria-label',`Ground heating ${Math.round(h*100)} percent. ${h>.005?'Air rises over warmer land; the completed circulation returns cooler air from the sea.':'Equal temperatures with no organised circulation.'}`);
 }
 const observer=new ResizeObserver(resize);observer.observe(host);image.addEventListener('load',resize);resize();
 return{draw,root,resize,destroy(){disposed=true;observer.disconnect();image.removeEventListener('load',resize);host.replaceChildren();}};
}
