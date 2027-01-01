// node scripts/check_dark_pixels.mjs http://localhost:5608 [id substring]
// Production build, one sample, before FXAA and motion blur. The city
// substitute and the streamed cathedral are separate controls. Counts
// include real recesses, windows and the street in front of each building.
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

function count(pixels, w, h) {
  const Y = new Float32Array(w * h);
  for (let i = 0; i < Y.length; i++) Y[i] = 0.2126 * pixels[4*i] + 0.7152 * pixels[4*i+1] + 0.0722 * pixels[4*i+2];
  let dark = 0, black = 0;
  for (let y = 1; y < h-1; y++) for (let x = 1; x < w-1; x++) {
    const i = w*y + x, l = Y[i];
    if (l >= 64) continue;
    const mean = (Y[i-w-1] + Y[i-w] + Y[i-w+1] + Y[i-1] + Y[i+1] + Y[i+w-1] + Y[i+w] + Y[i+w+1]) / 8;
    if (mean > 60 && 4*l < mean) {
      dark++;
      if (l < 3) black++;
    }
  }
  return { dark, black };
}
const test = new Uint8Array(4 * 9).fill(160);
for (const [v, dark, black] of [[0,1,1], [39,1,0], [40,0,0], [160,0,0]]) {
  test.fill(v, 16, 20);
  assert.deepEqual(count(test, 3, 3), { dark, black });
}
if (process.argv[2] === '--self-test') process.exit(0);
const { chromium } = createRequire(import.meta.url)('playwright-core');
const dir = mkdtempSync(join(tmpdir(), 'dark-pixels-'));
const browser = await chromium.launchPersistentContext(dir, {
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'],
  viewport: { width: 440, height: 300 }, deviceScaleFactor: 2,
});
try {
  const page = browser.pages()[0];
  page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await page.goto(process.argv[2].replace(/\/$/, '') + '/?x=212&z=-270&zoom=3', { waitUntil: 'commit' });
  await page.waitForFunction(() => document.body?.dataset.ready === '1', null, { timeout: 90000 });
  await page.evaluate('window.countDark = ' + count.toString());
  const views = await page.evaluate(filter => {
    const T = __tinyWien, { walk, facade, pipeline, sections } = T;
    T.setSeason('summer'); T.setWeather('clear'); T.setClock(15);
    const resize = pipeline.resize.bind(pipeline);
    window.gridFor = big => resize(big ? 1230 : innerWidth, big ? 840 : innerHeight, 2, 0);
    window.gridFor(false);
    Object.defineProperty(facade, 'ready', { get() { return this.state === 'ready' && !window.city; } });
    pipeline.resize = () => {};
    facade.coarser = () => true;
    if (pipeline.grid.samples !== 1) throw Error('expected a single sample');
    const update = walk.update.bind(walk);
    walk.update = dt => {
      update(dt);
      const v = window.pose, c = walk.camera;
      if (!v) return;
      c.position.set(v.x + v.shift, v.height, v.z);
      c.fov = v.fov;
      c.lookAt(v.tx, v.ty, v.tz);
      c.updateProjectionMatrix();
      c.updateMatrixWorld();
    };
    const draw = facade.render.bind(facade);
    facade.render = (...args) => {
      const s = facade.self.samples;
      if (!s.single) {
        const next = s.next.bind(s);
        s.single = true;
        s.next = (...params) => {
          const q = next(...params);
          q.jitter.set(0, 0);
          return { ...q, fresh: 1, moved: false, capture: false, settled: false, phase: 0 };
        };
      }
      return draw(...args);
    };
    const list = sections.list.filter(s => s.work.kind === 'landmark' && s.work.id.includes(filter));
    list.sort((a, b) => a.x - b.x || a.z - b.z);
    const views = list.map(({ work, x, z, reach }) => ({ id: work.id, x, z, reach }));
    const dom = views.find(v => v.id.startsWith('stephansdom/'));
    if (dom) {
      const pos = (l, t) => [219.8 + 0.81915*l - 0.57358*t, -275.4 + 0.57358*l + 0.81915*t];
      const [x, z] = pos(-58, 58), [tx, tz] = pos(-9.1, 12.8);
      const probes = [19.25, 15].flatMap(hour => [true, false].map(city => ({ ...dom, x, z, tx, tz, hour, city })));
      views.unshift(...probes);
    }
    return views;
  }, process.argv[3] ?? '');
  if (!views.length) throw Error('no matching landmark');
  const rows = [];
  for (const v of views) {
    const row = await page.evaluate(async v => {
      const T = __tinyWien, { sections, walk, renderer, pipeline, facade } = T;
      const frame = () => new Promise(r => requestAnimationFrame(r));
      const s = sections.list.find(o => o.work.id === v.id);
      const d = Math.max(12, v.reach * 1.65);
      if (window.big !== !!v.hour) {
        window.big = !!v.hour;
        window.gridFor(window.big);
      }
      window.city = !!v.city;
      if (v.hour) T.setClock(v.hour);
      const x = v.hour ? v.x : v.x - d * 0.62, z = v.hour ? v.z : v.z + d * 0.785;
      const yaw = Math.atan2(x - (v.tx ?? v.x), z - (v.tz ?? v.z));
      if (!walk.on) {
        T.setWalk(true, x, z, yaw);
        const start = performance.now();
        while (!walk.on && performance.now()-start < 10000) await frame();
      } else if (!walk.enter(x, z, yaw)) throw Error('cannot enter ' + v.id);
      if (!walk.on) throw Error('walk unavailable');
      const base = walk.at.y;
      window.pose = v.hour ? { x, z, height: base + 9.68, tx: v.tx, ty: base + 21.38, tz: v.tz, shift: 0, fov: 104 } : { x, z, height: base + d * 0.58 + 6, tx: v.x, ty: base + Math.min(22, d * 0.27), tz: v.z, shift: 0, fov: 68 };
      const start = performance.now();
      while (!sections.arrived.has(s) && !sections.failed.has(s) && performance.now() - start < 15000) await frame();
      if (!sections.arrived.has(s)) throw Error('landmark missing ' + v.id);
      if (v.hour && !v.city) {
        while (!facade.ready && performance.now() - start < 60000) await frame();
        if (!facade.ready) throw Error('cathedral failed to load');
      }
      // SW crop excludes the crowd. Read bottom-up from the WebGL target.
      if (v.hour && (pipeline.grid.w !== 2460 || pipeline.grid.h !== 1680)) throw Error('wrong SW resolution');
      const [x0, y0, w, h] = v.hour ? [930, 796, 657, 674] : [0, 0, pipeline.grid.w, pipeline.grid.h];
      const pixels = new Uint8Array(w * h * 4);
      const read = async shift => {
        window.pose.shift = shift;
        await frame();
        if (Math.abs(walk.camera.position.x - x - shift) > 1e-4) await frame();
        if (Math.abs(walk.camera.position.x - x - shift) > 1e-4 || Math.abs(walk.camera.position.z - z) > 1e-4) {
          throw Error('camera missed ' + v.id);
        }
        renderer.readRenderTargetPixels(pipeline.pictureTarget, x0, y0, w, h, pixels);
        if (!pixels.some((value, i) => i%4 !== 3 && value > 0)) throw Error('blank target at ' + v.id);
        if (renderer.getContext().getError()) throw Error('GL error at ' + v.id);
        return window.countDark(pixels, w, h);
      };
      await frame();
      const still = await read(0), left = await read(-0.045), right = await read(0.045);
      return { id: v.hour ? 'SW ' + v.hour + (v.city ? ' city' : ' detail') : v.id, still: still.dark, moving: Math.max(left.dark, right.dark), black: Math.max(still.black, left.black, right.black), facade: facade.ready };
    }, v);
    rows.push(row);
    console.log(JSON.stringify(row));
  }
  console.table(rows.sort((a,b) => Math.max(b.still,b.moving)-Math.max(a.still,a.moving)).slice(0,15));
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
