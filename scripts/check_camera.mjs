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
