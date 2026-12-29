import earcut from 'earcut';
import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3 } from '../heroes/iconicKit';
import { court, plainRows, roof, roofAt, scroll, swag } from '../heroes/palaceKit';
import info from './alte-post.json';
import { church } from './alte-post/church';
import { front } from './alte-post/fronts';
import { backs } from '../heroes/backs';
import { CHURCH, COURTS, FRONTS, OUTLINE, PALE, RETURNS, ROOF, SASH, SHEET, TRIM, WALL } from './alte-post/plan';

/**
 * Alte Post, Postgasse 8 to 12, with the Greek Catholic church of St. Barbara. Outline, eaves and roofs from the city's survey, laser model and
 * aerial photograph; the Postgasse after a photograph of 2016 and two of the 1940s (Wien Museum 158288, 158396), the other streets after the same
 * order but simpler, as no free photograph of them was at hand. See reference/landmarks/alte-post/meta.json.
 */

/** the triangles the roof is drawn with, as its faces are not quite flat */
const TILES: V3[][] = ROOF.flatMap((f) => {
  const o = f.reduce((s, v, i) => s + v[0] * f[(i + 1) % f.length][1] - v[1] * f[(i + 1) % f.length][0], 0) > 0 ? f : [...f].reverse();
  const t = earcut(o.flatMap(([x, z]) => [x, z]));
  return Array.from({ length: t.length / 3 }, (_, i) => [o[t[i * 3]], o[t[i * 3 + 1]], o[t[i * 3 + 2]]]);
});
/** roof lights as on the aerial photograph: long ones of two panes, one over each window axis and along the courts, where a slope is there to carry them */
function lights(p: Part) {
  const line = (a: Pt2, b: Pt2, n: number, h: number, [e0, e1]: [number, number], d0 = 0.95, d1 = 4.1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const bay = (l - e0 - e1) / n;
    const w = 0.74;
    for (let i = 0; i < n; i++) {
      const s = e0 + (i + 0.5) * bay;
      // inwards is to the left of the way from a to b, seen from above with z to the south
      const at = (u: number, d: number): V3 => { const [x, z] = [a[0] + ux * (s + u) + uz * d, a[1] + uz * (s + u) - ux * d]; return [x, roofAt(TILES, x, z), z]; };
      // only where both long edges and the middle lie in one plane
      const fits = (d: number) => {
        const [o, r, t] = [at(-w, d0)[1], at(w, d0)[1], at(-w, d)[1]];
        if (o < h - 1.6 || t - o < 0.25 || Math.abs(o - r) > 0.3) return false;
        for (let i = 0; i <= 8; i++) for (const e of [0, 0.5, 1]) if (Math.abs(at(-w * 1.15 + e * w * 2.3, d0 - 0.12 + ((d - d0 + 0.24) * i) / 8)[1] - (o + (r - o) * (e * 1.15 - 0.075) + (t - o) * ((i / 8) * (1 + 0.24 / (d - d0)) - 0.12 / (d - d0)))) > 0.16) return false;
        return true;
      };
      const end = [d1, d1 - 0.7, d0 + 1.6].find(fits) ?? 0;
      if (!end) continue;
      const [q0, q1, q2, q3] = [at(-w, d0), at(w, d0), at(w, end), at(-w, end)];
      const spot = (u: number, v: number, y: number): V3 => [0, 1, 2].map((j) => (q0[j] * (1 - u) + q1[j] * u) * (1 - v) + (q3[j] * (1 - u) + q2[j] * u) * v + (j === 1 ? y : 0)) as V3;
      const lay = (m: string, u0: number, u1: number, v0: number, v1: number, y: number) => { const v = [spot(u0, v0, y), spot(u1, v0, y), spot(u1, v1, y), spot(u0, v1, y)]; p.up(m, v[0], v[1], v[2]); p.up(m, v[0], v[2], v[3]); };
      lay('#7b8581', -0.09, 1.09, -0.045, 1.045, 0.17);
      for (const [u, v, r] of [[0, 0, 0], [1, 0, 1], [1, 1, 2], [0, 1, 3]]) { const o = [[1, 0], [1, 1], [0, 1], [0, 0]][r]; p.limb('#4f5957', spot(u, v, 0.2), spot(o[0], o[1], 0.2), 0.05, 0.05, 4); }
      // sides of the frame down to the tiles
      const c = [spot(-0.09, -0.045, 0), spot(1.09, -0.045, 0), spot(1.09, 1.045, 0), spot(-0.09, 1.045, 0)];
      c.forEach((a, j) => { const b = c[(j + 1) % 4]; const [s, t]: V3[] = [[a[0], a[1] + 0.17, a[2]], [b[0], b[1] + 0.17, b[2]]]; p.quad('#7b8581', a, b, t, s, 0.85); p.quad('#7b8581', b, a, s, t, 0.85); });
      const cut = end > d0 + 2 ? 0.36 : 0;
      lay('sky#4c6472', 0.04, 0.96, 0.02, cut || 0.98, 0.2);
      if (cut) { lay('sky#3b4f5f', 0.04, 0.96, cut + 0.03, 0.98, 0.2); p.limb('#4f5957', spot(0, cut + 0.015, 0.2), spot(1, cut + 0.015, 0.2), 0.045, 0.045, 4); }
    }
  };
  for (const f of FRONTS) if (f.n) line(f.a, f.b, f.n, f.h, f.ends ?? [0, 0]);
  for (const c of COURTS.slice(0, 2)) c.ring.forEach((v, i) => {
    const w = c.ring[(i + 1) % c.ring.length];
    const l = Math.hypot(w[0] - v[0], w[1] - v[1]);
    // the rings run so that the roofs lie on the same side as at the fronts, or the other way round
    if (l > 6) for (const [a, b] of [[v, w], [w, v]]) { const m: Pt2 = [(a[0] + b[0]) / 2 + ((b[1] - a[1]) / l) * 2, (a[1] + b[1]) / 2 - ((b[0] - a[0]) / l) * 2]; if (!within(m, c.ring)) line(a, b, Math.floor(l / 3.9), c.top, [0.8, 0.8], 0.6, 3.3); }
  });
}
const within = ([x, z]: Pt2, r: Pt2[]) => r.reduce((o, v, i) => { const w = r[(i + 1) % r.length]; return v[1] > z !== w[1] > z && x < ((w[0] - v[0]) * (z - v[1])) / (w[1] - v[1]) + v[0] ? !o : o; }, false);

