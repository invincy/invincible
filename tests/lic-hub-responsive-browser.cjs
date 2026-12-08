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
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/invincible/`;
  let browser;
  try {
    browser = await chromium.launch({headless:true, executablePath});
    for (const [width, height] of [[320,568], [360,640], [393,699], [844,390], [999,700], [1000,700], [1280,720], [1920,1080]]) {
      const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('https://**/*', route => route.abort());
      await page.route('**/ai/?widget=*', route => route.fulfill({status:200, contentType:'text/html', body:''}));
      await page.goto(base + 'lic/');
      await page.locator('.mobile-tabbar').waitFor({state:'attached'});
      assert.equal(await page.locator('.lic-shortcut').count(), 4);
      assert.deepEqual(await page.locator('.lic-shortcut').evaluateAll(els => els.map(el => el.getAttribute('href'))), ['follow-up/', 'crm/agent.html', 'agent/', 'cashier/']);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `hub horizontal overflow ${width}x${height}`);
      const grid = await page.locator('.lic-workspaces').boundingBox();
      assert.ok(grid.width >= Math.min(width * .9, 1500), `hub gutters ${width}: ${grid.width}`);
      const tabs = page.getByRole('tablist', {name:'LIC workspaces'});
      if (width <= 900) {
        assert.equal(await tabs.count(), 0, 'phone shortcuts do not need a second navigation layer');
        assert.equal(await page.locator('.lic-shortcut:visible').count(), 4, 'all LIC destinations are visible together');
        for (const link of await page.locator('.lic-shortcut:visible').all()) await checkAction(link);
        if (width <= 760 && height >= 568) {
          const lastShortcut = await page.locator('.lic-shortcut').last().boundingBox();
          assert.ok(lastShortcut.y + lastShortcut.height <= height - 76, 'all LIC destinations fit above the phone tab bar');
        }
        const aiLauncher = page.locator('.global-ai-widget');
        if (await aiLauncher.count()) assert.equal(await aiLauncher.isVisible(), false, 'the redundant floating AI launcher stays out of the way');
      } else {
        assert.equal(await tabs.count(), 0);
        for (const link of await page.locator('.lic-shortcut').all()) await checkAction(link);
      }
      if (width <= 760) {
        await page.locator('.mobile-more-trigger').click();
        assert.equal(await page.locator('#appMoreSheet').evaluate(el => el.open), true);
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#appMoreSheet').evaluate(el => el.open), false);
      }
      const plans = page.locator('.lic-shortcut.agent');
      await plans.focus();
      assert.equal(await plans.evaluate(el => el.matches(':focus-visible')), true);
      await plans.click();
      assert.match(page.url(), /\/lic\/agent\/$/);
      assert.equal(await page.locator('.plan-card').count(), 3);
      assert.deepEqual(await page.locator('.plan-card .button').evaluateAll(els => els.map(el => el.getAttribute('href'))), ['../jeevan-lakshya/', '../jeevan-lakshya/calculator.html', '../bima-platinum/presentations.html', '../bima-platinum/calculator.html', null]);
      assert.equal(await page.locator('.plan-card:last-child form').getAttribute('action'),'../jeevan-utsav/presentations.html');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `plans horizontal overflow ${width}x${height}`);
      const cards = await Promise.all((await page.locator('.plan-card').all()).map(card => card.boundingBox()));
      assert.equal(Math.abs(cards[0].y - cards[1].y) < 1, width >= 760, `plans grid ${width}`);
      if (width >= 1280) assert.ok(cards[1].y + cards[1].height < height, `desktop plans unnecessarily scroll ${width}`);
      for (const link of await page.locator('.plan-card .button').all()) await checkAction(link);
      for (const select of await page.locator('.plan-card select').all()) await checkAction(select);
      const artwork=await page.locator('.plan-heading').evaluateAll(headings=>headings.map(el=>({imageEnd:el.querySelector('.plan-thumb').getBoundingClientRect().right,textStart:el.querySelector('.plan-copy').getBoundingClientRect().left})));
      assert.ok(artwork.every(({imageEnd,textStart})=>imageEnd<=textStart),'small artwork stays clear of the plan name');
      if(width<=760){
        assert.ok(cards.every(c=>c.height<=150),'phone cards stay compact with standard copy');
        if(height>=699)assert.ok(cards.at(-1).y+cards.at(-1).height<=height-76,'all three plans fit above phone navigation');
      }
      await page.locator('#planSearch').fill('771');assert.equal(await page.locator('.plan-card:visible').count(),1);assert.match(await page.locator('.plan-card:visible h2').textContent(),/Jeevan Utsav/);
      await page.locator('#lifeReserveLang').selectOption('gu');await page.locator('button[aria-label="Open Jeevan Utsav presentations"]').click();assert.match(page.url(),/presentations\.html\?lang=gu/);
      await page.goto(base+'lic/agent/');await page.locator('#planSearch').fill('PLATINUM');assert.equal(await page.locator('.plan-card:visible').count(),1);
      await page.locator('#planSearch').fill('no such plan');assert.equal(await page.locator('.plan-card:visible').count(),0);assert.equal(await page.locator('#noPlans').isVisible(),true);
      await page.locator('#clearPlanSearch').click();assert.equal(await page.locator('.plan-card:visible').count(),3);assert.equal(await page.locator('#planSearch').evaluate(el=>document.activeElement===el),true);
      // Longer content must grow the page rather than being clipped by a fixed-height layout.
      await page.locator('.plan-copy p').first().evaluate(el => { el.textContent = 'Additional plan information '.repeat(60); });
      await checkAction(page.locator('.plan-card .button').last());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'long content must not cause horizontal overflow');
      assert.deepEqual(errors, []);
      await page.close();
      console.log(`PASS LIC hub and plans ${width}x${height}`);
    }
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
