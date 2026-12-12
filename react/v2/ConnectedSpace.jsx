import React, {useEffect, useRef, useState} from 'react';
import {APP_BASE, spatialDestination} from '../../shared/navigation';

// Existing editors retain their runtime, auth adapter, recovery and export paths.
// Once visited, the frame stays mounted until account changes or the shell closes.
export default function ConnectedSpace({region, active, preload=false, onNavigate, onLocation, onWheel, onSwipe, initialPath, requestedPath}) {
  const frame=useRef(null),cleanup=useRef(null),callbacks=useRef({onNavigate,onLocation,onWheel,onSwipe});
  callbacks.current={onNavigate,onLocation,onWheel,onSwipe};
  const [visited,setVisited]=useState(active||preload),[loading,setLoading]=useState(true),[failed,setFailed]=useState(false);
  const [src,setSrc]=useState(()=>initialPath||region.href);
  useEffect(()=>{if(active&&!visited){setSrc(requestedPath||initialPath||region.href);setVisited(true);}},[active,visited,initialPath,requestedPath,region.href]);
  useEffect(()=>{if(preload&&!visited){setSrc(requestedPath||initialPath||region.href);setVisited(true);}},[preload,visited,initialPath,requestedPath,region.href]);
  useEffect(()=>{if(visited&&requestedPath){setSrc(requestedPath);setLoading(true);}},[requestedPath]);
  useEffect(()=>()=>cleanup.current?.(),[]);
  const loaded=()=>{
    cleanup.current?.();
    try {
      const win=frame.current.contentWindow,doc=win.document;
      doc.documentElement.classList.add('connected-space-document');
      if(!doc.querySelector('[data-connected-style]')){
        const style=doc.createElement('link');style.rel='stylesheet';style.href=APP_BASE+'shared/spatial-desktop.css?v=3';style.dataset.connectedStyle='';doc.head.append(style);
      }
      const click=event=>{
        if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        const link=event.target.closest('a[href]');
        if(!link||link.hasAttribute('download')||link.target&&link.target!=='_self')return;
        const destination=spatialDestination(link.href,location.href);
        if(!destination||destination.id===region.id)return;
        event.preventDefault();callbacks.current.onNavigate(destination.id,link.href);
      };
      const wheel=event=>{
        if(event.ctrlKey||doc.querySelector('dialog[open],[aria-modal="true"]'))return;
        const delta=event.shiftKey?event.deltaY:Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:0;
        if(!delta)return;
        // Timeline, map, canvas and any horizontal editor own their gestures.
        for(let node=event.target;node&&node!==doc.body;node=node.parentElement){
          if(node.matches?.('canvas,input,textarea,select,[role="slider"],.history-map,.maplibregl-map,.vs-timeline'))return;
          if(node.scrollWidth>node.clientWidth+2&&/auto|scroll/.test(win.getComputedStyle(node).overflowX))return;
        }
        event.preventDefault();callbacks.current.onWheel(delta);
      };
      const report=()=>{
        const url=new URL(win.location.href);
        if(spatialDestination(url.href,location.href)?.id===region.id)callbacks.current.onLocation(region.id,url.pathname+url.search+url.hash);
      };
      let touch=null;
      const start=event=>{
        const point=event.touches[0];touch=null;
        if(event.touches.length!==1||!point||doc.querySelector('dialog[open],[aria-modal="true"]'))return;
        // Edge swipes change spaces; maps, timelines and ordinary page scrolling retain their gestures.
        if(point.clientX>24&&point.clientX<win.innerWidth-24)return;
        if(event.target.closest('a,button,summary,input,textarea,select,canvas,[contenteditable],[draggable="true"],.maplibregl-map'))return;
        touch={x:point.clientX,y:point.clientY};
      };
      const end=event=>{const point=event.changedTouches[0],origin=touch;touch=null;if(!origin||!point)return;const dx=point.clientX-origin.x,dy=point.clientY-origin.y;if(Math.abs(dx)>72&&Math.abs(dx)>Math.abs(dy)*1.8)callbacks.current.onSwipe?.(dx<0?1:-1);};
      const cancel=()=>{touch=null;};
      doc.addEventListener('click',click);doc.addEventListener('wheel',wheel,{passive:false});win.addEventListener('hashchange',report);
      doc.addEventListener('touchstart',start,{passive:true});doc.addEventListener('touchend',end,{passive:true});doc.addEventListener('touchcancel',cancel,{passive:true});
      cleanup.current=()=>{doc.removeEventListener('click',click);doc.removeEventListener('wheel',wheel);doc.removeEventListener('touchstart',start);doc.removeEventListener('touchend',end);doc.removeEventListener('touchcancel',cancel);win.removeEventListener('hashchange',report);};
      report();setLoading(false);setFailed(false);
    } catch {setFailed(true);setLoading(false);}
  };
  return <div className="v2-connected-space">
    {loading&&active&&<p className="v2-space-loading" role="status">Opening {region.label}…{region.id==='finance'&&<> <a href={region.href} target="_blank" rel="noopener">Open Finance in a new tab ↗</a></>}</p>}
    {failed&&<p role="alert">This space could not open. <a href={region.href} target="_blank" rel="noopener">Open {region.label} in a new tab ↗</a></p>}
    {visited&&<iframe ref={frame} src={src} tabIndex={active?0:-1} style={{pointerEvents:active?undefined:'none',background:'transparent'}} title={region.label+' workspace'} onLoad={loaded} allow="clipboard-write; microphone; fullscreen"/>}
  </div>;
}
