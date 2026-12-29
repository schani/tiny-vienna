import type { Pt2 } from '../../../types';
import { type Mat, Part, type V3 } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { shrub, smooth, volute } from '../../heroes/palaceKit';
import { relief, rosette } from '../../heroes/ringOrnament';
import { FOOT, GOLD, IRON, LEAD, plate, sprig } from './parts';
import { COURT, YARD } from './plan';
import { type Bay, COURTLY as T, EAVE, quiet } from './quiet';

/**
 * The great court with Georg Raphael Donner's fountain, the gable with the clock on its north side and the small yard behind the fountain. West and north walls after
 * photographs, the others alike as far as they show at their edges. Relief, boys, angel and the groups on the gable are listed in sculptures.json.
 */
const PLASTER: Mat = '#cbc4b4';
/** vaulted way from a to b through a wing; it may narrow; closed at its end with doors */
export function way(p: Part, a: Pt2, b: Pt2, w0: number, h0: number, w1: number, h1: number, shut = false) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const q = new Part();
  const n = 14;
  const at = (k: 0 | 1, i: number): V3 => { const [w, h] = k ? [w1, h1] : [w0, h0]; const t = (Math.PI * i) / n; return [-Math.cos(t) * (w / 2), h - w / 2 + Math.sin(t) * (w / 2), k ? -l : 0]; };
  const foot = (k: 0 | 1, s: number): V3 => [(s * (k ? w1 : w0)) / 2, FOOT, k ? -l : 0];
  q.quad('#8f8b83', [-w0 / 2, 0.02, 0], [w0 / 2, 0.02, 0], [w1 / 2, 0.02, -l], [-w1 / 2, 0.02, -l], 0.8);
  q.quad(PLASTER, foot(0, -1), foot(1, -1), at(1, 0), at(0, 0), 0.72); q.quad(PLASTER, foot(1, 1), foot(0, 1), at(0, n), at(1, n), 0.72);
  q.curve(() => { for (let i = 0; i < n; i++) q.quad(PLASTER, at(0, i), at(1, i), at(1, i + 1), at(0, i + 1), 0.62); });
  // ribs that part the vault, a lamp under the middle one
  for (let r = 1; r < Math.round(l / 3.2); r++) { const k = r / Math.round(l / 3.2); const [w, h] = [w0 + (w1 - w0) * k, h0 + (h1 - h0) * k]; q.arc('#d8d2c4', 0, h - w / 2, w / 2 - 0.12, w / 2, -l * k - 0.2, -l * k + 0.2, 0, Math.PI, 14); for (const s of [-1, 1]) q.box('#d8d2c4', Math.min(s * (w / 2 - 0.12), s * (w / 2)), Math.max(s * (w / 2 - 0.12), s * (w / 2)), FOOT, h - w / 2, -l * k - 0.2, -l * k + 0.2, true); }
  { const z = -l * 0.5; const h = (h0 + h1) / 2; q.limb(IRON, [0, h, z], [0, h - 0.7, z], 0.012, 0.012, 5); q.ball('lamp#f3dca4', [0, h - 0.85, z], [0.13, 0.16, 0.13], 8); q.lathe(IRON, [[0.15, h - 0.72], [0.04, h - 0.66]], 0, z, 8); }
  if (shut) { q.flat('#3a3f3a', -w1 / 2, w1 / 2, FOOT, h1, -l + 0.02); q.box('#4b5a50', -0.75, 0.75, 0.02, 2.5, -l + 0.02, -l + 0.08); for (const s of [-1, 1]) for (const [y0, y1] of [[0.2, 1], [1.2, 2.3]]) q.box('#5b6b60', s * 0.37 - 0.25, s * 0.37 + 0.25, y0, y1, -l + 0.08, -l + 0.11); }
  p.add(q, a[0], 0, a[1], Math.atan2(a[0] - b[0], a[1] - b[1]));
}
/** point on the side a to b, x along it and d out from the wall */
const on = (a: Pt2, b: Pt2, x: number, d = 0): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u * x - v * d, a[1] + v * x + u * d]; };

