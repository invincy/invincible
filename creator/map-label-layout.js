// Authored label placement uses reference pixels, independently of map zoom.
export const LABEL_PLACEMENTS=['auto','right','left','top','bottom'];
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
