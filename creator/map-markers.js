// Optional, resolution-independent location emblems. Unselected layers keep their saved dot.
export const LOCATION_MARKERS=['dot','city','battle'];
export function drawLocationMarker(ctx,{style,emblem,x,y,color='#d8b777',background='#101b2b',size=58}){
 if(!['city','battle'].includes(style))return false;
 ctx.save();ctx.translate(x,y);ctx.scale(size/58,size/58);ctx.lineJoin='round';ctx.lineCap='round';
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