const [SW, NW, NE, SE, SE2] = COURT;
export function court(p: Part, portal: Pt2) {
  // west side with the fountain: gates in the outer axes, blind arches beside it
  p.on(SW, NW, (q, len) => {
    const xs = [1.78, 5.17, len / 2, len - 5.17, len - 1.78];
    quiet(q, 0, len, xs.map((x, i): Bay => ({ x, low: (['gate', 'blind', 'none', 'blind', 'gate'] as const)[i], hood: i === 2 ? 'arms' : 'flat' })), T, { holes: [{ x: len / 2, w: 1.7, lo: 0.88, hi: 4.05, arch: true }] });
    fountain(q, len / 2);
    for (const x of [len / 2 - 3.35, len / 2 + 3.4]) planter(q, x, 1.15);
    for (const x of [xs[0], xs[4]]) gates(q, x, x > 5);
  });
  way(p, on(SW, NW, 1.78, -0.3), on(YARD[2], YARD[3], 7.59 - 1.75, -0.3), 3, 3.84, 3, 3.84);
  way(p, on(SW, NW, 17.12 - 1.78, -0.3), on(SW, NW, 17.12 - 1.78, -6), 3, 3.84, 3, 3.84, true);
  north(p);
  // east side: the way to the chapel's yard
  const mid = 8.85;
  p.on(NE, SE, (q, len) => { quiet(q, 0, len, [1.9, 5.37, mid, 12.32, 15.8].map((x, i): Bay => ({ x, low: i === 2 ? 'gate' : i === 1 ? 'door' : 'window', hood: 'flat' })), T); lamp(q, 7, 3.2); });
  way(p, on(NE, SE, mid, -0.3), on([101.17, -632.85], [107.89, -643.21], 8.3, -0.3), 3, 3.84, 3, 3.84);
  p.on(SE, SE2, (q, len) => { quiet(q, 0, len, [], T); });
  // south side, one storey lower, with the way from the portal
  p.on(SE2, SW, (q, len) => {
    quiet(q, 0, len, [2.0, 5.55, 9.1, 12.65, 16.2, len - 2.2].map((x, i): Bay => ({ x, low: i === 5 ? 'gate' : i === 2 ? 'door' : 'window', hood: 'flat' })), T, { attic: false });
    lamp(q, len - 4.4, 3.2);
  });
  way(p, on(SE2, SW, 22.15 - 2.2, -0.3), portal, 3, 3.84, 3, 4.75);
  yard(p);
}

