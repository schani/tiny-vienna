import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/palaceKit';
import { along, curl, flute } from '../parlament/order';
import { boss, console_, eye, garland, leafPilaster, turned } from '../universitaet/light';

/**
 * Members of the Musikverein: rough grey ashlar and a Doric frieze below, red plaster between buff pilasters above, every capital, bracket,
 * dentil and baluster of terracotta. Colours and shapes from Commons "Wien - Haus des Wiener Musikvereins (1)" (C.Stadler/Bwag),
 * "Wiener Musikverein 2018" and "Musikverein-Wien-Vienna-October-2024".
 */
export const RED = '#c26c58';
export const BUFF = '#e4d8bd';
export const PALE = '#d6ccb6';
export const TERRA = '#c79a70';
export const DARK_TERRA = '#b5855c';
export const ROUGH = '#b6aa95';
export const JOINT = '#cbc1ad';
export const FRIEZE = '#c3baa6';
export const FOOT = '#cdc6b8';
export const SASH = '#35271f';
export const IRON = '#23282a';
export const GLASS = '#3b4852';
export const SHEET = 'seam#7f8f8d';
export const RIB = '#8b9a97';
export const MARBLE = '#e6e3da';
export const GILT = 'metal#c79a45';

/** heights over the map's level: ground floor, Doric entablature, main storey, its entablature, parapet, hall storey, eaves */
export const L = {
  plinth: 0.5, die: 1.42, base: 1.55, cap: 7.42, arch: 7.8, frieze: 8.12, geison: 8.7, ledge: 9.15,
  stand: 10.25, ion: 15.88, beam: 16.5, plain: 17.0, dent: 17.52, corona: 17.98, top: 18.45,
  rail: 20.35, floor: 20.3, leaf: 24.28, beam2: 24.87, plain2: 25.4, dent2: 26.05, corona2: 26.42, eave: 26.9,
};

export const hash = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

const stamps = new Map<string, Part>();
export const tally = new Map<string, [number, number]>();
/** a member drawn once at the origin and set down as often as it is needed */
export function stamp(p: Part, key: string, x: number, y: number, z: number, draw: (q: Part) => void, ry = 0, s = 1): void {
  let q = stamps.get(key);
  if (!q) {
    stamps.set(key, (q = new Part()));
    draw(q);
  }
  tally.set(key, [(tally.get(key)?.[0] ?? 0) + 1, q.tint.length]);
  p.add(q, x, y, z, ry, s);
}

/** bosses hewn into a block's face; the pale joint round it is the wall behind */
function bossed(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, m: Mat): void {
  const [n, k] = [Math.max(2, Math.round((x1 - x0) / 0.34)), 3];
  const at = (i: number, j: number): V3 => {
    const rim = !i || !j || i === n || j === k;
    // the lumps wander off the grid so that no rows show
    const [r, t] = [hash(x0 + i * 1.7 + z, y0 + j * 2.9), hash(x0 * 2.3 + i, y1 + j * 1.3)];
    const [u, v] = [x0 + ((x1 - x0) * (i + (!i || i === n ? 0 : (r - 0.5) * 0.7))) / n, y0 + ((y1 - y0) * (j + (!j || j === k ? 0 : (t - 0.5) * 0.7))) / k];
    return [u, v, z + (rim ? 0.01 + 0.02 * r : 0.03 + 0.05 * hash(r, t))];
  };
  p.detail(0.12, () => p.curve(() => {
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
      const l = 0.95 + 0.08 * hash(x0 + i * 3.7, y0 + j * 1.9);
      if ((i + j) % 2) {
        p.tri(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), l);
        p.tri(m, at(i, j), at(i + 1, j + 1), at(i, j + 1), l);
      } else {
        p.tri(m, at(i, j), at(i + 1, j), at(i, j + 1), l);
        p.tri(m, at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), l);
      }
    }
  }));
}
/** rough ashlar on a wall that stands at z, cut out round openings; the wall itself is drawn by the caller in the colour of the joints */
export function rough(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[] = [], len = 1.15, h = 0.53, m: Mat = ROUGH): void {
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const s = (y1 - y0) / rows;
  // from afar the blocks are one surface
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * s + 0.02, y0 + (r + 1) * s - 0.02];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of wins) {
      if (b <= o.lo || a >= o.hi) continue;
      runs = runs.flatMap(([u, v]): Pt2[] => [[u, Math.min(v, o.x - o.w / 2)], [Math.max(u, o.x + o.w / 2), v]]).filter(([u, v]) => v - u > 0.12);
    }
    for (const [u, v] of runs) {
      const n = Math.max(1, Math.round((v - u) / len));
      const off = r % 2 && n > 1 ? 0.5 : 0;
      const cuts = [u, ...Array.from({ length: n - 1 + (off ? 1 : 0) }, (_, i) => u + ((i + (off || 1)) * (v - u)) / n), v];
      for (let i = 0; i + 1 < cuts.length; i++) {
        p.flat(m, cuts[i] + 0.02, cuts[i + 1] - 0.02, a, b, z + 0.006, 0.99);
        if (cuts[i + 1] - cuts[i] > 0.55) bossed(p, cuts[i] + 0.02, cuts[i + 1] - 0.02, a, b, z + 0.004, m);
      }
    }
  }
}

