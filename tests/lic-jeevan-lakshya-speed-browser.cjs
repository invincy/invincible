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
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   const base=process.env.LIC_PREVIEW_URL||'http://127.0.0.1:'+server.address().port;
   await page.goto(base+'/lic/jeevan-lakshya/');
   await page.waitForSelector('#storyNarration',{state:'attached'});
   await page.click('#openPreviewBtn');
   const cue=async key=>{await page.waitForFunction(k=>{const a=document.querySelector('#storyNarration'),s=document.querySelector('#stageContainer');return s.dataset.voiceCue===k&&s.dataset.audioStatus==='playing'&&!a.paused;},key);assert.equal(await page.locator('#storyNarration').evaluate(a=>a.playbackRate),1.1,key);};
   for(const [id,key] of [['preview','plan.premium'],['whatif','family.whatif'],['benefit0','family.rider'],['benefit1','family.premiums-stop'],['benefit2','family.annual-income'],['benefit3','family.maturity-question'],['closing','story.close']]){
    await page.locator(`[data-scene-id="${id}"]`).click();await cue(key);
    if(id==='benefit2'){
     const start=await page.locator('#storyNarration').evaluate(a=>a.currentTime);await page.waitForTimeout(1000);const elapsed=await page.locator('#storyNarration').evaluate(a=>a.currentTime)-start;assert.ok(elapsed>.65&&elapsed<1.4,'Media clock follows 1.1x playback');
     await page.locator('#storyModeToggle').click();const held=await page.locator('#storyNarration').evaluate(a=>a.currentTime);await page.waitForTimeout(300);assert.ok(Math.abs(await page.locator('#storyNarration').evaluate(a=>a.currentTime)-held)<.1);await page.locator('#storyModeToggle').click();await cue(key);
    }
    if(id==='benefit3'){await page.locator('#storyNarration').evaluate(async a=>{const m=await fetch('./audio/manifest.json?v=25').then(r=>r.json());a.currentTime=m.clips['family.maturity-question'].duration-.08;});await cue('family.maturity');}
   }
   const checked=await page.evaluate(async()=>{const manifest=await fetch('./audio/manifest.json?v=25').then(r=>r.json()),context=new AudioContext();for(const clip of Object.values(manifest.clips)){if(clip.playbackRate!==1.1)throw Error('Unexpected speed');const b=await context.decodeAudioData(await fetch('./audio/'+clip.file).then(r=>r.arrayBuffer()));if(Math.abs(b.duration-clip.duration)>.15)throw Error('Duration mismatch');}await context.close();return Object.keys(manifest.clips).length;});assert.equal(checked,18);assert.deepEqual(errors,[]);
   await page.close();console.log(`PASS ${width}: 1.1x real-media clock, pause/resume, premium, protection/income, maturity/closing navigation, all 18 clip rates and decoded durations`);
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

