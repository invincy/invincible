import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';const sample=fs.readFileSync(new URL('./fixtures/lic-print-v12.txt',import.meta.url),'utf8');
import {createCrmRepository} from '../lic/crm/operations.mjs';import {reminderStart,dueAlerts} from '../lic/crm/due-alerts.mjs';
const require=createRequire(import.meta.url),{MemoryDb}=require('./lic-crm-fixture.cjs');
const auth=(uid,email=uid+'@example.com',verified=true)=>({uid,token:{email,email_verified:verified}});
async function fixture(shared=true){const db=new MemoryDb(),service=createCrmRepository(db);const {id}=await service(auth('owner'),{action:'create',shared,name:'Test',operationId:'shared-test'});const run=(action,d={},user='owner')=>service(auth(user),{action,workspaceId:id,...d});return {db,service,run,id};}
test('workspace owner/editor/viewer/isolation and invitation revocation enforced at service boundary',async()=>{
 const {run,service,id,db}=await fixture();await assert.rejects(()=>run('load',{},'outsider'),/access denied/);await assert.rejects(()=>service(null,{action:'list'}),/Sign in/);
 for(const [uid,role]of [['editor','editor'],['viewer','viewer']]){await run('invite',{email:uid+'@example.com',role,operationId:'invite-'+uid});const list=await service(auth(uid),{action:'list'});assert.equal(list.invitations.length,1);await service(auth(uid),{action:'accept',invitationId:list.invitations[0].id});}
 await run('load',{},'viewer');await assert.rejects(()=>run('saveCustomer',{id:'c1',revision:0,operationId:'viewer-write',record:{name:'X'}},'viewer'),/access denied/);
 await run('saveCustomer',{id:'c1',revision:0,operationId:'editor-write',record:{name:'X'}},'editor');
 await assert.rejects(()=>run('invite',{email:'x@example.com',role:'editor',operationId:'bad'},'editor'),/access denied/);await assert.rejects(()=>run('saveAgency',{id:'001',revision:0,operationId:'bad2',record:{code:'001'}},'editor'),/access denied/);
 await run('removeMember',{uid:'editor',operationId:'remove'});await assert.rejects(()=>run('load',{},'editor'),/access denied/);const inv=[...db.records.keys()].find(k=>k.startsWith('licCrmInvitations/')&&db.records.get(k).role==='editor');await assert.rejects(()=>service(auth('editor'),{action:'accept',invitationId:inv.split('/').at(-1)}),/revoked/);
 await assert.rejects(()=>run('removeMember',{uid:'owner',operationId:'no-owner'}),/owner/);
 await assert.rejects(()=>run('rollback',{importId:'nonexistent'},'outsider'),/access denied/);
 const personal=await fixture(false);await assert.rejects(()=>personal.run('invite',{email:'x@example.com',role:'viewer',operationId:'x'}),/cannot be shared/);
});
test('verified invitation identity, expiry and pending access are checked before acceptance',async()=>{
 const {run,service,db}=await fixture();await run('invite',{email:'invitee@example.com',role:'viewer',operationId:'invite'});const inv=[...db.records.keys()].find(k=>k.startsWith('licCrmInvitations/')),id=inv.split('/').at(-1);
 await assert.rejects(()=>service(auth('wrong'),{action:'accept',invitationId:id}),/invalid/);await assert.rejects(()=>service(auth('invitee','invitee@example.com',false),{action:'accept',invitationId:id}),/verified/);db.records.get(inv).expiresAt='2000-01-01';await assert.rejects(()=>service(auth('invitee'),{action:'accept',invitationId:id}),/expired/);
});
test('bulk imports are deduplicated, keep customer links and detect concurrent approved conflicts',async()=>{
 const {run,db,id}=await fixture();const first=await run('import',{text:sample,operationId:'batch1'});assert.equal(first.results[0].changes>0,true);const initial=await run('load');assert.equal(initial.policies.rows.length,1);assert.equal(initial.customers.rows.length,1);const p=initial.policies.rows[0],cid=p.customerId;
 const repeated=await run('import',{text:sample,operationId:'batch1'});assert.equal(repeated.results[0].identical,true);assert.equal((await run('history',{policyId:p.id})).rows.length,1);
 const source=(await run('history',{policyId:p.id})).rows[0];assert.equal((await run('source',{importId:'batch1',sourceHash:source.sourceHash})).raw,sample);
 const updated=sample.replace('02/11/2026','03/11/2026').replace('10/2022','01/2023').replace('Mob No :','Mob No : 9876543210');await run('import',{text:updated,operationId:'batch2'});const next=(await run('load')).policies.rows[0];assert.equal(next.customerId,cid);assert.equal(next.originalAgencyCode,'00522858');assert.equal(next.fields.fup,'2023-01');assert.equal((await run('load')).customers.rows.length,1);
 const older=sample.replace('02/11/2026','01/11/2026');const preview=await run('preview',{text:older});assert.ok(preview.reports[0].conflicts.length);const refused=await run('import',{text:older,operationId:'batch3'});assert.ok(refused.results[0].conflicts.length);
 await assert.rejects(()=>run('import',{text:older,operationId:'batch3',approvals:{[p.id]:['fup']},revisions:{[p.id]:0}}),/changed since preview/);
 assert.equal([...db.records.keys()].filter(k=>k.startsWith('users/')&&k.includes('licFollowups')).length,0);
});
test('link, unlink, merge, split by reassignment and household changes preserve independent policy histories',async()=>{
 const {run}=await fixture();await run('import',{text:sample,operationId:'batch'});let load=await run('load'),p=load.policies.rows[0],source=load.customers.rows[0];
 await run('saveHousehold',{id:'family',revision:0,operationId:'family',record:{name:'Example family'}});await run('saveCustomer',{id:'target',revision:0,operationId:'target',record:{name:source.name,householdId:'family',relationship:'Parent'}});
 assert.equal((await run('load')).customers.rows.length,2); // identical names never merge automatically
 await run('linkPolicy',{policyId:p.id,revision:p.revision,customerId:'target',operationId:'move'});p=(await run('load')).policies.rows[0];await run('linkPolicy',{policyId:p.id,revision:p.revision,customerId:null,operationId:'unlink'});p=(await run('load')).policies.rows[0];assert.equal(p.customerId,null);
 await run('linkPolicy',{policyId:p.id,revision:p.revision,customerId:source.id,operationId:'relink'});await run('mergeCustomers',{sourceId:source.id,targetId:'target',sourceRevision:source.revision,targetRevision:1,operationId:'merge'});load=await run('load');assert.equal(load.policies.rows[0].customerId,'target');assert.equal(load.customers.rows.find(c=>c.id===source.id).mergedInto,'target');
 await run('saveCustomer',{id:'split',revision:0,operationId:'split',record:{name:'Separate customer'}});p=load.policies.rows[0];await run('linkPolicy',{policyId:p.id,revision:p.revision,customerId:'split',operationId:'split-link'});assert.ok((await run('history',{policyId:p.id})).rows.some(h=>h.sourceHash));assert.equal((await run('load')).policies.rows[0].originalAgencyCode,'00522858');
});
test('lost-acknowledgement retry is idempotent and revisions reject competing customer edits',async()=>{
 const {run,db}=await fixture();db.failAfterCommit=true;const d={id:'customer',revision:0,operationId:'stable',record:{name:'Keep'}};await assert.rejects(()=>run('saveCustomer',d),/acknowledgement/);await run('saveCustomer',d);const c=(await run('load')).customers.rows[0];assert.equal(c.revision,1);await assert.rejects(()=>run('saveCustomer',{...d,operationId:'new',record:{name:'Wrong'}}),/changed/);assert.equal((await run('load')).customers.rows[0].name,'Keep');
});
test('rollback preserves later verified edits; repeated rollback does not repeat history',async()=>{
 const {run}=await fixture();await run('import',{text:sample,operationId:'batch'});let p=(await run('load')).policies.rows[0];await run('updatePolicy',{id:p.id,revision:p.revision,operationId:'manual',fields:{mobile:'9876543210'}});await run('rollback',{importId:'batch'});p=(await run('load')).policies.rows[0];assert.equal(p.fields.mobile,'9876543210');assert.ok(p.customerId);assert.equal(p.fields.fup,undefined);const result=await run('rollback',{importId:'batch'});assert.equal(result.results[0].skipped,true);
});
test('dues are derived on opening the app without scheduling or assuming payments',async()=>{
 const {run,db}=await fixture();await run('updatePolicy',{id:'LIC-001',revision:0,operationId:'new-policy',fields:{policyNo:'001',name:'Example',doc:'2026-01-31',ppt:2,mode:'MLY',status:'IN-FORCE',lastDue:'2027-12',fup:'2026-01',premium:100}});
 const policies=(await run('load')).policies.rows,before=JSON.stringify([...db.records]);const alerts=dueAlerts(policies,'2026-02-21');assert.ok(alerts.some(a=>a.due==='2026-02-28'));assert.equal(JSON.stringify([...db.records]),before);assert.deepEqual(dueAlerts(policies,'2026-02-21'),alerts);
 await run('verifyPayment',{policyId:'LIC-001',due:'2026-02-28',evidence:'Receipt checked',operationId:'paid'});assert.equal(dueAlerts((await run('load')).policies.rows,'2026-02-21').some(a=>a.due==='2026-02-28'),false);
});
test('explicit split restores a merged customer and keeps later policy history',async()=>{
 const {run}=await fixture();await run('import',{text:sample,operationId:'i'});const load=await run('load'),a=load.customers.rows[0],p=load.policies.rows[0];await run('saveCustomer',{id:'b',revision:0,operationId:'b',record:{name:'Same spelling'}});await run('mergeCustomers',{sourceId:a.id,targetId:'b',sourceRevision:a.revision,targetRevision:1,operationId:'m'});const merged=(await run('load')).customers.rows.find(c=>c.id===a.id);await run('splitCustomer',{sourceId:a.id,revision:merged.revision,policyIds:[p.id],operationId:'s'});const out=await run('load');assert.equal(out.customers.rows.find(c=>c.id===a.id).mergedInto,null);assert.equal(out.policies.rows[0].customerId,a.id);assert.equal((await run('history',{policyId:p.id})).rows.length,3);
});
test('communication preparation is distinct from opened/sent, with duplicate protection and consent',async()=>{
 const {run}=await fixture();await run('saveCustomer',{id:'c',revision:0,operationId:'c',record:{name:'Example',consent:'Yes'}});const d={customerId:'c',text:'Please verify your policy payment.',category:'premium'};await run('communicate',{...d,state:'Prepared',operationId:'prepared'});await run('communicate',{...d,state:'Opened',operationId:'opened'});await run('communicate',{...d,state:'Opened',operationId:'opened'});await assert.rejects(()=>run('communicate',{...d,state:'Opened',operationId:'again'}),/24 hours/);await run('communicate',{...d,state:'Manually marked sent',operationId:'sent'});assert.equal((await run('load')).communications.rows.length,3);
 await run('saveCustomer',{id:'c',revision:1,operationId:'decline',record:{name:'Example',consent:'No'}});await assert.rejects(()=>run('communicate',{...d,state:'Prepared',operationId:'blocked'}),/declined/);
});
test('follow-up edits retain task history and export/delete remain owner-only',async()=>{
 const {run}=await fixture();const record={due:'2026-11-02',category:'General follow-up',status:'Pending',notes:'First call'};await run('saveFollowup',{id:'f',revision:0,operationId:'f1',record});await run('saveFollowup',{id:'f',revision:1,operationId:'f2',record:{...record,status:'Completed',notes:'Documents received'}});const history=await run('followupHistory',{id:'f'});assert.equal(history.rows.length,2);assert.equal(history.rows[1].value.status,'Completed');assert.equal(history.rows[1].previous.notes,'First call');const exported=await run('export');assert.equal(exported.schemaVersion,1);await run('deleteWorkspace');await assert.rejects(()=>run('load'),/access denied/);
});

