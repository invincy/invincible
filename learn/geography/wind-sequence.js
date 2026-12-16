import {circulationState} from './model.js?v=2026121623';
// One deterministic coastal scene for Watch, Explore, and both film aspect ratios.
const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=sat(x),x*x*(3-2*x)),lerp=(a,b,t)=>a+(b-a)*t;
const {sin,cos,PI,sqrt}=Math, tau=PI*2,rand=i=>((sin(i*412.72+72)*4213.7)%1+1)%1;
const amber='#ffb349',ice='#75eaff',light='#f6fcff';
export function windState(id,u,short=false){
 const r=(a,b)=>ease((u-a)/(b-a)),at=(a,b,c,d)=>short?r(c,d):r(a,b);
 const k=['river','rise','sea','breeze','upper','loop','earth','explore'].indexOf(id);
 const gate=(n,v)=>k<n?0:k>n?1:v;
 return {heat:gate(1,r(.05,.23)),expand:gate(1,r(.24,.39)),
 rise:gate(1,r(.39,.59)),out:gate(1,r(.59,.92)),
 lowerL:gate(1,r(.90,.98)),lowerH:gate(2,r(.83,.96)),
 surface:gate(3,r(.50,.75)),upper:gate(4,r(.81,.89)),
 seaLow:gate(4,r(.91,.99)),returnFlow:gate(5,r(.38,.75)),
 sink:gate(4,r(.12,.36))};
}
export function drawWind(c,W,H,A,id,u,time,short=false,explore=null){
 const P=H>W,S=Math.min(W,H),X=v=>v*W,Y=v=>v*H, ramp=(a,b)=>ease((u-a)/(b-a));
 const phase=u;
 const aloft=id==='rise'?ease((phase-.463)/.09):0;
 if(id==='rise')u=sat(phase*29.193708/13.26);
 if(id==='loop')u=.505+.495*u;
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
  if(a<.01)return;c.save();c.globalAlpha=sat(a);c.font='700 '+Math.round(S*sz*(P?1.12:1))+'px Inter, sans-serif';c.textBaseline='middle';c.textAlign='center';c.lineWidth=S*.005;c.strokeStyle='#021931bf';c.strokeText(str,x,y,W*.92);c.fillStyle=col;c.fillText(str,x,y,W*.92);c.restore()
 }
 function grad(y,h,stops){let g=c.createLinearGradient(0,y,0,y+h);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
 function badge(x,y,name,a,full=false){
  if(a<.01)return;let col=name==='H'?'#69bdff':'#ffdb53',r=S*(P?.043:.039)*(.7+.3*a);
  disk(x,y,r+S*.003,col,a);disk(x,y,r,'#07223b',a);words(name,x,y,.047,a,col);
  if(full)words(name==='H'?'High pressure':'Low pressure',x,y+S*.102,P?.033:.037,a);
 }
 function arrow(x,y,angle,col,a,scale=1){
  const d=S*.022*scale;c.save();c.translate(x,y);c.rotate(angle);shape([[-d,-d*.56],[0,0],[-d,d*.56]],col,a,S*.005);c.restore()
 }
 c.save();c.lineCap='round';c.lineJoin='round';
 const bg=c.createRadialGradient(W*.5,H*.43,0,W*.5,H*.43,Math.max(W,H)*.63);bg.addColorStop(0,'#11243b');bg.addColorStop(1,'#08111e');c.fillStyle=bg;c.fillRect(0,0,W,H);
 function valley(f){
  if(!A.field){let ctx=A.make(210,150).getContext('2d');ctx.drawImage(A.mesh,0,0);A.field=ctx.getImageData(0,0,210,150).data}
  const M=A.field,ss=A.soil??=A.make(Math.round(W*.8),Math.round(H*.8)),ctx=ss.getContext('2d'),w=ss.width,h=ss.height,img=ctx.createImageData(w,h),data=img.data;
  const turn=.29+.23*f,scale=Math.min(W/1775,H/1100)*(.835+.075*sin(f*PI)),pitch=P?.81:.51;
  const base=(x,y,z)=>[W*.5+scale*((x-.5)*1310*cos(turn)-(y-.5)*1080*sin(turn)),H*(P?.54:.592)+scale*(pitch*((x-.5)*1310*sin(turn)+(y-.5)*1080*cos(turn))-z*(P?1.49:1.06)+45*(1-f))];
  let front=[],side=[];
  for(let j=0;j<150;j++){
   let y=j/149,lastX,lastY,lastI;
   for(let i=0;i<210;i++){
    let o=(j*210+i)*4,[xx,yy]=base(i/209,y,M[o+3]*1.55);
    if(j===149)front.push([xx,yy]);if(i===209)side.push([xx,yy]);
    xx*=w/W;yy*=h/H;
    if(i)for(let x=Math.max(0,Math.ceil(lastX));x<Math.min(w,Math.ceil(xx));x++){
     const a=(x-lastX)/(xx-lastX),start=Math.floor(lastY+(yy-lastY)*a),r=lerp(M[lastI],M[o],a),g=lerp(M[lastI+1],M[o+1],a),b=lerp(M[lastI+2],M[o+2],a);
     for(let row=Math.max(0,start);row<Math.min(h,start+(j===149?2:Math.ceil(h*.018)));row++){let k=(row*w+x)*4;data[k]=r;data[k+1]=g;data[k+2]=b;data[k+3]=255}
    }
    lastX=xx;lastY=yy;lastI=o;
   }
  }
  shape([...side,base(1,1,-57),base(1,0,-57)],'#2e4048');
  shape([...front,base(1,1,-57),base(0,1,-57)],'#506167');
  for(let z of [-10,-19,-39])shape([base(0,1,z),base(1,1,z),base(1,0,z)],'#1b303a',.7,S*.002);
  ctx.putImageData(img,0,0);c.drawImage(ss,0,0,W,H);
  function water(y,l=0){let x=.555+.077*sin(y*10+2)+.052*sin(y*17+.4)+.014*sin(y*30);return base(x+l*(.008+.012*y),y,(14+132*(1-y)**1.65)*(.38+.28*x)+8)}
  let path=Array.from({length:150},(_,i)=>water(i/149));
  shape(path,'#099da9',.68,scale*23);shape(path,'#6cf4ff',.94,scale*14);
  for(let i=0;i<128;i++){let q=(rand(i)+t*(.137+.055*rand(i+41)))%1,l=rand(i+99)*1.52-.76;shape([water(q,l),water(Math.min(1,q+.014),l)],i%3?light:'#168acf',.86,scale*3)}
  let q=ease((f-.24)/.73);if(q>0&&q<1){haze(...water(q),S*.045,S*.045,ice,.96);disk(...water(q),S*.008,light)}
  words('Why does wind blow?',W*.5,H*.076,.052,1-ease((f-.27)/.24))
 }
 function region(f){
 const z=Math.min(W/907,H/1110)*(1+.09*f+.19*ease((t-10.5)/2.7)),at=(x,y)=>[W*.5+(x-1070)*z,H*.46+(y-541)*z];
 c.drawImage(A.map,...at(0,0),1920*z,1080*z);
 for(const side of [0,1080]){let y=at(0,side)[1];c.fillStyle=grad(y-(side?S*.2:0),S*.2,side?['#09142400','#091424']:['#091424','#09142400']);c.fillRect(0,y-(side?S*.2:0),W,S*.2)}
 const hi=ease((f-.12)/.22),lo=ease((f-.36)/.23),a=at(995,830),b=at(1060,246);
 for(let [p,col,alpha] of [[a,ice,hi],[b,'#ff7545',lo]]){
 haze(...p,S*.2,S*.145,col,alpha*.65);
 for(let j=0;j<3;j++)disk(...p,S*(.09+.033*j),col,alpha*.045,.075*S+.02*S*j)}
 for(let j=0;j<12;j++){
 let d=j%6,west=j<6;
 let x0=978+d*14,x1=west?720+d*27:1000+d*20,x2=west?798+d*24:1280+d*24,x3=west?1040+d*12:1230+d*13;
 let pos=q=>{let k=1-q;return at(k**3*x0+3*k*k*q*x1+3*k*q*q*x2+q**3*x3, k**3*792+3*k*k*q*564+3*k*q*q*(west?451:522)+q**3*(west?310+d*23:348-d*6))};
 let m=sat((t-6.1-.08*d)/2.5);if(!m)continue;
 shape(Array.from({length:55},(_,i)=>pos(m*i/54)),ice,.26,S*.0019);
 for(let l=0;l<4;l++){let q=(rand(j*18+l)+t*.36)%1;if(q>m)continue;
 let p=pos(q);haze(...p,S*.014,S*.016,ice,.36);
 for(let z=0;z<9;z++)shape([pos(Math.max(0,q-z*.008)),pos(Math.max(0,q-(z+1)*.008))],light,(1-z/9)*.9,S*.0034);
 disk(...p,S*.0035,light,.95)}
 }
 badge(...a,'H',hi);badge(...b,'L',lo);
 words('India',...at(1173,260),.04,1);
 words('Indian Ocean',...at(995,931),.038,1,ice);
 }
 if(id==='river'){
  const v=.49;
  if(u<v)valley(sat(u/v));else region((u-v)/(1-v));
  c.globalAlpha=1-ease(Math.abs(u-v)/(short?.036:.016));c.fillStyle='#102338';c.fillRect(0,0,W,H);c.restore();return
 }
 if(false){region(1);c.fillStyle="#0e1b30";c.globalAlpha=ramp(0,.052);c.fillRect(0,0,W,H);c.restore();return}
 const h=s.heat,sea=id==='sea',cut=sea?ramp(.01,.13)*(1-ramp(.90,1)):0,mix=sea?ramp(.64,.73):0,deep=sea?ramp(.47,.54):0;
 const L=X(.26),R=X(.755),bottom=Y(P?.537:.55),top=Y(P?.179:.203),mid=H*.381;
 const zoom=1+cut*(P?.86:.66);
 if(sea){c.save();c.translate(W*.5,H*.52);c.scale(zoom,zoom);c.translate(-W*(.5+.193*cut),-H*(.52+.018*cut))}
 const yaw=.1+.021*sin(t*.27),dY=P?.085:.127;
 const xyz=(x,y,z=0)=>[X(.5+.78*(x-.5)+yaw*(.5-y)),Y(.69+.064*(x-.5)+dY*(y-.5)-z-cut*.227)];
 const bank=y=>.511+.026*sin(6*y)-.019*cos(10*y);
 const land=(x,y)=>.066*(.55+.4*cos(13*x+3*y)+.13*cos(37*x-11*y)+.08*sin(53*x+19*y))*(1-x/bank(y))**1.5;
 function shore(y){return xyz(bank(y),y)}
 const edge=Array.from({length:65},(_,i)=>shore(i/64));
 const sw=(x,y)=>(.0007+.008*mix)*(sin(x*43+3*t+3*y)+.25*sin(x*87+6*t+8*y));
 const ocean=(x,y)=>xyz(x,y,sw(x,y));
 const bed=Array.from({length:65},(_,i)=>xyz(bank(1)+(1-bank(1))*i/64,1,-.164*(1-Math.exp(-i/15))));
 const front=Array.from({length:65},(_,i)=>ocean(bank(1)+(1-bank(1))*i/64,1));
 const side=Array.from({length:65},(_,i)=>ocean(1,i/64));
 const depth=P?.151:.176;
 shape([...Array.from({length:60},(_,j)=>xyz(j/59*bank(1),1,land(j/59*bank(1),1))),...bed,xyz(1,1,-depth),xyz(0,1,-depth)],grad(Y(.68-cut*.22),H*.28,['#c89457','#835135','#3a3233']));
 for(let i=0;i<6;i++)shape(Array.from({length:55},(_,j)=>xyz(j*.009,1,-.016-.024*i+.005*sin(j*.13+i))),'#ffc881',.37,S*.002);
 shape([...side,xyz(1,1,-depth),xyz(1,0,-depth)],grad(Y(.60-cut*.22),H*.32,['#19769a','#071931']));
 shape([...front,xyz(1,1,-depth),xyz(.82,1,-depth),...bed.slice().reverse()],grad(front[0][1],H*.219,['#47c9e6','#156894','#092946']));
 c.save();c.beginPath();for(let p of [...front,...bed.slice().reverse()])c.lineTo(...p);c.closePath();c.clip();
 if(cut>.003){
 const a=xyz(.75,1)[1],g=grad(a,H*.16,['#fdbb536c','#55c5e84a','#1177dd83']);c.globalAlpha=cut;c.fillStyle=g;c.fillRect(0,a-S*.025,W,H*.27);c.globalAlpha=1;
 for(let j=0;j<60;j++){let phase=t*.9+j*2.4,depth=.045+.055*sin(phase),col=depth<.04?amber:ice;disk(...xyz(.63+.29*rand(j)+.025*cos(phase),1,-depth),S*.0032,col,.77*mix*cut)}
 }
 for(let i=0;i<9;i++){let x=.51+.056*i;shape([xyz(x,1,.026),xyz(x+.027,1,.022),xyz(x+.082,1,-.045-.121*deep),xyz(x+.063,1,-.045-.121*deep)],'#ffe39d',deep*cut*.53)}
 for(let j=0;j<3;j++){let p=[];for(let i=0;i<44;i++){let a=t*1.56+j-i*.112;p.push(xyz(.666+.131*j+.05*cos(a),1,-.072+.04*sin(a)))}
  shape(p,ice,.88*mix,S*.0027);arrow(...p[0],Math.atan2(p[0][1]-p[1][1],p[0][0]-p[1][0]),ice,.99*mix,.64)}
 for(let i=0;i<95;i++){let a=t*1.46+i;disk(...xyz(.60+.347*rand(i)+.022*cos(a),1,-.013-(.031+.073*mix)*rand(i+42)+.021*sin(a)),S*.0026,i%3?light:amber,.65*mix)}
 c.restore();
 for(let j=0;j<24;j++){let row=y=>Array.from({length:55},(_,i)=>ocean(bank(y)+(1-bank(y))*i/54,y));
 let p=row(j/24);shape([...p,...row((j+1)/24).reverse()],['#166da1','#1886ab','#1b97b7','#22acc1','#3bc7ce','#67d6d9'][Math.floor(j/4)]);shape(p,ice,.46,S*.0015)}
 for(let j=0;j<7;j++){let q=(j/7+t*.092)%1;shape(Array.from({length:50},(_,i)=>{let y=i/49;return ocean(lerp(1,bank(y),q),y)}),light,.69*q,S*.003)}
 for(let j=0;j<46;j++){
  const row=y=>Array.from({length:60},(_,i)=>{let x=bank(y)*i/59;return xyz(x,y,land(x,y))});
  let p=row(j/46),q=row((j+1)/46);
  let g=c.createLinearGradient(...p[0],...p[59]);g.addColorStop(0,'#72845a');g.addColorStop(.49,h>.2?'#b49053':'#9d9e68');g.addColorStop(1,'#efd193');
  shape([...p,...q.reverse()],g);shape(p,'#caba85',.23,S*.0018)
 }
 shape([...edge,...Array.from({length:65},(_,i)=>ocean(bank(1-i/64)+.006,1-i/64))],ice,.93);
 shape(edge,light,.92,S*.005);
 const sun=[X(.12),Y(.105)];
 if(id==='rise'||sea||explore){
  let a=explore?h:sea?cut:ramp(.1,.24)*(1-ramp(.41,.56));haze(...sun,S*.114,S*.114,'#ffba46',a);disk(...sun,S*.031,'#fff0af',a);
  for(let i=0;i<16;i++){let x=.01+.061*i;shape([sun,xyz(x,.56),xyz(x+.037,.56)],'#ffe287',a*(i<9?.091:.056)*(.9+.1*sin(i+t)))}
 }
 haze(...xyz(.23,.58,.03),W*.227,H*.085,'#ff882c',h*.78);haze(...xyz(.23,.58,.026),W*.146,H*.031,'#ffdf7e',h*.54);
 if(sea){c.restore();let dim=c.createLinearGradient(0,0,W*.34,0);dim.addColorStop(0,'#091728ef');dim.addColorStop(1,'#09172800');c.fillStyle=dim;c.globalAlpha=cut;c.fillRect(0,0,W,H);c.globalAlpha=1}
 if(sea)words(mix>.06?'Waves mix the water':deep>.04?'Sunlight reaches deeper':'Water warms slowly',W*.53,H*.095,P?.04:.051,cut);
 function parcel(x,y,rx,ry,col,a,phase=0){
  if(a<.005)return;
  haze(x,y,rx*1.24,ry*1.24,col,.42*a);
  for(let j=0;j<7;j++){let v=j*tau/7+.35*t+phase;haze(x+rx*.49*cos(v),y+ry*.48*sin(v),rx*.67,ry*.68,col,.18*a)}
  for(let j=0;j<4;j++){
   const p=[];for(let i=0;i<=64;i++){let v=i*tau/64,b=(1-.07*j)*(1+.076*sin(3*v+1.4*t+j*.43)+.048*cos(5*v-t+phase));p.push([x+rx*b*cos(v),y+ry*b*sin(v)])}
   shape(p,col,a*.018);shape(p,col,a*(j===0?.045:.017),S*.002);
  }
  for(let i=0;i<90;i++){let v=i*2.4+t*.48+phase,r=.87*sqrt(rand(i+1));disk(x+rx*r*cos(v),y+ry*r*sin(v),S*(.0016+.002*rand(i)),light,a*.73)}
 }
 // Faint ambient air remains above land and sea before heating.
 for(let i=0;i<130;i++){
  let ax=X(.07+.86*rand(i+701)),ay=Y(.12+.40*rand(i+902))+.008*H*sin(t*.52+i);
  disk(ax,ay,S*.0018,ice,.13);
 }
 haze(L,top+.027*H,W*.17,H*.092,ice,.16);
 haze(R,top+.027*H,W*.17,H*.092,ice,.13);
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
  const y=Y(.598)-lift*H*.34-spread*H*.065;
  parcel(L,y,W*(.083+.062*s.expand+.043*spread),H*(.047+.049*s.expand+.033*lift-.044*spread),h>.34?amber:'#c8efff',ramp(.04,.16)*(1-.48*lift));
  if(spread){haze(L,y,W*.12,H*.059,ice,.52*spread);parcel(L,y,W*.16,H*.08,ice,.55*spread);}
  if(u<.59)words(lift>.07?'Warm air rises':s.expand>.04?'Air expands':'Land heats up',W*.5,H*.12,.048,h);
 }else{
  const strength=explore?h:id==='loop'?ramp(.78,.84):id==='earth'?1:0;
 if(sea){s.lowerL=0;s.lowerH=0}
 if(id==='breeze'){s.lowerH=s.lowerL=ramp(.24,.4);s.surface=ramp(.54,.82)}
 if(id==='upper'){s.surface=0;s.sink=0;s.upper=s.seaLow=0}
 if(id==='loop'){s.returnFlow=ramp(.50,.67);s.sink=s.surface=s.lowerH=s.lowerL=strength;s.upper=s.seaLow=ramp(.05,.2)}
  current(0,strength,amber);current(1,s.returnFlow,amber);current(2,s.sink,ice);current(3,s.surface,ice);
  for(let i=0;i<2;i++){
   let f=(t*.116+i*.5)%1;parcel(...point(0,f),W*(.071+.07*f),H*(.048+.057*f),amber,.81*sin(f*PI)*strength,i);
  }
  if(s.surface>0){let f=(t*.17)%1;parcel(...point(3,f*(explore?1:s.surface)),W*.105,H*.042,ice,.71*s.surface*sin(f*PI))}
  if(id==='upper'){
 let first=ramp(.31,.68),second=ramp(.57,.94),fade=1-ramp(.94,1);
 let p=point(2,.52+.46*first),q=point(2,.03+.49*second);
 let dest=point(2,.52);
 for(let [x,y] of [dest,D]){c.save();c.strokeStyle='#a7d4ed';c.lineWidth=.0025*S;c.setLineDash([8,11]);c.globalAlpha=.37*fade;c.beginPath();c.ellipse(x,y,.088*W,.046*H,0,0,tau);c.stroke();c.restore()}
 for(let [v,col,phase,opacity] of [[p,ice,0,1],[q,'#b3c7ff',1,.72+.28*second]]){
 parcel(...v,W*.081,H*.043,col,fade*opacity,phase);haze(...v,W*.057,H*.032,col,fade*.62*opacity)}
 if(first>.02&&first<.93)arrow(p[0],p[1]+H*.048,1.57,ice,.9);
 if(second>.02&&second<.94)arrow(q[0],q[1]+H*.048,1.57,light,.9);
 }
 if(s.sink){let f=(t*.13)%1;parcel(...point(2,f*(explore?1:s.sink)),W*.092,H*.078,ice,.66*s.sink*sin(f*PI))}
 }
 if(false){
  const a=ramp(.37,.66);parcel(L,top+.065*H*(1-a),W*(.08+.083*a),H*.082,amber,.72*(1-a));parcel(L,top,W*.15,H*.083,ice,.7*a);
 }
 if(id==='rise'){s.upper=s.seaLow=aloft;s.lowerL=0}
 if(aloft){
 for(let j=0;j<2;j++)for(let i=0;i<(j?28:62);i++){
 const px=(j?R:L)+W*.23*(rand(i+38)-.5),py=top*(.13+.76*rand(i+60))+.005*H*sin(t+i);
 disk(px,py,S*.0025,'#d7edff',aloft*.69)
 }}
 const pressure=explore?explore.derivedPressure:circulationState({heating:1,redistribution:1}).derivedPressure;
 const compare=id==='loop'?s.lowerL:id==='breeze'?ramp(.24,.4):id==='rise'?s.lowerL:id==='sea'?0:id==='upper'?1-ramp(.1,.34):1;
 const upperCompare=id==='rise'?s.upper:id==='upper'?0:id==='loop'?s.upper:id==='earth'||explore?1:0;
 function paintLevel(y,a,upper){
 if(a<.001)return;
 for(let side=0;side<2;side++){
  const high=upper?!side:side,x=side?R:L,col=high?'#228aff':'#ffce24';
  haze(x,y,W*.245,H*.119,col,.56*a);
  for(let j=1;j<4;j++){
   c.save();c.beginPath();c.ellipse(x,y,W*(.087+j*.036),H*(.028+j*.017),0,0,tau);
   c.strokeStyle=col;c.lineWidth=S*.0016;c.globalAlpha=a*(.42-.065*j);c.stroke();c.restore()
  }
 }
}
 function level(y,a,caption){
  if(a<.01)return;
  for(let j=0;j<20;j++)shape([[lerp(L,R,j/20),y],[lerp(L,R,(j+.54)/20),y]],light,.36*a,S*.0015);
  words(caption,W*.5,y-S*(y===bottom?(P?.105:.067):(P?.178:.148)),.032,a,'#b8d4e6')
 }
 if(id==='upper'){s.lowerL=s.lowerH=compare}
 const showLower=explore?(explore.showPressureLabels?1:0):compare,showUpper=explore?(explore.showPressureLabels?1:0):upperCompare;
 const activeTop=showUpper||((sea||id==='breeze'||id==='upper')?.2*(1-cut):0);
 const activeBase=showLower||((id==='upper'||id==='loop')?.2:0);
 paintLevel(top,activeTop,true);paintLevel(bottom,activeBase,false);
 level(bottom,activeBase,'Surface · same height');level(top,activeTop,'1,500 m · same height');
 function marker(x,y,name,a,value,show){
  const equal=explore&&h<.003;
  if(equal&&show){words(Math.round(value)+' hPa',x,y-S*.073,.038,show);return}
  badge(x,y,name,a);
  words(Math.round(value)+' hPa',x,y-S*.073,.038,a*show,light)
 }
 marker(L,bottom,'L',s.lowerL*(1-cut),pressure.lower.warm,showLower);
 marker(R,bottom,'H',s.lowerH,pressure.lower.cool,showLower);
 marker(L,top,'H',s.upper,pressure.upper.warm,showUpper);marker(R,top,'L',s.seaLow,pressure.upper.cool,showUpper);
 if((showLower||showUpper)&&!explore)words('Illustrative pressures',W*.5,H*.947,.026,1,'#92adc2');

 if(explore){
  words(h>.003?'Warm land':'Land',L,H*.805,.039,1,light);
  words(h>.003?'Cooler sea':'Sea',R,H*.805,.039,1,light);
  if(h<.003)words('Equal temperatures',W*.5,H*.46,.043);
 }
 if(activeTop&&!showUpper){badge(L,top,'H',.48*(1-cut));badge(R,top,'L',.48*(1-cut))}
 if(activeBase&&!showLower){badge(L,bottom,'L',.45);badge(R,bottom,'H',.45)}
 if(id==='upper'||id==='breeze'||id==='rise'){
 let focus=id==='upper'?ramp(.04,.3)*(1-ramp(.87,1)):id==='breeze'?1-ramp(.89,1):ramp(.52,.66);
 let mask=c.createLinearGradient(0,0,id==='upper'?W*.71:0,id==='upper'?0:H*.55);
 let rev=id==='rise';mask.addColorStop(rev?1:0,'#081423ce');mask.addColorStop(rev?.48:.76,'#08142300');c.globalAlpha=focus;c.fillStyle=mask;c.fillRect(0,0,W,H);c.globalAlpha=1}
 function completed(n,a){
 const grey='#bfc6ce';
 for(let j=-1;j<=1;j++){
 let pts=Array.from({length:61},(_,i)=>point(n,.07+.86*i/60,j*S*.021*sin(i/60*PI)));
 shape(pts,grey,(j?.31:.64)*a,S*(j?.002:.0035))
 }
 for(let f of [.37,.73]){let [x,y]=point(n,f),[x1,y1]=point(n,f-.015);arrow(x,y,Math.atan2(y-y1,x-x1),grey,.78*a,.88)}
}
if(id==='breeze')completed(0,1);
if(id==='upper'){completed(0,1);completed(3,1)}
if(id==='loop')for(let n of [0,3,2])completed(n,1-ramp(.78,.84));
if(id==='breeze')words('Sea Breeze',W*.5,mid,.064,ramp(.84,.96),ice);
 if(id==='loop'||id==='explore'){
  let f=short?ramp(.82,.995):ramp(.407,.78),n=Math.min(3,Math.floor(f*4)),p=point(n,f*4-n);
  if(id==='loop'&&f>0&&f<1){haze(...p,S*.067,S*.067,'#fff5b3',1);disk(...p,S*.012,light)}
  if(id==='loop')words('Circulation Loop',W*.5,mid,.053,ramp(.82,.9));
 }
 if(id==='earth')earth();
 if(false){c.fillStyle="#0e1b30";c.globalAlpha=1-ramp(.052,.11);c.fillRect(0,0,W,H)}
 c.restore();
 function earth(){
  const f=ramp(0,.14),v=ramp(.07,1);if(!f)return;
  c.save();c.globalAlpha=f;c.fillStyle='#030e20';c.fillRect(0,0,W,H);
  for(let i=0;i<170;i++)disk(W*rand(i),H*rand(i+11),S*(.0005+.0012*rand(i+18)),light,.58*f);
  let r=S*(P?1.27-.31*v:.95-.22*v),x=W*.5,y=H*(P?.464:.412)+r*.085;
  haze(x,y,r*1.17,r*1.17,'#3eafff',.45*f);c.globalAlpha=f;c.drawImage(A.globe,x-r,y-r,2*r,2*r);c.globalAlpha=1;
  const at=(i,j)=>[x+r*(i-240)/240,y+r*(j-240)/240];
 const routes=[
 [200,330,151,263,148,241,218,202],
 [211,336,163,262,165,246,226,217],
 [222,341,181,269,190,250,231,230],
 [244,337,200,258,248,293,265,224],
 [256,342,214,273,292,268,285,204],
 [267,346,241,274,310,253,297,210]];
 for(let [j,p] of routes.entries()){
 let pos=q=>{let k=1-q;return at(...[0,1].map(i=>k*k*k*p[i]+3*k*k*q*p[i+2]+3*k*q*q*p[i+4]+q*q*q*p[i+6]))};
 let m=sat((u-.045-.009*j)/.43);if(!m)continue;
 let pts=Array.from({length:72},(_,i)=>pos(m*i/71));
 shape(pts,'#1db9fc',.17,S*.016);shape(pts,'#92efff',.69,S*.0025);
 for(let i=0;i<3;i++){let q=(u*1.28+i/3+j*.095)%1;if(q>m)continue;
 let head=pos(q),tail=pos(q-.012);shape(Array.from({length:10},(_,k)=>pos(Math.max(0,q-.006*k))),light,.88,S*.004);
 arrow(...head,Math.atan2(head[1]-tail[1],head[0]-tail[0]),light,.97,.76)}
 }
 words('India',...at(244,184),.039,f);words('Indian Ocean',W*.5,H*(P?.813:.841),.035,f,ice);
  words('Indian Monsoon',W*.5,H*(P?.886:.928),.055,f);c.restore()
 }
}
export function mountWindWatch(host){
 const canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;inset:0 0 auto;width:100%;height:100%;display:block';canvas.className='wind-canvas';canvas.setAttribute('aria-label','Illustrative animation of river, coastal heating, pressure and sea breeze');host.append(canvas);
 const files={globe:'wind-india-globe.webp',mesh:'atlas-mesh.png',map:'atlas-relief.webp'},assets={make:(width,height)=>Object.assign(document.createElement('canvas'),{width,height})};let last,loaded=false;
 const ready=Promise.all(Object.entries(files).map(async([k,f])=>{const im=new Image();im.src=new URL('./images/'+f,import.meta.url).href;await im.decode();assets[k]=im;})).then(()=>{loaded=true;if(last)draw(...last);});
 function draw(id,u,time,explore){last=[id,u,time,explore];if(!loaded)return;const dock=host.parentElement.querySelector('.learning-dock');const gap=dock?Math.max(0,host.getBoundingClientRect().bottom-dock.getBoundingClientRect().top+6):0;const height='calc(100% - '+gap+'px)';if(canvas.style.height!==height)canvas.style.height=height;const r=canvas.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}const ctx=canvas.getContext('2d');
 if(id==='river'){
  const seconds=u*15.04;
  if(seconds<9.92)drawWind(ctx,w,h,assets,id,seconds/9.92,time,true);
  else{
   drawWind(ctx,w,h,assets,'rise',0,time,true);
   const q=(seconds-9.92)/5.12;
   if(q<.73){
    const layer=assets.bridge??=assets.make(w,h);
    if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
    drawWind(layer.getContext('2d'),w,h,assets,'river',.999,time,true);
    ctx.save();ctx.globalAlpha=1-ease((q-.39)/.34);ctx.translate(w/2,h/2);ctx.scale(1+.04*q,1+.04*q);ctx.drawImage(layer,-w/2,-h/2);ctx.restore();
   }
  }
 }else drawWind(ctx,w,h,assets,id,u,explore?time:Math.max(0,time-5.12),true,explore);}
 const observer=new ResizeObserver(()=>{if(last)draw(...last)});observer.observe(host);
 return{canvas,ready,draw,destroy(){observer.disconnect();canvas.remove()}};
}
