import AmbientParticles from './AmbientParticles';
import {AccountMenu} from '../src/AccountMenu';
import{APP_ICON_URL}from'../../shared/branding';
import React, {lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {useAuth} from '../src/AuthContext';
import {FocusOrb} from '../src/FocusOrb';
import {newId} from '../src/task-model';
import {regionFromHash, resolvePlan} from './model';
import {desktopSpaces, spatialDestination} from '../../shared/navigation';
import {mountPageChrome} from '../../shared/page-chrome';
import {readVisualTheme, readBackdropMotion, visualThemes as themeNames, chooseVisualTheme as saveVisualTheme, chooseBackdropMotion} from '../../shared/visual-theme';
import ConnectedSpace from './ConnectedSpace';
import PageIcon from './PageIcon';
import {useWorkspaceData} from './useWorkspaceData';
import {useFocusSession} from './useFocusSession';
const Dashboard = lazy(() => import('./DashboardRegion'));
const Workspace = lazy(() => import('./WorkspaceRegion'));
const TaskEditor = lazy(() => import('./TaskEditor'));
const PlanImporter = lazy(() => import('./PlanImporter'));
const TaskFocusView = lazy(() => import('./TaskFocusView'));
const DashboardTools = lazy(() => import('./DashboardTools'));
const CanvasIdeas = lazy(() => import('./CanvasIdeas'));
const TodayPlanPanel = lazy(() => import('./TodayPlanPanel'));

function Region({region, viewport, children, onScroll, active, connected, desktop, preloadSpace}) {
  const element = useRef(null);
  const scrollTop = useRef(0);
  const contentHeight = useRef(600);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting && element.current) contentHeight.current = element.current.scrollHeight;
      setNearby(entries[0].isIntersecting);
    },
      {root: viewport.current, rootMargin: desktop ? '0px 100% 0px 100%' : '0px 20% 0px 20%'});
    observer.observe(element.current);
    return () => observer.disconnect();
  }, [viewport]);
  useLayoutEffect(() => {if (nearby && element.current) element.current.scrollTop = scrollTop.current;}, [nearby]);
  const regionContent=connected&&React.isValidElement(children)?React.cloneElement(children,{preload:desktop&&preloadSpace&&nearby}):children;
  return <section ref={element} className={'v2-region'+(connected?' v2-region-connected':'')} id={'v2-region-'+region.id} aria-labelledby={region.id+'-title'} inert={!active?'':undefined}
    onScroll={event => {scrollTop.current = event.currentTarget.scrollTop; onScroll();}}>
    <header className="v2-region-heading"><span>{region.number} /</span><h1 id={region.id+'-title'} tabIndex={-1}>{region.label}</h1><span className="v2-region-tag">CONNECTED SPACE</span></header>
    {connected||nearby ? <Suspense fallback={<p role="status">Opening this space…</p>}>{regionContent}</Suspense> : <div className="v2-region-placeholder" style={{minHeight:contentHeight.current}} aria-hidden="true"/>}
  </section>;
}

function ArcNavigation({regions, activeIndex, onNavigate}) {
  const spacing=Math.min(138,innerWidth/(regions.length+1));
  return <nav className="v2-arc-nav" aria-label="Explore spaces" style={{'--arc-step':spacing+'px'}}>
    <svg className="v2-arc-trail" viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><path d="M 8 74 Q 500 6 992 74"/></svg>
    {regions.map((region,index)=>{
      const count=regions.length,rawOffset=index-activeIndex,offset=((rawOffset+count/2)%count+count)%count-count/2,active=offset===0,vertical=Math.min(34,Math.abs(offset)*Math.abs(offset));
      return <button key={region.id} type="button" data-destination={region.id} className={'v2-arc-stop'+(active?' is-active':'')} style={{left:`calc(50% + ${offset*spacing}px)`,top:`${15+vertical}px`}}
        aria-label={(region.number?region.number+' ':'')+region.label} aria-current={active?'page':undefined} title={region.label} onClick={()=>onNavigate(region.id)}>
        <PageIcon page={region.id}/><span>{region.label}</span>
      </button>;
    })}
  </nav>;
}

