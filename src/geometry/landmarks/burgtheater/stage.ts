import type { Pt2 } from '../../../types';
import { bend } from '../../heroes/eastKit';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { frame, volute } from '../../heroes/palaceKit';
import { festoon, mask } from '../../heroes/ringOrnament';
import { ARC, onArc } from './front';
import { archivolt, PATINA, COPPER, garlands, GOLD, IRON, LEAD, R, rosette, rustic, S, seam, spray, TABLET, year } from './kit';

/** Auditorium with its ring and lantern, stage house, and the low copper roofs round them. */
const [SX, SF, SB] = [18.07, -9.86, -38.9];
const DX = 17.13;
/** the auditorium's curved wall shares its middle with the front */
const DR = 22.4;
const EAVE = 33;

/** grille of crossed iron bars before a dark opening */
function grille(p: Part, w: Win, z: number, n = 3) {
  p.flat('#23272a', w.x - w.w / 2, w.x + w.w / 2, w.lo, w.hi, z);
  const rows = Math.max(1, Math.round((w.hi - w.lo) / (w.w / n)));
  const [a, b] = [w.w / n, (w.hi - w.lo) / rows];
  p.detail(0.05, () => {
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) for (const s of [-1, 1]) {
      const [x, y] = [w.x - w.w / 2 + (i + 0.5) * a, w.lo + (j + 0.5) * b];
      p.limb('#5b6a68', [x - s * a / 2, y - b / 2, z + 0.05], [x + s * a / 2, y + b / 2, z + 0.05], 0.014, 0.014, 4);
      if (s > 0) p.arc('#5b6a68', x, y, a * 0.2, a * 0.29, z + 0.04, z + 0.055, 0, Math.PI * 2, 8);
    }
    for (let i = 0; i <= n; i++) p.box('#5b6a68', w.x - w.w / 2 + i * a - 0.014, w.x - w.w / 2 + i * a + 0.014, w.lo, w.hi, z + 0.03, z + 0.06);
  });
}

/** one 5.5 m stretch of the drum: a grille in a frame between carved strips; x from -2.77 to 2.77 */
function drumBay(half: number, open = true): Part {
  const p = new Part();
  const w: Win = { x: 0, w: 1.3, lo: 29.6, hi: 30.75 };
  p.wall(S, -half, half, 22.9, EAVE - 0.6, open ? [w] : [], 0, 0.3);
  // foot, garlands, sill moulding
  const edge: Pt2[] = [[-half, 0], [half, 0]];
  p.run(edge, [[0.3, 24.5], [0.3, 26.0], [0.16, 26.2], [0, 26.25]], S);
  p.run(edge, [[0, 27.75], [0.08, 27.8], [0.18, 28.0], [0.2, 28.1], [0, 28.16]], S);
  garlands(p, S, -half, half, 27.45, 0.02, Math.round(half * 2 / 1.1), 0.34, 0.1);
  if (open) {
    grille(p, w, -0.26);
    p.surround(S, w, 0, 0.24, 0.14, 0.12);
    p.box(S, -0.95, 0.95, 31.1, 31.24, 0, 0.2);
    frame(p, S, -1.12, 1.12, 28.7, 31.55, 0, 0.08, 0.06);
  } else frame(p, S, -half + 1, half - 1, 28.7, 31.55, 0, 0.1, 0.06);
  for (const s of [-1, 1]) {
    const x = s * (half - 0.72);
    p.box(S, x - 0.45, x + 0.45, 28.16, 31.9, 0, 0.09);
    frame(p, S, x - 0.36, x + 0.36, 28.5, 31.7, 0.09, 0.05, 0.03);
    p.detail(0.2, () => {
      mask(p, S, x, 31.1, 0.1, 0.42);
      festoon(p, S, x - 0.26, x + 0.26, 30.75, 0.12, 0.22, 0.05);
      p.limb(S, [x, 30.6, 0.1], [x, 28.8, 0.1], 0.035, 0.05, 6);
      for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { p.arc(S, x + e * 0.16, 30.2 - i * 0.4, 0.06, 0.12, 0.09, 0.14, 0, Math.PI * 2, 8); p.limb(S, [x, 29.95 - i * 0.4, 0.1], [x + e * 0.27, 30.02 - i * 0.4, 0.1], 0.03, 0.012, 4); }
      rosette(p, S, x, 28.85, 0.1, 0.18);
    });
  }
  p.run(edge, [[0, 31.9], [0.06, 31.95], [0.06, 32.1], [0.02, 32.14], [0.02, 32.36], [0.14, 32.42], [0.14, 32.55], [0.5, 32.62], [0.52, 32.8], [0.66, 32.98], [0.68, EAVE]], S);
  p.dentils(S, -half, half, 32.42, 32.56, 0.05, 0.3, 0.3, 0.17);
  p.run(edge, [[0.68, EAVE], [0.62, EAVE + 0.05], [0.1, EAVE + 0.12]], COPPER);
  // upright lead sheets that hold the snow
  p.box(LEAD, -half, half, EAVE + 0.1, EAVE + 0.55, 0.1, 0.18, true);
  const n = Math.round((half * 2) / 0.9);
  for (let i = 0; i < n; i++) p.box(LEAD, -half + ((i + 0.5) * half * 2) / n - 0.04, -half + ((i + 0.5) * half * 2) / n + 0.04, EAVE + 0.06, EAVE + 0.62, 0.16, 0.26, true);
  return p;
}

