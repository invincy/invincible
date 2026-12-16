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
 const sun=make(800),su=sun.getContext('2d'),surface=su.createImageData(800,800);
 for(let j=0;j<800;j++)for(let i=0;i<800;i++){
 let x=i/400-1,y=j/400-1,z=sqrt(1-x*x-y*y);if(!isFinite(z))continue;
 let n=0;for(let f of [8,16,32,64,128,256])n+=sin(f*x+3*sin(f*y+z*f)+n)*cos(f*y+2*sin(f*z)+n)*.24;
 let k=4*(j*800+i);surface.data.set([255,130+88*z+65*n,29+73*z+66*n,255],k)
 }
 su.putImageData(surface,0,0);
 const c=canvas.getContext('2d',{alpha:false});
 return function frame(t,latitude=null,air=true){
 const W=canvas.width,H=canvas.height,S=Math.min(W,H),P=H>W,lab=latitude!==null;
 const ramp=(a,b)=>smooth((t-a)/(b-a)),gold='#ffce69',blue='#64defd',white='#f6f9ff';
 const line=(points,col,w=2,a=1)=>{c.globalAlpha=clamp(a);c.beginPath();for(let p of points)c.lineTo(...p);c.strokeStyle=col;c.lineWidth=w*S/900;c.stroke();c.globalAlpha=1};
 function ellipse(x,y,a,b,col,opacity=1){c.globalAlpha=clamp(opacity);c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,2*pi);c.fill();c.globalAlpha=1}
 function glow(x,y,r,col,a=1){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');ellipse(x,y,r,r,g,a)}
 function label(str,x,y,size,col=white){c.font='600 '+Math.round(size*S)+'px Arial';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.shadowColor='#001025';c.shadowBlur=S*.008;c.lineWidth=S*.004;c.strokeStyle='rgba(3,15,29,.66)';c.strokeText(str,x,y,W*.94);c.fillText(str,x,y,W*.94);c.fillText(str,x,y,W*.94);c.shadowBlur=0}
 let bg=c.createRadialGradient(W*.53,H*.49,0,W*.53,H*.49,W*.87);bg.addColorStop(0,'#112b49');bg.addColorStop(1,'#030916');c.fillStyle=bg;c.fillRect(0,0,W,H);
 const orbit=lab?1:ramp(0,3.28),swing=sin(orbit*pi/2);
 for(let i=1;i<420;i++)ellipse((i*233.71+t*.55+W*.34*(1-swing))%W,(i*i*81.27)%H,S*.001,S*.001,white,.13+.26*sin(i)**2);
 if(!lab&&t>=5.8&&t<20.95){
 const k=ramp(10.5,14.9),tilt=k*1.05,cy=H*.50,x=W*.65,r=S*(P?.096:.133),a=r/cos(tilt),b=r,tx=W*.18;
 
 
 const focus=ramp(6.25,9.85)*(1-ramp(10,11.7))*.92+ramp(12,17.9)*(1-ramp(19,20.95))*.57;
 const zoom=1+focus+(t-5.8)*.006;
 c.save();c.translate(W*(.65-focus*.16),H*.5);c.scale(zoom,zoom);c.translate(-x,-cy);
 c.save();c.transform(1,0,0,1,x,cy);c.fillStyle='#1b354f';c.fillRect(-S*.35,-S*.34,S*.7,S*.68);
 for(let i=-6;i<=6;i++){let z=S*i*.055;line([[z,-S*.34],[z,S*.34]],blue,1,.15);line([[-S*.35,z],[S*.35,z]],blue,1,.15)}
 c.save();c.rotate(tilt*.36);ellipse(0,0,a,b,gold,.94*cos(tilt));glow(0,0,r*1.8,'#fff7be',.72*cos(tilt));c.beginPath();c.ellipse(0,0,a,b,0,0,2*pi);c.strokeStyle=gold;c.lineWidth=2;c.stroke();c.restore();c.restore();
 const y=cy+k*S*.27,angle=atan2(cy-y,x-tx);
 for(let j=-30;j<=30;j++){let f=j/30;line([[tx,y+f*S*.032],[x+f*a*.24,cy+f*b]],gold,5,.049)}
 c.save();c.translate(tx,y);c.rotate(angle);let g=c.createLinearGradient(0,-S*.046,0,S*.046);['#45627b','#afcad8','#2a4055','#09101a'].forEach((v,i)=>g.addColorStop(i/3,v));c.fillStyle=g;c.fillRect(-S*.154,-S*.026,S*.11,S*.052);c.fillRect(-S*.055,-S*.043,S*.058,S*.086);for(let j=1;j<8;j++)line([[-S*(.06+j*.01),-S*.024],[-S*(.06+j*.01),S*.024]],'#061826',3,.6);ellipse(0,0,S*.012,S*.04,white);glow(0,0,S*.092,'#ffdc82',.92);c.restore();
 c.restore();label(t<10.5?'Direct light':'Same light, larger area',W*.5,H*(P?.17:.089),.052);if(t>14)label('Less energy per unit area',W*.5,H*(P?.83:.923),.038,gold);return
 }
 const intro=!lab&&t<5.8,finish=!lab&&t>=46.3;
 const close=lab?0:ramp(37.2,39.8)*(1-ramp(44.7,46.3));
 const end=lab?0:ramp(55,57.5);
 const base=S*(P?.372:.35);
 let r=base,cx=W*(P?.576:.643),cy=H*.50;
 let sx=-S*.032,sr=S*.102,sy=cy;
 if(intro){
  const push=ramp(3.05,6.25),depth=cos(orbit*pi/2);
  sx=W*(.50-(P?.335:.305)*swing)-push*W*.29;sy=H*(.5+.052*depth);
  sr=S*((P?.127:.192)+.51*depth**3+.035*push);
  r=S*((P?.23:.282)*(1-.53*depth)+.144*push);
  cx=W*(.5+(P?.203:.183)*swing-.12*push);cy=H*(.5-.10*depth);
 }else if(finish){
  let lift=ramp(46.3,49.6),follow=ramp(49.6,54.99),drift=ramp(55,63.36);
  r=base*(1+.18*lift-.16*follow+(P?.036:.13)*end+.057*drift);
  cx+=W*((P?-.076:-.114)*lift+(P?0:.127)*follow+.031*drift);
  cy+=S*(.029*lift-.029*follow+.035*drift);
 }else if(!lab){
  let travel=ramp(20.95,25.5),focus=ramp(25.15,28.62),bend=ramp(30.75,33.95);
  let angle=pi/3*bend,lock=focus*(1-ramp(44.7,46.3));
  let mag=1-.17*(1-travel)+focus*((P?2.55:3.28)+.36*ramp(28.4,31)-2.61*sin(pi*bend)**2+.37*ramp(34,37.2)+.47*ramp(37.2,41)+.12*ramp(41,44.7))*(1-ramp(44.7,46.3));
  r=base*mag;
  cx=(cx+W*.075*(1-travel))*(1-lock)+lock*(W*(.52+.085*bend-.025*close)+r*cos(angle));
  cy=H*.5+lock*(r*sin(angle)+S*(.03+.05*sin(bend*pi)));
  sx=S*(-.24-.12*travel-.4*focus);sr=S*(.316+.05*travel);
 }
 let shift=Math.round(2048*((t*1.45+42)/360))&2047;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 const k=j*N+i,m=4*k;if(!out[m+3])continue;const p=4*(rows[j]+((cols[k]+shift)&2047)),l=intro&&orbit<1?light[k]*swing+(1-swing)*1.16:light[k],a=rim[k];
 out[m]=tex[p]*l+38*a;out[m+1]=tex[p+1]*l+138*a;out[m+2]=tex[p+2]*l+211*a+12;
 }
 gc.putImageData(pixels,0,0);glow(cx,cy,r*1.24,'#359cff',.66);c.drawImage(sphere,cx-r,cy-r,2*r,2*r);
 function arc(rad,col,w,a){c.globalAlpha=a;c.beginPath();c.arc(cx,cy,rad,0,2*pi);c.strokeStyle=col;c.lineWidth=S*w;c.stroke();c.globalAlpha=1}
 arc(r,'#98eaff',.003,.85);
 if(!finish&&sx+sr*3>0){
 if(intro&&orbit>.38)for(let i=-3;i<=3;i++){
 let f=i/4,ex=cx-r*sqrt(1-f*f),ey=cy+r*f,ox=sx+sr*.75,oy=sy+sr*f*.76;
 if(ex>ox){line([[ox,oy],[ex,ey]],gold,1.8,.46*ramp(1,2.7));
 let u=(t*.55+i+3)%1;ellipse(ox+(ex-ox)*u,oy+(ey-oy)*u,.004*S,.004*S,white,.91*ramp(1,2.7))}
 }
 glow(sx,sy,sr*2.55,'#ff7621',.61);glow(sx,sy,sr*1.38,'#ffcb5a',1);
 c.save();c.translate(sx,sy);c.rotate(t*.067);
 for(let i=0;i<260;i++){let a=i*2.4,h=sr*(1.02+.073*sin(i*23+t)**2);line([[sr*cos(a),sr*sin(a)],[h*cos(a),h*sin(a)]],gold,1.4,.23)}
 c.drawImage(sun,-sr,-sr,sr*2,sr*2);c.restore()
 }
 if(end>0){
 if(P){label('NEXT  /  CHAPTER 3',W*.5,H*.182,.038,blue);label('Coriolis Effect',W*.5,H*.244,.071)}
 else{label('NEXT  /  CHAPTER 3',W*.23,H*.41,.031,blue);label('Coriolis Effect',W*.23,H*.50,.067)}
 return
 }
 if(intro&&t<2.65)return;
 if(intro||finish){
 c.globalAlpha=intro?ramp(2.65,3.4):1;
 for(let i=-8;i<=8;i++){let y=i/9;line([[cx-r*sqrt(1-y*y),cy+r*y],[cx+r*sqrt(1-y*y),cy+r*y]],Math.abs(i)<3?gold:blue,1.5,.23)}
 for(let i=-1;i<=1;i++){let y=cy+i*r*.86,w=r*(i?.51:.99);glow(cx,y,w*.66,i?'#61cfff':'#fb862d',.32);line([[cx-w,y],[cx+w,y]],i?blue:gold,2.5,.94)}
 if(t<55&&t>=3.22){label('Equator',cx,cy-.06*S,.036,gold);label('North Pole',cx,cy-r+.032*S,.032,blue);label('South Pole',cx,cy+r-.028*S,.032,blue)}
 if(finish)for(let i=-9;i<=9;i++){let y=i/10;line([[cx-r*sqrt(1-y*y),cy+y*r],[cx+r*sqrt(1-y*y),cy+y*r]],Math.abs(i)<4?'#ff942c':blue,26,.2*ramp(46,49))}
 if(t>50)for(let sign of [-1,1])for(let j=0;j<6;j++){let q=(t*.33+j/6)%1,pts=[];for(let k=0;k<=20;k++){let v=q*.8+k*.009;pts.push([cx+r*(-.46+.86*v+.14*sin(v*pi)),cy+sign*r*(.08+.59*v)])}line(pts,white,3,.85*sin(q*pi))}
 if(!intro||t>3.05)label(intro?'One Sun. Different temperatures.':t<55?'Unequal heating':'Coriolis effect',W*.5,H*(P?.16:.06),P?.048:.044);return
 }
 const lat=lab?latitude:60,showAir=lab?air:t>37.2,high=lab||t>=31.65,low=lab||t<37.3;
 if(showAir){arc(1.07*r,blue,.14*r/S,.17);arc(1.14*r,blue,.0016,.6)}
 function ray(y,xend,alpha){
 let x0=lab?S*.058:Math.max(0,sx+sqrt(Math.max(0,sr*sr-(y-sy)**2)));line([[x0,y],[xend,y]],gold,2.2,alpha*.81);
 for(let i=0;i<4;i++){let q=(i*.25+t*.23)%1,x=x0+q*(xend-x0);line([[Math.max(x0,x-S*.035),y],[x,y]],'#fff7ca',3,alpha)}
 }
 if(t<25.5&&!lab){for(let j=-5;j<=5;j++){let b=j*.17;ray(cy+r*b,cx-r*sqrt(1-b*b),ramp(20.95,21.85))}}
 else for(let a of [0,lat]){
 
 let v=sin(a*pi/180),opacity=(a===0?low:high)?1:.22;
 let half=.058,pts=[];
 for(let j=-6;j<=6;j++){let h=v+j*half/6,y=cy-h*r,x=cx-r*sqrt(1-h*h);pts.push([x,y]);ray(y,x,opacity*(j%3===0?.98:.24));
 if(showAir&&j===0){let left=cx-r*sqrt(1.14**2-h*h);line([[left,y],[x,y]],blue,8,1);
 for(let n=0;n<8;n++){let f=(t*.59+n/8)%1;ellipse(left+(x-left)*f,y+sin(n*7)*f*S*.045,S*.0028,S*.0028,white,1-f)}}}
 line(pts,'#ffac26',19,opacity*.58);line(pts,'#fff9b3',8,opacity);let p=pts[6];glow(...p,S*.068,'#ffb334',opacity*.8);
 if(!lab&&t>26&&t<37.2&&((a===0&&t<31.58)||(a!==0&&t>32.16))){
 let u=a*pi/180,len=S*.26,alpha=ramp(26,27)*(1-ramp(36.3,37.2))*(a?ramp(32.16,33.7):1-ramp(30.6,31.5));
 let [x,y]=p;
 c.save();c.translate(x,y);c.rotate(u);
 line([[0,-len],[0,len]],white,2,.8*alpha);
 c.setLineDash([S*.012,S*.009]);line([[0,0],[-len,0]],white,2,alpha);c.restore();
 if(!a){let d=S*.048;line([[x-d,y],[x-d,y-d],[x,y-d]],white,3,alpha)}
 else{c.beginPath();c.arc(x,y,S*.097,pi,pi+u);c.strokeStyle=white;c.lineWidth=S*.003;c.globalAlpha=alpha;c.stroke();c.globalAlpha=1}
 }
 if(close<.01&&(a===0||v>.27)&&p[1]>H*(P?.20:.12)&&p[1]<H*(P?.79:.89)&&p[0]<W-S*.14)label(a===0?'Equator':Math.round(a)+'° N',p[0]+S*.125,p[1]+(lab?0:S*.035),.036,white);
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
 label(lab?'Solar angle':t<25.5?'Parallel sunlight':t<31.65?'Direct sunlight':t<37.2?'Oblique sunlight':t<41.7?'Longer path through air':t<43.7?'Scattering':'Absorption',W*.5,H*(P?.15:.065),.048);
 if(lab){
 label('Equinox noon · '+Math.round(100*cos(lat*pi/180))+'% of equatorial intensity',W*.5,H*(P?.85:.94),.032,gold);
 label('Angle alone · before atmospheric losses',W*.5,H*(P?.89:.982),.026,white)
 }else if(t>33.6&&t<37.2)label('Same beam  ·  twice the area at 60°',W*.5,H*(P?.81:.91),.036,gold);
 }
}
