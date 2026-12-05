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