export function auditorium(): Part {
  const p = new Part();
  const step = 14.25;
  const l = (step * Math.PI / 180) * DR;
  const b = drumBay(l / 2);
  for (let i = -3; i < 4; i++) bend(p, b, 0, ARC.z, DR, (i * step * Math.PI) / 180, 2);
  const z0 = ARC.z + Math.cos(Math.asin(DX / DR)) * DR;
  const len = z0 - SF;
  const side = drumBay(len / 6);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.add(side, s * DX, 0, z0 - ((i + 0.5) * len) / 3, (s * Math.PI) / 2);
  // roof: seamed copper strips that bend down from the ring
  const rim = (a: number): number => {
    const [sx, cz] = [Math.sin(a), Math.cos(a)];
    // distance to the curved wall and to the straight ones
    const q = ARC.z * cz;
    const far = q + Math.sqrt(q * q + DR * DR - ARC.z * ARC.z);
    return Math.min(far, Math.abs(sx) > 1e-3 ? DX / Math.abs(sx) : 99, 26) - 0.12;
  };
  const [n, rows, r0] = [96, 9, 5.7];
  const at = (i: number, j: number): V3 => {
    const a = (i / n) * Math.PI * 2;
    const t = j / rows;
    const r = r0 + (rim(a) - r0) * t;
    const y = EAVE + 0.12 + 5.85 * (1 - Math.pow(t, 1.55));
    const z = Math.cos(a) * r;
    return [Math.sin(a) * r, y, Math.max(SF + 0.02, z)];
  };
  for (let i = 0; i < n; i++) p.curve(() => { for (let j = 0; j < rows; j++) p.quad(COPPER, at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)); });
  p.detail(0.08, () => {
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      const [a, c] = [at(i, j), at(i, j + 1)];
      if (c[2] > SF + 0.1) seam(p, a, c);
    }
  });
  // white ring with openings, a walk and the lantern
  p.lathe(S, [[5.9, 38.5], [5.9, 38.75], [5.72, 38.85], [5.72, 39.05]], 0, 0, 48);
  for (let i = 0; i < 40; i++) { const a = ((i + 0.5) / 40) * Math.PI * 2; const q = new Part(); q.box(S, -0.16, 0.16, 39.0, 39.42, -0.1, 0.14, true); if (i % 5 === 0) q.box(S, -0.34, 0.34, 39.0, 39.5, -0.16, 0.2, true); p.add(q, Math.sin(a) * 5.6, 0, Math.cos(a) * 5.6, a); }
  p.lathe('#3b4244', [[5.45, 39.0], [5.45, 39.4]], 0, 0, 48);
  p.lathe(S, [[5.78, 39.4], [5.84, 39.45], [5.84, 39.56], [5.3, 39.6], [5.3, 39.3]], 0, 0, 48);
  p.lathe('#a8a79e', [[5.3, 39.3], [3.5, 39.36]], 0, 0, 48);
  p.lathe(COPPER, [[3.6, 39.3], [3.6, 39.5], [3.46, 39.6], [3.46, 39.7]], 0, 0, 40);
  for (let i = 0; i < 20; i++) { const a = ((i + 0.5) / 20) * Math.PI * 2; const q = new Part(); q.box(PATINA, -0.09, 0.09, 39.7, 40.75, -0.08, 0.1, true); p.add(q, Math.sin(a) * 3.4, 0, Math.cos(a) * 3.4, a); }
  p.lathe('sky#5b6f75', [[3.3, 39.7], [3.3, 40.75]], 0, 0, 40);
  p.lathe(COPPER, [[3.4, 40.72], [3.75, 40.78], [3.78, 40.92], [3.5, 41.0], [2.4, 41.75], [1.3, 42.3], [0.62, 42.55], [0.55, 42.8]], 0, 0, 40);
  p.detail(0.08, () => { for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; for (const [q, y, r, v] of [[3.5, 41.02, 2.4, 41.77], [2.4, 41.77, 1.3, 42.32]]) seam(p, [Math.sin(a) * q, y, Math.cos(a) * q], [Math.sin(a) * r, v, Math.cos(a) * r]); } });
  p.lathe(COPPER, [[0.55, 42.8], [0.7, 42.9], [0.42, 43.1], [0.3, 43.5], [0.42, 43.75], [0.22, 44.0], [0.1, 44.4], [0.16, 44.6], [0.07, 44.8], [0.06, 46.0], [0.14, 46.12], [0.05, 46.24], [0.03, 47.3]], 0, 0, 16);
  // wrought cross-bars of the finial
  p.detail(0.1, () => { for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; for (const [y, r] of [[45.2, 0.45], [46.5, 0.3]]) { p.limb(IRON, [0, y, 0], [Math.sin(a) * r, y + 0.18, Math.cos(a) * r], 0.022, 0.016, 5); p.ball(IRON, [Math.sin(a) * r, y + 0.2, Math.cos(a) * r], 0.045, 6); } } });
  // foot of the bronze group facing the Ring
  p.box(COPPER, -1.5, 1.5, 39.36, 39.75, 3.5, 5.2, true);
  return p;
}

