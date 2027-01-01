import { Part, type V3 } from './heroes/iconicKit';
import { pierce } from './openings';
import { offset } from './rings';
import type { Hole } from './heroes/hofburgWays';
import { cutsOf, ways, ceiling, openings, type ThroughWay } from './throughWays';

// Hand-drawn shopfronts have their own surfaces in front of the house
// wall. Keep the same room coordinates on either side of the entrance.
export function openFront(p: Part, house: string) {
  const cuts = openings.get(house);
  return cuts ? cutPart(p, cuts) : p;
}

function cutPart(p: Part, cuts: Hole[], keepFloor = false) {
  const q = new Part(),
    vertices = p.pos,
    light = p.light;
  const top = Math.max(...cuts.map((c) => c.top));
  p.tint.forEach((m, i) => {
    const at = i * 9,
      uv = p.rooms[i];
    const v = (k: number): V3 => [vertices[at + k], vertices[at + k + 1], vertices[at + k + 2]];
    const a = v(0),
      b = v(3),
      c = v(6);
    const left =
      (keepFloor && Math.max(a[1], b[1], c[1]) < 0.25) || Math.min(a[1], b[1], c[1]) >= top
        ? null
        : pierce(
            [
              [...a, uv?.[0] ?? 0, uv?.[1] ?? 0],
              [...b, uv?.[2] ?? 0, uv?.[3] ?? 0],
              [...c, uv?.[4] ?? 0, uv?.[5] ?? 0],
            ],
            cuts,
          );
    if (!left) {
      q.tri(m, a, b, c, light[i]);
      q.like(p, i);
    } else
      for (const tri of left) {
        const [a, b, c] = tri.map(([x, y, z]): V3 => [x, y, z]);
        q.tri(m, a, b, c, light[i]);
        q.like(p, i, true);
        if (uv) q.rooms[q.tint.length - 1] = tri.flatMap(([, , , u, v]) => [u, v]);
      }
  });
  p.free();
  return q;
}

