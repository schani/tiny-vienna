// node scripts/check_camera.mjs. Evaluate the cubics embedded in the actual
// shader, checking the measured L* pairs, tangent continuity and monotonicity.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const shader = readFileSync(new URL('../src/postprocess/pipeline.ts', import.meta.url), 'utf8');
const knots = [0, 3, 12, 25, 43, 57, 68, 80, 88, 95, 100];
const targets = [0, 2.5, 9.5, 20, 37.5, 55, 69.5, 84.5, 93, 97.5, 100];
const pieces = [...shader.matchAll(/if \(L < ([\d.]+)\) \{ t = \(L - ([\d.]+)\) \/ ([\d.]+); k = vec4\(([^)]+)\);/g)];
assert.equal(pieces.length, knots.length - 1);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-5, `${a} versus ${b}`);
let slope;
for (const [i, [, end, start, width, coefficients]] of pieces.entries()) {
  const [a, b, c, d] = coefficients.split(',').map(Number);
  close(+start, knots[i]);
  close(+end, knots[i + 1]);
  close(+width, +end - +start);
  close(a, targets[i]);
  close(a + b + c + d, targets[i + 1]);
  if (i) close(b / +width, slope);
  slope = (b + 2 * c + 3 * d) / +width;
  // The derivative is quadratic. Test both endpoints and any inner minimum.
  for (const t of [0, 1, Math.min(1, Math.max(0, -c / (3 * d)))]) {
    assert.ok(b + 2 * c * t + 3 * d * t * t > 0, `reversal at L* ${+start + t * width}`);
  }
}
console.log('Daylight camera curve passes all 11 anchors with continuous positive slope.');

// Median eye buffer and soft highlight counts from the fixed 16 x 16
// samples in the summer street captures. Compare the same granite Y at
// two pitches and ensure low-light frames do not trip the second meter.
const smooth = (lo, hi, x) => {
  const u = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return u * u * (3 - 2 * u);
};
const intervals = [...shader.matchAll(/smoothstep\(([\d.]+), ([\d.]+), meter.g\)/g)].map(m => m.slice(1).map(Number));
assert.equal(intervals.length, 2);
const [limit, road] = shader.match(/vLimit = mix\(([\d.]+), ([\d.]+)/).slice(1).map(Number);
const [area, opening, ease] = [...shader.matchAll(/smoothstep\(([\d.]+), ([\d.]+), (?:meter.b|aperture)\)/g)].map(m => m.slice(1).map(Number));
const short = Number(shader.match(/vShort = ([\d.]+) \//)[1]);
const [mid, roadMid] = shader.match(/vMid = mix\(([\d.]+), ([\d.]+)/).slice(1).map(Number);
function ev(y, aperture, count, lower = 0) {
  const open = Math.max(1, aperture), exposure = Math.min(1, aperture);
  const knee = 0.25 + 0.025 * Math.max(0, open - 1.5);
  const b = y * 0.86 * exposure;
  const long = exposure * open * (b + knee) / (knee + open * b);
  const ground = smooth(...area, lower) * smooth(...opening, aperture);
  const bound = limit + (road - limit) * ground * (1 - smooth(...ease, aperture));
  const weight = Math.max(ground, intervals.reduce((sum, [a, b]) => sum + 0.5 * smooth(a, b, count), 0));
  return Math.log2(long + (Math.min(long, Math.max(short, bound * long)) - long) * weight * y ** 3 / (y ** 3 + (mid + (roadMid - mid) * ground) ** 3));
}
for (const [view, eye, score] of [
  ['Graben', 1.39, 0.136], ['Graben down', 0.93, 0.22], ['Heldenplatz', 1.02, 0.075],
  ['Freyung', 1.8, 0.018], ['Roses', 3.9, 0], ['Stephansplatz', 4.09, 0],
]) {
  let last = 0;
  for (let i = 1; i <= 2000; i++) {
    const y = i / 1000, stops = ev(y, eye, score), delta = stops - ev(y, eye, 0);
    assert.ok(delta >= -0.90001 && delta <= 0 && (y > 0.07 || delta > -0.05), view);
    const response = y * 2 ** stops;
    assert.ok(response > last, view);
    last = response;
  }
  console.log(view, 'highlight change in EV', (ev(0.55, eye, score) - ev(0.55, eye, 0)).toFixed(3));
}
assert.ok(Math.abs(ev(0.55, 1.39, 0.136) - ev(0.55, 0.93, 0.22)) < 0.15);

// Stress the foreground meter even in a lane with the aperture wide open.
for (let step = 0; step <= 85; step++) {
  const eye = 0.5 + step / 10;
  let last = 0;
  for (let i = 1; i <= 1000; i++) {
    const y = i / 1000, stops = ev(y, eye, 0.2, 0.4);
    const response = y * 2 ** stops;
    assert.ok(response > last && stops - ev(y, eye, 0) >= -1.20001, `aperture ${eye}, Y ${y}`);
    last = response;
  }
}

// Depth-masked 16x16 measurements on the Ring at 15:00, and the
// same foreground measurement elsewhere. Hold the shade within 0.01 EV.
for (const [view, eye, bright, lower] of [
  ['Ring', 3.037, 0.000001, 0.2263], ['Graben', 1.729, 0.00834, 0.0898],
  ['Graben down', 1, 0.01735, 0.1614], ['Freyung', 1.850, 0.03513, 0.0468],
  ['Heldenplatz', 1.027, 0.0255, 0.0477], ['Roses', 9, 0, 0],
]) {
  const delta = y => ev(y, eye, bright, lower) - ev(y, eye, bright);
  assert.ok(Math.abs(delta(0.037)) < 0.01, view);
  const sun = delta(0.223);
  assert.ok(view === 'Ring' ? sun < -0.7 && sun > -0.9 : sun === 0, view);
  console.log(view, 'foreground change in EV', sun.toFixed(3));
}