/** north side: three axes step forward under a gable with a clock */
function north(p: Part) {
  p.on(NW, NE, (q, len) => {
    const c = len / 2 - 0.05;
    const [a, b] = [c - 5.68, c + 5.68];
    quiet(q, 0, a, [{ x: 1.5, low: 'door', hood: 'flat' }, { x: 4.85, low: 'window', hood: 'flat' }], T);
    quiet(q, b, len, [{ x: c + 7.4, low: 'window', hood: 'flat' }, { x: len - 1.95, low: 'gate', hood: 'flat' }], T);
    quiet(q, a, b, [{ x: c - 3.3, low: 'window', hood: 'gable' }, { x: c, low: 'glass', hood: 'arch' }, { x: c + 3.3, low: 'window', hood: 'gable' }], T, { z: 0.16 });
    for (const x of [a, b]) { q.quad(T.base, [x, FOOT, x === a ? 0 : 0.16], [x, FOOT, x === a ? 0.16 : 0], [x, 4.2, x === a ? 0.16 : 0], [x, 4.2, x === a ? 0 : 0.16]); q.quad(T.wall, [x, 4.2, x === a ? 0 : 0.16], [x, 4.2, x === a ? 0.16 : 0], [x, EAVE, x === a ? 0.16 : 0], [x, EAVE, x === a ? 0 : 0.16]); }
    // gable: white field, raking cornice, clock in a round frame
    const [y, h, z] = [19.0, 2.35, 0.16];
    q.tri(T.wall, [a, y, z + 0.02], [b, y, z + 0.02], [c, y + h, z + 0.02]);
    const o: Pt2[] = [[-6.15, 0], [0, h + 0.12], [6.15, 0]];
    crest(q, T.trim, c, y - 0.12, o, z, 0.12, 0.2, T.trim); crest(q, T.trim, c, y + 0.06, o, z, 0.34, 0.16); crest(q, T.trim, c, y + 0.2, o, z, 0.44, 0.12); crest(q, LEAD, c, y + 0.31, o, z, 0.5, 0.04);
    const s0 = 19.02 + h + 0.44;
    q.quad('#77766f', [c - 6.15, 19.35, z + 0.4], [c, s0, z + 0.4], [c, s0, -5], [c - 6.15, 19.35, -0.4]); q.quad('#77766f', [c, s0, z + 0.4], [c + 6.15, 19.35, z + 0.4], [c + 6.15, 19.35, -0.4], [c, s0, -5]);
    const v = y + 0.98;
    q.arc(T.trim, c, v, 0.78, 1.02, z + 0.02, z + 0.12, 0, Math.PI * 2, 40); q.arc('#ddd8cc', c, v, 0.74, 0.8, z + 0.02, z + 0.15, 0, Math.PI * 2, 40); q.arc('#17181a', c, v, 0, 0.75, z + 0.02, z + 0.08, 0, Math.PI * 2, 40);
    q.detail(0.05, () => {
      q.arc(GOLD, c, v, 0.43, 0.445, z + 0.08, z + 0.09, 0, Math.PI * 2, 32);
      ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const g = new Part(); g.text(GOLD, t, 0, 0.49, 0.2, 0, 0.01, 5.6); const w = (i / 12) * Math.PI * 2; for (let k = 0; k < g.pos.length; k += 3) { const [x0, y0] = [g.pos[k], g.pos[k + 1]]; g.pos[k] = x0 * Math.cos(w) + y0 * Math.sin(w); g.pos[k + 1] = -x0 * Math.sin(w) + y0 * Math.cos(w); } q.add(g, c, v, z + 0.08); });
      for (const [w, l, t] of [[1.72, 0.42, 0.035], [5.35, 0.62, 0.024]]) q.limb(GOLD, [c - Math.sin(w) * 0.1, v - Math.cos(w) * 0.1, z + 0.11], [c + Math.sin(w) * l, v + Math.cos(w) * l, z + 0.11], t, t * 0.4, 6);
      q.ball(GOLD, [c, v, z + 0.11], 0.05, 8);
    });
    // plinths of the two groups on the slopes
    for (const s of [-1, 1]) { const x = c + s * 2.75; const g = y + 0.33 + (h + 0.12) * (1 - 2.75 / 6.15); q.box('#c9c5bb', x - 0.95, x + 0.95, g - 0.35, g + 0.2, z - 0.35, z + 0.34, true); }
    // low ramp to the glass door, board and tub beside it, name of the archive on the glass
    q.box('#a7a39a', c - 5.2, c + 1.2, FOOT, 0.12, z, z + 1.5); q.box('#d8b62e', c - 5.2, c + 1.2, 0.06, 0.125, z + 1.44, z + 1.505); 
    q.box('#1d1f21', c + 2.3, c + 4.35, 0.25, 2.65, z + 0.12, z + 0.2); q.detail(0.03, () => { q.text('#d8d9d6', 'DÖW', c + 4.0, 2.38, 0.16, z + 0.2, 0); for (let i = 0; i < 14; i++) q.box('#8f9190', c + 2.42, c + 3.9 - ((i * 7) % 5) * 0.12, 2.24 - i * 0.12, 2.26 - i * 0.12, z + 0.2, z + 0.203); });
    q.box('#d6d3ca', c + 2.9, c + 4.2, FOOT, 0.42, z + 0.4, z + 0.95, true); for (let i = 0; i < 3; i++) shrub(q, '#8b9a8c', [c + 3.15 + i * 0.4, 0.62, z + 0.68], [0.3, 0.32, 0.28]);
    q.box('#dcdcd8', c + 0.55, c + 0.83, 1.6, 2.1, z - 0.02, z + 0.02); q.detail(0.03, () => q.text('#2a2c2d', 'DÖW', c + 0.69, 1.84, 0.09, z + 0.021, 0));
    lamp(q, a + 0.95, 3.0); lamp(q, b + 0.35, 3.0);
  });
  way(p, on(NW, NE, 24.33 - 1.95, -0.3), [108.9, -664.1], 3, 3.84, 2.6, 3.5, true);
}

