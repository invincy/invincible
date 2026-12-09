/* A continuous progress rail with quiet, directly selectable scene numbers. */
(function(global){
 'use strict';
 global.createLICSceneNavigation=function({root,onSelect}){
  root.classList.add('lic-scene-navigation');root.setAttribute('aria-label','Presentation scenes');
  let steps=[],current,buttons=[],key='';
  function choose(index){const step=steps[index];if(step)onSelect(step.id);}
  root.addEventListener('keydown',event=>{
   const at=buttons.indexOf(event.target);if(at<0)return;
   const next=event.key==='ArrowRight'?Math.min(at+1,steps.length-1):event.key==='ArrowLeft'?Math.max(0,at-1):event.key==='Home'?0:event.key==='End'?steps.length-1:null;
   if(next!==null){event.preventDefault();event.stopPropagation();choose(next);buttons[next]?.focus({preventScroll:true});}
  });
  root.addEventListener('click',event=>event.stopPropagation());
  return {update(route,active){
   const nextKey=JSON.stringify(route);
   if(nextKey!==key){
    key=nextKey;steps=route;root.replaceChildren();buttons=steps.map((step,index)=>{
     const button=document.createElement('button');button.type='button';button.className='lic-scene-stop';button.dataset.sceneId=String(step.id);
     button.setAttribute('aria-label',`Scene ${index+1}: ${step.label}`);button.title=`${index+1} · ${step.label}`;
     const number=document.createElement('span');number.textContent=String(index+1);number.setAttribute('aria-hidden','true');button.append(number);
     button.addEventListener('click',()=>choose(index));root.append(button);return button;
    });
   }
   const at=steps.findIndex(step=>step.id===active),changed=current!==active;current=active;
   root.style.setProperty('--scene-count',String(Math.max(1,steps.length)));
   root.style.setProperty('--scene-rail-inset',`${50/Math.max(1,steps.length)}%`);
   root.style.setProperty('--scene-progress',String(steps.length>1?Math.max(0,at)/(steps.length-1):0));
   buttons.forEach((button,index)=>{button.setAttribute('aria-current',index===at?'step':'false');button.dataset.done=String(index<at);});
   if(changed&&at>=0){const button=buttons[at];const box=button.getBoundingClientRect(),rail=root.getBoundingClientRect();root.scrollLeft+=box.left-rail.left-root.clientWidth/2+box.width/2;}
  }};
 };
})(globalThis);
