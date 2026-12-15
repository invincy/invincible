// Shared deterministic Watch and native MP4 scene. The Explore mode retains
// the interactive hydrostatic model. All pressure symbols compare equal heights.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
const warm='#ffbc75',cool='#75e4ff',white='#f4faff';
const cues={
 river:[0,.16,.56,.80],rise:[0,.15,.37,.55,.72,.89],
 sea:[0,.15,.34,.51,.71,.93],breeze:[0,.30,.78],
 upper:[0,.20,.43,.70,.87],loop:[0,.34,.48,.60,.72,.86],earth:[0,.30,.62]};
const shortCues={river:[0,.12,.42,.68],rise:[0,.12,.35,.50,.69,.84],sea:[0,.02,.04,.31,.72,.84],breeze:[0,0,.66],upper:[0,0,.19,.53,.65],loop:[0,.05,.12,.35,.57,.72],earth:[0,.15,.40]};
export function windState(id,u,short=false){
 const q=(short?shortCues:cues)[id]||[0],rev=(i)=>smooth((u-q[i])*18);
 const s={id,u,heat:1,rise:1,out:0,surface:0,sink:0,lowerL:0,lowerH:0,upper:0,earth:0};
 if(id==='river'){s.heat=s.rise=0;}
 if(id==='rise'){s.heat=rev(1);s.rise=rev(3);s.out=.24*rev(4);s.lowerL=rev(5);}
 if(id==='sea'){s.out=.24;s.lowerL=1;s.lowerH=rev(5);}
 if(id==='breeze'){s.out=.24;s.lowerL=s.lowerH=1;s.surface=rev(1);}
 if(id==='upper'){s.lowerL=s.lowerH=s.surface=1;s.upper=rev(3);s.out=mix(.24,1,rev(4));}
 if(id==='loop'){s.lowerL=s.lowerH=s.surface=s.upper=s.out=1;s.sink=rev(0);}
 if(id==='earth'){s.lowerL=s.lowerH=s.surface=s.upper=s.out=s.sink=1;s.earth=rev(2);}
 return s;
}
export function drawWind(ctx,W,H,assets,id,u,time,short=false){
 const s=windState(id,u,short),portrait=H>W,unit=Math.min(W/1080,H/720),size=Math.min(W,H);
 const q=(short?shortCues:cues)[id]||[0];
 const ramp=(n,w=12)=>smooth((u-q[n])*w);
 const text=(str,x,y,px=30,col=white,alpha=1)=>{if(alpha<.005)return;ctx.save();ctx.globalAlpha=alpha;ctx.font='600 '+Math.round(px*unit*(portrait?1.18:1))+'px Lato, Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#001523';ctx.shadowBlur=3*unit;ctx.lineWidth=2.2*unit;ctx.strokeStyle='#041628aa';ctx.strokeText(str,x,y);ctx.fillStyle=col;ctx.fillText(str,x,y);ctx.restore();};
 const cover=(im,z=1,fx=.5,fy=.5)=>{const a=Math.max(W/im.width,H/im.height)*z,w=im.width*a,h=im.height*a;ctx.drawImage(im,(W-w)*fx,(H-h)*fy,w,h);};
 function glow(x,y,rx,ry,col,a){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'#00000000');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.restore()}
 const dot=(x,y,r,color,a=1)=>{ctx.save();ctx.globalAlpha=a;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.restore()};
 const poly=(pts,col,w=2,a=1)=>{ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore()};
 const cubic=(p,t)=>{let b=1-t;return [0,1].map(i=>b*b*b*p[0][i]+3*b*b*t*p[1][i]+3*b*t*t*p[2][i]+t*t*t*p[3][i])};
 function stream(path,col,a,extent=1,arrows=true){
  if(a<.003)return;let pts=Array.from({length:51},(_,i)=>cubic(path,i/50*extent));
  poly(pts,col,11*unit,.12*a);poly(pts,col,3.2*unit,.78*a);
  for(let i=0;i<9;i++){let t=(i/9+time*.18)%1;if(t>extent)continue;const p=cubic(path,t),v=cubic(path,Math.min(1,t+.007));dot(...p,2.2*unit,col,a*Math.sin(Math.PI*t));
   if(arrows&&i%3===0){const angle=Math.atan2(v[1]-p[1],v[0]-p[0]),d=22*unit;poly([[p[0]-d*Math.cos(angle-.5),p[1]-d*Math.sin(angle-.5)],p,[p[0]-d*Math.cos(angle+.5),p[1]-d*Math.sin(angle+.5)]],col,4*unit,a*Math.sin(Math.PI*t));}}
 }
 ctx.fillStyle='#06182b';ctx.fillRect(0,0,W,H);
 if(id==='river'){
  cover(assets.river,1.03+.13*smooth(u),portrait?.53:.48,.55);
  // Water glints follow the waterfall; the camera moves down its valley.
  const z=1.03+.13*smooth(u),im=assets.river,a=Math.max(W/im.width,H/im.height)*z,ox=(W-im.width*a)*(portrait?.53:.48),oy=(H-im.height*a)*.55;
  for(let i=0;i<15;i++){let f=(time*.65+i/15)%1;dot(ox+im.width*a*(.341+.009*Math.sin(i*5)+f*.008),oy+im.height*a*(.50+.105*f),1.4*unit,'#f3fbff',.4*Math.sin(Math.PI*f));}
  let sky=ramp(2)*.35;ctx.fillStyle='rgba(4,22,40,'+sky+')';ctx.fillRect(0,0,W,H);
  text('Why does wind blow?',W*.5,H*(portrait?.16:.14),45,white,1-ramp(1));
  text('High Pressure to Low Pressure',W*.5,H*.20,portrait?30:39,white,ramp(3));
  return;
 }
 const land=W*(portrait?.25:.29),sea=W*(portrait?.76:.76),g=H*(portrait?.72:.73),top=H*(portrait?.23:.27);
 cover(portrait?assets.portrait:assets.coast);
 const sky=ctx.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,'#041d37aa');sky.addColorStop(1,'#041d3700');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H*.7);
 // Sunlight is an overlay, and therefore can be turned off in Explore.
 let sx=W*.15,sy=H*.15,rad=size*.034;
 glow(sx,sy,rad*4,rad*4,'#ffd681',.33*s.heat);
 dot(sx,sy,rad,'#ffe4a3',.92);
 for(let i=0;i<3;i++)poly([[sx+rad*(i-1)*.45,sy+rad],[land+(i-1)*W*.045,g]],'#ffd496',1.5*unit,.22*s.heat);
 glow(land,g,W*.17,H*.045,'#ff9e47',.75*s.heat);
 // A small set of neutral air tracers, followed by expansion and rising.
 for(let j=0;j<36;j++){let f=(j*.61803399)%1, a=j*2.39996+time*.14,
  spread=(.045+.032*s.heat)*W,up=s.rise*(.02+.26*f)*H;
  let x=land+spread*Math.sin(a)*(0.3+f), y=g-H*(.025+.12*f)-up;
  dot(x,y,(1.4+j%3*.45)*unit,s.heat>.4?warm:white,.38+.37*s.heat);}
 for(let j=0;j<26;j++){let f=(j*.61803399)%1;dot(sea+W*.115*Math.sin(j*2.4+time*.09),g-H*(.025+.24*f),1.8*unit,cool,.40);}
 const rising=[[land,g],[land-W*.07,H*.55],[land-W*.035,top+H*.07],[land,top]];
 const outbound=[[land,top],[land+W*.12,H*.17],[sea-W*.12,H*.17],[sea,top]];
 const sinking=[[sea,top],[sea+W*.08,H*.43],[sea+W*.06,H*.59],[sea,g]];
 const inbound=[[sea,g],[sea-W*.15,g+H*.015],[land+W*.13,g+H*.015],[land,g]];
 stream(rising,warm,s.rise);stream(outbound,warm,s.out<=.24?.36*s.out/.24:s.out,s.out<=.24?.32:1,s.out>.3);
 stream(sinking,cool,s.sink);stream(inbound,cool,s.surface);
 function badge(x,y,letter,col,alpha){if(alpha<.01)return;ctx.save();ctx.globalAlpha=alpha;dot(x,y,27*unit,'#051b2bd9');ctx.strokeStyle=col;ctx.lineWidth=2*unit;ctx.beginPath();ctx.arc(x,y,27*unit,0,TAU);ctx.stroke();text(letter,x,y,35,col);ctx.restore();}
 badge(land,g-H*.055,'L','#ff967f',s.lowerL);badge(sea,g-H*.055,'H',cool,s.lowerH);
 badge(land,top,'H',warm,s.upper);badge(sea,top,'L',cool,s.upper);
 if(s.upper>.01)poly([[land+32*unit,top],[sea-32*unit,top]],white,1.3*unit,.28*s.upper);
 if(id==='rise'&&u<q[3])text('Land heats up',land,g+H*.075,27,warm,ramp(1));
 if(id==='rise'&&s.lowerL>.01)text('Low Pressure',land,g+H*.073,27,white,s.lowerL);
 if(id==='sea'){
  // Show heat distribution in an illustrative water cutaway.
  let a=(1-ramp(5))*smooth((1-u)*15),x=W*.49,y=g+H*.035,w=W*.51,h=H*(portrait?.19:.20);
  ctx.save();ctx.globalAlpha=a;let water=ctx.createLinearGradient(0,y,0,y+h);water.addColorStop(0,'#299ebf');water.addColorStop(1,'#063869');ctx.fillStyle=water;ctx.fillRect(x,y,w,h);
  let deep=ramp(2),m=ramp(3);
  const heat=ctx.createLinearGradient(0,y,0,y+h*(.15+.85*m));heat.addColorStop(0,'#ffc37aa0');heat.addColorStop(1,'#ffbb5500');ctx.fillStyle=heat;ctx.fillRect(x,y,w,h);
  for(let i=0;i<5;i++)poly([[x+w*(i+.5)/5,y],[x+w*(i+.7)/5,y+h*(.15+.57*deep)]],warm,4*unit,.45*deep);
  const p=Array.from({length:70},(_,i)=>[x+w*i/69,y+H*.008*Math.sin(i*.25-time*3)]);poly(p,'#eafbff',2.5*unit,1);
  for(let j=0;j<40;j++){let f=(j*.618)%1,t=time*2+j*.7;dot(x+w*(.04+.92*f)+w*.025*Math.sin(t)*m,y+h*(.1+.65*m*(.5+.5*Math.cos(t))),2*unit,j%3?warm:cool,.75);}
  ctx.restore();let l=u<q[2]?'Water needs more heat':u<q[3]?'Sunlight penetrates':u<q[5]?'Waves mix the water':'';if(l)text(l,W*.73,y+h*.80,portrait?22:27,white,a);
 }
 if(id==='breeze')text('Sea Breeze',W*.5,g+H*.10,39,cool,ramp(2));
 if(id==='upper'&&s.upper>.1)text('Same height',W*.5,top-H*.06,25,white,s.upper);
 if(id==='loop')text('Circulation Loop',W*.5,H*.49,portrait?35:46,white,ramp(5));
 if(id==='earth'){
  const a=smooth((u-.10)*4);ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#030f20';ctx.fillRect(0,0,W,H);
  let R=size*(.38+.16*(1-s.earth)),cx=W*.5,cy=H*.48;
  // Pre-projected true NASA texture, with no invented wind paths.
  glow(cx,cy,R*1.3,R*1.3,'#237ebc',.43);ctx.drawImage(assets.globe,cx-R,cy-R,R*2,R*2);
  ctx.restore();text('Indian Monsoon',W*.5,H*.86,portrait?42:47,white,a);
 }
}
export function mountWindWatch(host){
 const canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;inset:0 0 auto;width:100%;height:calc(100% - 96px);display:block';canvas.setAttribute('aria-label','Illustrative animation of river, coastal heating, pressure and sea breeze');host.append(canvas);
 const files={river:'wind-river.webp',coast:'coastal-landscape-v2.webp',portrait:'coastal-portrait-v2.webp',globe:'wind-india-globe.webp'},assets={};let last,loaded=false;
 const ready=Promise.all(Object.entries(files).map(async([k,f])=>{const im=new Image();im.src=new URL('./images/'+f,import.meta.url).href;await im.decode();assets[k]=im;})).then(()=>{loaded=true;if(last)draw(...last);});
 function draw(id,u,time){last=[id,u,time];if(!loaded)return;const r=canvas.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}drawWind(canvas.getContext('2d'),w,h,assets,id,u,time);}
 const observer=new ResizeObserver(()=>{if(last)draw(...last)});observer.observe(host);
 return{canvas,ready,draw,destroy(){observer.disconnect();canvas.remove()}};
}
