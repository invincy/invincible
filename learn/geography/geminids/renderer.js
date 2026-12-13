import {W,H,scenes,guide,clamp,mix,orbit,phaethon,cross,earthAt,crossingE, crossingProgress,beatIndex} from './model.js';
import {createGSAPFrameAdapter} from '../../../lic/shared/vendor/hyperframes-gsap.mjs';

const colors={white:'#f7f9ff',muted:'#a9bdd5',blue:'#83d9ff',warm:'#ffd28d',panel:'#081321e8'};
const TAU=Math.PI*2;
const rng=(n)=>{let t=(n*1664525+1013904223)>>>0;t^=t>>>16;t=Math.imul(t,2246822519);return ((t^(t>>>13))>>>0)/4294967296;};
const stars=Array.from({length:290},(_,i)=>({x:rng(i*11+21)*W,y:rng(i*17+11)*H,r:.25+rng(i*7+9)*1.3,a:.22+rng(i*19+83)*.7}));
const meteorPaths=[{x:76,y:285,dx:265,dy:260},{x:397,y:275,dx:-211,dy:235},{x:200,y:420,dx:276,dy:140},{x:464,y:562,dx:-290,dy:173},{x:143,y:540,dx:163,dy:268}];
const assetURL=name=>new URL('./assets/'+name,import.meta.url).href;
function load(name){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Could not load '+name));img.src=assetURL(name);});}
function rounded(c,x,y,w,h,r=18){c.beginPath();c.roundRect(x,y,w,h,r);}
function rect(c,x,y,w,h,fill,stroke,r=18){rounded(c,x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
function line(c,x,y,x2,y2,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function txt(c,s,x,y,size=22,color=colors.white,weight=600,align='left'){c.font=weight+' '+size+'px "Invincible Sans", Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);}
function fit(c,s,x,y,max,size,color,weight=700,align='left'){c.font=weight+' '+size+'px "Invincible Sans", Arial,sans-serif';const actual=Math.min(size,size*max/c.measureText(s).width);txt(c,s,x,y,actual,color,weight,align);}
function radial(c,x,y,r,stops){const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([t,col])=>g.addColorStop(t,col));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function disc(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();}
function plate(c,label,x,y,{fill='#071323e8',stroke='#6fabc34c',size=18,color=colors.white,align='left'}={}){c.font='600 '+size+'px Arial';const w=c.measureText(label).width+24;const left=align==='center'?x-w/2:align==='right'?x-w:x;rect(c,left,y-17,w,34,fill,stroke,10);txt(c,label,left+12,y,size,color,600);}
function met(c,x,y,dx,dy,alpha=1,tint='#d8edff',thickness=2.1){const g=c.createLinearGradient(x-dx,y-dy,x,y);g.addColorStop(0,'#ffffff00');g.addColorStop(.72,tint+'66');g.addColorStop(1,'#ffffff');c.save();c.globalAlpha=alpha;c.shadowBlur=16;c.shadowColor=tint;line(c,x-dx,y-dy,x,y,g,thickness);c.shadowBlur=0;disc(c,x,y,thickness*.9,'#fff');c.restore();}
function sky(c,t,ground=false){const bg=c.createLinearGradient(0,0,200,H);bg.addColorStop(0,'#030814');bg.addColorStop(.52,'#0a182d');bg.addColorStop(1,'#132c45');c.fillStyle=bg;c.fillRect(0,0,W,H);radial(c,325,440,380,[[0,'#25466955'],[1,'#06101d00']]);for(const s of stars){c.globalAlpha=s.a*(.88+.12*Math.sin(t*.8+s.x));disc(c,s.x,s.y,s.r,'#d8ebff');}c.globalAlpha=1;if(ground){c.fillStyle='#0a1420';c.beginPath();c.moveTo(0,790);for(let x=0;x<=W;x+=10)c.lineTo(x,770+18*Math.sin(x*.013)+11*Math.sin(x*.033)+18*Math.sin(x*.006));c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();c.fillStyle='#050c15';c.beginPath();c.moveTo(0,825);for(let x=0;x<=W;x+=10)c.lineTo(x,812+14*Math.sin(x*.02)+20*Math.sin(x*.008));c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();}}
function header(c,s,m){c.save();c.globalAlpha=m.alpha;const y=m.raise;rect(c,23,40+y,494,122,'#061321e4','#567a9a30',21);txt(c,s.kicker,44,67+y,13,colors.blue,700);fit(c,s.title,44,112+y,452,38,colors.white,750);c.restore();}
function footer(c,s,m,override){c.save();c.globalAlpha=m.alpha;const y=820-m.raise;rect(c,23,y,494,101,'#071421f5','#6eb4d238',20);fit(c,s.subtitle,44,y+31,452,26,colors.blue,700);fit(c,override??s.fact,44,y+68,452,20,colors.white,500);c.restore();}
function earth(c,a,x,y,r,{rotation=0}={}){radial(c,x,y,r*1.25,[[0,'#00000000'],[.72,'#3f9fff10'],[.81,'#62b6ff55'],[1,'#62b6ff00']]);c.save();c.translate(x,y);c.rotate(rotation);c.drawImage(a.earth,-r,-r,2*r,2*r);c.restore();}
function sun(c,a,x,y,r){radial(c,x,y,r*2.1,[[0,'#ffcb55bb'],[.35,'#ff92204f'],[.52,'#f9aa2729'],[1,'#f9aa2700']]);c.drawImage(a.sun,x-r,y-r,2*r,2*r);}
function asteroid(c,a,x,y,r,p){const frame=Math.floor((p*16)%16);c.drawImage(a.asteroid,frame%8*360,Math.floor(frame/8)*360,360,360,x-r,y-r,2*r,2*r);}
function drawHook(c,a,p,t){sky(c,t,true);for(let i=0;i<meteorPaths.length;i++){const path=meteorPaths[i],phase=(p*1.7+i*.235)%1,f=phase*1.12;met(c,path.x+path.dx*f,path.y+path.dy*f,path.dx*.52,path.dy*.52,Math.sin(Math.PI*phase)*.96,i===3?'#9affbd':'#bce8ff',2.5);}txt(c,'GEMINIDS',270,675,56,'#eff6ff',800,'center');txt(c,'SHOOTING STARS',270,723,21,'#b9def8',600,'center');}
function drawAsteroid(c,a,p,t){sky(c,t);radial(c,70,380,230,[[0,'#ffb45b28'],[1,'#ffb45b00']]);for(let i=0;i<33;i++){const x=30+rng(i*45)*485+Math.sin(i+t*.27)*9,y=210+rng(i*27)*550,rr=1+rng(i*41)*7;disc(c,x,y,rr,'#b9a58d55');}asteroid(c,a,270,458,250,p*.9);plate(c,'ROCKY BODY',280,703,{align:'center',color:colors.warm,size:17});line(c,270,680,270,627,'#eec68c70');}
function drawOrbit(c,a,p,t){sky(c,t);const cx=314,cy=455;const point=v=>[cx+v.x,cy+v.y];const {earthRadius}=orbit;
 c.save();c.strokeStyle='#70caff82';c.lineWidth=2;c.setLineDash([5,8]);c.beginPath();c.arc(cx,cy,earthRadius,0,TAU);c.stroke();c.setLineDash([]);c.beginPath();for(let i=0;i<=160;i++){const [x,y]=point(phaethon(i/160*TAU));if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.strokeStyle='#dfba805e';c.lineWidth=2.2;c.stroke();
 for(let i=0;i<180;i++){const e=crossingE-.73+rng(i*31)*1.42,v=phaethon(e),x=cx+v.x+(rng(i*13)-.5)*19,y=cy+v.y+(rng(i*23)-.5)*19;disc(c,x,y,.7+rng(i*19)*1.9,'#ffcb847a');}
 const [xx,yy]=point(cross);const crossAlpha=.25+.45*Math.sin(p*Math.PI)**2;radial(c,xx,yy,35,[[0,'#ffba6099'],[1,'#ffba6000']]);c.strokeStyle='rgba(255,209,145,'+crossAlpha+')';c.lineWidth=2;c.beginPath();c.arc(xx,yy,23+p*6,0,TAU);c.stroke();sun(c,a,cx,cy,39);plate(c,'Sun',cx,cy-61,{align:'center',color:colors.warm,size:16});
 const ep=earthAt(p),[ex,ey]=point(ep);earth(c,a,ex,ey,22);plate(c,'Earth',ex,ey+43,{align:'center',color:colors.blue,size:17});
 const ast=phaethon(mix(3.2,4.12,p)),[ax,ay]=point(ast);asteroid(c,a,ax,ay,17,p);plate(c,'Phaethon',clamp(ax+12,58,482),ay-30,{align:'center',color:colors.warm,size:15});
 c.restore();plate(c,'Debris stream',38,674,{color:colors.warm,size:18});line(c,164,674,xx-7,yy+18,'#ffd28d80',1.5);txt(c,'Earth orbit',40,731,19,colors.blue,600);line(c,167,731,210,731,'#70caff',2);txt(c,'Schematic · not to scale',270,777,15,colors.muted,500,'center');
 if(Math.abs(p-crossingProgress)<.18)plate(c,'DECEMBER · CROSSING',270,205,{align:'center',color:'#ffe2a5',size:17});
}
function drawEntry(c,a,p,t){sky(c,t);earth(c,a,399,1040,465,{rotation:.28});const x=mix(82,349,p),y=mix(260,668,p);met(c,x,y,150,213,.95,'#ffc080',5);radial(c,x,y,38,[[0,'#fff4d599'],[.2,'#ff9b4488'],[1,'#ff9b4400']]);asteroid(c,a,x,y,11,p);plate(c,'ATMOSPHERE',482,725,{align:'right',color:colors.blue,size:17});txt(c,'35',36,217,85,'#f7fbff',800);txt(c,'km/s',178,234,31,colors.blue,700);txt(c,'126,000 km/h',38,285,21,colors.muted,600);}
const constellation=[[194,379],[257,362],[221,450],[289,435],[173,519],[250,531],[302,517],[337,603],[222,629],[150,595]];
const links=[[0,2],[1,3],[2,4],[2,5],[3,5],[3,6],[5,8],[6,7],[4,9]];
function drawRadiant(c,a,p,t){sky(c,t);const rx=278,ry=397;const fade=clamp(p*2.5);c.save();c.globalAlpha=fade;for(const [a,b] of links){const u=constellation[a],v=constellation[b];line(c,...u,...v,'#76cfff9a',1.5);}for(const [x,y] of constellation){radial(c,x,y,9,[[0,'#dff5ffc0'],[1,'#8cdcff00']]);disc(c,x,y,2.4,'#e7f7ff');}plate(c,'CASTOR',145,333,{size:14,color:colors.blue});plate(c,'POLLUX',273,315,{size:14,color:colors.blue});c.restore();
 c.strokeStyle='#80dfff';c.lineWidth=2;c.setLineDash([5,6]);c.beginPath();c.arc(rx,ry,24,0,TAU);c.stroke();c.setLineDash([]);disc(c,rx,ry,3.5,'#fff');
 for(let i=0;i<8;i++){const angle=.29+i*TAU/8,progress=(p*1.7+i*.17)%1,r=55+progress*225,x=rx+Math.cos(angle)*r,y=ry+Math.sin(angle)*r;const len=55+progress*25;met(c,x,y,Math.cos(angle)*len,Math.sin(angle)*len,Math.sin(Math.PI*progress), '#bce9ff',2.3);}
 plate(c,'APPARENT RADIANT',rx+12,699,{align:'center',color:colors.blue,size:17});line(c,rx,682,rx,421,'#80cdec64',1);txt(c,'Perspective illustration',270,775,15,colors.muted,500,'center');}
function drawColors(c,a,p,t){sky(c,t);const items=[['Sodium','Yellow','#ffd26b'],['Magnesium','Blue-green','#69fff1'],['Atmospheric gases','Red','#ff7a87']];items.forEach(([name,desc,col],i)=>{const y=310+i*155,phase=clamp(p*3.8-i*.65);rect(c,25,y-45,490,125,'#0a1a2ce8','#95dfff23',16);met(c,210+phase*78,y+14,146,27,.55+.45*phase,col,5);radial(c,258,y+14,35,[[0,col+'44'],[1,col+'00']]);fit(c,name,322,y+3,175,22,colors.white,700);txt(c,desc,322,y+36,17,col,600);});}
function drawGuide(c,a,p,t){sky(c,t,true);for(let i=0;i<3;i++){const path=meteorPaths[i],q=(p*1.4+i*.35)%1;met(c,path.x+path.dx*q,path.y+path.dy*q,path.dx*.39,path.dy*.39,Math.sin(q*Math.PI)*.7,'#d8efff',2);}
 const y=mix(218,310,p);disc(c,442,y,31,'#f7e8b6');disc(c,430,y-8,31,'#0b172a');plate(c,'Waxing crescent',479,365,{align:'right',size:16});rect(c,25,410,490,143,'#071523f0','#78c7eb38',19);txt(c,'PREDICTED GLOBAL MAXIMUM',46,438,14,colors.muted,650);txt(c,guide.peakIST,46,488,32,colors.white,750);txt(c,'Indian Standard Time (IST)',46,527,18,colors.blue,500);
 rect(c,25,566,490,132,'#071523f0','#78c7eb38',19);txt(c,'BEST PRACTICAL VIEWING',46,594,14,colors.muted,650);txt(c,'After midnight · ~2 AM',46,632,29,colors.white,750);txt(c,'Dark rural skies · 20–30 min eye adjustment',46,676,17,colors.blue,500);
 txt(c,'Ahmedabad moonset ~9:35 PM · 13 Dec',270,746,19,colors.white,600,'center');txt(c,'Times vary by location; clouds may affect viewing.',270,776,15,colors.muted,500,'center');}
const drawers=[drawHook,drawAsteroid,drawOrbit,drawEntry,drawRadiant,drawColors,drawGuide];

export async function makeGeminidRenderer(canvas,{gsap=globalThis.gsap,reduced=false,sceneSet=scenes}={}){
 const [earth,sun,asteroid]=await Promise.all([load('earth.webp'),load('sun.webp'),load('asteroid-turntable.webp')]);
 const media={earth,sun,asteroid},c=canvas.getContext('2d',{alpha:false});const motion={alpha:0,raise:14};
 // The existing pinned HyperFrames GSAP adapter provides deterministic frame
 // seeking; no independent wall-clock animation or second renderer.
 let adapter=null,animation=null;if(gsap){animation=gsap.timeline({paused:true});animation.to(motion,{alpha:1,raise:0,duration:.18,ease:'power2.out'}).to(motion,{alpha:1,raise:0,duration:.82});adapter=createGSAPFrameAdapter({id:'geminids-scene-entrance',fps:30,timeline:animation});adapter.init();}
 const drawScene=(index,p,time=0)=>{index=clamp(index,0,sceneSet.length-1);p=clamp(p);const s=sceneSet[index];if(adapter)adapter.seekFrame(reduced?30:Math.min(30,3+p*60));else{motion.alpha=1;motion.raise=0;}
  c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  drawers[index](c,media,p,time);header(c,s,motion);footer(c,s,motion);c.restore();};
 return{drawScene,draw(time,timeline){const i=beatIndex(timeline,time),beat=timeline.beats[i];drawScene(i,clamp((time-beat.startSeconds)/beat.durationSeconds),time);},isReady:()=>true,destroy(){animation?.kill();},motionEngine:adapter?'hyperframes-gsap':'native'};
}
