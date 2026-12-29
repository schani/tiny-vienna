import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { festoon, leaf, palmette } from '../heroes/ringOrnament';
import { archivolt } from './arkaden/kit';
import { blocks, bracket, clearStamps } from './palais-ephrussi/kit';
import { skylight, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import * as survey from './marc-aurel-strasse-6/survey';
import { IRON, PLINTH, SASH, SHADE, SHOP, storeys, TRIM, WALL } from './marc-aurel-strasse-6/parts';
import { corner, T } from './marc-aurel-strasse-6/corner';

/**
 * Marc-Aurel-Hof, Marc-Aurel-Strasse 6. Storeys, axes and members measured in the photo "Wien 01 Sterngasse 04 a", made square
 * with a camera fitted to the survey; end of the Sterngasse front after "Wien 01 Theodor-Herzl-Stiege a"; plan, eaves and roofs
 * from Vienna's survey, dome from its laser scan. The city keeps the house as three records.
 */
const A0: Pt2 = [246.56, -670.86];
const A1: Pt2 = [229.13, -655.91];
const S0: Pt2 = [229.92, -647.81];
const S1: Pt2 = [250.7, -635.64];
const GREY = '#7b7974';
const BROWN = '#5b4338';

/** two leaves with panels, handle and light above */
function door(q: Part, x: number, w: number, lo: number, hi: number, z: number, m: string): void {
  q.box(m, x - w / 2, x + w / 2, lo, hi, z - 0.08, z);
  for (const s of [-1, 1]) { const c = x + (s * w) / 4; for (const [a, b] of [[0.12, 0.4], [0.46, 0.94]]) { const [y0, y1] = [lo + (hi - lo) * a, lo + (hi - lo) * b]; q.box(m, c - w * 0.19, c + w * 0.19, y0, y1, z, z + 0.035); q.box(m, c - w * 0.14, c + w * 0.14, y0 + 0.06, y1 - 0.06, z + 0.035, z + 0.055); } }
  q.box(SHADE, x - 0.012, x + 0.012, lo, hi, z, z + 0.01); q.limb('metal#b9a878', [x + 0.09, lo + 0.95, z + 0.07], [x + 0.09, lo + 1.15, z + 0.07], 0.018, 0.018, 6);
}

/** arched entrance between banded pillars under a ledge with a segment gable */
function portal(q: Part, x: number): void {
  const z = 0.42;
  const o: Win = { x, w: 1.42, lo: 0.2, hi: 4.72, arch: true };
  const [a, b] = [x - 1.68, x + 1.68];
  q.wall(WALL, a, b, -0.3, 5.3, [o], z, 0.75);
  for (const [s, e] of [[a, -1], [b, 1]]) q.quad(WALL, ...(e < 0 ? [[s, -0.3, 0], [s, -0.3, z], [s, 5.3, z], [s, 5.3, 0]] : [[s, -0.3, z], [s, -0.3, 0], [s, 5.3, 0], [s, 5.3, z]]) as [V3, V3, V3, V3]);
  for (const s of [-1, 1]) {
    const c = x + s * 1.24;
    blocks(q, TRIM, c - 0.42, c + 0.42, 0.9, 4.9, 0.4, z, 0.1, { len: 9 }); q.box(PLINTH, c - 0.46, c + 0.46, -0.3, 0.85, z, z + 0.13);
    bracket(q, TRIM, c, 4.86, 5.4, z, 0.32, 0.34); q.box(TRIM, c - 0.46, c + 0.46, 4.78, 4.88, z, z + 0.16);
    q.box(TRIM, x + s * 0.76 - 0.05, x + s * 0.76 + 0.05, 0.2, 4.0, z, z + 0.07);
  }
  archivolt(q, TRIM, x, 4.01, [[0.71, 0.86, z + 0.08], [0.86, 0.93, z + 0.13]]);
  q.detail(0.05, () => { palmette(q, TRIM, x, 4.66, z + 0.1, 0.5, 0.46, 0.1, 7); for (const s of [-1, 1]) leaf(q, TRIM, [x + s * 0.2, 4.82], [x + s * 0.72, 4.62], 0.18, z + 0.04, 0.09, s * 0.07); });
  door(q, x, 1.42, 0.24, 3.5, z - 0.6, BROWN); q.pane({ ...o, lo: 3.5 }, z - 0.62, BROWN, 2, 1, 0.08);
  q.box(PLINTH, x - 0.8, x + 0.8, 0.2, 0.34, z - 0.75, z + 0.3);
  // ledge, dark board with the name, gable
  q.run([[a - 0.05, z], [b + 0.05, z]], [[0, 5.3], [0.1, 5.34], [0.14, 5.46], [0.14, 5.52], [0, 5.56]], TRIM);
  q.box(WALL, a, b, 5.3, 6.24, 0, z);
  q.box('#3d3a36', x - 0.98, x + 0.98, 5.68, 5.98, z, z + 0.03); q.text('#cbb98a', 'MARC AUREL-HOF', x, 5.76, 0.15, z + 0.03, 0.01);
  for (const s of [-1, 1]) { q.box(TRIM, x + s * 1.34 - 0.2, x + s * 1.34 + 0.2, 5.62, 6.06, z, z + 0.06); q.detail(0.04, () => { q.arc(TRIM, x + s * 1.34, 5.84, 0.09, 0.14, z + 0.06, z + 0.1, 0, Math.PI * 2, 12); q.ball(TRIM, [x + s * 1.34, 5.84, z + 0.08], 0.05, 7); }); }
  q.run([[a - 0.05, 0], [a - 0.05, z], [b + 0.05, z], [b + 0.05, 0]].slice(1, 3) as Pt2[], [[0, 6.12], [0.1, 6.16], [0.14, 6.24], [0.38, 6.3], [0.42, 6.42], [0.42, 6.48], [0, 6.52]], TRIM);
  q.box(TRIM, a - 0.05, b + 0.05, 6.24, 6.5, 0, z + 0.36);
  // gable: two thirds of a half circle, sunk field with shell
  const [cy, r] = [5.84, 1.74]; const e = Math.asin((6.5 - cy) / r);
  q.arc(TRIM, x, cy, r - 0.26, r - 0.1, 0, z + 0.2, e, Math.PI - e, 18); q.arc(TRIM, x, cy, r - 0.1, r, 0, z + 0.36, e, Math.PI - e, 18);
  q.curve(() => { for (let i = 0; i < 16; i++) { const [u, v] = [i, i + 1].map((k) => e + (k * (Math.PI - 2 * e)) / 16); q.quad(WALL, [x + Math.cos(v) * (r - 0.2), 6.5, z], [x + Math.cos(u) * (r - 0.2), 6.5, z], [x + Math.cos(u) * (r - 0.2), Math.max(6.5, cy + Math.sin(u) * (r - 0.2)), z], [x + Math.cos(v) * (r - 0.2), Math.max(6.5, cy + Math.sin(v) * (r - 0.2)), z], 0.92); } });
  q.detail(0.05, () => { palmette(q, TRIM, x, 6.54, z, 1.0, 0.66, 0.12, 9); festoon(q, TRIM, x - 1.0, x - 0.4, 6.86, z + 0.03, 0.14, 0.05); festoon(q, TRIM, x + 0.4, x + 1.0, 6.86, z + 0.03, 0.14, 0.05); });
}

function street(q: Part, l: number): void {
  const axes = Array.from({ length: 9 }, (_, i) => 1.68 + i * 2.44);
  storeys(q, l, axes, 4);
  const holes: Win[] = [];
  const shops: Win[] = [];
  axes.forEach((x, i) => {
    if (i < 4) { holes.push({ x, w: 1.02, lo: 3.98, hi: 5.36 }); shops.push({ x, w: i % 2 ? 1.3 : 1.5, lo: i === 2 ? 0.24 : 0.75, hi: 2.98 }); }
    else if (i < 7 && i > 4) { holes.push({ x, w: 1.12, lo: 3.78, hi: 5.2 }); shops.push({ x, w: 1.12, lo: 0.24, hi: 3.12 }); }
    else if (i > 6) shops.push({ x, w: 1.4, lo: 0.42, hi: 4.94 });
  });
  const cut = axes[4];
  const part = (x0: number, x1: number): void => {
    const mine = [...holes, ...shops].filter((o) => o.x > x0 && o.x < x1);
    // openings above each other need a wall of their own
    const two = mine.some((o) => o.hi < 3.4);
    if (two) { q.wall(WALL, x0, x1, -0.3, 3.45, mine.filter((o) => o.hi < 3.4), 0, 0.32); q.wall(WALL, x0, x1, 3.45, 5.6, mine.filter((o) => o.hi > 3.4), 0, 0.32); } else q.wall(WALL, x0, x1, -0.3, 5.6, mine, 0, 0.32);
    blocks(q, WALL, x0, x1, 1.0, 5.6, 0.42, 0, 0.055, { wins: mine.map((o) => ({ ...o, w: o.w + 0.2, lo: o.lo - 0.1, hi: o.hi + 0.1 })), len: 60 });
  };
  part(0, cut - 1.68); part(cut + 1.68, axes[6] + 1.2); part(axes[6] + 1.2, l);
  portal(q, cut);
  for (const o of holes) { q.pane(o, -0.24, SASH, 2, 0, 0.085); q.box(TRIM, o.x - 0.66, o.x + 0.66, o.lo - 0.12, o.lo, -0.24, 0.09); }
  for (const o of shops) {
    const i = axes.indexOf(o.x);
    if (i > 6) {
      q.pane({ ...o, hi: 2.86 }, -0.26, SHOP, 1, 1, 0.08, '#46545a'); q.pane({ ...o, lo: 2.94 }, -0.26, SHOP, 1, 1, 0.08, '#46545a'); q.box(SHOP, o.x - o.w / 2, o.x + o.w / 2, 2.82, 2.98, -0.3, -0.18);
      q.box('#8a989d', o.x - o.w / 2 + 0.08, o.x + o.w / 2 - 0.08, 3.9, 4.86, -0.265, -0.235); q.box(SHOP, o.x - o.w / 2, o.x + o.w / 2, 0.2, 0.44, -0.32, -0.06);
      if (i === 7) { q.box('#e8e8e4', o.x - 0.02, o.x + 0.46, 2.3, 2.72, -0.24, 0.12); q.detail(0.03, () => { q.arc('#3a3d3f', o.x + 0.22, 2.51, 0.02, 0.17, 0.12, 0.125, 0, Math.PI * 2, 14); }); }
    } else if (i > 4) { door(q, o.x, 1.12, 0.24, 2.4, -0.24, BROWN); q.pane({ ...o, lo: 2.4 }, -0.26, BROWN, 2, 1, 0.07); }
    else { q.pane(o, -0.26, '#33302d', i === 2 ? 2 : 1, 1, 0.08, '#46545a'); if (o.lo > 0.5) q.box('#33302d', o.x - o.w / 2 - 0.04, o.x + o.w / 2 + 0.04, 0.6, 0.76, -0.26, 0.07); }
  }
  // dark board of the restaurant, brown slats between the two brown doors, house number
  q.box('#23211f', 0.35, cut - 1.75, 3.12, 3.82, 0, 0.14);
  q.box(TRIM, axes[5] - 0.95, axes[6] + 0.8, 3.22, 3.6, 0, 0.1);
  q.box('#24406e', axes[5] - 0.6, axes[5] - 0.36, 3.28, 3.52, 0.1, 0.13); q.text('#f0eee6', '6', axes[5] - 0.48, 3.33, 0.14, 0.13, 0.006);
  q.detail(0.04, () => { for (let y = 1.1; y < 2.7; y += 0.27) q.box('#6b5145', axes[5] + 0.72, axes[6] - 0.72, y, y + 0.24, 0.05, 0.09); });
  let from = 0;
  for (const o of [...shops.filter((s) => s.lo < 0.5), { x: cut, w: 3.36, lo: 0, hi: 0 }].sort((a, b) => a.x - b.x)) { if (o.x - o.w / 2 > from) q.box(PLINTH, from, o.x - o.w / 2, -0.3, 0.98, 0, 0.07); from = o.x + o.w / 2; }
  q.box(PLINTH, from, l, -0.3, 0.98, 0, 0.07);
}

/** the pavement climbs towards the steps at the end of the lane */
const climb = (s: number): number => 0.2 + s * 0.077;

function lane(q: Part, l: number): void {
  const axes = Array.from({ length: 9 }, (_, i) => 2.32 + i * 2.4);
  storeys(q, l, axes);
  const wins = axes.map((x, i): Win => (i ? { x, w: 1.38, lo: climb(x) + 0.78, hi: 5.0 } : { x, w: 1.16, lo: climb(x) + 0.04, hi: 4.7 }));
  q.wall(GREY, 0, l, -0.3, 5.6, wins, 0, 0.32);
  blocks(q, GREY, 0, l, 1.3, 5.6, 0.42, 0, 0.055, { wins: wins.map((o) => ({ ...o, w: o.w + 0.16, lo: 0, hi: o.hi + 0.1 })), len: 60 });
  wins.forEach((o, i) => {
    if (!i) {
      door(q, o.x, 1.16, o.lo, 2.9, -0.24, SHOP); q.pane({ ...o, lo: 2.9 }, -0.26, SHOP, 1, 1, 0.08);
      // flat metal roof on two bars, lamp boxes beside
      q.box('metal#b9bcbc', o.x - 0.95, o.x + 0.95, 5.12, 5.22, 0, 0.72, true); for (const s of [-1, 1]) q.limb('metal#b9bcbc', [o.x + s * 0.85, 5.12, 0.66], [o.x + s * 0.85, 4.1, 0.03], 0.022, 0.022, 5);
      return;
    }
    q.pane({ ...o, hi: 3.9 }, -0.26, SHOP, 1, 1, 0.08, '#46545a'); q.pane({ ...o, lo: 3.98 }, -0.26, SHOP, 3, 1, 0.07, '#46545a'); q.box(SHOP, o.x - 0.69, o.x + 0.69, 3.86, 4.02, -0.3, -0.18);
    q.box(PLINTH, o.x - 0.74, o.x + 0.74, o.lo - 0.1, o.lo, -0.26, 0.07);
  });
  const edges = [0, ...wins.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]), l];
  for (let i = 0; i + 1 < edges.length; i++) { const [a, b] = [edges[i], edges[i + 1]]; const h = i % 2 ? 0.62 : 1.3; if (i === 1) continue; q.prism(PLINTH, [[a, -0.3], [b, -0.3], [b, climb(b) + h - 0.2], [a, climb(a) + h - 0.2]], 0, 0.05); }
  // dark red banners square to the wall, one on each pier from the second on
  for (let i = 1; i < 8; i++) {
    const x = (axes[i] + axes[i + 1]) / 2;
    for (const y of [6.08, 4.05]) q.limb(IRON, [x, y, 0], [x, y, 0.92], 0.018, 0.018, 6);
    const [y0, y1] = [4.05, 6.08];
    q.quad('#5e2b35', [x, y0, 0.14], [x, y0, 0.88], [x, y1, 0.88], [x, y1, 0.14]); q.quad('#5e2b35', [x - 0.008, y0, 0.88], [x - 0.008, y0, 0.14], [x - 0.008, y1, 0.14], [x - 0.008, y1, 0.88]);
  }
  for (const x of [(axes[0] + axes[1]) / 2, (axes[2] + axes[3]) / 2]) { q.box('#303335', x - 0.22, x + 0.22, 3.35, 3.85, 0.05, 0.22); q.box('lamp#fff0cf', x - 0.15, x + 0.15, 3.42, 3.78, 0.22, 0.235); }
}