/** faces of a pilaster: the stretches of its path, the last and first of which run back into the wall */
export type Path = Pt2[];
export const box3 = (x: number, w: number, d: number, back = 0): Path => [[x - w / 2, back], [x - w / 2, d], [x + w / 2, d], [x + w / 2, back]];

/** moulding round a member whose ends lie in the wall: like the kit's `run`, but without the end faces nobody sees */
export function wrap(p: Part, path: Path, profile: Pt2[], m: Mat): void {
  const rows = profile.map(([d, y]) => offset(path, d, false).map(([x, z]): V3 => [x, y, z]));
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < path.length; i++) p.quad(m, rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
}

/** pilaster of the ground floor on its pedestal: rough drums, smooth neck, terracotta cap with eggs */
export function tuscan(p: Part, path: Path): void {
  const { plinth: a, die: b, base: c, cap: d, arch: e } = L;
  wrap(p, path, [[0.2, 0.1], [0.2, a], [0.17, a + 0.03], [0.17, a + 0.1], [0.11, a + 0.17], [0.09, a + 0.2]], FOOT);
  wrap(p, path, [[0.09, a + 0.2], [0.09, b - 0.06], [0.13, b - 0.03], [0.16, b + 0.02], [0.16, b + 0.1], [0.12, c]], JOINT);
  wrap(p, path, [[0.12, c], [0.14, c + 0.05], [0.14, c + 0.12], [0.08, c + 0.17], [0.05, c + 0.2], [0.05, c + 0.24], [0.09, c + 0.28], [0.08, c + 0.35], [0.02, c + 0.39], [0, c + 0.43]], FOOT);
  wrap(p, path, [[0, c + 0.43], [0, d - 0.16], [0.03, d - 0.15], [0.03, d - 0.1], [0, d - 0.09], [0, d]], JOINT);
  wrap(p, path, [[0, d - 0.01], [0.03, d], [0.03, d + 0.05], [0.015, d + 0.06], [0.02, d + 0.1], [0.1, d + 0.2], [0.13, d + 0.24], [0.13, d + 0.31], [0.16, d + 0.35], [0.15, e], [0, e]], TERRA);
  along(p, path, (q, l) => {
    if (l < 0.25) return;
    rough(q, 0.03, l - 0.03, a + 0.24, b - 0.1, 0.085, [], 1.3);
    rough(q, 0.03, l - 0.03, c + 0.46, d - 0.18, 0, [], 1.6);
    const n = Math.max(3, Math.round(l / 0.14));
    q.detail(0.1, () => { for (let i = 0; i < n; i++) boss(q, TERRA, ((i + 0.5) * l) / n, d + 0.15, 0.055, 0.05, 0.07, 0.03, 6); });
  });
}

/** terracotta capital 1 m wide, 0.62 high, with scrolls turned over its corners, eggs between them and a collar of leaves */
function scrolls(q: Part): void {
  const m = TERRA;
  q.box(m, -0.47, 0.47, 0, 0.5, -0.3, 0.02);
  q.box(m, -0.5, 0.5, 0, 0.035, -0.3, 0.05);
  q.detail(0.12, () => { for (let i = 0; i < 5; i++) q.tri(m, [(i - 2) * 0.19 - 0.08, 0.04, 0.03], [(i - 2) * 0.19 + 0.08, 0.04, 0.03], [(i - 2) * 0.19, 0.16, 0.07], 1.05); });
  q.box(m, -0.4, 0.4, 0.17, 0.22, -0.3, 0.09);
  for (let i = -2; i < 3; i++) q.detail(0.1, () => boss(q, m, i * 0.135, 0.3, 0.05, 0.055, 0.075, 0.09, 6));
  q.box(m, -0.36, 0.36, 0.38, 0.46, -0.3, 0.15);
  for (const s of [-1, 1] as const) {
    curl(q, m, s * 0.49, 0.25, 0.09, 0.21, s === 1 ? -1 : 1, 0.09, 1.6, 10);
    q.on([s > 0 ? 0.6 : -0.6, s > 0 ? 0.12 : -0.35], [s > 0 ? 0.6 : -0.6, s > 0 ? -0.35 : 0.12], (f) => curl(f, m, s > 0 ? 0.2 : 0.27, 0.25, 0, 0.19, s, 0.07, 1.3, 6));
  }
  const o: Pt2[] = [-1, -0.4, 0.4, 1].map((t): Pt2 => [t * 0.64, 0.13 + 0.12 * t * t]);
  q.volume([[-0.62, -0.3], ...o, [0.62, -0.3]], 0.46, 0.62, m, null);
  for (let i = 0; i < 3; i++) q.quad(m, [o[i][0], 0.46, o[i][1]], [o[i + 1][0], 0.46, o[i + 1][1]], [o[i + 1][0], 0.62, o[i + 1][1]], [o[i][0], 0.62, o[i][1]]);
  q.detail(0.14, () => { leaf(q, m, 0, 0.42, 0.15, 0.2, 0.18, 0.05); });
  for (const s of [-1, 1]) q.on(s > 0 ? [0.64, 0.25] : [-0.62, -0.3], s > 0 ? [0.62, -0.3] : [-0.64, 0.25], (f, l) => f.flat(m, 0, l, 0.46, 0.62, 0));
}

