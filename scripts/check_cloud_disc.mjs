// node scripts/check_cloud_disc.mjs — no browser. Isolate direct light
// from the diffuse skylight and forward-scattered rim in front of it.
import { gunzipSync } from 'node:zlib';
import { Vector2, Vector3 } from 'three';
import { CloudBeam } from '../src/render/cloudBeam.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = name => readFileSync(new URL('../src/render/' + name + '.ts', import.meta.url), 'utf8');
const volume = source('cumulus'), sky = source('heaven'), street = source('shading');
const extinction = Number(volume.match(/const float extinction = ([\d.]+);/)[1]);
const floor = Number(street.match(/dot\( gVeil.yz, xz \), ([\d.]+), 1.0/)[1]);
assert.ok(floor > 0 && floor < .1);
// The same density and Beer–Lambert integral must reach both consumers.
assert.match(volume, /tau \+= density\( start \+ d \* \( 0.5 \* stride \) \) \* stride \* extinction/);
assert.match(volume, /return cloudTransmission\( tau \);/);
assert.match(volume, /float cloudTransmission\( float tau \) { return exp\( -tau \); }/);
assert.match(volume, /this.beam.follow\(sun, cumulus.uCloudOrigin.value, drift.value/);
assert.match(sky, /cloudRay\( d, uCloudOrigin \)/);
assert.match(sky, /pointLight \+= mix[\s\S]*pointLight \+= uSunColor \* disc/);
assert.match(sky, /transmission -= fraction \* \( 1.0 - direct \)/);
assert.match(sky, /mix\( c \* s.a, lit, clear_ \)[\s\S]*c \+= pointLight \* max\( 0.0, transmission \)/);

// A homogeneous 500 m column has a known closed-form solution. Repeat
// with different step counts to catch treating density as per-step opacity.
for (const [depth, expected] of [[0, 1], [1, .3678794412], [3, .0497870684], [10, .00004539993]]) {
  for (const steps of [25, 64, 173]) {
    const rho = depth / (500 * extinction), stride = 500 / steps;
    let tau = 0;
    for (let i = 0; i < steps; i++) tau += rho * stride * extinction;
    const disc = 1 - (1 - Math.exp(-tau));
    assert.ok(Math.abs(disc - expected) < 1e-9);
    const beam = Math.max(floor, disc);
    assert.ok(Math.abs(beam - Math.max(expected, floor)) < 1e-9);
    if (steps === 64) console.log('Depth', depth, 'disc', disc.toFixed(7), 'street beam', beam.toFixed(4));
  }
}

// RGBA8 red channel of the old GLSL probe on 17a17b20 at five sun
// directions and nine wind offsets. The CPU integrates through empty
// space too, so sample centres can differ near the edge of a cloud.
const raw = gunzipSync(readFileSync(new URL('../public/data/sky/cumulus.bin', import.meta.url)));
const field = new CloudBeam(), start = 384 * 128 * 384;
for (let z = 0; z < 384; z++) field.pack(raw, z);
field.fine = raw.subarray(start, start + 96 ** 3);
const places = [[-227,-1786], [0,0], [1230,2250], [445,-560], [-183,844], [2500,-2510], [825,21], [-36,-800], [-632,165]];
const angles = [
  [64.53, 179.34, [0, 255, 136, 0, 255, 255, 255, 255, 255]],
  [54.96, 125.83, [96, 87, 177, 67, 107, 216, 0, 1, 100]],
  [34, 103, [210, 0, 112, 0, 231, 190, 237, 0, 175]],
  [11.8, 68.99, [255, 227, 0, 254, 0, 229, 252, 255, 225]],
  [6, 62, [0, 232, 245, 0, 239, 0, 0, 0, 236]],
];
const errors = [];
for (const [height, azimuth, samples] of angles) {
  const h = height * Math.PI / 180, a = azimuth * Math.PI / 180;
  const sun = new Vector3(-Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h));
  for (const [i, [x,z]] of places.entries()) {
    const direct = new Vector3(), origin = new Vector2(-(2827+x)/.45, -(2686+z)/.45);
    field.follow(sun, origin, new Vector2(x/29,z/29), 524 - 1150/.45, 1/.45, direct);
    assert.ok(Math.abs(direct.y) <= 1/320 && Math.abs(direct.z) <= 1/320);
    errors.push(Math.abs(direct.x - samples[i]/255));
  }
}
const mean = errors.reduce((a,b) => a+b) / errors.length;
console.log(errors.length, 'CPU and GPU beams, mean and maximum error', mean, Math.max(...errors));
assert.ok(mean < .004 && Math.max(...errors) < .025);