test('calendar-month reminders include the due day, short months and year rollover',()=>{
 const make=(doc)=>({id:'LIC-1',fields:{policyNo:'1',doc,mode:'YLY',ppt:2,fup:doc.slice(0,7),lastDue:'2028-12',premium:100,status:'IN-FORCE'}});
 const p=make('2026-10-26');
 assert.equal(dueAlerts([p],'2026-09-25').length,0);
 assert.equal(dueAlerts([p],'2026-09-26',[-7,0,7])[0].due,'2026-10-26');
 assert.equal(reminderStart('2027-01-26'),'2026-12-26');
 assert.equal(reminderStart('2027-03-31'),'2027-02-28');
 assert.equal(reminderStart('2028-03-31'),'2028-02-29');
 assert.equal(dueAlerts([make('2027-03-31')],'2027-02-28')[0].due,'2027-03-31');
 assert.equal(dueAlerts([{...p,payments:{'2026-10-26':{status:'paid'}}}],'2026-09-26').length,0);
 assert.equal(dueAlerts([{...p,fields:{...p.fields,status:'MAT-CL-PAID'}}],'2026-09-26').length,0);
});
test('direct policy edits protect links, origin and untouched report provenance and allow explicit clearing',async()=>{
 const {run}=await fixture();await run('import',{text:sample,operationId:'initial'});
 const before=(await run('load')).policies.rows[0];
 await run('updatePolicy',{id:before.id,revision:before.revision,operationId:'edit',fields:{premium:12000,mobile:'9876543210',nominee:null}});
 let p=(await run('load')).policies.rows[0];
 assert.equal(p.fields.premium,12000);assert.equal(p.fields.nominee,null);assert.equal(p.provenance.premium.verified,true);
 assert.deepEqual(p.provenance.fup,before.provenance.fup);assert.equal(p.customerId,before.customerId);assert.equal(p.originalAgencyCode,before.originalAgencyCode);assert.deepEqual(p.fields.claims,before.fields.claims);
 await run('import',{text:sample.replace('10044','11044'),operationId:'reimport'});
 p=(await run('load')).policies.rows[0];assert.equal(p.fields.premium,12000);assert.equal(p.fields.nominee,null);
 assert.ok((await run('history',{policyId:p.id})).rows.some(h=>h.source==='manual'&&h.changes.some(c=>c.field==='premium'&&c.value===12000)));
});