/** open iron gate leaves in an archway */
function gates(p: Part, x: number, shut: boolean) {
  p.detail(0.05, () => {
    p.box(IRON, x - 1.5, x + 1.5, 2.36, 2.42, -0.24, -0.18, true);
    for (let i = 0; i < 15; i++) { const u = x - 1.4 + i * 0.2; const h = Math.sqrt(Math.max(0, 1.44 ** 2 - (u - x) ** 2)); p.box(IRON, u - 0.012, u + 0.012, 2.42, 2.34 + h, -0.22, -0.196, true); }
    for (const s of [-1, 1]) {
      const g = new Part();
      for (let i = 0; i <= 9; i++) g.box(IRON, i * 0.15, i * 0.15 + 0.024, 0.08, 2.3, -0.012, 0.012, true);
      for (const y of [0.1, 1.0, 2.26]) g.box(IRON, 0, 1.4, y, y + 0.04, -0.018, 0.018, true);
      p.add(g, x + s * 1.44, 0, -0.24, s < 0 ? (shut ? 0.5 : 1.45) : Math.PI - (shut ? 0.7 : 1.45));
    }
  });
}

/** lantern on a short bracket */
export function lamp(p: Part, x: number, y: number) {
  p.detail(0.06, () => {
    p.box(IRON, x - 0.05, x + 0.05, y - 0.1, y + 0.2, 0, 0.03); p.limb(IRON, [x, y + 0.12, 0.02], [x, y + 0.2, 0.24], 0.014, 0.014, 5);
    for (const [w0, w1, y0, y1, m] of [[0.07, 0.13, y - 0.2, y + 0.12, 'lamp#f6e2b0'], [0.16, 0.05, y + 0.12, y + 0.24, IRON]] as Array<[number, number, number, number, Mat]>) p.lathe(m, [[w0, y0], [w1, y1]], x, 0.24, 6);
    p.lathe(IRON, [[0, y - 0.24], [0.08, y - 0.2]], x, 0.24, 6);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.limb(IRON, [x + Math.sin(a) * 0.072, y - 0.2, 0.24 + Math.cos(a) * 0.072], [x + Math.sin(a) * 0.134, y + 0.12, 0.24 + Math.cos(a) * 0.134], 0.009, 0.009, 4); }
  });
}

/** clipped box ball: a dark heart inside and small leaves standing out of it on all sides, a little uneven as shears leave it */
function box(p: Part, x: number, y: number, z: number, r: number) {
  p.ball('#2b4023', [x, y, z], [r * 0.93, r * 0.91, r * 0.93], 16);
  let seed = Math.round(Math.abs(x * 31 + z * 57)) + 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  p.detail(0.12, () => {
    const n = 2600;
    for (let i = 0; i < n; i++) {
      const v = 1 - (2 * (i + 0.5)) / n; const t = i * 2.39996 + rnd() * 0.3; const s = Math.sqrt(1 - v * v);
      const d: V3 = [Math.cos(t) * s, v, Math.sin(t) * s];
      const k = r * (0.93 + 0.07 * rnd() + 0.025 * Math.sin(t * 3 + v * 5));
      // two directions along the surface, turned at random; the leaf stands up from it
      const a = rnd() * 6.28; const e: V3 = [-Math.sin(t), 0, Math.cos(t)]; const f: V3 = [-v * Math.cos(t), s, -v * Math.sin(t)];
      const g = [0, 1, 2].map((c) => e[c] * Math.cos(a) + f[c] * Math.sin(a)); const w = [0, 1, 2].map((c) => f[c] * Math.cos(a) - e[c] * Math.sin(a));
      const q = (l: number, b: number, u: number): V3 => [x + d[0] * (k + u) + g[0] * l + w[0] * b, y + d[1] * (k + u) + g[1] * l + w[1] * b, z + d[2] * (k + u) + g[2] * l + w[2] * b];
      const m: Mat = (['#3f5d33', '#4b6b39', '#35502b', '#587a43'] as const)[Math.floor(rnd() * 4)];
      const c = [q(-0.035, 0, -0.01), q(0, 0.02, 0.01), q(0.04, 0, 0.035), q(0, -0.02, 0.01)];
      const lit = 0.8 + 0.3 * rnd();
      p.tri(m, c[0], c[1], c[2], lit); p.tri(m, c[0], c[2], c[3], lit * 0.92);
    }
  });
}

