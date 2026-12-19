// Decorative vector artwork in the native canvas coordinate system.
// All motion is a function of the local scene clock, including after a seek.
const tau=Math.PI*2;
function path(c,points,fill,stroke,width=1){
 c.beginPath();
 for(const [x,y] of points)c.lineTo(x,y);
 if(fill){c.closePath();c.fillStyle=fill;c.fill();}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function ellipse(c,x,y,a,b,color,width=1,angle=0){
 c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);
 if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke();}
 else{c.fillStyle=color;c.fill();}
}
function light(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
export function drawSceneArt(c,w,h,p,kind,time,cover,focus){
 c.save();c.translate(-w/2,-h/2);
 c.beginPath();c.rect(0,0,w,h);c.clip();
 const tall=h>w,ink=p.accent,x=w*.5,y=h*(tall?.229:.205);
 const r=Math.min(w,h)*(tall?.148:.116),science=kind==='technical-corners';
 const history=kind==='corner-brackets',campaign=kind==='none';
 if(cover){
  const shade=c.createLinearGradient(0,0,0,h);
  for(const [stop,alpha] of [[0,'14'],[.22,'24'],[.36,'40'],[.51,'ab'],[.7,'da'],[1,'ff']])shade.addColorStop(stop,p.background+alpha);
  c.fillStyle=shade;c.fillRect(0,0,w,h);
 }else light(c,x,y,r*4.9,ink+'2b');
 light(c,w,h,Math.min(w,h)*.92,ink+'21');
 // Fine engraved contours in the foreground, with different drift per depth.
 if(!cover||history)for(let j=0;j<56;j++){
  const t=j/55,points=[];
  for(let i=0;i<=80;i++){
   const u=i/80,v=u*5+.73*t+.13*time;
   points.push([w*u,h*(.886+t*.175+.046*Math.sin(v)+.022*Math.cos(v*1.74+t*3)+.014*Math.sin(10*u+t*4))]);
  }
  path(c,points,null,ink+(j%7?'3a':'78'),j%7?1.1:1.7);
 }
 if(cover){c.restore();return;}
 for(let i=0;i<104;i++){
  const u=(i*.618034)%1,v=(i*i*.37623)%1;
  if(v<.36||v>.78)ellipse(c,w*u,h*v,1+i%3*.45,1+i%3*.45,ink+'68',0);
 }
 if(focus){
  // Open arcs emphasize the figure without encoding a percentage.
  const radius=Math.min(w,h)*(tall?.279:.22);
  c.translate((focus.x??.5)*w,(focus.y??.5)*h);
  light(c,0,0,radius*1.3,ink+'38');
  for(let i=0;i<9;i++){
   c.beginPath();c.arc(0,0,radius*(1+i*.04),Math.PI*1.02,Math.PI*1.98);
   c.strokeStyle=ink+(i===0?'b0':'42');c.lineWidth=i===0?2:1;c.stroke();
  }
  for(let i=0;i<67;i++){
   const a=Math.PI*(1.02+.96*i/66),v=radius*(1.18+.12*Math.sin(i*.18-time));
   ellipse(c,v*Math.cos(a),v*Math.sin(a),2,2,ink,0);
  }
  c.restore();return;
 }
 c.translate(x,y);c.scale(r/150,r/150);
 if(history){
  for(const s of [92,102,134,146])ellipse(c,0,0,s,s,ink+'a8',1.4);
  c.save();c.rotate(time*.028);
  for(let i=0;i<96;i++){
   c.rotate(tau/96);path(c,[[0,132],[0,i%4?124:111]],null,ink,i%4?1:2);
  }
  c.restore();
  for(let i=0;i<8;i++){
   c.rotate(tau/8);const a=i%2?163:89;
   path(c,[[-21,-19],[0,-a],[0,0]],ink);
   path(c,[[0,0],[0,-a],[21,-19],[0,0]],'#17283a',ink,2);
  }
  ellipse(c,0,0,16,16,p.background,0);ellipse(c,0,0,9,9,ink,0);
 }else if(science){
  // A flowing field, without implying a specific physical model.
  for(let j=0;j<34;j++){
   const points=[];
   for(let i=0;i<=80;i++){
    const u=i/80,t=j/33;
    points.push([620*(u-.5),Math.sin(u*8+t*4+time*.42)*92*Math.sin(u*Math.PI)+(t-.5)*62]);
   }
   path(c,points,null,ink+(j%6?'65':'cc'),j%6?1.3:2);
  }
 }else if(campaign){
  c.rotate(.04*Math.sin(time*.6));
  for(let i=0;i<24;i++){
   c.rotate(tau/24);
   ellipse(c,0,-97,10,45,i%2?ink:p.foreground,0);
  }
  ellipse(c,0,0,39,39,ink,0);
 }else if(kind==='ledger-corners'){
  for(let i=0;i<38;i++)ellipse(c,0,0,158,75,ink+'88',1.6,i*tau/38+time*.055);
  ellipse(c,0,0,64,64,ink,2);
 }else{
  ellipse(c,0,0,138,138,ink,2);
  for(let i=-3;i<=3;i++){
   const v=i*34,u=Math.sqrt(138**2-v*v);
   path(c,[[-u,v],[u,v]],null,ink+'ab',2);
   ellipse(c,0,0,Math.max(1,138*Math.abs(Math.sin(i*.45+time*.08))),138,ink+'79',1.4);
  }
 }
 c.restore();
}
export function drawPlate(c,w,h,unit,t){
 const {palette:p,plate:b,ornament:o}=t;
 c.save();c.scale(unit,unit);
 const x=w/(2*unit),y=h/(2*unit),a=b.borderColor;
 c.globalAlpha*=b.opacity;
 if(o.kind==='corner-brackets'){
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   path(c,[[x-18,-y*.6],[x+26,-y*.7],[x+13,0],[x+26,y*.87],[x-18,y*.77]],p.plate,a,1.5);
   c.restore();
  }
  const g=c.createLinearGradient(0,-y,0,y);g.addColorStop(0,'#ffffff30');g.addColorStop(1,'#00000055');
  for(const fill of [p.plate,g])path(c,[[-x,-y+5],[0,-y],[x,-y+5],[x,y],[0,y-4],[-x,y]],fill,a,2);
  for(const side of [-1,1]){
   const u=side*(x-16);path(c,[[u-5,0],[u,-6],[u+5,0],[u,6]],a);
  }
 }else if(o.kind==='technical-corners'){
  path(c,[[-x,-y],[x-18,-y],[x,-y+18],[x,y],[-x+18,y],[-x,y-18],[-x,-y]],p.plate,a,1.7);
  path(c,[[-x,0],[-x,-y],[-x+39,-y]],null,a,5);
  path(c,[[x,0],[x,y],[x-39,y]],null,a,5);
 }else{
  c.fillStyle=p.plate;c.beginPath();c.roundRect(-x,-y,x*2,y*2,b.radius);c.fill();
  c.fillStyle=a;c.fillRect(-x,-y+4,6,2*y-8);
  if(o.kind==='ledger-corners')c.fillRect(-x+15,y-5,x*2-30,2);
 }
 c.restore();
}