/** side wall of the stage house, x from its front to the rear corner */
function flank(p: Part, l: number) {
  const pairs = [0.245, 0.5, 0.755].map((t) => t * l);
  const wins = pairs.flatMap((c) => [-1.35, 1.35].map((d): Win => ({ x: c + d, w: 1.65, lo: 28.95, hi: 31.8 })));
  p.wall(S, 0, l, 22.9, EAVE, wins, 0, 0.35);
  for (const w of wins) { grille(p, w, -0.3, 3); p.surround(S, w, 0, 0.2, 0.12, 0); }
  for (const c of pairs) {
    p.box(S, c - 2.6, c + 2.6, 28.7, 28.95, 0, 0.26);
    p.box(S, c - 0.35, c + 0.35, 28.95, 31.9, 0, 0.1);
    for (const s of [-1, 1]) p.box(S, c + s * 2.5 - 0.14, c + s * 2.5 + 0.14, 28.95, 31.9, 0, 0.14);
    p.box(S, c - 2.7, c + 2.7, 31.95, 32.2, 0, 0.2);
    frame(p, S, c - 2.5, c + 2.5, 27.25, 28.6, 0, 0.09, 0.06);
    garlands(p, S, c - 2.2, c + 2.2, 28.35, 0.02, 3, 0.45, 0.11);
  }
  rustic(p, R, 0, l, 24.6, 32.0, 0, { d: 0.07, rough: 0.03, len: 1.3, wins: pairs.map((c) => ({ x: c, w: 5.6, lo: 27.1, hi: 32.3 })) });
}

