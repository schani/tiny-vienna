// Run every front in its own drawing coordinates, before ground fall,
// rotation, batching and distance filtering. Probe scored joints, not the
// edges of solid masonry or the glazing bars inside a fanlight.
import { openModels } from './walk_models.mjs';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
globalThis.Path2D = class {};
let building,
  fronts = 0,
  openings = 0,
  fans = 0,
  joints = 0;
const tolerance = 0.0001;
const mid = (a, b) => a.map((x, i) => (x + b[i]) / 2);
function check(arches, beds, pos, sides) {
  const lines = [];
  for (let i = 0; i < pos.length; i += 18) {
    const point = (j) => Array.from(pos.subarray(i + j, i + j + 3));
    lines.push([mid(point(0), point(15)), mid(point(3), point(6))]);
  }
  for (const arch of arches) {
    const n = arch.segments
      ? Math.max(arch.segments, Math.ceil(sides(arch.radius) / 2))
      : Math.max(8, sides(arch.radius) >> 1);
    arch.arc =
      arch.outline ??
      Array.from({ length: n + 1 }, (_, i) => [
        arch.radius * Math.cos((i * Math.PI) / n),
        arch.radius * Math.sin((i * Math.PI) / n),
      ]);
  }
  const horizontal = lines.filter(([a, b]) => Math.abs(a[1] - b[1]) < tolerance);
  for (const [a, b] of lines) {
    assert([...a, ...b].every(Number.isFinite), building);
    if (Math.abs(a[1] - b[1]) < tolerance) continue;
    const arch = arches.find(({ x, spring, arc }) => {
      const dx = b[0] - x,
        dy = b[1] - spring;
      if (Math.abs((a[0] - x) * dy - (a[1] - spring) * dx) > tolerance) return false;
      return arc.slice(1).some(([u, v], i) => {
        const [l, h] = arc[i],
          f = a[0] - x - l,
          g = a[1] - spring - h;
        return Math.abs(f * (v - h) - g * (u - l)) < tolerance && f * (f + l - u) + g * (g + h - v) < tolerance;
      });
    });
    assert(arch, building + ' misses intrados ' + a);
    for (const [u, v] of horizontal) {
      if (u[1] <= a[1] + tolerance || u[1] >= b[1] - tolerance) continue;
      const x = a[0] + ((b[0] - a[0]) * (u[1] - a[1])) / (b[1] - a[1]);
      assert(x < u[0] || x > v[0], building + ' joint crosses bed ' + u[1]);
    }
    assert(
      horizontal.some(([u, v]) => Math.abs(u[1] - b[1]) < tolerance && u[0] - tolerance <= b[0] && b[0] <= v[0] + tolerance),
      building + ' misses bed ' + b,
    );
    joints++;
  }
  const count = arches.length * beds.reduce((n, row) => n + 2 * (row.length - 1), 0);
  assert.equal(lines.length - horizontal.length, count, building);
  fans += arches.length;
}
globalThis.auditArch = check;
const { city, load } = await openModels(process.cwd(), [
  {
    name: 'arch-beds',
    setup(build) {
      build.onLoad({ filter: /archCourses\.ts$/ }, ({ path }) => {
        // Observe the pairs of triangles in the emitted mesh without adding
        // debug hooks or test-only data to the application.
        const src = readFileSync(path, 'utf8').replace('export function archCourses(', 'function draw(');
        return {
          contents:
            src +
            `
        export function archCourses(p,m,l,r,z,arches,beds) {
          const start=p.tint.length;
          draw(p,m,l,r,z,arches,beds);
          globalThis.auditArch(arches,beds,p.pos.subarray(start*9),sides);
        }`,
          loader: 'ts',
        };
      });
    },
  },
]);
const m = await load(
  'arches',
  `export {drawFront} from './fronts/build'; export {FRONTS} from './fronts'; export {PIECES} from './fronts/pieces'; export {ensureWinding} from './rings'; export {Part} from './heroes/iconicKit';`,
);
const wall = m.Part.prototype.wall;
m.Part.prototype.wall = function (...args) {
  openings += (args[5] ?? []).filter((w) => w.arch).length;
  return wall.apply(this, args);
};
// Independent screen for hand-drawn scores outside the shared layout.
// Work in Part-local XY so rotation and ground distortion cannot turn a
// good joint into a miss. A fan has several rays of one finish radiating
// from an opening. Ignore ironwork and bars inside the opening.
const proto = m.Part.prototype;
let pieces = new Map(),
  rings = 0;
