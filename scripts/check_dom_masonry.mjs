// Walking exterior, all cluster levels. Scale estimates from 3.3 m rose,
// 1.35 m west pier cap and 1.3 m Heidenturm lights. See dom-masonry.md.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../src/render/facadeShader.ts', import.meta.url), 'utf8');
const part = (a,b) => {
  const i = src.indexOf(a), j = src.indexOf(b,i);
  assert(i >= 0 && j > i, a);
  return src.slice(i,j);
};
const wall = part('vec3 quarry(', 'float sooted(');
assert(!/texture|uEye|away|wide|uFrame/.test(wall), 'the layout must be independent of distance and add no samples');
assert.match(src,/l = outsideCourse\( q, mixStone.xy/);
assert.match(src,/crust \*= shelter/);
// Evaluate the actual GLSL zone predicates at both returns of each wall.
const quarry = Function('p','abs','vec3',part('float side = abs( p.z', '// Vary bed').trim().slice(0,-1).replace('float side','const side'));
const groups = [
  ['west', -32, 12, 9, .38, .83],
  ['chapels', -31.95, 8, 17.2, .31, .68],
  ['middle chapel pier', -25.55, 5, 22.8, .55, .59],
  ['buttresses', -33, 5, 20.7, .55, .96],
  ['west towers', -28, 33, 9.6, .47, .91],
  ['crossing towers', 25, 24, 22, .49, .94],
  ['chapel flanks', -28.3, 9, 21.4, .43, .81],
  ['nave', 1, 8, 16, .43, .81],
  ['choir', 51, 6, 12, .43, .81],
];
for (const [name,x,y,z,h,w] of groups) {
  for (const s of [-1,1]) {
    const [step,span,iron] = quarry({x,y,z:.8+s*z},Math.abs,(...a)=>a);
    assert.equal(step,h,name);
    assert.equal(span,w,name);
    assert(iron >= .4 && iron <= 1,name);
  }
  console.log(name,h,w);
}
// Count calls within the entire stone branch, including the grain helpers
// that hide textureGrad. Keep the 104 sequence, including scan-only calls.
const stone = part('bool stone =','} else if ( stuff == GLASS');
assert.deepEqual([...stone.matchAll(/\b(texture\w*|grit|rainFingers|texelFetch|rough_|endless)\s*\(/g)].map(m=>m[1]),
  ['textureGrad','textureGrad','grit','grit','rainFingers','endless','grit']);
// Pointing may run along a bed. Applying it on all four edges makes
// conspicuous rectangular outlines around isolated replacement blocks.
const pointing = part('float lime = 0.0;', 'float halfGap');
assert.match(pointing,/l\.way\.y != 0\.0/);
assert.match(pointing,/if \( pier &&/);
assert.doesNotMatch(pointing,/greyBed/);
assert.match(stone,/if \( greyBed \) mortar = paint/);
assert.match(wall,/centre = q \+ 0\.5 \* \( d\.yw - d\.xz \)/);
// Compare stone by stone within a single face. An entire bed must not
// receive one random value, nor should every facet of a shaft get a bond.
assert.match(wall,/batch = hash\( floor\( centre/);
assert.match(stone,/bool ashlar = stuff == BLOCK && !tracery/);
const isTracery = Function('P','abs','return '+part('bool tracery = ', ';').split(' = ')[1]);
for (const x of [-31.2,-25.55,-19.5]) {
  for (const z of [-21.3,22.9]) {
    assert(!isTracery({x,y:5,z},Math.abs));
    assert(isTracery({x,y:10,z},Math.abs));
  }
}
const tail = name => {
  const m = part('float '+name+' = ', ';').match(/smoothstep\( ([\d.]+), ([\d.]+), l\.stone\.z \)/);
  assert(m, name);
  return m.slice(1).map(Number);
};
const [,dark] = tail('remnant'), [light] = tail('replacement');
assert(dark < light && dark + 1 - light >= .05 && dark + 1 - light <= .08);
