import {firebaseApp,auth,observeAuth} from '../../shared/firebase-client.js';
import {getFunctions,httpsCallable} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';
import {GoogleAuthProvider,signInWithPopup} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
const access=httpsCallable(getFunctions(firebaseApp,'asia-south1'),'invincibleAiAccess');
const el=id=>document.getElementById(id);
const lookup=el('lookup'),edit=el('edit');
let generation=0, verifiedEmail='';
function resetMember(){
 verifiedEmail='';edit.hidden=true;edit.reset();el('member').textContent='';
}
function updateRole(){
 el('amount').hidden=edit.elements.role.value!=='trusted';
 edit.elements.limit.disabled=el('amount').hidden;
}
async function run(payload){
 const token=++generation,uid=auth.currentUser?.uid;
 const current=()=>token===generation&&uid===auth.currentUser?.uid;
 el('feedback').textContent='Checking…';
 document.querySelectorAll('form button').forEach(b=>b.disabled=true);
 try{
  const {data}=await access(payload);
  if(!current())return;
  el('feedback').textContent='';
  if(payload.action==='status'){
   el('quota').hidden=false;
   el('usage').textContent=data.role+' · '+data.used+' / '+data.limit+' requests today';
   el('meter').max=data.limit||1;el('meter').value=data.used;
   el('admin').hidden=data.role!=='admin';
   el('total').textContent=data.role==='admin'?'All accounts · '+data.total+' / '+data.totalLimit:'';
  }else if(payload.email===lookup.elements.email.value.trim()){
   verifiedEmail=payload.email;
   el('member').textContent=verifiedEmail+' · '+data.used+' used today';
   edit.elements.role.value=data.role;edit.elements.limit.value=data.limit||10;
   updateRole();edit.hidden=false;
   if(payload.action==='save')el('feedback').textContent='Access saved.';
  }
 }catch(error){
  if(current())el('feedback').textContent=error.message||'Access service unavailable.';
 }finally{
  if(current())document.querySelectorAll('form button').forEach(b=>b.disabled=false);
 }
}
lookup.oninput=resetMember;
lookup.onsubmit=e=>{e.preventDefault();resetMember();run({action:'lookup',email:lookup.elements.email.value.trim()})};
edit.elements.role.onchange=updateRole;
edit.onsubmit=e=>{
 e.preventDefault();
 if(verifiedEmail&&verifiedEmail===lookup.elements.email.value.trim())
  run({action:'save',email:verifiedEmail,role:edit.elements.role.value,limit:Number(edit.elements.limit.value)});
};
el('login').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>el('feedback').textContent=e.message);
el('uid').onclick=e=>e.target.select();
observeAuth(user=>{
 generation++;resetMember();lookup.reset();
 for(const id of ['quota','identity','admin'])el(id).hidden=true;
 el('login').hidden=!!user;el('feedback').textContent='';
 el('account').textContent=user?.email||'Sign in with your Invincible account.';
 el('uid').value=user?.uid||'';
 if(user){el('identity').hidden=false;run({action:'status'})}
});
