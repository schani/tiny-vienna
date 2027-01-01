// node scripts/check_twilight.mjs
// Check solar elevation independently of the height used for casting shadows.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { eveningAt, height, sunAt } from '../src/render/sky.ts';
import { twilightAt } from '../src/render/twilight.ts';

const source = name => readFileSync(new URL('../src/render/' + name + '.ts', import.meta.url), 'utf8');
const stage = source('stage');
assert.ok(stage.includes('s.uTowards.value.copy(lights.solar)') && stage.includes('this.clouds.step(lights.solar'));
for (const name of ['heaven', 'shading']) {
  const code = source(name);
  assert.ok(code.includes('twilightSky(') && code.includes('twilightCloud('), name);
}
const at = degrees => twilightAt(Math.sin(degrees * Math.PI / 180), 0);
assert.equal(at(5.01), 0);
assert.equal(at(-8.01), 0);
assert.ok(Math.abs(height(sunAt('summer', 21)) + 1.266) < 0.01);
for (const season of ['winter', 'spring', 'summer', 'autumn']) {
  let previous = 0;
  for (let i = 500; i >= -800; --i) {
    const d = i / 100, sun = sunAt(season, eveningAt(season, d));
    const weight = twilightAt(sun.y, 0);
    assert.ok(Math.abs(height(sun) - d) < 0.0001);
    assert.ok(Math.abs(weight - previous) < 0.004 && weight >= 0 && weight <= 1);
    assert.equal(twilightAt(sun.y, 1), 0);
    previous = weight;
  }
  console.log(season, 'continuous from +5° to −8°');
}
