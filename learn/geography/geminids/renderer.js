import {W,H,scenes,guide,clamp,mix,orbit,phaethon,cross,earthAt,crossingE,crossingProgress,beatIndex} from './model.js?v=2026121302';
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
function radial(c,x,y,r,stops){const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([t,col])=>g.addColorStop(t,col));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function disc(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();}
function met(c,x,y,dx,dy,alpha=1,tint='#d8edff',thickness=2.1){const g=c.createLinearGradient(x-dx,y-dy,x,y);g.addColorStop(0,'#ffffff00');g.addColorStop(.66,tint+'55');g.addColorStop(.94,tint+'cc');g.addColorStop(1,'#ffffff');c.save();c.globalAlpha=clamp(alpha);c.shadowBlur=18;c.shadowColor=tint;line(c,x-dx,y-dy,x,y,g,thickness);c.shadowBlur=0;disc(c,x,y,thickness*.92,'#fff');c.restore();}
function sky(c,t,ground=false){const bg=c.createLinearGradient(0,0,200,H);bg.addColorStop(0,'#020610');bg.addColorStop(.55,'#09172b');bg.addColorStop(1,'#142c43');c.fillStyle=bg;c.fillRect(0,0,W,H);radial(c,325,430,410,[[0,'#29496b48'],[1,'#06101d00']]);for(const s of stars){c.globalAlpha=s.a*(.88+.12*Math.sin(t*.8+s.x));disc(c,s.x,s.y,s.r,'#d8ebff');}c.globalAlpha=1;if(ground){c.fillStyle='#0a1420';c.beginPath();c.moveTo(0,805);for(let x=0;x<=W;x+=10)c.lineTo(x,785+18*Math.sin(x*.013)+11*Math.sin(x*.033)+18*Math.sin(x*.006));c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();c.fillStyle='#050c15';c.beginPath();c.moveTo(0,855);for(let x=0;x<=W;x+=10)c.lineTo(x,830+14*Math.sin(x*.02)+20*Math.sin(x*.008));c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();}}
function vignette(c,y0=550,y1=H,opacity=.9){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#02061000');g.addColorStop(1,'rgba(2,6,13,'+opacity+')');c.fillStyle=g;c.fillRect(0,y0,W,y1-y0);}
function earth(c,a,x,y,r,{rotation=0}={}){radial(c,x,y,r*1.25,[[0,'#00000000'],[.72,'#3f9fff10'],[.81,'#62b6ff55'],[1,'#62b6ff00']]);c.save();c.translate(x,y);c.rotate(rotation);c.drawImage(a.earth,-r,-r,2*r,2*r);c.restore();}
function sun(c,a,x,y,r){radial(c,x,y,r*2.1,[[0,'#ffcb55bb'],[.35,'#ff92204f'],[.52,'#f9aa2729'],[1,'#f9aa2700']]);c.drawImage(a.sun,x-r,y-r,2*r,2*r);}
function asteroid(c,a,x,y,r,p){const frame=Math.floor(((p%1+1)%1)*16);c.drawImage(a.asteroid,frame%8*360,Math.floor(frame/8)*360,360,360,x-r,y-r,2*r,2*r);}
function drawHook(c,a,p,t,s,m){
 sky(c,t,true);for(let i=0;i<meteorPaths.length;i++){const path=meteorPaths[i],phase=(p*1.7+i*.235)%1,f=phase*1.12;met(c,path.x+path.dx*f,path.y+path.dy*f,path.dx*.56,path.dy*.56,Math.sin(Math.PI*phase)*.98,i===3?'#9affbd':'#bce8ff',3);}
 vignette(c,570,H,.9);label(c,'GEMINIDS',270,706+m.raise,{size:64,align:'center',weight:800,alpha:m.alpha});
 if(s.kicker.includes('2026'))label(c,'13–15 December 2026',270,762+m.raise,{size:23,align:'center',color:colors.blue,alpha:m.alpha});
 else label(c,'Every December',270,762+m.raise,{size:24,align:'center',color:colors.blue,alpha:m.alpha});
}
function drawAsteroid(c,a,p,t,s,m){
 sky(c,t);radial(c,70,380,290,[[0,'#ffb45b23'],[1,'#ffb45b00']]);
 for(let i=0;i<16;i++){const x=30+rng(i*45)*485+Math.sin(i+t*.27)*9,y=130+rng(i*27)*620,rr=1+rng(i*41)*4;disc(c,x,y,rr,'#b9a58d44');}
 asteroid(c,a,270,461,265,p*.9);
 label(c,'3200 Phaethon',270,774+m.raise,{size:42,align:'center',alpha:m.alpha,weight:750});
 // The period is spoken only in the educational master, not the short.
 if(!s.short)label(c,'524-day orbit',270,828,{size:22,align:'center',color:colors.muted,alpha:clamp((p-.35)*4)});
}
function fissures(c,x,y,r,strength){
 const paths=[[[.23,-.53],[.12,-.28],[.34,-.16],[.19,.12],[.42,.33]],[[.34,-.16],[.53,-.28],[.58,-.04]],[[.19,.12],[.02,.23],[.13,.48]],[[.12,-.28],[-.08,-.38],[-.29,-.29]],[[.42,.33],[.28,.51],[.04,.6]]];
 c.save();c.translate(x,y);c.scale(r,r);c.lineCap='round';c.lineJoin='round';c.globalAlpha*=clamp(strength);
 for(const path of paths){c.beginPath();path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='#2f1c17';c.lineWidth=.026;c.stroke();c.shadowColor='#ff873e';c.shadowBlur=15;c.strokeStyle='#ffbf6c';c.lineWidth=.009;c.stroke();}
 c.restore();
}
function drawHeat(c,a,p,t){
 sky(c,t);const breakup=clamp((p-.53)/.47),heat=clamp(p/.50),ease=heat*heat*(3-2*heat);
 // Near-Sun heating is a model of possible surface cracking; the separate
 // late beat is a hypothetical past breakup, not a claim about today's orbit.
 const first=1-clamp((p-.51)/.12);
 if(first>0){c.save();c.globalAlpha=first;const sx=mix(640,555,ease),sy=375,rx=mix(125,185,ease),ry=470,r=mix(151,150,ease);
  radial(c,sx,sy,410,[[0,'#ffbb4e66'],[.45,'#ff8d2538'],[1,'#ff762900']]);sun(c,a,sx,sy,180);
  asteroid(c,a,rx,ry,r,p*.72);radial(c,rx+r*.58,ry,110,[[0,'#ff7f251d'],[1,'#ff7f2500']]);fissures(c,rx,ry,r,clamp((p-.13)*4));
  label(c,'Sun',485,136,{size:23,align:'right',color:colors.warm,alpha:heat});
  if(p>.23)label(c,'Thermal cracking',42,755,{size:28,color:colors.warm,alpha:clamp((p-.23)*5)});
  c.restore();
 }
 const b=clamp((p-.51)/.12);if(b>0){c.save();c.globalAlpha=b;const x=270,y=455,r=mix(191,112,breakup);radial(c,x,y,245,[[0,'#ffae5e1a'],[1,'#ffb25b00']]);
  asteroid(c,a,x,y,r,.21+breakup*.24);fissures(c,x,y,r,.65*(1-breakup));
  for(let j=0;j<36;j++){const angle=rng(j*17+43)*TAU,dist=mix(r*.62,135+rng(j*41)*192,breakup),dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist;const z=3+rng(j*13)*14;const opacity=clamp(breakup*4);c.save();c.globalAlpha*=opacity;asteroid(c,a,x+dx,y+dy,z,(j*.23+breakup*.7)%1);c.restore();}
  label(c,'Possible past breakup',270,760,{size:30,align:'center',color:colors.warm,alpha:clamp(breakup*3)});
  c.restore();
 }
}
function drawOrbit(c,a,p,t){
 sky(c,t);const cx=270,cy=610,k=1.52,point=v=>[cx-k*v.y,cy+k*v.x];const {earthRadius}=orbit;
 c.strokeStyle='#70caff70';c.lineWidth=2;c.setLineDash([6,9]);c.beginPath();c.arc(cx,cy,earthRadius*k,0,TAU);c.stroke();c.setLineDash([]);
 c.beginPath();for(let i=0;i<=160;i++){const [x,y]=point(phaethon(i/160*TAU));if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.strokeStyle='#e7bf8077';c.lineWidth=2.6;c.stroke();
 // Stream particles drift along the orbit rather than sitting in static dots.
 for(let i=0;i<224;i++){const e=crossingE-.9+rng(i*31)*1.8+(p-.5)*.11,v=phaethon(e),[xx,yy]=point(v),x=xx+(rng(i*13)-.5)*19,y=yy+(rng(i*23)-.5)*19;disc(c,x,y,.65+rng(i*19)*1.8,'#ffcb848c');}
 const [xx,yy]=point(cross),near=clamp(1-Math.abs(p-crossingProgress)*4);
 radial(c,xx,yy,46,[[0,'#ffba6070'],[1,'#ffba6000']]);c.save();c.globalAlpha=.32+.68*near;c.strokeStyle='#ffd191';c.lineWidth=1.5;c.beginPath();c.arc(xx,yy,33+near*9,0,TAU);c.stroke();c.restore();
 sun(c,a,cx,cy,51);label(c,'Sun',cx,cy+72,{align:'center',color:colors.warm,size:22});
 const ep=earthAt(p),[ex,ey]=point(ep);earth(c,a,ex,ey,28);
 // Position the name on the outside of the Earth orbit; never across the icon.
 label(c,'Earth',clamp(ex+(ex<cx?-37:37),60,480),ey+47,{align:'center',color:colors.blue,size:23});
 const ast=phaethon(mix(2.7,3.6,p)),[ax,ay]=point(ast);asteroid(c,a,ax,ay,21,p);label(c,'Phaethon',clamp(ax+27,70,460),ay-45,{align:'center',color:colors.warm,size:21});
 label(c,'Debris stream',28,286,{color:colors.warm,size:23});line(c,127,305,xx-6,yy-26,'#ffd28d75',1.2);
 if(near>.12)label(c,'December',270,96,{size:36,align:'center',color:colors.white,alpha:near});
 label(c,'Schematic · not to scale',270,905,{size:16,align:'center',color:colors.muted,weight:500});
}
function drawEntry(c,a,p,t){
 sky(c,t);earth(c,a,390,1080,525,{rotation:.28});const x=mix(62,350,p),y=mix(182,675,p);met(c,x,y,145,246,.97,'#ffc080',5.5);radial(c,x,y,42,[[0,'#fff4d5aa'],[.2,'#ff9b4488'],[1,'#ff9b4400']]);asteroid(c,a,x,y,11,p);
 label(c,'35',32,121,{size:91,weight:800});label(c,'km/s',181,132,{size:38,color:colors.blue});
 if(p>.52){label(c,'Atmosphere',486,508,{align:'right',color:colors.blue,size:23,alpha:clamp((p-.52)*4)});line(c,424,523,395,554,'#83d9ff80',1.2);}
}
const constellation=[[194,379],[257,362],[221,450],[289,435],[173,519],[250,531],[302,517],[337,603],[222,629],[150,595]].map(([x,y])=>[270+(x-245)*1.42,452+(y-490)*1.42]);
const links=[[0,2],[1,3],[2,4],[2,5],[3,5],[3,6],[5,8],[6,7],[4,9]];
function drawRadiant(c,a,p,t){
 sky(c,t);const rx=317,ry=320,fade=clamp(p*3.5);c.save();c.globalAlpha=fade;
 for(const [aa,bb] of links){const u=constellation[aa],v=constellation[bb];line(c,...u,...v,'#76cfff9a',1.7);}
 for(const [x,y] of constellation){radial(c,x,y,12,[[0,'#dff5ffcb'],[1,'#8cdcff00']]);disc(c,x,y,3.1,'#e7f7ff');}c.restore();
 c.strokeStyle='#80dfffaa';c.lineWidth=1.5;c.setLineDash([5,7]);c.beginPath();c.arc(rx,ry,29,0,TAU);c.stroke();c.setLineDash([]);disc(c,rx,ry,3.5,'#fff');
 for(let i=0;i<11;i++){const angle=.29+i*TAU/11,progress=(p*1.6+i*.128)%1,r=66+progress*375,x=rx+Math.cos(angle)*r,y=ry+Math.sin(angle)*r,len=50+progress*62;met(c,x,y,Math.cos(angle)*len,Math.sin(angle)*len,Math.sin(Math.PI*progress)*.91,'#bce9ff',2.7);}
 label(c,'Gemini',270,777,{size:42,align:'center',color:colors.blue,alpha:fade});
 if(p>.45)label(c,'Radiant',rx,ry-50,{size:19,align:'center',color:colors.blue,alpha:clamp((p-.45)*4)});
}
function drawColors(c,a,p,t){
 sky(c,t);const items=[['Sodium','#ffd26b'],['Magnesium','#69fff1'],['Atmospheric gases','#ff7a87']];
 items.forEach(([name,col],i)=>{const y=215+i*255,q=clamp((p-i*.19)*3.4),x=mix(158,390,q);if(q<=0)return;c.save();c.globalAlpha=.25+.75*clamp(q*3);met(c,x,y+92,212,95,.96,col,5);radial(c,x,y+92,50,[[0,col+'50'],[1,col+'00']]);label(c,name,48,y+4,{size:31,color:col,weight:700});c.restore();});
}
function drawGuide(c,a,p,t,s,m){
 sky(c,t,true);for(let i=0;i<4;i++){const path=meteorPaths[i],q=(p*1.3+i*.28)%1;met(c,path.x+path.dx*q,path.y+path.dy*q,path.dx*.46,path.dy*.46,Math.sin(q*Math.PI)*.83,'#d8efff',2.5);}
 const my=mix(220,810,clamp(p*1.2));disc(c,465,my,34,'#f7e8b6');disc(c,451,my-8,34,'#0b172a');
 vignette(c,300,H,.94);
 label(c,'13–15 December 2026',270,446+m.raise,{size:31,align:'center',alpha:m.alpha,color:colors.white,weight:750});
 label(c,'After midnight',270,509,{size:25,align:'center',color:colors.muted});
 label(c,'~2 AM',270,594,{size:82,align:'center',color:colors.blue,weight:800});
 label(c,'Dark skies · No telescope',270,669,{size:24,align:'center'});
 if(p>.24){label(c,'Predicted peak: 14 Dec · 7:30 PM IST',270,748,{size:20,align:'center',color:colors.warm,alpha:clamp((p-.24)*4)});}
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
