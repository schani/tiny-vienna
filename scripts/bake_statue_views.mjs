/**
 * Best tour view per statue → public/data/statue-views.json as {id: [azimuth, elevation]} in degrees.
 * Renders each statue in the finished city from many bearings and counts how much of it shows, so roofs,
 * lamps and neighbouring statues count too. Needs `npm run dev`; rerun after moving anything near a statue.
 *   node scripts/bake_statue_views.mjs [id … | new]     new: those without a view; COUNT=12 at most so many in one go
 * URL: the running site; PLAYWRIGHT: a folder that has playwright-core; CHROMIUM: the browser. One browser only: several at once can hang the graphics driver.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '../..');
const file = join(root, 'public/data/statue-views.json');
const all = JSON.parse(readFileSync(join(root, 'public/data/statues.json'), 'utf8')).filter((r) => !r.fixed).map((r) => r.id);
const views = JSON.parse(readFileSync(file, 'utf8'));
const asked = process.argv.slice(2);
const ids = (asked[0] === 'new' ? all.filter((id) => !views[id]) : asked.length ? asked : all).slice(0, Number(process.env.COUNT ?? Infinity));

const inPage = async (ids) => {
  const { controller, cutaway, data, scene, renderer, pipeline } = window.__tinyWien;
  const THREE = await import('/node_modules/three/build/three.module.js');
  const recs = (await (await fetch('/data/statues.json')).json()).filter((r) => !r.fixed);
  const group = scene.getObjectByName('statues');
  const W = 450, H = 300;
  const target = new THREE.WebGLRenderTarget(W, H);
  const flat = new THREE.MeshBasicMaterial({ color: 0xff00ff, toneMapped: false, side: 2, fog: false });
  const buf = new Uint8Array(W * H * 4);
  const count = () => {
    renderer.setRenderTarget(target);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.render(scene, controller.camera);
    renderer.readRenderTargetPixels(target, 0, 0, W, H, buf);
    renderer.setRenderTarget(null);
    let n = 0;
    for (let i = 0; i < buf.length; i += 4) if (buf[i] > 200 && buf[i + 1] < 60 && buf[i + 2] > 200) n++;
    return n;
  };
  renderer.shadowMap.autoUpdate = false;
  scene.getObjectByName('living').visible = false;
  scene.getObjectByName('trees').visible = false;
  const out = {};
  document.getElementById('btn-statues').click();
  for (let i = 0; i < recs.length; i++) {
    const r = recs[i];
    if (i) document.getElementById('tour-next').click();
    if (!ids.includes(r.id)) continue;
    for (let s = 0; s < 80; s++) controller.update(0.05);
    // until the houses around stand and its fine shape is there
    for (let k = 0; k < 60 && !(k > 6 && window.__tinyWien.sections.fine); k++) await new Promise((f) => setTimeout(f, 100));
    const g = group.getObjectByName(r.id);
    if (!g?.children.length) continue;
    const { x, y, z } = controller.target;
    const front = 180 - r.facing;
    let best = null;
    for (const el of [23, 32, 42, 54, 64])
      for (const off of r.close ? [-14, 14] : [-28, 28, -14, 14, 0, -42, 42, -56, 56, -70, 70]) {
        controller.flyTo(x, z, controller.zoom, front + off, y, el);
        for (let s = 0; s < 40; s++) controller.update(0.05);
        cutaway.update(9, controller.view);
        await new Promise(requestAnimationFrame);
        const meshes = g.children.filter((m) => m.visible);
        const mats = meshes.map((m) => m.material);
        meshes.forEach((m) => (m.material = flat));
        const seen = count();
        const shown = [scene, group].map((o) => o.children.map((c) => c.visible));
        scene.children.forEach((c) => (c.visible = c === group));
        group.children.forEach((c) => (c.visible = c === g));
        const { background, fog } = scene;
        scene.background = scene.fog = null;
        const total = count();
        Object.assign(scene, { background, fog });
        [scene, group].forEach((o, k) => o.children.forEach((c, j) => (c.visible = shown[k][j])));
        meshes.forEach((m, k) => (m.material = mats[k]));
        const cut = data.buildings.filter((_, b) => cutaway.isFlat(b)).length;
        const visible = seen / Math.max(1, total);
        const score = visible - ((Math.abs(off) - 28) / 60) ** 2 * 0.08 - (el - 23) * 0.004 - Math.min(0.08, cut * 0.01);
        if (!best || score > best.score) best = { score, visible, view: [front + off, el] };
      }
    out[r.id] = [best.view, +best.visible.toFixed(2)];
  }
  return out;
};

const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
page.on('pageerror', (e) => console.error(e.message));
await page.goto(process.env.URL ?? 'http://localhost:5173/', { waitUntil: 'commit' });
await page.waitForFunction(() => document.body?.dataset.ready === '1', null, { timeout: 90000 });
const found = await page.evaluate(`(${inPage})(${JSON.stringify(ids)})`);
await browser.close();
for (const id of all) if (found[id]) views[id] = found[id][0];
writeFileSync(file, `${JSON.stringify(views)}\n`);
for (const [id, [view, visible]] of Object.entries(found)) if (visible < 0.9) console.log(id, view.join('° '), visible);
console.log(`${Object.keys(found).length} views`);
