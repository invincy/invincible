import React, {useRef} from 'react';
import {taskProgress, taskSteps} from '../src/task-model';
import {formatTimer} from './model';
import ConstellationNav from './ConstellationNav';
import DashboardReminders, {FocusPriority} from './DashboardReminders';

const stages = [
  ['Backlog', 'Backlog'],
  ['In Progress', 'In progress'],
  ['Today', 'Today'],
  ['Done', 'Completed'],
];

export default function DashboardRegion({uid, data, plan, timer, desktop, onInspect, orbAnchor, onOpenWorkspace, onTravel, onPlan, onPanelScroll}) {
  const scene = useRef(null);
  const focus = plan.active?.task;
  const next = plan.active?.step || taskSteps(focus).find(step => !step.done && step.status !== 'Done');
  const progress = taskProgress(focus);

  return <div className="v2-dashboard-body">
    <nav className="v2-guide-panel-links" aria-label="Dashboard panels">
      {['Globe','Focus & reminders','Session'].map((label,index)=><button key={label} type="button"
        onClick={()=>scene.current.scrollTo({left:index*scene.current.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>{label}</button>)}
    </nav>
    <section ref={scene} className="v2-guide-scene" aria-label="Your focus and connected work" onScroll={onPanelScroll}>
      <div className="v2-guide-globe-panel">
      <div className="v2-guide-atmosphere" aria-hidden="true"/>
      <div className="v2-forest-portal" aria-hidden="true"><span/><span/><span/><i/></div>
      <div className="v2-guide-orb-anchor" ref={orbAnchor}><div className="v2-orb-grab" aria-hidden="true"/><svg className="v2-theme-two-emblem" viewBox="0 0 48 48" aria-hidden="true"><path d="M39 6C23 7 10 13 9 25c-.5 6 3 10 8 11 11 2 20-12 22-30ZM8 42c5-12 13-20 25-29"/></svg><svg className="v2-theme-three-emblem" viewBox="0 0 24 32" aria-hidden="true"><path d="M14 1 4 18h7l-1 13 10-18h-7z"/></svg><button className="v2-orb-plan" type="button" aria-label="Open today's plan" onClick={onPlan}><span>Today’s plan</span><span className="v2-orb-plan-preview">{plan.active?.step?.title||plan.active?.step?.text||focus?.title||'Choose your next task'}</span></button></div>
      <ConstellationNav task={desktop?focus:null} onInspect={onInspect} onTravel={onTravel}/>
      </div>

      {desktop&&<div className="v2-guide-left">
      <div className="v2-guide-mission">
        <span className="v2-guide-kicker">IN FOCUS</span>
        {focus ? <h2 title={focus.title}>{focus.title}</h2> : <p className="v2-guide-empty">No task selected</p>}
        {plan.active ? <FocusPriority uid={uid} priority={plan.active}/> : next && <p className="v2-guide-nextline" title={next.title || next.text}><span>Next</span>{next.title || next.text}</p>}
        {focus && <button className="v2-guide-primary" onClick={() => onInspect(focus.id)}>Resume <span aria-hidden="true">↗</span></button>}
        {focus && <div className="v2-guide-progress" aria-label="Project progress">
          <span>{progress.total ? `${progress.done} / ${progress.total} steps` : 'No steps'}</span>
          <progress max={progress.total || 1} value={progress.done} aria-label="Completed project steps"/>
        </div>}
      </div>

      <DashboardReminders uid={uid} priority={plan.active} showPriority={false} onOpen={()=>onTravel({href:"/invincible/reminders/",label:"Reminders"})}/>
      </div>}

      <div className="v2-guide-session-panel">
      <div className={'v2-guide-timer'+(timer.running?' is-running':'')+(timer.seconds===0?' is-complete':'')} aria-label="Focus session">
        <svg className="v2-theme-three-timer-ring" viewBox="0 0 100 100" aria-hidden="true"><circle className="timer-track" cx="50" cy="50" r="45"/><circle className="timer-progress" cx="50" cy="50" r="45" pathLength="283" strokeDasharray="283" strokeDashoffset={283*timer.seconds/1500}/></svg>
        <span className="v2-guide-kicker">FOCUS SESSION</span>
        <output aria-label="Time remaining">{formatTimer(timer.seconds)}</output>
        <div className="v2-guide-timer-controls">
          <button type="button" aria-label={timer.running ? 'Pause focus' : 'Start focus'} title={timer.running ? 'Pause focus' : 'Start focus'} onClick={timer.running ? timer.pause : timer.start}>
            {desktop&&<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{timer.running?<><path d="M8 5h3v14H8z"/><path d="M15 5h3v14h-3z"/></>:<path d="m8 5 11 7-11 7V5Z"/>}</svg>}
            <span className="v2-guide-timer-label">{timer.running ? 'Pause' : 'Start'}</span>
          </button>
          <button type="button" aria-label="Reset timer" title="Reset timer" onClick={timer.reset}>
            {desktop&&<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.64-6.36L3 8"/><path d="M3 3v5h5"/></svg>}
            <span className="v2-guide-timer-label">Reset</span>
          </button>
        </div>
      </div>

      {desktop&&<div className="v2-guide-work">
        <span className="v2-guide-kicker">WORKSPACE</span>
        <div className="v2-guide-statuses" aria-label="Task counts by status">{stages.map(([status, label]) =>
          <span key={status} data-status={status}><b>{data.tasks.filter(task => (task.status || 'Backlog') === status).length}</b> {label}</span>
        )}</div>
        <button className="v2-guide-work-link" onClick={onOpenWorkspace}>Open workspace <span aria-hidden="true">→</span></button>
      </div>}
      </div>
    </section>
  </div>;
}
