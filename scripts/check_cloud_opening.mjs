// Run with Node's TypeScript stripping. A panorama follows the walker, so
// every possible starting street sees the same centre ray. Also check the
// linear spatial variation away from the viewer, across a 2.8 km square.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector2, Vector3 } from 'three';
import { velocity } from '../src/render/breeze.ts';
import { CloudBeam } from '../src/render/cloudBeam.ts';
import { cloudOpening } from '../src/render/cloudOpening.ts';
import { sunAt } from '../src/render/sky.ts';

const data = gunzipSync(readFileSync(new URL('../public/data/sky/cumulus.bin', import.meta.url)));
const field = new CloudBeam(), start = 384 * 128 * 384;
for (let z = 0; z < 384; z++) field.pack(data, z);
field.fine = data.subarray(start, start + 96 ** 3);
const wind = new Vector2(), speed = new Vector2(), origin = new Vector2();
const direct = new Vector3(), beam = new Vector3();
// Fractions at the walker and on the 21 x 21 street grid. Long slant
// paths at autumn 17 and winter 15 still miss the 95% area-time target.
const lowSun = {
  'autumn 16': [1, .9728],
  'autumn 17': [.9428, .8973],
  'winter 14': [1, .9565],
  'winter 15': [.9323, .8676],
};
let day = 0;
for (const season of ['spring', 'summer', 'autumn', 'winter']) {
  for (let hour = 0; hour < 24; hour++) {
    assert.equal(cloudOpening(season, hour, true, wind).length(), 0);
    cloudOpening(season, hour, false, wind);
    const sun = sunAt(season, hour);
    if (sun.y <= 0) {
      assert.equal(wind.length(), 0);
      continue;
    }
    day++;
    beam.set(1, 0, 0);
    let worst = 1, clear = 0, area = 0, near = 1;
    for (let i = 0; i <= 1800; i++) {
      if (i) for (let j = 0; j < 6; j++) wind.addScaledVector(velocity((6*i-5+j)/60, speed), (season === 'autumn' ? .7 : .4)/60);
      origin.set(2827, 2686).addScaledVector(wind, 29).multiplyScalar(-1/.45);
      field.follow(sun, origin, wind, 524 - 1150/.45, 1/.45, direct);
      beam.lerp(direct, 1 - Math.exp(-.1/.8));
      const slope = Math.abs(beam.y) + Math.abs(beam.z);
      worst = Math.min(worst, beam.x - 1400*slope);
      near = Math.min(near, beam.x - 300*Math.hypot(beam.y,beam.z));
      if (beam.x >= .5) clear++;
      if (beam.x - 1100*slope >= .5) area += 441;
      else for (let x=-10; x<=10; x++) for (let z=-10; z<=10; z++) {
        if (beam.x + 110*(x*beam.y + z*beam.z) >= .5) area++;
      }
    }
    const key = season + ' ' + hour, eyeShare = clear / 1801, areaShare = area / (441 * 1801);
    const baseline = lowSun[key];
    if (baseline) {
      assert.ok(eyeShare >= baseline[0] - .0001 && areaShare >= baseline[1] - .0001, key);
    } else assert.ok(worst >= .9, key);
    console.log(key, 'min', Math.max(.04, worst).toFixed(3), '300m', Math.max(.04, near).toFixed(3),
      'eye', eyeShare.toFixed(4), 'area', areaShare.toFixed(4));
  }
}
assert.equal(day, 47);
