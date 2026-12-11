const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=process.cwd(),{clips}=JSON.parse(fs.readFileSync('lic/jeevan-lakshya/audio/manifest.json','utf8'));fs.mkdirSync('.test-output/lic-jeevan-lakshya',{recursive:true});
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/invincible\//,'/');
 const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 const size=fs.statSync(file).size,range=req.headers.range?.match(/bytes=(\d+)-(\d*)/),start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1;
 const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp'};
 const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes'};
 if(range)headers['Content-Range']=`bytes ${start}-${end}/${size}`;
 res.writeHead(range?206:200,headers);fs.createReadStream(file,{start,end}).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:360,height:640},reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Exercise real media playback and seeking even when duration is unknown to the UI.
  await page.addInitScript(()=>{
   const native=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'duration');
   Object.defineProperty(HTMLMediaElement.prototype,'duration',{...native,get(){
    return this.id==='storyNarration'&&this.src.includes('family.annual-income.mp3')?NaN:native.get.call(this);
   }});
  });
  const lic='http://127.0.0.1:'+server.address().port+'/lic/';
  await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(lic).origin?route.continue():route.abort());
  await page.goto(lic+'agent/',{waitUntil:'domcontentloaded'});
  await page.getByRole('link',{name:'Open Jeevan Lakshya presentation'}).click();
  await page.click('#openPreviewBtn');
  let activeCue;
  const cue=async key=>{
   await page.waitForFunction(k=>document.querySelector('#stageContainer').dataset.voiceCue===k&&document.querySelector('#stageContainer').dataset.audioStatus==='playing'&&!document.querySelector('#storyNarration').paused,key,{timeout:15000});
   assert.equal(await page.locator('#storyNarration').evaluate(audio=>audio.playbackRate),1.1,key);activeCue=key;
  };
  const seek=async target=>{
   await page.waitForFunction(t=>{const a=document.querySelector('#storyNarration');return a.seekable.length&&a.seekable.end(a.seekable.length-1)>=t;},target);
   const actual=await page.locator('#storyNarration').evaluate((a,t)=>new Promise((resolve,reject)=>{
    const complete=()=>{clearTimeout(timer);resolve(a.currentTime);};
    const timer=setTimeout(()=>{a.removeEventListener('seeked',complete);reject(Error('Native seeked event missing'));},3000);
    a.addEventListener('seeked',complete,{once:true});a.currentTime=t;
   }),target);
   assert.ok(Math.abs(actual-target)<.15,activeCue+' real seek to '+target+' (actual '+actual+')');
  };
  const finish=async()=>seek(clips[activeCue].duration-.08);
  // Seeking only accelerates this test; native media ended events still drive transitions.
  await cue('intro.dreams');
  assert.match(await page.locator('#storyNarration').getAttribute('src'),/intro\.dreams\.mp3\?v=26$/);
  const openingEnd=page.locator('#storyNarration').evaluate(audio=>new Promise(resolve=>{
   audio.addEventListener('ended',()=>resolve({time:audio.currentTime,duration:audio.duration}),{once:true});
  }));
  assert.equal(await page.getByRole('button',{name:'Start with voice'}).count(),0);
  assert.equal(await page.locator('#goalChoices button').count(),0);
  await page.waitForFunction(()=>document.querySelector('#stageContainer').dataset.opening==='dreams');
  assert.equal(await page.locator('#goalChoices .goal-card-btn').count(),4);
  await page.waitForFunction(()=>[...document.querySelectorAll('#goalChoices .goal-card-btn')].every(button=>getComputedStyle(button).opacity==='1'&&!button.getAnimations().some(animation=>animation.playState==='running')));
  await cue('intro.plan');
  const ended=await openingEnd;
  assert.ok(ended.duration-ended.time<.05,'Opening audio plays to the end before the plan cue');
  assert.equal(await page.locator('#goalChoices button').count(),0);
  await page.waitForFunction(()=>[...document.querySelectorAll('#goalChoices .goal-card-btn')].every(b=>Number(getComputedStyle(b).opacity)<.01));
  assert.equal(await page.locator('#openingBenefits').isVisible(),true);
  assert.equal(await page.locator('.opening-savings').innerText(),'Savings');assert.equal(await page.locator('.opening-cover').innerText(),'Life cover');
  await page.screenshot({path:'.test-output/lic-jeevan-lakshya/savings-cover-real-audio.png'});
  assert.equal(await page.locator('.story-family').evaluate(image=>getComputedStyle(image).opacity),'1');
  await finish();await cue('plan.premium');assert.equal(await page.locator('#configurationPanel').isVisible(),false,'Profile was selected before Start');assert.equal(await page.locator('#maturityPill').isVisible(),false);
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
    assert.equal(await page.locator('#storyNarration').evaluate(a=>a.duration),NaN,'Non-finite native duration fixture');
    const duration=clips[key].duration;
    // Forward and reverse seeks prove the visuals use the real source clock rather than elapsed wall time.
    for(const fraction of [.55,.25,.85]){
     await seek(duration*fraction);
     await page.waitForFunction(d=>{
      const a=document.querySelector('#storyNarration'),s=document.querySelector('#stageContainer'),packet=document.querySelector('#benefitMoney img').getAnimations()[0];
      const phase=Math.min(5,a.currentTime/d*5),year=Math.floor(phase),arrival=Math.max(0,Math.min(1,(phase-year-.68)/.28));
      const expected=.38+.52*(year+arrival*arrival*(3-2*arrival))/5;
      return Math.abs(Number(s.style.getPropertyValue('--journey-progress'))-expected)<.04&&Math.abs(packet.currentTime-phase*1800)<180&&Number(s.dataset.incomeBeat)===year;
     },duration,{timeout:3000});
    }
    assert.ok(Number(await page.locator('#stageContainer').evaluate(e=>e.style.getPropertyValue('--journey-progress')))<.9,'Road remains unfinished before narration ends');
    await page.locator('#storyModeToggle').click();const held=await page.locator('#stageContainer').evaluate(e=>Number(e.style.getPropertyValue('--journey-progress')));await page.waitForTimeout(300);assert.equal(await page.locator('#stageContainer').evaluate(e=>Number(e.style.getPropertyValue('--journey-progress'))),held,'Paused income freezes the path');await page.locator('#storyModeToggle').click();
   }
  }
  assert.equal(await page.locator('#familyBonusNote').isVisible(),true);
  assert.match(await page.locator('#deathMaturityPill').innerText(),/declared bonuses/i);
  assert.ok(await image.evaluate(e=>e===document.querySelector('#storyGoal')),'Persistent goal coin');await page.waitForTimeout(1400);
  assert.ok(!/grayscale/.test(await page.locator('#storyGoal').evaluate(e=>getComputedStyle(e).filter)));
  const anchor=await page.evaluate(()=>{const c=document.querySelector('#goalCoin').getBoundingClientRect(),r=document.querySelector('.story-road').getBoundingClientRect();return Math.hypot(c.x+c.width/2-r.x-r.width*268/500,c.y+c.height/2-r.y-r.height*55/500);});assert.ok(anchor<1.5);
  await finish();await cue('story.close');
  assert.equal(await page.locator('#closingPanel').isVisible(),true);
  assert.equal(await page.locator('#ctaNextBtn').isVisible(),false);
  assert.ok(await image.evaluate(e=>e===document.querySelector('#storyGoal')),'The closing scene keeps the same goal coin');
  await finish();await page.locator('#detailsPanel').waitFor();
  await page.locator('[data-scene-id="closing"]').click();await cue('story.close');
  await page.locator('[data-scene-id="benefit3"]').click();await cue('family.maturity-question');await finish();await cue('family.maturity');
  await page.locator('[data-scene-id="benefit0"]').click();await cue('family.rider');
  await page.locator('[data-scene-id="whatif"]').click();await cue('family.whatif');
  assert.match(await page.locator('#storyNarration').getAttribute('src'),/family\.whatif\.mp3\?v=26$/);
  const durations=await page.evaluate(async()=>{
   const manifest=await fetch('./audio/manifest.json').then(r=>r.json()),context=new AudioContext(),out=[];
   for(const [key,clip] of Object.entries(manifest.clips)){
    const response=await fetch('./audio/'+clip.file);if(!response.ok)throw Error('Missing '+key);
    const buffer=await context.decodeAudioData(await response.arrayBuffer());out.push({key,duration:buffer.duration,expected:clip.duration});
   }
   await context.close();return out;
  });
  for(const [key,clip] of Object.entries(clips)){
   assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync('lic/jeevan-lakshya/audio/'+clip.file)).digest('hex'),clip.sha256,key+' original MP3 hash');
   assert.equal(clip.voice,(key.endsWith('-question')||key==='family.whatif')?'hi-IN-Gemini-Charon':'hi-IN-Gemini-Aoede',key);
   assert.equal(clip.delivery,'social',key);
   assert.equal(clip.speed,1.2,key);
   assert.equal(clip.playbackRate,1.1,key);
  }
  assert.equal(durations.length,18);for(const d of durations){assert.ok(d.duration>1,d.key+' audible duration');assert.ok(Math.abs(d.duration-d.expected)<.15,d.key+' measured duration');}
  assert.deepEqual(errors,[]);console.log('PASS 18 audio clips, automatic opening → premium, four passive dreams, no goal choice, pause/resume, mute, cancellation and maturity');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
