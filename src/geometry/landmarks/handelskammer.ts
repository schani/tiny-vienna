import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type V3, type Win } from '../heroes/iconicKit';
import { plainRows, roof, roofAt } from '../heroes/palaceKit';
import { festoon } from '../heroes/ringOrnament';
import { clearStamps } from './palais-ephrussi/kit';
import { FACES, RINGS } from './handelskammer/plan';
import { backDoor, base, chamfer, panel, plain, porch, risalit, ship, TRIM, WALL } from './handelskammer/fronts';
import { done, hull, mids, parapets, skylight } from './sonder/kit';

/**
 * Former Chamber of Commerce and Industry, Stubenring 8-10, by Ludwig Baumann, 1905-07.
 * Plan and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at). Fronts to the Ring and to Georg-Coch-Platz: photographs on
 * Wikimedia Commons ("Stubenring 8-10", "Georg-Coch-Platz 12", "Wirtschaftskammer Wien Detail 1-3", "Stubenring 8 Eingang", "Wkocochplatz"), laid flat
 * against the survey; authors in reference/landmarks/handelskammer/meta.json. Back door and lead reliefs in the Biberstraße: "Biberstraße 16-28".
 * The rest of the Biberstraße front repeats the plain bays of the other fronts, as far as the picture from the corner shows it; courts are plain.
 */
const R = RINGS['3129'];
const at = (...k: number[]): Pt2[] => k.map((i) => R[i]);
const SHEET = 'seam#98a3a9';

