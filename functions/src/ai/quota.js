'use strict';
// Server-only top-level collections. Never put these fields under users/{uid}.
const DEFAULTS = Object.freeze({admin:100, trusted:10, regular:0, total:150});
const dayKey = ms => new Date(ms + 19800000).toISOString().slice(0,10);
class AccessError extends Error {
  constructor(code,message){super(message);this.code=code;}
}
function account(auth,owner){
  if(!auth?.uid)throw new AccessError('unauthenticated','Sign in to Invincible.');
  if(!owner?.trim())throw new AccessError('failed-precondition','Cloud chat is disabled until the owner is configured.');
  if(auth.token?.email_verified!==true || auth.token?.firebase?.sign_in_provider!=='google.com')
    throw new AccessError('permission-denied','Use your verified Google account.');
  return {uid:auth.uid,admin:auth.uid===owner.trim()};
}
// Only one verified Google email may join the configured owner. A stale
// trusted profile, arbitrary request data or project access cannot add a seat.
function secondSeat(email){
  const allowed=(process.env.INVINCIBLE_AI_SECOND_EMAIL||'').trim().toLowerCase();
  return !!allowed && typeof email==='string' && email.trim().toLowerCase()===allowed;
}
function seatLimits(profile,admin,email){
  if(admin)return limits(null,true);
  if(!secondSeat(email))return limits(null,false);
  return limits(profile===undefined?{role:'trusted'}:profile,false);
}
function limits(profile,isOwner){
  if(isOwner)return {role:'admin',limit:DEFAULTS.admin};
  if(profile?.role!=='trusted')return {role:'regular',limit:0};
  const n=profile.limit??DEFAULTS.trusted;
  return {role:'trusted',limit:Number.isInteger(n)&&n>=1&&n<=100?n:0};
}
function checkedCount(snap){
  if(!snap.exists)return 0;
  const used=snap.data().used;
  if(!Number.isSafeInteger(used)||used<0)throw new AccessError('internal','Usage data unavailable.');
  return used;
}
async function usage(db,auth,owner,reserve=false,now=Date.now()){
  const {uid,admin}=account(auth,owner), day=dayKey(now);
  const global=db.collection('invincibleAiDays').doc(day);
  const personal=global.collection('accounts').doc(uid);
  const profile=db.collection('invincibleAiAccess').doc(uid);
  return db.runTransaction(async tx=>{
    const {role,limit}=seatLimits(admin?null:(await tx.get(profile)).data(),admin,auth.token.email);
    if(reserve&&!limit)throw new AccessError('permission-denied','Cloud chat is off for this account. Ask the owner for access.');
    const used=checkedCount(await tx.get(personal)), total=checkedCount(await tx.get(global));
    if(reserve){
      if(used>=limit||total>=DEFAULTS.total)throw new AccessError('resource-exhausted','Daily cloud chat limit reached. Resets at midnight IST.');
      tx.set(personal,{used:used+1});
      tx.set(global,{used:total+1});
    }
    return {day,role,limit,used:used+Number(reserve),...(admin?{total:total+Number(reserve),totalLimit:DEFAULTS.total}:{})};
  });
}
async function manage(db,auth,owner,input,lookup){
  const who=account(auth,owner);
  if(input?.action==='status')return usage(db,auth,owner);
  if(!who.admin)throw new AccessError('permission-denied','Only the owner can manage cloud chat.');
  const email=String(input?.email||'').trim().toLowerCase();
  if(!['lookup','save'].includes(input?.action)||!email||email.length>254)throw new AccessError('invalid-argument','Enter a member email.');
  if(input.action==='save'&&input.role==='trusted'&&!secondSeat(email))
    throw new AccessError('permission-denied','Only the configured second account can be approved.');
  const target=await lookup(email);
  if(target.uid===who.uid)throw new AccessError('invalid-argument','Owner access is fixed.');
  const ref=db.collection('invincibleAiAccess').doc(target.uid);
  if(input.action==='save'){
    const {role,limit}=input;
    if(!['trusted','regular'].includes(role)||role==='trusted'&&(!Number.isInteger(limit)||limit<1||limit>100))
      throw new AccessError('invalid-argument','Select Regular or Trusted with a limit of 1 to 100.');
    if(role==='regular')await ref.set({role:'regular',limit:0});
    else await ref.set({role,limit});
  }
  const quota=seatLimits((await ref.get()).data(),false,target.email);
  const day=dayKey(Date.now());
  const used=checkedCount(await db.collection('invincibleAiDays').doc(day).collection('accounts').doc(target.uid).get());
  return {...quota,used,day};
}
module.exports={usage,manage,limits,dayKey,AccessError};
