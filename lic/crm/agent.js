import {assignee,stages,closed,colours} from './lead.mjs?v=2';
const destination=new URLSearchParams(location.search);
import {observeAuth,storageError} from '../../shared/firebase-client.js';
import {executeCrm,watchWorkspace} from './client.js?v=6';
import {premiumSchedule,indiaToday,messageFor,policyKey,parseReports} from './domain.mjs';
import {dueAlerts} from './due-alerts.mjs';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>v==null?'Unknown':new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(v);
const displayDate=value=>new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
const uuid=()=>crypto.randomUUID(),empty='<div class="empty">No records in this view.</div>';
let user=null,generation=0,space='',data=null,tab='Overview',query='',filters={},saving=false,onSubmit=null,operationId='',pendingImport=null,bulkQueue=[],stopWorkspace=()=>{},watchedSpace='',submittedSignature=null,sharingAvailable=false;
const tabs=['Overview','Leads','Policies','Customers','Premiums','Follow-ups','Families','Agencies','Studio','Imports','Settings'];
const rows=c=>data?.[c]?.rows||[],role=()=>data?.workspace?.members?.[user?.uid],edit=()=>['owner','editor'].includes(role()),owner=()=>role()==='owner';
function notice(s,error=false){$('status').textContent=s;$('status').className=error?'error':'';}
async function api(action,payload={}){const token=generation,account=user?.uid,workspaceId=space;if(!account)throw Error('Open Dashboard to restore your Invincible session.');const result=await executeCrm({action,workspaceId,...payload},()=>token===generation&&account===user?.uid&&workspaceId===space);if(token!==generation||account!==user?.uid||workspaceId!==space)throw Error('Account or workspace changed; result discarded.');return result;}
async function refresh(){if(!space)return;const id=++refreshId;const fresh=await api('load');if(id!==refreshId)return;data=fresh;cacheSummary();if(watchedSpace!==space){stopWorkspace();watchedSpace=space;const token=generation,watching=space;stopWorkspace=watchWorkspace(space,w=>{if(token!==generation||watching!==space||watchedSpace!==watching)return;if(!w&&data?.workspace?.deleting){stopWorkspace();watchedSpace='';return;}if(!w?.members?.[user.uid]){stopWorkspace();generation++;saving=false;close();clearPreview();data=null;render();notice('Workspace access was removed.',true);}else if(data){
 if(w.writeRevision!=null&&w.writeRevision<=data.workspace.writeRevision)return;
 const changed=w.writeRevision>data.workspace.writeRevision;
 data.workspace={...w,id:watching};const current=spaces.find(s=>s.id===watching);if(current&&current.name!==w.name){current.name=w.name;$('workspace').selectedOptions[0].textContent=spaceName(current)+' · '+(w.shared?'Shared':'Private');}render();
 if(changed&&!saving)refresh().catch(e=>{if(token===generation)notice(storageError(e),true);});
 }},error=>{if(token!==generation||watching!==space||watchedSpace!==watching)return;stopWorkspace();generation++;saving=false;close();clearPreview();data=null;render();notice(storageError(error),true);});}render();notice(`Synced · ${role()}${Object.values(data).some(v=>v?.truncated)?' · Lists show the first 1,000 records. Owner export contains all records.':''}`);}
function spaceName(w){return spaces.filter(s=>s.name===w.name&&s.shared===w.shared).length>1?w.name+' · '+w.id.slice(-6):w.name;}
async function listSpaces(){const result=await api('list');spaces=result.workspaces;sharingAvailable=result.sharedAvailable===true;$('workspace').innerHTML='<option value="">Choose workspace</option>'+result.workspaces.map(w=>`<option value="${esc(w.id)}">${esc(spaceName(w))} · ${w.shared?"Shared":"Private"}</option>`).join('');if(!spaces.some(w=>w.id===space)){clearPreview();stopWorkspace();watchedSpace='';data=null;space=spaces[0]?.id||'';tab='Overview';render();}$('workspace').value=space;$('invitations').innerHTML=result.invitations.map(i=>`<div class="card">Invitation: ${esc(i.name)} · ${esc(i.role)} <button data-accept="${esc(i.id)}">Accept invitation</button></div>`).join('');if(space)await refresh();else{data=null;render();notice('Create your personal workspace or a shared workspace to begin.');}}
function button(label,action,id='',disabled=false){return `<button data-action="${esc(action)}" data-id="${esc(id)}" ${disabled?'disabled':''}>${esc(label)}</button>`;}
// History holds only navigation metadata. Form values stay in this tab's DOM.
let activeSpace='',routeKey='',returnY=0,parents=[],popping=false;
function route(depth=0,section=tab){return {crm:routeKey,section,depth};}
function beginRoutes(){
 routeKey=uuid();returnY=0;
 history.replaceState(route(0,'Overview'),'');
 if(tab!=='Overview')history.pushState(route(),'');
}
function goBack(){
 if(saving||popping)return;
 if(history.state?.crm===routeKey&&(history.state.depth||tab!=='Overview'))history.back();
 else if($('dialog').open)close();
 else switchTab('Overview');
}
function setSubmit(label,active){
 const b=$('submit'),compact=/^Save(?: |$)/.test(label);
 b.title=label;b.setAttribute('aria-label',label);b.hidden=!active;
 b.querySelector('span').textContent=compact?'':label;
 b.querySelector('svg').style.display=compact?'':'none';
 b.classList.toggle('compact',compact);
}
function modal(title,html,handler,label='Save'){
 const dlg=$('dialog');
 if(!routeKey)beginRoutes();
 if(dlg.open&&!onSubmit&&!saving){
  parents.push({title:$('dialogTitle').textContent,nodes:[...$('fields').childNodes],y:dlg.scrollTop});
  history.pushState(route(parents.length+1),'');
 }else if(!dlg.open)history.pushState(route(1),'');
 savedMessage='';operationId=uuid();submittedSignature=null;onSubmit=handler;
 $('submit').disabled=false;$('close').disabled=false;
 $('dialogTitle').textContent=title;$('fields').innerHTML=html;$('error').textContent='';
 if($('customNeed'))$('customNeed').hidden=$('form').elements.need.value!=='Other';setSubmit(label,!!handler);
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;$('close').focus({preventScroll:true});
}
function dismiss(){
 $('dialog').close();$('fields').replaceChildren();parents=[];onSubmit=null;pendingImport=null;
}
function close(){
 if(saving||!$('dialog').open)return;
 const depth=history.state?.crm===routeKey?history.state.depth:0;
 dismiss();
 if(depth){popping=true;history.go(-depth);}
}
window.addEventListener('popstate',({state})=>{
 if(popping){popping=false;if(state?.crm===routeKey&&state.section!==tab)beginRoutes();return;}
 if(!state||!tabs.includes(state.section))return;
 if(state.crm!==routeKey){if(data&&tab!=='Overview')showSection('Overview');return;}
 if(saving){history.pushState(route(parents.length+1),'');return;}
 if(state.depth){
  if($('dialog').open&&parents.length>=state.depth){
   const parent=parents[state.depth-1];parents.length=state.depth-1;
   $('fields').replaceChildren(...parent.nodes);$('dialogTitle').textContent=parent.title;
   $('error').textContent='';onSubmit=null;setSubmit('Save',false);
   $('dialog').scrollTop=parent.y;$('close').focus({preventScroll:true});
  }else if(!$('dialog').open)history.replaceState(route(),'');
  return;
 }
 if($('dialog').open)dismiss();
 if(state.section!==tab)showSection(state.section);
});

