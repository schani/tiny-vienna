// node scripts/check_wind.mjs (Node 22.18+). Test a row along the prevailing
// wind, each crown observed close up so distance fading cannot mask a lag.
import assert from 'node:assert/strict';
import { Vector2 } from 'three';
import { readFileSync } from 'node:fs';
import { air, history, setBreeze, velocity } from '../src/render/breeze.ts';

const shader = readFileSync(new URL('../src/geometry/flora/wind.ts', import.meta.url), 'utf8');
// Guard the connection to the shader as well as the time series below.
assert.match(shader, /airAgo\( shutter \+ x \)\.xy/);
const bends = shader.slice(shader.indexOf('const BENDS ='), shader.indexOf('export class Wind'));
assert.doesNotMatch(bends, /\.xz|\.xyz, 1\.0/);
const materials = readFileSync(new URL('../src/geometry/flora/materials.ts', import.meta.url), 'utf8');
assert.doesNotMatch(materials.slice(materials.indexOf('const SWAY ='), materials.indexOf('const LISTS =')), /foot|when|gTime/);

const hz = 4, seconds = 360, limit = 30 * hz;
const row = Array.from({ length: 11 }, (_, i) => ({
  distance: 20 * i, height: 12 + Math.sin(7 * i), stiffness: 1 + 0.08 * Math.cos(4 * i), x: [],
}));

// Trunk mode at the top of the crown, same midpoint quadrature and
// saturation as BENDS. The vertex shader rotates the tip about the foot.
function crown(tree, strength) {
  const beat = 6.2832 * 1.15 * tree.stiffness / Math.sqrt(tree.height);
  const rate = 0.1 * beat, ring = beat * Math.sqrt(0.99);
  const memory = Math.min(10, 2.6 / rate), dt = memory / 22;
  const a = history.uAir.value;
  let x = 0, z = 0;
  for (let i = 0; i < 22; i++) {
    const ago = (i + 0.5) * dt, at = history.uAge.value + ago * 8;
    const j = Math.floor(at) * 4, f = at % 1;
    const u = a[j] + f * (a[j + 4] - a[j]), v = a[j + 1] + f * (a[j + 5] - a[j + 1]);
    const w = ago / memory;
    const h = (0.12 + Math.hypot(u, v)) * Math.exp(-rate * ago) * Math.sin(ring * ago) * (1 - w * w * (3 - 2 * w));
    x += u * h;
    z += v * h;
  }
  const size = Math.hypot(x, z), angle = size * dt * beat ** 2 / ring * 0.05 * 0.5 * strength ** 2;
  return tree.height * Math.sin(angle / (1 + 0.34 * angle)) * x / size;
}

function peak(a, b) {
  let best = -Infinity, lag;
  for (let k = -limit; k <= limit; k++) {
    let x = 0, y = 0, xx = 0, yy = 0, xy = 0;
    const n = a.length - 2 * limit;
    for (let i = limit; i < n + limit; i++) {
      const u = a[i], v = b[i + k];
      x += u; y += v; xx += u * u; yy += v * v; xy += u * v;
    }
    const r = (xy - x * y / n) / Math.sqrt((xx - x * x / n) * (yy - y * y / n));
    if (r > best) { best = r; lag = k / hz; }
  }
  return { lag, best };
}

// Check interpolated shutter samples between ticks against the analytic wind.
const expected = new Vector2();
for (const time of [-1.11, 0.007, 0.125, 5.111, 5.13, 25.24, 12.23]) {
  setBreeze(time, 1, 0);
  for (const ago of [0, 0.01, 3.4, 10.01, 1 / 0.09]) {
    const a = history.uAir.value, at = history.uAge.value + ago * 8, j = Math.floor(at) * 4, f = at % 1;
    velocity(time - ago, expected);
    assert(Math.abs(expected.x - (a[j] + f * (a[j + 4] - a[j]))) < 0.001);
    assert(Math.abs(expected.y - (a[j + 1] + f * (a[j + 5] - a[j + 1]))) < 0.001);
  }
}

const angles = [], speeds = [];
for (let i = 0; i < seconds * hz; i++) {
  setBreeze(i / hz, 1, 0);
  const { x, y, z } = air.value;
  angles.push(Math.atan2(y, x) * 180 / Math.PI);
  speeds.push(z);
  for (const tree of row) tree.x.push(crown(tree, 1.1));
}
for (const tree of row.slice(1)) {
  const { lag, best } = peak(row[0].x, tree.x);
  // Positive control: transport the same trace at the old front speed.
  const shift = Math.round(tree.distance / 8.5 * hz);
  const delayed = tree.x.map((_, i, a) => a.at(i - shift));
  const control = peak(row[0].x, delayed).lag;
  console.log(tree.distance, 'm, peak', best.toFixed(4), 'at', lag, 's, travelling control', control, 's');
  assert.equal(control, shift / hz);
  assert.equal(lag, 0);
  assert(best > 0.97);
}
for (const [name, values, span, maxRate] of [['degrees', angles, 35, 3.2], ['speed', speeds, 0.9, 0.35]]) {
  const rate = Math.max(...values.slice(hz).map((v, i) => Math.abs(v - values[i])));
  const low = Math.min(...values), high = Math.max(...values);
  console.log(name, low.toFixed(3), 'to', high.toFixed(3), 'largest 1 s change', rate.toFixed(3));
  assert(high - low > span && rate < maxRate);
}
// The same moment after a seek (including negative shutter times).
setBreeze(0.012, 1, 0);
const first = history.uAir.value.slice();
setBreeze(-0.5, 1, 0);
setBreeze(0.012, 1, 0);
assert.deepEqual(history.uAir.value, first);