/** attic wall in the middle of the Dominikanerbastei: place, length and heights from the laser model, its articulation guessed */
function attic(p: Part) {
  p.on([725.2, -407.8], [726.4, -437.4], (q) => {
    const [a, b, y, t, m] = [7.6, 21.4, 25.0, 28.2, 14.5];
    q.box(PALE, a, b, y, t - 0.35, -0.95, 0.12, true);
    q.box(TRIM, a - 0.08, b + 0.08, y + 0.35, y + 0.55, -1.0, 0.2, true);
    q.box(TRIM, a - 0.1, b + 0.1, t - 0.35, t - 0.2, -1.05, 0.26, true); q.box(PALE, a - 0.2, b + 0.2, t - 0.2, t - 0.06, -1.15, 0.38, true); q.box('#8d9691', a - 0.24, b + 0.24, t - 0.06, t, -1.2, 0.42, true);
    q.dentils(PALE, a, b, t - 0.52, t - 0.35, 0.12, 0.12, 0.2);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const c = m + s * (3.65 + i * 2.35);
      q.box(TRIM, c - 0.92, c + 0.92, y + 0.85, t - 0.85, 0.12, 0.16); q.box(WALL, c - 0.8, c + 0.8, y + 0.97, t - 0.97, 0.16, 0.17);
      q.box(PALE, c + s * 1.17 - 0.17, c + s * 1.17 + 0.17, y + 0.55, t - 0.52, 0.12, 0.22, true);
    }
    // the raised middle with a round field under a segmental gable
    q.box(PALE, m - 2.1, m + 2.1, y, 29.0, -0.95, 0.3, true);
    for (const s of [-1, 1]) {
      q.box(TRIM, m + s * 1.72 - 0.28, m + s * 1.72 + 0.28, y + 0.55, 28.75, 0.3, 0.42, true);
      q.box(TRIM, m + s * 1.72 - 0.34, m + s * 1.72 + 0.34, 28.55, 28.8, 0.3, 0.5, true);
      scroll(q, TRIM, m + s * 2.45, t, 29.0, 0, 0.45, 0.5);
    }
    q.box(TRIM, m - 2.3, m + 2.3, 29.0, 29.3, -1.05, 0.6, true);
    q.arc(PALE, m, 29.3, 0, 2.1, -0.9, 0.3, 0, Math.PI, 30); q.arc(TRIM, m, 29.3, 1.95, 2.25, -1.0, 0.56, 0, Math.PI, 30);
    for (let i = 0; i < 24; i++) { const at = (k: number): V3 => [m + Math.cos((k / 24) * Math.PI) * 2.25, 29.3 + Math.sin((k / 24) * Math.PI) * 2.25, -1.0]; q.tri(PALE, [m, 29.3, -1.0], at(i + 1), at(i)); }
    q.arc(TRIM, m, 27.3, 0.82, 1.02, 0.3, 0.42, 0, Math.PI * 2, 30); q.arc(PALE, m, 27.3, 1.02, 1.1, 0.3, 0.36, 0, Math.PI * 2, 30);
    for (const s of [-1, 1]) swag(q, TRIM, m + Math.min(s * 0.12, s * 1.4), m + Math.max(s * 0.12, s * 1.4), 30.35, 0.3, 0.4, 0.09);
    q.lathe(TRIM, [[0.34, 31.5], [0.34, 31.62], [0.16, 31.7], [0.2, 31.8], [0, 31.95]], m, -0.2, 14);
  });
}
/** roof terrace between the two courts: boards, plant tubs, awnings and a sun screen, as on the aerial photograph */
function terrace(p: Part) {
  const y = Math.max(...[[690, -400], [697, -398], [702, -402]].map(([x, z]) => roofAt(ROOF, x, z))) + 0.05;
  const [x0, x1, z0, z1] = [682.6, 704.6, -404.2, -395.6];
  for (let z = z0; z < z1 - 0.1; z += 0.29) p.box(Math.round((z - z0) / 0.29) % 3 ? '#a3968a' : '#9a8c80', x0, x1, y - 0.12, y, z, z + 0.275, true);
  p.box(SHEET, x0, x1, y - 1.7, y - 0.12, z0, z1);
  // railing
  for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]] as Array<[Pt2, Pt2]>) {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.14);
    const at = (k: number, h: number): V3 => [a[0] + ((b[0] - a[0]) * k) / n, y + h, a[1] + ((b[1] - a[1]) * k) / n];
    p.limb('#5d6462', at(0, 1.05), at(n, 1.05), 0.025, 0.025, 5); p.limb('#5d6462', at(0, 0.12), at(n, 0.12), 0.015, 0.015, 4);
    p.detail(0.02, () => { for (let k = 0; k <= n; k++) p.limb('#5d6462', at(k, 0), at(k, 1.05), k % 10 ? 0.007 : 0.02, k % 10 ? 0.007 : 0.02, 4); });
  }
  for (const [a, b, c, d, m] of [[685.4, 689.4, -404, -401, '#4d5553'], [690, 694.3, -404, -401, '#4d5553'], [695.3, 701.3, -402.2, -397.2, '#3f4746'], [685.6, 694.3, -400, -397.3, '#8794a0']] as Array<[number, number, number, number, string]>) {
    for (const [x, z] of [[a, c], [b, c], [a, d], [b, d]]) p.limb('#6c7270', [x, y, z], [x, y + 2.35, z], 0.04, 0.04, 6);
    for (let x = a; x < b - 0.02; x += 0.32) p.box(m, x, Math.min(b, x + 0.3), y + 2.35, y + 2.4, c - 0.1, d + 0.1, true);
  }
  for (let i = 0; i < 17; i++) {
    const south = i < 10;
    const [x, z] = south ? [x0 + 0.9 + i * 2.2, z1 - 0.42] : [x0 + 0.45, z0 + 0.8 + (i - 10) * 1.1];
    const r = 0.2 + ((i * 37) % 11) * 0.012;
    p.lathe(['#9a5a42', '#6d6a64', '#b08a5a'][i % 3], [[r * 0.7, y], [r, y + 0.4], [r * 0.9, y + 0.4], [0, y + 0.38]], x, z, 10);
    for (let k = 0; k < 5; k++) { const a = k * 2.4 + i; p.ball(['#5f7d42', '#4d6b38', '#76904f', '#b5563f'][(k + i) % (i % 4 ? 3 : 4)], [x + Math.sin(a) * r * 0.7, y + 0.5 + k * 0.1, z + Math.cos(a) * r * 0.7], [r * 0.75, r * 0.7, r * 0.75], 7); }
  }
  for (const [x, z] of [[688, -398.7], [692, -398.7], [698.3, -399.6]]) {
    p.box('#8a6a4c', x - 0.8, x + 0.8, y + 0.7, y + 0.75, z - 0.4, z + 0.4, true); p.box('#5b5f5d', x - 0.05, x + 0.05, y, y + 0.7, z - 0.05, z + 0.05);
    for (const s of [-1, 1]) { p.box('#8a6a4c', x - 0.75, x + 0.75, y + 0.42, y + 0.46, z + s * 0.75 - 0.16, z + s * 0.75 + 0.16, true); for (const e of [-0.6, 0.6]) p.box('#5b5f5d', x + e - 0.03, x + e + 0.03, y, y + 0.42, z + s * 0.75 - 0.12, z + s * 0.75 + 0.12); }
  }
}

