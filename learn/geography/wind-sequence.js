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
 function cover(im,z=1,fx=.5,fy=.5){const a=Math.max(W/im.width,H/im.height)*z;c.drawImage(im,(W-im.width*a)*fx,(H-im.height*a)*fy,im.width*a,im.height*a)}
 c.save();c.lineCap='round';c.lineJoin='round';
 // Oblique stream bed. Water follows a continuous narrowing chute, a ballistic
 // drop and a broad runout. A moving front traces the same route as the foam.
 function river(){
  const zoom=1+.16*(1-ramp(.10,.54)),cx=X(P?.48:.45),cy=Y(.53);
  c.save();c.translate(cx,cy);c.scale(zoom,zoom);c.translate(-cx,-cy);
  c.fillStyle=grad(0,H*.56,['#7cb9dc','#d8e8df','#ffda9f']);c.fillRect(0,0,W,H);
  for(let j=0;j<4;j++){
   let pts=[[0,H]];for(let i=0;i<=80;i++){let x=i/80;pts.push([X(x),Y(.21+.055*j+.073*sin(x*8+j*1.6)+.031*cos(x*19+j)+.01*rand(i+j))])}shape([...pts,[W,H]],['#98b4bc','#69919a','#376f73','#234e57'][j]);
  }
  const drop=q=>Math.max(0,Math.min(1,(q-.36)/.16));
  function bed(q,lane=0){
   let f=drop(q),x=(P?.28:.15)+(P?.43:.72)*q+.072*sin(12*q-.5)+.035*sin(20*q);
   let y=.285+.49*q+.225*f*f+.022*sin(5*q);
   if(q<.18)x-=.18*(1-q/.18)**2;let w=(P?.075:.054)+q*q*(P?.19:.108);
   return [X(x+lane*w),Y(y-.027*lane)];
  }
  // Build the valley in strips, far bank first.
  const hills=[[0,H]];for(let j=0;j<=90;j++){let x=j/90;hills.push([W*x,H*(.21+.027*sin(14*x)+.016*cos(23*x))])}
  shape([...hills,[W,H]],grad(H*.19,H*.81,['#688c5a','#345c3e','#597d3f']));
  for(let j=0;j<60;j++){let y=.26+rand(j+3)*.76;shape([[0,H*y],[W,H*(y-.05)],[W,H*(y+.04)]],j%2?'#9fc969':'#244d38',.087)}
  function rock(x,y,r){
   shape([[x-r,y],[x-r*.73,y-r*.77],[x+.18*r,y-r],[x+r,y-.3*r],[x+.75*r,y+.15*r],[x-.4*r,y+.24*r]],'#314944');
   shape([[x-r,y],[x-r*.73,y-r*.77],[x+.18*r,y-r],[x+.38*r,y-.5*r]],'#98a082');
   shape([[x+.38*r,y-.5*r],[x+.18*r,y-r],[x+r,y-.3*r],[x+.75*r,y+.15*r]],'#58675b')
  }
  for(let j=0;j<500;j++){
   let q=.04+.96*j/500,side=rand(j+2)<.5?-1:1,[x,y]=bed(q,side*(1.4+rand(j+100)*10)),r=S*(.006+.034*rand(j+76))*(.52+q);
   if(x<-2*r||x>W+2*r||y<H*.295)continue;
   if(j%4===0){rock(x,y,r);continue;}
   disk(x,y,r*1.4,'#0c332c',.35,r*.35);
   for(let z=0;z<3;z++){let yy=y-z*r*.63;shape([[x-r*(1-.18*z),yy],[x,yy-1.8*r],[x+r*(1-.18*z),yy]],'#143f38');shape([[x-r*(1-.18*z),yy],[x,yy-1.8*r],[x,yy-.37*r]],j%2?'#64934d':'#40754c');}
  }
  const strip=(a,b,l,h,n=60)=>{let p=[],v=[];for(let j=0;j<=n;j++){let q=lerp(a,b,j/n);p.push(bed(q,l));v.push(bed(q,h))}return p.concat(v.reverse())};
  shape(strip(.002,1.23,-1.13,1.13,150),'#263c39');
  shape(strip(.002,1.23,-1,1,150),grad(H*.25,H*.67,['#7ac4bf','#16788b','#4eb6c1','#07617c','#07949e']));
  for(let side of [-1,1])for(let j=0;j<68;j++){let q=j/65,[x,y]=bed(q,(1.06+.17*rand(j))*side);rock(x,y,S*(.005+.021*rand(j+side))*(.67+q))}
  shape(strip(.356,.528,-.91,.91),'#baf2fc',.80);
  for(let j=0;j<360;j++){
   let q=(rand(j)+t*(.139+.041*rand(j+400)))%1.1,l=.93*(2*rand(j+42)-1)+.028*sin(q*42+j);
   const falling=q>.36&&q<.53,d=falling?.045:.014+.019*rand(j+30);
   shape([bed(q,l),bed(q+d*.5,l+.008),bed(q+d,l+.014)],j%3?'#f3ffff':'#96f8ee',falling?.91:.23+.47*rand(j+91),S*(falling?.003:.0019));
  }
  for(let j=0;j<86;j++){let v=(rand(j)+t*.84)%1,[x,y]=bed(.53+(j%4)*.007,rand(j+44)*1.9-.95);disk(x+v*S*.048*cos(j),y-S*.05*4*v*(1-v)*rand(j+3),S*(.002+.009*rand(j+51)),'#edffff',.8*(1-v))}
  const progress=ramp(short?.16:.20,short?.51:.49);
  if(progress>0&&progress<1){let [x,y]=bed(.03+.88*progress);haze(x,y,S*.065,S*.065,'#fff6ab',.86);disk(x,y,S*.009,'#fffde0')}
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
  river();let a=ramp(short?.48:.48,short?.6:.60);
  if(a){c.globalAlpha=a;c.fillStyle='#06243c';c.fillRect(0,0,W,H);c.globalAlpha=1;
   const y=H*.49;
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
 const L=X(.245),R=X(.755),bottom=Y(P?.672:.665),top=Y(P?.235:.225),mid=H*.47;
 cover(P?A.portrait:A.coast,1.02);
 const h=s.heat;
 // Sun, glancing highlights on the sea and the heating footprint.
 for(let i=0;i<45;i++){let f=rand(i),x=X(.61+.38*f),y=Y(.764+.205*rand(i+38));shape([[x,y],[x+S*.035,y-S*.002]],'#cdf8ff',.19+.16*sin(t*2+i),.0018*S)}
 const sx=X(.115),sy=Y(.112);
 haze(sx,sy,S*.16,S*.16,'#ffd083',.65);disk(sx,sy,S*.032,'#fff4bf');
 for(let j=0;j<7;j++){let x=L+W*(j-3)*.045;shape([[sx,sy],[x,Y(.82)],[x+W*.033,Y(.82)]],'#ffcf73',h*(.037+.017*sin(t+j)))}
 haze(L,Y(.8),W*.244,H*.103,'#ff730d',h*.88);haze(L,Y(.79),W*.185,H*.031,'#ffe663',h*.82);
 // Soft cross-sections through a rolling parcel. Each layer expands with the
 // parcel; individual tracers recirculate inside its boundary.
 function parcel(x,y,rx,ry,col,a,phase=0){
  if(a<.005)return;
  haze(x,y,rx*1.24,ry*1.24,col,.42*a);
  for(let j=0;j<7;j++){let v=j*tau/7+.35*t+phase;haze(x+rx*.49*cos(v),y+ry*.48*sin(v),rx*.67,ry*.68,col,.18*a)}
  for(let j=0;j<4;j++){
   const p=[];for(let i=0;i<=64;i++){let v=i*tau/64,b=(1-.07*j)*(1+.076*sin(3*v+1.4*t+j*.43)+.048*cos(5*v-t+phase));p.push([x+rx*b*cos(v),y+ry*b*sin(v)])}
   shape(p,col,a*.042);shape(p,col,a*(j===0?.55:.18),S*.002);
  }
  for(let i=0;i<44;i++){let v=i*2.4+t*.48+phase,r=.87*sqrt(rand(i+1));disk(x+rx*r*cos(v),y+ry*r*sin(v),S*(.0016+.002*rand(i)),light,a*.7)}
 }
 const A0=[L,bottom],B=[L,top],C=[R,top],D=[R,bottom];
 const legs=[[A0,B,-.046*W,0],[B,C,0,-.048*H],[C,D,.055*W,0],[D,A0,0,.018*H]];
 function point(n,f,l=0){const [a,b,x,y]=legs[n],v=sin(f*PI);return [lerp(a[0],b[0],f)+x*v+(n%2?0:l),lerp(a[1],b[1],f)+y*v+(n%2?l:0)]}
 function current(n,k,col){
  if(k<.003)return;
  if(explore)k=1;let dim=n%2?S*.048:Math.min(W*.065,S*.092);
  for(let j=-3;j<=3;j++){let p=[];for(let i=0;i<=32;i++){let f=k*i/32;p.push(point(n,f,dim*(j/3+.065*sin(t*1.45+f*8+j))*sin(f*PI)**.52))}
   shape(p,col,j===0?.22:.115,dim*.44);shape(p,col,j===0?.92:.48,S*(j===0?.004:.0016))}
  for(let i=0;i<39;i++){let f=(rand(i+7)+t*(.185+.04*rand(i+11)))%1;if(f>k)continue;
   let l=dim*(rand(i+14)*2-1)*sin(f*PI)**.52;shape([point(n,Math.max(0,f-.041),l),point(n,f,l)],light,.7*sin(f*PI),S*.0022)}
  for(let j=0;j<3;j++){let f=(t*.21+j/3)%1;if(f>k)continue;let [x,y]=point(n,f),[xx,yy]=point(n,f+.01);arrow(x,y,Math.atan2(yy-y,xx-x),light,sin(f*PI),1.22)}
 }
 if(id==='rise'){
  let lift=s.rise,spread=s.out;
  const y=Y(.680)-lift*H*.365-spread*H*.065;
  parcel(L+spread*.052*W,y,W*(.083+.062*s.expand+.043*spread),H*(.047+.049*s.expand+.033*lift-.044*spread),h>.5?amber:'#c8efff',ramp(.04,.16));
  if(spread)haze(L+spread*W*.17,y,W*.12,H*.059,amber,.52*spread);
  if(!s.lowerL)words(lift>.07?'Warm air rises':s.expand>.04?'Air expands':'Land heats up',W*.5,H*.12,.048,h);
 }else{
  const strength=explore?h:1;
  current(0,strength,amber);current(1,s.returnFlow,amber);current(2,s.sink,ice);current(3,s.surface,ice);
  for(let i=0;i<2;i++){
   let f=(t*.116+i*.5)%1;parcel(...point(0,f),W*(.066+.046*f),H*(.05+.045*f),amber,.72*sin(f*PI)*strength,i);
  }
  if(s.surface>0){let f=(t*.17)%1;parcel(...point(3,f*(explore?1:s.surface)),W*.105,H*.042,ice,.71*s.surface*sin(f*PI))}
  if(s.sink){let f=(t*.13)%1;parcel(...point(2,f*(explore?1:s.sink)),W*.092,H*.078,ice,.66*s.sink*sin(f*PI))}
 }
 if(id==='upper'){
  const a=ramp(.015,.21);parcel(L,top+.065*H*(1-a),W*(.08+.083*a),H*.082,amber,.72*(1-s.returnFlow));
  const b=ramp(.29,.4);for(let j=0;j<22;j++)shape([[lerp(L,R,j/22),top],[lerp(L,R,(j+.56)/22),top]],light,.72*b,S*.002);
  words('Same height',W*.5,top-H*.107,.039,b);
 }
 badge(L,bottom,'L',s.lowerL,id==='rise'||id==='sea'||id==='breeze');
 badge(R,bottom,'H',s.lowerH,id==='sea'||id==='breeze');
 badge(L,top,'H',s.upper);badge(R,top,'L',s.seaLow);
 if(id==='sea')ocean();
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
 function ocean(){
  let a=ramp(0,.09)*(1-ramp(short?.56:.56,short?.73:.72));if(!a)return;
  const mix=ramp(short?.18:.385,short?.55:.526),deep=ramp(short?.07:.245,short?.22:.377);
  c.save();c.translate(0,H*(1-a));const surface=H*.404;
  c.fillStyle=grad(0,H,['#07223c','#207ca1','#062a48']);c.fillRect(0,0,W,H);
  let split=W*.31;
  const wave=x=>surface+S*(.014+.025*mix)*(sin(x/W*16+t*2.7)+.37*cos(x/W*32+t*5.4));
  const edge=Array.from({length:101},(_,i)=>[X(i/100),wave(X(i/100))]);
  shape([...edge,[W,H],[0,H]],grad(surface,H-surface,['#2db4c1','#0d6898','#062340']));
  c.save();c.beginPath();edge.forEach(p=>c.lineTo(...p));c.lineTo(W,H);c.lineTo(0,H);c.clip();
  c.fillStyle=grad(surface-S*.05,H*(.105+.29*mix),['#ffb23eaf','#ffd37850','#ffe08900']);c.fillRect(0,surface-S*.05,W,H);
  for(let j=0;j<9;j++){let x=X(.34+.076*j),d=H*(.08+.25*deep)*(.78+.19*sin(j*7+t));shape([[x,surface-S*.065],[x+W*.05,surface-S*.065],[x+W*.11,surface+d]],'#ffe698',.18)}
  for(let i=0;i<94;i++){
   let f=rand(i),ang=t*1.2+rand(i+35)*tau,x=X(.41+.55*f),depth=H*(.045+.168*mix)*(.28+.72*rand(i+25));
   disk(x+W*.045*cos(ang)*mix,surface+depth*(1.28+sin(ang)),S*.0038,i%3?amber:ice,.86)
  }
  for(let j=0;j<3;j++){const cx=X(.48+.2*j),cy=surface+.166*H;let p=[];for(let i=0;i<40;i++){let v=t*1.5+j-i*.115;p.push([cx+W*.071*cos(v),cy+H*.112*sin(v)])}
   shape(p,light,.66*mix,S*.003);arrow(...p[0],Math.atan2(p[0][1]-p[1][1],p[0][0]-p[1][0]),light,mix)}
  c.restore();shape(edge,'#d1ffff',.92,S*.005);
  shape([[0,H*.34],[split,H*.34],[W*.39,H*.50],[W*.42,H],[0,H]],grad(H*.34,H*.66,['#f8aa4a','#965039','#422e32']));
  for(let j=0;j<42;j++)disk(rand(j)*W*.31,Y(.39+rand(j+12)*.58),S*.009,'#f7ad68',.33,S*.004);
  for(let j=0;j<7;j++){let x=X(.09+j*.135);shape([[x,Y(.22)],[x,Y(.31)]],amber,.79,S*.004);arrow(x,Y(.31),PI/2,amber,.83,.78)}
  words(mix>.08?'Waves mix the water':deep>.06?'Sunlight reaches deeper':'Water warms slowly',W/2,H*.128,.05);
  words('Land',W*.17,H*.85,.044);words('Sea',W*.69,H*.85,.044);c.restore()
 }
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
 const files={coast:'coastal-landscape-v2.webp',portrait:'coastal-portrait-v2.webp',globe:'wind-india-globe.webp'},assets={};let last,loaded=false;
 const ready=Promise.all(Object.entries(files).map(async([k,f])=>{const im=new Image();im.src=new URL('./images/'+f,import.meta.url).href;await im.decode();assets[k]=im;})).then(()=>{loaded=true;if(last)draw(...last);});
 function draw(id,u,time,explore){last=[id,u,time,explore];if(!loaded)return;const dock=host.parentElement.querySelector('.learning-dock');const gap=dock?Math.max(0,host.getBoundingClientRect().bottom-dock.getBoundingClientRect().top+6):0;const height='calc(100% - '+gap+'px)';if(canvas.style.height!==height)canvas.style.height=height;const r=canvas.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}drawWind(canvas.getContext('2d'),w,h,assets,id,u,time,false,explore);}
 const observer=new ResizeObserver(()=>{if(last)draw(...last)});observer.observe(host);
 return{canvas,ready,draw,destroy(){observer.disconnect();canvas.remove()}};
}
