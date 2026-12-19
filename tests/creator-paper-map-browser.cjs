const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{try{const f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',/\.m?js$/.test(f)?'text/javascript':'text/html');res.end(fs.readFileSync(f));}catch{res.statusCode=404;res.end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']});
 const page=await browser.newPage();
 await page.goto('http://127.0.0.1:'+server.address().port+'/creator/video-studio/index.html');
 await page.addStyleTag({content:'.history-map{width:640px;height:360px;position:relative}'});
 await page.evaluate(async()=>{
  const {mountMapEditor}=await import('../map-editor.js');
  const {compileAnimation}=await import('../map-animation-import.js');
  const root=document.createElement('div');
  document.body.replaceChildren(root);
  const plan={format:'invincible-map-animation',version:1,duration:4,aspectRatio:'16:9',basemap:'physical',terrain:false,camera:[{time:0,center:[80,19],zoom:4,pitch:0,bearing:0}],layers:[]};
  window.mount=project=>{
   window.project=project;
   window.editor=mountMapEditor(root,{getProject:()=>project,onChange:()=>localStorage.setItem('fixture',JSON.stringify(project))});
  };
  mount(compileAnimation({scenes:[]},plan).project);
 });
 const ready=async id=>{
  await page.waitForFunction(()=>!window.editor.busy);
  assert.equal(await page.locator('[data-map-style="'+id+'"]').getAttribute('aria-pressed'),'true',await page.locator('[data-editor-status]').textContent());
  assert.equal(await page.evaluate(()=>window.project.historicalMap.basemap.id),id);
 };
 await ready('physical');
 const camera=await page.evaluate(()=>window.project.historicalMap.camera);
 await page.locator('[data-map-style=paper]').evaluate(b=>b.click());
 await ready('paper');
 await page.evaluate(()=>{editor.destroy();mount(JSON.parse(localStorage.getItem('fixture')));});
 await ready('paper');
 await page.locator('[data-map-style=physical]').evaluate(b=>b.click());
 await ready('physical');
 assert.deepEqual(await page.evaluate(()=>window.project.historicalMap.camera),camera);
 console.log('Paper map selection, persistence and switch back passed');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