/** pilaster of the main storey with its base; `wide` faces carry a capital */
export function ionic(p: Part, path: Path, y0 = L.stand, y1 = L.beam): void {
  wrap(p, path, [[0.1, y0], [0.1, y0 + 0.1], [0.14, y0 + 0.13], [0.14, y0 + 0.2], [0.07, y0 + 0.24], [0.06, y0 + 0.28], [0.1, y0 + 0.32], [0.09, y0 + 0.37], [0.02, y0 + 0.41], [0, y0 + 0.46], [0, y1 - 0.5]], BUFF);
  along(p, path, (q, l) => l > 0.5 && stamp(q, 'scrolls', l / 2, y1 - 0.62 * capW(l), 0, scrolls, 0, capW(l)));
}
const capW = (l: number): number => Math.min(1.05, l * 0.98);

/** leafy pilaster of the hall storey */
export function leafy(p: Part, path: Path, fine = false, y0 = L.floor, y1 = L.beam2): void {
  wrap(p, path, [[0.09, y0], [0.09, y0 + 0.08], [0.11, y0 + 0.13], [0.05, y0 + 0.18], [0.07, y0 + 0.23], [0.01, y0 + 0.27], [0, y0 + 0.31], [0, y1 - 0.55]], BUFF);
  along(p, path, (q, l) => l > 0.45 && stamp(q, `leafy${l.toFixed(2)}${fine}`, l / 2, y1, 0, (r) => {
    const c = new Part();
    if (fine) {
      // the capital alone of a fluted pilaster of Hansen's order
      flute(c, 0, l * 0.9, -3, 0, -0.02, 0.02, 1, TERRA, BUFF, false);
      c.tint.forEach((t, i) => { if (t !== TERRA) return; const v = c.pos.slice(i * 9, i * 9 + 9); r.tri(TERRA, [v[0], v[1], v[2]], [v[3], v[4], v[5]], [v[6], v[7], v[8]], c.light[i]); r.like(c, i); });
      return;
    }
    const k = Math.min(0.62, l * 0.95);
    leafPilaster(c, TERRA, 0, l, -1.6, 0, 0.01, k);
    // only the capital of it
    for (let i = 0; i < c.tint.length; i++) {
      const t = c.pos.slice(i * 9, i * 9 + 9);
      if (Math.max(t[1], t[4], t[7]) < -k + 0.02) continue;
      r.tri(TERRA, [t[0], Math.max(t[1], -k), t[2]], [t[3], Math.max(t[4], -k), t[5]], [t[6], Math.max(t[7], -k), t[8]], c.light[i]);
      r.like(c, i);
    }
  }));
}

/** pale strip with a small terracotta leaf capital, beside the windows of the ground floor */
export function leafPilasterCap(p: Part, x: number, w: number, y0: number, y1: number, d: number): void {
  const c = new Part();
  const k = w * 1.08;
  leafPilaster(c, PALE, x, w, y0, y1, d, k);
  for (let i = 0; i < c.tint.length; i++) if (Math.min(c.pos[i * 9 + 1], c.pos[i * 9 + 4], c.pos[i * 9 + 7]) > y1 - k - 0.02) c.tint[i] = TERRA;
  p.add(c, 0, 0, 0);
}

