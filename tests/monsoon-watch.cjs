const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}}), errors=[];
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
 await page.goto('http://127.0.0.1:8123/learn/?subject=geography&topic=monsoon');
 await page.waitForSelector('a[href*="stage=2"]');
 await page.click('a[href*="stage=2"]');
 await page.waitForSelector('#lesson[data-loading="false"] #watchMode:enabled');
 for(let i=1;i<=8;i++){
 await page.evaluate(n=>document.querySelector('button[data-chapter="'+(n-1)+'"]').click(),i);
 await page.waitForFunction(n=>{const el=document.querySelector('#lesson');return el.dataset.chapter===['coast','coriolis','belts','seasons','india','jets','rain','variability'][n-1]&&el.dataset.loading==='false'&&Number(el.dataset.playhead)>.1&&el.dataset.playing==='true'},i,{timeout:18000}).catch(async e=>{console.error(await page.evaluate(()=>[document.body.innerText,JSON.stringify(document.querySelector('#lesson').dataset)]));throw e});
 console.log(i,await page.locator('#lesson').getAttribute('data-duration'));
 if(i>1&&i!==7)await page.waitForSelector('.weather-film:visible',{timeout:5000});
 await page.click('#exploreMode');
 await page.waitForSelector('.weather-film',{state:'hidden',timeout:5000});
 if(i===2){
 await page.click('#headingControl');
 await page.click('#watchMode');
 await page.waitForSelector('.weather-film:visible');
 for(let [width,height] of [[390,844],[844,390],[1280,720]]){
 await page.setViewportSize({width,height});
 let [view,controls]=await Promise.all(['.weather-film','.learning-dock'].map(s=>page.locator(s).boundingBox()));
 console.log(width,view,controls);
 assert(view.width>280&&view.height>170&&view.y+view.height<=controls.y);
 }
 }
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