/** cornice of the stage house with trophies in its frieze; the walls' tops run at 33 */
function crown(p: Part, path: Pt2[]) {
  p.run(path, [[0, 32.2], [0.08, 32.24], [0.08, 32.42], [0.02, 32.46], [0.02, 33.4], [0.1, 33.44], [0.22, 33.6], [0.22, 33.7], [0.62, 33.76], [0.64, 33.95], [0.8, 34.16], [0.8, 34.2]], S);
  p.run(path, [[0.8, 34.2], [0.72, 34.27], [0, 34.4]], COPPER);
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => {
    const n = Math.round(l / 3.65);
    for (let k = 0; k < n; k++) k % 2 ? rosette(q, S, ((k + 0.5) * l) / n, 32.93, 0.03, 0.34) : (mask(q, S, ((k + 0.5) * l) / n, 32.96, 0.02, 0.62), spray(q, S, ((k + 0.5) * l) / n, 32.86, 1.9, 0.6, 0.02));
    q.dentils(S, 0, l, 33.5, 33.68, 0.1, 0.34, 0.36, 0.2);
  });
}

/** gable end of the stage with its three-part lunette */
function gable(p: Part, name: boolean) {
  const [w, eave, top] = [SX, 34.25, 41.5];
  p.prism(S, [[-w, eave - 0.1], [w, eave - 0.1], [0, top - 0.25]], -0.5, 0);
  for (const s of [-1, 1]) for (const [t, d, u] of [[-0.42, 0.18, 0.3], [-0.12, 0.6, 0.34]]) {
    const o: Pt2[] = [[s * (w + 0.55), eave - 0.12 + t], [s * (w + 0.55), eave - 0.12 + t + u], [0, top + t + u + 0.1], [0, top + t + 0.1]];
    p.prism(S, s > 0 ? o : [...o].reverse(), -0.5, d);
  }
  const lun: Win = { x: 0, w: 6.2, lo: 34.6, hi: 37.7, arch: true };
  p.arc('#23272a', 0, 34.6, 0, 3.1, 0, 0.03, 0, Math.PI, 24);
  archivolt(p, S, lun, 0, 0.55, 'plain', 0.24);
  p.box(S, -3.7, 3.7, 34.35, 34.62, 0, 0.36);
  p.detail(0.05, () => {
    for (let i = -7; i < 8; i++) for (const s of [-1, 1]) {
      const pts: Array<[number, number, number]> = [];
      for (let k = 0; k <= 20; k++) { const [x, y] = [i * 0.62 + s * k * 0.16, 34.65 + k * 0.16]; if (Math.hypot(x, y - 34.6) < 3.0) pts.push([x, y, 0.09]); }
      if (pts.length > 1) p.limb('#5b6a68', pts[0], pts[pts.length - 1], 0.02, 0.02, 4);
    }
  });
  for (const s of [-1, 1]) p.box(S, s * 1.25 - 0.22, s * 1.25 + 0.22, 34.62, 37.35, 0.03, 0.3);
  if (!name) return;
  p.box('#23272a', -0.95, 0.95, 35.2, 35.75, 0.1, 0.12);
  year(p, S, '1887', 0, 35.24, 0.46, 0.12, 0.03);
  p.box(S, -2.35, 2.35, 38.35, 39.4, 0, 0.3);
  p.hood(S, 0, 2.3, 39.35, 0, 1, 0.45, 0.55);
  p.box(TABLET, -2.05, 2.05, 38.6, 39.15, 0.3, 0.34);
  p.text(GOLD, 'K.K.HOFBURGTHEATER', 0, 38.74, 0.3, 0.34, 0.03, 6.8, true);
  for (const s of [-1, 1]) {
    const q = new Part();
    festoon(q, S, -0.9, 0.9, 0, 0, 0.35, 0.2);
    volute(q, S, 0.9, 0.05, -0.05, 0.3, 1, 0.16);
    p.add(q, s * 3.1, 37.75, 0.12);
  }
}