function MobileNavigation({regions, activeIndex, onNavigate}) {
  const apps = useRef(null);
  const go = id => {apps.current?.close(); onNavigate(id);};
  return <>
    <nav className="v2-mobile-dock" aria-label="Explore spaces">
      <button type="button" aria-label="Previous space" onClick={()=>go(regions[(activeIndex+regions.length-1)%regions.length].id)}><span aria-hidden="true">‹</span></button>
      <button type="button" aria-label="01 Main Dashboard" aria-current={regions[activeIndex]?.id==='dashboard'?'page':undefined} onClick={()=>go('dashboard')}><PageIcon page="dashboard"/><span>Home</span></button>
      <button type="button" aria-label="02 My Workspace" aria-current={regions[activeIndex]?.id==='workspace'?'page':undefined} onClick={()=>go('workspace')}><PageIcon page="workspace"/><span>Work</span></button>
      <button type="button" aria-label="All spaces" aria-haspopup="dialog" onClick={()=>apps.current.showModal()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg><span>Apps</span></button>
      <button type="button" aria-label="Next space" onClick={()=>go(regions[(activeIndex+1)%regions.length].id)}><span aria-hidden="true">›</span></button>
    </nav>
    <dialog ref={apps} className="v2-apps-dialog" aria-labelledby="v2-apps-title" onClick={event=>{if(event.target===apps.current){const r=apps.current.getBoundingClientRect();if(event.clientY<r.top||event.clientY>r.bottom||event.clientX<r.left||event.clientX>r.right)apps.current.close();}}}>
      <header><h2 id="v2-apps-title">Apps</h2><button type="button" aria-label="Close apps" onClick={()=>apps.current.close()}>×</button></header>
      <div className="v2-apps-grid">{regions.map(region=><button type="button" key={region.id} data-destination={region.id} aria-current={regions[activeIndex]?.id===region.id?'page':undefined} onClick={()=>go(region.id)}><PageIcon page={region.id}/><span>{region.id==='dashboard'?'Home':region.id==='workspace'?'My work':region.label}</span></button>)}</div>
    </dialog>
  </>;
}

function SignedInWorkspace({user, logout}) {
  const [desktop,setDesktop]=useState(()=>matchMedia('(min-width: 901px)').matches);
  const regions=desktopSpaces;
  const paths=useRef({});
  const [requestedPaths,setRequestedPaths]=useState({});
  if(!paths.current.initialized){
    paths.current.initialized=true;
    const candidate=new URLSearchParams(location.hash.split('?')[1]||'').get('path');
    if(candidate&&spatialDestination(candidate,location.href)?.id===regionFromHash(location.hash))paths.current[regionFromHash(location.hash)]=candidate;
  }
  const data = useWorkspaceData(user.uid), plan = resolvePlan(data.tasks, data.plan), timer = useFocusSession(user.uid);
  const viewport = useRef(null), orbAnchor = useRef(null), lastFraction = useRef(0), canvasWidth=useRef(0), idle = useRef(null);
  const resizing = useRef(false), resizeFrame = useRef(0), intendedRegion = useRef(regionFromHash(location.hash));
  const controls = useRef(null);
  const [active, setActive] = useState(regionFromHash(location.hash)), [selected, setSelected] = useState(null), [focusedTaskId, setFocusedTaskId] = useState(null);
  const [travelPage, setTravelPage] = useState(null);
  const [ideaPanel,setIdeaPanel]=useState(null),[todayOpen,setTodayOpen]=useState(false);
  const [importPlan, setImportPlan] = useState(null);
  const inspect = id => setFocusedTaskId(id);
  const [authError, setAuthError] = useState('');
  const [orbBox, setOrbBox] = useState({left: innerWidth-66, top: 12, width: 48, height: 48, compact: true});
  const [visualTheme, setVisualTheme] = useState(readVisualTheme);
  const [animationIntensity,setAnimationIntensity]=useState(readBackdropMotion);
  useEffect(()=>{const sync=()=>{setVisualTheme(readVisualTheme());setAnimationIntensity(readBackdropMotion());};window.addEventListener('storage',sync);window.addEventListener('invincible-theme-change',sync);return()=>{window.removeEventListener('storage',sync);window.removeEventListener('invincible-theme-change',sync);};},[]);
  useEffect(()=>{
    const media=matchMedia('(min-width: 901px)'),change=()=>setDesktop(media.matches);
    media.addEventListener('change',change);return()=>media.removeEventListener('change',change);
  },[]);
  useEffect(() => {
    const returnFromPage = () => setTravelPage(null);
    window.addEventListener('pageshow', returnFromPage);
    return () => window.removeEventListener('pageshow', returnFromPage);
  }, []);
  useEffect(() => {
    if (!travelPage) return;
    const timer = setTimeout(() => {window.location.assign(travelPage.href);}, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520);
    return () => clearTimeout(timer);
  }, [travelPage]);
  const moveOrb = useCallback(() => {
    const rect = orbAnchor.current?.getBoundingClientRect();
    const canvas = viewport.current;
    const viewportRect = canvas?.getBoundingClientRect();
    const visibleHeight = rect && viewportRect
      ? Math.max(0, Math.min(rect.bottom, viewportRect.bottom) - Math.max(rect.top, viewportRect.top)) : 0;
    const prominent = rect && canvas && rect.right > viewportRect.left && rect.left < viewportRect.right && visibleHeight >= Math.min(rect.height * .35, 180)
      && Math.abs(canvas.scrollLeft/canvas.clientWidth-regions.findIndex(region=>region.id==='dashboard')) < .35;
    const box = prominent ? {left: rect.left, top: rect.top, width: rect.width, height: rect.height, compact: false}
      : {left: innerWidth-66, top: 12, width: 48, height: 48, compact: true};
    if (!desktop && rect && canvas) {
      const backdrop = document.querySelector('body > .dashboard-backdrop');
      if (backdrop) {
        backdrop.style.setProperty('--mobile-ring-y', (rect.top + rect.height / 2) + 'px');
        backdrop.style.setProperty('--mobile-ring-x', (rect.left + rect.width / 2) + 'px');
      }
    }
    setOrbBox(previous => Object.keys(box).every(key => box[key] === previous[key]) ? previous : box);
  }, [desktop]);
  const mountOrbAnchor = useCallback(node => {orbAnchor.current = node; if (node) requestAnimationFrame(moveOrb);}, [moveOrb]);
  useEffect(()=>{
    if(!desktop)return;
    const canvas=viewport.current;
    const wheel=event=>{
      if(!event.shiftKey||!event.deltaY||event.ctrlKey||event.defaultPrevented)return;
      for(let node=event.target;node&&node!==canvas;node=node.parentElement){
        if(node.scrollWidth>node.clientWidth+2&&/auto|scroll/.test(getComputedStyle(node).overflowX))return;
      }
      event.preventDefault();canvas.scrollLeft+=event.deltaY;
    };
    canvas.addEventListener('wheel',wheel,{passive:false});
    return()=>canvas.removeEventListener('wheel',wheel);
  },[desktop]);
  useEffect(()=>{
    if(desktop)document.querySelector('.v2-topbar nav a[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  },[active,desktop]);
  const regionHash=id=>'#'+id+(paths.current[id]?'?'+new URLSearchParams({path:paths.current[id]}):'');
  const savePosition = () => {
    const canvas = viewport.current;
    if (!canvas) return;
    const fraction = canvas.scrollLeft/canvas.clientWidth;
    const region = regions[Math.max(0,Math.min(regions.length-1, Math.round(fraction)))];
    history.replaceState({...history.state, v2Position: fraction,v2Desktop:desktop}, '', regionHash(region.id));
  };
  const navigate = (id, {restore = false, fraction} = {}) => {
    const canvas = viewport.current, index = regions.findIndex(region => region.id === id);
    if (!canvas || index < 0) return;
    intendedRegion.current=id;
    setActive(id);
    if (!restore) {savePosition(); history.pushState({v2Position: index,v2Desktop:desktop}, '', regionHash(id));}
    if(restore||matchMedia('(prefers-reduced-motion: reduce)').matches)lastFraction.current=fraction??index;
    canvas.scrollTo({left: (fraction ?? index)*canvas.clientWidth,
      behavior: restore || id === 'finance' || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    if(!restore)document.querySelector('.v2-topbar nav a[href="#'+id+'"]')?.focus({preventScroll: true});
  };
  useLayoutEffect(() => {
    const canvas = viewport.current;
    canvasWidth.current=canvas.clientWidth;
    const restore = () => {clearTimeout(idle.current); const requested=regionFromHash(location.hash);navigate(regions.some(region=>region.id===requested)?requested:'dashboard', {restore: true, fraction: history.state?.v2Desktop===desktop&&typeof history.state?.v2Position === 'number' ? history.state.v2Position : undefined});};
    restore();
    const resize = new ResizeObserver(() => {
      if (canvas.clientWidth !== canvasWidth.current) {
        const fraction=lastFraction.current;
        resizing.current=true;
        canvasWidth.current = canvas.clientWidth;
        canvas.scrollTo({left:fraction*canvas.clientWidth,behavior:'instant'});
        cancelAnimationFrame(resizeFrame.current);
        // Reapply after browser scroll-snap has reflowed at the new breakpoint.
        resizeFrame.current=requestAnimationFrame(()=>{
          canvas.scrollTo({left:fraction*canvas.clientWidth,behavior:'instant'});
          lastFraction.current=fraction;
          resizing.current=false;
          const region=regions[Math.max(0,Math.min(regions.length-1,Math.round(fraction)))];
          intendedRegion.current=region.id;setActive(region.id);moveOrb();
        });
      }
      moveOrb();
    });
    resize.observe(canvas);
    window.addEventListener('popstate', restore);
    // Hash edits and native anchor activation also remain valid direct links.
    const hash = () => {if(!history.state?.v2Position)restore();};
    window.addEventListener('hashchange', hash);
    return () => {resize.disconnect(); cancelAnimationFrame(resizeFrame.current);resizing.current=false;clearTimeout(idle.current); window.removeEventListener('popstate', restore); window.removeEventListener('hashchange', hash);};
  }, [desktop]);
  useEffect(() => {
    // Observe lazy content mounting and vertical reflow without another Orb renderer.
    const observer = new ResizeObserver(moveOrb);
    const anchor = orbAnchor.current;
    if (anchor) observer.observe(anchor);
    const frame = requestAnimationFrame(moveOrb);
    return () => {observer.disconnect(); cancelAnimationFrame(frame);};
  }, [active, data.tasksReady, data.planReady]);
  const scroll = () => {
    const canvas = viewport.current;
    if (!canvas || resizing.current || canvas.clientWidth!==canvasWidth.current) return;
    lastFraction.current = canvas.scrollLeft/canvas.clientWidth;
    const id=regions[Math.max(0,Math.min(regions.length-1, Math.round(lastFraction.current)))].id;
    intendedRegion.current=id;setActive(id);
    moveOrb(); clearTimeout(idle.current); idle.current = setTimeout(savePosition, 180);
  };
  const ready = data.tasksReady && data.planReady;
  const error = data.taskError || data.planError;
  const activeIndex=regions.findIndex(region=>region.id===active);
  const nextConnected=regions.slice(activeIndex+1).find(region=>!['dashboard','workspace'].includes(region.id))
    || regions.slice(0,activeIndex).reverse().find(region=>!['dashboard','workspace'].includes(region.id));
  const openSpace=(id,href)=>{
    if(href&&spatialDestination(href,location.href)?.id===id&&id!=='dashboard'&&id!=='workspace'){
      const url=new URL(href,location.href),path=url.pathname+url.search+url.hash;
      if(url.search||url.hash){paths.current[id]=path;setRequestedPaths(previous=>({...previous,[id]:path}));}
    }
    navigate(id);
  };
  const rememberLocation=(id,path)=>{
    paths.current[id]=path;
    if(intendedRegion.current===id)history.replaceState({...history.state},'',regionHash(id));
  };
  const travel=page=>{
    const destination=spatialDestination(page.href,location.href);
    if(destination)openSpace(destination.id,page.href);else setTravelPage(page);
  };
  const chooseVisualTheme=next=>{saveVisualTheme(next);setVisualTheme(next);};
  const setMotionIntensity=value=>{chooseBackdropMotion(value);setAnimationIntensity(value);};
  const closeControls=()=>{const panel=controls.current;if(!panel)return;panel.open=false;panel.querySelectorAll('details[open]').forEach(detail=>{detail.open=false;});};
  useEffect(()=>{
    const closeOutside=event=>{const panel=controls.current;if(panel?.open&&!panel.contains(event.target))closeControls();};
    const closeWithEscape=event=>{const panel=controls.current;if(event.key==='Escape'&&panel?.open){closeControls();panel.querySelector('summary')?.focus();}};
    document.addEventListener('pointerdown',closeOutside);
    document.addEventListener('keydown',closeWithEscape);
    return()=>{document.removeEventListener('pointerdown',closeOutside);document.removeEventListener('keydown',closeWithEscape);};
  },[]);
  useEffect(()=>{
    const update=()=>document.documentElement.classList.toggle('v2-page-hidden',document.hidden);
    update();document.addEventListener('visibilitychange',update);
    return()=>{document.removeEventListener('visibilitychange',update);document.documentElement.classList.remove('v2-page-hidden');};
  },[]);
  const orbTheme=desktop?'gold':{one:'gold',two:'emerald',three:'cyan'}[visualTheme];
  return <div className={'v2-shell v2-connected v2-theme-'+visualTheme+(desktop?' v2-desktop-connected':' v2-mobile-theme-'+visualTheme)+(authError || error || !ready || data.tasksCached || data.planCached ? ' has-status' : '')} data-motion={animationIntensity}>
    {desktop&&visualTheme==='two'&&<div className="v2-theme-two-scene" style={{'--theme-two-forest-background':"url('/invincible/assets/theme-two-forest.webp')"}} aria-hidden="true"/>}
    {active==='dashboard'&&visualTheme==='one' && <div className={'v2-ambient-field'+(orbBox.compact?'':' has-globe')} aria-hidden="true"
      style={{'--globe-x':(orbBox.left+orbBox.width/2)+'px','--globe-y':(orbBox.top+orbBox.height/2)+'px','--globe-radius':(orbBox.width*.55)+'px'}}>
      <AmbientParticles theme={orbTheme} intensity="full"/>
    </div>}
    {desktop&&visualTheme==='two'&&<div className="v2-theme-two-brand" role="img" aria-label="Invincible. Plan, create, track, grow.">
      <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M39 6C23 7 10 13 9 25c-.5 6 3 10 8 11 11 2 20-12 22-30ZM8 42c5-12 13-20 25-29"/></svg>
      <strong>INVINCIBLE</strong><span>PLAN <i>•</i> CREATE <i>•</i> TRACK <i>•</i> GROW</span>
    </div>}
    {desktop&&visualTheme==='three'&&<div className="v2-theme-three-brand" aria-label="Invincible"><svg viewBox="0 0 24 32" aria-hidden="true"><path d="M14 1 4 18h7l-1 13 10-18h-7z"/></svg><strong>INVINCIBLE</strong><span>PLAN <i>•</i> CREATE <i>•</i> TRACK <i>•</i> GROW</span></div>}
    <header className="v2-topbar"><a className="v2-brand" href="#dashboard" onClick={event => {event.preventDefault();navigate('dashboard');}}><img className="v2-brand-mark" src={APP_ICON_URL} alt="" width="36" height="36"/><span>INVINCIBLE<small>PERSONAL WORKSPACE</small></span></a>
      <nav aria-label="Explore spaces">{regions.map(region => <a key={region.id} href={'#'+region.id} title={region.label} aria-label={(region.number?region.number+' ':'')+region.label} aria-current={active === region.id ? 'location' : undefined} onClick={event => {if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;event.preventDefault();navigate(region.id);}}>{desktop&&<PageIcon page={region.id}/>}<span className="v2-space-number">{region.number}</span><span className="v2-space-name">{region.label}</span></a>)}</nav>
    </header>
    <div className="v2-hud">
      <details ref={controls} className="v2-controls">
        <summary aria-label="Workspace controls" title="Workspace controls"><span aria-hidden="true">⚙</span></summary>
        <div className="v2-controls-panel">
          <div className="v2-theme-picker" role="group" aria-label="Dashboard theme">{Object.entries(themeNames).map(([id,label])=><button key={id} type="button" className="v2-theme-option" data-theme={id} aria-label={label} title={label} aria-pressed={visualTheme===id} onClick={()=>{chooseVisualTheme(id);closeControls();}}><span className="v2-theme-preview" aria-hidden="true"/></button>)}</div>{visualTheme==='three'&&<label className="v2-motion-setting">Motion<select aria-label="Animation intensity" value={animationIntensity} onChange={event=>{setMotionIntensity(event.target.value);closeControls();}}><option value="off">Off</option><option value="subtle">Subtle</option><option value="full">Full</option></select></label>}
          <div className="v2-account"><Suspense fallback={null}><DashboardTools onComplete={closeControls}/></Suspense><button type="button" className="v2-saved-ideas" aria-label="Saved ideas" title="Saved ideas" onClick={()=>{closeControls();setIdeaPanel({});}}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/></svg></button></div>
        </div>
      </details>
      <AccountMenu user={user} logout={logout}/></div>
    {(authError || error || !ready || data.tasksCached || data.planCached) && <div className="v2-connection" role="status"><span className={error ? 'v2-dot error' : 'v2-dot'}/>{authError || error || (!ready ? 'Loading workspace…' : 'Offline · Showing saved records')}{error && <button onClick={data.retry}>Retry sync</button>}</div>}
    <main ref={viewport} className="v2-canvas" aria-label="Continuous spatial workspace" tabIndex={0} onScroll={scroll}
      onKeyDown={event => {if (event.target !== event.currentTarget) return;let index = regions.findIndex(region => region.id === active);if (event.key === 'ArrowRight') index++;else if (event.key === 'ArrowLeft') index--;else if (event.key === 'Home') index=0;else if (event.key === 'End') index=regions.length-1;else return;event.preventDefault();navigate(regions[Math.max(0,Math.min(regions.length-1,index))].id);}}>
      {regions.map(region => <Region key={region.id} region={region} viewport={viewport} onScroll={moveOrb} active={active===region.id} connected={!['dashboard','workspace'].includes(region.id)} desktop={desktop} preloadSpace={region.id===nextConnected?.id}>
        {!['dashboard','workspace'].includes(region.id)?<ConnectedSpace region={region} active={active===region.id} initialPath={paths.current[region.id]} requestedPath={requestedPaths[region.id]} onNavigate={openSpace} onLocation={rememberLocation} onSwipe={direction=>navigate(regions[(activeIndex+direction+regions.length)%regions.length].id)} onWheel={delta=>{if(viewport.current)viewport.current.scrollLeft+=delta;}}/>:
          !ready ? <div className="v2-panel v2-loading" role="status">Restoring tasks and your daily plan…</div> :
          region.id === 'dashboard' ? <Dashboard uid={user.uid} data={data} plan={plan} timer={timer} desktop={desktop} onInspect={inspect} orbAnchor={mountOrbAnchor} onOpenWorkspace={() => navigate('workspace')} onTravel={travel} onPlan={()=>setTodayOpen(true)} onPanelScroll={moveOrb}/> :
          <Workspace desktop={desktop} data={data} plan={plan} timer={timer} onInspect={inspect} uid={user.uid} onCreate={() => setSelected({id: newId('t'), create: true})} onPaste={() => setImportPlan({targetId: ''})}/>}
      </Region>)}
    </main>
    <div className={'v2-orb v2-orb-'+(!desktop?'golden':visualTheme)+(orbBox.compact ? ' is-compact' : travelPage && active === 'dashboard' ? ' is-approaching' : '')} style={{left: orbBox.left, top: orbBox.top, width: orbBox.width, height: orbBox.height}}
      onWheel={event => {const distance = event.deltaX + (event.shiftKey ? event.deltaY : 0); if (distance && viewport.current) {event.preventDefault(); viewport.current.scrollLeft += distance;}}}>
      {(!desktop||visualTheme==='one')&&<FocusOrb theme={orbTheme} spin={false} richParticles dashboardMotion interactionSurface={viewport}/>}
    </div>
    {desktop?<ArcNavigation regions={regions} activeIndex={activeIndex} onNavigate={navigate}/>:<MobileNavigation regions={regions} activeIndex={activeIndex} onNavigate={navigate}/>}
    {travelPage && <div className="v2-travel" role="status" aria-live="polite"><span>ENTERING</span><strong>{travelPage.label}</strong><i aria-hidden="true"/></div>}
    <Suspense fallback={<p className="v2-editor-loading" role="status">Opening editor…</p>}>
      {ideaPanel && <CanvasIdeas uid={user.uid} capture={ideaPanel.capture} onClose={()=>setIdeaPanel(null)} onRestore={idea=>{if(idea.source==='journal'){window.location.assign('/invincible/journal/?date='+encodeURIComponent(idea.journalDate)+'&view='+encodeURIComponent(JSON.stringify(idea.view)));return;}setIdeaPanel(null);navigate('dashboard');}}/>}
      {todayOpen && <TodayPlanPanel uid={user.uid} plan={plan} tasks={data.tasks} onClose={()=>setTodayOpen(false)} onInspect={inspect}/>}
      {selected && <TaskEditor key={selected.id} uid={user.uid} taskId={selected.id} isNew={selected.create} task={data.tasks.find(task => task.id === selected.id)} onClose={() => setSelected(null)} onPaste={id => {setSelected(null); setImportPlan({targetId: id});}}/>}
      {importPlan && <PlanImporter uid={user.uid} tasks={data.tasks} targetId={importPlan.targetId} onClose={() => setImportPlan(null)}/>}
      {focusedTaskId && <TaskFocusView key={focusedTaskId} uid={user.uid} task={data.tasks.find(task => task.id === focusedTaskId)} onClose={() => setFocusedTaskId(null)} onPaste={id => {setFocusedTaskId(null); setImportPlan({targetId: id});}}/>}
    </Suspense>
  </div>;
}
export function SpatialApp() {
  const {user, ready, error, login, logout} = useAuth();
  useEffect(() => {document.body.classList.add('spatial-page');const dispose=mountPageChrome('/invincible/');return () => {dispose?.();document.body.classList.remove('spatial-page');};}, []);
  if (!ready) return <div className="v2-auth"><p role="status">Restoring your Invincible session…</p></div>;
  if (!user) return <main className="v2-auth"><div><img src={APP_ICON_URL} alt="" width="64" height="64"/><h1>Invincible</h1>{error && <p role="alert">{error}</p>}<button className="v2-primary" onClick={login}>Continue with Google</button></div></main>;
  // Keyed lifetime prevents any frame of the previous account's records or timer.
  return <SignedInWorkspace key={user.uid} user={user} logout={logout}/>;
}
