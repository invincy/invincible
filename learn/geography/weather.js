import {parcelAt} from './coriolis/model.js';
const D=Math.PI/180,blue='#68e0ff',gold='#ffb465',white='#effbff',mint='#7df1bc';
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
export function mountWeather(host){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{alpha:false});
 canvas.width=1280;canvas.height=720;canvas.className='weather-film';host.append(canvas);
 const img=new Image();img.src=new URL('./images/earth-blue-marble.webp',import.meta.url).href;
 const tile=document.createElement('canvas'),b=tile.getContext('2d',{willReadFrequently:true});
 const size=544,r=size/2,look=[],ready=img.decode().then(()=>{
 tile.width=2048;tile.height=1024;b.drawImage(img,0,0);const pixels=b.getImageData(0,0,2048,1024);
 tile.width=tile.height=size;const out=b.createImageData(size,size);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 let x=(i-r+.5)/r,y=(j-r+.5)/r,z=Math.sqrt(1-x*x-y*y);if(!z)continue;
 let row=Math.floor(512+Math.asin(y)*1024/Math.PI);
 look.push(4*(j*size+i),2048*row,Math.floor(1024+Math.atan2(x,z)*1024/Math.PI),.68+.48*z-.25*x-.22*y,1-z);
 }
 const data=new Float32Array(look);look.length=0;
 spin=lon=>{const shift=Math.round(lon*2048/360),p=pixels.data,q=out.data;
 for(let i=0;i<data.length;i+=5){const k=data[i],a=4*(data[i+1]+((data[i+2]+shift)&2047)),l=data[i+3],h=data[i+4];
 q[k]=p[a]*l+5+20*h;q[k+1]=p[a+1]*l+16+85*h;q[k+2]=p[a+2]*l+30+140*h;q[k+3]=255}
 b.putImageData(out,0,0)};
 });
 let spin=()=>{},time;
 function text(label,x,y,color=white,size=24,align='center'){
 c.save();c.font='600 '+size+'px "Segoe UI",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.shadowColor='#020a14';c.shadowBlur=7;c.strokeStyle='#041428bb';c.lineWidth=4;c.strokeText(label,x,y);c.fillText(label,x,y);c.restore()}
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 function line(points,col,w=2,dash=[]){c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath();for(let [x,y]of points)c.lineTo(x,y);c.stroke();c.setLineDash([])}
 function arrow(x,y,a,col,k=11){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(k,0);c.lineTo(-k,-k*.63);c.lineTo(-k*.55,0);c.lineTo(-k,k*.63);c.fill();c.restore()}
 function flow(points,col=blue,u=1,w=4){
 let p=points.map(v=>v.slice()),path=[];for(let i=0;i<=80*clamp(u);i++){let a=p.map(v=>v.slice()),t=i/80;for(let j=a.length-1;j>0;j--)for(let k=0;k<j;k++)for(let z=0;z<2;z++)a[k][z]+=(a[k+1][z]-a[k][z])*t;path.push(a[0])}
 if(path.length<2)return;line(path,col+'46',w*3);line(path,col,w);
 for(let i of [Math.floor(time*20%24)+1,Math.floor(time*20%24)+25,Math.floor(time*20%24)+49,path.length-1])if(i<path.length){let [x,y]=path[i];arrow(x,y,Math.atan2(y-path[i-1][1],x-path[i-1][0]),col,i===path.length-1?12:7)}
 }
 function globe(x,y,R,lon,tilt=0){
 spin(lon);c.save();c.translate(x,y);c.rotate(tilt*D);c.shadowBlur=38;c.shadowColor='#329fda98';c.drawImage(tile,-R,-R,R*2,R*2);c.shadowBlur=0;
 for(let lat=-60;lat<=60;lat+=30){let h=R*Math.sin(lat*D),w=R*Math.cos(lat*D);line([[-w,h],[w,h]],lat?'#bbecff40':'#eafaefb0',1.5)}
 for(let a=-180;a<=180;a+=30){let v=(a-lon)*D;if(Math.cos(v)<0)continue;line(Array.from({length:81},(_,j)=>[R*Math.sin(v)*Math.cos((j-40)*Math.PI/80),R*Math.sin((j-40)*Math.PI/80)]),'#b7eaff38',1)}
 c.restore()}
 function coriolis(s,k,u){
 let lat=s.latitude,h=s.heading,on=k>0;
 if(k===5){on=u>.12;lat=u<.26?30:u<.35?-30:45;h=u<.35?0:u<.4?90:u<.45?180:u<.5?270:0}
 const lon=86-Math.max(0,time-14.33625)*9;
 globe(334,368,242,lon);
 let y=368-242*Math.sin(lat*D),w=242*Math.cos(lat*D);
 line([[334-w,y],[334+w,y]],mint,3);dot(334,y,7,mint);text(lat?Math.abs(lat)+'° '+(lat>0?'N':'S'):'Equator',334,y-23,mint);
 if(on)flow([[78,384],[294,461],[590,384]],white,1,2);
 text(on?'West → East':'Rotation off',334,649,white,25);
 const a=h*D,dx=Math.sin(a),dy=-Math.cos(a),x=940-153*dx,Y=374-153*dy;
 for(let j=-3;j<=3;j++){line([[940+j*68,155],[940+j*68,593]],'#80ccef26',1);line([[708,374+j*68],[1172,374+j*68]],'#80ccef26',1)}
 for(let [l,X,H] of [['N',940,126],['S',940,621],['W',681,374],['E',1201,374]])text(l,X,H,'#accbdb',20);
 let progress=k===5?clamp((u-.49)*3):ease((u-(k===0?.35:.04))/.62);
 if(k===5&&u<.49)progress=.77;
 const points=[],scale=310/216000;
 let p;for(let j=0;j<=80;j++){p=parcelAt({latitude:lat,heading:h,rotating:on,seconds:10800*progress*j/80});points.push([x+p.x*scale,Y-p.y*scale])}
 line([[x,Y],[x+310*dx,Y+310*dy]],'#c0d6e8a9',3,[7,8]);dot(x,Y,8,white);
 let X=x+310*dx,H=Y+310*dy;dot(X,H,6,'#b5cdd9');if(!h||h===180){text('A',x-26,Y,white,20);text('B',X-26,H,white,20)}
 line(points,blue+'35',16);line(points,blue,5);let [px,py]=points.at(-1),ang=Math.atan2(-p.v,p.u);
 function vector(v,color,length){let q=[px+length*Math.cos(v),py+length*Math.sin(v)];line([[px,py],q],color,5);arrow(...q,v,color)}
 vector(ang,blue,64);if(on&&lat)vector(ang+Math.sign(lat)*Math.PI/2,gold,54);
 dot(px,py,9,white);
 text(!on?'Straight path':!lat?'Zero horizontal deflection':lat>0?'Right of travel':'Left of travel',940,655,lat&&on?gold:blue,24);
 text('Motion',813,694,blue,18);text('Coriolis acceleration',1025,694,gold,18)
 }

 function belts(k,u){
 globe(334,375,263,80-time*2);
 const y=l=>375-l*3, end=k<2?30:90;
 for(let l=-end;l<=end;l+=30){
 const high=Math.abs(l)%60===30,Y=y(l);
 if(k===0&&l!==0)continue;
 line([[665,Y],[1200,Y]],'#c0ecff45',1,[6,5]);
 text(Math.abs(l)+'°'+(l>0?'N':l<0?'S':''),626,Y,white,19);
 if(k!==3&&(k||u>.5))text(high?'H':'L',1190,Y,high?blue:gold,27);
 if(k!==3){let gy=375-263*Math.sin(l*D),gx=263*Math.cos(l*D);
 line([[334-gx,gy],[334+gx,gy]],high?blue:gold,3)}
 }
 if(!k){
 for(let j=-1;j<=1;j++){let x=926+j*62;flow([[x,401],[x,300],[x,180]],gold,ease((u-.18)*4))}
 if(u>.28)for(let a of [-1,1])flow([[918+a*204,438],[922+a*45,420]],blue,ease((u-.28)*4));
 text('Surface convergence',926,490,blue);text('Rising air',925,147,gold)
 }else if(k===3){
 for(let sign of [-1,1])for(let j=0;j<3;j++){
 const a=y(sign*[30,30,90][j]),b=y(sign*[0,60,60][j]),east=j===1;
 for(let x of [755,874])flow([[x+(east?-48:48),a],[x+(east?-35:35),(a+b)/2],[x+(east?48:-48),b]],east?gold:blue,ease((u-[0,.23,.38][j])*6),3);
 text(['Trades','Westerlies','Polar easterlies'][j],1070,(a+b)/2,white,21)}
 }else{
 text('Surface',713,693,blue,19);text('Upper air',1110,693,gold,19);
 for(let sign of [-1,1])for(let j=0;j<end/30;j++){
 let a=y(sign*[0,60,60][j]),b=y(sign*[30,30,90][j]),v=k===1?u:1;
 flow([[730,a],[962,a],[1100,a]],gold,ease(v*5),3);
 flow([[1100,a],[1100,b]],blue,ease((v-.22)*6),3);
 flow([[1100,b],[733,b]],mint,ease((v-.49)*5),3);
 flow([[733,b],[733,a]],gold,1,3);
 text(['Hadley','Ferrel','Polar'][j],905,(a+b)/2,white,22)}
 }
 }
 function seasons(k,u){
 const phase=k?0:-23.44*Math.cos(u*Math.PI*2),a=phase*D;
 globe(672,376,250,74-time*2,k?0:-phase);
 if(!k){
 line([[672+302*Math.sin(a),376+302*Math.cos(a)],[672-302*Math.sin(a),376-302*Math.cos(a)]],white,2,[7,5]);text('23.4° axial tilt',1020,140);
 const x=422,y=376;
 for(let j=-2;j<=2;j++)flow([[64,y+j*23],[x-14,y+j*23]],gold,1,3);
 text(['December','March','June','September','December'][Math.round(u*4)],1050,365,gold,29);
 text('Direct sunlight',234,y+87,white,22)
 }else{
 let lat=k===1?4:4+17*ease(u*3),Y=376-250*Math.sin(lat*D);
 const band=Array.from({length:61},(_,j)=>[455+7.2*j,Y+10*Math.sin(j*.16+time*.42)]);
 line(band,'#ffe88b55',42);line(band,gold,3,[8,6]);
 for(let x of [540,645,750])for(let t of [1,-1])flow([[x+76,Y+t*118],[x+55,Y+t*49],[x,Y+t*12]],blue,ease(u*3),3);
 text(k===1?'ITCZ':'Summer trough',1060,Y,gold,26);
 line([[892,Y],[952,Y]],gold,2);
 if(u>.4)for(let j=0;j<24;j++)dot(...band[j*2+6],7+4*Math.sin(j+time),'#ffffff93')
 }
 }
 function regional(id,k,u){
 const pac=id==='variability'&&!k,wide=id==='india'&&k<2||id==='jets'&&!k;
 const zoom=pac?ease(u*5):0,center=pac?80+104*zoom:id==='variability'&&k===1?78:wide?69:81;
 const lat=pac?7:wide?4:id==='variability'&&k===1?0:19;
 const scale=(pac?14-9.3*zoom:wide?8.4:id==='variability'&&k===1?12:14.6)*(1+.045*u);
 const P=(x,y)=>[640+(x-center)*scale,360+(lat-y)*scale];
 for(let j=-1;j<=1;j++)c.drawImage(img,...P(-180+j*360,90),360*scale,180*scale);
 c.fillStyle='#05162b40';c.fillRect(0,0,1280,720);
 const label=(x,y,t,col=white,z=23)=>text(t,...P(x,y),col,z);
 const wind=(p,v=1,col=blue,w=4)=>flow(p.map(x=>P(...x)),col,ease(v),w);
 function heat(x,y,w,h,col,v=1){let [X,Y]=P(x,y);c.save();c.translate(X,Y);c.scale(w*scale,h*scale);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col+'d0');g.addColorStop(1,col+'00');c.globalAlpha=clamp(v)*(.89+.1*Math.sin(time*2));c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 function pressure(x,y,l){let color=l==='H'?blue:gold;heat(x,y,10,8,color);text(l,...P(x,y),white,35)}
 function rain(x,y){heat(x,y,8,5,blue);for(let j=0;j<45;j++){let [X,Y]=P(x+5*Math.sin(j*17),y+2.2-4.4*((j*.176+time*.65)%1));line([[X,Y],[X-3,Y+9]],'#c1f6ffce',2)}}
 function trough(offset=0){let linePts=[[70,27+offset],[80,26+offset],[89,21+offset]];line(linePts.map(a=>P(...a)),gold,4,[9,6]);pressure(71,27+offset,'L')}
 const stream=[[70,-25],[53,-12],[46,3],[56,10],[74,15]],arab=[[52,6],[61,8],[72,15]],bay=[[83,3],[91,15],[94,26],[86,27],[78,25]];
 if(wide||pac||id==='variability'&&k===1){line([P(center-90,0),P(center+90,0)],'#ffffff6b',2,[9,7]);text('Equator',86,P(0,0)[1]-19,white,19)}
 if(id==='india'){
 if(!k){heat(76,24,21,14,gold,u*4);if(u>.29){trough();label(84,31,'Monsoon trough',gold)}
 if(u>.55){pressure(62,-27,'H');label(62,-33,'Mascarene high',blue)}}
 if(k===1){pressure(67,-28,'H');trough();wind(stream,u*1.65);label(80,-12,'SE trades');if(u>.48)label(66,6,'SW winds',blue)}
 if(k===2){wind(arab,u*5);wind(bay,(u-.13)*2.3,mint);label(60,15,'Arabian Sea',blue);label(99,12,'Bay of Bengal',mint);if(u>.72){rain(74,15);rain(92,25)}}
 }else if(id==='jets'){
 if(k===0){wind(stream,u*2.4,blue,6);label(38,7,'Somali jet');if(u>.29)label(72,-7,'1–1.5 km',blue);if(u>.53)heat(69,12,9,6,blue)}
 if(k===1){let l=25+9*ease((u-.52)*4);wind([[47,l],[70,l+4],[88,l-3],[114,l]],u*4,gold,6);label(83,21,'Himalayas');label(57,14,u<.65?'Winter':'Summer',gold,29)}
 if(k===2){wind([[115,15],[91,17],[73,10],[46,13]],u*3,gold,6);if(u>.38){pressure(86,32,'H');label(98,32,'Tibetan high')}if(u>.65)wind(arab,(u-.65)*4,blue,3)}
 }else if(id==='rain'){
 if(!k){rain(85,28);label(85,33,'Himalayas');wind(bay)}
 if(k===1){let m=ease((u-.43)*5);trough(m*5);rain(81,21+8*m);if(u<.54)wind([[90,17],[87,23],[80,23]],u*2);label(78,14,m>.6?'Central India · break':'Central India')}
 if(k===2){if(u<.34){c.globalAlpha=1-ease(u*3);wind(arab);wind(bay);c.globalAlpha=1}else{wind([[95,24],[90,14],[80,11]],(u-.34)*3);if(u>.51){rain(79.5,11);label(70,8,'Tamil Nadu')}}}
 }else if(!k){
 let cool=u>.51&&u<.71;heat(226,0,50,13,cool?blue:'#ff8049',zoom);label(80,21,'India');if(u>.18){label(216,16,cool?'La Niña':'El Niño',cool?blue:gold,31);label(212,-18,'Tropical Pacific')}
 }else if(k===1){
 heat(59,0,15,11,gold);heat(100,-6,10,9,blue);label(58,11,'Warmer anomaly',gold);label(100,-16,'Cooler anomaly',blue);
 if(u>.53)wind([[60,1],[57,10],[74,17]],(u-.53)*4)
 }else{
 heat(74,25,16,9,gold);trough();if(u>.13)wind(arab,(u-.13)*4);if(u>.34)wind(bay,(u-.34)*4,mint);
 if(u>.55){rain(74,15);rain(92,25);wind([[110,13],[84,16],[52,10]],(u-.55)*5,gold,3)}
 }
 const shade=c.createLinearGradient(0,0,0,135);shade.addColorStop(0,'#001325ee');shade.addColorStop(1,'#00132500');c.fillStyle=shade;c.fillRect(0,0,1280,135)
 }
 function draw(s){
 time=s.time;let k=s.phase,u=s.fraction;
 const bg=c.createRadialGradient(520,360,50,580,360,820);bg.addColorStop(0,'#123552');bg.addColorStop(1,'#020b18');c.fillStyle=bg;c.fillRect(0,0,1280,720);
 if(s.chapter==='coriolis')coriolis(s,k,u);
 else if(s.chapter==='belts')belts(k,u);
 else if(s.chapter==='seasons')seasons(k,u);
 else regional(s.chapter,k,u);
 c.globalAlpha=s.fade;text(s.focus,640,49,white,33);c.globalAlpha=1
 }
 return {canvas,ready,draw}
}