function field(name,label,value='',type='text',options=null){if(options&&value!=null&&value!==''&&!options.some(o=>String(Array.isArray(o)?o[0]:o)===String(value)))options=[[value,value],...options];return `<label>${esc(label)}${options?`<select name="${esc(name)}">${options.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(value)===String(v)?'selected':''}>${esc(l)}</option>`;}).join('')}</select>`:type==='textarea'?`<textarea name="${esc(name)}" rows="4">${esc(value)}</textarea>`:`<input name="${esc(name)}" type="${esc(type)}" value="${esc(value)}" maxlength="${type==='number'?20:4000}">`}</label>`;}
const customerOptions=()=>[['','Unlinked'],...rows('customers').filter(c=>!c.mergedInto).map(c=>[c.id,c.name])];
const policyOptions=()=>[['','None'],...rows('policies').map(p=>[p.id,p.fields.policyNo])];
const memberOptions=()=>[['','Unassigned'],...Object.entries(data.workspace.members).map(([uid,r])=>[uid,`${uid===user.uid?'Me':data.workspace.memberProfiles?.[uid]?.name||uid} · ${r}`])];
const customer=p=>rows('customers').find(c=>c.id===p?.customerId);
function schedule(){const today=indiaToday(),from=new Date(Date.parse(today+'T12:00:00Z')-366*86400000).toISOString().slice(0,10),to=new Date(Date.parse(today+'T12:00:00Z')+366*86400000).toISOString().slice(0,10);return rows('policies').flatMap(p=>premiumSchedule(p,from,to,p.payments).map(e=>({...e,policy:p}))).sort(byDue);}
function primary(p){return rows('agencies').some(a=>a.code===p.originalAgencyCode);}
function policyMatches(p){const f=p.fields,c=customer(p),family=rows('households').find(h=>h.id===c?.householdId);return [f.policyNo,f.name,f.plan,f.mobile,f.agencyCode,c?.name,c?.phone,...(c?.aliases||[]),family?.name].join(' ').toLowerCase().includes(query.toLowerCase())&&(!filters.agency||p.originalAgencyCode===filters.agency)&&(!filters.classification||(primary(p)?'Primary':'Secondary')===filters.classification)&&(!filters.status||f.status===filters.status)&&(!filters.mode||f.mode===filters.mode)&&(!filters.neft||f.neft===filters.neft)&&(!filters.dab||f.dab===filters.dab)&&(!filters.mobile||(!!(c?.phone||f.mobile)?'Yes':'No')===filters.mobile)&&(!filters.assigned||p.assignedUid===filters.assigned)&&(!filters.fup||f.fup===filters.fup);}
function metric(n,label){return `<div class="metric"><strong>${n}</strong><span>${label}</span></div>`;}
function searchBar(){
 if(tab==='Customers')return '<div class="toolbar customerSearch"><input type="search" id="query" aria-label="Search customers" placeholder="Name or mobile" value="'+esc(query)+'">'+(edit()?button('+ Customer','customer')+'<details class="toolsMenu"><summary aria-label="More customer actions" title="More actions">•••</summary><div>'+button('Add policy','newPolicy')+button('Split merged customer','split')+'</div></details>':'')+'</div>';
 return `<div class="toolbar"><label class="sr" for="query">Search</label><input id="query" placeholder="Name, alias, mobile, policy, agency, plan or family" value="${esc(query)}">${edit()?button('Add customer','customer')+button('Add policy','newPolicy')+button('Split merged customer','split'):''}</div>`;}
const glyphs={
 Overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 Leads:'M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 7v6m-3-3h6',
 Customers:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a4 4 0 0 1 0 7m1 3q5 1 5 7',
 Policies:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
 Premiums:'M6 4h12M6 8h12M7 4q10 0 7 6-1 3-7 3l8 8',
 'Follow-ups':'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
 Families:'M3 11l9-8 9 8M5 10v11h14V10m-10 11v-7h6v7',
 Agencies:'M2 9l10-6 10 6H2m4 3v6m6-6v6m6-6v6M3 21h18',
 Studio:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M16 8h.1',
 Imports:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
 Settings:'M3 7h6m4 0h8M3 17h10m4 0h4M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 Share:'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 Delete:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7'
};
function icon(key){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[key]+'"/></svg>';
}
let spaces=[],savedMessage='',refreshId=0;
const preference=()=> 'lic.agent.last.'+user.uid;
function remember(){
 if(!user||!space||!data||data.workspace.id!==space)return;
 try{localStorage.setItem(preference(),JSON.stringify({space,tab}))}catch{}
}
function restore(){
 try{return JSON.parse(localStorage.getItem(preference()))||{}}catch{return {}}
}
async function showPending(host){
 try{
  const invites=await api('pendingInvitations');
  if(!host.isConnected)return;
  host.innerHTML='<h2>Pending invitations</h2>'+(invites.map(i=>'<article class="toolbar"><span>'+esc(i.email)+' · '+esc(i.role)+'</span><button data-action="cancelInvite" data-id="'+esc(i.email)+'" data-expiry="'+esc(i.expiresAt)+'">Cancel invitation</button></article>').join('')||'<p class="muted">No pending invitations.</p>');
 }catch(error){if(host.isConnected)host.textContent='Could not load pending invitations. '+storageError(error);}
}
function panel(){
 const w=data?.workspace;
 $('workspaceTools').hidden=!w;
 $('workspaceTools').innerHTML=w?'<span class="access">'+(w.shared?'Shared':'Private')+' · '+esc(role())+'</span>'+
 (owner()?'<button data-action="share" class="share">'+icon('Share')+'Share</button>':'')+
 '<button data-tab="Settings" aria-label="Manage members and settings">'+icon('Settings')+'Members</button>'+
 (owner()?'<button class="danger" data-action="delete" aria-label="Delete workspace">'+icon('Delete')+'Delete</button>':''):'';
 $('tabs').hidden=!w||tab==='Overview';
 document.querySelector('main').classList.toggle('in-section',!$('tabs').hidden);
 if(w&&activeSpace!==user.uid+'|'+space){activeSpace=user.uid+'|'+space;beginRoutes();}
 $('tabs').innerHTML='<button id="backSection" aria-label="Back to overview" title="Back to overview"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><select id="sectionChoice" aria-label="CRM section">'+tabs.map(t=>'<option '+(t===tab?'selected':'')+'>'+t+'</option>').join('')+'</select><span class="space-name">'+esc(w?.name)+'</span>'+(['Imports','Policies'].includes(tab)?button('Paste report','pasteReport','',!edit()):'');
 $('paste').disabled=!edit();$('newWorkspace').disabled=!user;
 if(w)remember();
}
function summaryCards(counts){
 const names={Leads:'Open leads',Premiums:'Upcoming dues'};
 const cards=Object.entries(counts).map(([key,count])=>'<button class="module" data-tab="'+key+'"><span>'+icon(key)+'</span><strong>'+count+'</strong><b>'+(names[key]||key)+'</b></button>').join('');

 return cards;
}
const previewKey=()=>preference()+'.summary';
function clearPreview(){try{localStorage.removeItem(previewKey());}catch{}}
function cacheSummary(){
 if(!data||!space||data.workspace.deleting)return;
 const tasks=rows('followups'),pending=tasks.filter(f=>f.status!=='Completed').sort(byDue);
 const counts={Leads:pending.filter(f=>f.lead).length,Customers:rows('customers').filter(c=>!c.mergedInto).length,Policies:rows('policies').length,'Follow-ups':pending.length,Families:rows('households').length};
 const schedule=pending.slice(0,3).map(f=>({kind:actionKind(f.nextAction),due:f.due,time:f.dueTime||''}));
 try{localStorage.setItem(previewKey(),JSON.stringify({space,counts,schedule,at:Date.now()}));}catch{}
}
function preview(){
 try{
  const s=JSON.parse(localStorage.getItem(previewKey()));
  if(!s||s.space!==space||Date.now()-s.at>86400000)return;
  const counts=Object.fromEntries(['Leads','Customers','Policies','Follow-ups','Premiums','Families'].map(k=>[k,Number.isInteger(s.counts[k])?s.counts[k]:'–']));
  const items=s.schedule.map(r=>'<div class="previewRow">'+esc(r.kind)+' · '+esc(r.due)+' '+esc(r.time)+'</div>').join('');
  $('content').innerHTML='<div inert><h2>'+esc(tab==='Overview'?'Last workspace':tab)+'</h2><div class="modules">'+summaryCards(counts)+'</div>'+items+'</div>';
  notice('Saved summary · Syncing…');
 }catch{}
}
function overview(customers,policies,upcoming,events){
 const tasks=rows('followups'),pending=tasks.filter(f=>f.status!=='Completed').sort(byDue);
 const counts={Leads:tasks.filter(f=>f.lead&&f.status!=='Completed').length,Customers:customers.length,Policies:policies.length,'Follow-ups':pending.length,Premiums:upcoming.length,Families:rows('households').length};
 const cards=summaryCards(counts); const links=['Agencies','Studio','Imports','Settings'].map(key=>'<button data-tab="'+key+'">'+icon(key)+key+'</button>').join('');
 const due=pending.filter(f=>f.due<=indiaToday());
 return '<div class="modules">'+cards+'</div><div class="quick">'+(edit()?button('+ Lead','lead')+button('+ Customer','customer')+button('+ Policy','newPolicy')+button('+ Task','quickTask'):'')+'</div>'+
 '<div class="moreLinks">'+links+'</div>'+
 (pending.length?'<div class="sectionTitle"><h2>'+(due.length?'Due today or overdue':'Next follow-ups')+'</h2><button data-tab="Follow-ups">View all →</button></div><div class="grid">'+(due.length?due:pending).slice(0,3).map(followRow).join('')+'</div>':'')+
 (policies.length||customers.length?'<details class="summary"><summary>Portfolio details</summary><div class="metrics">'+[[policies.filter(p=>['IF','IN-FORCE','INFORCE','ACTIVE'].includes(p.fields.status)).length,'Active policies'],[policies.filter(primary).length,'Primary policies'],[policies.filter(p=>!primary(p)).length,'Secondary / unclassified'],[events.filter(e=>e.due<=indiaToday()&&e.status!=='Confirmed paid').length,'Payment verification'],[customers.filter(c=>!c.phone).length,'Missing mobile'],[policies.filter(p=>p.fields.neft==='No').length,'NEFT confirmed missing']].map(([n,l])=>metric(n,l)).join('')+'</div></details>':'');
}
function switchTab(next){
 if(!tabs.includes(next)||!data)return;
 if(next===tab)return;
 if(next==='Overview')return goBack();
 if(tab==='Overview'){returnY=window.scrollY;history.pushState(route(0,next),'');}
 else history.replaceState(route(0,next),'');
 showSection(next);
}
function showSection(next){
 tab=next;query='';filters={};render();window.scrollTo(0,next==='Overview'?returnY:0);
}
function shareWorkspace(){
 if(!owner())return;
 if(data.workspace.shared)return action('invite');
 const shared=spaces.filter(w=>w.shared&&w.role==='owner'&&!w.deleting);
 modal('Share with a teammate','<p class="wide">This workspace is private. Choose a shared workspace below. Your private records will stay here.</p>'+
 shared.map(w=>'<button type="button" data-action="shareExisting" data-id="'+esc(w.id)+'">'+icon('Share')+esc(spaceName(w))+'</button>').join('')+
 '<button type="button" data-action="shareNew" class="primary wide">Create shared workspace</button>',null);
}
function createSpace(sharedOnly=false){
 const hasPrivate=spaces.some(w=>!w.shared);
 const canShare=sharingAvailable;
 const options=(canShare?'<option value="shared">Shared · invite by Google email</option>':'')+
 (!hasPrivate&&!sharedOnly?'<option value="personal">Private · only me</option>':'');
 if(!options)return notice('Shared workspace access is unavailable. Check your sign-in and Firebase rules.',true);
 const id=uuid();
 modal('Create workspace',field('name','Workspace name','')+'<label>Visibility<select name="kind">'+options+'</select></label><small class="wide">Only you have access until someone accepts your invitation.</small>',async v=>{
  if(!v.name.trim())throw Error('Enter a workspace name.');
  if(spaces.some(w=>w.name.toLowerCase()===v.name.trim().toLowerCase()))throw Error('Choose a different name so you can tell these workspaces apart.');
  const result=await api('create',{name:v.name,shared:v.kind==='shared',operationId:id});
  stopWorkspace();watchedSpace='';space=result.id;data=null;tab='Overview';query='';filters={};
  await listSpaces();savedMessage=v.kind==='shared'?'Workspace saved. Select Share to invite someone.':'Private workspace saved.';
 },'Save workspace');
}

function render(){
 if(data)data.alerts={rows:dueAlerts(rows('policies'),indiaToday(),data.workspace.reminderDays),truncated:false};
 panel();
 if(data?.workspace?.deleting){$('content').innerHTML='<p class="warning">Workspace deletion was interrupted. Resume to remove its remaining records.</p>'+button('Resume deletion','delete');return;}
 if(!data){$('content').innerHTML=user&&!space?'<div class="empty">'+button('Create a workspace','start')+'</div>':'';return;}
 const policies=rows('policies'),customers=rows('customers').filter(c=>!c.mergedInto),events=schedule();let html='';
 if(tab==='Overview'){
  const visibleDues=new Set(data.alerts.rows.map(a=>a.id)),upcoming=events.filter(e=>e.due>=indiaToday()&&visibleDues.has(e.id)&&e.status!=='Confirmed paid');
  html=overview(customers,policies,upcoming,events);
  if(upcoming.length)html+='<h2>Due soon</h2>'+premiumTable(upcoming.slice(0,12));if(rows('alerts').some(a=>!a.resolved))html+='<h2>Servicing alerts</h2><div class="grid">'+rows('alerts').filter(a=>!a.resolved).slice(0,30).map(a=>`<div class="card"><strong>${esc(a.policyId.replace('LIC-',''))}</strong><p>${esc(a.kind)} · ${esc(displayDate(a.due))}</p>${button('Open policy','policy',a.policyId)}</div>`).join('')+'</div>';
 }
 if(tab==='Policies'){
  html=searchBar()+'<details class="summary"><summary>Filter policies</summary><div class="toolbar">'+[['agency','Agency',rows('agencies').map(a=>[a.code,a.code])],['classification','Portfolio',['Primary','Secondary']],['status','Status',[...new Set(policies.map(p=>p.fields.status).filter(Boolean))]],['mode','Mode',['MLY','QLY','HLY','YLY']],['neft','NEFT',['Yes','No','Unknown']],['dab','DAB',['Yes','No','Unknown']],['mobile','Mobile',['Yes','No']],['assigned','Assigned',memberOptions().slice(1)]].map(([key,label,opts])=>`<label>${label}<select data-filter="${key}"><option value="">All</option>${opts.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option ${filters[key]===v?'selected':''} value="${esc(v)}">${esc(l)}</option>`;}).join('')}</select></label>`).join('')+`<label>FUP<input type="month" data-filter="fup" value="${esc(filters.fup)}"></label></div></details>`;
  html+='<div class="table-wrap"><table><thead><tr><th>Policy / customer</th><th>Premium</th><th>FUP / final due</th><th>Agency</th><th>Status</th><th>Data quality</th><th>Action</th></tr></thead><tbody>'+policies.filter(policyMatches).map(p=>{const f=p.fields,c=customer(p),complete=[!!(c?.phone||f.mobile),f.neft==='Yes',!!f.nominee,!!(f.doc&&f.mode&&f.lastDue&&f.fup)].filter(Boolean).length;return `<tr><td>${button(f.policyNo,'policy',p.id)}<small>${esc(c?.name||f.name)}</small></td><td>${money(f.premium)}<small>${esc(f.mode)}</small></td><td>${esc(f.fup||'Unknown')}<small>Last Due ${esc(f.lastDue||'Unknown')}</small></td><td>${esc(p.originalAgencyCode||'Unknown')}<small>${primary(p)?'Primary':'Secondary / unclassified'}</small></td><td>${esc(f.status)}<small>NEFT ${esc(f.neft||'Unknown')} · DAB ${esc(f.dab||'Unknown')}</small></td><td>${complete}/4 complete<small>Last LIC report ${esc(p.lastReportDate||'Unknown')}</small></td><td>${button('Edit policy','editPolicy',p.id,!edit())}</td></tr>`;}).join('')+'</tbody></table></div>';
 }
 if(tab==='Customers')html=searchBar()+`<div class="toolbar" id="bulkTools" hidden>${button('Prepare WhatsApp reminders','bulkMessages','',!edit())}<span class="muted">Each send stays manual.</span></div>`+'<div class="grid">'+customers.filter(c=>[c.name,c.phone,...c.aliases||[]].join(' ').toLowerCase().includes(query.toLowerCase())).map(c=>`<article class="card" style="border-inline-start:3px solid ${person(c.createdByUid).color}">${edit()?'<label class="selectRecord"><input type="checkbox" aria-label="Select '+esc(c.name)+' for reminders" data-bulk="'+esc(c.id)+'"></label>':''}<h2>${esc(c.name)}</h2><span class="muted">${esc(c.phone||'No mobile')} · ${policies.filter(p=>p.customerId===c.id).length} policies</span><div>${authors(c)}</div>${response(c)}<div class="actions">${button('Log contact','customerContact',c.id,!edit())}${button('Activity','timeline',c.id)}${button('Details','customerDetail',c.id)}${button('WhatsApp','message',c.id,!edit())}</div></article>`).join('')+'</div>';
 if(tab==='Premiums')html='<p class="muted">Scheduled installments and payment verification · past year / next year. FUP advancement never marks installments paid.</p>'+premiumTable(events.filter(e=>policyMatches(e.policy)));
 if(tab==='Leads'){
  const leads=rows('followups').filter(f=>f.lead).sort((a,b)=>Number(closed(a.lead.stage))-Number(closed(b.lead.stage))||byDue(a,b));
  const due=leads.filter(f=>!closed(f.lead.stage)&&f.due<=indiaToday()).length;
  html='<div class="toolbar">'+button('+ Lead','lead','',!edit())+button('+ Task','quickTask','',!edit())+
    '<span>'+due+' due · '+leads.filter(f=>f.lead.stage==='Converted').length+' converted</span></div><div class="grid">'+
    (leads.map(f=>taskCell(f)).join('')||empty)+'</div>';
 }
 if(tab==='Follow-ups')html=`<div class="toolbar">${button('New follow-up','followup','',!edit())}<select id="taskView"><option value="all">All pending</option><option value="today">Today</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option></select></div><div id="taskRows" class="grid">${followupCards('all')}</div>`;
 if(tab==='Families')html=`<div class="toolbar">${button('Add family','household','',!edit())}</div><div class="grid">`+rows('households').map(h=>{const members=customers.filter(c=>c.householdId===h.id),ids=new Set(members.map(c=>c.id)),ps=policies.filter(p=>ids.has(p.customerId));return `<article class="card"><h2>${esc(h.name)}</h2><p>${members.map(c=>`${esc(c.name)} (${esc(c.relationship||'Unspecified')})`).join('<br>')||'No members. Assign a family in customer editing.'}</p><p>${ps.length} policies · ${events.filter(e=>ids.has(e.policy.customerId)&&e.due>=indiaToday()).length} projected installments</p>${button('Edit','household',h.id,!edit())}</article>`;}).join('')+'</div>';
 if(tab==='Agencies')html=`<div class="toolbar">${button('Add agency portfolio','agency','',!owner())}</div><div class="grid">`+rows('agencies').map(a=>`<article class="card"><h2>${esc(a.name||a.code)}</h2><span class="pill">${esc(a.code)}</span><p>${esc(a.phone)} · ${esc(a.branch)} · ${esc(a.division)}</p><p>${policies.filter(p=>p.originalAgencyCode===a.code).length} policies · ${a.active?'Active':'Inactive'}</p>${button('Edit portfolio / brand','agency',a.id,!owner())}</article>`).join('')+'</div>';
 if(tab==='Studio')html=studioHtml();
 if(tab==='Imports')html='<p class="muted">Original reports and field history stay private in this workspace. Rollback preserves later field edits and customer links.</p><div class="grid">'+rows('imports').sort((a,b)=>b.at.localeCompare(a.at)).map(i=>`<article class="card"><h2>${esc(i.at?.slice(0,16))}</h2><p>${i.count} reports · ${esc(i.parserVersion)}</p>${button('Reverse import fields','rollback',i.id,!owner())}</article>`).join('')+'</div>';
 if(tab==='Settings')html=`<h2>${esc(data.workspace.name)}</h2><p class="muted">${esc(role())} · ${data.workspace.shared?'Shared workspace':'Private personal workspace'}</p><div class="actions">${(owner()?button('Rename workspace','rename')+button('Share workspace','share'):'')}${button('Due view settings','settings','',!owner())}${button('Export JSON','export','',!owner())}</div><h2>Members</h2>`+Object.entries(data.workspace.members).map(([uid,r])=>`<div class="toolbar"><span>${esc(uid===user.uid?'Me':data.workspace.memberProfiles?.[uid]?.name||uid)} · ${esc(r)}</span>${data.workspace.shared?colourControl(uid):''}${r!=='owner'?button('Remove access','removeMember',uid,!owner()):''}</div>`).join('')+'<p class="muted">Invitations are available inside Invincible after normal sign-in with the verified invited email. They expire after seven days. No invitation email is sent.</p>';
 $('content').innerHTML=html||empty;
 if(tab==='Settings'&&owner()&&data.workspace.shared){const host=document.createElement('section');$('content').append(host);showPending(host);}
 if(tab==='Studio')drawPoster();
}
function premiumTable(events){return events.length?'<div class="table-wrap"><table><thead><tr><th>Policy / customer</th><th>Projected due</th><th>Amount</th><th>Payment evidence</th><th>Action</th></tr></thead><tbody>'+events.map(e=>`<tr><td>${button(e.policy.fields.policyNo,'policy',e.policy.id)}<small>${esc(customer(e.policy)?.name||e.policy.fields.name)}</small></td><td>${esc(e.due)}</td><td>${money(e.amount)}</td><td>${esc(e.status)}<small>${esc(e.evidence?.evidence||'No payment evidence recorded')}</small></td><td><button data-action="verify" data-id="${esc(e.policy.id)}" data-due="${esc(e.due)}" ${!edit()?'disabled':''}>Verify payment</button></td></tr>`).join('')+'</tbody></table></div>':empty;}
function followupCards(view){const today=indiaToday();return rows('followups').filter(f=>view==='completed'?f.status==='Completed':f.status!=='Completed'&&(view==='all'||view==='today'&&f.due<=today||view==='upcoming'&&f.due>today)).sort(byDue).map(followRow).join('')||empty;}
function editCustomer(id=''){
 const c=rows('customers').find(x=>x.id===id)||{},recordId=id||uuid();
 modal(c.id?'Edit customer':'Add customer',field('name','Full name',c.name)+field('phone','Mobile',c.phone,'tel')+field('whatsapp','WhatsApp',c.whatsapp,'tel')+field('email','Email',c.email,'email')+field('birthday','Date of birth',c.birthday,'date')+field('aliases','Alternative names (comma separated)',(c.aliases||[]).join(', '))+field('address','Address',c.address,'textarea')+field('language','Preferred language',c.language,'text',['gu','hi','en'])+field('consent','Communication consent',c.consent||'Unknown','text',['Unknown','Yes','No'])+field('assignedUid','Responsible member',c.assignedUid,'text',memberOptions())+field('householdId','Family',c.householdId,'text',[['','None'],...rows('households').map(h=>[h.id,h.name])])+field('relationship','Relationship in family',c.relationship)+field('tags','Tags (comma separated)',(c.tags||[]).join(', '))+field('notes','Notes',c.notes,'textarea'),async values=>{
  await api('saveCustomer',{id:recordId,revision:c.revision||0,operationId,record:{...values,aliases:values.aliases.split(',').map(s=>s.trim()).filter(Boolean),tags:values.tags.split(',').map(s=>s.trim()).filter(Boolean)}});
 });
}
function customerDetail(id){const c=rows('customers').find(c=>c.id===id);if(!c)return;
 const linked=rows('policies').filter(p=>p.customerId===id),duplicates=rows('customers').filter(o=>o.id!==id&&!o.mergedInto&&((o.phone&&o.phone===c.phone)||(o.birthday&&o.birthday===c.birthday)||o.name.toLowerCase().split(' ').some(w=>w.length>3&&c.name.toLowerCase().includes(w))));
 modal(c.name,`<div class="wide"><p>${esc(c.phone||'No mobile')} · ${esc(c.email||'')} · consent ${esc(c.consent||'Unknown')}</p><p>${esc(c.notes)}</p><div class="actions">${button('Edit','customer',id,!edit())}${button('Full activity timeline','timeline',id)}${button('WhatsApp','message',id,!edit())}${button('Merge with another customer','merge',id,!edit())}</div><h3>Linked policies</h3>${linked.map(p=>button(p.fields.policyNo,'policy',p.id)).join('')||'None'}<p class="muted">To split an incorrectly grouped customer: create a new customer, then use Link / move on each policy. Histories remain on each policy.</p><h3>Possible matches · confirm identity yourself</h3>${duplicates.map(o=>`<p>${esc(o.name)} · ${esc(o.phone||'No mobile')} · ${esc(o.birthday||'DOB unknown')}</p>`).join('')||'No suggestions'}<h3>Activity</h3>${[...rows('communications').filter(x=>x.customerId===id).map(x=>`${x.at} · ${x.state} · ${x.text}`),...rows('followups').filter(x=>x.customerId===id).map(x=>`${x.updatedAt} · ${x.category} · ${x.status} · ${x.notes}`)].sort().reverse().map(s=>`<p>${esc(s)}</p>`).join('')||'No communications or follow-ups.'}</div>`,null);
}
function policyDetail(id){const p=rows('policies').find(p=>p.id===id);if(!p)return;
 const f=p.fields,keys=['policyNo','name','plan','status','doc','term','ppt','maturityPeriod','premium','mode','sumAssured','fup','lastDue','lastAccountDate','agencyCode','dab','nominee','nomineeRelationship','assignment','neft','panAvailable','mobile','loan'];
 modal(`Policy ${f.policyNo}`,`<div class="wide"><div class="actions">${button('Edit policy','editPolicy',id,!edit())}${button('Link / move / unlink customer','link',id,!edit())}${button('Field history / original reports','history',id)}${p.customerId?button('WhatsApp','message',p.customerId,!edit()):''}</div><p class="muted">Last LIC report ${esc(p.lastReportDate||'Unknown')} · original agency ${esc(p.originalAgencyCode||'Unknown')}</p><dl class="kv">${keys.map(k=>`<div><dt>${esc(k)}</dt><dd>${esc(f[k]??'Unknown')}</dd></div>`).join('')}</dl><details><summary>Loans and claim transactions</summary><pre>${esc(JSON.stringify(f.claims||[],null,2))}</pre></details><details><summary>Field provenance</summary><pre>${esc(JSON.stringify(p.provenance,null,2))}</pre></details></div>`,null);
}
function policyEditor(id=''){const p=rows('policies').find(p=>p.id===id)||{},f=p.fields||{};
 modal(id?'Edit policy':'Add policy',field('policyNo','Policy number',f.policyNo)+field('name','Policyholder name',f.name)+field('plan','Plan number',f.plan)+field('agencyCode','Reported agency code',f.agencyCode)+field('premium','Installment premium',f.premium,'number')+field('sumAssured','Sum assured',f.sumAssured,'number')+field('mode','Premium mode',f.mode,'text',['','MLY','QLY','HLY','YLY'])+field('status','Reported policy status',f.status)+field('doc','Date of commencement',f.doc,'date')+field('ppt','Premium-paying term (years)',f.ppt,'number')+field('term','Policy term (years)',f.term,'number')+field('fup','FUP month',f.fup,'month')+field('lastDue','Final premium due month',f.lastDue,'month')+field('lastAccountDate','Last accounting date',f.lastAccountDate,'date')+field('neft','NEFT',f.neft||'Unknown','text',['Unknown','Yes','No'])+field('dab','DAB',f.dab||'Unknown','text',['Unknown','Yes','No','Not applicable'])+field('maturityPeriod','Maturity month',f.maturityPeriod,'month')+field('dob','Policyholder date of birth',f.dob,'date')+field('gender','Gender',f.gender,'text',['','M','F','Other'])+field('mobile','Policy mobile',f.mobile,'tel')+field('email','Policy email',f.email,'email')+field('pin','PIN code',f.pin)+field('address','Policy address',f.address,'textarea')+field('nominee','Nominee',f.nominee)+field('nomineeRelationship','Nominee relationship',f.nomineeRelationship)+field('assignedUid','Servicing member',p.assignedUid||user.uid,'text',memberOptions()),async values=>{
  const assignedUid=values.assignedUid;delete values.assignedUid;for(const k of ['premium','sumAssured','term','ppt'])if(values[k]!=='')values[k]=Number(values[k]);
  const changes={};for(const [key,value]of Object.entries(values)){if(value===''&&f[key]==null)continue;const next=value===''?null:value;if(JSON.stringify(next)!==JSON.stringify(f[key]??null))changes[key]=next;}if(!id||Object.keys(changes).length||assignedUid!==p.assignedUid)await api('updatePolicy',{id:id||policyKey(values.policyNo),revision:p.revision||0,operationId,fields:changes,assignedUid});
 });
 if(id)$('form').elements.policyNo.readOnly=true;
}
function editAgency(id=''){const a=rows('agencies').find(a=>a.id===id)||{};
 modal('Agency portfolio',field('code','Agency code (leading zeros retained)',a.code)+field('name','Agent name',a.name)+field('phone','Contact number',a.phone)+field('branch','Branch',a.branch)+field('division','Division',a.division)+field('active','Active',a.active===false?'No':'Yes','text',['Yes','No'])+field('displayName','Brand display name',a.brand?.displayName)+field('color','Brand color',a.brand?.color||'#d6b66c','color')+field('signature','Signature',a.brand?.signature)+field('notes','Notes',a.notes,'textarea'),async v=>api('saveAgency',{id:id||v.code,revision:a.revision||0,operationId,record:{...v,active:v.active==='Yes',brand:{displayName:v.displayName,color:v.color,signature:v.signature}}}));
}
function followupEditor(id=''){const f=rows('followups').find(f=>f.id===id)||{},recordId=id||uuid();
 modal('Follow-up',field('category','Category',f.category,'text',['Premium due','Payment verification','NEFT registration','Missing mobile','Document collection','Policy servicing','Revival','Customer meeting','Birthday','Policy anniversary','General follow-up'])+field('customerId','Customer',f.customerId,'text',customerOptions())+field('policyId','Policy',f.policyId,'text',policyOptions())+field('due','Due date / reschedule',f.due||indiaToday(),'date')+timeField(f)+field('priority','Priority',f.priority||'Normal','text',['Normal','High','Low'])+field('status','Status',f.status||'Pending','text',['Pending','Snoozed','Completed'])+field('assignedUid','Responsible member',f.assignedUid||user.uid,'text',memberOptions())+field('notes','Notes / last interaction',f.notes,'textarea')+actionFields(f),async v=>api('saveFollowup',{id:recordId,revision:f.revision||0,operationId,record:v}));
}
function importModal(){modal('Paste LIC status reports',`<label class="wide">Original report text<textarea name="source" id="source" rows="16" spellcheck="false" placeholder="Paste one or hundreds of complete LIC reports"></textarea></label><label class="wide">Or load a plain-text file<input id="textFile" type="file" accept="text/plain,.txt"></label><p class="wide muted">Preview first. Names never trigger automatic customer merging. Save in resumable batches of 50 reports.</p>`,async v=>{
 const parsed=parseReports(v.source);const preview=await api('preview',{text:v.source});
 pendingImport={parsed,preview:preview.reports,batchId:uuid()};showPreview();return false;
 },'Preview import');}
