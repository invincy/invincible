const assert=require('node:assert/strict');
const path=require('node:path');
module.exports=async({browser,base,output,name})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,...(name==='chromium'?{isMobile:true}:{})});
 const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.route('https://**/*',route=>route.abort());
 try {
  await page.goto(base+'/fixture');await page.locator('.v2-guide-mission h2').waitFor();
  await page.locator('.dashboard-backdrop .electric-ring').waitFor({state:'attached'});
  assert.equal(await page.locator('.v2-shell').getAttribute('class').then(x=>x.includes('v2-theme-three')),true,'New device defaults to Electric Blue');
  assert.equal(await page.locator('.v2-canvas>.v2-region').count(),13,'Phone has the same connected spaces as desktop');
  assert.equal(await page.locator('body>.dashboard-backdrop').count(),1);
  const ring=()=>page.locator('.electric-ring').evaluate(node=>({cx:node.getAttribute('cx'),cy:node.getAttribute('cy'),r:node.getAttribute('r')}));
  const initial=await ring();
  await page.getByRole('button',{name:'All spaces',exact:true}).click();
  assert.equal(await page.locator('.v2-apps-grid button').count(),13);
  await page.locator('.v2-apps-grid [data-destination=creator]').click();
  await page.locator('#v2-region-creator:not([inert])').waitFor();
  const creator=page.frameLocator('iframe[title="Creator Studio workspace"]');await creator.locator('html.connected-space-document').waitFor();
  assert.equal(await creator.locator('.global-nav').isVisible(),false);
  await creator.getByLabel('Draft').click();await creator.getByLabel('Draft').fill('Keep my unsaved work');
  assert.equal(await creator.getByLabel('Draft').inputValue(),'Keep my unsaved work','Draft is entered before navigation');
  await creator.getByRole('link',{name:'Voiceover',exact:true}).click();await page.waitForURL(/#voiceover/);
  assert.deepEqual(await ring(),initial,'Background stays put during page navigation');
  await page.getByRole('button',{name:'All spaces',exact:true}).click();await page.locator('.v2-apps-grid [data-destination=creator]').click();
  await page.locator('#v2-region-creator:not([inert])').waitFor();assert.equal(await creator.getByLabel('Draft').inputValue(),'Keep my unsaved work');
  await page.getByRole('button',{name:'01 Main Dashboard',exact:true}).click();
  await page.waitForFunction(()=>Math.abs(document.querySelector('.v2-canvas').scrollLeft/document.querySelector('.v2-canvas').clientWidth-7)<.01);
  await page.locator('#v2-region-dashboard:not([inert])').waitFor();
  for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]) {
   console.log('Checking Electric Blue',width,height);await page.setViewportSize({width,height});await page.waitForFunction(()=>Math.abs(document.querySelector('.v2-canvas').scrollLeft/document.querySelector('.v2-canvas').clientWidth-7)<.01);await page.waitForTimeout(100);
   const bounds=await page.evaluate(()=>({outer:document.documentElement.scrollWidth<=innerWidth+1,canvas:document.querySelector('.v2-canvas').getBoundingClientRect().toJSON(),ring:document.querySelector('.electric-ring').getAttribute('r'),controls:[...document.querySelectorAll('.v2-mobile-dock button')].map(node=>node.getBoundingClientRect().height)}));
   assert.ok(bounds.outer,`${width}: no page overflow`);assert.ok(Number(bounds.ring)>0);
   if(width<=900){assert.ok(bounds.canvas.bottom<=height-60);assert.ok(bounds.controls.every(h=>h>=44));}
   if(width<=900)assert.ok(await page.locator('.v2-page-point').evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>=80&&r.height>=80;})),`${width}: compact but usable destination squares`);
   if([390,1440].includes(width))await page.screenshot({path:path.join(output,`electric-blue-${width}x${height}.png`)});
  }
  await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'01 Main Dashboard',exact:true}).click();await page.waitForFunction(()=>Math.abs(document.querySelector('.v2-canvas').scrollLeft/document.querySelector('.v2-canvas').clientWidth-7)<.01);
  const region=page.locator('#v2-region-dashboard');await region.evaluate(node=>node.scrollTop=0);
  const before=await ring();await region.evaluate(node=>node.scrollTop=300);assert.ok(await region.evaluate(node=>node.scrollTop>0),'Phone dashboard has usable vertical scrolling');assert.deepEqual(await ring(),before);
  await region.evaluate(node=>node.scrollTop=0);
  for(const [id,label] of [['two','Emerald Forest'],['one','Golden Orbit'],['three','Electric Blue']]){
   await page.getByLabel('Workspace controls',{exact:true}).click();await page.locator('.v2-theme-picker').getByRole('button',{name:label,exact:true}).click();
   assert.equal(await page.locator('html').getAttribute('data-visual-theme'),id);assert.ok((await page.locator('.v2-shell').getAttribute('class')).includes('v2-theme-'+id));
  }
  await page.getByRole('button',{name:'Profile and settings'}).click();await page.getByRole('button',{name:'Settings',exact:true}).click();
  await page.locator('.inv-theme-options').getByRole('button',{name:'Golden Orbit',exact:true}).click();assert.equal(await page.locator('html').getAttribute('data-visual-theme'),'one');
  await page.locator('.inv-theme-options').getByRole('button',{name:'Electric Blue',exact:true}).click();await page.getByLabel('Background motion').selectOption('off');
  assert.equal(await page.locator('html').getAttribute('data-backdrop-motion'),'off');await page.getByRole('button',{name:'Close settings'}).click();
  await page.reload();await page.locator('.v2-guide-mission h2').waitFor();assert.equal(await page.locator('html').getAttribute('data-visual-theme'),'three');
  assert.deepEqual(errors,[]);
  console.log('Electric Blue: responsive geometry, mobile themes/settings, fixed backdrop, 13 connected spaces, draft retention and saved appearance passed.');
 }finally{await context.close();}
};
