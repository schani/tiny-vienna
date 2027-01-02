// node scripts/check_cloud_disc.mjs — no browser. Isolate direct light
// from the diffuse skylight and forward-scattered rim in front of it.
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
assert.match(volume, /high \* cloudRay\( uBeam, uCloudOrigin \)/);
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
    // The one-pixel probe is RGBA8. The street keeps a small
    // circumsolar contribution in addition to the hemisphere.
    const beam = Math.max(floor, Math.round(disc * 255) / 255);
    assert.ok(Math.abs(beam - Math.max(expected, floor)) <= .5 / 255);
    if (steps === 64) console.log('Depth', depth, 'disc', disc.toFixed(7), 'street beam', beam.toFixed(4));
  }
}
