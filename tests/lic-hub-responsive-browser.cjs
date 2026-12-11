const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const windowsChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const executablePath = process.env.CHROMIUM_EXECUTABLE || (fs.existsSync(windowsChrome) ? windowsChrome : chromium.executablePath());
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/invincible\//, '/');
  let file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
  const types = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript','.mjs':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp'};
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});

async function checkAction(locator) {
  // The shared fixed tab bar is outside the layout viewport's scroll-into-view calculation.
  await locator.evaluate(el => el.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'}));
  const result = await locator.evaluate(el => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {width:r.width, height:r.height, left:r.left, right:r.right, top:r.top, bottom:r.bottom, hit:el === hit || el.contains(hit)};
  });
  assert.ok(result.width >= 44 && result.height >= 44 && result.left >= 0 && result.right <= await locator.page().evaluate(() => innerWidth) + 1 && result.hit, JSON.stringify(result));
}


(async () => {
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=(process.env.LIC_PREVIEW_URL||`http://127.0.0.1:${server.address().port}`)+'/invincible/';let browser;
 const out='.test-output/lic-square-cards';fs.mkdirSync(out,{recursive:true});
 try{
  browser=await chromium.launch({headless:true,executablePath});
  for(const [width,height] of [[320,568],[360,640],[393,699],[844,390],[999,700],[1000,700],[1280,720],[1920,1080]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://**/*',route=>route.abort());await page.route('**/ai/?widget=*',route=>route.fulfill({status:200,contentType:'text/html',body:''}));
   const squares=async locator=>{for(const card of await locator.all()){const r=await card.boundingBox();assert.ok(Math.abs(r.width-r.height)<2,`Square card ${width}: ${JSON.stringify(r)}`);await checkAction(card);}};
   await page.goto(base+'lic/');assert.equal(await page.locator('.lic-shortcut').count(),4);assert.deepEqual(await page.locator('.lic-shortcut').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),['follow-up/','crm/agent.html','agent/','cashier/']);
   assert.equal(await page.getByRole('tablist',{name:'LIC workspaces'}).count(),0);await squares(page.locator('.lic-shortcut'));
   const hub=await page.locator('.lic-shortcut').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().toJSON()));assert.equal(Math.abs(hub[0].y-hub[3].y)<1,width>=760,'Four squares across on desktop; two on phone');
   if(width<=760&&height>=568)assert.ok(hub[3].bottom<=height-76,'Four shortcuts fit above phone navigation');
   if([393,1280].includes(width))await page.screenshot({path:`${out}/${width}-hub.png`,fullPage:true});
   if(width<=760){await page.locator('.mobile-more-trigger').click();assert.equal(await page.locator('#appMoreSheet').evaluate(e=>e.open),true);await page.keyboard.press('Escape');}
   await page.locator('.lic-shortcut.agent').focus();assert.equal(await page.locator('.lic-shortcut.agent').evaluate(e=>e.matches(':focus-visible')),true);await page.keyboard.press('Enter');await page.waitForURL('**/lic/agent/');assert.match(page.url(),/\/lic\/agent\/$/);
   assert.equal(await page.locator('a.plan-card').count(),3);assert.equal(await page.locator('.plan-card :is(a,button,select),.plan-actions').count(),0,'No nested actions or duplicate Present buttons');
   assert.deepEqual(await page.locator('.plan-card').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),['../jeevan-lakshya/','../bima-platinum/presentations.html','../jeevan-utsav/presentations.html']);await squares(page.locator('.plan-card'));
   if([393,1280].includes(width))await page.screenshot({path:`${out}/${width}-plans.png`,fullPage:true});
   await page.locator('.plan-card').first().focus();await page.keyboard.press('Enter');await page.waitForSelector('#configurationPanel');assert.match(page.url(),/jeevan-lakshya\//,'Whole card opens the plan');
   await page.goto(base+'lic/agent/');await page.fill('#planSearch','771');assert.equal(await page.locator('.plan-card:visible').count(),1);await page.locator('.plan-card:visible').click();await page.waitForSelector('#lifeReserveLang');
   assert.equal(await page.locator('#lifeReserveLang').inputValue(),'hi');await page.selectOption('#lifeReserveLang','gu');for(const id of ['incomePresentation','goalsPresentation'])assert.equal(new URL(await page.locator('#'+id).getAttribute('href')).searchParams.get('lang'),'gu');await squares(page.locator('.presentation-card'));
   if(width===393)await page.screenshot({path:`${out}/${width}-utsav-choices.png`,fullPage:true});
   if(width===393){await page.goto(base+'lic/jeevan-utsav/presentations.html?lang=gu&age=35&ppt=15&bsa=1000000');for(const id of ['incomePresentation','goalsPresentation']){const u=new URL(await page.locator('#'+id).getAttribute('href'));for(const [k,v] of Object.entries({lang:'gu',age:'35',ppt:'15',bsa:'1000000'}))assert.equal(u.searchParams.get(k),v);}}
   await page.locator('#incomePresentation').click();assert.match(page.url(),/income-choice\.html/);assert.equal(new URL(page.url()).searchParams.get('lang'),'gu');
   await page.goto(base+'lic/agent/');await page.fill('#planSearch','PLATINUM');assert.equal(await page.locator('.plan-card:visible').count(),1);await page.locator('.plan-card:visible').click();await page.waitForSelector('#businessScenario');await squares(page.locator('.scenario-option'));assert.equal(await page.locator('.scenario-option b').count(),0);
   if(width===393)await page.screenshot({path:`${out}/${width}-bima-choices.png`,fullPage:true});
   await page.locator('#businessScenario').click();assert.equal(await page.locator('#scenarioSetup').isVisible(),true,'Story card continues into existing plan setup');
   if(width===393){await page.click('#changeScenario');await page.locator('#anniversaryScenario').waitFor({state:'visible'});await page.click('#anniversaryScenario');assert.equal(await page.locator('#scenarioSetup').isVisible(),true);assert.equal(new URL(page.url()).searchParams.get('scenario'),'anniversary');}
   await page.goto(base+'lic/agent/');await page.fill('#planSearch','no such plan');assert.equal(await page.locator('#noPlans').isVisible(),true);await page.click('#clearPlanSearch');assert.equal(await page.locator('.plan-card:visible').count(),3);assert.equal(await page.locator('#planSearch').evaluate(e=>e===document.activeElement),true);
   await page.locator('.plan-copy h2').first().evaluate(e=>e.textContent='A longer accessible plan name that can wrap without clipping');await checkAction(page.locator('.plan-card').first());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow, including long names');
   assert.deepEqual(errors,[]);await page.close();console.log(`PASS ${width}x${height}: square LIC/plan/story cards, direct mouse and keyboard navigation, search and preserved Utsav languages`);
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
