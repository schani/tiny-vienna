// Offscreen, including the actual window shader. Requires Node 22.18+ and Mesa EGL.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { windowAddresses } from '../src/geometry/windowAddress.ts';
import { WINDOW_ROOMS, windowUse } from '../src/render/windowRooms.ts';

// A window with a fanlight, re-used at different orientations and distances.
// All triangles must agree on the flat and storey, including the fan.
const windowAddress = windowAddresses();
let openings = 0;
for (let i = 0; i < 800; i++) {
  const theta = i * 2.39996,
    x = 1100 * Math.sin(i),
    z = 1300 * Math.cos(i);
  const w = 1.1 + 0.087 * (i % 13),
    h = 2 + 0.095 * (i % 8);
  const point = (u, v) => [x + w * (u - 0.5) * Math.sin(theta), 5.17 + h * v, z + w * (u - 0.5) * Math.cos(theta)];
  const uv = (u, v) => [((i % 8) + 0.02 + 0.96 * u) / 8, 1 - (((i % 2) + 0.98 - 0.96 * v) * 128) / 272];
  const fan = (k) => [0.5 + 0.5 * Math.cos((k * Math.PI) / 12), 1 - ((w * 0.5) / h) * (1 - Math.sin((k * Math.PI) / 12))];
  const l = [0, 0],
    r = [1, 0],
    t = fan(0),
    b = fan(12);
  const triangles = [
    [l, r, t],
    [l, t, b],
  ];
  for (let k = 0; k < 12; k++) triangles.push([[0.5, t[1]], fan(k), fan(k + 1)]);
  const keys = new Set();
  for (const tri of triangles) {
    const pos = Float32Array.from(tri.flatMap((p) => point(...p)));
    let j = 0;
    assert(
      windowAddress(
        pos,
        0,
        tri.flatMap((p) => uv(...p)),
        (u, v) => {
          const a = Math.floor(u / 2 + 0.25),
            b = Math.floor(v / 2 + 0.25);
          keys.add(a + ',' + b);
          assert(Math.abs(u - 2 * a - tri[j][0]) < 1e-5 && Math.abs(v - 2 * b - tri[j][1]) < 1e-5);
          j++;
        },
      ),
    );
  }
  if (keys.size > 1) openings++;
}
console.log('split fanlights', openings, '/ 800');
assert.equal(openings, 0);