/** Doric entablature over the ground floor, once round the building on the line of the pilasters' faces */
export function doric(p: Part, path: Path): void {
  const { arch: a, frieze: f, geison: g, ledge: t } = L;
  p.run(path, [[-0.5, a], [-0.03, a], [-0.03, f - 0.08]], PALE, true);
  p.run(path, [[-0.03, f - 0.08], [0.05, f - 0.08], [0.05, f], [-0.04, f]], TERRA, true);
  p.run(path, [[-0.04, f], [-0.04, g], [0.1, g + 0.01], [0.1, g + 0.06]], FRIEZE, true);
  p.run(path, [[0.1, g + 0.06], [0.88, g + 0.1], [0.88, g + 0.05], [0.95, g + 0.05], [0.95, t - 0.14], [1.0, t - 0.12], [1.04, t - 0.02], [1.02, t]], BUFF, true);
  p.run(path, [[1.05, t], [0.7, t + 0.05], [-0.6, t + 0.12]], '#9c9f98', true);
  along(p, [...path, path[0]], (q, l) => {
    if (l < 0.8) return;
    const n = Math.max(1, Math.round(l / 0.87));
    for (let i = 0; i < n; i++) stamp(q, 'triglyph', ((i + 0.5) * l) / n, f, -0.04, (r) => {
      const h = g - f;
      for (const x of [-0.135, 0, 0.135]) {
        r.quad(TERRA, [x - 0.035, 0, 0.1], [x + 0.035, 0, 0.1], [x + 0.035, h - 0.08, 0.1], [x - 0.035, h - 0.08, 0.1]);
        r.quad(TERRA, [x + 0.035, 0, 0.1], [x + 0.067, 0, 0.05], [x + 0.067, h - 0.08, 0.05], [x + 0.035, h - 0.08, 0.1], 0.88);
        r.quad(TERRA, [x - 0.067, 0, 0.05], [x - 0.035, 0, 0.1], [x - 0.035, h - 0.08, 0.1], [x - 0.067, h - 0.08, 0.05], 0.88);
      }
      for (const s of [-1, 1]) r.on(s > 0 ? [0.202, 0.05] : [-0.202, 0], s > 0 ? [0.202, 0] : [-0.202, 0.05], (e, w) => e.flat(TERRA, 0, w, 0, h - 0.08, 0));
      r.box(TERRA, -0.215, 0.215, h - 0.08, h, 0, 0.13);
      // drops under the band
      r.box(TERRA, -0.205, 0.205, -0.135, -0.08, -0.02, 0.08);
      r.detail(0.05, () => { for (let k = 0; k < 6; k++) r.quad(TERRA, [(k - 2.5) * 0.07 - 0.024, -0.18, 0.06], [(k - 2.5) * 0.07 + 0.024, -0.18, 0.06], [(k - 2.5) * 0.07 + 0.018, -0.13, 0.05], [(k - 2.5) * 0.07 - 0.018, -0.13, 0.05]); });
    });
    // flat blocks under the ledge, one over each triglyph and one between
    for (let i = 0; i < n * 2; i++) q.box(BUFF, ((i + 0.5) * l) / n / 2 - 0.16, ((i + 0.5) * l) / n / 2 + 0.16, g + 0.02, g + 0.12, 0.2, 0.86);
  });
}

/** great cornice with terracotta teeth and scroll brackets; levels are the beam's foot, plain frieze, teeth, gutter and top */
export function cornice(p: Part, path: Path, v: { beam: number; plain: number; dent: number; corona: number; top: number }, out: number, closed = true, step = 0.62): void {
  const { beam: a, plain: f, dent: d, corona: c, top: t } = v;
  const h = f - a;
  p.run(path, [[-0.5, a], [-0.02, a], [-0.02, a + h * 0.26], [0.02, a + h * 0.28], [0.02, a + h * 0.58], [0.06, a + h * 0.6], [0.06, a + h * 0.8], [0.14, f - 0.03], [0.14, f], [-0.02, f + 0.02], [-0.02, d - 0.06], [0.06, d], [0.06, d + 0.18], [0.2, d + 0.2], [0.2, c], [out - 0.12, c + 0.01], [out - 0.12, c + 0.2], [out - 0.08, c + 0.22], [out - 0.05, c + 0.28], [out, t - 0.03], [out, t]], BUFF, closed);
  along(p, closed ? [...path, path[0]] : path, (q, l) => {
    if (l < 0.5) return;
    const n = Math.max(1, Math.round(l / 0.2));
    q.detail(0.1, () => {
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * l) / n;
        const [x0, x1, z] = [x - 0.06, x + 0.06, 0.17];
        q.quad(TERRA, [x0, d + 0.01, z], [x1, d + 0.01, z], [x1, d + 0.17, z], [x0, d + 0.17, z]);
        q.quad(TERRA, [x1, d + 0.01, z], [x1, d + 0.01, 0.06], [x1, d + 0.17, 0.06], [x1, d + 0.17, z], 0.88);
        q.quad(TERRA, [x0, d + 0.01, 0.06], [x0, d + 0.01, z], [x0, d + 0.17, z], [x0, d + 0.17, 0.06], 0.88);
      }
    });
    const k = Math.max(1, Math.round((l + out) / step));
    for (let i = 0; i < k; i++) stamp(q, `bracket${out}`, -out / 2 + ((i + 0.5) * (l + out)) / k, d + 0.21, 0.2, (r) => {
      const w = c - d - 0.21;
      const e = out - 0.4;
      const o: Pt2[] = [[0, 0.02], [e * 0.5, 0.04], [e * 0.62, w * 0.3], [e, w * 0.42], [e, w - 0.05]];
      r.curve(() => { for (let j = 0; j < 4; j++) r.quad(TERRA, [-0.1, o[j][1], o[j][0]], [0.1, o[j][1], o[j][0]], [0.1, o[j + 1][1], o[j + 1][0]], [-0.1, o[j + 1][1], o[j + 1][0]], 0.8 + j * 0.07); });
      for (const x of [-0.1, 0.1]) for (let j = 1; j < 4; j++) {
        const [a, b, c]: V3[] = [[x, w - 0.05, 0], [x, o[j][1], o[j][0]], [x, o[j + 1][1], o[j + 1][0]]];
        if (x > 0) r.tri(TERRA, a, b, c, 0.92); else r.tri(TERRA, a, c, b, 0.92);
      }
      r.box(TERRA, -0.14, 0.14, w - 0.05, w, e - 0.03, e + 0.05);
      r.detail(0.1, () => boss(r, TERRA, 0, w * 0.62, e, 0.07, 0.07, 0.05, 5));
    });
  });
}

