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
const [area, ease] = [...shader.matchAll(/smoothstep\(([\d.]+), ([\d.]+), (?:meter.b|aperture)\)/g)].map(m => m.slice(1).map(Number));
const opening = shader.match(/ground \*= smoothstep\( ([\d.]+), ([\d.]+), wide/).slice(1).map(Number);
const foreground = (aperture, lower) => lower * smooth(...opening, aperture);
const short = Number(shader.match(/vShort = ([\d.]+) \//)[1]);
const [mid, roadMid] = shader.match(/vMid = mix\(([\d.]+), ([\d.]+)/).slice(1).map(Number);
const cloudShort = Number(shader.match(/vShort = mix\(vShort, ([\d.]+)/)[1]);
const [cap] = shader.match(/min\(vOpen, ([\d.]+)\) - 1.5/).slice(1).map(Number);
const [stops] = shader.match(/exp2\(\(vOpen - 9.0\) \/ ([\d.]+)\)/).slice(1).map(Number);
const [extra] = shader.match(/log2\( 1.0 \+ ([\d.]+) \* dim/).slice(1).map(Number);
const [roll] = shader.match(/vLimit \+= ([\d.]+) \*/).slice(1).map(Number);
const widest = 9 + stops * Math.log2(1 + extra);
function ev(y, aperture, count, lower = 0, cloud = 0) {
  const open = aperture > 9 ? 9 * 2 ** ((aperture - 9) / stops) : Math.max(1, aperture), exposure = Math.min(1, aperture);
  const knee = 0.25 + 0.025 * Math.max(0, Math.min(open, cap) - 1.5);
  const b = y * 0.86 * exposure;
  const long = exposure * open * (b + knee) / (knee + open * b);
  const ground = smooth(...area, foreground(aperture, lower));
  const sky = cloud * (1 - smooth(1, 2.6, aperture));
  const base = limit + roll * Math.max(0, 1 - 9 / open) + (road - limit) * ground * (1 - smooth(...ease, aperture));
  const bound = base + (cloudShort - base) * sky;
  const fast = short + (cloudShort - short) * sky;
  const weight = Math.max(ground, intervals.reduce((sum, [a, b]) => sum + 0.5 * smooth(a, b, count), 0));
  return Math.log2(long + (Math.min(long, Math.max(fast, bound * long)) - long) * weight * y ** 3 / (y ** 3 + (mid + (roadMid - mid) * ground) ** 3));
}
for (const [view, eye, score] of [
  ['Passage', widest, .12], ['Passage entrance', 12, .08],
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
for (let step = 0; step <= (widest - .5) * 10; step++) {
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
const scenes = [
  ['Ring', 3.037, 0.000001, 0.2263], ['Graben', 1.729, 0.00834, 0.0898],
  ['Graben down', 1, 0.01735, 0.1614], ['Freyung', 1.850, 0.03513, 0.0468],
  ['Heldenplatz', 1.027, 0.0255, 0.0477], ['Roses', 9, 0, 0],
  ['Heldenplatz 14 h', 0.966, 0.1405, 0.0044], ['Stephansplatz', 4.59, 0, 0],
  ['Stephansplatz morning', 1.308, 0.0344, 0.1943], ['Neuer Markt', 1.585, 0, 0.2515],
  ['Herrengasse', 1.413, 0.01193, 0.1289], ['Lane', 7.6, 0, 0], ['Burggarten', 2, 0.03787, 0.0115],
  ['Albertina', 1.716, 0.14014, 0.0016], ['Graben reverse', 1.323, 0.07184, 0.0256],
  ['Kärntner Straße', 3.502, 0.00101, 0.0108], ['Kohlmarkt', 1.258, 0.12311, 0.0172],
];
for (const [view, eye, bright, lower] of scenes) {
  const delta = y => ev(y, eye, bright, lower) - ev(y, eye, bright);
  assert.ok(Math.abs(delta(0.037)) < 0.01, view);
  const sun = delta(0.223);
  assert.ok(view === 'Ring' ? sun < -0.7 && sun > -0.9 : sun === 0, view);
  console.log(view, 'foreground change in EV', sun.toFixed(3));
}

// Walk every pair both ways. Interpolation of two inactive readings
// must never activate the meter, even when only one aperture is wide.
for (const [a, eyeA, , groundA] of scenes) {
  for (const [b, eyeB, , groundB] of scenes) {
    const from = foreground(eyeA, groundA), to = foreground(eyeB, groundB);
    let previous = smooth(...area, from);
    for (let i = 0; i <= 32; i++) {
      const value = smooth(...area, from + (to - from) * i / 32);
      assert.ok((value - previous) * (to - from) >= 0, `${a} to ${b}`);
      if (a !== 'Ring' && b !== 'Ring') assert.equal(value, 0);
      previous = value;
    }
  }
}

// Ring, 15:00. Directly lit neutral midtones as percentages at the 16x16
// sky-masked sample centres, before the vertical weighting. Bottom row first.
// All rows above these were zero. Reproject the rays through the walking
// camera, treating newly visible pixels as dark to test the lower bound.
const ring = [
  [0, 100, 92, 100, 100, 100, 16, 100, 100, 64, 100, 0, 100, 100, 97, 73],
  [0, 0, 0, 80, 100, 100, 31, 87, 100, 100, 41, 96, 57, 100, 68, 1],
  [0, 0, 0, 23, 0, 100, 46, 99, 100, 100, 100, 63, 26, 30, 61, 0],
  [0, 0, 0, 97, 76, 100, 100, 100, 100, 100, 100, 95, 100, 100, 28, 24],
  [0, 0, 0, 0, 0, 0, 100, 100, 100, 100, 100, 92, 0, 5, 96, 89],
  [0, 84, 6, 0, 0, 0, 100, 100, 100, 87, 0, 0, 0, 0, 100, 100],
  [0, 0, 0, 0, 0, 15, 0, 6, 86, 99, 100, 0, 0, 0, 0, 0],
];
const falloff = shader.match(/float below = 1.0 - smoothstep\( ([\d.]+), ([\d.]+)/).slice(1).map(Number);
function coverage(pitch, occluded) {
  const t = Math.tan(31 * Math.PI / 180), a = pitch * Math.PI / 180;
  const c = Math.cos(a), s = Math.sin(a);
  let sum = 0;
  for (let j = 0; j < 16; j++) {
    const y = (j + 0.5) / 8 - 1, z = c - y * t * s;
    const row = Math.floor(8 + 8 * (c * y + s / t) / z);
    for (let i = 0; i < 16; i++) {
      if (occluded(i, j)) continue;
      const col = Math.floor(8 + (i - 7.5) / z);
      sum += (ring[row]?.[col] ?? 0) * (1 - smooth(...falloff, (j + 0.5) / 16));
    }
  }
  return sum / 25600;
}
const clear = () => false;
const person = (i, j) => i >= 7 && i <= 8 && j >= 2 && j <= 9;
const cloud = (i, j) => i >= 6 && i <= 9 && j >= 2 && j <= 5;
const reference = coverage(0, clear);
assert.ok(Math.abs(reference - 0.2263) < 0.005);
for (const mask of [clear, person, cloud]) {
  const scores = Array.from({ length: 49 }, (_, i) => coverage(i / 4 - 6, mask));
  const low = Math.min(...scores);
  assert.ok(low > area[0], mask.name);
  if (mask === clear) assert.ok(smooth(...area, low) > 0.95);
  // Half a second of occlusion at the least favourable pitch. Check the
  // integrated meter, which sees a passing obstruction for only a few frames.
  const rate = Number(shader.match(/const rate = THREE.MathUtils.lerp\([\d.]+, ([\d.]+)/)[1]);
  const filtered = low + (reference - low) * Math.exp(-0.5 * rate);
  assert.ok(smooth(...area, filtered) > 0.95, mask.name);
  assert.ok(smooth(...area, coverage(0, mask)) > 0.95, mask.name);
  console.log('Ring ±6°', mask.name, 'minimum foreground fraction', low.toFixed(3));
}

// Brightest sky samples at the Oper tram shelter and Stephansplatz,
// 15:00, summer. A single specular peak must not close the aperture.
const cloudBand = shader.match(/hot \+= smoothstep\( ([\d.]+), ([\d.]+)/).slice(1).map(Number);
const fraction = shader.match(/float protect = day \* smoothstep\( ([\d.]+), ([\d.]+)/).slice(1).map(Number);
const skyShare = values => smooth(...fraction, values.reduce((sum, y) => sum + smooth(...cloudBand, y), 0) / 256);
const shelter = skyShare([2.838, 2.825, 2.263, 1.870, 1.779, 1.604, 1.379, 1.248, 1.222, 1.218]);
assert.equal(shelter, 1);
assert.equal(skyShare([1.395, .490, .458]), 0);
assert.equal(skyShare([3]), 0);
assert.match(shader, /blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor/);
const dayRate = Number(shader.match(/const rate = THREE.MathUtils.lerp\([\d.]+, ([\d.]+)/)[1]);
// Turn from the dark lane towards the shelter, then back. The state
// must approach each target without a reversal or a jump in exposure.
for (const reverse of [false, true]) {
  let last;
  for (let frame = 0; frame <= 360; frame++) {
    const t = Math.exp(-dayRate * frame / 60), coverage = reverse ? t : 1 - t;
    const aperture = 8.35 - 7.35 * coverage;
    const stops = ev(1.85, aperture, .09369 * coverage, 0, coverage);
    if (frame) {
      const delta = (stops - last) * (reverse ? 1 : -1);
      assert.ok(delta >= -1e-7 && delta < .08, 'turn at frame ' + frame + ', EV ' + delta);
    }
    last = stops;
  }
}
console.log('Cloud protection leaves isolated glints alone and settles smoothly on turning.');

// Meter the two distinct 40 × 40 asphalt samples in Leopold-Figl-Gasse
// at 13:42. Rec. 709 scene Y at (401,830) and (410,795) in 1500 × 1050.
const [target, boost] = shader.match(/return ([\d.]+) \/ \(mean \* vExposure\) \* clamp\(1.0 \+ ([\d.]+)/).slice(1).map(Number);
const floor = Number(shader.match(/float mean = max\(([\d.]+), base/)[1]);
const [begin, end] = shader.match(/1.0 - smoothstep\(([\d.]+), ([\d.]+), vOpen\)/).slice(1).map(Number);
function local(y, area, aperture, count, lower) {
  const mean = Math.max(floor, area);
  const gain = 2 ** ev(y, aperture, count, lower);
  const wide = target / (.86 * mean) * Math.min(1.35, Math.max(.65, 1 + boost * (y - area) / mean));
  return .86 * y * (gain + (1 - smooth(begin, end, aperture)) * Math.max(0, wide - gain));
}
const pitches = [
  [.0186562, 1.6572265625, .01348114, .01589966],
  [.0187087, 4.28515625, .01461792, .00867462],
];
const shade = pitches.map(([y, ...meter]) => {
  const result = local(y, y, ...meter);
  assert.ok(result >= .052 && result <= .075, 'asphalt in shade ' + result);
  // Holding the surroundings fixed, a joint retains at least 90% of
  // the contrast of the same reflectance difference in the raw frame.
  assert.ok(Math.log2(result / local(y / 2, y, ...meter)) >= .9);
  return result;
});
const shift = Math.abs(Math.log2(shade[1] / shade[0]));
assert.ok(shift < .30, 'shade shift ' + shift);
for (const open of [12.85, 13.73]) assert.equal(smooth(begin, end, open), 1, 'passage');
console.log('Asphalt in shade, pitch change in EV', shift.toFixed(3));
