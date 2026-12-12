// Real SVG scene, shared audio/controller and real published MP3s. Additional
// controlled scenarios cover delayed playback, autoplay denial and missing media.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, '.test-output/geography');
fs.mkdirSync(out, {recursive: true});
const types = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.mp3':'audio/mpeg', '.svg':'image/svg+xml', '.json':'application/json'};
const server = http.createServer((req, res) => {
 try {
  let route = new URL(req.url, 'http://localhost').pathname.replace(/^\/invincible/, '');
  const file = path.resolve(root, '.' + (route.endsWith('/') ? route + 'index.html' : route));
  if (!file.startsWith(root + path.sep)) throw Error('path');
  const bytes = fs.readFileSync(file); res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  res.setHeader('Accept-Ranges','bytes');
  const range = req.headers.range?.match(/bytes=(\d+)-(\d*)/);
  if (range) {
   const start = Number(range[1]), end = range[2] ? Math.min(Number(range[2]), bytes.length - 1) : bytes.length - 1;
   res.writeHead(206, {'Content-Range':`bytes ${start}-${end}/${bytes.length}`, 'Content-Length':end-start+1}); res.end(bytes.subarray(start,end+1));
  } else { res.setHeader('Content-Length', bytes.length); res.end(bytes); }
 } catch { res.writeHead(404).end(); }
});
const scene = page => page.locator('.circulation-scene');
// Accessing SVG style through visibility checks can leave an empty style="".
// Ignore that serialization-only difference, retaining every visual attribute.
const sceneMarkup = page => scene(page).evaluate(el => el.outerHTML.replace(/ style=""/g, ''));
async function seek(page, time) {
 await page.locator('#geoSeek').evaluate((input, time) => { input.value = time; input.dispatchEvent(new Event('input')); }, time);
 await page.waitForFunction(time => Math.abs(Number(document.querySelector('#lesson').dataset.playhead) - time) < .02, time);
}
const viewports = [{width:320,height:568},{width:390,height:844},{width:844,height:390},{width:768,height:1024},{width:1024,height:768},{width:1280,height:720},{width:1440,height:900},{width:1920,height:1080}];
(async () => {
 let browser;
 try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
  const page = await browser.newPage({viewport:{width:1440,height:900}}), errors = [], requests = [];
  await page.addInitScript(() => {
   window.startedMedia = [];
   const play = HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play = function() { window.startedMedia.push({url:this.src, rate:this.playbackRate}); return play.call(this); };
  });
  page.on('pageerror', error => errors.push(error.message)); page.on('request', request => requests.push(request.url()));
  await page.goto(base + '/invincible/learn/?subject=geography'); await scene(page).waitFor();
  assert.equal(await scene(page).getAttribute('data-heating'), '0.0000');
  assert.equal(await page.locator('#heating').isDisabled(), true);
  assert.ok(!requests.some(url => /firebase-client|maplibre|hyperframes|three\.js|company-to-crown/.test(url)), 'Geography does not load History, auth, a globe or an encoder');
  await page.locator('#geoPlay').click(); await page.waitForFunction(() => document.querySelector('#lesson').dataset.playing === 'true');
  await page.waitForFunction(() => Number(document.querySelector('#lesson').dataset.playhead) > .3);
  await page.locator('#geoPlay').click();
  const paused = await scene(page).getAttribute('data-time'); await page.waitForTimeout(160);
  assert.equal(await scene(page).getAttribute('data-time'), paused, 'Pause freezes the scene with the audio');
  const starts = await page.evaluate(async () => (await import('/learn/geography/recordings.js')).recordings.reduce((list, item) => {list.push((list.at(-1) || 0) + item.durationSeconds); return list;}, []));
  await seek(page, starts[0] + 3);
  assert.equal(await page.locator('[data-lower-warm]').textContent(), 'Equal', 'Expansion does not instantly create a surface low');
  assert.equal(await page.locator('[data-upper-warm]').textContent(), 'Higher');
  const snapshot = await sceneMarkup(page);
  await page.locator('#exploreMode').click();
  assert.equal(await page.locator('#geoPlay').isDisabled(), true);
  assert.equal(await scene(page).getAttribute('data-heating'), '0.8000', 'Mode handoff retains the live heating');
  await page.locator('#heating').fill('100');
  assert.equal(await page.locator('[data-lower-warm]').textContent(), 'Lower');
  assert.equal(await page.locator('[data-lower-cool]').textContent(), 'Higher');
  const strong = Number(await scene(page).getAttribute('data-surface-flow'));
  await page.locator('#heating').fill('30');
  assert.ok(Number(await scene(page).getAttribute('data-surface-flow')) < strong);
  const physical = await scene(page).getAttribute('data-surface-flow');
  await page.locator('#pressureLabels').uncheck();
  assert.equal(await page.locator('[data-pressure]').isVisible(), false);
  assert.equal(await scene(page).getAttribute('data-surface-flow'), physical, 'Labels do not alter airflow');
  await page.locator('#pressureLabels').check();
  await page.locator('#resetHeating').click(); assert.equal(await scene(page).getAttribute('data-surface-flow'), '0.0000');
  await page.locator('#watchMode').click();
  assert.equal(await sceneMarkup(page), snapshot, 'Watch restores exact narration state after Explore');
  await page.locator('#geoPlay').click(); await page.waitForFunction(() => document.querySelector('#lesson').dataset.playing === 'true');
  await page.waitForFunction(value => Number(document.querySelector('#lesson').dataset.playhead) > value, starts[0] + 3.1);
  await page.locator('#geoPlay').click();
  // Real MP3 boundary: no extra 1.2x multiplier, no wall-clock advance on pause.
  await page.addInitScript(() => {});
  await seek(page, starts[0] - .15); await page.locator('#geoPlay').click();
  await page.waitForFunction(() => document.querySelector('#geoBeats [aria-current=step]')?.dataset.beat === 'heating');
  await page.locator('#geoPlay').click();
  await seek(page, starts[0] + 3); assert.equal(await sceneMarkup(page), snapshot);
  await page.locator('#exploreMode').click(); await page.locator('#heating').fill('75');
  for (const viewport of viewports) {
   await page.setViewportSize(viewport);
   assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'No horizontal overflow at ' + viewport.width);
   for (const selector of ['#watchMode','#exploreMode','#geoPlay','#geoReplay','#resetHeating']) {
    const box = await page.locator(selector).boundingBox(); assert.ok(box.height >= 44, selector + ' keeps its tap target');
   }
   if ([320,390,844,1440].includes(viewport.width)) await page.screenshot({path:path.join(out, 'geography-' + viewport.width + '.png'),fullPage:true});
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('.geo-assess summary').click(); await page.locator('[data-answer=no]').click();
  assert.match(await page.locator('#answerFeedback').textContent(), /Correct/);
  await page.locator('.geo-foot summary').click(); assert.match(await page.locator('.geo-foot').textContent(), /equal altitude/);
  await page.locator('#watchMode').click(); await page.locator('#geoReplay').click();
  await page.waitForFunction(() => document.querySelector('#lesson').dataset.playing === 'true' && Number(document.querySelector('#lesson').dataset.playhead) < 2);
  await page.locator('#geoPlay').click();
  await page.emulateMedia({reducedMotion:'reduce'}); await page.locator('#exploreMode').click(); await page.locator('#heating').fill('70');
  const reduced = await scene(page).evaluate(el => el.outerHTML); await page.waitForTimeout(150);
  assert.equal(await scene(page).evaluate(el => el.outerHTML), reduced, 'Reduced motion has static arrows/particles');
  // Run every released recording end to end at rate 1. Exact decoded clip
  // durations handle MP3 encoder padding without inventing a second clock.
  await page.emulateMedia({reducedMotion:'no-preference'}); await page.locator('#watchMode').click();
  await seek(page, 0); await page.evaluate(() => { window.startedMedia = []; });
  await page.locator('#geoPlay').click();
  await page.waitForFunction(() => document.querySelector('#lesson').dataset.playing === 'true');
  const total = starts.at(-1);
  await page.waitForFunction(total => document.querySelector('#lesson').dataset.playing === 'false' && Number(document.querySelector('#lesson').dataset.playhead) >= total - .01, total, {timeout:Math.ceil(total*1000)+30000});
  const played = await page.evaluate(() => window.startedMedia);
  assert.deepEqual(played.map(item => new URL(item.url).pathname.split('/').at(-1)), ['equal.mp3','heating.mp3','aloft.mp3','surface.mp3','loop.mp3','explore.mp3']);
  assert.ok(played.every(item => item.rate === 1), 'Final-speed recordings are never accelerated twice');
  assert.equal(await page.locator('#geoBeats [aria-current=step]').getAttribute('data-beat'), 'explore');
  assert.deepEqual(errors, []);
  const missing = await browser.newPage();
  await missing.route('**/geography/audio/equal.mp3', route => route.fulfill({status:404,body:''}));
  await missing.goto(base + '/learn/?subject=geography'); await missing.locator('#geoPlay').click();
  await missing.waitForFunction(() => document.querySelector('#geoStatus').classList.contains('error'));
  assert.equal(await missing.locator('#lesson').getAttribute('data-playing'), 'false');
  await missing.locator('#exploreMode').click(); await missing.locator('#heating').fill('50');
  assert.equal(await scene(missing).getAttribute('data-heating'), '0.5000', 'Missing speech never blocks the experiment');
  // Denied playback stays visibly paused and Explore remains available.
  const denied = await browser.newPage();
  await denied.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Tap required', 'NotAllowedError')); });
  await denied.goto(base + '/learn/?subject=geography'); await denied.locator('#geoPlay').click();
  await denied.waitForFunction(() => document.querySelector('#geoStatus').classList.contains('error'));
  assert.equal(await denied.locator('#lesson').getAttribute('data-playing'), 'false');
  await denied.locator('#exploreMode').click(); await denied.locator('#heating').fill('80');
  assert.equal(await scene(denied).getAttribute('data-heating'), '0.8000');
  // Pending playback cannot resume audio after handing control to Explore.
  const late = await browser.newPage();
  await late.addInitScript(() => { const real = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function() { window.pendingPlay = true; window.lastMedia = this; return new Promise(resolve => { window.finishPlay = () => real.call(this).then(resolve); }); }; });
  await late.goto(base + '/learn/?subject=geography'); await late.locator('#geoPlay').click();
  await late.waitForFunction(() => window.pendingPlay); await late.locator('#exploreMode').click();
  await late.evaluate(() => window.finishPlay()); await late.waitForTimeout(100);
  assert.equal(await late.locator('#lesson').getAttribute('data-playing'), 'false');
  assert.equal(await late.evaluate(() => window.lastMedia.paused), true, 'Stale play completion cannot leave ghost narration');
  assert.equal(await scene(late).getAttribute('data-heating'), '0.0000');
  console.log(JSON.stringify({modelHandoff:true,realNarration:true,fullNarrationSeconds:total,recordingsPlayed:played.length,audioBoundary:true,pauseSeekReplay:true,viewports:viewports.length,reducedMotion:true,missingAudio:true,autoplayDenial:true,pendingPlayCancelled:true,errors}));
 } finally { await browser?.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
