import {createGSAPFrameAdapter} from './vendor/hyperframes-gsap.mjs';

// One reusable exploration screen. Plan-specific facts and tools are supplied by the
// plan, so a common UI cannot silently apply another product's loan/benefit rules.
export function animateExplorer(host) {
  const gsap=globalThis.gsap;
  if(!gsap)return;
  host.__exploreMotion?.destroy();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeline=gsap.timeline({paused:true});
  const items=host.querySelectorAll('[data-explore-enter]');
  if(items.length)timeline.fromTo(items,{opacity:0,y:14},{opacity:1,y:0,duration:.48,stagger:.045,ease:'power3.out'},0);
  for(const bar of host.querySelectorAll('[data-compare-bar]'))timeline.fromTo(bar,{scaleX:0},{scaleX:1,duration:.7,ease:'power3.out'},.12);
  const adapter=createGSAPFrameAdapter({timeline,fps:60,id:'plan-explorer'});
  adapter.init();let raf=null,start=null;
  const seek=seconds=>adapter.seekFrame(Math.max(0,seconds)*60);
  function frame(now){start??=now;const t=(now-start)/1000;seek(t);if(t<timeline.totalDuration())raf=requestAnimationFrame(frame);else raf=null;}
  host.dataset.motionEngine='hyperframes-gsap';
  host.__exploreMotion={seek,destroy(){if(raf!==null)cancelAnimationFrame(raf);timeline.kill();gsap.set(items,{clearProps:'opacity,transform'});}};
  if(reduced)seek(timeline.totalDuration());else raf=requestAnimationFrame(frame);
}

export function createPlanExplorer({host,title,topics,morePlans,summary=()=>'',presentation=false,onOpen=()=>{},onClose=()=>{}}) {
  const dialog=document.createElement('dialog');dialog.className='plan-explorer';
  dialog.dataset.presentationEnding=String(presentation);
  dialog.setAttribute('aria-label',title+' · Explore');
  dialog.innerHTML='<header class="explorer-header"><button type="button" class="explorer-back" aria-label="Back to Explore" hidden>←</button><div><p class="explorer-kicker"></p><h2 class="explorer-title"></h2></div><button type="button" class="explorer-close" aria-label="Return to presentation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button></header><div class="explorer-body"></div><footer class="explorer-navigation" data-explorer-navigation hidden></footer>';
  if(!presentation)dialog.querySelector('.explorer-close').setAttribute('aria-label','Close exploration');
  host.append(dialog);
  const body=dialog.querySelector('.explorer-body'),heading=dialog.querySelector('h2'),back=dialog.querySelector('.explorer-back');
  dialog.querySelector('.explorer-kicker').textContent=title;
  let cleanup=null,returnFocus=null,currentTopic=null;
  const clear=()=>{cleanup?.();cleanup=null;body.__exploreMotion?.destroy();body.replaceChildren();};
  function show(id=null,focus=true){
    clear();currentTopic=id;back.hidden=!id;
    const topic=topics.find(item=>item.id===id);
    dialog.dataset.exploreView=id||'home';
    heading.textContent=topic?.title||'Explore your plan';
    if(topic){cleanup=topic.render(body)||null;}
    else {
      const intro=document.createElement('p');intro.className='explorer-intro';intro.textContent=summary();if(intro.textContent)body.append(intro);
      const grid=document.createElement('div');grid.className='explorer-grid';
      const more={id:'plans',title:'और plans देखें',description:'अपने अगले goal के लिए',href:morePlans,icon:'<svg viewBox="0 0 64 64"><rect class="icon-tone" x="9" y="16" width="31" height="39" rx="5"/><path d="M16 12h29a5 5 0 0 1 5 5v34M23 8h28a5 5 0 0 1 5 5v32"/><rect x="8" y="18" width="30" height="38" rx="5"/><path d="m18 32 5-3 5 3v5c0 4-5 7-5 7s-5-3-5-7Zm-3 17h16"/></svg>'};
      for(const item of [...topics,more]){
        const button=document.createElement(item.href?'a':'button');if(item.href)button.href=item.href;else button.type='button';
        button.className='explorer-topic'+(item.href?' explorer-more':'');button.dataset.topic=item.id;button.dataset.exploreEnter='';
        const icon=document.createElement('span');icon.className='explorer-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML=item.icon;
        const copy=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small');copy.className='explorer-copy';strong.textContent=item.title;small.textContent=item.description;copy.append(strong,small);
        const arrow=document.createElement('span');arrow.className='explorer-arrow';arrow.setAttribute('aria-hidden','true');arrow.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 18 18 6M7 6h11v11"/></svg>';button.append(icon,copy,arrow);if(!item.href)button.addEventListener('click',()=>show(item.id));grid.append(button);
      }
      body.append(grid);
    }
    body.scrollTop=0;animateExplorer(body);
    if(focus)(id?back:dialog.querySelector('.explorer-close')).focus({preventScroll:true});
  }
  back.addEventListener('click',()=>show());
  // Keep presentation keyboard shortcuts behind the native modal. Escape still
  // performs its default dialog close, without also navigating the story Back.
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.querySelector('.explorer-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{clear();document.body.classList.remove('plan-explorer-open');onClose();if(returnFocus?.isConnected&&!returnFocus.closest('[hidden],[inert]'))returnFocus.focus({preventScroll:true});});
  return {
    open(id=null,trigger=document.activeElement){if(!dialog.open){returnFocus=trigger;onOpen();dialog.showModal();document.body.classList.add('plan-explorer-open');}show(id);},
    close(){if(dialog.open)dialog.close();},
    refresh(){if(dialog.open)show(currentTopic,false);},
    get element(){return dialog;}
  };
}
