const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/invincible\//,'/'));if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg'}[path.extname(file)]||'application/octet-stream'));fs.createReadStream(file).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/invincible';let browser;
try{browser=await chromium.launch({headless:true,args:['--no-sandbox']});
for(const size of (process.env.LIC_SETUP_FAST?[[390,844]]:[[320,568],[390,844],[844,390],[1440,900]]))for(const variant of (process.env.LIC_SETUP_VARIANTS?process.env.LIC_SETUP_VARIANTS.split(','):['business','anniversary','income','goals','lakshya'])){
 const page=await browser.newPage({viewport:{width:size[0],height:size[1]}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.__started=0;HTMLMediaElement.prototype.play=function(){window.__started++;return Promise.resolve();};});
 const url=variant==='income'?'/lic/jeevan-utsav/income-choice.html?lang=gu':variant==='goals'?'/lic/jeevan-utsav/':variant==='lakshya'?'/lic/jeevan-lakshya/':'/lic/bima-platinum/presentations.html?scenario='+variant;
 await page.goto(base+url);await page.locator('.lic-plan-setup').waitFor();
 assert.equal(await page.evaluate(()=>window.__started),0,variant+' played before setup');
 const form=page.locator('.lic-plan-setup');await form.getByRole('button',{name:'Date of birth',exact:true}).click();
 await form.locator('[name=dob]').fill('31021993');assert.equal(await form.getAttribute('data-valid'),'false');
 await form.locator('[name=dob]').fill('21051993');assert.equal(await form.getAttribute('data-valid'),'true',await form.innerText());
 const age=await form.locator('[name=age]').inputValue();assert.ok(/Entry age \d+ · completed age \d+/.test(await form.innerText()));
 await form.locator('[name=bsa]').fill('1000000');
 if(variant==='income'){await form.locator('[name=strategy]').selectOption('reserve');assert.equal(await form.locator('[name=draw]').isVisible(),false);await form.locator('[name=lump]').fill('200000');}
 if(variant==='lakshya'){await form.locator('[name=ppt]').selectOption('17');assert.equal(await form.locator('[name=term]').inputValue(),'20');}
 if(['business','anniversary'].includes(variant)){await form.locator('[name=ppt]').selectOption('7');await form.locator('[name=term]').selectOption('25');}
 assert.equal(await form.getAttribute('data-valid'),'true',await form.innerText());
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+variant);
 const present=page.locator(variant==='income'?'#startChoice':variant==='goals'?'#startGoals':variant==='lakshya'?'#openPreviewBtn':'#startPresentation');
 if(process.env.LIC_SETUP_SCREENSHOTS&&size[0]===390){fs.mkdirSync(process.env.LIC_SETUP_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.LIC_SETUP_SCREENSHOTS,variant+'.png')});}
 await present.scrollIntoViewIfNeeded();const bounds=await present.boundingBox();assert.ok(bounds.height>=44);
 await present.click();
 if(['business','anniversary'].includes(variant)){await page.waitForURL(/index.html\?view=shared/);await page.waitForFunction(()=>window.BimaPlanContext?.getProfile());const p=await page.evaluate(()=>window.BimaPlanContext.getProfile());assert.equal(p.age,Number(age));assert.equal(p.bsa,1000000);assert.equal(p.ppt,7);assert.equal(p.term,25);assert.equal(new URL(page.url()).searchParams.get('scenario'),variant==='anniversary'?'anniversary':null);}
 if(variant==='income'){assert.equal(await page.locator('#choiceSetup').isVisible(),false);const p=await page.evaluate(()=>window.LICIncomeChoice.getProfile());assert.equal(p.age,Number(age));assert.equal(p.bsa,1000000);assert.equal(p.strategy,'reserve');assert.equal(p.lump,200000);}
 if(variant==='goals'){assert.equal(await page.locator('#goalsSetup').isVisible(),false);const p=await page.evaluate(()=>window.LICLifeReserveContext.getProfile());assert.equal(p.age,Number(age));assert.equal(p.bsa,1000000);assert.equal(await page.locator('[data-scene-id="2"]').count(),0);}
 if(variant==='lakshya'){await page.waitForFunction(()=>document.querySelector('#stageContainer').dataset.flowStep==='intro');const p=await page.evaluate(()=>window.LICPlanContext.getProfile());assert.equal(p.age,Number(age));assert.equal(p.sa,1000000);assert.equal(p.term,20);}
 if(['goals','lakshya'].includes(variant)){await page.locator('#editPlanDetails').click();await page.locator('.lic-plan-setup').waitFor();assert.equal(await page.locator('.lic-plan-setup [name=age]').inputValue(),age);assert.equal(await page.locator('.lic-plan-setup [name=bsa]').inputValue(),'1000000');}
 assert.ok(!page.url().includes('1993'),'DOB leaked into URL');assert.deepEqual(errors,[]);console.log('PASS setup, DOB, selected profile and start',variant,size.join('x'));await page.close();
}
const p=await browser.newPage();await p.goto(base+'/lic/bima-platinum/');await p.waitForURL(/presentations.html/);await p.locator('.lic-plan-setup').waitFor();console.log('PASS legacy Bima entry uses setup');await p.close();
}catch(e){console.error(e);process.exitCode=1;}finally{await browser?.close();server.close();}})();
