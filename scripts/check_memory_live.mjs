// Use the city browser lock. NODE_PATH must include playwright-core.
// node scripts/check_memory_live.mjs http://localhost:5642/
// A new disk profile matters here. In a private context Cache Storage alone
// can consume over a gigabyte of browser memory during this walk.
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const url = new URL(process.argv[2]);
url.search = '?x=247&z=-208&clock=15';
const profile = mkdtempSync(join(tmpdir(), 'city-memory-'));
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'],
    viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2,
  });
  const page = context.pages()[0] ?? await context.newPage();
  if (process.env.STRICT) await page.addInitScript((await import(process.env.STRICT)).strict);
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype;
    const get = canvas.getContext;
    const sources = new Set();
    canvas.getContext = function (kind, ...args) {
      if (kind === '2d' && this.width === 2048 && this.height === 3072) sources.add(new WeakRef(this));
      return get.call(this, kind, ...args);
    };
    window.vehicleCanvasBytes = () => Array.from(sources).reduce((n, ref) => {
      const c = ref.deref();
      return n + (c ? 4 * c.width * c.height : 0);
    }, 0);
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // Includes dedicated worker messages. A single decoder warning can mean
  // a complete ground section was rebuilt during startup.
  context.on('console', message => {
    if (['warning', 'error'].includes(message.type())) errors.push(message.location().url + ' ' + message.text());
  });
  const browser = await context.browser().newBrowserCDPSession();
  const session = await context.newCDPSession(page);
  const measure = async (view) => {
    const { processInfo } = await browser.send('SystemInfo.getProcessInfo');
    const { usedSize, backingStorageSize } = await session.send('Runtime.getHeapUsage');
    let pss = 0;
    const clients = new Map();
    if (process.platform === 'linux') for (const { id, type } of processInfo) {
      try {
        const mem = readFileSync('/proc/' + id + '/smaps_rollup', 'utf8');
        for (const m of mem.matchAll(/^(?:Pss_Anon|Pss_Shmem|SwapPss):\s*(\d+)/gm)) pss += Number(m[1]) * 1024;
        if (type !== 'GPU') continue;
        const dir = '/proc/' + id + '/fdinfo';
        for (const fd of readdirSync(dir)) {
          try {
            const info = readFileSync(join(dir, fd), 'utf8');
            const key = info.match(/^drm-client-id:\s*(\d+)/m);
            const resident = info.match(/^drm-resident-system:\s*(\d+)\s*(KiB|MiB)?/m);
            if (key && resident) clients.set(key[1], +resident[1] * ({ KiB: 1024, MiB: 1048576 }[resident[2]] ?? 1));
          } catch { /* descriptor closed between reads */ }
        }
      } catch { /* a worker process may have exited */ }
    }
    const gpu = [...clients.values()].reduce((a, b) => a + b, 0);
    const state = await page.evaluate(() => {
      const { sections, renderer, stage } = window.__tinyWien;
      const budgets = {};
      for (const p of sections.pieces) if (p.state === 'here' || p.state === 'coming') {
        const k = p.section.work.kind;
        budgets[k] = (budgets[k] ?? 0) + p.note.bytes;
      }
      return { budgets, fine: sections.held, ...renderer.info.memory, programs: renderer.info.programs.length,
        shadows: stage.maps.size, glError: renderer.getContext().getError(), fat: window.__fat ?? [] };
    });
    console.log(view, JSON.stringify({ pss, gpu, usedSize, backingStorageSize, ...state }));
    assert.deepEqual(state.fat, []);
    assert.equal(state.glError, 0);
    assert.ok(state.shadows <= 5 && state.programs < 260 && state.textures < 280, 'shadow, program or texture budget');
    assert.ok(usedSize < 650e6 && backingStorageSize < 1050e6, 'page heap or backing store budget');
    if (view !== 'ready') assert.ok(state.fine <= 800e6, 'walking fine geometry budget');
  };
  await page.goto(url.href, { waitUntil: 'commit' });
  await page.waitForFunction(() => document.body?.dataset.ready === '1', null, { timeout: 90000 });
  await measure('ready');
  const visits = [
    ['haus', 131.67, -229.15, 36.62, 38.75, 15], ['night', 131.67, -229.15, 36.62, 38.75, 21],
    ['lugeck', 313.9, -439.6, 144.9, 28, 15], ['lichtensteg', 281.8, -464.8, 147, 32, 15],
    ['west', 168.4, -275.8, -55, 41, 14], ['ring', -263, 203, 41.8, 9, 14], ['goethe', -290.98, 308.67, -27.6, 18, 15],
    ['park', -401, 220, 25, 6, 15], ['railings', -395, 234, -33, 12, 15],
  ];
  for (const visit of visits) {
    await page.evaluate(([, x, z, az, pitch, hour]) => {
      const city = window.__tinyWien;
      city.setClock(hour);
      if (city.walk.on) city.setWalk(false);
      city.setWalk(true, x, z, az * Math.PI / 180);
      city.walk.pitch = pitch * Math.PI / 180;
    }, visit);
    await page.waitForTimeout(5000);
    await measure(visit[0]);
  }
  // The day route should have released both 3D lamp textures. Jump back
  // across twilight and make sure the second bake binds both before fading in.
  assert.deepEqual(await page.evaluate(() => {
    const { G } = window.__tinyWien;
    return [G.gLampOn.value, !!G.gLamps.value, !!G.gLampDir.value];
  }), [0, false, false]);
  await page.evaluate(() => window.__tinyWien.setClock(21));
  await page.waitForFunction(() => {
    const { G, renderer } = window.__tinyWien;
    return G.gLampOn.value > 0 && G.gLampMix.value === 1 &&
      [G.gLamps.value, G.gLampDir.value].every(t => t && renderer.properties.get(t).__webglTexture);
  }, null, { timeout: 15000 });
  await measure('night-again');
  assert.equal(await page.evaluate(() => window.vehicleCanvasBytes()), 0, 'vehicle panels still hold the source canvases');
  assert.deepEqual(errors, []);
} finally {
  try { await context?.close(); } finally { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); }
}