/** parapet over the wings: pedestals at `posts`, terracotta balusters between them */
export function parapet(p: Part, l: number, posts: number[], first = 0.75, last = 0.75): void {
  const { top: a, rail: t } = L;
  const z = -0.35;
  p.box(BUFF, 0, l, a, a + 0.5, z - 0.24, z + 0.24, true);
  p.box(BUFF, 0, l, t - 0.3, t - 0.06, z - 0.18, z + 0.18, true);
  p.box(BUFF, 0, l, t - 0.09, t, z - 0.25, z + 0.25, true);
  const list: Pt2[] = [[0, first], ...posts.map((x): Pt2 => [x - 0.38, x + 0.38]), [l - last, l]];
  list.forEach(([x0, x1], i) => {
    if (x1 - x0 > 0.05) {
      p.box(BUFF, x0, x1, a + 0.4, t - 0.05, z - 0.27, z + 0.27, true);
      p.box(BUFF, x0 - 0.05, x1 + 0.05, t - 0.16, t + 0.05, z - 0.34, z + 0.34, true);
    }
    const next = list[i + 1];
    if (!next) return;
    const [u, v] = [x1, next[0]];
    // half posts beside each pedestal
    for (const [e, f] of [[u, u + 0.2], [v - 0.2, v]]) p.box(BUFF, e, f, a + 0.5, t - 0.3, z - 0.13, z + 0.13, true);
    const n = Math.max(2, Math.round((v - u - 0.4) / 0.27));
    for (let k = 0; k < n; k++) stamp(p, 'baluster', u + 0.2 + ((k + 0.5) * (v - u - 0.4)) / n, a + 0.5, z, (q) => belly(q, TERRA, t - a - 0.8, 0.12));
  });
}
/** double-bellied baluster */
export function belly(q: Part, m: Mat, h: number, r: number): void {
  const half = (o: Part): void => o.detail(0.16, () => turned(o, m, [[r * 0.8, 0], [r, h * 0.17], [r * 0.46, h * 0.42], [r * 0.6, h * 0.5]], 0, 0, 3, Math.PI * 1.1));
  half(q);
  const up = new Part();
  half(up);
  // the upper half is the lower one upside down
  for (let i = 0; i < up.pos.length; i += 9) {
    const t = up.pos.slice(i, i + 9);
    q.tri(m, [t[0], h - t[1], t[2]], [t[6], h - t[7], t[8]], [t[3], h - t[4], t[5]], up.light[i / 9]);
    q.like(up, i / 9);
  }
  q.detail(0.16, () => q.quad(m, [r * 0.7, 0, 0], [-r * 0.7, 0, 0], [-r * 0.7, h, 0], [r * 0.7, h, 0], 0.8));
}

/** frame with ears at its four corners */
export function eared(p: Part, m: Mat, o: Win, z: number, w = 0.24, d = 0.08, steps = 2): void {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  const e = 0.12;
  const k = Math.min(0.34, (o.hi - o.lo) * 0.28);
  for (const [i, f] of steps > 1 ? [[0, 0.6], [1, 1]] : [[1, 1]]) {
    const [q, u, v] = [w * f, i ? e : e * 0.8, d * (i ? 0.55 : 1)];
    // slabs over, under and beside the opening
    p.box(m, l - q - u, r + q + u, o.hi, o.hi + q, z, z + v);
    p.box(m, l - q - u, r + q + u, o.lo - q, o.lo, z, z + v);
    for (const [a, b, g] of [[l - q, l, l - q - u], [r, r + q, r + q + u]]) {
      p.box(m, a, b, o.lo, o.hi, z, z + v);
      const [g0, g1] = [Math.min(a, b, g), Math.max(a, b, g)];
      if (k > q) for (const [y0, y1] of [[o.lo, o.lo - q + k], [o.hi + q - k, o.hi]]) p.box(m, g0, g1, y0, y1, z, z + v);
    }
  }
}

