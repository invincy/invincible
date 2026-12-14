const $=s=>document.querySelector(s);
const film=$('video'),lab=$('#lab'),range=$('#range'),dialog=$('dialog'),canvas=$('canvas'),ctx=canvas.getContext('2d');
const earth=new Image(),sat=new Image();
earth.src='earth.webp';sat.src='satellite.webp';
const chapters=[
 ['Finding your car',0,'Signals',1,4,1,4],
 ['Launch & ascent',15,'Flight',23.3,40.4,.1,28.72],
 ['Gravity & speed',40.48,'Speed',1,4.5,.01,3.87],
 ['GPS altitude',54.52,'Height',400,35800,100,20200],
 ['From time to distance',64.6,'Distance',20200,25800,100,20200]
];
const stamp=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
let index=0,mode='home',saved=0,phase=0,frame,last=0;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
for(const nav of document.querySelectorAll('nav')) chapters.forEach(([title,t],i)=>{
 const b=document.createElement('button');
 b.innerHTML=title+'<time>'+stamp(t)+'</time>';
 b.onclick=()=>{dialog.close();go(i,nav.id==='jump'&&mode==='lab')};
 nav.append(b);
});
function buttons(){
 $('#back').disabled=index===0;$('#next').disabled=index===4;
 $('#watch').textContent=mode==='watch'&&!film.paused?'Pause':'Watch';
 $('#watch').setAttribute('aria-pressed',mode==='watch');
 $('#explore').setAttribute('aria-pressed',mode==='lab');
 $('#cc').hidden=mode==='lab';
 $('#menu').textContent=mode==='home'?'Chapters ☰':(index+1)+' / 5 ☰';
 $('#menu').title=chapters[index][0];
}
function update(){
 if(mode!=='watch')return;
 const t=film.currentTime;
 index=Math.max(0,chapters.findLastIndex(c=>c[1]<=t));
 $('#parameter').textContent=chapters[index][0];
 range.value=t;$('#value').textContent=stamp(t)+' / 1:19';buttons();
}
function view(next){
 cancelAnimationFrame(frame);film.pause();mode=next;
 $('#home').hidden=next!=='home';$('footer').hidden=next==='home';
 film.hidden=next!=='watch'&&!(next==='lab'&&index===1);
 lab.hidden=next!=='lab'||index===1;
 $('#message').hidden=true;buttons();
}
function watch(t){
 view('watch');range.min=0;range.max=film.duration||79;range.step=.01;
 film.currentTime=t;update();
 film.play().catch(e=>{if(mode==='watch'&&e.name!=='AbortError')notice('Press Watch to play the film.')});
}
function notice(text){$('#message').textContent=text;$('#message').hidden=false}
function go(i,exploring=false){
 index=i;saved=chapters[i][1];if(exploring)explore();else watch(saved);
}
function explore(){
 view('lab');phase=0;last=0;
 const [title,start,param,min,max,step,value]=chapters[index];
 $('#headline').textContent=title;$('#parameter').textContent=param;
 Object.assign(range,{min,max,step,value});change();
}
function change(){
 const v=+range.value;
 const radius=6371+v,speed=Math.sqrt(398600/radius);
 const messages=[
 v===4?'Four signals let the phone solve for position and its clock error.':'A standard 3D GPS fix needs four satellites. Add '+(4-v)+' more.',
 '',
 v<=Math.sqrt(398600/26571*2*6371/(26571+6371))?'At this speed, the path meets Earth.':Math.abs(v-3.87)<.005?'At GPS height, gravity bends the path into a near-circle.':'The satellite follows an ellipse. Try 3.87 km/s for a near-circle.',
 speed.toFixed(2)+' km/s · One circular orbit takes '+(2*Math.PI*radius/speed/3600).toFixed(2)+' hours.',
 'In vacuum, a signal travels this distance in '+(v/299792.458*1000).toFixed(2)+' ms. The phone compares several signals.'
 ];
 $('#explain').textContent=messages[index];
 $('#value').textContent=[v+' / 4',v.toFixed(1)+' s',v.toFixed(2)+' km/s',v.toLocaleString('en-US')+' km',v.toLocaleString('en-US')+' km'][index];
 if(index===1){film.currentTime=v;return}
 cancelAnimationFrame(frame);draw(performance.now());
}
function draw(now){
 const v=+range.value,w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio);
 if(!w||!h)return;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 phase+=last?Math.min(.05,(now-last)/1000):0;last=now;
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 const unit=Math.min(w,h)/440;
 ctx.translate(w/2,h/2);ctx.scale(unit,unit);
 function planet(y,r){
  ctx.save();ctx.beginPath();ctx.arc(0,y,r,0,7);ctx.shadowColor='#51aeff';ctx.shadowBlur=16;ctx.fillStyle='#154270';ctx.fill();ctx.clip();
  if(earth.naturalWidth)ctx.drawImage(earth,-r,y-r,2*r,2*r);ctx.restore();
 }
 function bird(x,y,size){if(sat.naturalWidth)ctx.drawImage(sat,x-size/2,y-size/4,size,size/2)}
 function line(x,y,X,Y,color){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
 function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 if(index===0||index===4){
  planet(212,173);
  const count=index===0?v:1;
  for(let j=0;j<count;j++){
   const x=index===0?[-52,78,-161,166][j]:0,y=index===0?[-160,-125,-63,-18][j]:39-202*v/25800;
   line(x,y,0,39,'#5185a5');bird(x,y,index===0?91:199);
   const f=motion.matches ? .48 : (phase*(index===0 ? .64 : 15000/v)+j*.17)%1;
   dot(x*(1-f),y+(39-y)*f,5,'#ffe096');
  }
  dot(0,39,9,'white');dot(0,39,6,'#238bff');
 }else{
  const altitude=index===3?v:20200;
  const q=index===3?1:v*v*(6371+altitude)/398600;
  const R=174/Math.max(1,q/(2-q)),surface=R*6371/(6371+altitude);
  const path=[];let elapsed=0;
  for(let j=0;j<=640;j++){
   const a=j*Math.PI/320,r=R*q/(1-(1-q)*Math.cos(a));
   path.push([r*Math.sin(a),-r*Math.cos(a),elapsed]);
   if(r<=surface)break;
   elapsed+=(r/R)**2/Math.sqrt(q);
  }
  ctx.beginPath();path.forEach(([x,y])=>ctx.lineTo(x,y));ctx.strokeStyle=path.length<641?'#ff9775':'#88deff';ctx.lineWidth=2.5;ctx.stroke();
  planet(0,surface);
  const time=motion.matches?elapsed*.3:phase*63*(26571/(6371+altitude))**1.5%elapsed;
  const [x,y]=path.find(p=>p[2]>=time)||path.at(-1);
  if(index===2){
   const r=Math.hypot(x,y),k=Math.min(68,r)/r;
   line(x,y,x*(1-k),y*(1-k),'#ffbc63');dot(x*(1-k),y*(1-k),4,'#ffbc63');
  }
  bird(x,y,80);
 }
 if(!motion.matches)frame=requestAnimationFrame(draw);
}
function redraw(){if(mode==='lab'&&index!==1)change()}
new ResizeObserver(redraw).observe(canvas);earth.onload=sat.onload=redraw;motion.onchange=redraw;
$('#menu').onclick=()=>{film.pause();dialog.showModal()};
$('#close').onclick=()=>dialog.close();
$('#overview').onclick=()=>{dialog.close();view('home')};
$('#start').onclick=()=>go(0);
$('#back').onclick=()=>go(index-1,mode==='lab');
$('#next').onclick=()=>go(index+1,mode==='lab');
$('#replay').onclick=()=>go(index);
$('#explore').onclick=()=>{if(mode==='watch')saved=film.currentTime;explore()};
$('#watch').onclick=()=>{if(mode==='lab')watch(saved);else if(film.paused)watch(film.ended?0:film.currentTime);else film.pause()};
$('#cc').onclick=()=>{const track=film.textTracks[0];track.mode=track.mode==='showing'?'hidden':'showing';$('#cc').setAttribute('aria-pressed',track.mode==='showing')};
range.oninput=()=>{if(mode==='lab'){phase=0;change()}else{film.currentTime=+range.value;update()}};
film.ontimeupdate=update;film.onplay=film.onpause=buttons;
film.onerror=()=>notice('Film unavailable. Choose Explore to use the diagrams.');
film.onended=()=>{if(mode==='watch'){buttons();$('#watch').textContent='Replay all'}};
if(new URLSearchParams(location.search).get('autoplay')==='1')go(0);
