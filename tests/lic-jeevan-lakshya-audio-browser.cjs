const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=process.cwd();
const server=http.createServer((req,res)=>{
 const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+u+(u.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.mp3':'audio/mpeg','.png':'image/png'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:360,height:640},reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const lic='http://127.0.0.1:'+server.address().port+'/lic/';
  await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(lic).origin?route.continue():route.abort());
  await page.goto(lic+'agent/',{waitUntil:'domcontentloaded'});
  await page.getByRole('link',{name:'Open Jeevan Lakshya presentation'}).click();
  const cue=async key=>{
   await page.waitForFunction(k=>document.querySelector('#stageContainer').dataset.voiceCue===k&&document.querySelector('#stageContainer').dataset.audioStatus==='playing',key,{timeout:15000});
   assert.equal(await page.locator('#storyNarration').evaluate(audio=>audio.playbackRate),1.23,key);
  };
  const finish=async()=>{await page.evaluate(()=>{const a=document.querySelector('#storyNarration');a.currentTime=a.duration-.08;});};
  // Seeking only accelerates this test; native media ended events still drive transitions.
  await cue('intro.dreams');
  assert.match(await page.locator('#storyNarration').getAttribute('src'),/intro\.dreams\.mp3\?v=23$/);
  const openingEnd=page.locator('#storyNarration').evaluate(audio=>new Promise(resolve=>{
   audio.addEventListener('ended',()=>resolve({time:audio.currentTime,duration:audio.duration}),{once:true});
  }));
  assert.equal(await page.getByRole('button',{name:'Start with voice'}).count(),0);
  assert.equal(await page.locator('#goalChoices').evaluate(e=>e.inert),true);
  await page.waitForFunction(()=>document.querySelector('#stageContainer').dataset.opening==='dreams');
  assert.equal(await page.locator('#goalChoices button').count(),4);
  const goalPositions=()=>page.locator('#goalChoices button').evaluateAll(buttons=>buttons.map(button=>{
   const {x,y,width,height}=button.getBoundingClientRect();
   return [x,y,width,height,getComputedStyle(button).opacity];
  }));
  await page.waitForFunction(()=>[...document.querySelectorAll('#goalChoices button')].every(button=>getComputedStyle(button).opacity==='1'&&!button.getAnimations().some(animation=>animation.playState==='running')));
  const spread=await goalPositions();
  await cue('intro.plan');
  const ended=await openingEnd;
  assert.ok(ended.duration-ended.time<.05,'Opening audio plays to the end before the plan cue');
  assert.equal(await page.locator('#goalChoices').evaluate(e=>e.inert),true);
  await page.waitForFunction(()=>[...document.querySelectorAll('#goalChoices button')].every(b=>Number(getComputedStyle(b).opacity)<.01));
  assert.equal(await page.locator('#openingBenefits').isVisible(),true);
  assert.equal(await page.locator('.opening-savings').innerText(),'Savings');assert.equal(await page.locator('.opening-cover').innerText(),'Life cover');
  await page.screenshot({path:'.test-output/lic-jeevan-lakshya/savings-cover-real-audio.png'});
  assert.equal(await page.locator('.story-family').evaluate(image=>getComputedStyle(image).opacity),'1');
  await finish();await cue('goal.choose');assert.equal(await page.locator('#goalChoices').evaluate(e=>e.inert),false);
  assert.equal(await page.locator('#openingBenefits').isVisible(),false);
  await page.waitForFunction(()=>[...document.querySelectorAll('#goalChoices button')].every(b=>getComputedStyle(b).opacity==='1'&&!b.getAnimations().some(a=>a.playState==='running')));
  assert.deepEqual(await goalPositions(),spread);
  await finish();await page.waitForTimeout(700);assert.equal(await page.locator('#stageContainer').getAttribute('data-flow-step'),'intro','Goal decision waits for user');
  await page.locator('[data-goal="other"]').click();await cue('goal.other');await page.waitForTimeout(1900);assert.equal(await page.locator('#stageContainer').getAttribute('data-flow-step'),'selected','Branch narration is not cut at old timer');
  await finish();await cue('profile.choose');await finish();await page.waitForTimeout(700);assert.equal(await page.locator('#stageContainer').getAttribute('data-flow-step'),'configure','Profile waits for user');
  await page.locator('#openPreviewBtn').click();await cue('plan.premium');assert.equal(await page.locator('#maturityPill').isVisible(),false);
  assert.equal(await page.locator('.story-family').evaluate(image=>getComputedStyle(image).opacity),'1');
  await page.locator('#storyModeToggle').click();const frozen=await page.locator('#storyNarration').evaluate(a=>a.currentTime);await page.waitForTimeout(600);assert.ok(Math.abs(await page.locator('#storyNarration').evaluate(a=>a.currentTime)-frozen)<.05);assert.equal(await page.locator('#storyNarration').evaluate(a=>a.paused),true);
  await page.locator('#storyModeToggle').click();await page.waitForFunction(()=>!document.querySelector('#storyNarration').paused);await finish();await cue('plan.maturity-question');assert.equal(await page.locator('#maturityPill').isVisible(),false);await finish();await cue('plan.goal-maturity');await page.locator('#maturityPill').waitFor();
  assert.equal(await page.locator('#stageContainer').getAttribute('data-flow-step'),'preview');
  assert.equal(await page.locator('#maturityMessage').isVisible(),true);
  assert.match(await page.locator('#maturityPill').innerText(),/declared bonuses/i);
  assert.equal(await page.locator('#previewBonusNote').isVisible(),true);
  await page.locator('#advisorAudioBtn').click();assert.equal(await page.locator('#storyNarration').evaluate(a=>a.muted),true);await finish();await cue('family.whatif');
  await page.waitForTimeout(4800);await finish();await cue('family.rider');
  assert.equal(await page.locator('.story-family').evaluate(image=>getComputedStyle(image).opacity),'0');
  assert.match(await page.locator('#riderPill').innerText(),/Term Rider payout/);
  assert.equal(await page.locator('#benefitMoney img').evaluate(e=>e.getAnimations()[0].effect.getTiming().iterations),1,'Rider support arrives once');
  assert.equal(await page.locator('#familyBonusNote').isVisible(),false);
  const image=await page.locator('#storyGoal').elementHandle();
  for(const key of ['family.premiums-stop','family.annual-income','family.maturity-question','family.maturity']){await finish();await cue(key);
   if(key==='family.annual-income'){
    await page.locator('#storyNarration').evaluate(a=>{a.currentTime=a.duration*.55;});await page.waitForFunction(()=>Number(document.querySelector('#stageContainer').style.getPropertyValue('--journey-progress'))>.5,null,{timeout:3000});
    const progress=await page.locator('#stageContainer').evaluate(e=>Number(e.style.getPropertyValue('--journey-progress')));assert.ok(progress>.5&&progress<.9,'Path follows the annual narration clock');
    await page.locator('#storyModeToggle').click();const held=await page.locator('#stageContainer').evaluate(e=>Number(e.style.getPropertyValue('--journey-progress')));await page.waitForTimeout(300);assert.equal(await page.locator('#stageContainer').evaluate(e=>Number(e.style.getPropertyValue('--journey-progress'))),held,'Paused income freezes the path');await page.locator('#storyModeToggle').click();
   }
  }
  assert.equal(await page.locator('#familyBonusNote').isVisible(),true);
  assert.match(await page.locator('#deathMaturityPill').innerText(),/declared bonuses/i);
  assert.ok(await image.evaluate(e=>e===document.querySelector('#storyGoal')),'Persistent goal coin');await page.waitForTimeout(1400);
  assert.ok(!/grayscale/.test(await page.locator('#storyGoal').evaluate(e=>getComputedStyle(e).filter)));
  const anchor=await page.evaluate(()=>{const c=document.querySelector('#goalCoin').getBoundingClientRect(),r=document.querySelector('.story-road').getBoundingClientRect();return Math.hypot(c.x+c.width/2-r.x-r.width*268/500,c.y+c.height/2-r.y-r.height*55/500);});assert.ok(anchor<1.5);
  await finish();await page.waitForTimeout(700);assert.equal(await page.locator('#stageContainer').getAttribute('data-benefit-step'),'4','Final scene holds');
  await page.locator('#ctaNextBtn').click();await cue('story.close');
  assert.equal(await page.locator('#closingPanel').isVisible(),true);
  assert.equal(await page.locator('#ctaNextBtn').isVisible(),false);
  assert.ok(await image.evaluate(e=>e===document.querySelector('#storyGoal')),'The closing scene keeps the same goal coin');
  await finish();
  await page.getByRole('button',{name:'View plan details →'}).click();
  await page.locator('#detailsPanel').waitFor();
  await page.locator('#ctaPrevBtn').click();await cue('story.close');
  await page.locator('#ctaPrevBtn').click();await cue('family.maturity-question');await finish();await cue('family.maturity');await finish();
  assert.equal(await page.locator('#stageContainer').getAttribute('data-benefit-step'),'4');
  await page.getByRole('button',{name:'Replay benefit journey'}).click();await cue('family.rider');await page.locator('#ctaPrevBtn').click();await cue('family.whatif');assert.match(await page.locator('#storyNarration').getAttribute('src'),/family\.whatif\.mp3\?v=23$/);assert.equal(await page.locator('#stageContainer').getAttribute('data-flow-step'),'whatif');
  const durations=await page.evaluate(async()=>{
   const manifest=await fetch('./audio/manifest.json').then(r=>r.json()),context=new AudioContext(),out=[];
   for(const [key,clip] of Object.entries(manifest.clips)){
    const response=await fetch('./audio/'+clip.file);if(!response.ok)throw Error('Missing '+key);
    const buffer=await context.decodeAudioData(await response.arrayBuffer());out.push({key,duration:buffer.duration,expected:clip.duration});
   }
   await context.close();return out;
  });
  const {clips}=JSON.parse(fs.readFileSync('lic/jeevan-lakshya/audio/manifest.json','utf8'));
  for(const [key,clip] of Object.entries(clips)){
   assert.equal(clip.voice,(key.endsWith('-question')||key==='family.whatif')?'hi-IN-Gemini-Charon':'hi-IN-Gemini-Aoede',key);
   assert.equal(clip.delivery,'social',key);
   assert.equal(clip.speed,1.2,key);
   assert.equal(clip.playbackRate,1.23,key);
  }
  assert.equal(durations.length,18);for(const d of durations){assert.ok(d.duration>1,d.key+' audible duration');assert.ok(Math.abs(d.duration-d.expected)<.15,d.key+' measured duration');}
  assert.deepEqual(errors,[]);console.log('PASS 18 audio clips, automatic sound from plan card, four goals, Other Goal narration, pause/resume, mute, cancellation and maturity');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