const record = (p) => {
  if (!pieces.has(p)) pieces.set(p, { circles: [], marks: [], beds: [] });
  return pieces.get(p);
};
const { arc, quad, limb } = proto;
proto.arc = function (mat, x, y, r, R, z, Z, a = 0, b = Math.PI, ...rest) {
  if (R > 0.33 && a === 0 && b === Math.PI) record(this).circles.push({ x, y, r, R, z, Z });
  return arc.call(this, mat, x, y, r, R, z, Z, a, b, ...rest);
};
function mark(p, mat, a, b) {
  if (Math.abs(a[1] - b[1]) < 0.001) {
    record(p).beds.push([a, b, mat]);
  } else if (Math.abs(a[0] - b[0]) > 0.02 && Math.abs(a[1] - b[1]) > 0.02) {
    if (a[1] > b[1]) [a, b] = [b, a];
    record(p).marks.push([a, b, mat]);
  }
}
proto.quad = function (mat, a, b, c, d, light) {
  if (
    mat[0] === '#' &&
    a[2] === b[2] &&
    b[2] === c[2] &&
    c[2] === d[2] &&
    Math.abs(a[0] - d[0]) < 0.04 &&
    Math.abs(a[1] - d[1]) < 0.04 &&
    Math.abs(b[0] - c[0]) < 0.04 &&
    Math.abs(b[1] - c[1]) < 0.04 &&
    (Math.abs(a[0] - b[0]) > 0.1 || Math.abs(a[1] - b[1]) > 0.1)
  )
    mark(this, mat, mid(a, d), mid(b, c));
  return quad.call(this, mat, a, b, c, d, light);
};
proto.limb = function (mat, a, b, r, R, ...rest) {
  if (mat[0] === '#' && r <= 0.018 && R <= 0.018 && a[2] === b[2]) mark(this, mat, a, b);
  return limb.call(this, mat, a, b, r, R, ...rest);
};
function screen() {
  for (const { circles, marks, beds } of pieces.values()) {
    for (const { x, y, r, R, z, Z } of circles) {
      const distance = (a) => Math.hypot(a[0] - x, a[1] - y);
      const groups = new Map();
      for (const [a, b, mat] of marks) {
        if (a[2] < z - 0.01 || a[2] > Z + 0.02 || a[1] < y || distance(b) < R - 0.012) continue;
        if (Math.min(Math.abs(distance(a) - r), Math.abs(distance(a) - R)) > 0.065) continue;
        if (Math.abs((a[0] - x) * (b[1] - y) - (a[1] - y) * (b[0] - x)) > 0.015) continue;
        if (!groups.has(mat)) groups.set(mat, []);
        groups.get(mat).push([a, b]);
      }
      for (const [mat, fan] of groups) {
        if (fan.length < 4) continue;
        rings++;
        for (const [a, b] of fan) {
          const rim = (u) =>
            circles.some(
              (c) => c.x === x && c.y === y && Math.min(Math.abs(distance(u) - c.r), Math.abs(distance(u) - c.R)) < 0.009,
            );
          const bed = beds.some(
            ([l, h, color]) => mat === color && Math.abs(l[1] - b[1]) < 0.009 && (l[0] - b[0]) * (h[0] - b[0]) < 0.001,
          );
          assert(rim(a) && (rim(b) || bed), building + ' detached joint ' + mat + ' ' + a + ' to ' + b);
        }
      }
    }
  }
  pieces.clear();
}
for (const b of city.all) {
  building = b.id;
  const plan = m.FRONTS.get(b.id);
  if (!plan) continue;
  const ring = m.ensureWinding(b.outer, true),
    n = ring.length;
  m.drawFront(plan, ring, (k) => (ring === b.outer ? k : (n - 2 - k + n) % n), undefined, m.PIECES)?.free();
  screen();
  fronts++;
}
console.log({ fronts, openings, fans, joints, rings });
assert(fans >= 34 && joints >= 264 && rings > 0);
process.exit(0);
