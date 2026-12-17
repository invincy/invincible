const test=require('node:test');
const assert=require('node:assert/strict');
const {usage,manage,dayKey}=require('../src/ai/quota');
process.env.INVINCIBLE_AI_SECOND_EMAIL='a@example.com';
const auth=uid=>({uid,token:{email:uid+'@example.com',email_verified:true,firebase:{sign_in_provider:'google.com'}}});
function fixture(){
 const store=new Map();
 let tail=Promise.resolve();
 const ref=path=>({collection:k=>ref(path+'/'+k),doc:k=>ref(path+'/'+k),
   get:async()=>({exists:store.has(path),data:()=>store.get(path)}),
   set:v=>store.set(path,v),delete:()=>store.delete(path)});
 const db={...ref(''),runTransaction:fn=>{
   const result=tail.then(()=>fn({get:r=>r.get(),set:(r,v)=>r.set(v)}));
   tail=result.catch(()=>{});
   return result;
 }};
 const set=(uid,limit=10,role='trusted',actor='owner')=>manage(db,auth(actor),'owner',{action:'save',email:uid+'@example.com',role,limit},async email=>({uid,email}));
 const use=(uid,time)=>usage(db,auth(uid),'owner',true,time);
 return {db,set,use,store};
}
test('closed by default, including malformed owner configuration and unverified accounts',async()=>{
 const {db,use,store}=fixture();
 for(const identity of [null,{uid:'owner'},auth('regular')])await assert.rejects(usage(db,identity,'owner',true));
 await assert.rejects(usage(db,auth('owner'),'',true));
 await assert.rejects(use('guest'),{code:'permission-denied'});
 assert.equal(store.size,0);
});
test('only owner can grant or revoke and no one can grant admin',async()=>{
 const {set,use}=fixture();
 await assert.rejects(set('a',10,'trusted','a'),{code:'permission-denied'});
 for(const n of [0,101,2.5,'10'])await assert.rejects(set('a',n));
 await assert.rejects(set('a',10,'admin'));
 await assert.rejects(set('owner'));
 await set('a');await use('a');await set('a',0,'regular');
 await assert.rejects(use('a'));
 await set('a',1);await assert.rejects(use('a'),{code:'resource-exhausted'});
});
test('parallel attempts share a daily counter across conversations',async()=>{
 const {set,use}=fixture();await set('a',3);await assert.rejects(set('b',1),{code:'permission-denied'});
 const all=await Promise.allSettled(Array.from({length:20},()=>use('a')));
 assert.equal(all.filter(x=>x.status==='fulfilled').length,3);
 await assert.rejects(use('b'),{code:'permission-denied'});
});
test('IST reset and aggregate ceiling',async()=>{
 const {set,use}=fixture();await set('a',100);
 const midnight=Date.parse('2026-12-16T18:30:00Z');
 assert.equal(dayKey(midnight-1),'2026-12-16');
 for(let i=0;i<100;i++)await use('owner',midnight-1);
 await assert.rejects(use('owner',midnight-1));
 for(let i=0;i<50;i++)await use('a',midnight-1);
 await assert.rejects(use('a',midnight-1),{code:'resource-exhausted'});
 assert.equal((await use('a',midnight)).used,1);
});
test('quota runs before history, tool and AI work and counters are outside user paths',()=>{
 const src=require('node:fs').readFileSync(require.resolve('../src/index.js'),'utf8');
 const call=src.slice(src.indexOf('exports.invincibleAiChat='));
 const gate=call.indexOf('await usage(');
 assert.ok(gate>0&&gate<call.indexOf('recentMessages(')&&gate<call.indexOf('provider.run('));
});

test('only the second verified Google account can spend alongside owner',async()=>{
 const {store,db,use,set}=fixture();
 store.set('/invincibleAiAccess/b',{role:'trusted',limit:100});
 await assert.rejects(use('b'),{code:'permission-denied'});
 assert.equal((await use('a')).limit,10);
 for(const token of [{email_verified:false},{firebase:{sign_in_provider:'password'}},{email:''}]){
   await assert.rejects(usage(db,{uid:'a',token:{...auth('a').token,...token}},'owner',true),{code:'permission-denied'});
 }
 await set('a',0,'regular');await assert.rejects(use('a'),{code:'permission-denied'});
 assert.equal((await use('owner')).limit,100);
});
test('video reserves the same quota before using OpenAI',()=>{
 const src=require('node:fs').readFileSync(require.resolve('../src/creator/openai-video-callables'),'utf8');
 assert.ok(src.indexOf('await usage(')>src.indexOf('assertAccess(request.auth'));
 assert.ok(src.indexOf('new OpenAI(')>src.indexOf('await usage('));
});