/** grey tub with a box ball and flowers at its foot */
function planter(p: Part, x: number, z: number) {
  const [w, h] = [0.62, 1.05];
  const o = (k: number, y: number): V3[] => [[x - k, y, z - k], [x - k, y, z + k], [x + k, y, z + k], [x + k, y, z - k]];
  const [a, b] = [o(w * 0.78, 0.12), o(w, h)];
  for (let i = 0; i < 4; i++) p.quad('#77797a', a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]);
  p.box('#6b6d6e', x - w - 0.04, x + w + 0.04, h - 0.08, h, z - w - 0.04, z + w + 0.04, true); for (const s of [-1, 1]) for (const t of [-1, 1]) p.box('#55585a', x + s * w * 0.7 - 0.06, x + s * w * 0.7 + 0.06, FOOT, 0.13, z + t * w * 0.7 - 0.06, z + t * w * 0.7 + 0.06, true);
  p.limb('#5a4632', [x, h, z], [x, h + 0.3, z], 0.06, 0.05, 6);
  box(p, x, h + 0.78, z, 0.7);
  p.detail(0.08, () => { for (let i = 0; i < 26; i++) { const t = i * 2.4; const r = 0.38 + (i % 3) * 0.1; p.ball(i % 3 ? '#4f7040' : i % 2 ? '#c2354a' : '#e4e0dc', [x + Math.cos(t) * r, h + 0.06 + (i % 2) * 0.05, z + Math.sin(t) * r], [0.09, 0.07, 0.09], 5); } });
}

/** the fountain: lead relief in a niche, basin with a wrought grille, two consoles that carry the balcony. Measured in "Andromedabrunnen Wien 1010" (Admin1, CC BY-SA 3.0) */
function fountain(p: Part, x: number) {
  const M: Mat = '#e3dfd6';
  const q = new Part();
  // wall round the niche
  const [r, spring] = [0.82, 3.2];
  const arc = Array.from({ length: 21 }, (_, i): Pt2 => { const a = Math.PI * (1 - i / 20); return [Math.cos(a) * r, spring + Math.sin(a) * r]; });
  for (let i = 0; i < 20; i++) { const [a, b] = [arc[i], arc[i + 1]]; q.quad(M, [...a, 0.12], [...b, 0.12], [b[0], 4.32, 0.12], [a[0], 4.32, 0.12]); q.quad(M, [...a, -0.28], [...b, -0.28], [...b, 0.12], [...a, 0.12], 0.8); }
  for (const s of [-1, 1]) q.box(M, Math.min(s * r, s * 1.2), Math.max(s * r, s * 1.2), FOOT, 4.32, -0.28, 0.12, true);
  q.arc('#efece4', 0, spring, r, r + 0.13, 0.12, 0.17, 0, Math.PI, 28); for (const s of [-1, 1]) q.box('#efece4', Math.min(s * r, s * (r + 0.13)), Math.max(s * r, s * (r + 0.13)), 0.9, spring, 0.12, 0.17);
  // ground of the relief: rocks below, clouds above; the figures belong to the sculpture list
  const lead: Mat = '#7c807d';
  plate(q, lead, [[-r, 0.9], [r, 0.9], ...[...arc].reverse()], -0.34, -0.3);
  q.flat(lead, -1.15, 1.15, 0.4, 4.3, -0.33);
  relief(q, lead, 0, 1.95, -0.29, 1.62, 2.1, 44, 56, (u, v) => {
    // cliff on the left that climbs, waves at the foot, thin clouds above
    const cliff = Math.max(0, Math.min(1, (0.1 - u + 0.25 * Math.sin(v * 5)) * 2.2)) * Math.max(0, Math.min(1, (0.9 - v) * 2.5));
    const rough = 0.55 + 0.25 * Math.sin(u * 9 + v * 13) + 0.2 * Math.sin(u * 21 - v * 8);
    const sea = Math.max(0, 0.05 - v) * (0.5 + 0.5 * Math.sin(v * 34 + Math.sin(u * 6) * 1.6));
    const cloud = Math.max(0, v - 0.45) * (0.5 + 0.5 * Math.sin(v * 22 + Math.sin(u * 4 + 1) * 2.2));
    return 0.012 + 0.13 * cliff * rough + 0.07 * Math.min(1, sea * 1.6) + 0.03 * cloud;
  });
  for (const s of [-1, 1] as const) console(q, s, M);
  // basin: swelling middle between two hollow sides
  const plan = (k: number): Pt2[] => smooth([[-1.6, 0.05], [-1.62, 0.5], [-1.45, 0.78], [-1.12, 0.86], [-1.05, 1.0], [-0.6, 1.14], [0, 1.18], [0.6, 1.14], [1.05, 1.0], [1.12, 0.86], [1.45, 0.78], [1.62, 0.5], [1.6, 0.05]], 3).map(([u, v]): Pt2 => [u * k, v * k]);
  const prof: Pt2[] = [[0.02, FOOT], [0.02, 0.12], [-0.02, 0.16], [0.03, 0.22], [-0.05, 0.28], [0.0, 0.5], [0.05, 0.72], [0.0, 0.9], [-0.03, 0.96], [0.06, 1.0], [0.09, 1.06], [0.07, 1.11], [-0.2, 1.12], [-0.22, 0.95]];
  q.curve(() => q.run(plan(1), prof, '#d4cdbf'));
  { const o = plan(0.86); for (let i = 0; i + 1 < o.length; i++) q.tri('sky#5d6d6c', [0, 0.97, 0.1], [o[i][0], 0.97, o[i][1]], [o[i + 1][0], 0.97, o[i + 1][1]]); }
  q.box('#cfc9bc', -2.2, 2.2, FOOT, 0.05, 0, 1.75);
  // water from the dragon's mouth
  q.curve(() => { const o = Array.from({ length: 9 }, (_, i): V3 => { const t = i / 8; return [0.05, 2.4 - 1.42 * t * t, 0.02 + t * 0.42]; }); for (let i = 0; i < 8; i++) q.limb('sky#c9d8dc', o[i], o[i + 1], 0.012, 0.016, 5); });
  grate(q, plan(1.0).map(([u, v]): Pt2 => [u * 0.93, v * 0.95]), 1.1, 0.66, 0);
  balcony(q, M);
  p.add(q, x, 0, 0);
}

