// Opens the page by link right in front of the cathedral and looks at the very frame in which the loading screen goes:
// the cathedral must stand in it. Version 104 showed its statues hanging in the air for seconds, and no console error said so.
// All houses in view must stand as well: in the first trial of 105 one was a bare block for some seconds.
// Usage: node scripts/check_link_start.mjs <url> [folder for pictures]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? '/home/schani/Work/neon-shoal/')('playwright-core');
const url = process.argv[2], out = process.argv[3];
const places = process.env.PLACES ? JSON.parse(process.env.PLACES) : { west: '?x=166.5&z=-267&az=-55&walk&clock=14', south: '?x=232&z=-236&az=10&walk&clock=14' };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
let bad = 0;
try {
  for (const [name, link] of Object.entries(places)) {
    const c = await b.newContext({ viewport: { width: 1100, height: 700 } }), p = await c.newPage(), said = [];
    p.on('console', (m) => /error/.test(m.type()) && said.push(m.text().slice(0, 200)));
    p.on('pageerror', (e) => said.push(e.message));
    // MBIT=60: as slow as over the network, a local server hides what comes late
    if (process.env.MBIT) { const cdp = await c.newCDPSession(p), v = (+process.env.MBIT * 1e6) / 8; await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 30, downloadThroughput: v, uploadThroughput: v }); }
    // the walls come LATE seconds later than all the rest: on a fast machine the fault shows only then
    const late = +(process.env.LATE ?? 8) * 1000;
    if (late) await p.route(/dom-out\/.*\.twg/, async (r) => { await new Promise((f) => setTimeout(f, late)); await r.continue(); });
    await p.addInitScript(() => {
      const t0 = performance.now(), look = () => {
        const T = window.__tinyWien, f = T?.stage?.facade ?? T?.facade;
        if (document.body && !document.body.classList.contains('loading') && T?.walk?.on) { window.__start = { after: Math.round(performance.now() - t0), facade: f?.state ?? 'unknown', houses: T.sections.stands() }; return; }
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await p.goto(url + link, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__start, null, { timeout: 85000 });
    const s = await p.evaluate(() => window.__start), ok = s.facade === 'ready' && s.houses && !said.length;
    if (out) await p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 80 });
    console.log(ok ? 'ok   ' : 'FAULT', name, JSON.stringify(s), [...new Set(said)].join(' | '));
    if (!ok) bad++;
    await c.close();
  }
} finally { await b.close(); }
process.exit(bad ? 1 : 0);