function showPreview(){const pending=pendingImport;if(!pending)return;
 modal('Review import',`<div class="wide preview"><p>${pending.preview.length} reports · ${pending.preview.filter(p=>!p.existing).length} new · ${pending.preview.filter(p=>p.existing).length} existing · ${pending.preview.filter(p=>!p.valid).length} failed</p>${pending.preview.map((p,i)=>`<details ${!p.valid||p.conflicts.length?'open':''}><summary>${esc(p.fields.policyNo||'Failed record')} · ${esc(p.fields.name)} · ${p.changes.length} changes · ${p.conflicts.length} conflicts</summary><dl class="kv">${['premium','mode','status','fup','lastDue','lastAccountDate','agencyCode','dab','neft'].map(k=>`<div><dt>${k}</dt><dd>${esc(p.fields[k]??'Unknown')}</dd></div>`).join('')}</dl>${p.warnings.map(w=>`<p class="warning">${esc(w)}</p>`).join('')}${!p.existing?field('customer-'+i,'Link to customer (confirm identity yourself)','','text',[['','Create separate customer'],...rows('customers').filter(c=>!c.mergedInto).map(c=>[c.id,c.name])]):''}${p.possibleCustomers?.length?'<p class="warning">Possible matches: '+p.possibleCustomers.map(c=>esc(c.name)).join(', ')+' · no automatic merge</p>':''}${p.conflicts.map(c=>`<label><span><input style="width:auto" type="checkbox" name="approve-${i}-${esc(c.field)}"> Approve ${esc(c.field)}: ${esc(JSON.stringify(c.old))} → ${esc(JSON.stringify(c.value))} · ${esc(c.reason)}</span></label>`).join('')}<details><summary>Extracted fields</summary><pre>${esc(JSON.stringify(p.fields,null,2))}</pre></details></details>`).join('')}</div>`,async v=>{
 const approvals={},revisions={},links={};pending.preview.forEach((p,i)=>{if(!p.valid)return;const key=policyKey(p.fields.policyNo);approvals[key]=p.conflicts.filter(c=>v[`approve-${i}-${c.field}`]).map(c=>c.field);revisions[key]=p.revision;if(v['customer-'+i])links[key]=v['customer-'+i];});
 const results=[];for(let offset=0;offset<pending.parsed.length;offset+=50){const source=pending.parsed.slice(offset,offset+50).map(p=>p.raw).join('');const result=await api('import',{text:source,operationId:pending.batchId,approvals,revisions,links});results.push(...result.results);notice(`Processed ${Math.min(offset+50,pending.parsed.length)} of ${pending.parsed.length} reports…`);}
 const issues=results.filter(r=>r.error||r.conflicts?.length);if(issues.length){await refresh();throw Error(`${issues.length} records require review and were not imported. Successful records are saved.\n${JSON.stringify(issues)}`);}
 });pendingImport=pending;
}
function messageEditor(id){const c=rows('customers').find(c=>c.id===id);if(!c)return;const p=rows('policies').find(p=>p.customerId===id),defaultText=messageFor(c,p,c.language||'gu');
 modal('Prepare WhatsApp message',field('policyId','Policy',p?.id||'','text',policyOptions().filter(([key])=>!key||rows('policies').some(p=>p.id===key&&p.customerId===id)))+field('language','Language',c.language||'gu','text',[['gu','Gujarati'],['hi','Hindi'],['en','English']])+field('category','Template','premium','text',[['premium','Premium / payment verification'],['neft','NEFT'],['birthday','Birthday'],['anniversary','Policy anniversary'],['general','General']])+`<label class="wide">Message<textarea name="text" rows="6" id="messageText">${esc(defaultText)}</textarea></label><p class="wide muted">Consent: ${esc(c.consent||'Unknown')}. Opening WhatsApp does not prove a message was sent.</p>`+(bulkQueue.length?`<div class="wide">${button('Next selected customer ('+bulkQueue.length+' remaining)','nextMessage')}</div>`:'')+field('state','Record action','Prepared','text',['Prepared','Opened','Manually marked sent']),async v=>{
  let phone=(c.whatsapp||c.phone||'').replace(/\D/g,'');if(phone.length===10)phone='91'+phone;if(v.state==='Opened'&&!/^\d{11,15}$/.test(phone))throw Error('Set a valid WhatsApp number on the customer first.');
  await api('communicate',{operationId,customerId:id,policyId:v.policyId||null,text:v.text,state:v.state,category:v.category});
  if(v.state==='Opened'){const a=document.createElement('a');a.href=`https://wa.me/${phone}?text=${encodeURIComponent(v.text)}`;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open prepared WhatsApp message';$('fields').replaceChildren(a);if(bulkQueue.length){const next=document.createElement('button');next.type='button';next.textContent='Next selected customer';next.dataset.action='nextMessage';$('fields').append(next);}$('submit').hidden=true;onSubmit=null;return false;}
 },'Record communication');
 $('fields').dataset.customerId=id;
}
function studioHtml(){return `<div class="studio"><div>${field('posterSaved','Saved template','','text',[['','Choose saved template'],...rows('posterTemplates').map(t=>[t.id,t.name])])}${field('posterAgency','Agency brand','','text',[['','Choose agency'],...rows('agencies').map(a=>[a.id,a.name||a.code])])}${field('posterCustomer','Customer','','text',customerOptions())}${field('posterPolicy','Policy','','text',policyOptions())}${field('posterMask','Mask policy number','Yes','text',['Yes','No'])}${field('posterCategory','Template','Premium reminder','text',['Premium reminder','Birthday','Festival','Policy anniversary','Customer appreciation','LIC plan information','Custom'])}${field('posterLanguage','Language','gu','text',['gu','hi','en'])}${field('posterFormat','Format','square','text',['square','portrait'])}${field('posterColor','Accent','#d6b66c','color')}${field('posterText','Message','','textarea')}<p class="muted">Use verified plan information only. Check Gujarati/Hindi font rendering before sharing. No official LIC endorsement is implied.</p><div class="actions">${button('Save template','saveTemplate','',!edit())}${button('Export PNG','posterExport')}${button('Share image','posterShare')}</div></div><canvas id="poster" width="1080" height="1080" aria-label="Live poster preview"></canvas></div>`;}
function drawPoster(){const canvas=$('poster');if(!canvas)return;const value=n=>document.querySelector(`[name="${n}"]`)?.value||'',a=rows('agencies').find(a=>a.id===value('posterAgency')),c=rows('customers').find(c=>c.id===value('posterCustomer'));canvas.height=value('posterFormat')==='portrait'?1350:1080;const x=canvas.getContext('2d'),h=canvas.height;x.fillStyle='#080d16';x.fillRect(0,0,1080,h);x.fillStyle=value('posterColor')||a?.brand?.color||'#d6b66c';x.fillRect(70,80,72,7);x.font='500 26px sans-serif';x.fillText(a?.brand?.displayName||a?.name||'Personal policy servicing',70,140);x.fillStyle='#eef3fc';x.font='500 54px sans-serif';x.fillText(value('posterCategory'),70,260);x.font='400 34px sans-serif';x.fillText(c?.name||'',70,340);const policy=rows('policies').find(p=>p.id===value('posterPolicy'));if(policy){const f=policy.fields,number=value('posterMask')==='Yes'?'XXXX'+f.policyNo.slice(-4):f.policyNo,next=schedule().find(e=>e.policy.id===policy.id&&e.due>=indiaToday());x.font='400 24px sans-serif';x.fillText('Policy '+number+(next?' · Projected due '+next.due:''),70,390);if(next&&policy.provenance?.premium)x.fillText(money(f.premium),70,425);}x.font='400 32px sans-serif';const message=value('posterText'),words=message.split(/\s+/);let line='',y=510;for(const word of words){const next=line+word+' ';if(x.measureText(next).width>920){x.fillText(line,70,y);y+=54;line=word+' ';}else line=next;}x.fillText(line,70,y);x.fillStyle='#9faec3';x.font='400 28px sans-serif';x.fillText(a?.brand?.signature||'',70,h-155);x.fillText(a?.phone||'',70,h-100);x.font='400 18px sans-serif';x.fillText('Personal communication · verify policy details with LIC',70,h-52);}
async function download(content,name,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function colourControl(uid){
 const current=assignee(data.workspace,uid,user.uid).color;
 const label=Object.keys(colours).find(key=>colours[key]===current);
 const swatch='<span aria-hidden="true" style="display:inline-block;width:14px;height:14px;border-radius:50%;background:'+current+'"></span> ';
 return owner()||(edit()&&uid===user.uid)
   ? '<button type="button" data-action="memberColour" data-id="'+esc(uid)+'">'+swatch+label+' · Change colour</button>'
   : '<span>'+swatch+label+'</span>';
}
function chooseColour(uid){
 const who=assignee(data.workspace,uid,user.uid);
 const choices=Object.entries(colours).map(([name,value])=>
  '<label style="display:flex;flex-direction:row;align-items:center;gap:8px;min-height:44px;cursor:pointer">'+
  '<input type="radio" style="width:18px;height:18px;min-height:0;accent-color:'+value+'" name="colour" value="'+value+'" '+(who.color===value?'checked':'')+'>'+
  '<span aria-hidden="true" style="background:'+value+';width:22px;height:22px;border-radius:50%"></span>'+name+'</label>').join('');
 modal('Task colour · '+who.name,choices,v=>api('memberColour',{uid,colour:v.colour,operationId}));
}
const person=uid=>uid?assignee(data.workspace,uid,null):{name:'Unknown',color:'#94a3b8'};
function byline(label,uid){
 const p=person(uid);
 return '<small class="byline" style="--ink:'+p.color+'">'+esc(label)+' <b>'+esc(p.name)+'</b></small>';
}
function authors(r){
 return (r.createdByUid?byline('Added by',r.createdByUid):'')+(r.updatedByUid&&r.updatedByUid!==r.createdByUid?byline('Edited by',r.updatedByUid):'');
}
function response(r){
 return r.notes?'<div class="response" style="--ink:'+person(r.notesByUid).color+'">'+(r.notesByUid?byline('Note by',r.notesByUid):'')+'<p>'+esc(r.notes)+'</p></div>':'';
}
const activityTime=new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'});
function timeline(events){
 const time=e=>e.writtenAt?.toDate?.()||new Date(e.at);
 return '<div class="wide activity">'+(events.sort((a,b)=>time(b)-time(a)).map(e=>{
  const v=e.value,old=e.previous,details=[];
  let title=e.method||e.source||e.state||e.kind,note=e.note||e.text;
  if(v){
   title=e.method||(e.legacy?'Follow-up':(old?'Updated ':'Added ')+(v.lead?'lead':'task'));
   if(v.lead)details.push(v.lead.name);
   if(v.lead?.stage&&old?.lead?.stage!==v.lead.stage)details.push([old?.lead?.stage,v.lead.stage].filter(Boolean).join(' → '));
   if(v.status!==old?.status)details.push(v.status);
   if(v.assignedUid!==old?.assignedUid)details.push(v.assignedUid?'Assigned to '+person(v.assignedUid).name:'Unassigned');
   if(v.nextAction!==old?.nextAction||v.due!==old?.due||v.dueTime!==old?.dueTime)details.push([v.nextAction,v.due,v.dueTime].filter(Boolean).join(' · '));
   if(e.method||v.notes!==old?.notes)note=v.notes|| (old?.notes?'Note cleared':'');
  }else if(e.action==='saveCustomer'){
   title=e.created?'Added customer':'Updated customer';
   if(!e.created)details.push(e.changed.map(k=>k==='assignedUid'?'assignment':k).join(', '));
   if(e.assignedUid&&e.changed.includes('assignedUid'))details.push('Assigned to '+person(e.assignedUid).name);
  }else if(Array.isArray(e.changes))details.push(e.changes.map(c=>c.field).join(', '));
  const date=time(e);
  return '<section style="--ink:'+person(e.uid).color+'">'+byline('',e.uid)+'<time>'+(isNaN(date)?'':esc(activityTime.format(date))+' IST')+'</time><strong>'+esc(title)+'</strong><span>'+esc(details.filter(Boolean).join(' · '))+'</span>'+(note?'<p>'+esc(note)+'</p>':'')+'</section>';
 }).join('')||'No activity yet.')+'</div>';
}
function logContact(id,lead){
 const f=lead&&rows('followups').find(r=>r.id===id);
 if(lead&&!f)throw Error('Lead unavailable.');
 modal('Log contact',field('method','Contact via','Call','text',['Call','WhatsApp','Meeting','Email','Other'])+
 field('note','What did they say?','','textarea')+(f?actionFields(f)+field('due','Next follow-up',f.due,'date')+timeField(f):''),v=>{
  if(!v.note.trim())throw Error('Enter a response or outcome.');
  if(!f)return api('logContact',{operationId,customerId:id,method:v.method,note:v.note});
  if(!v.nextAction.trim())throw Error('Enter a next action.');
  return api('saveFollowup',{id,operationId,revision:f.revision,method:v.method,record:{...f,notes:v.note,nextAction:v.nextAction,due:v.due,dueTime:v.dueTime}});
 },'Save contact');
}
const needs=['Family protection','Child education','Child marriage','Pension','Guaranteed income','Tax planning','Future corpus','Savings discipline','Other'];
const actions=['Call','WhatsApp','Meeting','Send quote','Collect documents','Email'];
function actionFields(f){
 return field('nextAction','Next action',f.nextAction||'Call','text',[...actions,['__custom','Other…']])+
 '<label hidden id="customAction">Specify next action<input name="customAction" maxlength="1000"></label>';
}
function timeField(f){return field('dueTime','Time (IST, optional)',f.dueTime||'','time');}
function byDue(a,b){return a.due.localeCompare(b.due)||(a.dueTime||'24:00').localeCompare(b.dueTime||'24:00');}
function actionKind(value){
 const s=(value||'').toLowerCase();
 return /whatsapp|message/.test(s)?'WhatsApp':/call|phone/.test(s)?'Call':/meet|visit/.test(s)?'Meeting':/quote|quotation/.test(s)?'Quote':/mail/.test(s)?'Email':/document/.test(s)?'Documents':'Task';
}
const actionPaths={
 Call:'M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4q0 2-3 2A18 18 0 0 1 3 6q0-3 2-3Z',
 WhatsApp:'M21 11a9 9 0 0 1-13 8l-5 2 1-5a9 9 0 1 1 17-5ZM8 10h8m-8 4h5',
 Meeting:'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4',
 Email:'M3 5h18v14H3ZM3 6l9 7 9-7',
 Quote:'M5 3h10l4 4v14H5ZM9 10h6m-6 4h6m-6 4h3',
 Documents:'M2 5h8l2 3h10v12H2Z',
 Task:'M4 4h16v16H4Zm4 8 3 3 5-6'
};
function followRow(f){
 const c=rows('customers').find(r=>r.id===f.customerId),l=f.lead;
 const name=l?.name||c?.name||f.nextAction||f.category,action=f.nextAction||f.category;
 const who=assignee(data.workspace,f.assignedUid,user.uid),kind=actionKind(action);
 const phone=String(l?.phone||c?.phone||'').replace(/[^+0-9]/g,'');
 const svg='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+actionPaths[kind]+'"/></svg>';
 const direct=kind==='Call'&&/^[+]?[0-9]{7,15}$/.test(phone)&&f.status!=='Completed';
 const today=indiaToday(),late=f.due<today&&f.status!=='Completed';
 const day=f.due===today?'Today':displayDate(f.due);
 const when=(late?'Overdue · ':'')+day+(f.dueTime?' · '+f.dueTime:'');
 const detail=[action!==name?action:'',l?.need||(!l&&f.category!=='Team task'&&action!==f.category?f.category:'')].filter(Boolean).join(' · ');
 return '<article class="followRow" style="--person:'+who.color+'">'+
 (direct?'<a class="actIcon" aria-label="Call '+esc(name)+'" href="tel:'+phone+'">'+svg+'</a>':'<span class="actIcon">'+svg+'</span>')+
 '<button class="followBody" data-action="'+(edit()?'followup':'taskHistory')+'" data-id="'+esc(f.id)+'"><b>'+esc(name)+'</b><span>'+esc(detail)+'</span><small class="'+(late?'late':'')+'">'+esc(when)+'</small></button>'+
 '<div class="followTools"><small>'+esc(who.name)+'</small>'+(l&&edit()?button('Log','leadContact',f.id):'')+button('History','taskHistory',f.id)+'</div></article>';
}
function taskCell(f){
 const linked=rows('customers').find(c=>c.id===f.customerId)?.name;
 const l=f.lead,who=assignee(data.workspace,f.assignedUid,user.uid),accent=tab==='Leads'&&f.createdByUid?person(f.createdByUid):who;
 return '<article class="card" style="border-inline-start:3px solid '+accent.color+';background:linear-gradient('+accent.color+'10,'+accent.color+'10),#0b1b2c;overflow-wrap:anywhere">'+
 (f.assignedUid?byline('Assigned to',f.assignedUid):'Unassigned')+' · '+esc(l?.stage||f.status)+
 '<h3>'+esc(l?.name||f.nextAction||f.category)+'</h3><p>'+esc([l?.phone,l?.need,l?.plan,linked!==l?.name?linked:''].filter(Boolean).join(' · '))+'</p>'+
 authors(f)+response(f)+'<strong>'+esc(f.status==='Completed'?'Completed':f.due+(f.dueTime?' '+f.dueTime:'')+' · '+(l?f.nextAction:f.category))+'</strong>'+
 '<div class="actions">'+(l?button('Log contact','leadContact',f.id,!edit()):'')+button(l?'Update lead':'Edit task','followup',f.id,!edit())+button('History','taskHistory',f.id)+'</div></article>';
}
function salesEditor(f={},isLead=true){
 const l=f.lead||{},id=f.id||uuid();
 const details=isLead?field('customerId','Link to customer',f.customerId,'text',customerOptions())+field('name','Name',l.name)+field('phone','Mobile',l.phone,'tel')+
 field('need','Requirement',l.need,'text',[['','Choose…'],...needs])+'<label hidden id="customNeed">Other requirement<input name="customNeed" maxlength="500"></label>'+field('budget','Budget (₹ / period)',l.budget)+field('plan','Plan',l.plan)+
 field('premium','Expected premium (₹ / period)',l.premium)+field('stage','Stage',l.stage||'New','text',stages):
 field('status','Status',f.status||'Pending','text',['Pending','Completed']);
 modal(isLead?(f.id?'Update lead':'New lead'):'Team task',details+
 (isLead?actionFields(f):field('nextAction','Task',f.nextAction))+
 field('due',isLead?'Next follow-up':'Due',f.due||indiaToday(),'date')+timeField(f)+
 field('assignedUid','Assigned to',f.assignedUid||user.uid,'text',memberOptions().slice(1))+
 field('notes',isLead?'Latest response':'Notes',f.notes,'textarea'),v=>{
   if(!v.nextAction.trim()||!v.assignedUid)throw Error('Enter a task and choose a member.');
   const record={customerId:f.customerId,policyId:f.policyId,...v,category:isLead?'Lead':'Team task',priority:'Normal',status:v.status||'Pending'};
   if(isLead)record.lead={name:v.name,phone:v.phone,need:v.need,budget:v.budget,plan:v.plan,premium:v.premium,stage:v.stage};
   return api('saveFollowup',{id,revision:f.revision||0,operationId,record});
 });
}
async function action(name,id,element){
 if(name==='cancelInvite'&&owner()){
  const expiresAt=element.dataset.expiry;
  return modal('Cancel invitation?', '<p class="wide">'+esc(id)+' will no longer be able to accept this invitation.</p>',()=>api('cancelInvitation',{email:id,expiresAt,operationId}),'Cancel invitation');
 }
 if(name==='rename'&&owner())return modal('Rename workspace',field('name','Workspace name',data.workspace.name),async v=>{
   if(spaces.some(w=>w.id!==space&&w.name.toLowerCase()===v.name.trim().toLowerCase()))throw Error('Choose a different workspace name.');
   await api('renameWorkspace',{name:v.name,operationId});await listSpaces();savedMessage='Workspace renamed.';
 },'Save name');
 if(name==='start')return createSpace();
 if(name==='share')return shareWorkspace();
 if(name==='shareNew')return createSpace(true);
 if(name==='shareExisting'){
   close();$('workspace').value=id;await $('workspace').onchange();
   if(space===id&&owner()&&data.workspace.shared)return action('invite');
   return;
 }
 if(name==='pasteReport')return importModal();
 if(name==='lead'||name==='quickTask')return salesEditor({},name==='lead');
 if(name==='followup'){
  const task=rows('followups').find(f=>f.id===id);
  if(task?.lead||task?.category==='Team task')return salesEditor(task,!!task.lead);
 }
 if(name==='bulkMessages'){bulkQueue=[...document.querySelectorAll('[data-bulk]:checked')].map(e=>e.dataset.bulk);if(!bulkQueue.length)throw Error('Select at least one customer.');return messageEditor(bulkQueue.shift());}
 if(name==='nextMessage')return bulkQueue.length?messageEditor(bulkQueue.shift()):close();
 if(name==='customer')return editCustomer(id);if(name==='customerDetail')return customerDetail(id);if(name==='policy')return policyDetail(id);if(name==='newPolicy')return policyEditor();if(name==='editPolicy')return policyEditor(id);if(name==='agency')return editAgency(id);if(name==='followup')return followupEditor(id);if(name==='message')return messageEditor(id);
 if(name==='household'){const h=rows('households').find(h=>h.id===id)||{},recordId=id||uuid();return modal('Family / household',field('name','Family name',h.name)+field('sharedPhone','Shared phone',h.sharedPhone)+field('notes','Notes',h.notes,'textarea'),v=>api('saveHousehold',{id:recordId,revision:h.revision||0,operationId,record:v}));}
 if(name==='link'){const p=rows('policies').find(p=>p.id===id);return modal('Move / unlink policy',field('customerId','Customer',p.customerId||'','text',customerOptions())+'<p class="wide muted">Policy identity, original agency and history stay intact.</p>',v=>api('linkPolicy',{policyId:id,revision:p.revision,customerId:v.customerId,operationId}));}
 if(name==='merge'){const c=rows('customers').find(c=>c.id===id);return modal('Merge customer after identity verification',field('target','Keep this customer','','text',customerOptions().filter(([i])=>i&&i!==id))+'<p class="wide warning">All source policies move to the selected customer. The source record is retained. Contact details are not overwritten. To correct grouping later, create a customer and move policies individually.</p>',v=>{const target=rows('customers').find(c=>c.id===v.target);return api('mergeCustomers',{sourceId:id,targetId:target.id,sourceRevision:c.revision,targetRevision:target.revision,operationId});});}
 if(name==='split'){const merged=rows('customers').filter(c=>c.mergedInto);return modal('Restore a merged customer',field('sourceId','Merged customer to restore','','text',merged.map(c=>[c.id,c.name]))+field('policyNumbers','Policy numbers to move back (comma separated)')+'<p class="wide muted">Only selected policies move. Both customers and all policy histories remain.</p>',v=>{const c=merged.find(c=>c.id===v.sourceId);if(!c)throw Error('Choose a merged customer.');return api('splitCustomer',{sourceId:c.id,revision:c.revision,policyIds:v.policyNumbers.split(',').map(n=>n.trim()).filter(Boolean).map(policyKey),operationId});});}
 if(name==='leadContact'||name==='customerContact')return logContact(id,name==='leadContact');
 if(name==='timeline'){const result=await api('customerTimeline',{id});return modal('Customer activity timeline',timeline(result.rows),null);}
 if(name==='taskHistory'){const result=await api('followupHistory',{id});return modal('Follow-up history',timeline(result.rows),null);}
 if(name==='verify')return modal('Confirm an installment payment',field('due','Scheduled installment',element.dataset.due,'date')+field('evidence','Evidence / receipt reference (avoid bank or identity numbers)','','textarea'),v=>api('verifyPayment',{policyId:id,...v,operationId}));
 if(name==='invite'&&owner()&&data.workspace.shared)return modal('Share '+data.workspace.name,
 field('email','Google account email','','email')+field('role','Access','editor','text',[['editor','Editor · view and update'],['viewer','Viewer · read only']])+
 '<p class="wide muted">This gives access to all records in this workspace. The invitation appears in LIC Agent for 7 days. No email is sent.</p>',async v=>{
  if(v.email.trim().toLowerCase()===user.email?.toLowerCase())throw Error('You already own this workspace.');
  await api('invite',{...v,operationId});
  tab='Settings';savedMessage='Invitation saved for '+v.email+'. Ask them to open LIC Agent with that Google account and tap Accept invitation.';
 },'Save invitation');
 if(name==='memberColour')return chooseColour(id);
 if(name==='settings')return modal('Due view settings',field('offsets','Days relative to due date (comma separated)',data.workspace.reminderDays.join(', '))+'<p class="wide muted">Premiums appear one calendar month before due. Negative offsets can extend that window. Zero = on due. Positive = payment verification after due. Due alerts are calculated when you open or return to this page. Nothing runs while the app is closed.</p>',v=>api('settings',{operationId,reminderDays:v.offsets.split(',').map(s=>Number(s.trim()))}));
 if(name==='removeMember')return modal('Revoke workspace access',`<p class="wide">Remove access for ${esc(id)}?</p>`,()=>api('removeMember',{uid:id,operationId}),'Remove access');
 if(name==='rollback')return modal('Reverse import fields','<p class="wide">Only fields still attributable to this import are restored. Later edits and established customer links are preserved. Created records are retained.</p>',()=>api('rollback',{importId:id}),'Reverse fields');
 if(name==='history'){const result=await api('history',{policyId:id});return modal('Policy history',`<div class="wide">${result.rows.map(h=>`<details><summary>${esc(h.at)} · ${esc(h.source||'LIC report')} ${h.rolledBack?'· reversed':''}</summary><pre>${esc(JSON.stringify(h.changes,null,2))}</pre>${h.importId?`<button data-action="source" data-id="${esc(h.importId)}" data-hash="${esc(h.sourceHash)}">Original report</button>`:''}</details>`).join('')||'No events.'}</div>`,null);}
 if(name==='source'){const result=await api('source',{importId:id,sourceHash:element.dataset.hash});return modal('Original LIC report',`<pre class="wide">${esc(result?.raw||'Source unavailable.')}</pre>`,null);}
 if(name==='export'){const result=await api('export');return download(JSON.stringify(result,null,2),'lic-crm-export.json','application/json');}
 if(name==='delete'&&owner()){
  const current=space;
  return modal('Delete workspace?', '<p class="wide warning">Permanently delete <strong>'+esc(spaceName(data.workspace))+'</strong> for all members? This includes '+rows('customers').length+' customers, '+rows('policies').length+' policies and '+rows('followups').length+' tasks and leads. Other workspaces are unaffected.</p>'+field('confirmation','Type DELETE to confirm'),async v=>{
   if(v.confirmation!=='DELETE'||space!==current)throw Error('Type DELETE to confirm.');
   ++refreshId;stopWorkspace();watchedSpace='';
   try{await api('deleteWorkspace');}catch(error){if(space===current)await refresh();throw error;}
   space='';data=null;tab='Overview';query='';filters={};bulkQueue=[];
   clearPreview();try{localStorage.removeItem(preference())}catch{}
   render();await listSpaces();savedMessage='Workspace deleted.';
  },'Delete permanently');
 }
 if(name==='saveTemplate'){const get=n=>document.querySelector(`[name="${n}"]`)?.value||'',record={message:get('posterText'),category:get('posterCategory'),color:get('posterColor'),format:get('posterFormat'),language:get('posterLanguage')};return modal('Save poster template',field('name','Template name'),v=>api('savePosterTemplate',{id:uuid(),revision:0,operationId,record:{...record,name:v.name}}));}
 if(name==='posterExport'||name==='posterShare'){
  const canvas=$('poster');const token=generation,blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(token!==generation||!blob)return;
  if(name==='posterShare'&&navigator.canShare?.({files:[new File([blob],'lic-poster.png',{type:'image/png'})]}))await navigator.share({files:[new File([blob],'lic-poster.png',{type:'image/png'})]});else await download(blob,'lic-poster.png','image/png');
 }
}
$('form').onsubmit=async e=>{e.preventDefault();if(saving||!onSubmit)return;const token=generation,handler=onSubmit,values=Object.fromEntries(new FormData(e.target));if(values.need==='Other')values.need=values.customNeed?.trim()||'Other';
 if(values.nextAction==='__custom'){
  values.nextAction=values.customAction?.trim();
  if(!values.nextAction){$('error').textContent='Enter the next action.';e.target.elements.customAction.focus();return;}
 }
 delete values.customAction;delete values.customNeed;
 const signature=JSON.stringify(values);if(submittedSignature!==null&&submittedSignature!==signature)operationId=uuid();submittedSignature=signature;saving=true;document.querySelectorAll('#fields input,#fields textarea,#fields select').forEach(el=>el.disabled=true);$('submit').disabled=true;$('close').disabled=true;$('error').textContent='';try{const result=await handler(values);if(token!==generation)return;if(result!==false){await refresh();saving=false;close();notice(savedMessage||'Saved to your workspace.');}}catch(error){if(token===generation){$('error').textContent=storageError(error);$('dialog').scrollTop=0;}}finally{if(token===generation){saving=false;document.querySelectorAll('#fields input,#fields textarea,#fields select').forEach(el=>el.disabled=false);$('submit').disabled=false;$('close').disabled=false;}}};
$('close').onclick=goBack;$('dialog').addEventListener('cancel',e=>{e.preventDefault();goBack();});
$('newWorkspace').onclick=()=>createSpace();
$('workspace').onchange=async()=>{generation++;stopWorkspace();watchedSpace='';saving=false;close();space=$('workspace').value;tab='Overview';bulkQueue=[];data=null;query='';filters={};render();try{await refresh();}catch(e){notice(storageError(e),true);}};
$('paste').onclick=importModal;
$('tabs').onclick=e=>{if(e.target.closest('#backSection'))goBack();};
document.addEventListener('click',e=>{
 const menu=document.querySelector('.toolsMenu[open]');
 if(menu&&!e.target.closest('.toolsMenu summary'))menu.open=false;
 const b=e.target.closest('main [data-tab]');if(b)switchTab(b.dataset.tab)});
document.addEventListener('change',e=>{if(e.target.id==='sectionChoice')switchTab(e.target.value)});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action], [data-accept]');if(!b||b.disabled)return;try{if(b.dataset.accept){const accepted=await api('accept',{invitationId:b.dataset.accept});stopWorkspace();watchedSpace='';space=accepted.workspaceId;data=null;tab='Overview';render();await listSpaces();}else await action(b.dataset.action,b.dataset.id,b);}catch(error){notice(storageError(error),true);}});
document.addEventListener('input',e=>{
 if(e.target.id==='query'){query=e.target.value;const start=e.target.selectionStart;render();$('query')?.focus();$('query')?.setSelectionRange(start,start);}
 if(tab==='Studio'&&e.target.closest('#content'))drawPoster();
});
document.addEventListener('change',async e=>{
 if(e.target.name==='need'&&$('customNeed'))$('customNeed').hidden=e.target.value!=='Other';
 if(e.target.name==='nextAction'&&$('customAction'))$('customAction').hidden=e.target.value!=='__custom';
 if(e.target.matches('[data-bulk]'))$('bulkTools').hidden=!document.querySelector('[data-bulk]:checked');
 if(e.target.dataset.filter){filters[e.target.dataset.filter]=e.target.value;render();}
 if(e.target.id==='taskView')$('taskRows').innerHTML=followupCards(e.target.value);
 if(e.target.id==='textFile'){const file=e.target.files[0];if(!file)return;if(file.size>5*1024*1024){$('error').textContent='Limit the file to 5 MB.';return;}const token=generation,text=await file.text();if(token===generation&&$('source'))$('source').value=text;}
 if(e.target.name==='category'||e.target.name==='language'||e.target.name==='policyId'){const c=rows('customers').find(c=>c.id===$('fields').dataset.customerId);if(c&&$('messageText'))$('messageText').value=messageFor(c,rows('policies').find(p=>p.id===$('form').elements.policyId.value),$('form').elements.language.value,$('form').elements.category.value);}
 if(tab==='Studio'&&e.target.closest('#content')){const get=n=>document.querySelector(`[name="${n}"]`),c=rows('customers').find(c=>c.id===get('posterCustomer')?.value),a=rows('agencies').find(a=>a.id===get('posterAgency')?.value);if(e.target.name==='posterSaved'){const t=rows('posterTemplates').find(t=>t.id===e.target.value);if(t)for(const [key,value]of Object.entries({posterText:t.message,posterCategory:t.category,posterColor:t.color,posterFormat:t.format,posterLanguage:t.language}))get(key).value=value;}if(e.target.name==='posterAgency'&&a)get('posterColor').value=a.brand?.color||'#d6b66c';if(['posterCustomer','posterLanguage','posterCategory'].includes(e.target.name)&&c)get('posterText').value=messageFor(c,rows('policies').find(p=>p.customerId===c.id),get('posterLanguage').value,({'Birthday':'birthday','Policy anniversary':'anniversary','Premium reminder':'premium'})[get('posterCategory').value]||'general');drawPoster();}
});
render();
observeAuth(async current=>{if(user&&current?.uid!==user.uid)clearPreview();generation++;stopWorkspace();watchedSpace='';saving=false;dismiss();activeSpace='';routeKey='';user=current;spaces=[];tab='Overview';bulkQueue=[];space='';data=null;query='';filters={};$('invitations').replaceChildren();$('workspace').innerHTML='<option value="">Choose workspace</option>';render();if(!current){notice('Open Dashboard and use your existing Google sign-in to access CRM.');return;}try{
 const previous=restore();space=previous.space||'';tab=tabs.includes(previous.tab)?previous.tab:'Overview';
 const requested=destination.get('space');
 if(requested){space=requested;tab='Overview';history.replaceState(null,'',location.pathname+location.hash);}
 if(destination.has('leads'))tab='Leads';
 if(destination.has('tasks'))tab='Follow-ups';
 const adding=destination.has('add'),taskId=destination.get('task');
 for(const key of ['add','task','tasks','leads','space'])destination.delete(key);
 if(space)preview();
 await listSpaces();
 if(space===requested&&edit()){
  const target=taskId;
  if(target&&rows('followups').some(f=>f.id===target))await action('followup',target);
  else if(adding)salesEditor({},tab==='Leads');
 }
 }catch(e){notice(storageError(e),true);}}).catch(e=>notice(storageError(e),true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user&&data&&!saving&&!$('dialog').open)listSpaces().catch(e=>notice(storageError(e),true));});