test('lead is one assigned task, with stale edits rejected and closure retained',async()=>{
 const {run,service}=await fixture();
 await run('invite',{email:'editor@example.com',role:'editor',operationId:'invite-editor'});
 const invitationId=(await service(auth('editor'),{action:'list'})).invitations[0].id;
 await service(auth('editor'),{action:'accept',invitationId});
 const record={assignedUid:'editor',due:'2026-12-18',nextAction:'Call',lead:{name:'A',stage:'New'}};
 await run('saveFollowup',{id:'one',operationId:'start',revision:0,record});
 const read=async()=> (await run('load',{},'editor')).followups.rows;
 assert.equal((await read())[0].status,'Pending');
 record.lead.stage='Converted';
 await run('saveFollowup',{id:'one',operationId:'close',revision:1,record},'editor');
 await assert.rejects(()=>run('saveFollowup',{id:'one',operationId:'stale',revision:1,record}),/changed/);
 assert.deepEqual((await read()).map(f=>f.status),['Completed']);
 assert.equal((await run('followupHistory',{id:'one'})).rows.length,2);
});

test('shared task colours follow the member and respect account boundaries',async()=>{
 const {run,service}=await fixture();
 const {assignee}=await import('../lic/crm/lead.mjs');
 await run('invite',{email:'editor@example.com',role:'editor',operationId:'invite-editor'});
 const invitationId=(await service(auth('editor'),{action:'list'})).invitations[0].id;
 await service(auth('editor'),{action:'accept',invitationId});
 const set=(uid,colour,operationId,user)=>run('memberColour',{uid,colour,operationId},user);
 await set('owner','#53aaff','blue');
 await set('editor','#f779b1','pink');
 for(const viewer of ['owner','editor']){
  const {workspace}=await run('load',{},viewer);
  assert.equal(assignee(workspace,'owner',viewer).color,'#53aaff');
  assert.equal(assignee(workspace,'editor',viewer).color,'#f779b1');
 }
 await set('editor','#50d5ae','mint','editor');
 await assert.rejects(set('owner','#ffbf55','other','editor'),/owner/);
 await assert.rejects(set('owner','red','bad'),/colour/);
 const {workspace}=await run('load');
 assert.equal(workspace.memberProfiles.editor.colour,'#50d5ae');
 assert.equal(workspace.memberProfiles.editor.email,'editor@example.com');
});