/** console: a pillar that swells forward into a scroll, ledge for a pair of boys, block under the balcony */
function console(p: Part, s: 1 | -1, m: Mat) {
  const x = s * 1.62;
  const front: Array<[number, number, number]> = [[FOOT, 0.24, 0.42], [0.6, 0.25, 0.44], [1.2, 0.27, 0.5], [1.7, 0.31, 0.58], [2.1, 0.37, 0.7], [2.36, 0.42, 0.8], [2.5, 0.43, 0.82], [2.62, 0.4, 0.78]];
  p.curve(() => { for (let i = 0; i + 1 < front.length; i++) { const [[y0, w0, d0], [y1, w1, d1]] = [front[i], front[i + 1]]; p.quad(m, [x - w0, y0, d0], [x + w0, y0, d0], [x + w1, y1, d1], [x - w1, y1, d1]); } });
  for (let i = 0; i + 1 < front.length; i++) { const [[y0, w0, d0], [y1, w1, d1]] = [front[i], front[i + 1]]; p.quad(m, [x + w0, y0, d0], [x + w0, y0, 0], [x + w1, y1, 0], [x + w1, y1, d1], 0.94); p.quad(m, [x - w0, y0, 0], [x - w0, y0, d0], [x - w1, y1, d1], [x - w1, y1, 0], 0.94); const g = 0.05; p.quad('#efece4', [x - w0 + g, y0, d0 + 0.012], [x + w0 - g, y0, d0 + 0.012], [x + w1 - g, y1, d1 + 0.012], [x - w1 + g, y1, d1 + 0.012]); }
  for (const t of [-1, 1] as const) { const o = smooth([[0.24, 0.1], [0.27, 1.2], [0.36, 2.0], [0.43, 2.45]], 4).map(([u, v]): Pt2 => [x + t * u, v]); void o; }
  p.run([[x - 0.4, 0], [x - 0.4, 0.76], [x + 0.4, 0.76], [x + 0.4, 0]], [[0.02, 2.58], [0.05, 2.62], [0.05, 2.68], [0, 2.72], [0.04, 2.78], [0.1, 2.84], [0.1, 2.9], [-0.1, 2.92]], m); p.box(m, x - 0.44, x + 0.44, 2.86, 2.93, 0, 0.82, true);
  volute(p, m, x - 0.34, 2.36, 0.5, 0.12, -1, 0.3, 1.6); volute(p, m, x + 0.34, 2.36, 0.5, 0.12, 1, 0.3, 1.6);
  p.detail(0.1, () => { sprig(p, m, x, 2.05, 0.7, 0.3, 0.42, 0.1, 0); });
  // stem behind the boys, block on their heads
  p.box(m, x - 0.26, x + 0.26, 2.9, 4.26, 0, 0.3); p.run([[x - 0.36, 0], [x - 0.36, 0.62], [x + 0.36, 0.62], [x + 0.36, 0]], [[-0.02, 4.2], [0, 4.24], [0.05, 4.28], [0.05, 4.34], [0.1, 4.42]], m); p.box(m, x - 0.38, x + 0.38, 4.22, 4.42, 0, 0.64);
}

