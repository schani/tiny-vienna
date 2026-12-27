// Fails if a fountain in view loses its water: steps frames 1/15 s apart while the view stands still, pans, zooms and turns,
// draws each one with and without the fountains' water, and counts the pixels that differ.
// `covered`: frames of the turn in which the water is drawn, but a building stands in front of it.
// node scripts/water_test.mjs [url] [frames] [id ...]   needs the dev server
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url = 'http://localhost:5173', frames = '200', ...only] = process.argv.slice(2);

const clock = () => {
  const raf = window.requestAnimationFrame.bind(window);
  let now = 0, waiting = [], held = false;
  window.requestAnimationFrame = (f) => (held ? (waiting.push(f), 0) : raf((n) => (held ? waiting.push(f) : f(n))));
  window.hold = () => { if (!held) [now, held] = [performance.now(), true]; };
  window.release = () => { held = false; for (const f of waiting.splice(0)) raf(f); };
  /** one frame `ms` later; what `after` returns is read before the picture is handed over */
  window.step = (ms, after) => new Promise((done) => raf(() => { now += ms; for (const f of waiting.splice(0)) f(now); done(after?.()); }));
};

const measure = async (r, level, steps) => {
  const w = window.__tinyWien, W = 450, H = 300;
  const water = w.scene.getObjectByName('fountains').children.map((o) => o.material);
  const show = (on) => water.forEach((m) => (m.visible = on));
  const g = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d', { willReadFrequently: true });
  const read = () => { g.drawImage(w.renderer.domElement, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
  // the statue tour brings it into view and cuts away what hides it
  release();
  document.getElementById('btn-statues').click();
  for (let i = 0; i < 300 && (w.cutaway.focus?.x !== r.x || w.cutaway.focus.z !== r.z); i++) document.getElementById('tour-next').click();
  const shape = w.scene.getObjectByName(r.id), y = shape.position.y + level;
  const { x, z } = w.controller.goal.target, { zoom, azimuth, elevation } = w.controller.goal, deg = 180 / Math.PI;
  const go = (dx, by, turn) => { w.controller.flyTo(x + dx, z, zoom * by, azimuth * deg + turn, y, elevation * deg); for (let i = 0; i < 60; i++) w.controller.update(0.05); };
  w.controller.covered.left = 0;
  go(0, 1, 0);
  for (let i = 0; i < 900 && shape.children.length < 2; i++) await new Promise((f) => setTimeout(f, 100));
  await new Promise((f) => setTimeout(f, 500));
  hold();
  for (let i = 0; i < 25; i++) await step(50, () => i % 8 || w.stage.finish());
  const count = (off, on, back) => {
    const far = (p, q) => Math.abs(on[q] - p[q]) + Math.abs(on[q + 1] - p[q + 1]) + Math.abs(on[q + 2] - p[q + 2]) > 18;
    let n = 0;
    for (let q = 0; q < on.length; q += 4) if (far(off, q) && far(back, q)) n++;
    return n;
  };
  const counts = [], drawn = [], part = Math.ceil(steps / 4);
  for (let i = 0; i < steps; i++) {
    const s = (i % part) / part, wave = Math.sin(s * 2 * Math.PI), k = Math.floor(i / part), size = k === 2 ? Math.exp(1.1 * wave) : 1;
    if (k) go(k === 1 ? wave * 1.5 : 0, size, k === 3 ? (w.cutaway.focus.keep < 0 ? 60 : 25) * wave : 0);
    await step(1000 / 15);
    show(false);
    const before = await step(0, read);
    show(true);
    const wet = await step(0, read);
    show(false);
    const after = await step(0, read);
    show(true);
    water.forEach((m) => (m.depthTest = false));
    const bare = await step(0, read);
    water.forEach((m) => (m.depthTest = true));
    counts.push(Math.round(count(before, wet, after) / Math.min(1, size * size)));
    drawn.push(count(before, bare, after));
  }
  return [counts, drawn];
};

const profile = mkdtempSync(join(tmpdir(), 'water-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--ignore-gpu-blocklist', `--user-data-dir=${profile}`, '--no-first-run', '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const quit = (code) => { chrome.once('exit', () => { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); process.exit(code); }); chrome.kill(); };
for (const e of ['SIGTERM', 'SIGINT', 'uncaughtException']) process.on(e, (m) => { console.error(m); quit(1); });
const port = await new Promise((r) => { let s = ''; chrome.stderr.on('data', (d) => { const m = (s += d).match(/127\.0\.0\.1:(\d+)/); if (m) r(m[1]); }); });
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const open = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); open.get(m.id)?.(m.result); };
const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
  return r.result.value;
};

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${clock})()` });
await send('Page.navigate', { url });
await ev(`new Promise((r) => { const t = () => (document.body?.dataset.ready ? r(1) : setTimeout(t, 100)); t(); })`);

const [records, basins] = await ev(`Promise.all([fetch('data/statues.json').then((r) => r.json()), import('/src/geometry/scenes/basins.json?import').then((m) => m.default)])`);
let bad = 0;
for (const r of records.filter((s) => (only.length ? only.includes(s.id) : basins[s.id] && s.id !== 'ister'))) {
  const [n, drawn] = await ev(`(${measure})(${JSON.stringify(r)}, ${basins[r.id][0][0]}, ${+frames})`);
  const part = Math.ceil(n.length / 4);
  const middle = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
  const low = n.flatMap((c, i) => (c < 15 || c < middle(n.slice(Math.max(0, i - 4), i + 5)) / 4 ? [i] : []));
  const lost = low.filter((i) => i < 3 * part || drawn[i] < 15);
  if (lost.length) bad++;
  console.log(lost.length ? 'LOST' : 'ok  ', r.id, ['still', 'pan', 'zoom', 'turn'].map((k, i) => { const l = n.slice(i * part, i * part + part); return `${k} ${Math.min(...l)}/${middle(l)}`; }).join('  '), `covered ${low.length - lost.length}`, lost.length ? `frames ${lost}` : '');
}
console.log(bad ? `${bad} fountains lost their water` : 'water in every frame');
quit(bad ? 1 : 0);
