import { blutEntry, laneLamps } from './blutEntry';
import { museumCases, museumCourt, museumDoors, museumSlabs } from './museumPassage';
import { domherrenWalk } from './domherrenWalk';
import { teaPassage } from './teaPassage';
import type { BuildingRecord, Pt2 } from '../types';
import { Part, type V3 } from './heroes/iconicKit';
import { inStairOpening } from './entranceWalk';
import { pierce } from './openings';
import { offset } from './rings';
import type { Hole } from './heroes/hofburgWays';
import { barrel, ceiling, riseOf, springOf } from './portalSection';
import { orderGallery, orderTrellis } from './orderCourt';
import { orderReveal, orderSetts, orderWall } from './orderVault';
import { orderWalk } from './orderWalk';
import { cutsOf, ways, openings, type ThroughWay } from './throughWays';

// Hand-drawn shopfronts have their own surfaces in front of the house
// wall. Keep the same room coordinates on either side of the entrance.
export function openFront(p: Part, house: string) {
  // The skirt sealing a shopfront against a slope must stop at street
  // level above an open stair, or it hangs in front of the lower sign.
  const v = p.pos;
  for (let i = 0; i < v.length; i += 3)
    if (v[i + 1] < .2 && inStairOpening(v[i], v[i + 2])) v[i + 1] = .2;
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

// The two jambs meet an oblique wall at different depths. Project each
// separately, including in the inner rings of a courtyard house.
function jamb([x, z]: Pt2, dx: number, dz: number, rings: Pt2[][]): Pt2 {
  let depth = Infinity;
  for (const ring of rings) for (let i = 0; i < ring.length; i++) {
    const [a, b] = ring[i], [u, v] = ring[(i + 1) % ring.length];
    const det = dx * (v - b) - dz * (u - a);
    if (Math.abs(det) < 1e-5) continue;
    const t = ((a - x) * dz - (b - z) * dx) / det;
    if (t < 0 || t > 1) continue;
    const d = ((a - x) * (v - b) - (b - z) * (u - a)) / det;
    if (Math.abs(d) < Math.abs(depth)) depth = d;
  }
  return Math.abs(depth) < 1.15 ? [x + dx * depth, z + dz * depth] : [x, z];
}

export function throughHall(way: ThroughWay, house?: BuildingRecord) {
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
  const section = barrel(way);
  const spring = section ? springOf(way) : crown;
  const left = offset(path, -r, false),
    right = offset(path, r, false);
  // Keep the threshold at least as long as the walkable centre line.
  // On an oblique wall one jamb can sit behind the edge of the paving.
  const sill = [left.slice(), right.slice()];
  if (house) {
    const rings = [house.outer, ...house.holes];
    for (const i of [0, path.length - 1]) {
      if (i && (way.joins || way.grille)) continue;
      const [x, z] = path[i], [u, v] = path[i ? i - 1 : 1];
      const l = Math.hypot(u - x, v - z);
      for (const [side, edge] of [left, right].entries()) {
        const [a, b] = jamb(edge[i], (u - x) / l, (v - z) / l, rings);
        edge[i] = [a, b];
        if ((a - x) * (u - x) + (b - z) * (v - z) < 0) sill[side][i] = edge[i];
      }
    }
  }
  const stone = way.finish === 'tea' ? 'terrazzo#8c8277' : way.finish ? 'slab#a79a86' : 'slab#92877c',
    trim = '#c9bca5',
    plaster = way.finish === 'tea' ? 'teavault#e1bb72' : way.finish ? '#e3ddd1' : Number(osm) % 2 ? '#ded5bf' : '#d8c9b4';
  const at = (i: number, t: number, y: number): V3 => [
    left[i][0] + t * (right[i][0] - left[i][0]),
    y,
    left[i][1] + t * (right[i][1] - left[i][1]),
  ];
  const floor = (i: number, side: number): V3 => [sill[side][i][0], 0.23, sill[side][i][1]];
  const arc = (i: number, j: number) => {
    const [across, y] = section![j];
    return at(i, (across + r) / width, y);
  };
  for (let i = 0; i + 1 < path.length; i++) {
    const k = i + 1;
    p.quad(stone, floor(i, 0), floor(i, 1), floor(k, 1), floor(k, 0));
    const [x, z] = path[i],
      [u, v] = path[k],
      L = Math.hypot(u - x, v - z);
    const yaw = Math.atan2(x - u, z - v);
    const groin = way.finish === 'singer' || way.finish === 'orderCourt';
    // The top of a wall and the foot of the vault must use the same
    // vertices. A long straight edge opposite several shorter ones can
    // leak a row of sky pixels after projection and subpixel rounding.
    const panels = !section ? 1 : groin ? 3 : Math.ceil(L / 5);
    const point = (n: number, j: number): V3 => {
      // The transverse bays are placed in the local frame of orderWalk.
      // Only their outer ends follow the mitre of the street jambs.
      if (groin && (n === 1 || n === 2)) {
        const across = Math.fround(section![j][0]), along = Math.fround(n === 1 ? -.44 : .44 - L);
        const c = Math.cos(yaw), s = Math.sin(yaw);
        return [x + across*c + along*s, section![j][1], z - across*s + along*c];
      }
      const a = arc(i, j), b = arc(k, j), t = n / panels;
      return [a[0] + t * (b[0] - a[0]), a[1], a[2] + t * (b[2] - a[2])];
    };
    for (const side of way.arcade ? [0] : [0, 1]) {
      const edge = Array.from({ length: panels + 1 }, (_, n) =>
        section ? point(n, side * 33) : at(n ? k : i, side, spring));
      if (side) edge.reverse();
      const foot = (v: V3, y: number): V3 => [v[0], y, v[2]];
      for (let j = 1; j < edge.length; j++) {
        if (groin && j === 2) continue; // The wall follows each transverse arch in orderVault.
        const a = edge[j - 1], b = edge[j];
        if (groin || way.finish === 'orderGate' || way.finish === 'zwettl' || osm === blutEntry) {
          orderWall(p, foot(a, .21), foot(b, .21), spring);
          continue;
        }
        p.quad(stone, foot(a, .21), foot(b, .21), foot(b, .68), foot(a, .68));
        p.quad(plaster, foot(a, .68), foot(b, .68), b, a, .78);
      }
    }
    const lay = (paving: Part) => {
      // Map each paving stone to the actual mitre at either end of this run.
      for (let j = 0; j < paving.pos.length; j += 3) {
        const side = (paving.pos[j] + r) / width, t = -paving.pos[j + 2] / L;
        const a = at(i, side, 0), b = at(k, side, 0);
        paving.pos[j] = a[0] + t * (b[0] - a[0]);
        paving.pos[j + 2] = a[2] + t * (b[2] - a[2]);
      }
      p.add(paving, 0, 0, 0);
    };
    if (!section) {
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
        for (let n = 0; n < panels; n++) if (!groin || n !== 1)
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
    if (way.finish === 'orderGate' || osm === blutEntry) {
      // The little arched doorway on Stephansplatz has no headroom for
      // suspended pendants. Its existing glazing frame forms the reveal.
      const q = new Part();
      const floor = new Part();
      orderSetts(floor, r, L, 0);
      lay(floor);
      if (osm === blutEntry) {
        laneLamps(q, L, r, spring, i === 0);
        p.add(q, x, 0, z, yaw);
        continue;
      }
      if (i === 0) orderReveal(q, r, spring, r, 0.165);
      if (k === path.length - 1) {
        const reveal = new Part();
        orderReveal(reveal, r, spring, r, 0.65);
        q.add(reveal, 0, 0, -L, Math.PI);
      }
      q.box('metal#493f35', -0.14, 0.14, crown - 0.07, crown, -L / 2 - 0.14, -L / 2 + 0.14, true);
      q.box('lamp#ffedc2', -0.115, 0.115, crown - 0.09, crown - 0.07, -L / 2 - 0.115, -L / 2 + 0.115, true);
      p.add(q, x, 0, z, yaw);
      continue;
    }
    if (way.finish === 'tea' || way.finish === 'domherren') {
      const q = new Part();
      if (way.finish === 'tea') teaPassage(q, L, r, spring);
      else domherrenWalk(q, L, r, spring);
      p.add(q, x, 0, z, yaw);
      continue;
    }
    if (way.finish === 'zwettl') {
      const q = new Part();
      const reverse = way.osm === '353893669';
      if (!reverse) museumCourt(p);
      if (reverse ? k === path.length - 1 : i === 0) museumDoors(q, r, L, reverse);
      museumCases(q, r, L, way.osm === '353893662');
      // The overhead woodwork of the existing portal ends at 3.10 m.
      // Beyond it the flat soffit is divided into bays by plaster beams.
      const n = Math.ceil(L / 4.8);
      const slabs = new Part();
      museumSlabs(slabs, r, L, n);
      lay(slabs);
      for (let j = 0; j < n; j++) {
        const t = -L * (j + 0.5) / n;
        q.box('metal#776a55', -0.25, 0.25, crown - 0.08, crown, t - 0.25, t + 0.25, true);
        q.box('lamp#ffe6b7', -0.21, 0.21, crown - 0.105, crown - 0.08, t - 0.21, t + 0.21, true);
        if (j) q.box(plaster, -r, r, crown - 0.18, crown, -L * j / n - 0.12, -L * j / n + 0.12, true);
      }
      p.add(q, x, 0, z, yaw);
      continue;
    }
    if (groin) {
      if (way.finish === 'singer') orderGallery(p);
      else orderTrellis(p);
      const q = new Part();
      orderWalk(q, way, L, spring, riseOf(way));
      p.add(q, x, 0, z, yaw);
      continue;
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
  if (way.finish === 'domherren' || way.finish === 'singer' || way.finish === 'orderGate') {
    for (const [i, mat] of p.tint.entries()) {
      if (mat.startsWith('lamp#')) p.tint[i] = mat.replace('lamp#', 'pendant#');
      else if (mat.startsWith('dado#')) p.tint[i] = 'dado-' + osm + mat.slice(4);
      else if (/^(plaster|slab|limestone)?#/.test(mat)) p.tint[i] = 'passage-' + osm + mat.slice(mat.indexOf('#'));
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
  if (way.arcade || way.finish || osm === blutEntry) return p;
  for (const i of [0, path.length - 1]) {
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