/** wrought grille along a path: two rails, panels of paired scrolls and gilt buds */
function grate(p: Part, path: Pt2[], y: number, h: number, gilt: number) {
  const lens = path.slice(1).map((b, i) => Math.hypot(b[0] - path[i][0], b[1] - path[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const at = (d: number, v: number): V3 => { let k = 0; let t = Math.max(0, Math.min(total - 1e-6, d)); while (t > lens[k]) t -= lens[k++]; const f = t / lens[k]; return [path[k][0] + (path[k + 1][0] - path[k][0]) * f, v, path[k][1] + (path[k + 1][1] - path[k][1]) * f]; };
  const line = (o: Array<[number, number]>, r: number, m: Mat = IRON) => { for (let i = 0; i + 1 < o.length; i++) p.limb(m, at(...o[i]), at(...o[i + 1]), r, r, 4); };
  const n = Math.max(3, Math.round(total / 0.52));
  const w = total / n;
  const row = (v: number, r: number) => line(Array.from({ length: n * 3 + 1 }, (_, i): [number, number] => [(i * total) / (n * 3), v]), r);
  row(y + 0.05, 0.016); row(y + h * 0.2, 0.011); row(y + h * 0.84, 0.011); row(y + h, 0.024);
  p.detail(0.04, () => {
    for (let i = 0; i <= n; i++) { line([[i * w, y - 0.02], [i * w, y + h]], 0.014); }
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * w; const m = y + h * 0.52;
      for (const s of [-1, 1]) for (const t of [-1, 1]) {
        // each quarter: a C scroll that rolls up at both ends
        line(Array.from({ length: 12 }, (_, k): [number, number] => { const a = (k / 11) * Math.PI * 2.4; const e = 0.27 * w * (1 - (k / 11) * 0.7); return [c + s * (0.02 + 0.23 * w + Math.cos(a + Math.PI) * e * 0.8), m + t * (h * 0.15 + Math.sin(a) * e * 0.8)]; }), 0.009);
        line([[c, m], [c + s * w * 0.24, m + t * h * 0.3], [c + s * w * 0.46, m + t * h * 0.26]], 0.008);
      }
      for (const k of [0.25, 0.5, 0.75]) { const [u, v] = [i * w + k * w, y + h * 0.92]; line([[u - w * 0.12, v - h * 0.06], [u, v + h * 0.06], [u + w * 0.12, v - h * 0.06]], 0.008); line([[u - w * 0.12, v - h * 0.8 + 0.02], [u, v - h * 0.7], [u + w * 0.12, v - h * 0.8 + 0.02]], 0.008); }
      const b = at(c, m); const d = at(c + 0.01, m); const ry = Math.atan2(-(d[2] - b[2]), d[0] - b[0]);
      const g = new Part(); rosette(g, gilt && i % 3 === 1 ? GOLD : IRON, 0, 0, 0.01, 0.055, 0.03); p.add(g, b[0], b[1], b[2], ry);
    }
  });
  if (!gilt) return;
  // gilt cross of leaves in the middle, vases on the posts
  const mid = at(total / 2, y + h * 0.52);
  p.detail(0.07, () => { for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { sprig(p, GOLD, mid[0], mid[1], mid[2] + 0.03, 0.1, 0.3, 0.05, a); } p.ball(GOLD, [mid[0], mid[1], mid[2] + 0.04], 0.04, 6); });
  for (const f of [0, 0.25, 0.5, 0.75, 1]) { const o = at(total * f, y + h); p.limb(IRON, at(total * f, y), o, 0.024, 0.024, 6); p.lathe(GOLD, [[0.05, 0], [0.055, 0.02], [0.03, 0.05], [0.075, 0.09], [0.08, 0.12], [0.05, 0.16], [0.025, 0.2], [0.035, 0.22], [0, 0.26]].map(([a, b]): Pt2 => [a, o[1] + b]), o[0], o[2], 10); }
}

/** balcony over the fountain: slab with a swelling middle, wrought front */
function balcony(p: Part, m: Mat) {
  const plan = smooth([[-2.04, 0], [-2.04, 0.7], [-1.86, 0.88], [-1.4, 0.82], [-1.16, 0.88], [-1.1, 1.05], [-0.6, 1.24], [0, 1.3], [0.6, 1.24], [1.1, 1.05], [1.16, 0.88], [1.4, 0.82], [1.86, 0.88], [2.04, 0.7], [2.04, 0]], 3);
  const g = 4.42;
  p.run(plan, [[-0.12, g], [-0.1, g + 0.05], [-0.02, g + 0.09], [0, g + 0.16], [0.05, g + 0.19], [0.06, g + 0.27], [0.03, g + 0.32], [-0.3, g + 0.33]], m);
  const inner = plan.map(([u, v]): Pt2 => [u * 0.94, v - 0.1]);
  for (let i = 0; i + 1 < inner.length; i++) { const [a, b] = [inner[i], inner[i + 1]]; p.tri(m, [0, g, 0], [b[0], g, Math.max(0, b[1])], [a[0], g, Math.max(0, a[1])], 0.72); p.tri('#c4bfb4', [0, g + 0.33, 0], [a[0], g + 0.33, Math.max(0, a[1])], [b[0], g + 0.33, Math.max(0, b[1])]); }
  grate(p, plan.map(([u, v]): Pt2 => [u * 0.975, v * 0.97]), g + 0.34, 1.12, 1);
}

/** small yard between the wings; its low side leads on to the next roof, the wall of the west wing stands behind that */
function yard(p: Part) {
  for (let i = 0; i < 3; i++) p.on(YARD[i], YARD[i + 1], (q, len) => {
    const xs = i === 2 ? [1.75, len - 1.75] : Array.from({ length: Math.round(len / 3.2) }, (_, j) => ((j + 0.5) * len) / Math.round(len / 3.2));
    quiet(q, 0, len, xs.map((x, j): Bay => ({ x, low: i === 2 && j ? 'gate' : 'window', hood: 'flat' })), T);
  });
  p.on(YARD[3], YARD[0], (q, len) => { const w = [2, 5.4, 9].map((x) => ({ x, w: 1.3, lo: 5.4, hi: 7.4 })); const d = [2, 5.4, 9].map((x, i) => ({ x, w: 1.3, lo: i === 1 ? FOOT : 1.4, hi: 3.2 })); q.wall(T.wall, 0, len, FOOT, 4.4, d, 0, 0.2); q.wall(T.wall, 0, len, 4.4, 8.7, w, 0, 0.2); for (const o of [...w, ...d]) { q.pane(o, -0.18, T.sash, 2, 3, 0.07); q.surround(T.trim, o, 0, 0.18, 0.04, 0.08); } q.run([[0, 0], [len, 0]], [[0, 8.4], [0.1, 8.5], [0.24, 8.62], [0.3, 8.8], [0, 9.05]], '#8aa391'); });
  p.on([65.5, -659.94], [56, -666.2], (q, len) => { const w = [2.2, 5.7, 9.2].map((x) => ({ x, w: 1.3, lo: 10.9, hi: 13 })); const u = w.map((o) => ({ ...o, lo: 15.2, hi: 16.7 })); q.wall(T.wall, 0, len, 8.8, 14, w, 0, 0.2); q.wall(T.wall, 0, len, 14, 17.9, u, 0, 0.2); for (const o of [...w, ...u]) { q.pane(o, -0.18, T.sash, 2, 2, 0.07); q.surround(T.trim, o, 0, 0.18, 0.04, 0.08); } q.run([[0, 0], [len, 0]], [[0, 17.4], [0.1, 17.5], [0.3, 17.6], [0.4, 17.8], [0, 18.05]], '#8aa391'); });
}
