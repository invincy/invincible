import {createGSAPFrameAdapter} from '../shared/vendor/hyperframes-gsap.mjs';

// HyperFrames' paused GSAP adapter is driven by the actual recording time.
// The same seek is used by interactive playback and the existing native export.
const {gsap}=globalThis;
const NS='http://www.w3.org/2000/svg';
const node=(name,attrs)=>{const el=document.createElementNS(NS,name);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,String(value));return el;};
function atmosphere(host,anniversary){
 const svg=node('svg',{class:'bima-motion-field',viewBox:'0 0 390 844','aria-hidden':'true',preserveAspectRatio:'none'});
 const points=[[34,175],[331,181],[292,281],[354,395],[55,448],[316,506],[73,307],[242,131]];
 for(const [i,[cx,cy]]of points.entries())svg.append(node('circle',{class:'motion-mote',cx,cy,r:i%3===0?2.1:1.2,fill:anniversary?'#f2c9c4':'#e5d2a7'}));
 if(anniversary)for(const [i,x]of [313,346,281].entries()){
  const anchor=node('g',{transform:`translate(${x} ${225+i*97})`}),g=node('g',{class:'motion-love'});
  g.append(node('path',{d:'M0 3C-12-5-7-13 0-6C7-13 12-5 0 3Z',fill:'#f3bfc2'}));anchor.append(g);svg.append(anchor);
 }
 host.prepend(svg);return svg;
}
function cash(svg,step){
 const holder=node('g',{class:'motion-transfers','aria-hidden':'true'});
 for(let i=0;i<3;i++){
  const x=step===0?55+i*43:step===2?286+i*41:425;
  const anchor=node('g',{transform:`translate(${x} ${step===0?112:204})`}),coin=node('g',{class:'motion-cash'});
  coin.append(node('ellipse',{rx:10,ry:4,fill:'#f4cf72',stroke:'#fff0b6','stroke-width':1}));
  anchor.append(coin);holder.append(anchor);
 }
 svg.append(holder);return [...holder.querySelectorAll('.motion-cash')];
}
globalThis.createBimaMotion=function(root,{anniversary=false}={}){
 if(!gsap||!root)return null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.classList.add('bima-motion-enabled');root.dataset.motionEngine='hyperframes-gsap';
 const field=atmosphere(root.querySelector('#stagePreviewModal'),anniversary);
 let context=null,timeline=null,adapter=null,page=1,step=-1,duration=8,time=0,revision=0;
 const query=s=>[...root.querySelectorAll(s)];
 function build(){
  context?.revert();
  root.querySelectorAll('.motion-transfers').forEach(el=>el.remove());
  timeline=null;
  context=gsap.context(()=>{
   const tl=gsap.timeline({paused:true});timeline=tl;
   const enter=(selector,{y=0,x=0,at=0,seconds=.72}={})=>{const els=query(selector);if(els.length)tl.fromTo(els,{opacity:0,y,x},{opacity:1,y:0,x:0,duration:seconds,ease:'power3.out',stagger:.06},at);};
   // Titles land once. The ongoing movement belongs to the illustration.
   if(page===1){
    enter('.headline-main',{y:10,at:.05});
    tl.fromTo(query('.env-background-img'),{scale:1.025,x:-3},{scale:1,x:0,duration:Math.max(1,duration-1),ease:'power1.out'},0);
   }else if(page===2||page===3){
    enter('.scene-two-heading h2',{y:8,at:.05});
    enter('.scene-two-presenter',{x:10,at:.2,seconds:.9});
   }else if(page===4){
    enter('.reveal-brand',{at:.1});enter('#revealProductName',{y:8,at:.2,seconds:.85});
    enter('.reveal-support',{at:.45});enter('.reveal-deadline',{at:.75});
    enter(anniversary?'.anniversary-reveal-couple':'.reveal-advisor',{y:14,at:.1,seconds:1.05});
   }else if(page===5&&step>=0){
    enter('.journey-stage.is-active .journey-stage-body',{at:.15,seconds:.45});
    enter('.anniversary-beat-title',{at:.05,seconds:.5});
    const panel=query('.journey-financial-panel');
    if(panel.length)tl.fromTo(panel,{opacity:.7},{opacity:1,duration:.65,ease:'power3.out'},0);
    const reveal=root.querySelector('.journey-reveal');
    if(reveal){const end=Number(reveal.getAttribute('width')),previous=[0,205,205,392,490][step];tl.fromTo(reveal,{attr:{width:previous}},{attr:{width:end},duration:1.1,ease:'power2.inOut'},.15);}
    const stacks=query('.journey-money.is-current');
    if(stacks.length)tl.fromTo(stacks,{opacity:.1},{opacity:1,duration:.75,ease:'power2.out'},.35);
    if(step===1){
     const rate=query('.journey-ga-percent');if(rate.length)tl.fromTo(rate,{opacity:0},{opacity:1,duration:.7,ease:'power2.out'},.2);
     const caps=query('.journey-ga-accrual rect');if(caps.length)tl.fromTo(caps,{opacity:0},{opacity:1,duration:.28,stagger:.035},.4);
    }
    if(step===0||step===2||step===3){
     const svg=root.querySelector('.financial-journey-svg');
     if(svg){const coins=cash(svg,step);for(const [i,coin]of coins.entries()){
      const start=.65+i*.52;
      tl.fromTo(coin,{opacity:0,y:0},{opacity:1,y:step===0?54:-94,duration:.7,ease:step===0?'power2.in':'power2.out'},start);
      tl.to(coin,{opacity:0,duration:.2},start+.62);
     }}
    }
    if(anniversary){
     // Each shot uses one planned reframing; art changes with the spoken benefit.
     const art=root.querySelector(step===2||step===3?'.anniversary-travel':'.anniversary-planning');
     if(art)tl.fromTo(art,{y:7,scale:.985},{y:0,scale:1,duration:1.1,ease:'power3.out'},0);
     if(step>=2)enter('.anniversary-wishlist',{y:12,at:.7,seconds:.8});
    }
   }
   const active=page>=4&&page<=5;
   tl.set(field,{opacity:active?1:0},0);
   if(active){
    for(const [i,mote]of [...field.querySelectorAll('.motion-mote')].entries()){
     const cy=Number(mote.getAttribute('cy')),start=i*.09;
     tl.fromTo(mote,{opacity:0},{opacity:.42,duration:.8},start);
     tl.fromTo(mote,{attr:{cy:cy+12}},{attr:{cy:cy-18},duration:Math.max(1,duration-.3),ease:'none'},0);
     tl.to(mote,{opacity:0,duration:.7},Math.max(1,duration-.75));
    }
    for(const [i,heart]of [...field.querySelectorAll('.motion-love')].entries()){
     tl.fromTo(heart,{opacity:0,y:12},{opacity:.32,y:-12,duration:1.4,ease:'power1.out'},.45+i*.3);
     tl.to(heart,{opacity:0,y:-35,duration:1.5,ease:'power1.in'},Math.max(2,duration-2));
    }
    const hearts=query('.anniversary-heart');
    if(hearts.length){tl.set(hearts,{opacity:0},0);tl.to(hearts,{opacity:.5,y:-18,duration:1.4,stagger:.25},.7);tl.to(hearts,{opacity:0,y:-35,duration:1.2},Math.max(2,duration-1.3));}
   }
   // Keep the complete recording window available even after all arrivals land.
   tl.to({hold:0},{hold:1,duration,ease:'none'},0);
  },root);
  adapter=createGSAPFrameAdapter({id:'bima-narrated-motion',fps:30,timeline});adapter.init();
  globalThis.__timelines??={};globalThis.__timelines['bima-narrated-motion']=timeline;
  root.setAttribute('data-composition-id','bima-narrated-motion');root.setAttribute('data-duration',String(duration));
  root.dataset.motionRevision=String(++revision);
 }
 function seek(seconds,length=duration){
  const next=Number.isFinite(length)&&length>0?length:duration;
  if(Math.abs(next-duration)>.04){duration=next;build();}
  time=Math.max(0,Math.min(Number.isFinite(seconds)?seconds:0,duration));
  adapter?.seekFrame((reduced?duration:time)*30);
  root.dataset.motionTime=String(time);
 }
 function scene(nextPage,nextStep=-1,length=8){page=nextPage;step=nextStep;duration=length;time=0;build();seek(0);}
 const onSeek=event=>seek(event.detail?.time??0,event.detail?.duration??duration);
 globalThis.addEventListener('hf-seek',onSeek);
 return {scene,seek,get timeline(){return timeline;},get adapter(){return adapter;},
  stop(){adapter?.seekFrame(time*30);},
  destroy(){globalThis.removeEventListener('hf-seek',onSeek);context?.revert();field.remove();delete globalThis.__timelines?.['bima-narrated-motion'];root.classList.remove('bima-motion-enabled');}};
};
