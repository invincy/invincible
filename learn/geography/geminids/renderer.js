import {W,H,scenes,guide,clamp,mix,orbit,phaethon,cross,earthAt,crossingE,crossingProgress,beatIndex} from './model.js?v=2026121303';
import {sceneCue,comparisonState,viewingState,smooth,pulse,range} from './motion-cues.js?v=2026121303';
import {createGSAPFrameAdapter} from '../../../lic/shared/vendor/hyperframes-gsap.mjs';

const colors={white:'#f7f9ff',muted:'#a9bdd5',blue:'#83d9ff',warm:'#ffd28d'};
const TAU=Math.PI*2;
const rng=(n)=>{let t=(n*1664525+1013904223)>>>0;t^=t>>>16;t=Math.imul(t,2246822519);return ((t^(t>>>13))>>>0)/4294967296;};
const stars=Array.from({length:340},(_,i)=>({x:rng(i*11+21)*W,y:rng(i*17+11)*H,r:.25+rng(i*7+9)*1.45,a:.22+rng(i*19+83)*.7}));
const meteorPaths=[{x:76,y:225,dx:265,dy:260},{x:397,y:195,dx:-211,dy:235},{x:200,y:420,dx:276,dy:140},{x:464,y:562,dx:-290,dy:173},{x:143,y:540,dx:163,dy:268}];
const assetURL=name=>new URL('./assets/'+name,import.meta.url).href;
function load(name){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Could not load '+name));img.src=assetURL(name);});}
function line(c,x,y,x2,y2,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function txt(c,s,x,y,size=22,color=colors.white,weight=600,align='left'){c.font=weight+' '+size+'px "Invincible Sans", Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);}
function label(c,s,x,y,{size=22,color=colors.white,weight=650,align='left',alpha=1}={}){
 c.save();c.globalAlpha*=clamp(alpha);c.shadowColor='#02060b';c.shadowBlur=12;c.shadowOffsetY=2;txt(c,s,x,y,size,color,weight,align);c.restore();
}
// Reveal complete glyphs with a short eased rise, scale and optional
// independently drawn accent stroke. Never expose truncated letters mid-beat.
function kinetic(c,s,x,y,{u=1,size=22,color=colors.white,align='left',weight=650,alpha=1,accent=false}={}){
 const q=smooth(u);if(q<=0||alpha<=0)return;
 c.save();c.globalAlpha*=alpha; c.font=weight+' '+size+'px "Invincible Sans", Arial, sans-serif';
 const width=c.measureText(s).width,origin=align==='center'?-width/2:align==='right'?-width:0;
 c.translate(x,y+mix(16,0,q));c.scale(mix(.95,1,q),mix(.95,1,q));
 label(c,s,0,0,{size,color,align,weight,alpha:q});
 if(accent){c.globalAlpha*=q*.7;line(c,origin, size*.78,origin+width*Math.min(1,q*1.2),size*.78,color,1.25);}
 c.restore();
}
function radial(c,x,y,r,stops){const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([t,col])=>g.addColorStop(t,col));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function disc(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();}
function met(c,x,y,dx,dy,alpha=1,tint='#d8edff',thickness=2.1){const g=c.createLinearGradient(x-dx,y-dy,x,y);g.addColorStop(0,'#ffffff00');g.addColorStop(.66,tint+'55');g.addColorStop(.94,tint+'cc');g.addColorStop(1,'#ffffff');c.save();c.globalAlpha=clamp(alpha);c.shadowBlur=18;c.shadowColor=tint;line(c,x-dx,y-dy,x,y,g,thickness);c.shadowBlur=0;disc(c,x,y,thickness*.92,'#fff');c.restore();}
function sky(c,t,ground=false,clarity=1){const bg=c.createLinearGradient(0,0,200,H);bg.addColorStop(0,'#020610');bg.addColorStop(.55,'#09172b');bg.addColorStop(1,'#142c43');c.fillStyle=bg;c.fillRect(0,0,W,H);radial(c,325,430,410,[[0,'#29496b48'],[1,'#06101d00']]);for(const s of stars){c.globalAlpha=clarity*s.a*(.88+.12*Math.sin(t*.8+s.x));disc(c,s.x,s.y,s.r,'#d8ebff');}c.globalAlpha=1;if(ground){c.fillStyle='#0a1420';c.beginPath();c.moveTo(0,805);for(let x=0;x<=W;x+=10)c.lineTo(x,785+18*Math.sin(x*.013)+11*Math.sin(x*.033)+18*Math.sin(x*.006));c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();c.fillStyle='#050c15';c.beginPath();c.moveTo(0,855);for(let x=0;x<=W;x+=10)c.lineTo(x,830+14*Math.sin(x*.02)+20*Math.sin(x*.008));c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();}}
function vignette(c,y0=550,y1=H,opacity=.9){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#02061000');g.addColorStop(1,'rgba(2,6,13,'+opacity+')');c.fillStyle=g;c.fillRect(0,y0,W,y1-y0);}
function earth(c,a,x,y,r,{rotation=0}={}){radial(c,x,y,r*1.25,[[0,'#00000000'],[.72,'#3f9fff10'],[.81,'#62b6ff55'],[1,'#62b6ff00']]);c.save();c.translate(x,y);c.rotate(rotation);c.drawImage(a.earth,-r,-r,2*r,2*r);c.restore();}
function sun(c,a,x,y,r){radial(c,x,y,r*2.1,[[0,'#ffcb55bb'],[.35,'#ff92204f'],[.52,'#f9aa2729'],[1,'#f9aa2700']]);c.drawImage(a.sun,x-r,y-r,2*r,2*r);}
function asteroid(c,a,x,y,r,p){const frame=Math.floor(((p%1+1)%1)*16);c.drawImage(a.asteroid,frame%8*360,Math.floor(frame/8)*360,360,360,x-r,y-r,2*r,2*r);}
function drawHook(c,a,p,t,s,m){
 sky(c,t,true);
 const camera=1+.045*p;c.save();c.translate(270,440);c.scale(camera,camera);c.translate(-270,-440);
 for(let i=0;i<meteorPaths.length;i++){const path=meteorPaths[i],phase=(p*2.45+i*.235)%1,f=phase*1.14;met(c,path.x+path.dx*f,path.y+path.dy*f,path.dx*.58,path.dy*.58,Math.sin(Math.PI*phase)*.98,i===3?'#9affbd':'#bce8ff',3.1);}
 c.restore();vignette(c,595,H,.84);
 const titleAlpha=s.short?1-smooth(range(p,.78,.98)):1;
 kinetic(c,'GEMINIDS',270,690,{size:64,align:'center',weight:800,u:clamp((p-.025)*7),alpha:titleAlpha,accent:true});
 const date=s.short?'13–15 December 2026':'Every December';
 kinetic(c,date,270,765,{size:23,align:'center',color:colors.blue,u:clamp((p-.065)*6),alpha:titleAlpha});
}
function comet(c,a,x,y,r,t){
 // The blue ion and ivory dust tails are oriented away from the Sun
 // (off-screen lower-left), not confused with an atmospheric meteor trail.
 c.save();c.translate(x,y);c.rotate(-.61);c.globalCompositeOperation='screen';
 for(let i=0;i<26;i++){
  const spread=(rng(i*31+9)-.5),len=290+rng(i*13+46)*150,curve=spread*96;
  const g=c.createLinearGradient(0,0,len,curve);g.addColorStop(0,'#e5f8ff92');g.addColorStop(.22,'#8ed6ff55');g.addColorStop(.66,'#62a2e612');g.addColorStop(1,'#477bd300');
  c.strokeStyle=g;c.lineWidth=2+rng(i*17)*11;c.beginPath();c.moveTo(-5,spread*8);c.quadraticCurveTo(len*.44,curve*.13,len,curve+14*Math.sin(t*.48+i));c.stroke();
 }
 for(let i=0;i<36;i++){
  const len=240+rng(i*17+31)*180,spread=(rng(i*23+7)-.5)*95;
  const g=c.createLinearGradient(0,0,len,spread);g.addColorStop(0,'#f9e1b9a0');g.addColorStop(.38,'#ffdcb23c');g.addColorStop(1,'#e8ba8900');
  c.lineWidth=1+rng(i*19)*5;c.strokeStyle=g;c.beginPath();c.moveTo(-5,spread*.04);c.quadraticCurveTo(len*.45,spread*.12+22,len,spread+83);c.stroke();
 }
 for(let i=0;i<95;i++){const q=(rng(i*19+30)+t*.22)%1,z=q*390,yy=(rng(i*43+83)-.5)*(25+q*139)+q*q*28;disc(c,z,yy,.3+rng(i*23)*1.3,'rgba(220,240,255,'+((1-q)*.55)+')');}
 radial(c,0,0,r*3.1,[[0,'#ffffffb0'],[.16,'#bfe7ffa8'],[.38,'#7bd5ff48'],[1,'#7bd5ff00']]);
 c.globalCompositeOperation='source-over';asteroid(c,a,0,0,r,t*.09);radial(c,0,0,r*1.7,[[0,'#e4f5ff34'],[.65,'#bbeaff20'],[1,'#7bd5ff00']]);
 c.restore();
}
function drawAsteroid(c,a,p,t,s,m){
 sky(c,t);const st=comparisonState(s.short,p),sec=st.sec;
 if(st.cometAlpha>0){
  c.save();c.globalAlpha=st.cometAlpha;
  radial(c,-80,570,370,[[0,'#f6bc4f30'],[1,'#f6bc4f00']]);
  const q=clamp(sec/st.cometEnd),x=mix(245,154,q),y=mix(430,555,q);
  comet(c,a,x,y,38+q*5,t);
  kinetic(c,'Comet',52,760,{size:46,weight:750,color:colors.blue,u:clamp((sec-.22)/.6),accent:true});
  c.restore();
 }
 if(st.rockAlpha>0){
  c.save();c.globalAlpha=st.rockAlpha;const q=range(sec,st.asteroidIn,st.orbitIn===Infinity?st.duration:st.orbitIn);
  radial(c,65,388,330,[[0,'#ffb45b25'],[1,'#ffb45b00']]);
  for(let i=0;i<22;i++){const x=25+rng(i*45)*493+Math.sin(i+t*.53)*12,y=95+rng(i*27)*703;disc(c,x,y,.6+rng(i*41)*3,'#b9a58d40');}
  // Pull the camera toward the actual body as Phaethon is introduced.
  asteroid(c,a,mix(317,264,smooth(q)),mix(415,450,smooth(q)),mix(150,252,smooth(q)),q*.73);
  kinetic(c,'3200 Phaethon',270,761,{size:42,align:'center',weight:750,u:clamp((sec-st.asteroidIn)/.58),accent:true});
  kinetic(c,'Asteroid',270,818,{size:24,align:'center',color:colors.warm,u:clamp((sec-st.asteroidIn-.48)/.5)});
  c.restore();
 }
 if(st.orbitAlpha>0){
  c.save();c.globalAlpha=st.orbitAlpha;const q=range(sec,st.orbitIn,st.duration),cx=325,cy=480,k=1.01;
  c.strokeStyle='#edc18b8c';c.lineWidth=2.2;c.beginPath();for(let i=0;i<=130;i++){const v=phaethon(i/130*TAU),x=cx+v.x*k,y=cy+v.y*k*1.4;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  sun(c,a,cx,cy,47);const v=phaethon(mix(.5,TAU+.5,q));asteroid(c,a,cx+v.x*k,cy+v.y*k*1.4,20,q);kinetic(c,'524 days',270,750,{size:58,align:'center',color:colors.warm,u:clamp((sec-st.orbitIn)/.7),accent:true});
  c.restore();
 }
}
function fissures(c,x,y,r,strength){
 const paths=[[[.23,-.53],[.12,-.28],[.34,-.16],[.19,.12],[.42,.33]],[[.34,-.16],[.53,-.28],[.58,-.04]],[[.19,.12],[.02,.23],[.13,.48]],[[.12,-.28],[-.08,-.38],[-.29,-.29]],[[.42,.33],[.28,.51],[.04,.6]]];
 c.save();c.translate(x,y);c.scale(r,r);c.lineCap='round';c.lineJoin='round';c.globalAlpha*=clamp(strength);
 for(const [j,path] of paths.entries()){c.beginPath();const f=clamp(strength*1.8-j*.13);if(f<=0)continue;const n=(path.length-1)*f;path.forEach(([x,y],i)=>{if(i===0)c.moveTo(x,y);else if(i<=n)c.lineTo(x,y);else if(i-1<n){const a=path[i-1];c.lineTo(mix(a[0],x,n-i+1),mix(a[1],y,n-i+1));}});c.strokeStyle='#2f1c17';c.lineWidth=.026;c.stroke();c.shadowColor='#ff873e';c.shadowBlur=15;c.strokeStyle='#ffbf6c';c.lineWidth=.009;c.stroke();}
 c.restore();
}
function drawHeat(c,a,p,t,s){
 sky(c,t);const breakup=clamp((p-.53)/.47),heat=clamp(p/.50),ease=heat*heat*(3-2*heat);
 // Near-Sun heating is a model of possible surface cracking; the separate
 // late beat is a hypothetical past breakup, not a claim about today's orbit.
 const first=1-clamp((p-.51)/.12);
 if(first>0){c.save();c.globalAlpha=first;const match=s.short?smooth(range(p,0,.085)):1;
  const sx=mix(790,mix(640,555,ease),match),sy=375,rx=mix(264,mix(125,185,ease),match),ry=mix(450,470,match),r=mix(252,mix(151,150,ease),match);
  radial(c,sx,sy,410,[[0,'#ffbb4e66'],[.45,'#ff8d2538'],[1,'#ff762900']]);sun(c,a,sx,sy,180);
  asteroid(c,a,rx,ry,r,s.short?.73+p*.72:p*.72);radial(c,rx+r*.58,ry,110,[[0,'#ff7f251d'],[1,'#ff7f2500']]);fissures(c,rx,ry,r,clamp((p-.13)*4));
  if(s.short&&match<1){kinetic(c,'3200 Phaethon',270,761,{size:42,align:'center',weight:750,u:1,alpha:1-match,accent:true});kinetic(c,'Asteroid',270,818,{size:24,align:'center',color:colors.warm,u:1,alpha:1-match});}
  kinetic(c,'Sun',485,136,{size:23,align:'right',color:colors.warm,u:heat});
  if(p>.23)kinetic(c,'Thermal cracking',42,755,{size:29,color:colors.warm,u:clamp((p-.23)*7),accent:true});
  c.restore();
 }
 const b=clamp((p-.51)/.12);if(b>0){c.save();c.globalAlpha=b;const x=270,y=455,r=mix(191,112,breakup);radial(c,x,y,245,[[0,'#ffae5e1a'],[1,'#ffb25b00']]);
  asteroid(c,a,x,y,r,.21+breakup*.24);fissures(c,x,y,r,.65*(1-breakup));
  for(let j=0;j<36;j++){const angle=rng(j*17+43)*TAU,dist=mix(r*.62,135+rng(j*41)*192,breakup),dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist;const z=3+rng(j*13)*14;const opacity=clamp(breakup*4);c.save();c.globalAlpha*=opacity;asteroid(c,a,x+dx,y+dy,z,(j*.23+breakup*.7)%1);c.restore();}
  kinetic(c,'Possible past breakup',270,760,{size:30,align:'center',color:colors.warm,u:clamp(breakup*4)});
  c.restore();
 }
}
function drawOrbit(c,a,p,t,s){
 sky(c,t);const cu=sceneCue('orbit',s.short,p),sec=cu.sec,eIn=cu.earthIn;
 const camera=1+.025*p,cx=270,cy=610,k=1.52*camera,point=v=>[cx-k*v.y,cy+k*v.x];const {earthRadius}=orbit;
 const pathReveal=smooth(range(sec,0,Math.min(1.95,eIn*.7)));
 c.strokeStyle='#e7bf808f';c.lineWidth=2.5;c.beginPath();for(let i=0;i<=160*pathReveal;i++){const [x,y]=point(phaethon(i/160*TAU));i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
 // Debris accumulates along the path as the fragments are introduced.
 const stream=pulse(sec,.37,.85);
 c.save();c.globalAlpha=stream;for(let i=0;i<224;i++){const e=crossingE-.9+rng(i*31)*1.8+(p-.5)*.21,v=phaethon(e),[xx,yy]=point(v),x=xx+(rng(i*13)-.5)*19,y=yy+(rng(i*23)-.5)*19;disc(c,x,y,.65+rng(i*19)*1.8,'#ffcb848c');}c.restore();
 sun(c,a,cx,cy,51);kinetic(c,'Sun',cx,cy+72,{align:'center',color:colors.warm,size:22,u:clamp(sec/.55)});
 const ast=phaethon(mix(2.65,3.9,p)),[ax,ay]=point(ast);asteroid(c,a,ax,ay,21,p);
 kinetic(c,'Phaethon',clamp(ax+27,75,462),ay-45,{align:'center',color:colors.warm,size:21,u:clamp(sec/.7)});
 const [xx,yy]=point(cross);kinetic(c,'Debris stream',27,284,{color:colors.warm,size:23,u:stream});c.save();c.globalAlpha=stream;line(c,127,305,xx-6,yy-26,'#ffd28d75',1.2);c.restore();
 // Earth enters the visual when it is named in the recording.
 const earthAlpha=pulse(sec,eIn-.15,.6),q=range(sec,eIn,cu.duration),near=clamp(1-Math.abs(q-crossingProgress)*4)*earthAlpha;
 if(earthAlpha>0){c.save();c.globalAlpha=earthAlpha;c.strokeStyle='#70caff80';c.lineWidth=2;c.setLineDash([6,9]);c.beginPath();c.arc(cx,cy,earthRadius*k,0,TAU*Math.min(1,earthAlpha*1.6));c.stroke();c.setLineDash([]);
 const ep=earthAt(q),[ex,ey]=point(ep);earth(c,a,ex,ey,28);
 kinetic(c,'Earth',clamp(ex+(ex<cx?-37:37),60,480),ey+47,{align:'center',color:colors.blue,size:23,u:earthAlpha});c.restore();}
 if(near>.05){radial(c,xx,yy,48,[[0,'#ffba6070'],[1,'#ffba6000']]);c.save();c.globalAlpha=near;c.strokeStyle='#ffd191';c.lineWidth=1.5;c.beginPath();c.arc(xx,yy,33+near*9,0,TAU);c.stroke();c.restore();
 kinetic(c,'December',270,96,{size:36,align:'center',color:colors.white,u:near,accent:true});}
 label(c,'Schematic · not to scale',270,905,{size:16,align:'center',color:colors.muted,weight:500});
}
function drawEntry(c,a,p,t,s){
 sky(c,t);const cu=sceneCue('entry',s.short,p),sec=cu.sec,ap=range(sec,0,cu.entry),hot=range(sec,cu.entry,Math.min(cu.ground,cu.duration)),ignition=pulse(sec,cu.entry-.08,.44);
 earth(c,a,390,1080,525,{rotation:.28+.025*p});const x=sec<cu.entry?mix(63,260,ap):mix(260,485,hot),y=sec<cu.entry?mix(145,518,ap):mix(518,541,hot);
 const fade=1-pulse(hot,.83,.17);if(ignition>0){const lenX=mix(90,175,hot),lenY=mix(170,45,smooth(hot));met(c,x,y,lenX*ignition,lenY*ignition,.98*ignition*fade,'#ffc080',6.2);c.save();c.globalAlpha=fade;radial(c,x,y,55*ignition,[[0,'#fff4d5ae'],[.28,'#ff9b4490'],[1,'#ff9b4400']]);for(let i=0;i<18;i++){const q=(rng(i*15+19)+hot*1.6)%1;disc(c,x-q*lenX*.68+(rng(i*9)-.5)*24*q,y-q*lenY*.68,1+rng(i)*1.9,'rgba(255,188,104,'+((1-q)*ignition*.8)+')');}c.restore();}
 else{c.save();c.globalAlpha=.42;line(c,x-35,y-54,x-6,y-9,'#a0c3d5',1.2);c.restore();}
 c.save();c.globalAlpha*=fade;asteroid(c,a,x,y,12,p);c.restore();
 const counter=pulse(sec,cu.speedIn,.9);if(counter>0){kinetic(c,String(Math.max(1,Math.round(35*counter))),32,122,{size:91,weight:800,u:counter});kinetic(c,'km/s',179,136,{size:39,color:colors.blue,u:counter});}
 if(ignition>.1){kinetic(c,'Atmosphere',486,503,{align:'right',color:colors.blue,size:23,u:ignition});c.save();c.globalAlpha=ignition;line(c,424,523,395,554,'#83d9ff80',1.2);c.restore();}
 if(!s.short && sec>=cu.ground-.35){const z=pulse(sec,cu.ground-.35,.65);c.save();c.globalAlpha=z;sky(c,t,true);const q=range(sec,cu.ground-.35,cu.duration);for(let i=0;i<4;i++){const b=meteorPaths[i],r=(q*1.6+i*.24)%1;met(c,b.x+b.dx*r,b.y+b.dy*r,b.dx*.65,b.dy*.65,Math.sin(r*Math.PI),'#c1edff',3);}c.restore();}
}
const constellation=[[194,379],[257,362],[221,450],[289,435],[173,519],[250,531],[302,517],[337,603],[222,629],[150,595]].map(([x,y])=>[270+(x-245)*1.42,452+(y-490)*1.42]);
const links=[[0,2],[1,3],[2,4],[2,5],[3,5],[3,6],[5,8],[6,7],[4,9]];
function roadPerspective(c,t,p){
 // Parallel road markings converge only in perspective: the same optical
 // idea as a meteor radiant. This is a brief intermediate visual, not a map.
 const vx=270,vy=319;
 c.fillStyle='#111b26';c.beginPath();c.moveTo(vx,vy);c.lineTo(511,H);c.lineTo(29,H);c.closePath();c.fill();
 for(const x of [32,185,355,508])line(c,vx,vy,x,H,'#dce2e4be',x===32||x===508?2.5:1.8);
 for(let j=0;j<8;j++){const q=(j/8+p*.8)%1,y=vy+(H-vy)*q*q;const w=1+q*5;line(c,270-w,y,270+w,y+q*27,'#b9ddee',2+q*2);}
 radial(c,vx,vy,68,[[0,'#78caff6a'],[1,'#78caff00']]);disc(c,vx,vy,3,'#d8f4ff');
 kinetic(c,'Perspective',270,181,{size:34,align:'center',color:colors.blue,u:clamp(p*5)});
}
function drawRadiant(c,a,p,t,s){
 sky(c,t);const cu=sceneCue('radiant',s.short,p),sec=cu.sec,rx=317,ry=320;
 const form=range(sec,cu.constellation-.45,cu.constellation+1.4),reveal=pulse(sec,cu.constellation+.15,.75);
 for(const [i,[aa,bb]] of links.entries()){const u=constellation[aa],v=constellation[bb],q=smooth(clamp(form*links.length-i));if(q>0)line(c,...u,mix(u[0],v[0],q),mix(u[1],v[1],q),'#76cfffaf',1.8);}
 for(const [i,[x,y]] of constellation.entries()){const q=smooth(clamp(form*constellation.length-i*.72));if(q>0){c.save();c.globalAlpha=q;radial(c,x,y,13,[[0,'#dff5ffcb'],[1,'#8cdcff00']]);disc(c,x,y,3.1,'#e7f7ff');c.restore();}}
 if(reveal>0){c.save();c.globalAlpha=reveal;c.strokeStyle='#80dfffaa';c.lineWidth=1.5;c.setLineDash([5,7]);c.beginPath();c.arc(rx,ry,24+reveal*5,0,TAU);c.stroke();c.setLineDash([]);disc(c,rx,ry,3.5,'#fff');c.restore();}
 const trails=pulse(sec,cu.constellation+.8,1.1);for(let i=0;i<11;i++){const angle=.29+i*TAU/11,progress=(p*2.1+i*.128)%1,r=61+progress*375,x=rx+Math.cos(angle)*r,y=ry+Math.sin(angle)*r,len=49+progress*65;met(c,x,y,Math.cos(angle)*len,Math.sin(angle)*len,Math.sin(Math.PI*progress)*.94*trails,'#bce9ff',2.7);}
 kinetic(c,'Gemini',270,777,{size:42,align:'center',color:colors.blue,u:pulse(sec,cu.constellation,.62),accent:true});
 if(reveal>0)kinetic(c,'Radiant',rx,ry-50,{size:19,align:'center',color:colors.blue,u:reveal});
 if(!s.short){const roadMix=pulse(sec,cu.roadIn,.48)*(1-pulse(sec,cu.roadOut-.35,.55));if(roadMix>0){c.save();c.globalAlpha=roadMix;sky(c,t);roadPerspective(c,t,range(sec,cu.roadIn,cu.roadOut));c.restore();}}
}
function drawColors(c,a,p,t,s){
 sky(c,t);const cu=sceneCue('colors',s.short,p),sec=cu.sec,items=[['Sodium','#ffd26b'],['Magnesium','#69fff1'],['Atmospheric gases','#ff7a87']];
 items.forEach(([name,col],i)=>{const onset=cu.labels[i],q=pulse(sec,onset,.64),y=205+i*244;if(q<=0)return;const flight=(sec-onset)/Math.max(.1,cu.duration-onset),x=mix(120,440,smooth(flight)),f=clamp(flight);c.save();c.globalAlpha=q;
 met(c,x,y+82,190+55*f,88+45*f,.95,col,5.8);radial(c,x,y+82,45,[[0,col+'50'],[1,col+'00']]);kinetic(c,name,48,y,{size:31,color:col,weight:700,u:q});c.restore();});
}
const skyline=[0,1,2].map(layer=>Array.from({length:27},(_,i)=>{
 const w=21+rng(i*11+layer*103)*49,h=78+rng(i*37+layer*77)*(layer===2?280:165);
 return{x:i*27-90+rng(i*13+layer*7)*10,w,h,seed:i+layer*71};
}));
function city(c,t,x,base,scale,light){
 c.save();c.translate(x,base);c.scale(scale,scale);
 for(const [layer,buildings] of skyline.entries()){
  const off=layer*9;for(const b of buildings){const y=-b.h+off,bt=layer===2?'#091521':layer===1?'#1a2a3b':'#233448';const g=c.createLinearGradient(b.x,y,b.x+b.w,y);
   g.addColorStop(0,bt);g.addColorStop(.78,layer===2?'#152a3b':bt);g.addColorStop(1,'#07111b');
   c.fillStyle=g;c.fillRect(b.x,y,b.w,b.h-off);c.fillStyle='#263b4b';c.fillRect(b.x,y,b.w,2);
   if(b.seed%6===0){line(c,b.x+b.w*.72,y,b.x+b.w*.72,y-23,'#46556a',1.2);disc(c,b.x+b.w*.72,y-23,1.3,'#ff895e');}
   for(let yy=y+12;yy<-6;yy+=14){for(let xx=b.x+5;xx<b.x+b.w-4;xx+=9){const q=rng(b.seed*301+Math.round((yy-y)*91+xx*17));if(q>.52){c.fillStyle=q>.85?'rgba(255,205,114,'+(light*(.48+.22*Math.sin(t*.7+q*8)))+')':'rgba(154,217,255,'+(light*.45)+')';c.fillRect(xx,yy,4+(b.seed%3),5);}}}
  }
 }
 c.restore();
}
function ridge(c,y,amp,col,shift=0){
 c.fillStyle=col;c.beginPath();c.moveTo(0,H);c.lineTo(0,y);for(let x=0;x<=W+15;x+=12)c.lineTo(x,y+amp*(.48*Math.sin(x*.012+shift)+.25*Math.sin(x*.026+1.1+shift)+.27*Math.sin(x*.004-1)));c.lineTo(W,H);c.closePath();c.fill();
}
function observer(c,x,y,q){
 c.save();c.globalAlpha=q;c.translate(x,y);c.fillStyle='#02070e';disc(c,0,-48,8,'#03070d');c.beginPath();c.moveTo(-8,-38);c.quadraticCurveTo(8,-44,11,-25);c.lineTo(13,-7);c.lineTo(9,16);c.lineTo(3,16);c.lineTo(0,-8);c.lineTo(-4,16);c.lineTo(-10,16);c.lineTo(-10,-8);c.lineTo(-15,-24);c.closePath();c.fill();line(c,-8,-29,-18,-4,'#02070e',7);line(c,9,-29,17,-7,'#02070e',7);c.restore();
}
function clock(c,t,x,y,q,alpha){
 c.save();c.globalAlpha=alpha;const r=83;
 disc(c,x,y,r,'#09172838');c.strokeStyle='#5688a85d';c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
 for(let i=0;i<12;i++){const a=i*TAU/12-Math.PI/2;line(c,x+Math.cos(a)*(r-10),y+Math.sin(a)*(r-10),x+Math.cos(a)*(r-3),y+Math.sin(a)*(r-3),'#9cd8f484',i%3===0?2:1);}
 const h=mix(22,26,q),ang=(h%12)*TAU/12-Math.PI/2;
 c.strokeStyle='#7cdcff';c.lineWidth=4;c.beginPath();c.arc(x,y,r+7,22%12*TAU/12-Math.PI/2,ang+(h>=24?TAU:0));c.stroke();
 line(c,x,y,x+Math.cos(ang)*(r*.5),y+Math.sin(ang)*(r*.5),'#eaf4ff',4);line(c,x,y,x,y-r*.71,'#72d6ff',2.2);disc(c,x,y,4,'#f5fbff');c.restore();
}
function drawGuide(c,a,p,t,s){
 const st=viewingState(s.short,p),sec=st.sec,d=st.dark;
 // A camera travels away from the illuminated urban scene. The city recedes
 // into the distance and a separate dark foreground reveals stars and meteors.
 sky(c,t,false,mix(.19,1,d));
 const haze=1-d; if(haze>.001){c.save();c.globalAlpha=haze;radial(c,285,814,620,[[0,'#efb26285'],[.36,'#e7a35e40'],[1,'#e8b66e00']]);c.restore();}
 const cityScale=mix(1.05,.21,d),cityX=mix(-15,37,d),cityY=mix(861,788,d);
 c.save();c.globalAlpha=1-d*.88;
 const ground=c.createLinearGradient(0,cityY-3,0,H);ground.addColorStop(0,'#12202a');ground.addColorStop(.48,'#08111c');ground.addColorStop(1,'#030810');
 c.fillStyle=ground;c.fillRect(0,cityY-3,W,H-cityY+3);
 // Thin road lights extend out of the foreground, emphasizing the pullback.
 c.strokeStyle='#e1b57962';c.lineWidth=2;c.beginPath();c.moveTo(316,cityY);c.quadraticCurveTo(302,cityY+35,390,H);c.stroke();
 c.strokeStyle='#75b9e44c';c.lineWidth=1.2;c.beginPath();c.moveTo(325,cityY);c.quadraticCurveTo(324,cityY+35,417,H);c.stroke();c.restore();
 city(c,t,cityX,cityY,cityScale,mix(.97,.31,d));
 // Distant glow falls away with the city while the foreground gains parallax.
 if(d>.02&&d<.98){c.save();c.globalAlpha=Math.sin(d*Math.PI)*.66;radial(c,cityX+260*cityScale,cityY-24,116+145*(1-d),[[0,'#fdcd855e'],[1,'#fdcd8500']]);c.restore();}
 const darkForeground=pulse(d,.04,.6);
 if(darkForeground>0){c.save();c.globalAlpha=darkForeground;ridge(c,mix(1002,785,d),38,'#0a1723',.5);ridge(c,mix(1045,854,d),42,'#040c15',2.1);c.save();c.translate(408,874);c.scale(1.33,1.33);observer(c,0,0,clamp((d-.45)*2));c.restore();c.restore();}
 if(st.moon>0){c.save();c.globalAlpha=st.moon;const my=mix(210,750,smooth(range(sec,0,st.moonEnd)));disc(c,452,my,31,'#f5e8be');disc(c,438,my-7,31,'#0a1626');c.restore();}
 for(let i=0;i<7;i++){const a=meteorPaths[i%meteorPaths.length],q=(p*2.5+i*.19)%1;met(c,a.x+a.dx*q,a.y+a.dy*q,a.dx*.42,a.dy*.42,Math.sin(q*Math.PI)*clamp(.18+d*.85),'#d7f4ff',2.6);}
 const dateEnd=s.short?st.clockIn:st.peakIn;
 const dateAlpha=1-pulse(sec,dateEnd-.38,.45);
 if(s.short){
  kinetic(c,'Predicted peak',270,92,{size:23,align:'center',color:colors.muted,u:pulse(sec,0,.34),alpha:dateAlpha});
  kinetic(c,'14 Dec · 7:30 PM IST',270,139,{size:33,align:'center',color:colors.warm,u:pulse(sec,.12,.4),alpha:dateAlpha,accent:true});
 }else kinetic(c,'13–15 December 2026',270,101,{size:30,align:'center',u:clamp(sec/.45),alpha:dateAlpha,accent:true});
 if(!s.short){const peak=pulse(sec,st.peakIn,.5)*(1-pulse(sec,st.clockIn-.35,.5));if(peak>0){
  kinetic(c,'Predicted maximum',270,168,{size:23,align:'center',color:colors.muted,u:peak});kinetic(c,'14 Dec · 7:30 PM IST',270,218,{size:34,align:'center',color:colors.warm,u:peak,alpha:peak,accent:true});
 }}
 if(st.clock>0){const q=smooth(range(sec,st.clockIn,st.cityOut-.25));clock(c,t,270,281,q,st.clock);kinetic(c,'10 PM onward',270,410,{size:32,align:'center',color:colors.blue,u:st.clock,alpha:st.clock});kinetic(c,'Best around 2 AM',270,458,{size:24,align:'center',color:colors.white,u:clamp(q*3),alpha:st.clock});}
 const cityLabel=pulse(sec,st.cityOut-.18,.35)*(1-pulse(sec,st.darkIn-.55,.6));
 if(cityLabel>0)kinetic(c,'Away from city lights',270,620,{size:29,align:'center',color:colors.white,u:cityLabel,alpha:cityLabel});
 const clear=pulse(sec,st.darkIn-.45,.55);
 if(clear>0){kinetic(c,'Clear, dark skies',270,162,{size:36,align:'center',color:colors.blue,u:clear,accent:true});kinetic(c,'No telescope needed',270,208,{size:23,align:'center',u:clear});}
 if(!s.short){const adaptation=pulse(sec,18.0,.55);if(adaptation>0)kinetic(c,'20–30 min to adapt',270,262,{size:23,align:'center',color:colors.muted,u:adaptation});}
}
const drawers={hook:drawHook,asteroid:drawAsteroid,heat:drawHeat,orbit:drawOrbit,entry:drawEntry,radiant:drawRadiant,colors:drawColors,guide:drawGuide};

export async function makeGeminidRenderer(canvas,{gsap=globalThis.gsap,reduced=false,sceneSet=scenes}={}){
 const [earth,sun,asteroid]=await Promise.all([load('earth.webp'),load('sun.webp'),load('asteroid-turntable.webp')]);
 const media={earth,sun,asteroid},c=canvas.getContext('2d',{alpha:false});const motion={alpha:0,raise:14};
 let adapter=null,animation=null;if(gsap){animation=gsap.timeline({paused:true});animation.to(motion,{alpha:1,raise:0,duration:.18,ease:'power2.out'}).to(motion,{alpha:1,raise:0,duration:.82});adapter=createGSAPFrameAdapter({id:'geminids-scene-entrance',fps:30,timeline:animation});adapter.init();}
 const drawScene=(index,p,time=0)=>{index=clamp(index,0,sceneSet.length-1);p=clamp(p);const s=sceneSet[index];if(adapter)adapter.seekFrame(reduced?30:Math.min(30,3+p*60));else{motion.alpha=1;motion.raise=0;}
  c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);drawers[s.id](c,media,p,time,s,motion);c.restore();};
 return{drawScene,draw(time,timeline){const i=beatIndex(timeline,time),beat=timeline.beats[i];drawScene(i,clamp((time-beat.startSeconds)/beat.durationSeconds),time);},isReady:()=>true,destroy(){animation?.kill();},motionEngine:adapter?'hyperframes-gsap':'native'};
}