function courts(p: Part) {
  for (const [i, c] of COURTS.entries()) {
    const q = new Part();
    const k = (c.top - 0.6) / 5;
    const rows = Array.from({ length: 5 }, (_, j): [number, number, number] => [0.6 + j * k + (j ? 0.35 : 0.5), 0.6 + j * k + k * 0.72, 1.15]).filter((r) => r[0] > c.floor);
    court(q, c.ring, (o, l) => {
      // a glazed door in the middle of each long side
      const gate: [number, number, number] | undefined = i < 2 && l > 14 ? [l / 2, 2.2, 3.5] : undefined;
      plainRows(o, l, { wall: '#ddd8c6', sash: SASH, rows, top: c.top, bay: 3.3, trim: '#cfcbb8', gate });
      if (gate) {
        const [x, G] = [l / 2, '#6c746c'];
        o.pane({ x, w: 2.2, lo: 2.35, hi: 3.5, arch: true }, -0.18, G, 2, 0, 0.09);
        o.box(G, x - 1.1, x + 1.1, 2.24, 2.42, -0.18, -0.08, true);
        for (const e of [-1, 1]) {
          o.pane({ x: x + e * 0.55, w: 1.1, lo: 1.1, hi: 2.24 }, -0.18, G, 1, 1, 0.1);
          o.box(G, x + e * 0.55 - 0.55, x + e * 0.55 + 0.55, 0.2, 1.1, -0.2, -0.13); o.box('#5d655e', x + e * 0.55 - 0.38, x + e * 0.55 + 0.38, 0.38, 0.95, -0.13, -0.11);
          o.ball('#b08d4a', [x + e * 0.1, 1.2, -0.08], 0.035, 7);
        }
        o.arc('#cfcbb8', x, 2.4, 1.1, 1.32, 0, 0.08, 0, Math.PI, 20);
        for (const e of [-1, 1]) o.box('#cfcbb8', x + e * 1.21 - 0.11, x + e * 1.21 + 0.11, 0.2, 2.4, 0, 0.08);
        o.box('#b1aa9b', x - 1.4, x + 1.4, 0, 0.2, -0.2, 0.45, true);
      }
      // gutter and coping close the way from the wall to the rim of the roof
      o.box(SHEET, 0, l, c.top - 0.12, c.top + 0.08, -1.3, 0.22, true); o.box('#8d9691', 0, l, c.top + 0.08, c.top + 0.14, 0.12, 0.24, true);
      o.box(PALE, 0, l, rows[0][0] + k - 0.75, rows[0][0] + k - 0.6, 0, 0.1);
    });
    p.add(q, 0, 0, 0);
    if (i < 2) p.volume(c.ring, 0, 0.16, i ? 'slab#a7a39a' : 'slab#9b9a96', null);
  }
  // paving of the large court in light slabs, plant boxes, grass in the southern one
  p.volume([[683.2, -441.2], [705, -440.2], [704, -423.8], [702.2, -422.2], [682.4, -423]], 0.1, 0.24, 'slab#d8d6cd', '#b9b6ac');
  p.volume([[689.0, -388.0], [701.6, -388.7], [702, -384.2], [699.5, -383], [689.3, -383.2]], 0.1, 0.26, '#6f8a4a', '#8d8a80');
  // glass roof over the northern hall
  const g = COURTS[2].ring;
  p.volume(g, 6.2, 6.6, '#8d9593', null);
  for (let i = 0; i < 3; i++) {
    const [x0, x1] = [691.6 + i * 6.95, 691.6 + (i + 1) * 6.95 - 0.7];
    const [z0, z1] = [-473.4, -458.7];
    const m = (x0 + x1) / 2;
    for (const [a, b] of [[x0, m], [x1, m]]) {
      const v: V3[] = [[a, 6.75, z0], [a, 6.75, z1], [b, 7.7, z1], [b, 7.7, z0]];
      p.up('glass#5e7378', v[0], v[1], v[2]);
      p.up('glass#5e7378', v[0], v[2], v[3]);
      for (let k = 0; k <= 12; k++) { const z = z0 + ((z1 - z0) * k) / 12; p.limb('#aab2b0', [a, 6.79, z], [b, 7.74, z], 0.03, 0.03, 4); }
    }
    p.limb('#aab2b0', [m, 7.76, z0], [m, 7.76, z1], 0.05, 0.05, 5);
    p.box('#9aa3a0', x0 - 0.1, x1 + 0.1, 6.4, 6.78, z0 - 0.08, z0, true); p.box('#9aa3a0', x0 - 0.1, x1 + 0.1, 6.4, 6.78, z1, z1 + 0.08, true);
  }
}

