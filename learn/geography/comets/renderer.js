import {clamp,mix,smooth,interval,TAU,orbitState,getBeat} from './model.js';
import {createGSAPFrameAdapter} from '../../../lic/shared/vendor/hyperframes-gsap.mjs';
const ink={white:'#f4f8ff',blue:'#8fdbff',dust:'#f6d7a6',warm:'#ffd58c',muted:'#a0b6ce'};
const rng=n=>{let x=(n*1664525+1013904223)>>>0;x^=x>>>16;x=Math.imul(x,2246822519);return ((x^(x>>>13))>>>0)/4294967296};
const stars=Array.from({length:270},(_,i)=>({x:rng(i*83+1),y:rng(i*73+3),r:.32+rng(i*13+7)*1.3,a:.19+rng(i*19+42)*.61}));
const path=(c,x,y,X,Y,color,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
const dot=(c,x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
const rad=(c,x,y,r,stops)=>{if(r<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([s,col])=>g.addColorStop(s,col));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
function label(c,text,x,y,{size=23,color=ink.white,align='center',p=1,weight=650}={}){
 const u=smooth(p);if(u<=0)return;c.save();c.globalAlpha*=u;c.translate(x,y+mix(10,0,u));c.scale(mix(.96,1,u),mix(.96,1,u));c.font=weight+' '+size+'px "Invincible Sans", Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';c.shadowColor='#000';c.shadowBlur=10;c.fillStyle=color;c.fillText(text,0,0);c.restore();
}
function arrow(c,x,y,dx,dy,col,width=2.4){
 const a=Math.atan2(dy,dx),X=x+dx,Y=y+dy;c.save();c.lineCap='round';path(c,x,y,X,Y,col,width);path(c,X,Y,X-12*Math.cos(a-.48),Y-12*Math.sin(a-.48),col,width);path(c,X,Y,X-12*Math.cos(a+.48),Y-12*Math.sin(a+.48),col,width);c.restore()
}
function bg(c,l,t){
 c.save();const alpha=c.globalAlpha;
 const g=c.createLinearGradient(0,0,l.w*.9,l.h);g.addColorStop(0,'#02040d');g.addColorStop(.53,'#071424');g.addColorStop(1,'#07131f');c.fillStyle=g;c.fillRect(0,0,l.w,l.h);
 rad(c,l.w*.70,l.h*.48,l.h*.68,[[0,'#29476829'],[.7,'#19355414'],[1,'#10162c00']]);
 for(const s of stars){const x=(s.x*l.w+.8*Math.sin(t*.31+s.y*5)),y=s.y*l.h+.6*Math.cos(t*.19+s.x*3);c.globalAlpha=alpha*s.a*(.92+.08*Math.sin(t*.53+s.x*9));dot(c,x,y,s.r,'#e2eeff')}c.restore()
}
function body(c,assets,x,y,r,t,ang=0){
 const f=((t*.42)%12+12)%12,i=Math.floor(f),q=f-i;
 c.save();c.translate(x,y);c.rotate(ang);c.drawImage(assets.nucleus,i%4*384,Math.floor(i/4)*384,384,384,-r,-r,r*2,r*2);
 if(q>.1){const j=(i+1)%12;c.globalAlpha*=smooth(q);c.drawImage(assets.nucleus,j%4*384,Math.floor(j/4)*384,384,384,-r,-r,r*2,r*2)}c.restore()
}
function sun(c,a,x,y,r){
 rad(c,x,y,r*2.45,[[0,'#ffbb6599'],[.36,'#ff9f394b'],[.62,'#ff934713'],[1,'#ff934700']]);c.drawImage(a.sun,x-r,y-r,2*r,2*r)
}
function tail(c,x,y,dir,size,activity,t,{ion=1,dust=1,curvature=.27}={}){
 if(activity<.008)return;
 const lx=size*(.25+.75*activity),dy=lx*curvature,angle=Math.atan2(dir.y,dir.x);
 c.save();c.translate(x,y);c.rotate(angle);c.globalCompositeOperation='screen';
 // Warm dust: broader, curved, sunlight-scattering stream. Blue ion:
 // narrow and approximately anti-solar. Neither is smoke trailing velocity.
 for(let kind=0;kind<2;kind++){
  const alpha=(kind?ion:dust)*activity;if(alpha<.012)continue;
  const count=kind?37:48,col=kind?'119,199,255':'255,221,169';
  // A feathered luminous volume beneath the strands makes the tail read
  // as diffuse material rather than a bundle of laser beams.
  const broad=lx*(kind?.085:.23),end=lx*(kind?1.1:.97),bend=kind?0:dy;
  const glow=c.createLinearGradient(0,0,end,bend);
  glow.addColorStop(0,'rgba('+col+','+(alpha*(kind?.25:.16))+')');glow.addColorStop(.32,'rgba('+col+','+(alpha*(kind?.13:.085))+')');glow.addColorStop(1,'rgba('+col+',0)');
  c.save();c.fillStyle=glow;c.shadowColor='rgba('+col+','+(alpha*.26)+')';c.shadowBlur=16;
  c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(end*.57,-broad*.55+bend*.3,end,bend-broad*.18);c.quadraticCurveTo(end*.60,broad*.54+bend*.35,0,4);c.closePath();c.fill();c.restore();
  for(let i=0;i<count;i++){
   const q=rng(i*71+kind*263),u=rng(i*103+kind*73),len=lx*(.66+.34*q)*(kind?1.10:.93),spread=(u-.5)*(kind?.105:.38)*lx,curve=kind?Math.sin(i*.5+t*.39)*lx*.014:dy*(.8+q*.36);
   const g=c.createLinearGradient(0,0,len,curve+spread);g.addColorStop(0,'rgba('+col+','+(alpha*(kind?.40:.17))+')');g.addColorStop(.27,'rgba('+col+','+(alpha*(kind?.16:.105))+')');g.addColorStop(.75,'rgba('+col+','+(alpha*.035)+')');g.addColorStop(1,'rgba('+col+',0)');
   c.strokeStyle=g;c.lineWidth=(kind?1.0:1.5)+rng(i*39+19)*(kind?3.9:4.7);
   c.beginPath();c.moveTo(0,(u-.5)*size*.025);c.bezierCurveTo(len*.23,spread*.08,len*.67,curve*.41+spread*.62,len,curve+spread);c.stroke()
  }
  // Visible material travels along paths; its brightness decreases with distance.
  for(let i=0;i<(kind?49:84);i++){
   const q=(rng(i*37+kind*23)+t*(kind?.12:.064))%1;
   const xx=q*lx*(kind?1.1:1),yy=(rng(i*101+33)-.5)*(kind?.10:.32)*lx*q+(kind?0:dy*q*q);
   dot(c,xx,yy,.42+rng(i*7+21)*1.15,'rgba('+col+','+(alpha*(1-q)*.40)+')')
  }
 }
 c.restore()
}
function coma(c,x,y,r,activity,t){if(activity<=.01)return;
 c.save();c.globalCompositeOperation='screen';
 rad(c,x,y,r*(1.18+activity*.86),[[0,'rgba(210,234,255,'+activity*.20+')'],[.34,'rgba(156,204,234,'+activity*.27+')'],[.65,'rgba(83,157,213,'+activity*.08+')'],[1,'#6fc8ff00']]);
 for(let j=0;j<7;j++){const a=-2.9+j*.72+Math.sin(t*.42+j)*.16,len=r*(.67+activity*.8)*(.65+rng(j*31)*.4),xx=x+Math.cos(a)*len,yy=y+Math.sin(a)*len;const g=c.createLinearGradient(x,y,xx,yy);g.addColorStop(0,'#c8e9ff00');g.addColorStop(.3,'rgba(193,223,242,'+activity*.19+')');g.addColorStop(1,'#a4d2ff00');c.strokeStyle=g;c.lineWidth=r*.028;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a-.16)*len*.46,y+Math.sin(a-.16)*len*.46,xx,yy);c.stroke()}c.restore()
}
function wind(c,x,y,dx,dy,w,t,alpha){
 c.save();c.globalAlpha=alpha;const len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,vx=-uy,vy=ux;
 for(let i=0;i<20;i++){const q=(rng(i*41+4)+t*.26)%1,off=(rng(i*27+3)-.5)*w,xx=x+ux*q*len+vx*off,yy=y+uy*q*len+vy*off;const g=c.createLinearGradient(xx-ux*25,yy-uy*25,xx,yy);g.addColorStop(0,'#88d8ff00');g.addColorStop(1,'#88d8ffb0');path(c,xx-ux*25,yy-uy*25,xx,yy,g,1.2);dot(c,xx,yy,.9,'#cdefff')}c.restore()
}
function closeLayout(l){
 return l.portrait?{sx:-24,sy:659,sr:155,x:242,y:466,r:116,tail:334,dir:{x:.66,y:-.75},textY:805,labelY:165}: {sx:80,sy:390,sr:158,x:434,y:303,r:106,tail:480,dir:{x:.94,y:-.34},textY:460,labelY:73}
}
function closeShot(c,a,l,t,kind,p){
 const g=closeLayout(l),shift=kind==='ion'?-34*interval(p,.40,.90):kind==='dust'?-35*interval(p,.25,.85):10*p,
 x=g.x+shift,y=g.y-10*p,r=g.r*(kind==='dust'?mix(1.08,.90,p):1+.08*p);
 sun(c,a,g.sx,g.sy,g.sr);const d={x:x-g.sx,y:y-g.sy},n=Math.hypot(d.x,d.y),dir={x:d.x/n,y:d.y/n};
 let act=1,ion=1,dust=kind==='cover'?1:0;if(kind==='approach'){act=interval(p,.45,.82);ion=0;dust=0}
 if(kind==='ion'){
  ion=interval(p,.43,.80);dust=.06;
  const uv=interval(p,.03,.12)*(1-interval(p,.33,.43));
  c.save();c.globalAlpha=uv*.67;for(let i=-2;i<=2;i++){const o=i*14;const startX=g.sx+dir.x*g.sr*.7-dir.y*o,startY=g.sy+dir.y*g.sr*.7+dir.x*o;const len=(n-g.sr*.68)*interval(p,.03,.22);arrow(c,startX,startY,dir.x*len,dir.y*len,'#c6bbff70',1.7)}c.restore();
  wind(c,g.sx+dir.x*g.sr*.75,g.sy+dir.y*g.sr*.75,dir.x*(n+g.tail*.95),dir.y*(n+g.tail*.95),l.portrait?125:210,t,interval(p,.38,.53)*(1-interval(p,.89,1))*.76)
 }
 if(kind==='dust'){ion=.52;dust=interval(p,.27,.78);c.save();c.globalAlpha=interval(p,.07,.23)*(1-interval(p,.65,.9))*.6;for(let i=-2;i<=2;i++){const v=i*15;arrow(c,g.sx+dir.x*g.sr*.65-dir.y*v,g.sy+dir.y*g.sr*.65+dir.x*v,dir.x*115,dir.y*115,'#ffd6a862',1.6)}c.restore()}
 tail(c,x,y,dir,g.tail,act,t,{ion,dust,curvature:.35});coma(c,x,y,r,act,t);body(c,a,x,y,r,t*.48,.20);
 if(kind==='approach'){
  label(c,'Sublimation',l.w*.5,g.labelY,{size:34,color:ink.warm,p:interval(p,.50,.65)});
  label(c,'Ice → gas',l.w*.5,g.labelY+42,{size:24,color:ink.muted,p:interval(p,.58,.74)});
  label(c,'Coma',l.w*.5,g.textY,{size:41,color:ink.blue,p:interval(p,.76,.93)});
  const q=interval(p,.79,.97);if(q){c.save();c.globalAlpha=q*.7;c.setLineDash([4,6]);c.beginPath();c.arc(x,y,r*1.18,0,TAU);c.strokeStyle='#94d9ff';c.lineWidth=1.5;c.stroke();c.setLineDash([]);c.restore()}
 }else if(kind==='ion'){
  label(c,'UV light',l.w*.5,g.labelY,{size:29,color:'#c7b8ff',p:interval(p,.04,.14)*(1-interval(p,.30,.41))});
  label(c,'Solar wind',l.w*.5,g.labelY,{size:30,color:ink.blue,p:interval(p,.39,.50)*(1-interval(p,.70,.88))});
  label(c,'Ion tail',l.w*.5,g.textY,{size:42,color:ink.blue,p:interval(p,.60,.80)});
  label(c,'Away from the Sun',l.w*.5,g.textY+37,{size:20,color:ink.muted,p:interval(p,.78,.95)});
 }else if(kind==='dust'){
  label(c,'Sunlight pressure',l.w*.5,g.labelY,{size:28,color:ink.warm,p:interval(p,.08,.26)*(1-interval(p,.67,.9))});
  label(c,'Dust tail',l.w*.5,g.textY,{size:42,color:ink.dust,p:interval(p,.62,.82)});
  if(p>.72){const q=interval(p,.72,.91),dx=dir.x*g.tail*.66,dy=dir.y*g.tail*.66;label(c,'Ion',clamp(x+dx-dir.y*24,55,l.w-55),clamp(y+dy+dir.x*24,85,l.h-90),{size:19,color:ink.blue,p:q});label(c,'Dust',clamp(x+dx-dir.y*92,55,l.w-55),clamp(y+dy+dir.x*92,85,l.h-90),{size:19,color:ink.dust,p:q})}
 }
}
function orbitLayout(l){
 const k=l.portrait?125:120,ox=l.portrait?l.w*.5:l.w*.30,oy=l.portrait?359:l.h*.50;
 return {k,ox,oy,point:v=>l.portrait?{x:ox+v.y*k,y:oy-v.x*k}:{x:ox-v.x*k,y:oy+v.y*k},vector:v=>l.portrait?{x:v.y,y:-v.x}:{x:-v.x,y:v.y}}
}
function orbitShot(c,a,l,t,phase,{explore=false,showIon=true,showDust=true,p=1,night=false}={}){
 const o=orbitLayout(l),st=orbitState(phase),pt=o.point(st),d=o.vector(st.radial),v=o.vector(st.velocity);
 c.strokeStyle='#7196b157';c.lineWidth=1.5;c.setLineDash([5,5]);c.beginPath();for(let i=0;i<=180;i++){const q=o.point(orbitState(i/180));i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)}c.stroke();c.setLineDash([]);
 // Draw orbit path progressively during the narrated observation.
 c.strokeStyle='#8bb9d8b0';c.lineWidth=2.4;c.beginPath();for(let i=0;i<=Math.max(1,phase*180);i++){const q=o.point(orbitState(i/180));i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)}c.stroke();
 sun(c,a,o.ox,o.oy,l.portrait?34:36);
 label(c,'Sun',o.ox+(l.portrait?-56:65),o.oy+52,{size:21,color:ink.warm});
 const activity=st.activity,ray=Math.min(d.x>0?(l.w-22-pt.x)/Math.max(.001,d.x):d.x<0?(pt.x-22)/Math.max(.001,-d.x):Infinity,d.y>0?(l.h-52-pt.y)/Math.max(.001,d.y):d.y<0?(pt.y-(l.portrait?125:83))/Math.max(.001,-d.y):Infinity),tailSize=Math.max(22,Math.min(l.portrait?156:178,ray/(1.10*(.25+.75*activity))));
 tail(c,pt.x,pt.y,d,tailSize,activity,t,{ion:showIon?1:0,dust:showDust?1:0,curvature:-.33*Math.sign(-d.y*v.x+d.x*v.y)});
 coma(c,pt.x,pt.y,17,activity,t);body(c,a,pt.x,pt.y,l.portrait?20:21,t,.1);
 // Arrow indicates local tangent, not anti-solar vector.
 const off={x:-v.y*18,y:v.x*18};arrow(c,pt.x+off.x,pt.y+off.y,v.x*57,v.y*57,'#c5ecff',2);
 label(c,'Motion',clamp(pt.x+off.x+v.x*72,45,l.w-45),clamp(pt.y+off.y+v.y*72,l.portrait?150:112,l.portrait?l.h-86:l.h-92),{size:17,color:ink.blue,p:explore?1:interval(p,.22,.6)});
 if(explore){label(c,st.distance.toFixed(2)+' AU',l.w*.5,l.portrait?68:45,{size:40,color:ink.white});label(c,st.leg,l.w*.5,l.portrait?112:79,{size:22,color:ink.blue});label(c,'Illustrative orbit · not to scale',l.w*.5,l.h-35,{size:16,color:ink.muted})}
 else {label(c,night?(p<.45?'The way back':'Tail points away'):'Approaching the Sun',l.w*.5,l.portrait?100:48,{size:l.portrait?30:32,color:ink.white,p:interval(p,.04,.30)});label(c,'Schematic orbit',l.w*.5,l.h-31,{size:17,color:ink.muted})}
 return st
}
function hook(c,a,l,t,p,variant){
 const x=l.portrait?225:435,y=l.portrait?475:295,r=l.portrait?92:102;
 const sx=l.portrait?-20:83,sy=l.portrait?745:420,sr=l.portrait?155:150;
 const d0={x:x-sx,y:y-sy},mag=Math.hypot(d0.x,d0.y),dir={x:d0.x/mag,y:d0.y/mag};
 sun(c,a,sx,sy,sr);tail(c,x+12*p,y-10*p,dir,l.portrait?370:440,.98,t,{ion:1,dust:.55,curvature:.31});coma(c,x,y,r,.75,t);body(c,a,x+12*p,y-10*p,r,t*.35,.2);
 if(p>.13){const q=interval(p,.13,.38);c.save();c.globalAlpha=q;arrow(c,x+dir.x*95-dir.y*47,y+dir.y*95+dir.x*47,dir.x*76,dir.y*76,'#d6f2ff',2.6);c.restore();label(c,'Motion',clamp(x+dir.x*195-dir.y*47,62,l.w-70),clamp(y+dir.y*195+dir.x*47,80,l.h-70),{size:20,p:q})}
 const q=interval(p,0.04,.25);label(c,variant==='return'?'Tail points away':'A tail in front?',l.w*.5,l.portrait?111:56,{size:l.portrait?44:48,p:q,weight:800});label(c,variant==='return'?'Sun — not motion':'Comet leaving the Sun',l.w*.5,l.portrait?165:102,{size:22,color:ink.muted,p:interval(p,.19,.46)});
}
function nucleusShot(c,a,l,t,p){
 const x=l.portrait?l.w*.5:l.w*.56,y=l.portrait?l.h*.49:l.h*.50,r=(l.portrait?225:245)*(1+.075*p);
 rad(c,x,y,r*1.5,[[0,'#859bb534'],[.73,'#27415a14'],[1,'#14284000']]);body(c,a,x,y,r,t*.56,.17);
 label(c,'Nucleus',l.portrait?l.w*.5:188,l.portrait?134:240,{size:45,weight:800,p:interval(p,.02,.25)});
 label(c,'Ice · dust · rock',l.portrait?l.w*.5:188,l.portrait?762:296,{size:25,color:ink.warm,p:interval(p,.34,.55)});
 // Thin orbit arc and small flecks provide depth; no active tail at far distance.
 c.save();c.globalAlpha=.4;for(let i=0;i<18;i++){const a=i*2.4+t*.09,rr=r*(.85+.55*rng(i*13));dot(c,x+Math.cos(a)*rr,y+Math.sin(a)*rr,.75+rng(i*7)*1.4,'#adbac6')}c.restore()
}
function linkShot(c,a,l,t,p){
 const x=l.portrait?l.w*.5:l.w*.55,y=l.portrait?l.h*.45:l.h*.49,r=l.portrait?124:138;
 const g=c.createLinearGradient(l.w*.05,l.h*.34,l.w*.95,l.h*.65);g.addColorStop(0,'#f3c08600');g.addColorStop(.5,'#f7c88a77');g.addColorStop(1,'#f3c08600');
 c.strokeStyle=g;c.lineWidth=1.4;c.beginPath();c.moveTo(l.w*.02,l.h*.2);c.quadraticCurveTo(l.w*.45,l.h*.68,l.w*.98,l.h*.64);c.stroke();
 for(let i=0;i<176;i++){const q=(rng(i*73)+p*.2)%1,xx=mix(l.w*.02,l.w*.98,q),yy=mix(l.h*.20,l.h*.64,q)+Math.sin(q*Math.PI)*l.h*.25+(rng(i*89)-.5)*26;dot(c,xx,yy,1+rng(i*61)*1.9,'rgba(244,205,151,'+(.15+rng(i)*.6)+')')}
 const z=interval(p,.38,.85);rad(c,x,y,r*1.25,[[0,'#124da000'],[.55,'#3d8fbb3a'],[1,'#5f9cff00']]);c.save();c.translate(x,y+mix(240,0,z));c.rotate(.16+.18*p);c.drawImage(a.earth,-r,-r,r*2,r*2);c.restore();
 label(c,'Debris stream',l.w*.5,l.portrait?115:64,{size:31,color:ink.warm,p:interval(p,.13,.30)});label(c,'The next shooting stars',l.w*.5,l.h-44,{size:l.portrait?25:32,p:interval(p,.66,.87)})
}
function load(url){return new Promise((ok,bad)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>bad(Error('Could not load '+url));i.src=new URL(url,import.meta.url).href})}
export async function makeCometRenderer(canvas,{gsap=globalThis.gsap,variant='learn',reduced=false}={}){
 const [nucleus,sunTexture,earth]=await Promise.all([load('./assets/nucleus.webp'),load('../geminids/assets/sun.webp'),load('../geminids/assets/earth.webp')]);
 const a={nucleus,sun:sunTexture,earth},c=canvas.getContext('2d',{alpha:false}),portrait=canvas.height>=canvas.width,l=portrait?{w:540,h:960,portrait:true}:{w:960,h:540,portrait:false};
 const motion={p:0};let timeline,adapter;if(gsap){timeline=gsap.timeline({paused:true}).to(motion,{p:1,duration:1,ease:'none'});adapter=createGSAPFrameAdapter({id:'comet-beat-motion',fps:30,timeline});adapter.init()}
 const enter=()=>{c.save();c.setTransform(canvas.width/l.w,0,0,canvas.height/l.h,0,0)},exit=()=>c.restore();
 function frame(id,local,time){
  const f=clamp(local);if(adapter){adapter.seekFrame(f*30)}else motion.p=f;
  const p=motion.p,t=reduced?0:time;enter();bg(c,l,t);
  if(id==='hook')hook(c,a,l,t,p,variant);
  if(id==='cover')closeShot(c,a,l,t,'cover',p);
  if(id==='nucleus')nucleusShot(c,a,l,t,p);
  if(id==='approach'){
   if(p<.48)orbitShot(c,a,l,t,mix(.22,.46,interval(p,0,.48)),{p:clamp(p/.48)});
   if(p>=.34){const q=interval(p,.34,.48);c.save();c.globalAlpha=q;if(q<1)bg(c,l,t);closeShot(c,a,l,t,'approach',p);c.restore()}
  }
  if(id==='ion'||id==='dust')closeShot(c,a,l,t,id,p);
  if(id==='return'){
   if(p<.77)orbitShot(c,a,l,t,mix(.50,.75,interval(p,0,.77)),{p,night:true});
   if(p>.65){const q=interval(p,.65,.77);c.save();c.globalAlpha=q;bg(c,l,t);hook(c,a,l,t,mix(.45,.83,interval(p,.65,1)),'return');c.restore()}
  }
  if(id==='bridge'){orbitShot(c,a,l,t,mix(.03,.38,interval(p,.04,.87)),{p});label(c,'CH. 3  ·  COMETS',l.w*.5,l.portrait?886:487,{size:24,color:ink.muted,p:interval(p,0,.15)*(1-interval(p,.7,.9))})}
  if(id==='link')linkShot(c,a,l,t,p);
  exit();
 }
 return {draw(time,t){const q=getBeat(t,time);frame(q.beat.id,q.p,time)},drawScene:frame,
  explore(phase,time=0,opts={}){enter();bg(c,l,reduced?0:time);const st=orbitShot(c,a,l,reduced?0:time,phase,{explore:true,...opts});exit();return st},
  isReady:()=>true,destroy(){timeline?.kill()},motionEngine:adapter?'hyperframes-gsap':'native'};
}