/** bronze vent dressed as a four-sided candelabrum */
function vent(p: Part, x: number, z: number) {
  const q = new Part();
  q.box(COPPER, -1.28, 1.28, 33.9, 36.3, -1.28, 1.28, true);
  q.box(COPPER, -1.38, 1.38, 36.2, 36.42, -1.38, 1.38, true);
  q.box(PATINA, -1.12, 1.12, 36.42, 36.8, -1.12, 1.12, true);
  q.box('#2c3a35', -0.72, 0.72, 36.8, 40.2, -0.72, 0.72, true);
  q.box(PATINA, -0.98, 0.98, 39.75, 40.0, -0.98, 0.98, true);
  q.box(PATINA, -1.1, 1.1, 40.55, 40.75, -1.1, 1.1, true);
  q.box(PATINA, -0.88, 0.88, 40.0, 40.55, -0.88, 0.88, true);
  q.box('#1f2826', -0.8, 0.8, 40.75, 41.0, -0.8, 0.8, true);
  for (let k = 0; k < 4; k++) {
    const f = new Part();
    // garlanded shaft on each side, lion's feet and rams' heads at the corners
    f.box(PATINA, -0.48, 0.48, 37.0, 39.6, 0.72, 0.8);
    frame(f, PATINA, -0.48, 0.48, 37.0, 39.6, 0.8, 0.1, 0.06);
    f.ball(PATINA, [0, 38.0, 0.84], [0.24, 0.36, 0.1], 10);
    f.ball(PATINA, [0, 38.0, 0.9], [0.14, 0.24, 0.08], 8);
    f.arc(PATINA, 0, 38.0, 0.27, 0.33, 0.82, 0.9, 0, Math.PI * 2, 12);
    f.detail(0.16, () => { festoon(f, PATINA, -0.4, 0.4, 39.3, 0.9, 0.32, 0.09); f.arc(PATINA, 0, 40.28, 0.14, 0.24, 0.88, 0.96, 0, Math.PI * 2, 12); });
    const [a, r] = [Math.PI / 4, 1.0];
    f.curve(() => { const o: V3[] = [[Math.sin(a) * r * 1.3, 36.85, Math.cos(a) * r * 1.3], [Math.sin(a) * r * 1.02, 37.4, Math.cos(a) * r * 1.02], [Math.sin(a) * r * 1.1, 38.6, Math.cos(a) * r * 1.1], [Math.sin(a) * r * 1.2, 39.75, Math.cos(a) * r * 1.2]]; for (let i = 0; i < 3; i++) f.limb(PATINA, o[i], o[i + 1], 0.15, 0.13, 6); });
    f.ball(PATINA, [Math.sin(a) * 1.3, 39.6, Math.cos(a) * 1.3], [0.17, 0.2, 0.17], 8);
    f.ball(PATINA, [Math.sin(a) * 1.42, 36.85, Math.cos(a) * 1.42], [0.2, 0.13, 0.2], 8);
    q.add(f, 0, 0, 0, (k * Math.PI) / 2);
  }
  p.add(q, x, 0, z);
}

