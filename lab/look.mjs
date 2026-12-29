/**
 * Pictures of one landmark, without the city around it. Needs a dev server (`npx vite --port 5400`).
 *   node lab/look.mjs "key=parlament" out-dir name:az=200,el=20,r=150 close:from=1/2/3,to=4/5/6,fov=30,plain=1 night:az=120,el=8,night=1
 * az: compass direction one looks from; to: point looked at (x/y/z on the map, street at y 0.2); sun=azimuth/height; w, h: picture size.
 * Prints build time, triangles, extent, and records within the extent that the landmark does not replace.
 * LAB: address of the server. PLAYWRIGHT: folder with node_modules/playwright-core. CHROMIUM: browser.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright-core');
const [query, dir, ...views] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  page.on('pageerror', (e) => console.error('PAGE ERROR', e.stack ?? e.message));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|404/.test(m.text()) && console.error(m.type(), m.text().slice(0, 600)));
  await page.goto(`${process.env.LAB ?? 'http://localhost:5400'}/lab/landmark.html?${query}`);
  await page.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 });
  console.log(JSON.stringify(await page.evaluate(() => window.facts), null, 1));
  for (const v of views) {
    const [name, spec = ''] = v.split(/:(.*)/s);
    const view = Object.fromEntries(spec.split(',').filter(Boolean).map((p) => {
      const [k, x] = p.split('=');
      return [k, ['from', 'to', 'sun'].includes(k) ? x.split('/').map(Number) : ['night', 'plain'].includes(k) ? x !== '0' : Number(x)];
    }));
    await page.setViewportSize({ width: view.w ?? 1400, height: view.h ?? 900 });
    await page.evaluate((o) => window.look(o), view);
    await page.screenshot({ path: `${dir}/${name}.png` });
  }
  console.log(views.length, 'pictures in', dir);
} finally {
  await browser.close();
}
