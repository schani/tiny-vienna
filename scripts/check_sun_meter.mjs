// node scripts/check_sun_meter.mjs
// Model the trial in pipeline.ts at the input to temporal blending. Count
// the illuminated part of the frame, not the brightness of sky pixels.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const source = readFileSync(new URL('../src/postprocess/pipeline.ts', import.meta.url), 'utf8');
const numbers = re => source.match(re).slice(1).map(Number);
const [small, broad, start, end] = numbers(/float limit = mix\( ([.\d]+), ([.\d]+), smoothstep\( ([.\d]+), ([.\d]+), fraction/);
const [maximum, first, full] = numbers(/clamp\( limit, 1.0, ([.\d]+) \) \), day \* smoothstep\( ([.\d]+), ([.\d]+), fraction/);
function smooth(a, b, x) {
  const t = Math.min(1, Math.max(0, (x-a)/(b-a)));
  return t*t*(3-2*t);
}
function meter(old, area, lit, day = 1) {
  const limit = (small + (broad-small)*smooth(start,end,area))/Math.max(lit,.2);
  return old + day*smooth(first,full,area)*(Math.min(old,maximum,Math.max(1,limit))-old);
}
assert.equal(meter(12,0,0),12);
assert.equal(meter(9,1/256,.9),9);
assert.equal(meter(1.25,.5,.8,0),1.25);
for (const [name, old, area, lit, low, high] of [
  ['Kohlmarkt',5.586,.033,.599,2.2,3],
  ['Spiegelgasse',2.992,.040,.469,2.4,3],
  ['Graben',1.664,.108,.566,1.1,1.55],
]) {
  const value = meter(old,area,lit);
  assert.ok(value >= low && value <= high, name + ' aperture ' + value);
  console.log(name,value.toFixed(3));
}
// The trial changes exposure only. A separate shoulder made bright paving
// brighter even when both meters chose exactly the same aperture.
const tone = source.slice(source.indexOf('vec3 tonemapColor('), source.indexOf('struct Pixel {'));
assert.match(tone, /float weight = y3 \/ \(y3 \+ vMid3\);/);
assert.doesNotMatch(tone, /SUN_METER/);
