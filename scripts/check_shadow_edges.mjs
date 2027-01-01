// node scripts/check_shadow_edges.mjs
// Project surveyed straight edges onto the walking shadow grid. Measure
// the 50% contour at 1/8 texel intervals and its 10–90% transition width.
// All lengths refer to the plane perpendicular to the sun, before foreshortening.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { height, sunAt } from '../src/render/sky.ts';

const shader = readFileSync(new URL('../src/render/shading.ts', import.meta.url), 'utf8');
assert.ok(shader.includes('gCubicWeights( f.x )') && shader.includes('gCubicWeights( f.y )'));
const [low, high] = shader.match(/smoothstep\( ([\d.]+), ([\d.]+), cover \)/).slice(1).map(Number);
const [startBlur, endBlur, startBroad, endBroad] = [...shader.matchAll(/smoothstep\( ([\d.]+), ([\d.]+), width \)/g)].flatMap(m => m.slice(1).map(Number));
const diameter = Number(shader.match(/float width = ([\d.]+) \* distanceSum/)[1]);
assert.ok(Math.abs(diameter - Math.tan(0.53 * Math.PI / 180)) < 0.0001);
const smooth = (x, a, b) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function weights(f, mode) {
  const a = 1 - f;
  if (mode === 'old') return [0, a, f, 0];
  if (mode === 'wide') return [a / 3, 1 / 3, 1 / 3, f / 3];
  return [a ** 3 / 6, (4 - 6*f*f + 3*f*f*f) / 6, (4 - 6*a*a + 3*a*a*a) / 6, f ** 3 / 6];
}
function measure(dir, start, distance, pitch, old) {
  const u = new Vector3(dir.z, 0, -dir.x).normalize(), v = new Vector3().crossVectors(dir, u);
  const [x, z, dx, dz] = start;
  const p = new Vector3(x, 0, z), t = new Vector3(dx, 0, dz);
  const theta = Math.atan2(v.dot(t), u.dot(t)), cs = Math.cos(theta), sn = Math.sin(theta);
  const ox = u.dot(p) / pitch, oy = v.dot(p) / pitch;
  const width = diameter * distance / pitch;
  function value(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const sample = mode => {
      const a = weights(x - ix, mode), b = weights(y - iy, mode);
      let sum = 0;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++)
        if ((iy + j - 1 - oy) * cs > (ix + i - 1 - ox) * sn) sum += a[i] * b[j];
      return sum;
    };
    if (old) return sample('old');
    const covered = sample('cubic'), contact = smooth(covered, low, high);
    const near = contact + (covered - contact) * smooth(width, startBlur, endBlur);
    return near + (sample('wide') - near) * smooth(width, startBroad, endBroad);
  }
  const contour = (s, threshold) => {
    let a = -3, b = 3;
    for (let i = 0; i < 16; i++) {
      const d = (a + b) / 2;
      if (value(ox + s * cs - d * sn, oy + s * sn + d * cs) < threshold) a = d;
      else b = d;
    }
    return (a + b) * 0.5;
  };
  let square = 0, span = 0;
  for (let i = 0; i < 256; i++) {
    const s = i / 8;
    square += (contour(s + 0.5, 0.5) - 2 * contour(s, 0.5) + contour(s - 0.5, 0.5)) ** 2;
    span += contour(s, 0.9) - contour(s, 0.1);
  }
  return { stairs: Math.sqrt(square / 256) * pitch * 1000, width: span / 256 * pitch * 1000 };
}
for (const [name, line] of [
  ['Albertina', [-120.3, 216, 1, -0.03]],
  ['Graben', [20, -270, 0.866, 0.5]],
  ['Kohlmarkt', [-158.82, -317.35, -70.88, 77.08]],
]) {
  for (const [season, hour] of [['winter', 11.64], ['summer', 9], ['summer', 13]]) {
    const sun = sunAt(season, hour);
    const before = measure(sun, line, 2, 300 / 4096, true);
    const after = measure(sun, line, 2, 300 / 4096, false);
    const middle = measure(sun, line, 5, 300 / 4096, false);
    const far = measure(sun, line, 20, 300 / 4096, false);
    assert.ok(after.stairs <= 0.65 * before.stairs + 0.01 && after.width < middle.width && middle.width < 40 && middle.width < far.width);
    console.log(name, height(sun).toFixed(1) + '°', 'stair RMS mm', before.stairs.toFixed(2), '→', after.stairs.toFixed(2), 'width mm at 2/5/20 m', after.width.toFixed(1), middle.width.toFixed(1), far.width.toFixed(1));
  }
}
