import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,copyFile,rm,access} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
test('Cloud Shell deploy preserves environment and uses private bounded resources without touching a real cloud',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'invincible-cloud-deploy-')),log=path.join(root,'commands.jsonl');
 try{
  for(const folder of ['scripts','creator','shared','cloud-render','functions-media','bin'])await mkdir(path.join(root,folder));
  await copyFile(new URL('../scripts/deploy-cloud-render.sh',import.meta.url),path.join(root,'scripts/deploy-cloud-render.sh'));
  await writeFile(path.join(root,'creator/runtime.js'),'// fixture');await writeFile(path.join(root,'shared/runtime.js'),'// fixture');await writeFile(path.join(root,'cloud-render/Dockerfile'),'# fixture');
  await writeFile(path.join(root,'functions-media/.env.life-by-adichimp'),'KEEP_EXISTING=yes\nCREATOR_RENDER_QUEUE=old\n');
  const stub=`#!/usr/bin/env python3
import json, os, pathlib, sys
name=pathlib.Path(sys.argv[0]).name
args=sys.argv[1:]
with open(os.environ['INVINCIBLE_DEPLOY_TEST_LOG'],'a') as f: f.write(json.dumps([name,*args])+'\\n')
if name=='gcloud':
    if args[:2]==['projects','describe'] and os.environ.get('INVINCIBLE_DEPLOY_TEST_DENIED'): sys.exit(1)
    if args[:2]==['auth','list']: pass # Cloud Shell may have no local account rows.
    elif args[:2]==['functions','describe']: print('existing-media.example')
    elif args[:3]==['run','services','describe']: print('https://renderer.example.invalid')
    elif args[:2]==['projects','describe']: print('123456789' if '--format=value(projectNumber)' in args else 'life-by-adichimp')
`;
  for(const tool of ['gcloud','npm','firebase'])await writeFile(path.join(root,'bin',tool),stub,{mode:0o755});
  execFileSync('bash',[path.join(root,'scripts/deploy-cloud-render.sh')],{env:{...process.env,PATH:path.join(root,'bin')+path.delimiter+process.env.PATH,INVINCIBLE_DEPLOY_TEST_LOG:log},stdio:'pipe'});
  const commands=(await readFile(log,'utf8')).trim().split('\n').map(JSON.parse),deploy=commands.find(c=>c[0]==='gcloud'&&c[1]==='run'&&c[2]==='deploy');
  assert.ok(commands.some(c=>c[0]==='gcloud'&&c[1]==='projects'&&c[2]==='describe'&&c.includes('--format=value(projectId)')),'checks actual project access');
  assert.ok(!commands.some(c=>c[0]==='gcloud'&&c[1]==='auth'&&c[2]==='list'),'does not reject Cloud Shell brokered credentials');
  for(const flag of ['--no-allow-unauthenticated','--min=0','--max=1','--max-instances=1','--concurrency=1'])assert.ok(deploy.includes(flag));
  assert.deepEqual(commands.find(c=>c[0]==='firebase'),['firebase','deploy','--only','functions:creator-media:creatorRender','--project','life-by-adichimp']);
  assert.ok(commands.some(c=>c[0]==='npm'&&c.includes('functions-media')));
  const env=await readFile(path.join(root,'functions-media/.env.life-by-adichimp'),'utf8');assert.match(env,/KEEP_EXISTING=yes/);assert.match(env,/CREATOR_MEDIA_BUCKET=existing-media.example/);assert.equal(env.match(/^CREATOR_RENDER_QUEUE=/gm).length,1);
  const build=commands.find(c=>c[0]==='gcloud'&&c[1]==='builds'&&c[2]==='submit');await assert.rejects(access(build[3]));
  assert.throws(()=>execFileSync('bash',[path.join(root,'scripts/deploy-cloud-render.sh')],{env:{...process.env,PATH:path.join(root,'bin')+path.delimiter+process.env.PATH,INVINCIBLE_DEPLOY_TEST_LOG:log,INVINCIBLE_DEPLOY_TEST_DENIED:'1'},stdio:'pipe'}));
  const denied=(await readFile(log,'utf8')).trim().split('\n').map(JSON.parse).slice(commands.length);
  assert.deepEqual(denied.map(c=>c.slice(0,3)),[['gcloud','projects','describe']],'genuine access failure stops before resource changes');
 }finally{await rm(root,{recursive:true,force:true});}
});