test('private deletion skips invitation access and accepted invitations select the correct team',async()=>{
 const {service,id,run,db}=await fixture();
 const privateId=(await service(auth('owner'),{action:'create',shared:false,name:'Private',operationId:'private'})).id;
 await run('invite',{email:'editor@example.com',role:'editor',operationId:'send'});
 const invitationId=(await service(auth('editor'),{action:'list'})).invitations[0].id;
 const accepted=await service(auth('editor'),{action:'accept',invitationId});
 assert.equal(accepted.workspaceId,id);
 await assert.rejects(run('deleteWorkspace',{},'editor'));
 const collection=db.collection.bind(db);
 db.collection=name=>{assert.notEqual(name,'licCrmInvitations');return collection(name)};
 await service(auth('owner'),{action:'deleteWorkspace',workspaceId:privateId});
 db.collection=collection;
 assert.deepEqual((await service(auth('owner'),{action:'list'})).workspaces.map(w=>w.id),[id]);
});

test('only the owner can see and cancel an outstanding invitation',async()=>{
 const {service,run}=await fixture();
 const email='guest@example.com';
 await run('invite',{email,role:'editor',operationId:'inv'});
 const [item]=await run('pendingInvitations');
 assert.equal(item.email,email);
 await assert.rejects(run('pendingInvitations',{},'guest'));
 await assert.rejects(run('cancelInvitation',{...item,operationId:'cancel'},'guest'));
 await run('cancelInvitation',{...item,operationId:'cancel'});
 assert.equal((await run('pendingInvitations')).length,0);
 assert.equal((await service(auth('guest'),{action:'list'})).invitations.length,0);
});

