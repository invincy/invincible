const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const output = path.join(root, '.test-output/reminders-responsive');
const css = file => fs.readFileSync(path.join(root, file), 'utf8');
const card = (title, expanded = false) => `<div class="reminder-wrap"><article class="reminder-card${expanded ? ' expanded' : ''}"><time class="time"><span class="overdue-date">Wednesday, 30 Sep</span>9:00 am</time><div class="copy"><strong>${title}</strong><div class="meta"><span class="repeat">↻ Daily</span></div></div><button class="complete-button" aria-label="Mark done">✓</button><button class="expand" aria-label="Reminder details">⌄</button><div class="details"><button>Edit</button><button>Snooze 1h</button><button>Delete</button></div></article></div>`;
const markup = `<div class="react-app-shell"><header class="react-topbar"><nav class="react-desktop-nav"></nav></header><main><div class="reminder-shell"><header class="page-head"><div><span class="date-line">Wednesday, 10 November</span><h1>Reminders</h1><p>0 things left</p><p class="sync-status cloud">Cloud synced</p></div><div class="reminder-page-actions"><button class="notify-button" aria-label="Enable notifications"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg></button><button class="fab" aria-label="Add reminder" title="Add reminder">+</button></div></header><div class="reminder-skeletons" role="status"><span></span><span></span><span></span></div><div class="space-panels" tabindex="0" aria-label="Reminder panels"><section class="space-panel" aria-label="Overdue reminders"><section class="overdue-block"><div class="section-heading"><span>Overdue</span><b>2</b></div><div class="reminder-list">${card('A very long reminder '.repeat(7), true)}${card('Another overdue reminder')}</div></section></section><div class="space-panel"><div class="section-heading"><span>Today</span><b>0</b></div><section class="reminder-list today-list"></section><section class="anytime-reminders"><div class="section-heading"><span>Anytime</span><b>0</b></div><div class="reminder-list"></div><p>No unscheduled reminders.</p></section><section class="empty-state"><span>✓</span><h2>Nothing scheduled today</h2><p>Your overdue reminders are listed above.</p></section></div><section class="upcoming-block space-panel"><div class="section-heading"><span>Upcoming</span><b>3</b></div><div class="upcoming-list"><section class="date-group"><h3>Tomorrow</h3>${card('A'.repeat(160))}${card('Another future reminder')}${card('Last future reminder')}</section></div></section></div></div></main><div class="invincible-ai-dock"><button class="ai-dock-avatar ai-orb" aria-label="AI assistant"></button></div><nav class="react-mobile-tabs" aria-label="Primary navigation"></nav></div>`;

(async () => {
 fs.mkdirSync(output, {recursive:true});
 const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_EXECUTABLE || undefined, args:['--no-sandbox']});
 try {
  const page = await browser.newPage();
  await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><body class="reminders-page">${markup}</body>`);
  await page.addStyleTag({content:css('reminders/reminders.css')});
  await page.addStyleTag({content:css('shared/spatial-workspace.css')});
  await page.addStyleTag({content:css('react/src/app-shell.css').replace('@import "../../shared/app-theme.css";', '')});
  await page.addStyleTag({content:css('react/src/features/invincible-ai/invincible-ai-dock.css')});
  for (const [width, height] of [[320,568],[360,640],[393,852],[700,900],[960,540],[1280,720],[1920,1080]]) {
   await page.setViewportSize({width,height});
   await page.evaluate(() => window.scrollTo(0,0));
   const state = await page.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    const shell = box('.reminder-shell'), header = box('.page-head'), fab = box('.fab'), ai = box('.ai-dock-avatar');
    const cards = [...document.querySelectorAll('.overdue-block .reminder-wrap')].map(el => el.getBoundingClientRect());
    const panels = [...document.querySelectorAll('.reminder-shell .space-panels > .space-panel')].map(el => el.getBoundingClientRect());
    const expanded = box('.details button');
    const point = document.elementFromPoint(fab.x + fab.width/2, fab.y + fab.height/2);
    return {scrollWidth:document.documentElement.scrollWidth, shellWidth:shell.width, header:{top:header.top,bottom:header.bottom}, fab:{left:fab.left,right:fab.right,top:fab.top,bottom:fab.bottom,position:getComputedStyle(document.querySelector('.fab')).position}, ai:{left:ai.left,right:ai.right,top:ai.top,bottom:ai.bottom}, cards:cards.map(r => ({left:r.left,top:r.top,width:r.width})),panels:panels.map(r=>({left:r.left,top:r.top,width:r.width})), expandedWidth:expanded.width, fabHit:!!point?.closest('.fab')};
   });
   assert.ok(state.scrollWidth <= width + 1, `${width}: horizontal overflow ${state.scrollWidth}`);
   assert.ok(state.shellWidth >= Math.min(width,1600) - 1, `${width}: workspace too narrow`);
   assert.ok(state.fab.right <= state.ai.left || state.ai.right <= state.fab.left || state.fab.bottom <= state.ai.top || state.ai.bottom <= state.fab.top, `${width}: add and AI buttons overlap`);
   assert.ok(state.fabHit, `${width}: add button is obscured`);
   assert.ok(state.expandedWidth >= 44, `${width}: expanded action is too narrow`);
   assert.equal(state.fab.position,'static',`${width}: Add stays in the page header`);
   assert.ok(state.fab.top>=state.header.top&&state.fab.bottom<=state.header.bottom&&state.fab.bottom<state.panels[0].top,`${width}: Add stays above reminder cards`);
   assert.ok(state.cards[1].top > state.cards[0].top && Math.abs(state.cards[1].left-state.cards[0].left)<1, `${width}: reminders within a panel should stay in one vertical scan path`);
   if (width > 900) assert.ok(Math.abs(state.panels[0].top - state.panels[1].top) < 1 && Math.abs(state.panels[1].top - state.panels[2].top) < 1 && state.panels[0].left < state.panels[1].left && state.panels[1].left < state.panels[2].left, `${width}: desktop workspace should show three aligned panels`);
   else assert.ok(state.panels[1].top > state.panels[0].top && state.panels[2].top > state.panels[1].top, `${width}: panels should use the vertical mobile flow`);
   if(width===393||width===1280){const skeleton=page.locator('.reminder-skeletons');if(await skeleton.count())await skeleton.evaluate(node=>node.remove());await page.screenshot({path:path.join(output,`reminders-${width}.png`)});}
   const lastReminder=page.locator('.date-group .reminder-wrap').last();await lastReminder.scrollIntoViewIfNeeded();
   assert.ok(await lastReminder.evaluate(node=>{const rect=node.getBoundingClientRect();return rect.top>=0&&rect.bottom<=innerHeight}), `${width}: the last upcoming reminder remains reachable`);
   assert.equal(await page.locator('.empty-state h2').textContent(), 'Nothing scheduled today');
  }
  console.log('Reminders: three-panel desktop, vertical mobile flow, settled add-action placement and all responsive states passed.');
 } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
