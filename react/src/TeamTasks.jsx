import React,{useState,useEffect} from 'react';
import {collection,onSnapshot,query,where} from 'firebase/firestore';
import {db} from './firebase';
import {assignee} from '../../lic/crm/lead.mjs';
import './team-tasks.css';

const agent='/invincible/lic/crm/agent.html';
function Workspace({space,uid}){
 const [tasks,setTasks]=useState([]);
 const [error,fail]=useState(false);
 useEffect(()=>onSnapshot(query(collection(db,'licCrmWorkspaces',space.id,'followups'),
   where('status','in',['Pending','Snoozed'])),snapshot=>{
    fail(false);
    setTasks(snapshot.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>String(a.due).localeCompare(String(b.due))));
   },()=>{setTasks([]);fail(true)}),[space.id,uid]);
 const url=agent+'?space='+encodeURIComponent(space.id);
 const canEdit=['editor','owner'].includes(space.members[uid]);
 return <section className="team-list">
  <header><strong>{space.name}</strong>
   {canEdit&&<a href={url+'&tasks&add'}>+ Task</a>}
   <a href={url+'&leads'}>Leads ↗</a>
  </header>
  {error?<p role="alert">Unable to load team tasks.</p>:tasks.map(task=>{
    const who=assignee(space,task.assignedUid,uid);
    const creator=task.createdByUid?assignee(space,task.createdByUid,uid):null;
    return <a className="team-cell" key={task.id} style={{'--person':who.color}}
      href={url+(task.lead?'&leads':'&tasks')+'&task='+encodeURIComponent(task.id)}>
      <span>{task.lead?.name&&<b>{task.lead.name} · </b>}{task.nextAction||task.category}</span>
      <small>Assigned to {who.name} · {task.due}</small>
      {creator&&<small style={{color:creator.color}}>Created by {creator.name}</small>}
    </a>
  })}
 </section>
}
export default function TeamTasks({uid}){
 const [spaces,setSpaces]=useState([]);
 const [error,fail]=useState(false);
 useEffect(()=>onSnapshot(query(collection(db,'licCrmWorkspaces'),where('memberUids','array-contains',uid)),
   snapshot=>{fail(false);setSpaces(snapshot.docs.map(d=>({...d.data(),id:d.id})).filter(w=>w.shared&&w.members?.[uid]&&!w.deleting))},
   ()=>{setSpaces([]);fail(true)}),[uid]);
 return <div className="team-tasks">
  {spaces.map(space=><Workspace key={space.id} space={space} uid={uid}/>)}
  {!spaces.length&&<a href={agent}>{error?'Sharing unavailable · Open LIC Agent':'Open or join an LIC workspace ↗'}</a>}
 </div>
}
