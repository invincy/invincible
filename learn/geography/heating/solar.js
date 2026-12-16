const pi=Math.PI,{sin,cos,sqrt,asin,atan2}=Math;
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
export async function solarScene(canvas){
 const img=new Image();img.src=new URL('../images/earth-blue-marble.webp',import.meta.url);await img.decode();
 const make=n=>Object.assign(document.createElement('canvas'),{width:n,height:n});
 const src=make(2048);src.height=1024;const sc=src.getContext('2d');sc.drawImage(img,0,0);
 const tex=sc.getImageData(0,0,2048,1024).data,N=800,sphere=make(N),gc=sphere.getContext('2d'),pixels=gc.createImageData(N,N),out=pixels.data;
 const rows=new Int32Array(N),cols=new Uint16Array(N*N),light=new Float32Array(N*N),rim=new Float32Array(N*N);
 for(let j=0;j<N;j++){
 let y=(j+.5)*2/N-1;rows[j]=Math.floor(1024*(.5+asin(y)/pi))*2048;
 for(let i=0;i<N;i++){
 let x=(i+.5)*2/N-1,z=sqrt(1-x*x-y*y),k=j*N+i;if(!isFinite(z))continue;
 cols[k]=Math.floor(2048*(.5+atan2(x,z)/(2*pi)));light[k]=.22+1.29*sqrt(Math.max(0,-x*.86+z*.51));rim[k]=(1-z)**3;out[k*4+3]=255;
 }}
 const c=canvas.getContext('2d',{alpha:false});
 return function frame(t,latitude=null,air=true){
 const W=canvas.width,H=canvas.height,S=Math.min(W,H),P=H>W,lab=latitude!==null;
 const ramp=(a,b)=>smooth((t-a)/(b-a)),gold='#ffce69',blue='#64defd',white='#f6f9ff';
 const line=(points,col,w=2,a=1)=>{c.globalAlpha=clamp(a);c.beginPath();for(let p of points)c.lineTo(...p);c.strokeStyle=col;c.lineWidth=w*S/900;c.stroke();c.globalAlpha=1};
 function ellipse(x,y,a,b,col,opacity=1){c.globalAlpha=clamp(opacity);c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,2*pi);c.fill();c.globalAlpha=1}
 function glow(x,y,r,col,a=1){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');ellipse(x,y,r,r,g,a)}
 function label(str,x,y,size,col=white){c.font='600 '+Math.round(size*S)+'px Arial';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.shadowColor='#001025';c.shadowBlur=9;c.fillText(str,x,y,W*.94);c.shadowBlur=0}
 let bg=c.createRadialGradient(W*.53,H*.49,0,W*.53,H*.49,W*.87);bg.addColorStop(0,'#112b49');bg.addColorStop(1,'#030916');c.fillStyle=bg;c.fillRect(0,0,W,H);
 for(let i=1;i<420;i++)ellipse((i*233.71+t*.55)%W,(i*i*81.27)%H,S*.001,S*.001,white,.13+.26*sin(i)**2);
 if(!lab&&t>=5.8&&t<20.95){
 const k=ramp(10.5,14.9),tilt=k*1.05,cy=H*.50,x=W*.65,r=S*(P?.096:.133),a=r/cos(tilt),b=r,tx=W*.18;
 
 
 c.save();c.transform(1,0,0,1,x,cy);c.fillStyle='#1b354f';c.fillRect(-S*.35,-S*.34,S*.7,S*.68);
 for(let i=-6;i<=6;i++){let z=S*i*.055;line([[z,-S*.34],[z,S*.34]],blue,1,.15);line([[-S*.35,z],[S*.35,z]],blue,1,.15)}
 c.save();c.rotate(tilt*.36);ellipse(0,0,a,b,gold,.94*cos(tilt));glow(0,0,r*1.8,'#fff7be',.72*cos(tilt));c.beginPath();c.ellipse(0,0,a,b,0,0,2*pi);c.strokeStyle=gold;c.lineWidth=2;c.stroke();c.restore();c.restore();
 const y=cy+k*S*.27,angle=atan2(cy-y,x-tx);
 for(let j=-30;j<=30;j++){let f=j/30;line([[tx,y+f*S*.032],[x+f*a*.24,cy+f*b]],gold,5,.049)}
 c.save();c.translate(tx,y);c.rotate(angle);let g=c.createLinearGradient(0,-S*.046,0,S*.046);['#45627b','#afcad8','#2a4055','#09101a'].forEach((v,i)=>g.addColorStop(i/3,v));c.fillStyle=g;c.fillRect(-S*.154,-S*.026,S*.11,S*.052);c.fillRect(-S*.055,-S*.043,S*.058,S*.086);for(let j=1;j<8;j++)line([[-S*(.06+j*.01),-S*.024],[-S*(.06+j*.01),S*.024]],'#061826',3,.6);ellipse(0,0,S*.012,S*.04,white);glow(0,0,S*.092,'#ffdc82',.92);c.restore();
 label(t<10.5?'Direct light':'Same light, larger area',W*.5,H*.14,.052);if(t>14)label('Less energy per unit area',W*.5,H*.86,.038,gold);return
 }
 const intro=!lab&&t<5.8,finish=!lab&&t>=46.3;
 const close=lab?0:ramp(37.3,39.8)*(1-ramp(44.7,46.3));
 const end=lab?0:ramp(55,56.5);
 const base=S*(P?.372:.35)*(intro?1.12:finish?1+.04*sin(t):1);
 const r=base*(1+close*(P?3.55:4.6));
 const cx=W*(P?.576:.643)*(1-close)+close*W*.5+(r-base+base*close)*.621-end*W*(P?.076:.025);
 const cy=H*.5+(r-base+base*close)*.866+close*S*.028;
 let shift=Math.round(2048*((t*1.45+42)/360))&2047;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const k=j*N+i,m=4*k;if(!out[m+3])continue;const p=4*(rows[j]+((cols[k]+shift)&2047)),l=light[k],a=rim[k];
 out[m]=tex[p]*l+38*a;out[m+1]=tex[p+1]*l+138*a;out[m+2]=tex[p+2]*l+211*a+12;
 }
 gc.putImageData(pixels,0,0);glow(cx,cy,r*1.24,'#359cff',.66);c.drawImage(sphere,cx-r,cy-r,2*r,2*r);
 function arc(rad,col,w,a){c.globalAlpha=a;c.beginPath();c.arc(cx,cy,rad,0,2*pi);c.strokeStyle=col;c.lineWidth=S*w;c.stroke();c.globalAlpha=1}
 arc(r,'#98eaff',.003,.85);
 let sx=-S*.032;glow(sx,cy,S*.4,'#ff9829',.55);glow(sx,cy,S*.205,'#ffe988');ellipse(sx,cy,S*.102,S*.102,'#fff6c4');
 if(end>0){
 if(P){label('NEXT  /  CHAPTER 3',W*.5,H*.182,.038,blue);label('Coriolis Effect',W*.5,H*.244,.071)}
 else{label('NEXT  /  CHAPTER 3',W*.23,H*.41,.031,blue);label('Coriolis Effect',W*.23,H*.50,.067)}
 return
 }
 if(intro||finish){
 for(let i=-8;i<=8;i++){let y=i/9;line([[cx-r*sqrt(1-y*y),cy+r*y],[cx+r*sqrt(1-y*y),cy+r*y]],Math.abs(i)<3?gold:blue,1.5,.23)}
 for(let i=-1;i<=1;i++){let y=cy+i*r*.86,w=r*(i?.51:.99);glow(cx,y,w*.66,i?'#61cfff':'#fb862d',.32);line([[cx-w,y],[cx+w,y]],i?blue:gold,2.5,.94)}
 if(t<55){label('Equator',cx,cy-.06*S,.036,gold);label('North Pole',cx,cy-r+.032*S,.032,blue);label('South Pole',cx,cy+r-.028*S,.032,blue)}
 if(finish)for(let i=-9;i<=9;i++){let y=i/10;line([[cx-r*sqrt(1-y*y),cy+y*r],[cx+r*sqrt(1-y*y),cy+y*r]],Math.abs(i)<4?'#ff942c':blue,26,.2*ramp(46,49))}
 if(t>50)for(let sign of [-1,1])for(let j=0;j<6;j++){let q=(t*.33+j/6)%1,pts=[];for(let k=0;k<=20;k++){let v=q*.8+k*.009;pts.push([cx+r*(-.46+.86*v+.14*sin(v*pi)),cy+sign*r*(.08+.59*v)])}line(pts,white,3,.85*sin(q*pi))}
 label(intro?'One Sun. Different temperatures.':t<55?'Unequal heating':'Coriolis effect',W*.5,H*(P?.16:.06),P?.048:.044);return
 }
 const lat=lab?latitude:60,showAir=lab?air:t>37.2,high=lab||t>=31.65,low=lab||t<37.3;
 if(showAir){arc(1.07*r,blue,.14*r/S,.17);arc(1.14*r,blue,.0016,.6)}
 function ray(y,xend,alpha){
 let x0=S*.058*(1-close);line([[x0,y],[xend,y]],gold,2.2,alpha*.81);
 for(let i=0;i<4;i++){let q=(i*.25+t*.23)%1,x=x0+q*(xend-x0);line([[Math.max(x0,x-S*.035),y],[x,y]],'#fff7ca',3,alpha)}
 }
 if(t<25.5&&!lab){for(let j=-5;j<=5;j++){let b=j*.17;ray(cy+r*b,cx-r*sqrt(1-b*b),ramp(21,23))}}
 else for(let a of [0,lat]){
 
 let v=sin(a*pi/180),opacity=(a===0?low:high)?1:.22;
 let half=.058,pts=[];
 for(let j=-6;j<=6;j++){let h=v+j*half/6,y=cy-h*r,x=cx-r*sqrt(1-h*h);pts.push([x,y]);ray(y,x,opacity*(j%3===0?.98:.24));
 if(showAir&&j===0){let left=cx-r*sqrt(1.14**2-h*h);line([[left,y],[x,y]],blue,8,1);
 for(let n=0;n<8;n++){let f=(t*.59+n/8)%1;ellipse(left+(x-left)*f,y+sin(n*7)*f*S*.045,S*.0028,S*.0028,white,1-f)}}}
 line(pts,'#ffac26',19,opacity*.58);line(pts,'#fff9b3',8,opacity);let p=pts[6];glow(...p,S*.068,'#ffb334',opacity*.8);
 if(close<.01&&(a===0||v>.27))label(a===0?'Equator':Math.round(a)+'° N',p[0]+S*.105,p[1],.033,white);
 if(lat===0)break;
 }
 if(close>.25){
 const yy=cy-r*sin(pi/3),left=cx-r*sqrt(1.14**2-.75),right=cx-r*.5;
 const f=clamp((close-.25)/.75);
 line([[left,yy],[right,yy]],'#55e5ff',14,f*.55);
 for(let x of [left,right])line([[x,yy-.018*S],[x,yy+.018*S]],white,3,f);
 if(close>.93){
 label('Atmosphere',(left+right)/2,yy-.177*S,.038,blue);
 label('Surface',right+.057*S,yy+.105*S,.032,white);
 const q=ramp(41.6,42.1);
 for(let i=0;i<11;i++){
 let x=left+(right-left)*(.15+.7*(i%5)/5),v=(t*.7+i*.31)%1;
 let dx=S*v*(.045+.08*sin(i*5)),dy=S*v*(i%2?-.24:.26);
 line([[x,yy],[x+dx,yy+dy]],gold,1.8,q*(1-v));ellipse(x+dx,yy+dy,S*.004,S*.004,gold,q*(1-v));
 }
 if(t>43.6)for(let i=0;i<4;i++)glow(left+(right-left)*(.22+i*.17),yy,.048*S,'#ff954a',.5+.4*sin(t*6+i));
 }
 }
 if(lab||close<.014||close>.87)label(lab?'Solar angle':t<25.5?'Parallel sunlight':t<31.65?'Direct sunlight':t<37.2?'Oblique sunlight':t<41.7?'Longer path through air':t<43.7?'Scattering':'Absorption',W*.5,H*(P?.15:.065),.048);
 if(lab){
 label('Equinox noon · '+Math.round(100*cos(lat*pi/180))+'% of equatorial intensity',W*.5,H*(P?.85:.94),.032,gold);
 label('Angle alone · before atmospheric losses',W*.5,H*(P?.89:.982),.026,white)
 }else if(t>32&&t<37.2)label('Same beam  ·  twice the area at 60°',W*.5,H*(P?.85:.95),.036,gold);
 }
}