/** low gable over a window, its underside at y: teeth under the slab, sheet on top */
export function gable(p: Part, x: number, hw: number, y: number, z: number, m: Mat = BUFF, out = 0.4, rise = 0.46): void {
  p.run([[x - hw + 0.16, z], [x + hw - 0.16, z]], [[0, y], [0.1, y + 0.02], [0.1, y + 0.1], [out - 0.08, y + 0.13], [out - 0.08, y + 0.22], [out, y + 0.24], [out, y + 0.27], [0, y + 0.27]], m);
  for (const s of [-1, 1]) p.box(m, s > 0 ? x + hw - 0.16 : x - hw, s > 0 ? x + hw : x - hw + 0.16, y + 0.13, y + 0.27, z, z + out);
  p.detail(0.06, () => {
    const n = Math.round((2 * hw - 0.4) / 0.12);
    for (let i = 0; i < n; i++) {
      const [a, b] = [x - hw + 0.2 + i * 0.12, x - hw + 0.265 + i * 0.12];
      p.quad(m, [a, y + 0.03, z + 0.17], [b, y + 0.03, z + 0.17], [b, y + 0.12, z + 0.17], [a, y + 0.12, z + 0.17]);
      p.quad(m, [a, y + 0.03, z + 0.08], [b, y + 0.03, z + 0.08], [b, y + 0.03, z + 0.17], [a, y + 0.03, z + 0.17], 0.7);
    }
  });
  p.prism(m, [[x - hw + 0.1, y + 0.27], [x + hw - 0.1, y + 0.27], [x, y + rise + 0.18]], z, z + 0.12);
  for (const s of [-1, 1]) {
    const o: Pt2[] = [[x + s * (hw + 0.04), y + 0.25], [x + s * (hw + 0.06), y + 0.35], [x, y + rise + 0.35], [x, y + rise + 0.2]];
    p.prism(m, s > 0 ? o : o.reverse(), z, z + out + 0.03);
    const c: Pt2[] = [[x + s * (hw + 0.07), y + 0.35], [x + s * (hw + 0.07), y + 0.37], [x, y + rise + 0.375], [x, y + rise + 0.35]];
    p.prism('#8c918d', s > 0 ? c : c.reverse(), z - 0.02, z + out + 0.06);
  }
}

/** string of fruit and ribbons from a rosette, beside the small windows */
export function drop(p: Part, x: number, y: number, z: number, h: number): void {
  stamp(p, `drop${h}`, x, y, z, (q) => {
    const m = BUFF;
    q.detail(0.1, () => {
      eye(q, BUFF, 0, -0.07, 0, 0.09, 0.05, 9);
      q.box(BUFF, -0.018, 0.018, -h, -0.1, 0, 0.035);
      for (const [y0, r, l] of [[0.22, 0.15, 0.33], [0.65, 0.17, 0.35]]) {
        // bow: a loop to either side, its end hanging in waves
        const v = -(y0 - 0.055) * h;
        const path = [[0.01, 0], [0.075, 0.055], [0.145, 0.055], [0.17, 0], [0.135, -0.05], [0.17, -0.1], [0.21, -0.13], [0.2, -0.18]];
        for (const s of [-1, 1]) {
          // both edges of the band, waving to and fro
          const g = (k: number, w: number): V3 => {
            const [i, j] = [path[Math.max(0, k - 1)], path[Math.min(path.length - 1, k + 1)]];
            const a = Math.atan2(j[1] - i[1], j[0] - i[0]);
            return [s * (path[k][0] - Math.sin(a) * w), v + path[k][1] + Math.cos(a) * w, 0.04 + 0.02 * Math.sin(k * 1.8 + w * 20)];
          };
          for (let i = 0; i + 1 < path.length; i++) {
            const c: V3[] = [g(i, -0.024), g(i + 1, -0.024), g(i + 1, 0.024), g(i, 0.024)];
            const turn = (c[1][0] - c[0][0]) * (c[2][1] - c[0][1]) - (c[1][1] - c[0][1]) * (c[2][0] - c[0][0]);
            const [j, k, l, n] = turn > 0 ? c : [...c].reverse();
            q.quad(m, j, k, l, n, 0.92 + 0.1 * (i % 2));
          }
        }
        // heap of fruit, thick in the middle
        for (const [i, [u, w, t]] of [[0, 0, 0.4], [-0.5, 0.21, 0.6], [0.5, 0.2, 0.6], [0, 0.32, 1], [-0.95, 0.43, 0.5], [0.95, 0.42, 0.5], [-0.38, 0.58, 0.9], [0.45, 0.6, 0.9], [0, 0.8, 0.7], [0.05, 1, 0.3]].entries()) dome(q, m, u * r, -(y0 + l * (0.1 + 0.85 * w)) * h, 0.015 + t * 0.035, r * (0.46 - 0.05 * (i % 3)), 0.065);
      }
    });
  });
}

