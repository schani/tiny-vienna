/**
 * Pictures of trees, without the city around them. Needs a dev server (`npx vite --port 5420`).
 *   node lab/trees.mjs out-dir views.json [name …]     views.json: { "name": View, … }, see lab/trees.ts; "w", "h" in a view set the picture's size, "frames" makes a film of so many pictures of 1/30 s each
 * PAGE: another lab, such as people or people?parties. LAB: address of the server. PLAYWRIGHT: folder with node_modules/playwright-core. CHROMIUM: browser. TIME=1 also measures milliseconds a frame.
 */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
if (process.platform === 'linux' && execSync('journalctl -k -b --no-pager 2>/dev/null | grep -c fail-stop || true').toString().trim() > '0') throw new Error('the GPU has stopped in this boot: reboot first');
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright-core');
const [dir, file, ...only] = process.argv.slice(2);
const views = JSON.parse(readFileSync(file, 'utf8'));
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('PAGE ERROR', e.stack ?? e.message));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|favicon/.test(m.text()) && console.error(m.type(), m.text().slice(0, 1500)));
  await page.goto(`${process.env.LAB ?? 'http://localhost:5420'}/lab/${(process.env.PAGE ?? 'trees').replace(/(?=\?)|$/, '.html')}`);
  await page.waitForFunction(() => document.body.dataset.ready, null, { timeout: 60000 });
  for (const [name, view] of Object.entries(views)) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    await page.setViewportSize({ width: view.w ?? 1000, height: view.h ?? 700 });
    if (view.frames) {
      mkdirSync(`${dir}/${name}`, { recursive: true });
      for (let i = 0; i < view.frames; i++) {
        await page.evaluate((v) => window.look(v), { ...view, time: (view.time ?? 0) + i / 30 });
        await page.screenshot({ path: `${dir}/${name}/${String(i).padStart(4, '0')}.jpg`, quality: 92 });
      }
      console.log(name, view.frames, 'pictures');
      continue;
    }
    console.log(name, JSON.stringify(await page.evaluate((v) => window.look(v), view)), process.env.TIME ? `${(await page.evaluate((v) => window.time(v), view)).toFixed(1)} ms` : '');
    await page.screenshot({ path: `${dir}/${name}.png` });
  }
} finally {
  await browser.close();
}