export function stage(): Part {
  const p = new Part();
  p.on([SX, SF], [SX, SB], flank);
  p.on([-SX, SB], [-SX, SF], flank);
  p.on([SX, SB], [-SX, SB], (q, l) => {
    // behind the parapet: rusticated corners and three openings under the lunette
    const c = l / 2;
    const wins = [-2.45, 0, 2.45].map((d): Win => ({ x: c + d, w: 1.7, lo: 28.6, hi: 32.4 }));
    q.wall(S, 0, l, 22.9, EAVE, wins, 0, 0.35);
    for (const w of wins) { grille(q, w, -0.3); q.surround(S, w, 0, 0.2, 0.12); }
    for (const [a, b] of [[0, c - 5], [c + 5, l]]) rustic(q, R, a, b, 24.6, 32, 0, { d: 0.07, rough: 0.03, len: 1.3, wrap: [a === 0, b === l] });
    for (const d of [-4.4, 4.4]) q.box(S, c + d - 0.4, c + d + 0.4, 24.6, 32.2, 0, 0.16);
    garlands(q, S, c - 3.8, c + 3.8, 28.2, 0.02, 5, 0.45, 0.11);
  });
  p.on([-SX, SF], [SX, SF], (q, l) => q.flat(S, 0, l, 26, 34.3, 0));
  crown(p, [[SX, SF], [SX, SB], [-SX, SB], [-SX, SF]]);
  const g = new Part();
  gable(g, true);
  p.add(g, 0, 0, SB, Math.PI);
  const f = new Part();
  gable(f, false);
  p.add(f, 0, 0, SF);
  // copper roof with standing seams, the raised walk along the ridge, snow boards
  for (const s of [-1, 1]) {
    const [a, b]: V3[] = [[s * (SX + 0.05), 34.36, SF + 0.05], [0, 41.62, SF + 0.05]];
    const [c, d]: V3[] = [[a[0], a[1], SB - 0.05], [0, b[1], SB - 0.05]];
    if (s > 0) p.quad(COPPER, a, c, d, b);
    else p.quad(COPPER, c, a, b, d);
    const n = 48;
    p.detail(0.08, () => { for (let i = 1; i < n; i++) { const z = SF + ((SB - SF) * i) / n; seam(p, [a[0], a[1] + 0.02, z], [0, 41.64, z]); } });
    const y = (x: number) => 34.36 + (41.62 - 34.36) * (1 - x / (SX + 0.05));
    p.box(LEAD, s * 16.95 - 0.05, s * 16.95 + 0.05, y(16.95), y(16.95) + 0.5, SB + 0.2, SF - 0.2, true);
    for (let i = 0; i < 14; i++) p.box(LEAD, s * 16.95 - 0.12, s * 16.95 + 0.12, y(16.95) - 0.05, y(16.95) + 0.58, SB + 1 + i * 2.08, SB + 1.12 + i * 2.08, true);
    for (const z of [-13.25, -36.75]) vent(p, s * 16.25, z);
    // hatches
    for (const z of [-19, -30]) { const q = new Part(); q.box(LEAD, -0.5, 0.5, 0, 0.18, -0.7, 0.7, true); q.quad('sky#5d7078', [-0.42, 0.19, 0.6], [0.42, 0.19, 0.6], [0.42, 0.19, -0.6], [-0.42, 0.19, -0.6]); p.add(q, s * 9, y(9) - 0.02, z); }
    for (const x of [-0.45, 0.45]) p.box('#7fa38f', x - 0.03, x + 0.03, 41.85, 41.93, SB + 3, SF - 3, true);
  }
  p.box('#7fa38f', -0.4, 0.4, 41.6, 41.72, SB + 2.6, SF - 2.4, true);
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) p.box('#7fa38f', s * 0.45 - 0.03, s * 0.45 + 0.03, 41.4, 41.9, SB + 3 + i * 2.05, SB + 3.06 + i * 2.05, true);
  // blocks for the winged figures with the wreath and the lyre
  for (const z of [-10.95, -37.75]) { p.box(S, -1.35, 1.35, 40.4, 42.7, z - 0.85, z + 0.85, true); p.box(S, -1.5, 1.5, 42.55, 42.95, z - 1.0, z + 1.0, true); p.box(S, -1.5, 1.5, 40.9, 41.35, z - 1.0, z + 1.0, true); }
  // the two small wall strips where drum and stage house meet
  for (const s of [-1, 1]) p.on(s > 0 ? [DX, SF] : [-SX, SF], s > 0 ? [SX, SF] : [-DX, SF], (q, l) => { q.flat(S, 0, l, 22.9, 34, 0.02); });
  return p;
}