/** round fruit seen from the front */
function dome(p: Part, m: string, x: number, y: number, z: number, r: number, d: number): void {
  const at = (k: number, f: number, h: number): V3 => [x + Math.cos((k + f) * 1.0472) * r * f, y + Math.sin((k + f) * 1.0472) * r * f, z + h];
  p.curve(() => { for (let k = 0; k < 6; k++) {
    p.quad(m, at(k, 1, -0.03), at(k + 1, 1, -0.03), at(k + 1, 0.7, d * 0.7), at(k, 0.7, d * 0.7));
    p.tri(m, at(k, 0.7, d * 0.7), at(k + 1, 0.7, d * 0.7), [x, y, z + d]);
  } });
}

/** frieze panel between two capitals: a garland on ribbons with a mask and flowers above */
export function swagPanel(p: Part, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const w = x1 - x0;
  p.flat(DARK_TERRA, x0, x1, y0, y1, z + 0.004, 1.04);
  p.box(TERRA, x0, x1, y0, y0 + 0.04, z, z + 0.03);
  p.detail(0.12, () => {
    garland(p, TERRA, x0 + w * 0.17, x1 - w * 0.17, y1 - 0.2, z + 0.02, 0.36, 0.1, 7);
    boss(p, TERRA, (x0 + x1) / 2, y1 - 0.24, z, 0.085, 0.11, 0.09, 7);
    for (const s of [-1, 1] as const) {
      curl(p, TERRA, (x0 + x1) / 2 + s * w * 0.41, y0 + 0.3, z, 0.14, s, 0.04, 1.3, 8);
      leaf(p, TERRA, (x0 + x1) / 2 + s * w * 0.2, y0 + 0.08, z, 0.16, 0.2, 0.05);
    }
  });
}

// ---------------------------------------------------------------- figures in relief