/** eight-sided dome of sheet zinc with a Greek key, a bulging roof and a lid with an urn */
function dome(p: Part, x: number, z: number, turn: number): void {
  const q = new Part();
  const ring = (r: number, y: number): V3[] => Array.from({ length: 8 }, (_, i): V3 => { const a = ((i + 0.5) * Math.PI) / 4; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
  const skin = (m: string, a: V3[], b: V3[], light = 1): void => a.forEach((v, i) => q.quad(m, v, a[(i + 1) % 8], b[(i + 1) % 8], b[i], light));
  // its foot stays behind the attic (28.62)
  const line: Pt2[] = [[4.55, 27.9], [4.55, 28.62], [4.85, 28.7], [4.45, 30.6], [4.3, 31.9]];
  for (let i = 0; i < 4; i++) skin(SHEET, ring(...line[i]), ring(...line[i + 1]));
  const eaves: Pt2[] = [[4.3, 31.9], [4.7, 32.05], [4.75, 32.5], [4.9, 32.6], [4.9, 32.75], [4.3, 32.85]];
  for (let i = 0; i < 5; i++) skin(i === 1 ? '#5c666c' : '#7d888e', ring(...eaves[i]), ring(...eaves[i + 1]), i === 0 ? 0.8 : 1);
  const bulge = Array.from({ length: 8 }, (_, i): Pt2 => { const t = (i / 7) * Math.PI * 0.42; return [2.55 + 1.75 * Math.cos(t) ** 0.8 - 0.45 * (i / 7), 32.85 + 1.75 * Math.sin(t)]; });
  for (let i = 0; i < 7; i++) skin(SHEET, ring(...bulge[i]), ring(...bulge[i + 1]));
  const lid: Pt2[] = [[2.5, 34.45], [2.35, 34.75], [2.3, 35.15], [2.6, 35.25], [2.6, 35.4], [0.9, 36.1], [0.3, 36.3]];
  for (let i = 0; i < 6; i++) skin(i === 1 ? '#6b757b' : '#87929a', ring(...lid[i]), ring(...lid[i + 1]));
  // key pattern on the band, standing seams as ribs
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4; const w = 4.72 * Math.sin(Math.PI / 8); const f = new Part();
    f.detail(0.04, () => { const n = 11; for (let k = 0; k < n; k++) { const c = -w + ((k + 0.5) * 2 * w) / n; const u = w / n; for (const [x0, x1, y0, y1] of [[-0.9, 0.9, 0.8, 0.9], [-0.9, -0.75, 0.1, 0.9], [-0.9, 0.4, 0.1, 0.2], [0.25, 0.4, 0.1, 0.6], [-0.35, 0.4, 0.5, 0.6]]) f.box('#a5b0b5', c + x0 * u, c + x1 * u, 32.07 + y0 * 0.4, 32.07 + y1 * 0.4, 0, 0.03); } });
    q.add(f, Math.sin(a) * 4.42, 0, Math.cos(a) * 4.42, a);
    const b = ((i + 0.5) * Math.PI) / 4;
    for (let k = 0; k < 7; k++) q.limb('#8a959b', [Math.sin(b) * bulge[k][0], bulge[k][1], Math.cos(b) * bulge[k][0]], [Math.sin(b) * bulge[k + 1][0], bulge[k + 1][1], Math.cos(b) * bulge[k + 1][0]], 0.07, 0.07, 5);
  }
  urn(q, 0, 0, 36.25, 1);
  p.add(q, x, 0, z, turn);
}
const urn = (p: Part, x: number, z: number, y: number, k: number): void => p.lathe('#7f8a90', ([[0.42, 0], [0.42, 0.15], [0.16, 0.3], [0.14, 0.75], [0.42, 1.05], [0.52, 1.35], [0.5, 1.5], [0.56, 1.55], [0.3, 1.8], [0.1, 1.95], [0.1, 2.1], [0.02, 2.35]] as Pt2[]).map(([r, h]): Pt2 => [r * k, y + h * k]), x, z, 14);

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  const seven = (l: number): number[] => Array.from({ length: 7 }, (_, i) => l / 2 + (i - 3) * l * 0.138);
  // Ring
  p.on(R[10], R[11], (q, l) => risalit(q, l, true));
  p.on(R[18], R[19], (q, l) => risalit(q, l, true));
  p.on(R[12], R[17], (q, l) => {
    const xs = seven(l);
    const hole: Win = { x: l / 2, w: 7.5, lo: -0.6, hi: 7.2 };
    base(q, l, xs.filter((x) => Math.abs(x - l / 2) > 4.2), { extra: [hole] });
    plain(q, l, xs, { eyes: [1.9, 4.3, l - 4.3, l - 1.9] });
    q.add(((): Part => { const s = new Part(); ship(s, 0, 0); return s; })(), l / 2, 26.72, 0, 0, 1.42);
  });
  p.on(R[14], R[15], (q, l) => porch(q, l, -1.02));
  // square: the middle carries a stone panel with garlands
  p.on(R[24], R[25], (q, l) => risalit(q, l, false, 2));
  p.on(R[28], R[0], (q, l) => risalit(q, l, false));
  p.on(R[26], R[27], (q, l) => {
    const xs = seven(l); const c = l / 2;
    base(q, l, xs); plain(q, l, xs, { eyes: [2.3, 5.1, l - 5.1, l - 2.3] });
    q.box(WALL, c - 3.3, c + 3.3, 26.2, 27.95, -0.4, 0.1); q.arc(WALL, c, 27.1, 0.005, 1.5, -0.4, 0.1, 0.55, Math.PI - 0.55, 14); q.box(TRIM, c - 2.4, c + 2.4, 26.45, 26.55, 0.1, 0.14);
    q.detail(0.08, () => { for (const s of [-1, 1]) { festoon(q, TRIM, s > 0 ? c + 0.8 : c - 2.7, s > 0 ? c + 2.7 : c - 0.8, 28.1, 0.18, 0.4, 0.15); q.limb(TRIM, [c + s * 3.2, 28.0, 0.15], [c + s * 3.2, 26.6, 0.14], 0.17, 0.08, 7); q.dentils(TRIM, c + s * 2.2 - 0.4, c + s * 2.2 + 0.4, 26.55, 26.65, 0.1, 0.16, 0.12); } });
  });
  // corner and small returns
  p.on(R[21], R[22], chamfer);
  for (const [a, b] of [[11, 12], [17, 18], [19, 20], [20, 21], [22, 23], [23, 24], [25, 26], [27, 28], [0, 1], [1, 2], [9, 10], [8, 9]]) p.on(R[a], R[b], (q, l) => { q.box('#918a81', 0, l, -0.6, 2.95, -0.1, 0); q.box('#a99d90', 0, l, 2.95, 7.2, -0.1, 0); q.box(WALL, 0, l, 7.2, 28.2, -0.1, 0); });
  // Biberstraße: thirteen plain bays, door in the seventh
  p.on(R[2], R[3], (q, l) => {
    // the door with its lead panels needs 2.5 m on either side: the windows next to it stand 3.55 m from its middle, the others share the rest evenly
    const even = mids(0.6, l - 0.4, 13); const xs = even.map((x, i) => (i === 6 ? x : even[6] + Math.sign(i - 6) * (3.55 + ((Math.abs(i - 6) - 1) * (even[12] - even[6] - 3.55)) / 5)));
    const d = backDoor(q, xs[6]);
    base(q, l, xs.filter((_, i) => i !== 6), { lead: true, extra: [d] });
    plain(q, l, xs, { strips: false });
  });
  // ledges and main cornice running round all corners
  const front = at(12, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 0, 1, 2, 3);
  for (const path of [at(10, 11, ...[12]), front]) {
    p.run(path, [[0, 7.12], [0.12, 7.16], [0.2, 7.3], [0.2, 7.42], [0, 7.5]], TRIM);
    p.run(path, [[0, 12.3], [0.1, 12.34], [0.24, 12.5], [0.24, 12.62], [0, 12.7]], TRIM);
  }
  const cornice: Pt2[] = [[0, 24.85], [0.14, 24.95], [0.2, 25.2], [0.56, 25.36], [0.66, 25.6], [0.78, 25.7], [0.78, 25.88], [0, 26.0]];
  p.run(at(11, 12, 17, 18), cornice, TRIM); p.run(at(19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 0, 1, 2, 3), cornice, TRIM);
  const belt: Pt2[] = [[0, 20.9], [0.3, 20.98], [0.42, 21.12], [0.42, 21.24], [0, 21.32]];
  for (const path of [at(10, 11), at(18, 19), at(24, 25), at(28, 0)]) p.run(path, belt, TRIM);
  // stone balconies of the first floor; one runs round the canted corner
  for (const path of [[R[18], R[19], R[24], R[25]], [R[28], R[0]], [R[10], R[11]]]) {
    const n = path.length - 1;
    const trim = (a: Pt2, b: Pt2, d: number): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]; };
    const way = path.map((v, i) => (i === 0 ? trim(path[0], path[1], 0.7) : i === n ? trim(path[n], path[n - 1], 0.7) : v));
    p.run(way, [[0, 7.12], [0.95, 7.16], [1.1, 7.24], [1.1, 7.48], [0, 7.5]], '#b9b2a6'); p.run(way, [[0.78, 7.5], [1.02, 7.5], [1.02, 8.36], [1.1, 8.38], [1.1, 8.5], [0.72, 8.5], [0.72, 8.38], [0.78, 8.36], [0.78, 7.5]], '#c2bbaf');
    path.slice(1).forEach((b, i) => p.on(path[i], b, (q, l) => {
      const xs = l > 8 ? [l / 2 - 3.2, l / 2, l / 2 + 3.2] : [l / 2];
      for (const x of xs) panel(q, x, l > 8 ? 2.1 : 1.9, 7.64, 0.66, 1.02);
      for (const x of l > 8 ? [-5, -4.2, -2, -1.2, 1.2, 2, 4.2, 5].map((k) => l / 2 + k) : [l / 2 - 1.1, l / 2 + 1.1]) { q.box('#a99d90', x - 0.16, x + 0.16, 6.75, 7.14, 0, 0.85); q.box('#a99d90', x - 0.14, x + 0.14, 6.3, 6.75, 0, 0.5); q.lathe('#a99d90', [[0.02, 6.2], [0.14, 6.25], [0.14, 6.4]], x, 0.36, 8); }
      if (i === 0) q.box('#c2bbaf', 0.7, 0.94, 7.5, 8.45, 0, 1.0); if (i === n - 1) q.box('#c2bbaf', l - 0.94, l - 0.7, 7.5, 8.45, 0, 1.0);
      // red geraniums
      q.detail(0.1, () => { for (const x of xs) for (let k = 0; k < 7; k++) { q.ball('#4c6b3a', [x - 0.9 + k * 0.3, 8.55, 0.9], [0.17, 0.1, 0.13], 5); q.ball('#b8302c', [x - 0.86 + k * 0.29, 8.66, 0.95], [0.08, 0.06, 0.08], 5); } });
    }));
  }
  // roofs; the two domes replace the pyramids of the building model
  // corners of the slopes that lie in the plane of a front go back behind the attic
  const back = (v: V3): V3 => {
    let [x, z] = v;
    if (v[2] < 27.95) {
      // the flat roof ends 0.3 m behind the attics of the corner bays, or its edge shows through them
      for (const k of [10, 18]) { const [c, d] = [R[k], R[k + 1]]; if (![c, d].some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.1)) continue; const l = Math.hypot(d[0] - c[0], d[1] - c[1]); return [x + (0.3 * (d[1] - c[1])) / l, z - (0.3 * (d[0] - c[0])) / l, v[2]]; }
      return v;
    }
    for (const [a, b] of [[2, 3], [24, 25], [26, 27], [28, 0]]) { const [c, d] = [R[a], R[b]]; const l = Math.hypot(d[0] - c[0], d[1] - c[1]); const [u, w] = [(d[0] - c[0]) / l, (d[1] - c[1]) / l]; const t = (x - c[0]) * u + (z - c[1]) * w; const e = (x - c[0]) * w - (z - c[1]) * u; if (t > -1 && t < l + 1 && e < 0.8 && e > -1.5) { x += w * (0.8 - e); z -= u * (0.8 - e); } }
    return [x, z, v[2]];
  };
  // the porch is only 7.5 m high: the flat roof of the model runs out over it and would cut through the ship on the attic
  const porchEnd = (v: V3): boolean => v[2] < 28 && [R[14], R[15]].some((c) => Math.hypot(v[0] - c[0], v[1] - c[1]) < 0.1);
  const list = (FACES as V3[][]).filter((f) => !f.some((v) => v[2] > 37)).map((f) => f.filter((v) => !porchEnd(v)).map(back));
  const on = (x: number, z: number): number => roofAt(list, x, z);
  const glassy = (f: V3[]): boolean => { const [x, z, y] = [f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length, f[0][2]]; return y > 30.9 && ((x > 878 && x < 886.5 && z > -407 && z < -400) || (x > 852 && x < 860 && z > -400 && z < -389)); };
  roof(p, list, 27.8, (f, k) => (glassy(f) ? 'sky#6d8391' : k > 0.05 ? SHEET : undefined), 'slab#aaa9a4', '#a7b0b3', [[...R]]);
  parapets(p, list, on, '#cfcabf', { from: 28.5, w: 0.3, h: 0.25, least: 1.6 });
  dome(p, 890.55, -406.1, 0.17); dome(p, 885.1, -372.2, 0.17);
  urn(p, 852.0, -411.6, 33.25, 0.8); urn(p, 885.0, -411.9, 33.25, 0.8);
  // dormer behind the canted corner
  p.on(R[21], R[22], (q, l) => { q.box(SHEET, l / 2 - 0.75, l / 2 + 0.75, 26.9, 29.3, -2.6, -0.9); q.pane({ x: l / 2, w: 1.0, lo: 27.5, hi: 28.9 }, -0.88, '#7f8a90', 2, 0, 0.08); q.box('#7f8a90', l / 2 - 0.95, l / 2 + 0.95, 29.3, 29.45, -2.6, -0.75); });
  // glazing bars over the glass roofs, skylights of the wings
  for (const [a, b, s, d] of [[[857.0, -408.2], [876, -407.7], [0.6, 9.6, 14.8], 1.0], [[846.5, -384.5], [848.0, -392.6], [0.3], 1.0]] as Array<[Pt2, Pt2, number[], number]>) for (const k of s) { const [x, z] = [a[0] + ((b[0] - a[0]) * k) / Math.hypot(b[0] - a[0], b[1] - a[1]), a[1] + ((b[1] - a[1]) * k) / Math.hypot(b[0] - a[0], b[1] - a[1])]; p.volume([[x, z], [x + 1.5, z], [x + 1.5, z + 1.5], [x, z + 1.5]], 29.3, 29.75, 'sky#7f95a1', '#d8d6cf'); }
  for (const i of [0, 1, 2, 3, 4, 5, 6]) skylight(p, on, R[26], R[27], 2 + i * 3.1, 2.7 + i * 3.1, 3.6, 4.6);
  for (const [x, z] of [[872.3, -401.5], [871.2, -403.2], [868.4, -404.4], [863.9, -402.2], [875.4, -392.4], [880.3, -372.5]]) p.chimney(x, z, on(x, z) - 0.1, on(x, z) + 1.3, 1.1, 0.6, 0.17, '#c9c4b8');
  p.plant(877.5, -389, 29.31, 1.5, 7.0, 0.17, 1, 5, 1.2); p.plant(876.8, -383, 29.31, 1.4, 5.0, 0.17, 1, 4, 1.2);
  // courts
  const rows = { wall: '#d9d5c9', sash: '#e8e6df', bay: 3.0 };
  const level = (n: number): Array<[number, number, number]> => Array.from({ length: n }, (_, i) => [1.4 + i * 4.0, 3.4 + i * 4.0, 1.25]);
  hull(p, R, (q, l) => plainRows(q, l, { ...rows, rows: level(7), top: 31.3 }), [4, 5, 6]);
  hull(p, R, (q, l) => q.wall('#cdc7bb', 0, l, 0, 28, [], 0, 0), [3, 7]);
  for (const [id, top] of [['3130', 17.0], ['3131', 29.2], ['3132', 29.25], ['3133', 31.0], ['3134', 31.0], ['3135', 12.7], ['3128', 7.9], ['3136', 5.7]] as Array<[string, number]>) {
    const n = Math.floor((top - 1) / 4);
    hull(p, RINGS[id], (q, l) => (l > 3 && n ? plainRows(q, l, { ...rows, rows: level(n), top }) : q.wall('#d9d5c9', 0, l, 0, top, [], 0, 0)));
  }
  for (const id of ['3128', '3136']) p.volume(RINGS[id], (id === '3128' ? 7.8 : 5.6), id === '3128' ? 7.9 : 5.7, 'slab#aaa9a4', null);
  return done('handelskammer', p, data, 'context-3129', 0.15);
};
