// Optional, resolution-independent location emblems. Unselected layers keep their saved dot.
export function clipLabelReveal(ctx,layer,width,height,elapsed){
 if(layer?.labelReveal!=='wipe')return;
 const u=Math.max(0,Math.min(1,(elapsed-.12)/.4)),progress=1-Math.pow(1-u,3),left=layer.labelPlacement==='left';
 ctx.beginPath();ctx.rect(left?width/2-width*progress:-width/2,-height/2-3,width*progress,height+6);ctx.clip();
}
export const LOCATION_MARKERS=['dot','city','battle','none'];
export function drawLocationMarker(ctx,{style,emblem,x,y,color='#d8b777',background='#101b2b',size=58,motion='none',elapsed=0}){
 if(style==='none')return true;
 if(!['city','battle'].includes(style))return false;
 ctx.save();ctx.translate(x,y);ctx.scale(size/58,size/58);ctx.lineJoin='round';ctx.lineCap='round';
 if(emblem==='fort'){
  const u=Math.max(0,Math.min(1,elapsed/.52)),build=motion==='build'?1-Math.pow(1-u,3):1;
  if(motion==='build'&&elapsed<.85){const q=Math.max(0,elapsed/.85);ctx.strokeStyle='#F4F6FA';const opacity=ctx.globalAlpha;ctx.globalAlpha*=.6*(1-q);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,24,18+q*31,6+q*12,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=opacity;}
  ctx.save();ctx.beginPath();ctx.rect(-38,29-70*build,76,70*build);ctx.clip();ctx.translate(0,(1-build)*7);
  ctx.shadowColor='#0008';ctx.shadowBlur=7;ctx.fillStyle='#18365A';ctx.strokeStyle='#F4F6FA';ctx.lineWidth=1.7;
  ctx.beginPath();ctx.moveTo(-26,24);ctx.lineTo(-26,-12);ctx.lineTo(-20,-12);ctx.lineTo(-20,-6);ctx.lineTo(-14,-6);ctx.lineTo(-14,-12);ctx.lineTo(-8,-12);ctx.lineTo(-8,0);ctx.lineTo(8,0);ctx.lineTo(8,-12);ctx.lineTo(14,-12);ctx.lineTo(14,-6);ctx.lineTo(20,-6);ctx.lineTo(20,-12);ctx.lineTo(26,-12);ctx.lineTo(26,24);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;
  ctx.beginPath();ctx.rect(-9,-22,18,46);ctx.fill();ctx.stroke();ctx.fillStyle='#F4F6FA';for(const x of [-6,1])ctx.fillRect(x,-23,5,6);
  ctx.fillStyle='#BA3042';ctx.fillRect(-25,17,50,5);ctx.fillStyle='#0B192B';ctx.beginPath();ctx.moveTo(-5,24);ctx.lineTo(-5,12);ctx.quadraticCurveTo(0,5,5,12);ctx.lineTo(5,24);ctx.fill();
  ctx.strokeStyle='#F4F6FA';ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(0,-37);ctx.stroke();
  const wave=motion==='build'?Math.sin(elapsed*5)*2:0;ctx.fillStyle='#BA3042';ctx.beginPath();ctx.moveTo(1,-37);ctx.quadraticCurveTo(9,-40+wave,18,-34+wave);ctx.lineTo(17,-27+wave);ctx.quadraticCurveTo(8,-33+wave,1,-30);ctx.closePath();ctx.fill();ctx.strokeStyle='#F4F6FA';ctx.lineWidth=.8;ctx.stroke();
  ctx.restore();ctx.restore();return true;
 }
 if(emblem==='eic'){
  // Editorial Company seal, not a reproduction of a dated historical flag.
  ctx.shadowColor='#0009';ctx.shadowBlur=9;ctx.fillStyle='#18365A';ctx.strokeStyle='#F4F6FA';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,29,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
  ctx.strokeStyle='#BA3042';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,24,Math.PI*.12,Math.PI*.88);ctx.stroke();
  ctx.fillStyle='#F4F6FA';ctx.beginPath();ctx.moveTo(-17,1);ctx.lineTo(17,1);ctx.lineTo(11,8);ctx.lineTo(-10,8);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#F4F6FA';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-20);ctx.stroke();
  ctx.fillStyle='#F4F6FA';ctx.beginPath();ctx.moveTo(-3,-18);ctx.lineTo(-14,-2);ctx.lineTo(-3,-2);ctx.closePath();ctx.fill();
  ctx.fillStyle='#BA3042';ctx.beginPath();ctx.moveTo(3,-18);ctx.lineTo(14,-2);ctx.lineTo(3,-2);ctx.closePath();ctx.fill();
  ctx.fillStyle='#F4F6FA';ctx.font='700 13px "Invincible Sans", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('EIC',0,17);
  ctx.restore();return true;
 }
 ctx.shadowColor='#000b';ctx.shadowBlur=8;ctx.fillStyle=background;ctx.strokeStyle=color;ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(27,-16);ctx.lineTo(27,16);ctx.lineTo(0,30);ctx.lineTo(-27,16);ctx.lineTo(-27,-16);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;
 if(style==='city'){
  ctx.beginPath();ctx.moveTo(-17,15);ctx.lineTo(-17,-14);ctx.lineTo(-10,-14);ctx.lineTo(-10,-7);ctx.lineTo(-4,-7);ctx.lineTo(-4,-14);ctx.lineTo(4,-14);ctx.lineTo(4,-7);ctx.lineTo(10,-7);ctx.lineTo(10,-14);ctx.lineTo(17,-14);ctx.lineTo(17,15);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-5,15);ctx.lineTo(-5,6);ctx.quadraticCurveTo(0,-2,5,6);ctx.lineTo(5,15);ctx.stroke();
 }else for(const mirror of [-1,1]){
  ctx.save();ctx.scale(mirror,1);ctx.beginPath();ctx.moveTo(-13,18);ctx.lineTo(13,-12);ctx.lineTo(17,-20);ctx.lineTo(9,-16);ctx.lineTo(-17,14);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-19,7);ctx.lineTo(-8,18);ctx.moveTo(-14,14);ctx.lineTo(-21,22);ctx.stroke();ctx.restore();
 }
 ctx.restore();return true;
}
