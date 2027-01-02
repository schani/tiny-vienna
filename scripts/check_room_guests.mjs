// Exercise the same foot, hip and gesture tracks that feed bLeg and bArm.
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { Vector3 as V } from 'three';

export async function checkGuests(room) {
  const { outputFiles } = await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
    export {Walker} from './src/geometry/life/walker';
    export {sit} from './src/geometry/life/roomSeat';
    export {P,POSE,BALL} from './src/geometry/life/bodyMesh';
    export {soleInWorld} from './src/geometry/life/gait';
    export {seats,posts} from './src/geometry/palmenhaus/butterfly/index';
    export {seats as terrace,posts as waiters} from './src/geometry/palmenhaus/exterior/index';
    export {tables,tubs} from './src/geometry/palmenhaus/exterior/layout';
    export {PAVING} from './src/geometry/terrace';`,
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    // The renderer's MessageChannel would keep this Node process alive.
    plugins: [
      {
        name: 'no-browser-yield',
        setup(b) {
          b.onLoad({ filter: /\/render\/breath\.ts$/ }, () => ({
            contents: 'export const due=()=>false, breath=async()=>{};',
          }));
        },
      },
    ],
  });
  globalThis.window ??= { innerWidth: 1000, innerHeight: 1000 };
  let m;
  try {
    m = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
  } catch (e) {
    throw new Error(e.message);
  }
  const { Walker, P, POSE, sit, soleInWorld } = m;
  // Accumulate the swept volume of each short segment in seat coordinates.
  // The seated tracks are functions of just one scalar (busy, -1..1).
  // Legs do not animate. Cover both adult builds, stature and stance limits.
  const cache = new Map();
  function sweep(seat, rest) {
    const key = JSON.stringify([seat, rest]);
    if (cache.has(key)) return cache.get(key);
    const boxes = new Map();
    function trace(name, a, b, r) {
      for (let i = 0; i <= 8; i++) {
        const k = name + i;
        const q = a.clone().lerp(b, i / 8);
        if (!boxes.has(k)) boxes.set(k, { name, lo: q.clone().addScalar(-r), hi: q.clone().addScalar(r) });
        const box = boxes.get(k);
        box.lo.min(q.clone().addScalar(-r));
        box.hi.max(q.addScalar(r));
      }
    }
    for (const kind of ['man', 'woman'])
      for (const size of [0.945, 0.995, 1.045])
        for (const variation of [0, 1]) {
          const p = new Float32Array(POSE),
            w = new Walker({ p }, 0, kind, size, () => variation);
          const l = w.limbs;
          w.y = 0;
          if (seat) sit(w, seat, rest, variation);
          w.show(0, () => 0);
          const hip = p[P.Y] + size * (l.hip - p[P.DROP]);
          if (seat) assert.ok(Math.abs(hip - seat - 0.105) < 1e-5);
          trace('hips', new V(-0.09, hip, 0), new V(0.09, hip, 0), 0.1);
          trace('torso', new V(0, hip + 0.06, 0), new V(0, hip + 0.43, 0), 0.15);
          trace('head', new V(0, hip + 0.54, 0), new V(0, hip + 0.78, 0), 0.12);
          for (const s of [-1, 1]) {
            const sole = new V(...soleInWorld(p, 0, l, s > 0)),
              yaw = p[s > 0 ? P.RYAW : P.LYAW];
            const pitch = p[s > 0 ? P.RP : P.LP],
              piv = m.BALL * l.hip,
              toe = 0.194 * l.foot;
            const toeLift = sole.y + size * (piv - toe) * Math.sin(pitch);
            if (seat) assert.ok(Math.abs(toeLift - (rest?.height ?? 0)) < 1e-5, 'unreachable foot');
            if (rest) assert.ok(Math.abs(sole.z + 0.08 - rest.forward) < 0.012, 'shoe missed rail');
            const roll = size * (piv * (1 - Math.cos(pitch)) + l.ankle * Math.sin(pitch));
            const ankle = sole
              .clone()
              .add(
                new V(
                  roll * Math.sin(yaw),
                  size * (piv * Math.sin(pitch) + l.ankle * Math.cos(pitch)),
                  roll * Math.cos(yaw),
                ),
              );
            const h = new V(s * l.hipX * size, hip, 0);
            const t = ankle.clone().sub(h),
              d = t.length();
            t.normalize();
            const a = size * (l.hip - l.knee),
              b = size * (l.knee - l.ankle),
              u = Math.min(a, (a * a + d * d - b * b) / (2 * d));
            const f = new V(Math.sin(0.8 * yaw), 0, Math.cos(0.8 * yaw));
            const knee = h
              .clone()
              .addScaledVector(t, u)
              .addScaledVector(f.addScaledVector(t, -t.dot(f)).normalize(), Math.sqrt(Math.max(0, a * a - u * u)));
            trace('thigh' + s, h, knee, 0.07 * l.leg * size);
            trace('shin' + s, knee, ankle, 0.054);
            const shoe = (z) =>
              sole
                .clone()
                .add(
                  new V(
                    Math.sin(yaw) * size * (piv + (z - piv) * Math.cos(pitch)),
                    0.045 + size * (piv - z) * Math.sin(pitch),
                    Math.cos(yaw) * size * (piv + (z - piv) * Math.cos(pitch)),
                  ),
                );
            trace('shoe' + s, shoe(-0.035), shoe(toe - 0.045), 0.045);
            // Sway and lean are independent of the hand motion while standing.
            for (const gesture of seat
              ? ['eat', 'talk', 'lap']
              : ['free', 'pockets', 'folded', 'phone', 'photo', 'call', 'carry']) {
              w.gesture = gesture;
              // Include both endpoints even when the sinusoidal animation never
              // reaches them. Padding covers interpolation between samples.
              for (let i = -32; i <= 32; i++) {
                w.busy = () => i / 32;
                w.show(0.25, () => 0);
                const j = s < 0 ? P.LA : P.RA,
                  A = p[j],
                  B = p[j + 1],
                  C = p[j + 2];
                const dir = new V(s * Math.sin(0.055), -Math.cos(A) * Math.cos(0.055), Math.sin(A) * Math.cos(0.055));
                const fore = new V(0, Math.sin(A), Math.cos(A))
                  .multiplyScalar(Math.cos(C))
                  .add(new V(-s * Math.sin(C), 0, 0))
                  .multiplyScalar(Math.sin(B))
                  .addScaledVector(dir, Math.cos(B))
                  .normalize();
                const shoulder = new V(s * l.shoulderX * size, (l.shoulder - l.hip) * size, 0);
                const elbow = shoulder.clone().addScaledVector(dir, (l.shoulder - l.elbow) * size);
                const hand = elbow.clone().addScaledVector(fore, (l.elbow - l.wrist + 0.105) * size);
                for (const q of [shoulder, elbow, hand])
                  q.applyAxisAngle(new V(1, 0, 0), p[P.LEAN]).add(new V(p[P.SWAY] * size, hip, 0));
                trace('arm' + s, shoulder, elbow, 0.049);
                trace(gesture + s, elbow, hand, 0.043);
              }
            }
          }
        }
    cache.set(key, [...boxes.values()]);
    return cache.get(key);
  }
  const obstacles = [];
  function box(name, x, z, y, top, w, d = w, round = false) {
    obstacles.push({ name, x, z, y, top, a: w / 2, b: d / 2, round });
  }
  const { centre, floor } = room;
  for (const t of room.tables) {
    const y = floor + room.level(t.x, t.z);
    box('table', centre + t.x, t.z, y + 0.738, y + 0.753, t.w, t.d, t.round);
    box('pedestal', centre + t.x, t.z, y, y + 0.738, 0.084, 0.084, true);
  }
  for (const t of m.tables) {
    box('terrace table', t.x, t.z, m.PAVING + 0.714, m.PAVING + 0.76, 0.922, 0.922, true);
    box('terrace stem', t.x, t.z, m.PAVING, m.PAVING + 0.714, 0.11, 0.11, true);
  }
  for (const { x, z } of m.tubs) box('tub', x, z, m.PAVING, 1, 0.84, 0.84, true);
  for (const [x, z] of room.trees) box('palm', centre + x, z, floor, floor + 0.83, 1.13, 1.13, true);
  for (const [x, z] of room.troughs) box('trough', x, z, floor, floor + 0.31, 0.35, 0.3);
  box('ivy pot', -27.14, 3.4, floor, floor + 0.66, 0.662, 0.662, true);
  box('ivy pot', -30.27, -1.68, floor, floor + 0.61, 0.625, 0.625, true);
  box('kitchen', centre + 12.19, -8.48, floor, floor + 1.118, 6.85, 1.87);
  box('bar', centre, -6.24, floor, floor + 1.02, 16.77, 0.612);
  box('lip', centre, -6.19, floor + 1.008, floor + 1.116, 16.92, 0.936);
  box('shelves', centre, -8.8, floor, floor + 2.74, 17.5, 0.9);
  box('till', -74.72, -3.43, 0.14, 1.2, 3.04, 0.75);
  const seated = [...room.seats, ...m.seats, ...m.terrace];
  for (const p of seated) {
    const stool = p.kind === 'stool';
    if (stool) {
      box('stool', p.x, p.z, p.y - 0.093, p.y, 0.36, 0.36, true);
      box('stool legs', p.x, p.z, p.y - 0.76, p.y - 0.093, 0.48, 0.48, true);
    } else {
      box(p.kind, p.x, p.z, p.y - 0.08, p.y, 0.46, 0.46, true);
      const back = p.kind === 'bench' ? 0.214 : 0.245;
      box('back', p.x - Math.sin(p.az) * back, p.z - Math.cos(p.az) * back, p.y, p.y + 0.46, 0.068, 0.068, true);
    }
  }
  const faults = new Map();
  function test(p, height) {
    const y = p.y - height;
    const near = obstacles.filter(
      (o) => Math.abs(o.x - p.x) < o.a + 1 && Math.abs(o.z - p.z) < o.b + 1 && o.top >= y && o.y < y + 2,
    );
    const c = Math.cos(p.az),
      s = Math.sin(p.az);
    for (const { name, lo, hi } of sweep(height, p.footrest)) {
      const x = p.x + (c * (lo.x + hi.x)) / 2 + (s * (lo.z + hi.z)) / 2,
        z = p.z + (c * (lo.z + hi.z)) / 2 - (s * (lo.x + hi.x)) / 2;
      const a = (Math.abs(c) * (hi.x - lo.x) + Math.abs(s) * (hi.z - lo.z)) / 2,
        b = (Math.abs(c) * (hi.z - lo.z) + Math.abs(s) * (hi.x - lo.x)) / 2;
      for (const o of near) {
        if (y + hi.y <= o.y || y + lo.y >= o.top) continue;
        const dx = Math.abs(x - o.x) - a,
          dz = Math.abs(z - o.z) - b;
        if (o.round) {
          // Transform the circle, not the box. A rotated world AABB gains up
          // to 41% at diagonal terrace chairs and swallows the sitter.
          const u = c * (o.x - p.x) - s * (o.z - p.z),
            v = s * (o.x - p.x) + c * (o.z - p.z);
          if (Math.hypot(Math.max(0, lo.x - u, u - hi.x), Math.max(0, lo.z - v, v - hi.z)) >= o.a) continue;
        } else if (dx >= o.a || dz >= o.b) continue;
        faults.set(
          [p.kind, name, o.name].join(' '),
          [p.x, p.z, x, z, y + lo.y, y + hi.y].map((v) => v.toFixed(3)),
        );
      }
    }
  }
  for (const p of seated) test(p, p.kind === 'stool' ? 0.76 : 0.46);
  for (const p of [...room.posts, ...m.posts, ...m.waiters]) {
    test(p, 0);
    if (p.way)
      for (const side of [-1, 1])
        for (let i = 0; i <= 120; i++) test({ ...p, x: p.way[0][0] + i * 0.05, az: (side * Math.PI) / 2 }, 0);
  }
  console.log('Guest clearances', seated.length, 'seats', faults);
  assert.equal(faults.size, 0);
}