// Follow the mitres through a bend with the floor, the springing
// lines and every course of the soffit meeting at the same section.
export function throughHall(way: ThroughWay) {
  const path = way.grille ? [...way.path, way.grille] : way.path;
  const p = new Part(),
    { width, osm } = way,
    r = width / 2,
    crown = ceiling(way);
  if (way.barrier) {
    const [[a, b], [x, z]] = path, gate = new Part();
    const iron = 'metal#4a4843';
    if (way.barrier === 'lift') {
      // Hanuschhof, single lifting beams at the two OSM barrier nodes.
      gate.box(iron, -r + 0.06, -r + 0.39, 0.2, 1.27, -0.21, 0.21, true);
      gate.box('metal#d8d7c9', -r + 0.2, r - 0.07, 0.91, 1.04, -0.05, 0.05, true);
      for (let u = -r + 0.42; u < r - 0.24; u += 0.48)
        gate.box('#a93628', u, u + 0.2, 0.908, 1.042, -0.052, 0.052, true);
    } else {
      const h = way.barrier === 'doors' ? crown - r : 2.45;
      for (const y of [0.31, 0.94, h - 0.12]) gate.box(iron, -r, r, y, y + 0.08, -0.04, 0.04, true);
      for (let i = -8; i <= 8; i++) {
        const u = i * (r - 0.03) / 8, w = i % 8 ? 0.013 : 0.034;
        gate.box(iron, u - w, u + w, 0.24, h - 0.04, -0.03, 0.03, true);
      }
    }
    p.add(gate, x, 0, z, Math.atan2(a - x, b - z));
    if (way.barrier === 'grating') return p;
  }
  const spring = way.skylight || way.arcade || way.joins ? crown : crown - r;
  const left = offset(path, -r, false),
    right = offset(path, r, false);
  const stone = 'slab#92877c',
    trim = '#c9bca5',
    plaster = Number(osm) % 2 ? '#ded5bf' : '#d8c9b4';
  const at = (i: number, t: number, y: number): V3 => [
    left[i][0] + t * (right[i][0] - left[i][0]),
    y,
    left[i][1] + t * (right[i][1] - left[i][1]),
  ];
  // One narrow horizontal strip straddles the crown. This avoids
  // coincident vertical rays on a long edge at the axis of the vault.
  const arc = (i: number, j: number) =>
    at(i, (1 - Math.cos((Math.PI * j) / 33)) / 2, j === 16 || j === 17 ? crown : spring + r * Math.sin((Math.PI * j) / 33));
  for (let i = 0; i + 1 < path.length; i++) {
    const k = i + 1;
    p.quad(stone, at(i, 0, 0.23), at(i, 1, 0.23), at(k, 1, 0.23), at(k, 0, 0.23));
    for (const side of way.arcade ? [0] : [0, 1]) {
      const [a, b] = side ? [k, i] : [i, k];
      p.quad(stone, at(a, side, 0.21), at(b, side, 0.21), at(b, side, 0.68), at(a, side, 0.68));
      p.quad(plaster, at(a, side, 0.68), at(b, side, 0.68), at(b, side, spring), at(a, side, spring), 0.78);
    }

    const [x, z] = path[i],
      [u, v] = path[k],
      L = Math.hypot(u - x, v - z);
    const yaw = Math.atan2(x - u, z - v);
    if (way.skylight || way.arcade || way.joins) {
      p.quad(way.skylight ? 'glass#abc1cb' : plaster, at(i, 0, crown), at(k, 0, crown), at(k, 1, crown), at(i, 1, crown));
      const q = new Part();
      if (way.skylight) {
        const frame = 'metal#544840',
          bars = Math.ceil(L / 1.15);
        for (let j = 0; j < bars; j++) {
          const t = ((j + 0.5) * L) / bars;
          q.box(frame, -r, r, crown - 0.12, crown, -t - 0.028, -t + 0.028, true);
        }
        for (let j = -3; j <= 3; j++) q.box(frame, (r * j) / 4 - 0.025, (r * j) / 4 + 0.025, crown - 0.08, crown, -L, 0, true);
      } else if (way.arcade) {
        q.box(trim, r - 0.22, r, crown - 0.28, crown, -L, 0, true);
        q.box(stone, r - 0.33, r, 0.21, crown - 0.28, -L / 2 - 0.19, -L / 2 + 0.19, true);
      }
      p.add(q, x, 0, z, yaw);
    } else
      p.curve(() => {
        // Short panels keep shallow grazing triangles well conditioned on long runs.
        const panels = Math.ceil(L / 5);
        const point = (panel: number, j: number): V3 => {
          const a = arc(i, j),
            b = arc(k, j),
            t = panel / panels;
          return [a[0] + t * (b[0] - a[0]), a[1], a[2] + t * (b[2] - a[2])];
        };
        for (let n = 0; n < panels; n++)
          for (let j = 0; j < 33; j++) p.quad(plaster, point(n, j), point(n + 1, j), point(n + 1, j + 1), point(n, j + 1), 0.68);
      });
    if (way.grille && k === path.length - 1) {
      // Behind this grille is the riding school's stable yard. The
      // public floor ends where the link meets the longitudinal hall.
      const gate = new Part(),
        iron = 'metal#403e37';
      for (const y of [0.29, 0.95, 2.14, crown - 0.08]) gate.box(iron, -r, r, y, y + 0.065, -0.04, 0.04, true);
      for (let n = -8; n <= 8; n++) {
        const x = (r * n) / 8,
          w = n % 8 ? 0.013 : 0.036;
        gate.box(iron, x - w, x + w, 0.25, crown, -0.024, 0.024, true);
      }
      p.add(gate, x + (1.47 * (u - x)) / L, 0, z + (1.47 * (v - z)) / L, yaw);
    }
    if (way.joins) continue;
    const bays = Math.max(1, Math.round(L / 5));
    for (let j = 0; j < bays; j++) {
      const t = (j + 0.5) / bays;
      if (way.gilded && j) {
        const q = new Part(),
          gold = 'metal#b79859';
        q.arc(trim, 0, spring, r - 0.13, r + 0.01, -0.125, 0.125, 0, Math.PI, 32, true);
        q.arc(gold, 0, spring, r - 0.155, r - 0.125, -0.05, 0.05, 0, Math.PI, 32, true);
        for (const s of [-1, 1]) {
          q.lathe(
            'marble#afa18e',
            [
              [0.15, 0.23],
              [0.15, 0.5],
              [0.1, 0.56],
              [0.093, spring - 0.23],
              [0.145, spring - 0.16],
              [0.145, spring],
            ],
            s * (r - 0.07),
            0,
            14,
          );
          q.lathe(
            gold,
            [
              [0.15, spring - 0.22],
              [0.16, spring - 0.16],
              [0.16, spring - 0.11],
            ],
            s * (r - 0.07),
            0,
            14,
          );
        }
        p.add(q, x + ((u - x) * j) / bays, 0, z + ((v - z) * j) / bays, yaw);
      }
      p.lathe(
        'metal#504335',
        [
          [0.12, crown - 0.28],
          [0.18, crown - 0.21],
          [0.06, crown - 0.15],
          [0.035, crown],
        ],
        x + t * (u - x),
        z + t * (v - z),
        12,
      );
      p.ball('lamp#ffe2ab', [x + t * (u - x), crown - 0.38, z + t * (v - z)], 0.155, 10);
    }
  }
  // A short link enters the side of a taller vault. Its ceiling stops at
  // the jambs. The vault keeps its continuous paving across the junction.
  if (way.joins) {
    const main = ways.filter((w) => way.joins!.includes(w.osm));
    return cutPart(
      p,
      main.flatMap((w) => cutsOf.get(w)!),
    );
  }
  if (way.arcade) return p;
  for (const i of [0, path.length - 1]) {
    if (!way.skylight)
      for (let j = 0; j < 33; j++) {
        const a = arc(i, j),
          b = arc(i, j + 1),
          c: V3 = [b[0], crown, b[2]],
          d: V3 = [a[0], crown, a[2]];
        if (j !== 16 && j !== 15) p.tri(trim, i ? b : a, i ? a : b, c);
        if (j !== 16 && j !== 17) p.tri(trim, i ? c : a, i ? a : c, d);
      }
    const q = new Part(),
      [x, z] = path[i],
      [u, v] = path[i ? i - 1 : 1];
    const depth = Math.min(r, 0.43 * Math.hypot(u - x, v - z));
    for (const s of [-1, 1]) {
      const a = s * (r - 0.075);
      q.box('sash#604233', a - 0.034, a + 0.034, 0.26, 2.25, -depth, -0.04, true);
      for (const y of [0.38, 1.1, 2.12]) q.box('sash#725039', a - 0.049, a + 0.049, y, y + 0.087, -depth, -0.04, true);
      q.box('metal#80684a', a - 0.052, a + 0.052, 1.12, 1.38, -depth + 0.06, -depth + 0.15, true);
    }
    p.add(q, x, 0, z, Math.atan2(x - u, z - v));
  }
  const links = ways.filter((w) => w.joins?.includes(osm));
  return links.length
    ? cutPart(
        p,
        links.flatMap((w) => cutsOf.get(w)!),
        true,
      )
    : p;
}

// Landmark walls and their opening must live in the same streaming group.
export function openLandmark(p: Part, name: string) {
  const hall = openFront(p, name);
  for (const way of ways) if (way.houses[0] === name) hall.add(throughHall(way), 0, 0, 0);
  return hall;
}