export function drawOrbitGuide(c,r,unit,rotation){
 c.save();c.rotate(-rotation*Math.PI/180);
 light(c,0,0,r*1.66,'#1465a45c');
 for(let i=1;i<=390;i++){
  const x=((i*.618034)%1-.5)*c.canvas.width*2;
  const y=((i*i*.34771)%1-.5)*c.canvas.height*2;
  ellipse(c,x,y,unit*(.9+i%3*.52),unit*(.9+i%3*.52),'#bedfff9c',0);
 }
 light(c,0,0,r*.87,'#3696fba0');
 ellipse(c,0,0,r,r,'#95dcffa6',2*unit);
 for(let i=0;i<72;i++){
  c.rotate(tau/72);
  path(c,[[r+6*unit,0],[r+(i%6?11:18)*unit,0]],null,'#88c9ec7c',unit*1.5);
 }
 c.restore();
 const arc=Math.min(1.52,Math.max(0,(rotation+155)*Math.PI/180));
 for(let i=0;i<60;i++){
  c.beginPath();c.arc(0,0,r,-arc*(60-i)/60,-arc*(59-i)/60+.002);
  c.lineWidth=unit*(2+4*i/60);c.strokeStyle='rgba(79,218,255,'+i/60+')';c.stroke();
 }
}
