const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/^\/invincible\//,'/');let file=path.resolve(root,'.'+name);
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',({'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 const base='http://127.0.0.1:'+server.address().port+'/invincible/lic/jeevan-utsav/';
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  for(const lang of ['hi','gu']){
   const page=await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'});
   await page.addInitScript(()=>{
    window.shareMode='native';window.shared=[];window.copied=[];
    Object.defineProperty(navigator,'share',{configurable:true,get:()=>['native','cancel'].includes(window.shareMode)?async data=>{if(window.shareMode==='cancel')throw new DOMException('Cancelled','AbortError');window.shared.push(data);}:undefined});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{if(window.shareMode==='blocked')throw Error('Clipboard denied');window.copied.push(text);}}});
   });
   await page.goto(base+'income-choice.html?lang='+lang);await page.locator('#choiceSetup').waitFor();
   await page.locator('#setupForm [name=age]').fill('45');await page.locator('#setupForm [name=bsa]').fill('1500000');
   await page.locator('#choiceQuickShare').click();
   let link=new URL(await page.evaluate(()=>window.shared.at(-1).url));assert.equal(link.searchParams.get('age'),'45');assert.equal(link.searchParams.get('bsa'),'1500000');assert.equal(link.searchParams.get('draw'),'150000');assert.equal(link.searchParams.get('lang'),lang);assert.equal(link.searchParams.get('view'),'shared');
   assert.equal(await page.locator('#choiceSetup').isVisible(),true,'sharing before playback keeps setup open');
   await page.evaluate(()=>window.shareMode='cancel');await page.locator('#choiceQuickShare').click();assert.equal(await page.locator('#choiceShareDialog').evaluate(e=>e.open),false);assert.equal(await page.evaluate(()=>window.copied.length),0,'cancel never copies unexpectedly');
   await page.evaluate(()=>window.shareMode='clipboard');await page.locator('#choiceQuickShare').click();assert.equal(await page.evaluate(()=>window.copied.at(-1)),link.href);assert.equal(await page.locator('#choiceShareNotice').textContent(),'Link copied');
   await page.evaluate(()=>window.shareMode='blocked');await page.locator('#choiceQuickShare').click();assert.equal(await page.locator('#choiceShareDialog').evaluate(e=>e.open),true);assert.equal(await page.locator('#choiceShareLink').inputValue(),link.href);assert.equal(await page.locator('#choiceShareLink').getAttribute('readonly'),'');
   await page.locator('#copyChoiceLink').click();assert.equal(await page.locator('#choiceShareMessage').textContent(),'Select and copy the link.');await page.keyboard.press('Escape');
   await page.locator('#setupForm [name=bsa]').fill('510000');await page.locator('#choiceQuickShare').click();assert.equal(await page.locator('#setupForm').evaluate(e=>e.checkValidity()),false);assert.equal(await page.locator('#choiceShareDialog').evaluate(e=>e.open),false,'invalid inputs never share a default profile');
   await page.locator('#setupForm [name=bsa]').fill('1500000');await page.locator('#startChoice').click();await page.locator('.opening-cinema').waitFor();
   const geometry=await page.evaluate(()=>{const b=document.getElementById('choiceQuickShare').getBoundingClientRect(),edit=document.getElementById('editProfile').getBoundingClientRect(),brand=document.querySelector('.brand').getBoundingClientRect();return {width:b.width,height:b.height,right:b.right,brandEnd:brand.right,editStart:edit.left};});
   assert.ok(geometry.width>=44&&geometry.height>=44&&geometry.right<=320&&geometry.brandEnd<=geometry.editStart+1,JSON.stringify(geometry));
   await page.locator('#editProfile').click();await page.locator('#choiceForm [name=build]').selectOption('2');await page.locator('#choiceForm [name=draw]').fill('120000');await page.locator('#choiceForm [type=submit]').click();
   await page.evaluate(()=>window.shareMode='native');await page.locator('#choiceQuickShare').click();link=new URL(await page.evaluate(()=>window.shared.at(-1).url));assert.equal(link.searchParams.get('build'),'2');assert.equal(link.searchParams.get('draw'),'120000');
   const counter=await page.locator('#choiceCounter').textContent();await page.evaluate(()=>window.shareMode='blocked');await page.locator('#choiceQuickShare').click();await page.locator('#closeChoiceShare').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#choiceCounter').textContent(),counter,'sharing modal blocks background shortcuts');await page.locator('#closeChoiceShare').click();
   await page.goto(link.href);await page.locator('.opening-cinema').waitFor();assert.equal(await page.locator('#editProfile').isVisible(),false);assert.equal(await page.locator('#choiceQuickShare').isVisible(),true,'a shared viewer can reshare without authoring controls');await page.locator('#choiceQuickShare').click();assert.equal(new URL(await page.evaluate(()=>window.shared.at(-1).url)).searchParams.get('draw'),'120000');
   await page.goto(base+'?lang='+lang);await page.locator('.lic-share-trigger').waitFor();await page.locator('.lic-share-trigger').click();assert.equal(await page.locator('.lic-share-dialog').evaluate(e=>e.open),true,'Goals Journey keeps its existing header Share');await page.locator('.lic-share-close').click();
   await page.close();console.log('PASS '+lang+' start/mid/viewer Share, native cancel, clipboard/manual fallback, validation and Goals Journey header');
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(error=>{console.error(error);process.exitCode=1;});
