// Controlled Firestore fixtures only. Never reads or writes production records.
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const fixture = `
export const db={}; let listeners=[];
const read=()=>JSON.parse(localStorage.getItem('test.cashier')||'{}');
const snapshot=ref=>{const data=read();if(ref.kind==='doc')return {exists:()=>!!data[ref.path],data:()=>data[ref.path],metadata:{hasPendingWrites:false,fromCache:false}};const prefix=ref.path+'/';let docs=Object.entries(data).filter(([key])=>key.startsWith(prefix)&&!key.slice(prefix.length).includes('/')).map(([key,value])=>({id:key.slice(prefix.length),data:()=>value}));if(ref.order)docs.sort((a,b)=>b.data()[ref.order]-a.data()[ref.order]);return {docs:docs.slice(0,ref.limit||Infinity),metadata:{hasPendingWrites:false,fromCache:false}};};
export const doc=(db,...parts)=>({kind:'doc',path:parts.join('/')});
export const collection=(db,...parts)=>({kind:'collection',path:parts.join('/')});
export const orderBy=(field)=>({order:field});export const limit=n=>({limit:n});export const query=(ref,...options)=>Object.assign({},ref,...options);
export const serverTimestamp=()=>new Date().toISOString();
export function onSnapshot(ref,options,next,error){const listener={ref,next};listeners.push(listener);queueMicrotask(()=>{if(listeners.includes(listener))next(snapshot(ref))});window.refreshCashier=()=>[...listeners].forEach(l=>{if(listeners.includes(l))l.next(snapshot(l.ref))});window.staleCashier=()=>next(snapshot(ref));return()=>{listeners=listeners.filter(l=>l!==listener)};}
export async function runTransaction(db,fn){if(window.failSave)throw {code:'permission-denied'};const writes=[];const result=await fn({get:async ref=>{await new Promise(r=>setTimeout(r,window.readDelay||0));return snapshot(ref)},set:(ref,value)=>writes.push([ref.path,value])});const data=read();writes.forEach(([key,value])=>data[key]=value);localStorage.setItem('test.cashier',JSON.stringify(data));window.refreshCashier();if(window.failAfterCommit){window.failAfterCommit=false;throw {code:'unavailable'}}return result;}
`;
const server = http.createServer((req, res) => {
  let url = req.url.split('?')[0];
  res.setHeader(
    'Content-Type',
    /\.(mjs|js)$/.test(url) ? 'text/javascript' : url.endsWith('.css') ? 'text/css' : 'text/html',
  );
  if (url === '/test-cashier.mjs') return res.end(fixture);
  if (url === '/invincible/shared/firebase-client.js')
    return res.end(
      `export const db={};export const auth={currentUser:location.pathname.includes('/lic/')||localStorage.getItem('mockSignedIn')?{uid:'account-a',email:'a@example.org'}:null};export async function observeAuth(cb){window.testAuth=user=>{auth.currentUser=user;cb(user)};queueMicrotask(()=>cb(auth.currentUser))}export const storageError=e=>e.message||e.code;`,
    );
  try {
    if (url.endsWith('/')) url += 'index.html';
    const file = path.join(root, url.replace(/^\/invincible\//, ''));
    let body = fs.readFileSync(file);
    if (file.endsWith('/cashier/storage.js'))
      body = body
        .toString()
        .replace('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js', '/test-cashier.mjs');
    res.end(body);
  } catch {
    res.statusCode = 404;
    res.end('Missing');
  }
});
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
  const context = await browser.newContext({
    viewport: { width: 354, height: 680 },
    colorScheme: 'dark',
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  await context.route('**/firebase-auth.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `export class GoogleAuthProvider {setCustomParameters(){}}
      export async function signInWithPopup(){ localStorage.setItem('mockSignedIn','yes');window.testAuth({uid:'account-a',email:'a@example.org'}) }
      export async function signOut(){localStorage.removeItem('mockSignedIn');window.testAuth(null)}`,
    }),
  );
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  const tap = (s) => page.locator(s).first().tap(),
    key = (s) => page.keyboard.type(s),
    content = (s) => page.locator(s).innerText();
  const idle = () =>
    page.waitForFunction(() => !document.querySelector('#status').textContent.includes('Syncing'));
  try {
    await page.goto('http://127.0.0.1:' + server.address().port + '/invincible/lic/cashier/');
    await page.waitForSelector('#add');
    assert(await page.isHidden('#premiumEditor'));
    assert(await page.isHidden('#change'));
    assert.equal(await page.getAttribute('html', 'data-cashier-theme'), 'light');
    await tap('#toggleTheme');
    await page.reload();
    await page.waitForSelector('#add');
    assert.equal(await page.getAttribute('html', 'data-cashier-theme'), 'dark');
    await tap('#toggleTheme');
    await tap('#add');
    assert(await page.isVisible('#counting'));
    const gridY = (await page.locator('#notes').boundingBox()).y;
    await key('12');
    await tap('#cashFirst');
    assert(await page.isHidden('#premiumEditor'));
    assert.match(await content('#add'), /Unadded ₹12/);
    assert.equal(await page.isDisabled('#nextTransaction'), true);
    assert.equal((await page.locator('#notes').boundingBox()).y, gridY);
    await tap('#add');
    await key('50');
    await tap('#again');
    await key('600');
    for (const [width, height] of [
      [320, 640],
      [354, 680],
      [390, 844],
      [430, 932],
      [1280, 800],
    ]) {
      await page.setViewportSize({ width, height });
      const bounds = await page.locator('#done').boundingBox();
      assert(bounds.y + bounds.height <= height - 12, 'premium actions too low at ' + width);
      assert(bounds.x + bounds.width <= width, 'premium actions clipped at ' + width);
    }
    await page.setViewportSize({ width: 354, height: 680 });
    if (process.env.SHOTS) await page.screenshot({ path: '/tmp/premium.png' });
    await tap('#done');
    assert(await page.isHidden('#premiumEditor'));
    assert.equal(await content('#dueAmount'), '₹1,850');
    const note = (n, x) => tap('#notes [data-note="' + n + '"] [data-by="' + x + '"]');
    const field = page.locator('#notes [data-note="500"] .count');
    const restingY = (await field.boundingBox()).y;
    await tap('#notes [data-note="500"] b');
    assert(Math.abs((await field.boundingBox()).y - restingY) < 1, 'grid moved when opening keypad');
    const y = async () => (await field.boundingBox()).y;
    const initialY = await y();
    for (let i = 0; i < 3; i++) await tap('[data-bundle="100"]');
    assert.equal(await field.inputValue(), '300');
    assert.equal(await y(), initialY);
    await tap('#notes [data-note="200"] span');
    await tap('[data-bundle="50"]');
    assert.equal(await page.inputValue('#notes [data-note="200"] input'), '50');
    assert.equal(await field.inputValue(), '300');
    await tap('#undo');
    await field.tap();
    await key('250');
    assert.equal(await field.inputValue(), '250');
    await page.keyboard.press('Enter');
    await tap('#undo');
    assert.equal(await field.inputValue(), '300');
    await tap('#clear');
    await tap('#undo');
    await tap('#notes [data-note="500"] b');
    await tap('#digits button:nth-child(2)');
    await tap('#digits button:nth-child(5)');
    await tap('#digits button:nth-child(11)');
    assert.equal(await field.inputValue(), '250');
    await tap('#undo');
    for (let i = 0; i < 3; i++) await tap('#undo');
    assert.equal(await field.inputValue(), '0');
    await field.tap();
    await tap('[data-bundle="1"]');
    await tap('[data-bundle="1"]');
    await tap('[data-bundle="1"]');
    for (const [width, height] of [
      [320, 640],
      [354, 680],
      [360, 740],
      [375, 812],
      [390, 844],
      [430, 932],
      [1280, 800],
    ]) {
      await page.setViewportSize({ width, height });
      const bottom = await page.evaluate(() => document.querySelector('footer').getBoundingClientRect().bottom);
      console.log(width, bottom);
      assert(bottom <= height - 15, 'footer too close to bottom at ' + width);
      if (process.env.SHOTS && width === 390) await page.screenshot({ path: '/tmp/key.png' });
      if (process.env.SHOTS && width === 354) await page.screenshot({ path: '/tmp/small.png' });
    }
    await tap('#finishCount');
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.isDisabled('#nextTransaction'), true);
    await note(200, 1);
    await note(200, 1);
    await note(100, 1);
    assert.match(await content('#change'), /150/);
    assert((await page.locator('#change').boundingBox()).y < (await y()));
    const [collect, ret] = await Promise.all(['#add', '#returnCash'].map((s) => page.locator(s).boundingBox()));
    assert.equal(collect.y, ret.y);
    assert(collect.x + collect.width <= ret.x);
    await tap('#add');
    await tap('#done');
    assert(await page.isHidden('#premiumEditor'));
    assert.equal(await content('#dueAmount'), '₹1,850');
    assert.match(await content('#change'), /150/);
    for (const [width, height] of [
      [354, 680],
      [360, 740],
      [390, 844],
      [430, 932],
      [1280, 800],
    ]) {
      await page.setViewportSize({ width, height });
      const [bottom, scrollWidth] = await page.evaluate(() => [
        document.querySelector('footer').getBoundingClientRect().bottom,
        document.body.scrollWidth,
      ]);
      assert(bottom <= height && scrollWidth <= width);
      if (process.env.SHOTS && width === 390) await page.screenshot({ path: '/tmp/cash.png' });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await tap('#toggleTheme');
    if (process.env.SHOTS) await page.screenshot({ path: '/tmp/dark.png' });
    assert.match(await content('#returnCash'), /150.*Tap to confirm/s);
    assert.equal(await page.isDisabled('#nextTransaction'), true);
    await tap('#returnCash');
    await tap('#adjust [data-note="100"] [data-by="-1"]');
    assert.equal(await page.isDisabled('#accept'), true);
    await tap('#sheet header button');
    assert.equal(await page.isDisabled('#nextTransaction'), true);
    await tap('#returnCash');
    for (let i = 0; i < 2; i++) await tap('#adjust [data-note="50"] [data-by="1"]');
    await tap('#accept');
    assert.match(await content('#returnStatus'), /Confirmed/);
    assert.equal(await page.isDisabled('#nextTransaction'), false);
    await page.reload();
    await page.waitForSelector('#returnCash');
    assert.match(await content('#returnStatus'), /Confirmed/);
    await note(10, 1);
    assert.equal(await page.isDisabled('#nextTransaction'), true);
    await tap('#undo');
    assert.equal(await page.isDisabled('#nextTransaction'), false);
    await page.evaluate(() => {
      window.readDelay = 500;
      window.failAfterCommit = true;
    });
    await tap('#nextTransaction');
    assert(await page.isHidden('#premiumEditor'));
    await tap('#add');
    await key('500');
    await page.waitForSelector('#retry');
    await page.reload();
    await page.waitForSelector('#add');
    await tap('#add');
    assert.equal(await content('#amount'), '₹500');
    await tap('#done');
    await idle();
    await note(500, 1);
    assert.match(await content('#change'), /Exact/);
    await tap('#nextTransaction');
    await idle();
    await tap('#entriesButton');
    assert.equal(await page.locator('#sheet>details').count(), 2);
    await tap('#sheet summary');
    await tap('[data-edit]');
    await tap('#nextTransaction');
    await idle();
    await tap('#entriesButton');
    await tap('#sheet summary');
    await tap('[data-void]');
    await tap('#sheet>button');
    await idle();
    await tap('#openMenu');
    await tap('text=Drawer in');
    await page.fill('[aria-label="Drawer in 50"]', '3');
    await tap('#go');
    await idle();
    await tap('#openMenu');
    if (process.env.SHOTS) await page.screenshot({ path: '/tmp/settings16.png' });
    await tap('text=Live drawer');
    assert.equal(await content('#sheet [data-report-collected]'), '₹1,850');
    await tap('#sheet header button');
    await tap('#tally');
    await page.fill('#licTotal', '5000');
    await page.fill('#physicalTotal', '5100');
    assert.match(await content('#tallyResult'), /Short by ₹50/);
    if (process.env.SHOTS) await page.screenshot({ path: '/tmp/tally16.png' });
    await tap('#applyTally');
    await page.waitForSelector('#sheet [data-report-drawer]');
    assert.match(await content('#sheet .drawerReport'), /Short by ₹50/);
    assert.equal(await content('#sheet [data-report-drawer]'), '₹5,100');
    assert.equal(await content('#sheet [data-report-collected]'), '₹5,000');
    assert.equal(await content('#sessionCollected'), '₹5,000');
    assert.equal(await content('#sessionDrawer'), '₹5,100');
    if (process.env.SHOTS) await page.screenshot({ path: '/tmp/drawer16.png' });
    await tap('#sheet header button');
    await tap('#tally');
    await page.fill('#licTotal', '5000');
    await tap('#tallyUseNotes');
    await page.fill('[aria-label="Actual 500"]', '10');
    await page.fill('[aria-label="Actual 100"]', '1');
    assert.equal(await page.inputValue('#physicalTotal'), '5100');
    assert.match(await content('#tallyResult'), /Short by ₹50/);
    await tap('#applyTally');
    await page.waitForSelector('#sheet [data-report-drawer]');
    assert.doesNotMatch(await content('#sheet .drawerReport'), /Estimated/);
    await tap('#sheet header button');
    await tap('#entriesButton');
    assert.equal(await page.locator('#sheet>details').count(), 3);
    await tap('#sheet header button');
    await tap('#openMenu');
    await tap('text=Close counter');
    await tap('#go');
    await tap('#confirm');
    await page.waitForSelector('#report');
    await tap('#report');
    assert.match(await content('#sheet .drawerReport'), /Closing variance/);
    await tap('#sheet header button');
    await tap('#new');
    const second = await page.context().newPage();
    await second.goto(page.url());
    await second.waitForSelector('#add');
    await note(500, 1);
    await second.waitForSelector('#retry', { timeout: 3000 });
    assert.match(await second.innerText('#status'), /another tab/);
    await second.close();
    await page.evaluate(() => window.testAuth(null));
    assert(!(await page.isVisible('#sheet')));
    assert(!(await page.isVisible('#work')));
    const external = [];
    page.on('request', (request) => {
      if (/firebase|gstatic|site-nav/.test(request.url())) external.push(request.url());
    });
    await tap('#local');
    await page.waitForSelector('#work');
    assert.match(await content('#status'), /Guest/);
    assert(await page.isHidden('#change'));
    await page.waitForSelector('#add');
    await tap('#add');
    await key('1850');
    await page.reload();
    await page.waitForSelector('#add');
    await tap('#add');
    assert.equal(await content('#amount'), '₹1850');
    await tap('#done');
    await context.setOffline(true);
    for (let i = 0; i < 4; i++) await note(500, 1);
    assert.equal(await page.isDisabled('#nextTransaction'), true);
    await tap('#returnCash');
    await tap('#auto');
    assert(await page.isVisible('#accept'));
    await tap('#accept');
    await tap('#nextTransaction');
    await tap('#tally');
    await page.fill('#licTotal', '2000');
    await page.fill('#physicalTotal', '2000');
    assert.match(await content('#tallyResult'), /Cash tallies/);
    await tap('#applyTally');
    await page.waitForSelector('#sheet [data-report-drawer]');
    assert.equal(await content('#sheet [data-report-drawer]'), '₹2,000');
    assert.equal(await content('#sheet [data-report-collected]'), '₹2,000');
    await tap('#sheet header button');
    await context.setOffline(false);
    await page.reload();
    await tap('#entriesButton');
    assert.equal(await page.locator('#sheet>details').count(), 1);
    assert.match(await content('#sheet'), /1,850/);
    assert.deepEqual(external, []);
    await tap('#sheet header button');
    await tap('#openMenu');
    await tap('text=Live drawer');
    assert.equal(await content('#sheet [data-report-drawer]'), '₹2,000');
    assert.equal(await content('#sheet [data-report-collected]'), '₹2,000');
    await tap('#sheet header button');
    await tap('#add');
    await key('725');
    await tap('#cashFirst');
    const standalone = page.url().split('?')[0];
    await tap('#account');
    await tap('#login');
    await page.waitForSelector('#work');
    await page.goto(standalone);
    await page.waitForSelector('#work');
    assert.equal(await content('#account'), 'Account');
    await tap('#entriesButton');
    assert.equal(await page.locator('#history option').count(), 2);
    await page.selectOption('#history', { index: 1 });
    await page.waitForSelector('#sheet>details');
    assert.equal(await page.locator('#sheet>details').count(), 3);
    await tap('#sheet header button');
    await tap('#new');
    await tap('#account');
    assert.match(await content('#sheet'), /a@example.org/);
    page.once('dialog', (d) => d.accept());
    await tap('#signOut');
    await page.waitForSelector('#add');
    await tap('#add');
    assert.equal(await content('#amount'), '₹725');
    await tap('#cashFirst');
    await page.goto(standalone);
    await page.waitForSelector('#work');
    assert.equal(await content('#account'), 'Sign in');
    assert.deepEqual(errors, []);
    console.log('Cashier browser checks passed');
  } catch (e) {
    console.error(await content('body'));
    throw e;
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