/** low copper roofs between the parapet and the inner walls, with their ribs, hatches and solar panels */
export function lowRoofs(): Part {
  const p = new Part();
  const pairs: Array<[Pt2, Pt2]> = [];
  for (let a = -50; a <= 50; a += 5) pairs.push([onArc(a, 37.6), onArc(a, DR - 0.1)]);
  const right: Array<[Pt2, Pt2]> = [[[31.4, 19.6], [DX, 9.6]], [[31.4, 2], [DX, 2]], [[31.4, -11.5], [DX, SF]], [[25.2, -11.5], [SX, SF - 0.02]], [[25.2, -38.9], [SX, SB]], [[25.2, -45.8], [SX - 0.1, SB]], [[17, -46.8], [12, SB]], [[0, -47.2], [0, SB]]];
  const ring = [...pairs, ...right, ...right.slice(0, -1).reverse().map(([[a, b], [c, d]]): [Pt2, Pt2] => [[-a, b], [-c, d]])];
  const y = (o: Pt2, i: Pt2): [number, number] => [23.55, 25.9 + 0.3 * Math.min(1, Math.max(0, (i[1] + 10) / 20)) - (Math.hypot(o[0] - i[0], o[1] - i[1]) < 9 ? 0.2 : 0)];
  ring.forEach(([o, i], k) => {
    const [q, j] = ring[(k + 1) % ring.length];
    const [[a, b], [c, d]] = [y(o, i), y(q, j)];
    p.quad(COPPER, [o[0], a, o[1]], [q[0], c, q[1]], [j[0], d, j[1]], [i[0], b, i[1]]);
    const l = Math.hypot(q[0] - o[0], q[1] - o[1]);
    const n = Math.max(1, Math.round(l / 1.1));
    p.detail(0.08, () => { for (let e = 0; e < n; e++) { const t = e / n; p.limb('#7fa38f', [o[0] + (q[0] - o[0]) * t, a + (c - a) * t + 0.02, o[1] + (q[1] - o[1]) * t], [i[0] + (j[0] - i[0]) * t, b + (d - b) * t + 0.02, i[1] + (j[1] - i[1]) * t], 0.03, 0.03, 4); } });
  });
  const box = (m: string, x: number, z: number, w: number, d: number, y0: number, y1: number, ry = 0) => { const q = new Part(); q.box(m, -w / 2, w / 2, y0, y1, -d / 2, d / 2, true); p.add(q, x, 0, z, ry); };
  for (const s of [-1, 1]) {
    // ridge of the covered way to the drum, sunk plant court, hatches
    p.faces([[[s * 17.1, 2.26, 25.3], [s * 24.7, 2.26, 24.6], [s * 24.7, 1.16, 26.0], [s * 17.1, 1.16, 26.7]], [[s * 24.7, 0.07, 24.6], [s * 17.1, 0.07, 25.3], [s * 17.1, 1.16, 26.7], [s * 24.7, 1.16, 26.0]]], () => COPPER, 24.2, COPPER);
    box(LEAD, s * 24.8, -5.9, 3.0, 6.6, 23.6, 24.75);
    box('#2b3032', s * 24.8, -5.9, 2.7, 6.3, 24.7, 24.77);
    for (let i = 0; i < 9; i++) box('#59615f', s * 24.8, -8.7 + i * 0.7, 2.7, 0.12, 24.76, 24.84);
    for (const [x, z] of [[21, 12], [27, 8.5], [15.5, 20], [22, -22], [22, -32], [9, 24]] as Pt2[]) { box(LEAD, s * x, z, 1.1, 1.4, 24.3, 25.45, s * 0.3); box('sky#5d7078', s * x, z, 0.9, 1.2, 25.4, 25.48, s * 0.3); }
    for (const [x, z] of [[19.6, -17], [19.6, -28], [28, -6], [28.6, 14]] as Pt2[]) { p.lathe(COPPER, [[0.22, 24], [0.22, 25.9], [0.36, 25.95], [0.36, 26.1], [0, 26.35]], s * x, z, 12); }
  }
  // solar panels over the southern side, as in the aerial photograph
  for (let i = 0; i < 2; i++) for (let k = 0; k < 9; k++) {
    const q = new Part();
    q.box('#8b9092', -0.8, 0.8, -0.03, 0.03, -0.52, 0.52, true);
    q.quad('sky#26364a', [-0.77, 0.035, 0.49], [0.77, 0.035, 0.49], [0.77, 0.035, -0.49], [-0.77, 0.035, -0.49]);
    p.add(q, 20.6 + i * 1.75, 25.75 - i * 0.55, -14 - k * 1.1);
  }
  return p;
}
