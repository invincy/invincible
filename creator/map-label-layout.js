// Authored label placement uses reference pixels, independently of map zoom.
export const LABEL_PLACEMENTS=['auto','right','left','top','bottom'];
export const LABEL_FLAGS=['none','union-1606','union-1801'];
export const labelFlagInset=layer=>layer?.labelFlag&&layer.labelFlag!=='none'||layer?.labelFlagKeyframes?.some(k=>k.flag!=='none')?64:0;
export function labelFlagAt(layer,time){let flag=layer?.labelFlag||'none';for(const key of layer?.labelFlagKeyframes||[])if(time>=key.timeSeconds)flag=key.flag;return flag;}
export function drawLabelFlag(ctx,r,layer,time,alpha){
 const flag=labelFlagAt(layer,time);if(flag==='none')return;
 const x=r.x+16,y=r.y+r.h/2-11.5;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(46/60,23/30);
 ctx.beginPath();ctx.rect(0,0,60,30);ctx.clip();ctx.fillStyle='#18365A';ctx.fillRect(0,0,60,30);
 const cross=(color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(60,30);ctx.moveTo(60,0);ctx.lineTo(0,30);ctx.stroke();};
 cross('#F4F6FA',6);
 if(flag==='union-1801'){
  ctx.save();ctx.beginPath();ctx.moveTo(30,15);ctx.lineTo(60,15);ctx.lineTo(60,30);ctx.closePath();ctx.moveTo(30,15);ctx.lineTo(30,30);ctx.lineTo(0,30);ctx.closePath();ctx.moveTo(30,15);ctx.lineTo(0,15);ctx.lineTo(0,0);ctx.closePath();ctx.moveTo(30,15);ctx.lineTo(30,0);ctx.lineTo(60,0);ctx.closePath();ctx.clip();cross('#BA3042',4);ctx.restore();
 }
 ctx.fillStyle='#F4F6FA';ctx.fillRect(25,0,10,30);ctx.fillRect(0,10,60,10);ctx.fillStyle='#BA3042';ctx.fillRect(27,0,6,30);ctx.fillRect(0,12,60,6);
 const sheen=ctx.createLinearGradient(0,0,60,0),glow=.09+.035*Math.sin(time*1.5);sheen.addColorStop(0,'rgba(255,255,255,0)');sheen.addColorStop(.45,'rgba(255,255,255,'+glow+')');sheen.addColorStop(1,'rgba(0,0,0,.10)');ctx.fillStyle=sheen;ctx.fillRect(0,0,60,30);ctx.restore();
 ctx.save();ctx.globalAlpha=alpha*.5;ctx.strokeStyle='#18365A';ctx.lineWidth=.7;ctx.strokeRect(x,y,46,23);ctx.beginPath();ctx.moveTo(r.x+72,r.y+10);ctx.lineTo(r.x+72,r.y+r.h-10);ctx.stroke();ctx.restore();
}
export function fixedLabelRect(layer,x,y,w,h,gap){
 const side=layer?.labelPlacement;if(!side||side==='auto')return null;
 const at={right:[x+gap,y-h/2],left:[x-w-gap,y-h/2],top:[x-w/2,y-h-gap],bottom:[x-w/2,y+gap]}[side];
 return at?{x:at[0],y:at[1],w,h}:null;
}
export function labelPresentation(p,layer){
 return {...p,...(layer?.labelCardColor?{cardColor:layer.labelCardColor}:{}),...(layer?.labelBorderColor?{accentColor:layer.labelBorderColor,borderOpacity:.9}:{})};
}
export function drawCartouche(ctx,r,p,alpha,layer){
 if(layer?.labelFrame!=='cartouche')return false;
 ctx.save();ctx.globalAlpha=alpha*.96;ctx.fillStyle=p.cardColor;ctx.strokeStyle=p.accentColor;ctx.lineWidth=1.5;
 ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,4);ctx.fill();ctx.stroke();
 ctx.globalAlpha=alpha*.55;ctx.lineWidth=.7;ctx.beginPath();ctx.roundRect(r.x+4,r.y+4,r.w-8,r.h-8,2);ctx.stroke();
 ctx.globalAlpha=alpha;ctx.strokeStyle='#BA3042';ctx.lineWidth=2;ctx.beginPath();for(const x of [r.x+8,r.x+r.w-8]){ctx.moveTo(x,r.y+r.h/2-7);ctx.lineTo(x,r.y+r.h/2+7);}ctx.stroke();
 ctx.restore();return true;
}