/** the survey's own dome is a fan round the middle of the corner */
const dome = (f: V3[]): boolean => f.some((v) => v[2] > 33) || f.every((v) => Math.hypot(v[0] - T[0], v[1] - T[1]) < 4.6);
const plan = { RING: survey.RING, COURTS: survey.COURTS, WALLS: survey.WALLS.map((w, i) => (i > 1 && i < 5 ? [...w.slice(0, 5), 0] : w)), FACES: survey.FACES.filter((f) => !dome(f)) };

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'marc-aurel-strasse-6';
  const p = new Part();
  p.on(A0, A1, street);
  p.on(S0, S1, lane);
  corner(p);
  const fronts = [0, ...Array.from({ length: 12 }, (_, i) => 13 + i)];
  // walls 2 to 4 are a slit of 12 cm in the outline, closed by the roof
  snug(p, plan, [...fronts, 2, 3, 4], [[6.6, 8.4], [10.6, 12.5], [14.4, 16.4], [18.2, 20.2], [22.2, 23.8]], { wall: '#d9d5ca', trim: '#e4e0d6', sash: '#e8e6df', tile: 'tile#75726d', flat: 'seam#8d9a92', side: '#d5d1c6' }, 25.1);
  // glass hatch in the roof to the court, a gap in the survey
  const hatch: V3[] = [[239.07, 28.6, -654.76], [240.42, 28.67, -655.95], [242.04, 27.3, -654.09], [240.63, 27.34, -652.95]];
  p.quad('glass#7f99a5', hatch[3], hatch[2], hatch[1], hatch[0]);
  for (let i = 0; i < 4; i++) p.limb('metal#8b9396', hatch[i], hatch[(i + 1) % 4], 0.06, 0.06, 5);
  for (const t of [0.25, 0.5, 0.75]) { const at = (a: V3, b: V3): V3 => a.map((v, k) => v + (b[k] - v) * t) as V3; p.limb('metal#8b9396', at(hatch[0], hatch[1]), at(hatch[3], hatch[2]), 0.035, 0.035, 5); }
  const dir = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const on = (a: Pt2, b: Pt2, s: number, d: number): Pt2 => { const u = dir(a, b); return [a[0] + u[0] * s + u[1] * d, a[1] + u[1] * s - u[0] * d]; };
  for (const [s, n] of [[5.5, 4], [14, 4]]) { const [x, z] = on(A0, A1, s, 5.4); stack(p, plan, x, z, 1.3, n, turn(A0, A1)); }
  for (const [s, n] of [[9, 4], [18, 3]]) { const [x, z] = on(S0, S1, s, 5.6); stack(p, plan, x, z, 1.3, n, turn(S0, S1)); }
  for (const s of [12, 17]) skylight(p, plan, on(S0, S1, s, 2.4), dir(S0, S1), 1.0, 1.3);
  group.add(...meshes(p, data, 'context-2755'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