function above(p: Part) {
  roof(p, ROOF, 18.2, (f, s) => (s > 0.1 ? SHEET : '#a9aca6'), '#a9aca6', '#d6d1be', [OUTLINE, ...COURTS.map((c) => c.ring)]);
  // floor of the narrow shafts between the wings
  p.volume([[703, -407], [722.7, -407], [722.7, -388], [712, -388], [712, -394], [703, -394]], 17.2, 18.4, '#a2a59f', null);
  lights(p);
  attic(p);
  terrace(p);
  // chimneys and plant, placed by the aerial photograph
  for (const [x, z, w, d] of [[681.0, -404.6, 0.9, 0.7], [684.5, -458.5, 0.7, 1.8], [679.5, -433.0, 0.7, 1.2], [672.5, -421, 1.2, 0.7], [676.8, -387.6, 1.2, 1.5], [717.6, -430.5, 0.7, 1.4], [718.0, -412.0, 0.7, 1.4], [684.4, -372.5, 0.7, 1.6], [679.7, -366.4, 0.8, 1.6], [708.7, -391.2, 1.6, 0.8], [698.0, -363.7, 1.8, 0.7], [716.0, -372.0, 0.7, 1.7], [690.6, -491.0, 0.7, 1.5]]) {
    const y = roofAt(ROOF, x, z);
    if (y < 10) continue;
    p.box('#cfc8b6', x - w / 2, x + w / 2, y - 1, y + 1.7, z - d / 2, z + d / 2, true);
    p.box('#9d998c', x - w / 2 - 0.07, x + w / 2 + 0.07, y + 1.7, y + 1.82, z - d / 2 - 0.07, z + d / 2 + 0.07, true);
    const n = Math.max(1, Math.round(Math.max(w, d) / 0.42));
    for (let i = 0; i < n; i++) p.lathe('#a5604a', [[0.12, y + 1.8], [0.1, y + 2.15], [0, y + 2.15]], x + (w > d ? ((i + 0.5) / n - 0.5) * w : 0), z + (d >= w ? ((i + 0.5) / n - 0.5) * d : 0), 8);
  }
  for (const [x, z, w, d, ry] of [[715.5, -463, 1.6, 9, 0], [715, -446.5, 1.5, 3.4, 0], [715.2, -459, 1.4, 4, 0], [713.2, -389.5, 1.3, 8, -0.04], [714.2, -378, 1.3, 6, -0.04]]) {
    const y = roofAt(ROOF, x, z);
    if (y > 10) p.plant(x, z, y - 0.1, w, d, ry, 1, Math.max(2, Math.round(d / 1.6)), 1.3);
  }
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  for (const f of FRONTS) p.on(f.a, f.b, (q, l) => front(q, l, f));
  for (const [a, b, h] of RETURNS) p.on(a, b, (q, l) => {
    q.wall(WALL, 0, l, -0.8, h, []);
    q.box('#bfb7a6', 0, l, -0.8, 1.15, 0, 0.08);
    for (const [y, d] of [[5.5, 0.2], [10.75, 0.14], [19.3, 0.08]]) q.box(TRIM, 0, l, (y * h) / 22.5, (y * h) / 22.5 + 0.3, 0, d);
    q.box(TRIM, 0, l, h - 0.55, h, 0, 0.5, true);
  });
  p.on(...CHURCH, church);
  // sides of the church where it stands out from its neighbours
  const side = (a: Pt2, b: Pt2) => p.on(a, b, (q, l) => {
    q.wall('#e9e7d4', 0, l, -0.8, 24.2, []);
    q.box('#b9b1a0', 0, l, -0.8, 0.62, 0, 0.08);
    q.box('#c6c7b0', 0, l, 11.75, 12.16, 0, 0.3, true);
    for (let x = 0.12; x < l - 0.1; x += 0.2) q.box('#c6c7b0', x, x + 0.1, 23.0, 23.55, 0, 0.18, true);
    q.box('#e9e7d4', 0, l, 23.55, 24.4, 0, 0.42, true);
  });
  side([666.4, -386.9], [668.6, -387.1]);
  side([666.6, -396.4], [665.35, -396.4]);
  above(p);
  courts(p);
  // column of red granite for the bust beside the church
  p.on([668.5, -387.1], [674.2, -354.4], (q) => {
    const [x, z] = [1.55, 1.15];
    const R = '#7b594f';
    q.box(R, x - 0.75, x + 0.75, 0, 0.18, z - 0.6, z + 0.6, true);
    q.box('#6d4e46', x - 0.42, x + 0.42, 0.18, 0.5, z - 0.42, z + 0.42, true);
    q.lathe(R, [[0.34, 0.5], [0.36, 0.58], [0.26, 0.7], [0.23, 0.78], [0.2, 2.55], [0.24, 2.6], [0.2, 2.68], [0.3, 2.85], [0.3, 2.95], [0, 2.95]], x, z, 18);
    q.box(R, x - 1.4, x + 1.4, 0, 0.1, z - 0.1, z + 0.1, true);
    for (const s of [-1, 1]) q.box(R, x + s * 1.35 - 0.13, x + s * 1.35 + 0.13, 0, 0.28, z - 0.13, z + 0.13, true);
  });
  const group = new THREE.Group();
  group.name = 'alte-post';
  group.add(...backs(meshes(p, data, info.replaces[0])));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