test('rename keeps workspace identity and requires owner access',async()=>{
 const {run,id}=await fixture();
 await assert.rejects(run('renameWorkspace',{operationId:'fail',name:'Bad'},'guest'));
 await run('renameWorkspace',{operationId:'rename',name:'Sales'});
 const {workspace}=await run('load');
 assert.equal(workspace.id,id);
 assert.equal(workspace.name,'Sales');
});

test('separate creator, assignee and contact authors across accounts',async()=>{
 const {run,service}=await fixture();
 await run('invite',{email:'editor@example.com',role:'editor',operationId:'invite-editor'});
 const invitationId=(await service(auth('editor'),{action:'list'})).invitations[0].id;
 await service(auth('editor'),{action:'accept',invitationId});
 await run('saveCustomer',{id:'c',record:{name:'Example',notes:'First'},revision:0,operationId:'customer'},'editor');
 const record={category:'Lead',lead:{name:'Example',stage:'New'},customerId:'c',assignedUid:'owner',notes:'Initial',nextAction:'Call',due:'2027-01-01'};
 await run('saveFollowup',{id:'f',record,revision:0,operationId:'first'},'editor');
 await run('saveFollowup',{id:'f',record:{...record,notes:'Call tomorrow',createdByUid:'owner'},revision:1,method:'Call',operationId:'second'});
 await run('saveFollowup',{id:'f',record:{...record,notes:'Call tomorrow',due:'2027-01-02'},revision:2,operationId:'third'},'editor');
 const contact={customerId:'c',method:'WhatsApp',note:'Interested',operationId:'reply'};
 await run('logContact',contact,'editor');await run('logContact',contact,'editor');
 await assert.rejects(run('logContact',{...contact,method:'invalid',operationId:'bad'}));
 for(const user of ['owner','editor']){
  const state=await run('load',{},user),f=state.followups.rows[0];
  assert.equal(state.customers.rows[0].createdByUid,'editor');
  assert.deepEqual([f.createdByUid,f.updatedByUid,f.notesByUid,f.assignedUid],['editor','editor','owner','owner']);
  const {rows}=await run('customerTimeline',{id:'c'},user);
  assert.equal(rows.filter(e=>e.method==='WhatsApp'&&e.uid==='editor').length,1);
  assert.equal(rows.find(e=>e.method==='Call'&&e.uid==='owner').value.notes,'Call tomorrow');
  assert.equal(rows.find(e=>e.created).uid,'editor');
 }
});

test('follow-up time survives older clients, validates clock values and can be cleared',async()=>{
 const {run}=await fixture();
 const record={category:'Lead',lead:{name:'Example',need:'Pension',stage:'New'},assignedUid:'owner',nextAction:'Call',due:'2027-01-04'};
 const save=(revision,extra)=>run('saveFollowup',{id:'timed',record:{...record,...extra},revision,operationId:'timed-'+revision});
 await save(0,{dueTime:'11:30'});
 await save(1,{nextAction:'Meeting'});
 assert.equal((await run('load')).followups.rows[0].dueTime,'11:30');
 await assert.rejects(save(2,{dueTime:'25:00'}),/valid follow-up time/);
 await save(2,{dueTime:''});
 assert.equal((await run('load')).followups.rows[0].dueTime,'');
});
