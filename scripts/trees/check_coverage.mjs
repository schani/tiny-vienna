/**
 * Orthographic tree check. Run from the project root with playwright-core
 * on NODE_PATH, e.g. node scripts/trees/check_coverage.mjs result.json [baseline.json].
 * No server or city build. Only the packed tree assets are loaded.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { buildSync } from 'esbuild';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const [out, baseline] = process.argv.slice(2);
const models = JSON.parse(readFileSync('src/geometry/flora/models.json')).models;
const bundle = (file) => buildSync({ entryPoints: [file], bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const main = bundle('scripts/trees/coverage.ts'), worker = bundle('src/geometry/flora/flora.worker.ts');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', headless: true, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
const rows = [];
try {
  const page = await browser.newPage({ viewport: { width: 700, height: 700 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.error(e.message));
  page.on('console', (msg) => { if (msg.type() === 'error') console.error(msg.text().slice(0, 500)); });
  await page.route('**/*', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<script type="module" src="/main.js"></script>' });
    if (path === '/main.js' || path === '/flora.worker.ts') return route.fulfill({ contentType: 'text/javascript', body: path === '/main.js' ? main : worker });
    if (path.startsWith('/data/trees/')) return route.fulfill({ path: 'public' + path, contentType: 'application/octet-stream' });
    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.waitForFunction(() => window.measure || window.error);
  const error = await page.evaluate(() => window.error);
  if (error) throw new Error(error);
  for (const [index, model] of models.entries()) {
    const samples = await page.evaluate((id) => [12, 25, 50, 100, 200, 400, 800].map((d) => window.measure(id, d)), index);
    const changes = await page.evaluate((id) => [6, 60, 260].map((at) => ({
      at, before: window.measure(id, 12, at, -1), after: window.measure(id, 12, at, 1),
    })), index);
    rows.push({ index, kind: model.kind, samples, changes });
  }
} finally {
  await browser.close();
}
if (out) writeFileSync(out, JSON.stringify(rows, null, 2));
const original = baseline && JSON.parse(readFileSync(baseline));
let failed = 0, jumps = 0, means = 0;
const keys = ['area', 'width', 'height', 'green'];
for (const { index, kind, samples, changes } of rows) {
  const first = samples[0];
  for (const [k, s] of samples.entries()) {
    const issues = [];
    for (const key of keys) {
      const ratio = s[key] / first[key];
      const size = key === 'width' || key === 'height';
      const limit = size ? Math.max(0.08, 1 / (first[key] * s.ppm)) : s.distance > 200 ? 0.25 : 0.15;
      if (!(Math.abs(ratio - 1) <= limit)) issues.push(key + ' ' + ratio.toFixed(3));
    }
    if (original && s.triangles > original[index].samples[k].triangles * 1.1) issues.push('triangle budget');
    if (issues.length) {
      console.warn('warning', index, kind, s.distance, issues.join(', '));
      failed++;
    }
  }
  for (const { at, before, after } of changes) {
    const area = after.area / before.area, green = after.green / before.green;
    if (!(Math.abs(area - 1) <= 0.03 && Math.abs(green - 1) <= 0.02)) {
      console.log(index, kind, 'stage', at, 'area', area, 'green', green);
      jumps++;
    }
  }
}
for (const [k, { distance }] of rows[0].samples.entries()) {
  const ratios = keys.map((key) => rows.reduce((sum, r) => sum + r.samples[k][key] / r.samples[0][key], 0) / rows.length);
  console.log(distance, 'm mean area/width/height/green', ratios.map((n) => n.toFixed(3)).join(' '));
  // Compare at whole percentage point precision across raster phases.
  if (!ratios.every((r) => Math.round(Math.abs(r - 1) * 100) <= 5)) means++;
}
console.log(rows.length, 'models,', failed, 'views,', means, 'means and', jumps, 'switches outside tolerance');
if (means || jumps) process.exitCode = 1;
