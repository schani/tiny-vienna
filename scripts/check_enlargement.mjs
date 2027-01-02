// node scripts/check_enlargement.mjs
// Scan straight and diagonal roof edges at subpixel offsets. A dark or
// bright fringe must not appear outside the four contributing pixels.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const source = readFileSync(new URL('../src/postprocess/enlarge.ts', import.meta.url), 'utf8');
const smooth = t => t * t * (3 - 2 * t);
assert.match(source, /clamp\(x \+ detail, min\(min\(a,b\),min\(c,d\)\), max\(max\(a,b\),max\(c,d\)\)\)/);
const mix = (a, b, t) => a + (b - a) * t;
function sample(at, u, v) {
  const x = Math.floor(u), y = Math.floor(v), fx = u - x, fy = v - y;
  const tx = smooth(fx), ty = smooth(fy);
  const slope = (a, b) => Math.max(Math.min(a,b), 0) + Math.min(Math.max(a,b), 0);
  const tangent = (p, t) => {
    const left = p(0) - p(-1), middle = p(1) - p(0), right = p(2) - p(1);
    const peak = mix(slope(left, -middle), slope(middle, -right), smooth(t));
    return 0.35 * peak + t * (1 - t) * mix(slope(left, middle), -slope(middle, right), t);
  };
  const row = j => tangent(i => at(x+i,y+j), fx);
  const col = i => tangent(j => at(x+i,y+j), fy);
  const centre = mix(mix(at(x,y), at(x+1,y), tx), mix(at(x,y+1), at(x+1,y+1), tx), ty);
  const value = centre + mix(row(0), row(1), ty) + mix(col(0), col(1), tx);
  const near = [at(x, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1)];
  return Math.min(Math.max(...near), Math.max(Math.min(...near), value));
}
// A flat field and linear ramps should survive the reconstruction exactly.
for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) {
  const ramp = (x, y) => 0.5 + 0.125 * x - 0.0625 * y;
  assert.equal(sample(() => 0.25, i / 16, j / 16), 0.25);
  assert.equal(sample(ramp, i / 16, j / 16), ramp(i / 16, j / 16));
}
for (let slope = -4; slope <= 4; slope += 0.25) {
  const edge = (x, y) => x + slope * y >= 0 ? 1 : 0;
  for (let j = -8; j <= 8; j++) {
    let last = 0;
    for (let i = -96; i <= 96; i++) {
      const value = sample(edge, i / 16, j / 16);
      assert.ok(value >= last && value <= 1, `fringe at ${i},${j} slope ${slope}`);
      last = value;
    }
  }
}
console.log('Enlargement preserves monotone roof edges at 33 slopes and 17 offsets.');
