// node scripts/check_sun_meter.mjs
// Model the trial in pipeline.ts at the input to temporal blending. Count
// the illuminated part of the frame, not the brightness of sky pixels.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const source = readFileSync(new URL('../src/postprocess/pipeline.ts', import.meta.url), 'utf8');
const numbers = re => source.match(re).slice(1).map(Number);
const [small, broad, start, end] = numbers(/float limit = mix\( ([.\d]+), ([.\d]+), smoothstep\( ([.\d]+), ([.\d]+), fraction/);
const [maximum, first, full] = numbers(/clamp\( limit, 1.0, ([.\d]+) \) \), day \* smoothstep\( ([.\d]+), ([.\d]+), fraction/);
const [knee] = numbers(/float excess = max\(0.0, 1.0 - ([.\d]+) \* vMid/);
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
for (const open of [1,1.5,2,3,5,9,16,32]) for (const ground of [0,1]) {
  let previous = 0;
  const mid = .175-.012*ground, k = .25+.025*Math.max(0,Math.min(open,24)-1.5);
  const floor = .535887-.100612*ground*(1-smooth(2.6,6,open))+.29*Math.max(0,1-9/open);
  for (let i=1;i<=4000;i++) {
    const y=i/1000, bright=.86*y, gain=open*(bright+k)/(k+open*bright);
    const weight=Math.max(0,1-knee*mid/y)**2;
    if (y <= .32) assert.equal(weight,0);
    const result = y*(gain+weight*(Math.max(.565, floor*gain)-gain));
    assert.ok(result >= previous && result <= y*gain, 'highlight reversal at ' + y);
    previous = result;
  }
}
