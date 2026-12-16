// Run from any directory. No command arguments come from user input.
const fs=require('node:fs'),path=require('node:path'),{execSync}=require('node:child_process');
const readline=require('node:readline/promises');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'functions');
const project='life-by-adichimp';
const env=path.join(dir,'.env.'+project);
function run(cmd,cwd=root){execSync(cmd,{cwd,stdio:'inherit'});}
async function start(){
 for(const file of ['firebase.json','firestore.rules','functions/src/index.js','functions/src/ai/quota.js','functions/package-lock.json']){
  if(!fs.existsSync(path.join(root,file)))throw Error('Missing '+file);
 }
 run('node --test functions/test/ai-quota.test.js');
 run('firebase login');
 const prompt=readline.createInterface({input:process.stdin,output:process.stdout});
 try{
  console.log('Sign into https://invincy.github.io/invincible/ai/access/ with YOUR Google account. Copy Your Firebase UID, even if the quota service is not deployed yet.');
  const uid=(await prompt.question('Owner Firebase UID: ')).trim();
  if(!/^[A-Za-z0-9_-]{20,128}$/.test(uid))throw Error('Use the Firebase UID, not an email, LIC code, password or key.');
  const old=fs.existsSync(env)?fs.readFileSync(env,'utf8'):'';
  const key='INVINCIBLE_AI_OWNER_UID';
  const current=old.match(/^INVINCIBLE_AI_OWNER_UID=(.*)$/m);
  if(current && current[1].trim()!==uid)throw Error('Owner UID differs from existing configuration. Check '+env);
  if(!current)fs.appendFileSync(env,'\n'+key+'='+uid+'\n');
  console.log('Installing locked dependencies for the two Cloud Chat functions…');
  run('npm ci --ignore-scripts --no-audit --no-fund',dir);
  run('node -e "require(\'./src/index.js\')"',dir);
  run('firebase deploy --only "functions:invincibleAiChat,functions:invincibleAiAccess" --project life-by-adichimp');
  console.log('AI deployment completed. Check your limit on the access page.');
  console.log('Separate step for LIC sharing. Publishing rules replaces the entire live Firestore ruleset.');
  console.log('Compare '+path.join(root,'firestore.rules')+' with https://console.firebase.google.com/project/'+project+'/firestore/rules');
  if((await prompt.question('Type RULES only after reviewing, or Enter to skip: ')).trim()==='RULES'){
   run('firebase deploy --only firestore:rules --project life-by-adichimp');
  }else console.log('Rules unchanged.');
 }finally{prompt.close();}
}
start().catch(error=>{console.error('Stopped:',error.message);process.exitCode=1;});