const dir = mkdtempSync(join(tmpdir(), 'window-room-'));
try {
  const exe = join(dir, 'probe');
  execFileSync('cc', ['scripts/room_probe.c', '-lEGL', '-lGLESv2', '-o', exe]);
  function sample(hour, light, px, angle = 0) {
    const limit = [];
    windowUse(hour, light, { set: (...v) => limit.push(...v) });
    const input = `#version 300 es
precision highp float;
out vec4 color;
${WINDOW_ROOMS.replace('uniform vec4 gWindowUse;', 'const vec4 gWindowUse=vec4(' + limit.map((v) => v.toFixed(6)).join(',') + ');')}
void main(){
 vec2 point=gl_FragCoord.xy/vec2(40.,60.),id=floor(point);
 vec3 glow;
 vec3 surface=wRoom(fract(point),vec2(1.42,2.21),vec2(${angle.toFixed(5)},.24),id,0.,${px.toFixed(6)},glow);
 color=vec4(surface.r,glow.r*.25,glow.b*.25,1.);
}`;
    return execFileSync(exe, ['1200', '900'], {
      input,
      maxBuffer: 6 << 20,
      env: { ...process.env, EGL_PLATFORM: 'surfaceless', LIBGL_ALWAYS_SOFTWARE: '1', LP_NUM_THREADS: '1' },
    });
  }
  function stats(image) {
    const panes = new Float64Array(30 * 15);
    let day = 0,
      night = 0;
    for (let k = 0; k < image.length; k += 4) {
      const i = k / 4;
      day += image[k];
      night += image[k + 1];
      panes[Math.floor(i / 1200 / 60) * 30 + Math.floor((i % 1200) / 40)] += image[k + 1];
      assert.equal(image[k + 3], 255);
    }
    return {
      day: (day / image.length) * 4,
      night: (night / image.length) * 4,
      lit: panes.filter((v) => v / 2400 > 2).length / panes.length,
    };
  }
  for (const [hour, light] of [
    [12, 0],
    [18, 0.75],
    [21, 1.65],
    [2, 1.65],
  ]) {
    const image = sample(hour, light, 0.009);
    const near = stats(image),
      far = stats(sample(hour, light, 0.15));
    console.log(
      hour,
      'lit',
      near.lit.toFixed(3),
      'far / near',
      (far.day / near.day).toFixed(3),
      hour === 12 ? '' : (far.night / near.night).toFixed(3),
    );
    assert(Math.abs(far.day / near.day - 1) < 0.03);
    if (hour !== 12) assert(Math.abs(far.night / near.night - 1) < 0.035);
    if (hour === 21) {
      assert(near.lit > 0.06 && near.lit < 0.21);
      assert.deepEqual(image, sample(hour, light, 0.009));
      for (const angle of [-2, -0.65, 0.65, 2]) {
        const a = stats(sample(hour, light, 0.009, angle)),
          b = stats(sample(hour, light, 0.15, angle));
        assert(Math.abs(b.day / a.day - 1) < 0.03 && Math.abs(b.night / a.night - 1) < 0.035);
        console.log('slope', angle, 'far / near', (b.day / a.day).toFixed(3), (b.night / a.night).toFixed(3));
      }
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// --district checks every authored street front, including clipped arches and
// mirrored wings. Match the exact 3D join and its original atlas coordinate.
if (process.argv.includes('--district')) {
  const { openModels } = await import('./walk_models.mjs');
  globalThis.Path2D = class {};
  const { city, load, tmp } = await openModels(process.cwd());
  try {
    const m = await load(
      'elevations',
      `export {drawFront} from './fronts/build';export {FRONTS} from './fronts';export {PIECES} from './fronts/pieces';export {ensureWinding} from './rings';`,
    );
    let nHouse = 0,
      nTri = 0,
      nSkipped = 0,
      split = 0,
      joined = 0,
      large = 0;
    for (const b of city.all) {
      const plan = m.FRONTS.get(b.id);
      if (!plan) continue;
      const ring = m.ensureWinding(b.outer, true),
        n = ring.length;
      const part = m.drawFront(plan, ring, (k) => (ring === b.outer ? k : (n - 2 - k + n) % n), undefined, m.PIECES);
      if (!part) continue;
      nHouse++;
      const ids = new Map(),
        windowAddress = windowAddresses();
      const pos = part.pos;
      part.rooms.forEach((v, i) => {
        if (!v || !/^(warm|glass)#/.test(part.tint[i])) return;
        let count = 0;
        if (
          !windowAddress(pos, i * 9, v, (x, y) => {
            const a = Math.floor(x / 2 + 0.25),
              c = Math.floor(y / 2 + 0.25),
              uv = [x - 2 * a, y - 2 * c];
            const label = a + ':' + c;
            const pt = pos.slice(i * 9 + count * 3, i * 9 + count * 3 + 3).join();
            const k = pt + '|' + v[count * 2].toFixed(4) + '|' + v[count * 2 + 1].toFixed(4);
            if (ids.has(k)) {
              if (ids.get(k) !== label) split++;
              else joined++;
            } else ids.set(k, label);
            if (uv.some((v) => v < -0.005 || v > 1.005)) large++;

            count++;
          })
        )
          nSkipped++;
        nTri++;
      });
      part.free();
    }
    console.log({ nHouse, nTri, nSkipped, split, joined, large });
    assert(nHouse > 1000 && nTri > 190000 && joined > 240000);
    assert.equal(nSkipped, 0, 'unmapped pane');
    assert.equal(split, 0, 'a shared window vertex changed rooms');
    assert.equal(large, 0, 'a pane crossed the padding into another opening');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  // The model loader leaves worker message ports open in Node.
  process.exit(0);
}
