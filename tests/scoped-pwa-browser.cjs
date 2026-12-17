// Install/update isolation and offline behavior using a local Pages-style server.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
let release = 'release-a', unavailable = false;
const types = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png'};
const server = http.createServer((req,res) => {
  try {
    const pathname = new URL(req.url,'http://localhost').pathname;
    if (unavailable) return req.socket.destroy();
    let file = path.resolve(root, pathname.replace(/^\/invincible\//,''));
    if (!file.startsWith(root + path.sep)) throw Error();
    if (fs.statSync(file).isDirectory()) file = path.join(file,'index.html');
    let body = fs.readFileSync(file);
    if (/\/(cashier|lic)\/service-worker\.js$/.test(file)) body = body.toString().replace('__INVINCIBLE_PWA_RELEASE__',release);
    if (file === path.join(root,'cashier/index.html')) body = body.toString().replace('</title>', ' '+release+'</title>');
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(body);
  } catch {res.writeHead(404).end();}
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROMIUM_EXECUTABLE,headless:true});
    const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await context.route('https://**/*',route=>route.abort());
    const base = 'http://127.0.0.1:'+server.address().port+'/invincible/';
    for(const app of ['cashier','lic']){
      const manifest=await (await context.request.get(base+app+'/manifest.webmanifest')).json();
      assert.equal(manifest.id,'/invincible/'+app+'/');
      assert.equal(manifest.scope,manifest.id);
      assert.equal(manifest.start_url,manifest.id);
      assert.equal(manifest.display,'standalone');
      for(const icon of manifest.icons){
        const png=await (await context.request.get(base+app+'/'+icon.src)).body();
        const size=Number(icon.sizes.split('x')[0]);
        assert.equal(png.readUInt32BE(16),size);
        assert.equal(png.readUInt32BE(20),size);
      }
    }
    const page=await context.newPage(), lic=await context.newPage();
    page.setDefaultTimeout(12000);
    lic.setDefaultTimeout(12000);
    const controlled = (p,app)=>p.waitForFunction(app=>navigator.serviceWorker.controller?.scriptURL.endsWith('/'+app+'/service-worker.js'),app);
    await page.goto(base+'cashier/?mode=guest');
    await page.waitForSelector('#add');
    await controlled(page,'cashier');
    await page.waitForSelector('[data-install-app]');
    await page.locator('#add').tap();
    await page.keyboard.type('1250');
    await page.locator('#cashFirst').tap();
    assert.match(await page.locator('#add').innerText(),/Unadded ₹1,250|Unadded ₹1250/);
    await lic.goto(base+'lic/');
    await controlled(lic,'lic');
    await lic.waitForSelector('[data-install-app]');
    await page.evaluate(()=>caches.open('another-app-cache'));
    unavailable=true;
    await context.setOffline(true);
    await page.reload();
    await page.waitForSelector('#add');
    assert.match(await page.locator('#add').innerText(),/Unadded ₹1,250|Unadded ₹1250/);
    await lic.reload();
    await lic.getByRole('heading',{name:"You're offline"}).waitFor();
    unavailable=false;
    await context.setOffline(false);
    release='release-b';
    await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()});
    await page.waitForSelector('[data-update-app]');
    await page.locator('[data-update-app]').tap();
    await page.waitForFunction(()=>document.title.includes('release-b'));
    await page.waitForSelector('#add');
    assert.match(await page.locator('#add').innerText(),/Unadded ₹1,250|Unadded ₹1250/);
    const cachesAfter=await page.evaluate(()=>caches.keys());
    assert(cachesAfter.includes('another-app-cache'));
    assert(cachesAfter.includes('invincible-lic-offline-release-a'));
    assert(cachesAfter.includes('invincible-cashier-shell-release-b'));
    assert(!cachesAfter.includes('invincible-cashier-shell-release-a'));
    console.log('Scoped PWAs: independent installation identities, offline guest draft, LIC offline fallback, safe update and isolated caches passed.');
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