/** thick stroke: from, to, radii and how deeply it is folded (0 skin, 1 cloth, 2 feathers) */
export type Limb = [number, number, number, number, number, number, number?];
export function height(limbs: Limb[], deep: number): (x: number, y: number) => number {
  return (x, y) => {
    let h = 0;
    for (const [a, b, c, d, r, q, f = 0] of limbs) {
      const [dx, dy] = [c - a, d - b];
      const l = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / l));
      const k = r + (q - r) * t;
      const [u, v] = [x - a - dx * t, y - b - dy * t];
      const e = 1 - (u * u + v * v) / (k * k);
      if (e <= 0) continue;
      const side = ((x - a) * dy - (y - b) * dx) / Math.sqrt(l) / k;
      const fold = f === 1 ? 0.8 + 0.2 * Math.sin(side * 7.5 + t * 5) : f === 2 ? 0.62 + 0.16 * Math.sin(t * Math.sqrt(l) * 34 + side * 3) : 1;
      h = Math.max(h, Math.sqrt(e) * Math.min(k * 1.15, deep) * fold);
    }
    return h;
  };
}
/** winged woman on the haunch of an arch, to the right of its middle; r is the arch's outer radius, (0, 0) its middle, t what she holds */
export function victory(t: 0 | 1): Limb[] {
  return [
    [0.52, 2.13, 1.3, 1.98, 0.05, 0.17, 2], [0.7, 2.05, 1.3, 1.9, 0.05, 0.13, 2],
    [1.55, 1.98, 1.84, 2.26, 0.13, 0.12, 2], [1.84, 2.26, 1.98, 1.35, 0.11, 0.05, 2],
    [1.36, 2.12, 1.38, 2.1, 0.125, 0.115], [1.41, 2.25, 1.42, 2.24, 0.075, 0.07], [1.4, 1.98, 1.42, 1.9, 0.055, 0.06],
    [1.38, 1.8, 1.5, 1.72, 0.12, 0.13], [1.44, 1.74, 1.56, 1.42, 0.16, 0.13],
    [1.55, 1.38, 1.84, 1.2, 0.16, 0.13, 1], [1.84, 1.2, 1.9, 0.62, 0.12, 0.075, 1], [1.54, 1.32, 1.74, 0.98, 0.15, 0.12, 1], [1.72, 1.0, 1.9, 0.45, 0.13, 0.07, 1], [1.9, 0.62, 1.94, 0.3, 0.05, 0.035],
    ...(t ? [[1.3, 1.85, 1.08, 1.9, 0.062, 0.05], [1.08, 1.9, 1.22, 2.14, 0.05, 0.04], [1.6, 1.85, 1.86, 1.98, 0.06, 0.045], [1.93, 2.0, 1.76, 1.38, 0.045, 0.06]] : [[1.3, 1.85, 1.1, 1.78, 0.062, 0.05], [1.1, 1.78, 0.98, 2.02, 0.05, 0.04], [1.6, 1.82, 1.78, 1.6, 0.06, 0.05], [1.74, 1.62, 1.72, 2.02, 0.05, 0.05], [1.92, 1.62, 1.94, 2.02, 0.05, 0.05], [1.7, 1.6, 1.96, 1.6, 0.06, 0.06]]) as Limb[],
  ];
}
/** surface over everything where f > 0, cut along its outline rather than along the grid */
export function raised(p: Part, m: Mat, [x0, y0, x1, y1]: [number, number, number, number], f: (x: number, y: number) => number, cell: number): void {
  const [nx, ny] = [Math.round((x1 - x0) / cell), Math.round((y1 - y0) / cell)];
  const at = (i: number, j: number): V3 => { const [x, y] = [x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny]; return [x, y, f(x, y)]; };
  const grid = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => at(i, j)));
  const edge = (a: V3, b: V3): V3 => {
    let [u, v] = a[2] > 0 ? [a, b] : [b, a];
    for (let k = 0; k < 5; k++) { const c: V3 = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0]; if (f(c[0], c[1]) > 0) u = c; else v = c; }
    return [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0];
  };
  p.curve(() => {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
      const n = q.filter((v) => v[2] > 0).length;
      if (!n) continue;
      if (n === 4) { p.quad(m, q[0], q[1], q[2], q[3]); continue; }
      const o: V3[] = [];
      for (let k = 0; k < 4; k++) {
        const [a, b] = [q[k], q[(k + 1) % 4]];
        if (a[2] > 0) o.push(a);
        if (a[2] > 0 !== b[2] > 0) o.push(edge(a, b));
      }
      for (let k = 1; k + 1 < o.length; k++) p.tri(m, o[0], o[k], o[k + 1]);
    }
  });
}
/** relief of limbs inside the box, drawn once for each key and set down at (x, y, z) */
export function carve(p: Part, key: string, x: number, y: number, z: number, box: [number, number, number, number], limbs: () => Limb[], deep: number, cell: number, m: Mat = TERRA, flip = false): void {
  stamp(p, `${key}${flip}`, x, y, z, (q) => {
    const f = height(limbs(), deep);
    raised(q, m, flip ? [-box[2], box[1], -box[0], box[3]] : box, flip ? (u, v) => f(-u, v) : f, cell);
  });
}

/** arch in front of a deep opening: archivolt, imposts and scroll keystone with a mask. o.hi is the crown */
export function archivolt(p: Part, o: Win, z: number, w: number, m: Mat, key = 0.42): void {
  const c = o.hi - o.w / 2;
  const r = o.w / 2;
  const line: Pt2[] = [[r, 0], [r, 0.12], [r + w * 0.42, 0.13], [r + w * 0.46, 0.17], [r + w * 0.76, 0.17], [r + w * 0.84, 0.23], [r + w, 0.23], [r + w, 0]];
  if (r < 1) line.splice(1, 6, [r, 0.13], [r + w * 0.6, 0.15], [r + w * 0.66, 0.2], [r + w, 0.2]);
  const seg = r > 1 ? 26 : 10;
  for (let i = 0; i + 1 < line.length; i++) p.curve(() => {
    for (let k = 0; k < seg; k++) {
      const at = (e: number, a: number): V3 => [o.x + Math.cos((a / seg) * Math.PI) * line[e][0], c + Math.sin((a / seg) * Math.PI) * line[e][0], z + line[e][1]];
      p.quad(m, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1));
    }
  });
  if (!key) return;
  const [y0, y1] = [o.hi - 0.06, o.hi + w + 0.12];
  console_(p, TERRA, o.x, y0, y1, z + 0.1, key * 0.75, key);
  p.box(TERRA, o.x - key * 0.62, o.x + key * 0.62, y1, y1 + key * 0.22, z, z + 0.1 + key * 0.82);
  p.detail(0.14, () => {
    const [y, q] = [(y0 + y1) / 2 + 0.05, z + 0.1 + key * 0.6];
    boss(p, TERRA, o.x, y, q, key * 0.36, key * 0.46, key * 0.38, 9);
    boss(p, DARK_TERRA, o.x, y - key * 0.12, q + key * 0.2, key * 0.13, key * 0.1, key * 0.26, 6);
  });
}
