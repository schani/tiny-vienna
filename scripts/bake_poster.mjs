// The opening view as a picture, shown while the city is being built: node scripts/bake_poster.mjs <url of the running site> <out.png>
// Then: cwebp or ffmpeg to public/poster.webp. 1600 x 1000 metres of the screen's plane, see src/poster.ts.
// PLAYWRIGHT: a folder that has playwright-core; CHROMIUM: the browser.
import { createRequire } from 'module';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright-core');
const [url, out] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1200 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.log(e.message));
await page.goto(`${url}?x=60&z=-45&az=-38&el=34&zoom=${660 / 1000}`);
await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 60000 });
await page.addStyleTag({ content: 'body > :not(#canvas-wrap){visibility:hidden!important}' });
await page.evaluate(() => {
  const { controller } = window.__tinyWien;
  controller.goal.target.y = controller.current.target.y = 0;
  controller.aimed = true;
});
await page.waitForTimeout(12000);
console.log(await page.evaluate(() => JSON.stringify(window.__tinyWien.controller.view)));
await page.screenshot({ path: out });
await browser.close();
