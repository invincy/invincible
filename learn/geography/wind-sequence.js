// One deterministic coastal scene for Watch, Explore, and both film aspect ratios.
const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=sat(x),x*x*(3-2*x)),lerp=(a,b,t)=>a+(b-a)*t;
const {sin,cos,PI,sqrt}=Math, tau=PI*2,rand=i=>((sin(i*412.72+72)*4213.7)%1+1)%1;
const amber='#ffb349',ice='#75eaff',light='#f6fcff';
export function windState(id,u,short=false){
 const r=(a,b)=>ease((u-a)/(b-a)),at=(a,b,c,d)=>short?r(c,d):r(a,b);
 const k=['river','rise','sea','breeze','upper','loop','earth','explore'].indexOf(id);
 const gate=(n,v)=>k<n?0:k>n?1:v;
 return {heat:gate(1,at(.19,.39,0,.22)),expand:gate(1,at(.39,.58,.22,.39)),
 rise:gate(1,at(.57,.71,.37,.56)),out:gate(1,at(.70,.81,.55,.72)),
 lowerL:gate(1,at(.86,.94,.80,.92)),lowerH:gate(2,at(.88,.96,.70,.86)),
 surface:gate(3,at(.52,.78,.05,.55)),upper:gate(4,at(.53,.62,.22,.34)),
 seaLow:gate(4,at(.71,.79,.41,.53)),returnFlow:gate(4,at(.84,.99,.65,.94)),
 sink:gate(5,at(.14,.31,.01,.30))};
}
export function drawWind(c,W,H,A,id,u,time,short=false,explore=null){
 const P=H>W,S=Math.min(W,H),X=v=>v*W,Y=v=>v*H, ramp=(a,b)=>ease((u-a)/(b-a));
 const s=windState(id,u,short),t=explore?time*(.22+.92*explore.heating):time;
 if(explore){const h=explore.heating;for(const k of ['heat','expand','rise','surface','returnFlow','sink','out'])s[k]=h;
 for(const k of ['upper','seaLow','lowerH','lowerL'])s[k]=explore.showPressureLabels&&h>.003?1:0;}
 function shape(pts,col,a=1,w=0){
  if(a<=0)return;c.globalAlpha=sat(a);c.beginPath();c.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)c.lineTo(...pts[j]);
  if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}c.globalAlpha=1;
 }
 function disk(x,y,r,col,a=1,ry=r){if(a<=0)return;c.globalAlpha=sat(a);c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill();c.globalAlpha=1}
 function haze(x,y,w,h,col,a){
  if(a<.002)return;c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(.5,col+'96');g.addColorStop(1,col+'00');disk(0,0,1,g,a);c.restore()
 }
 function words(str,x,y,sz=.046,a=1,col=light){
  if(a<.01)return;c.save();c.globalAlpha=sat(a);c.font='700 '+Math.round(S*sz*(P?1.12:1))+'px Lato, sans-serif';c.textBaseline='middle';c.textAlign='center';c.lineWidth=S*.005;c.strokeStyle='#021931bf';c.strokeText(str,x,y,W*.92);c.fillStyle=col;c.fillText(str,x,y,W*.92);c.restore()
 }
 function grad(y,h,stops){let g=c.createLinearGradient(0,y,0,y+h);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
 c.save();c.lineCap='round';c.lineJoin='round';
 // Oblique stream bed. Water follows a continuous narrowing chute, a ballistic
 // drop and a broad runout. A moving front traces the same route as the foam.
 function river(){
  const zoom=1+.44*(1-ramp(.02,.55)),cx=X(.32+.25*ramp(.06,.48)),cy=Y(.34+.47*ramp(.06,.48));
  c.save();c.translate(cx,cy);c.scale(zoom,zoom);c.translate(-cx,-cy);
  c.fillStyle=grad(0,H*.56,['#7cb9dc','#d8e8df','#ffda9f']);c.fillRect(0,0,W,H);
  for(let j=0;j<4;j++){
   let pts=[[0,H]];for(let i=0;i<=80;i++){let x=i/80;pts.push([X(x),Y(.21+.055*j+.073*sin(x*8+j*1.6)+.031*cos(x*19+j)+.01*rand(i+j))])}shape([...pts,[W,H]],['#98b4bc','#69919a','#376f73','#234e57'][j]);
  }
  const drop=q=>Math.max(0,Math.min(1,(q-.36)/.16));
  function bed(q,lane=0){
   let f=drop(q),x=(P?.28:.15)+(P?.43:.72)*q+.072*sin(12*q-.5)+.035*sin(20*q);
   let y=.285+.49*q+.225*f*f+.022*sin(5*q);
   if(q<.18)x-=(P?.43:.24)*(1-q/.18)**2;let w=(P?.075:.054)+q*q*(P?.19:.108);
   return [X(x+lane*w),Y(y-.027*lane)];
  }
  // Build the valley in strips, far bank first.
  const hills=[[0,H]];for(let j=0;j<=90;j++){let x=j/90;hills.push([W*x,H*(.32+.053*sin(12*x)+.022*cos(24*x))])}
  shape([...hills,[W,H]],grad(H*.19,H*.81,['#688c5a','#345c3e','#597d3f']));
  for(let j=0;j<60;j++){let y=.38+rand(j+3)*.76;shape([[0,H*y],[W,H*(y-.05)],[W,H*(y+.04)]],j%2?'#9fc969':'#244d38',.087)}
  function rock(x,y,r){
   shape([[x-r,y],[x-r*.73,y-r*.77],[x+.18*r,y-r],[x+r,y-.3*r],[x+.75*r,y+.15*r],[x-.4*r,y+.24*r]],'#314944');
   shape([[x-r,y],[x-r*.73,y-r*.77],[x+.18*r,y-r],[x+.38*r,y-.5*r]],'#98a082');
   shape([[x+.38*r,y-.5*r],[x+.18*r,y-r],[x+r,y-.3*r],[x+.75*r,y+.15*r]],'#58675b')
  }
  for(let j=0;j<500;j++){
   let q=.04+.96*j/500,side=rand(j+2)<.5?-1:1,[x,y]=bed(q,side*(1.4+rand(j+100)*10)),r=S*(.006+.034*rand(j+76))*(.52+q);
   if(x<-2*r||x>W+2*r||y<H*.338)continue;
   if(j%4===0){rock(x,y,r);continue;}
   disk(x,y,r*1.4,'#0c332c',.35,r*.35);
   for(let z=0;z<3;z++){let yy=y-z*r*.63;shape([[x-r*(1-.18*z),yy],[x,yy-1.8*r],[x+r*(1-.18*z),yy]],'#143f38');shape([[x-r*(1-.18*z),yy],[x,yy-1.8*r],[x,yy-.37*r]],j%2?'#64934d':'#40754c');}
  }
  const strip=(a,b,l,h,n=60)=>{let p=[],v=[];for(let j=0;j<=n;j++){let q=lerp(a,b,j/n);p.push(bed(q,l));v.push(bed(q,h))}return p.concat(v.reverse())};
  shape(strip(.002,1.23,-1.13,1.13,150),'#263c39');
  shape(strip(.002,1.23,-1,1,150),grad(H*.25,H*.67,['#7ac4bf','#16788b','#4eb6c1','#07617c','#07949e']));
  for(let side of [-1,1])for(let j=0;j<68;j++){let q=j/65,[x,y]=bed(q,(1.06+.17*rand(j))*side);rock(x,y,S*(.005+.021*rand(j+side))*(.67+q))}
  for(let i=0;i<39;i++){let l=i/20-.96;
 shape(strip(.354+.015*sin(i+t),.536,l,l+.058,16),grad(Y(.435),H*.34,['#d6ffff','#3db6cc','#bdf7ff']),.45+.29*rand(i))}
 for(let j=0;j<13;j++){let f=(j/13+t*.28)%1,[x,y]=bed(.534+.045*f,.83*sin(j*6.8));haze(x,y,S*.098,S*.053,'#dfffff',.6*(1-f))}
  for(let j=0;j<510;j++){
   let q=(rand(j)+t*(.139+.041*rand(j+400)))%1.1,l=.93*(2*rand(j+42)-1)+.028*sin(q*42+j);
   const falling=q>.36&&q<.53,d=falling?.045:.014+.019*rand(j+30);
   shape([bed(q,l),bed(q+d*.5,l+.008),bed(q+d,l+.014)],j%3?'#f3ffff':'#96f8ee',falling?.91:.23+.47*rand(j+91),S*(falling?.004:.002));
  }
  for(let j=0;j<134;j++){let v=(rand(j)+t*.84)%1,[x,y]=bed(.53+(j%4)*.007,rand(j+44)*1.9-.95);disk(x+v*S*.048*cos(j),y-S*.05*4*v*(1-v)*rand(j+3),S*(.002+.009*rand(j+51)),'#edffff',.8*(1-v))}
  const progress=ramp(short?.16:.20,short?.51:.49);
  if(progress>0&&progress<1){for(let j=0;j<18;j++){let q=.035+.90*progress-.002*j,[x,y]=bed(q,.025*sin(23*q));disk(x,y,S*.006,light,(1-j/18)*.87)}}
  c.restore();
  c.fillStyle=grad(0,H*.35,['#051c36bd','#061c3500']);c.fillRect(0,0,W,H*.35);
  words('Why does wind blow?',W/2,H*.135,.062,1-ramp(short?.18:.1,short?.30:.19));
 }
 function badge(x,y,name,a,full=false){
  if(a<.01)return;let col=name==='H'?ice:'#ff9676',r=S*(P?.043:.039)*(.7+.3*a);
  disk(x,y,r+S*.003,col,a);disk(x,y,r,'#07223b',a);words(name,x,y,.047,a,col);
  if(full)words(name==='H'?'High pressure':'Low pressure',x,y+S*.102,P?.033:.037,a);
 }
 function arrow(x,y,angle,col,a,scale=1){
  const d=S*.022*scale;c.save();c.translate(x,y);c.rotate(angle);shape([[-d,-d*.56],[0,0],[-d,d*.56]],col,a,S*.005);c.restore()
 }
 if(id==='river'){
  river();let a=ramp(.48,.62);
  if(a){c.globalAlpha=a*.64;c.fillStyle='#041c32';c.fillRect(0,0,W,H);c.globalAlpha=1;
   const y=H*.424;
   const pulse=ramp(short?.56:.76,short?.96:.98);
   for(const dir of [-1,1]){
    const x=X(.5+.33*dir),col=dir<0?ice:'#ff987b';
    haze(x,y,S*.21,S*.215,col,.34*a);
    for(let j=0;j<(dir<0?72:25);j++){let theta=j*2.4+t*.12,r=S*(.068+.118*sqrt(rand(j)));disk(x+cos(theta)*r,y+sin(theta)*r,S*.0032,col,.69*a)}
   }
   words('Pressure difference',W/2,y-S*.30,.046,a);
   for(let j=0;j<3;j++){let f=(pulse+j*.33)%1;haze(X(.21+.58*f),y,S*.11,S*.085,ice,.38*a*sin(f*PI))}

   for(let j=0;j<120;j++){let f=(rand(j)+t*.145)%1;let x=X(.17+.66*f),b=y+(rand(j+17)-.5)*S*.27+.014*S*sin(j+f*10);
    shape([[x-S*.036,b],[x,b]],ice,.67*a*sin(f*PI),S*.0035)}
   for(let j=0;j<4;j++){let f=(j*.25+.145*t)%1;arrow(X(.25+.5*f),y,0,light,a*sin(f*PI),1.35)}
   badge(X(.17),y,'H',a);badge(X(.83),y,'L',a);words('High pressure',X(.21),y+S*.255,.039,a,ice);words('Low pressure',X(.79),y+S*.255,.039,a,'#ffae91');
  }c.restore();return;
 }
 // Continuous cross-section. The waterline lifts to expose the mixing layer.
 const L=X(.245),R=X(.755),bottom=Y(.674),top=Y(.235),mid=H*.465;
 const h=s.heat,sea=id==='sea',cut=sea?ramp(.015,.137)*(1-ramp(.565,.745)):0;
 const deep=sea?ramp(short?.04:.24,short?.19:.373):0,mix=sea?ramp(short?.18:.386,short?.49:.531):0;
 const sx=X(.112),sy=Y(.118),line=H*(.777-.254*cut);
 c.fillStyle=grad(0,H*.81,['#061b40','#0a467b','#166196','#24779c','#b8d5cc']);c.fillRect(0,0,W,H);
 haze(sx,sy,S*.34,S*.34,'#ffe4a3',.46);haze(sx,sy,S*.107,S*.107,'#ffb141',.85);
 disk(sx,sy,S*.041,grad(sy-S*.04,S*.08,['#fffddd','#ffce69']));
 for(let j=0;j<4;j++){
  let pts=[[0,H]];for(let i=0;i<=100;i++){let x=i/100,y=(.603+.044*j+.056*sin(x*9+j)+.019*cos(x*23+j)+.009*rand(i+j)+x*.254);
   pts.push([W*x,line+H*(y-.777)*(1-.48*cut)])}
  shape([...pts,[W,H]],['#436f88','#345a72','#245262','#154653'][j]);
 }
 const swell=x=>S*(.003+.024*cut*(.45+.55*mix))*(sin(18*x+2.15*t)+.31*sin(36*x+4.3*t)+.13*cos(60*x+t));
 const wave=Array.from({length:101},(_,i)=>[W*i/100,line+swell(i/100)]);
 shape([...wave,[W,H],[0,H]],grad(line-S*.03,H-line,['#8ee6dc','#119cba','#065686','#032748']));
 c.save();c.beginPath();wave.forEach(p=>c.lineTo(...p));c.lineTo(W,H);c.lineTo(0,H);c.clip();
 for(let j=0;j<155;j++){let z=rand(j+72)**2,x=(rand(j)+1-(t*(.012+.03*z))%1)%1,y=line+(H-line)*z;
  let d=S*(.01+.077*z)*(.6+.36*cos(j+2*t));
  shape([[W*x-d,y],[W*x,y+S*.002*sin(t+j)],[W*x+d,y]],j%4?'#c9ffff':'#004273',(.16+.12*sin(j+t*2))*(1-cut),S*(.0015+.003*z))}
 if(cut>0){
  c.globalAlpha=cut;c.fillStyle=grad(line-S*.05,H*(.095+.26*mix),['#ffbc4aca','#ffbc4a55','#ffe49700']);c.fillRect(0,line-S*.05,W,H);c.globalAlpha=1;
  for(let j=0;j<9;j++){let x=X(.39+.077*j);shape([[x,line-S*.05],[x+S*.046,line-S*.05],[x+W*.092,line+H*(.065+.27*deep)*(.86+.12*sin(j+t))]],'#ffee98',cut*(.08+.25*deep))}
  for(let i=0;i<124;i++){
   let ang=t*1.3+rand(i+35)*tau,x=X(.46+.525*rand(i)),depth=H*(.038+.148*mix)*(.33+.67*rand(i+25));
   disk(x+W*.043*cos(ang)*mix,line+depth*(1.3+sin(ang)),S*.0035,i%3?'#ffe192':ice,.89*cut)}
  for(let j=0;j<3;j++){let p=[];for(let i=0;i<38;i++){let v=t*1.5+j-i*.113;p.push([X(.55+.174*j+.065*cos(v)),line+H*(.177+.109*sin(v))])}
   shape(p,light,.61*mix*cut,S*.0026);arrow(...p[0],Math.atan2(p[0][1]-p[1][1],p[0][0]-p[1][0]),light,mix*cut)}
 }
 c.restore();shape(wave,'#e0ffff',.85,S*.003);
 const shore=z=>.49-.128*sin(z*3.5)+.063*z+.01*sin(9*z+t*1.6)+cut*(.005*z-.088);
 function beach(offset,col,a){let p=[[0,line-S*.052],[W*.26,line-S*.042]];
 for(let i=0;i<=80;i++){let z=i/80;p.push([X(shore(z)+offset),line+(H-line)*z])}shape([...p,[0,H]],col,a)}
 beach(.018,'#ccffff',.7);beach(0,grad(line-.05*H,H-line+.05*H,['#ffdd92','#d79551','#683a2c','#33293a']),1);
 for(let j=0;j<5;j++){let q=(t*.21+j*.2)%1,p=[];for(let i=0;i<52;i++){let z=i/51;p.push([X(shore(z)+(.018+(1-q)*.68)*(.3+z)+.006*sin(i+t*3)),line+(H-line)*z])}
 shape(p,'#dfffff',(1-cut)*q*.7,S*(.001+.005*q))}
 for(let j=0;j<70;j++){let z=rand(j),x=X(rand(j+48)*(shore(z)-.052));disk(x,line+z*(H-line),S*(.003+.016*rand(j+123)),j%2?'#5a3029':'#ffe893',.28,S*.0027)}
 for(let j=0;j<13;j++){let x=X(.05+.077*j),y=line+H*.042;shape([[sx,sy],[x,y],[x+W*.053,y]],'#ffd679',(.035+.015*sin(j+t))*h*(j<6?1:cut))}
 haze(L,line,W*.251,H*.067,'#ff750f',h*.88);haze(L,line-S*.017,W*.16,H*.021,'#ffdf68',h*.76);
 if(cut>.01){words(mix>.08?'Waves mix the water':deep>.05?'Sunlight reaches deeper':'Water warms slowly',W*.52,H*.119,P?.039:.047,cut);words('Land',X(.16),Y(.865),.039,cut);words('Sea',X(.69),Y(.865),.039,cut)}
 // Soft cross-sections through a rolling parcel. Each layer expands with the
 // parcel; individual tracers recirculate inside its boundary.
 function parcel(x,y,rx,ry,col,a,phase=0){
  if(a<.005)return;
  haze(x,y,rx*1.24,ry*1.24,col,.42*a);
  for(let j=0;j<7;j++){let v=j*tau/7+.35*t+phase;haze(x+rx*.49*cos(v),y+ry*.48*sin(v),rx*.67,ry*.68,col,.18*a)}
  for(let j=0;j<4;j++){
   const p=[];for(let i=0;i<=64;i++){let v=i*tau/64,b=(1-.07*j)*(1+.076*sin(3*v+1.4*t+j*.43)+.048*cos(5*v-t+phase));p.push([x+rx*b*cos(v),y+ry*b*sin(v)])}
   shape(p,col,a*.018);shape(p,col,a*(j===0?.26:.09),S*.002);
  }
  for(let i=0;i<44;i++){let v=i*2.4+t*.48+phase,r=.87*sqrt(rand(i+1));disk(x+rx*r*cos(v),y+ry*r*sin(v),S*(.0016+.002*rand(i)),light,a*.51)}
 }
 const A0=[L,bottom],B=[L,top],C=[R,top],D=[R,bottom];
 const legs=[[A0,B,-.083*W,0],[B,C,0,-.086*H],[C,D,.076*W,0],[D,A0,0,.018*H]];
 function point(n,f,l=0){const [a,b,x,y]=legs[n],v=sin(f*PI);return [lerp(a[0],b[0],f)+x*v+(n%2?0:l),lerp(a[1],b[1],f)+y*v+(n%2?l:0)]}
 function current(n,k,col){
  if(k<.003)return;
  const opacity=explore?h:(1-cut);if(explore||n===0)k=1;let dim=n%2?S*.048:Math.min(W*.065,S*.092);
  for(let j=-2;j<=2;j++){let p=[];for(let i=0;i<=32;i++){let f=k*i/32;p.push(point(n,f,dim*(j/2+.047*sin(t*1.45+f*8+j))*sin(f*PI)**.52))}
   shape(p,col,opacity*(j===0?.057:.034),dim*.65);shape(p,col,opacity*(j===0?.94:.57),S*(j===0?.0028:.0016))}
  for(let i=0;i<39;i++){let f=(rand(i+7)+t*(.185+.04*rand(i+11)))%1;if(f>k)continue;
   let l=dim*(rand(i+14)*2-1)*sin(f*PI)**.52;shape([point(n,Math.max(0,f-.041),l),point(n,f,l)],col,opacity*.67*sin(f*PI),S*.0022)}
  for(let j=0;j<3;j++){let f=(t*.21+j/3)%1;if(f>k)continue;let [x,y]=point(n,f),[xx,yy]=point(n,f+.01);arrow(x,y,Math.atan2(yy-y,xx-x),n%2||n===2?light:col,opacity*sin(f*PI),1.15)}
 }
 if(id==='rise'){
  let lift=s.rise,spread=s.out;
  const y=Y(.680)-lift*H*.365-spread*H*.065;
  parcel(L+spread*.052*W,y,W*(.083+.062*s.expand+.043*spread),H*(.047+.049*s.expand+.033*lift-.044*spread),h>.34?amber:'#c8efff',ramp(.04,.16));
  if(spread)haze(L+spread*W*.17,y,W*.12,H*.059,amber,.52*spread);
  if(!s.lowerL)words(lift>.07?'Warm air rises':s.expand>.04?'Air expands':'Land heats up',W*.5,H*.12,.048,h);
 }else{
  const strength=explore?h:1-cut;
  current(0,strength,amber);current(1,s.returnFlow,amber);current(2,s.sink,ice);current(3,s.surface,ice);
  for(let i=0;i<2;i++){
   let f=(t*.116+i*.5)%1;parcel(...point(0,f),W*(.071+.07*f),H*(.048+.057*f),amber,.72*sin(f*PI)*strength,i);
  }
  if(s.surface>0){let f=(t*.17)%1;parcel(...point(3,f*(explore?1:s.surface)),W*.105,H*.042,ice,.71*s.surface*sin(f*PI))}
  if(s.sink){let f=(t*.13)%1;parcel(...point(2,f*(explore?1:s.sink)),W*.092,H*.078,ice,.66*s.sink*sin(f*PI))}
 }
 if(id==='upper'){
  const a=ramp(.015,.21);parcel(L,top+.065*H*(1-a),W*(.08+.083*a),H*.082,amber,.72*(1-s.returnFlow));
  const b=ramp(.29,.4);for(let j=0;j<22;j++)shape([[lerp(L,R,j/22),top],[lerp(L,R,(j+.56)/22),top]],light,.72*b,S*.002);
  words('Same height',W*.5,top-H*.107,.039,b);
 }
 badge(L,bottom,'L',s.lowerL*(1-cut),id==='rise'||id==='sea'||id==='breeze');
 badge(R,bottom,'H',s.lowerH,id==='sea'||id==='breeze');
 badge(L,top,'H',s.upper);badge(R,top,'L',s.seaLow);

 if(explore){
  words(h>.003?'Warm land':'Land',L,H*.83,.039,1,light);
  words(h>.003?'Cooler sea':'Sea',R,H*.83,.039,1,light);
  if(h<.003)words('Equal temperatures',W*.5,H*.46,.043);
 }
 if(id==='breeze')words('Sea Breeze',W*.5,mid,.064,ramp(short?.59:.81,short?.7:.88),ice);
 if(id==='loop'||id==='explore'){
  let f=short?ramp(.06,.72):ramp(.407,.78),n=Math.min(3,Math.floor(f*4)),p=point(n,f*4-n);
  if(id==='loop'&&f>0&&f<1){haze(...p,S*.067,S*.067,'#fff5b3',1);disk(...p,S*.012,light)}
  if(id==='loop')words('Circulation Loop',W*.5,mid,.053,ramp(short?.63:.83,short?.79:.9));
 }
 if(id==='earth')earth();
 c.restore();
 function earth(){
  const f=ramp(short?0:.06,short?.42:.37),v=ramp(short?.19:.35,.98);if(!f)return;
  c.save();c.globalAlpha=f;c.fillStyle='#030e20';c.fillRect(0,0,W,H);
  for(let i=0;i<170;i++)disk(W*rand(i),H*rand(i+11),S*(.0005+.0012*rand(i+18)),light,.58*f);
  let r=S*(.408+1.34*(1-v)**2),x=W*.5,y=H*.464+r*.085;
  haze(x,y,r*1.17,r*1.17,'#3eafff',.45*f);c.globalAlpha=f;c.drawImage(A.globe,x-r,y-r,2*r,2*r);c.globalAlpha=1;
  let a=f*(1-ramp(.68,.90));const india=[x+r*.012,y-r*.157];
  disk(...india,S*.009,amber,a);words('India',x,y-r*.157-S*.048,.038,a);words('Indian Ocean',x,y+r*.29,.034,a,ice);
  words('Indian Monsoon',W*.5,H*.886,.055,f);c.restore()
 }
}
export function mountWindWatch(host){
 const canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;inset:0 0 auto;width:100%;height:100%;display:block';canvas.className='wind-canvas';canvas.setAttribute('aria-label','Illustrative animation of river, coastal heating, pressure and sea breeze');host.append(canvas);
 const files={globe:'wind-india-globe.webp'},assets={};let last,loaded=false;
 const ready=Promise.all(Object.entries(files).map(async([k,f])=>{const im=new Image();im.src=new URL('./images/'+f,import.meta.url).href;await im.decode();assets[k]=im;})).then(()=>{loaded=true;if(last)draw(...last);});
 function draw(id,u,time,explore){last=[id,u,time,explore];if(!loaded)return;const dock=host.parentElement.querySelector('.learning-dock');const gap=dock?Math.max(0,host.getBoundingClientRect().bottom-dock.getBoundingClientRect().top+6):0;const height='calc(100% - '+gap+'px)';if(canvas.style.height!==height)canvas.style.height=height;const r=canvas.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}drawWind(canvas.getContext('2d'),w,h,assets,id,u,time,false,explore);}
 const observer=new ResizeObserver(()=>{if(last)draw(...last)});observer.observe(host);
 return{canvas,ready,draw,destroy(){observer.disconnect();canvas.remove()}};
}
