import { lapis } from './lapidary';
import { type Opening, outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { letters } from '../dom/insideKit';
import { festoon, leaf } from '../dom/ornament';
import { BROWN, DEEP, FLOOR, type HallKit, WALNUT, WALNUT_DARK } from './kit';
import { acanthus, frame, garland, rosette, shell, spiral, swing, turned } from './pieces';
import { panes } from './wing';

/**
 * The way up to the State Hall: portal in the left wing of the front, a vaulted passage, the state staircase in the Augustinertrakt behind
 * the end wall of the hall. The upper landing with its door follows a photograph of 2016 (Austrian National Library, "Barocke Prunkstiege und
 * Eingang zum Prunksaal"), the room as a whole the library's drawing of about 1737; both were only looked at. Where exactly walls and flights
 * stand is not published and was fitted to the outlines of the houses in the city's map. Same axes as the hall, y = 0 on its floor.
 */

export const GROUND = 0.24 - FLOOR;
/** the passage behind the portal, the way through under the end of the hall, the staircase; x0, x1, z0, z1 */
export const PORCH = { x0: -33.0, x1: -26.2, z0: -9.4, z1: 9.35 }, LINK = { x0: -40.6, x1: -33.0, z0: -8.4, z1: -3.6 };
export const WELL = { x0: -56.2, x1: -40.6, z0: -10.6, z1: 3.3 };
/** portal: middle, half width, height to the crown and to the springing of its arch */
export const PORTAL = { x: -29.6, half: 1.7, top: 6.6, spring: 5.0 };
/** flights: the lower one toward -x along the windows, the upper one back toward the door; `rows` risers each */
export const RISE = { x0: -52.34, x1: -43.4, rows: 27, low: { z0: -10.6, z1: -6.2 }, high: { z0: -2.5, z1: 3.3 } };
export const HALF = GROUND / 2;
/** height of the way on a flight, 0 at its foot .. 1 */
const TREAD = (RISE.x1 - RISE.x0) / (RISE.rows - 1);

const CHALK: Tint = 'plaster:#d8d3c8', STUCCO: Tint = 'plaster:#e2ddd2', OCHRE: Tint = 'marble:#a88f66', STEP: Tint = 'marble:#8f8a7f', FOOT: Tint = 'marble:#9a978a', SLABS: Tint = 'slab:#8f887c';

/** a wall seen from the room: `f` way it faces, 0 = +z, 1 = +x, 2 = -z, 3 = -x; u runs to the right */
const facing = (k: HallKit, x: number, z: number, f: number, draw: () => void) => k.at(x, 0, z, (f * Math.PI) / 2, draw);

/** square baluster under a broad rail, `l` long, rising by `up` over its length; ends in posts where asked */
function balustrade(k: HallKit, l: number, up: number, posts: [boolean, boolean] = [true, true]) {
  const s = up / l, y = (x: number) => (x + l / 2) * s;
  const run = (o: V2[]) => {
    // sheared, not turned: ends stay upright
    for (let i = 0; i + 1 < o.length; i++) for (const e of [-1, 1]) {
      const p = o[i], q = o[i + 1], P = (x: number, v: V2): V3 => [x, y(x) + v[1], e * v[0]];
      if (e > 0) k.quad(OCHRE, P(-l / 2, p), P(l / 2, p), P(l / 2, q), P(-l / 2, q)); else k.quad(OCHRE, P(l / 2, p), P(-l / 2, p), P(-l / 2, q), P(l / 2, q));
    }
  };
  k.smooth(() => {
    run([[0.0, -0.32], [0.17, -0.32], [0.17, 0.06], [0.155, 0.09], [0.14, 0.13], [0, 0.13]]);
    run([[0, 0.8], [0.13, 0.8], [0.14, 0.83], [0.17, 0.85], [0.185, 0.89], [0.19, 0.93], [0.175, 0.96], [0.14, 0.985], [0.08, 1.0], [0, 1.004]]);
  }, 40);
  const n = Math.max(1, Math.round((l - 0.3) / 0.36));
  for (let i = 0; i < n; i++) {
    const x = -l / 2 + ((i + 0.5) * l) / n, y0 = y(x);
    k.at(x, y0, 0, Math.PI / 4, () => k.one('baluster', () => k.lathe(OCHRE, [[0.125, 0.06], [0.125, 0.2], [0.1, 0.225], [0.085, 0.25], [0.105, 0.3], [0.128, 0.46], [0.138, 0.6], [0.12, 0.635], [0.095, 0.655], [0.095, 0.675], [0.13, 0.7], [0.13, 0.86]], 0, 0, 4, [1, 1])));
  }
  posts.forEach((p, i) => { if (!p) return; const x = i ? l / 2 + 0.2 : -l / 2 - 0.2, h = y(i ? l / 2 : -l / 2); k.at(x, h, 0, 0, () => { k.box(OCHRE, -0.2, 0.2, -0.45, 0.14, -0.21, 0.21); k.box(OCHRE, -0.17, 0.17, 0.12, 0.88, -0.18, 0.18); for (const e of [0, Math.PI]) k.at(0, 0, 0, e, () => k.at(0, 0, 0.18, 0, () => frame(k, 0.24, 0.2, 0.8, OCHRE, 0.018))); k.mould(OCHRE, [[-0.17, 0.18], [0.17, 0.18], [0.17, -0.18], [-0.17, -0.18]], [[0, 0.84], [0.03, 0.87], [0.05, 0.92], [0.05, 0.97], [0.02, 1.01], [-0.02, 1.015]], true); k.box(OCHRE, -0.17, 0.17, 0.86, 1.014, -0.18, 0.18); }); });
}

/** vase of ochre marble with rams' garlands and a bunch of stone flowers on a scrolled foot */
function vase(k: HallKit) {
  k.again('prunk:vase', () => {
    k.box(OCHRE, -0.33, 0.33, 0, 0.09, -0.2, 0.2);
    k.lathe(OCHRE, [[0.4, 0.09], [0.38, 0.14], [0.27, 0.22], [0.24, 0.34], [0.29, 0.38], [0.29, 0.43], [0.21, 0.45], [0.2, 0.47]], 0, 0, 4, [1, 0.62], Math.PI / 4);
    for (const s of [-1, 1]) k.tube(OCHRE, spiral(s * 0.33, 0.13, 0.07, 1.3, s > 0 ? Math.PI : 0, s, 22, 0.13), 0.025, 8);
    k.lathe(OCHRE, [[0.1, 0.46], [0.11, 0.49], [0.06, 0.54], [0.07, 0.57], [0.13, 0.61], [0.24, 0.68], [0.31, 0.77], [0.33, 0.86], [0.29, 0.95], [0.2, 1.05], [0.15, 1.17], [0.135, 1.3], [0.15, 1.4], [0.19, 1.45], [0.195, 1.48], [0.13, 1.5]], 0, 0, 40, [1, 0.8]);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; k.tube(OCHRE, [[Math.sin(a) * 0.1, 0.6, Math.cos(a) * 0.08], [Math.sin(a) * 0.22, 0.665, Math.cos(a) * 0.178], [Math.sin(a) * 0.3, 0.755, Math.cos(a) * 0.24]], 0.014, 6); }
    for (const s of [-1, 1]) {
      k.tube(OCHRE, swing([[s * 0.14, 1.36, 0], [s * 0.24, 1.46, 0], [s * 0.3, 1.34, 0], [s * 0.26, 1.18, 0], [s * 0.17, 1.12, 0]], 8), 0.026, 9);
      garland(k, swing([[s * 0.33, 0.9, 0.04], [s * 0.26, 0.76, 0.2], [s * 0.1, 0.72, 0.28], [0, 0.78, 0.29]], 8), 0.035, OCHRE);
      for (let i = 0; i < 4; i++) turned(k, s * 0.34, 0.86 - i * 0.055, 0.05, Math.PI + s * 0.12, () => acanthus(k, OCHRE, 0.07, 0.1, 0.03, 0.5));
    }
    k.at(0, 0.88, 0.265, 0, () => rosette(k, OCHRE, 0.05, 8));
    let q = 7; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (let i = 0; i < 15; i++) { const a = r() * 6.28, d = 0.17 * Math.sqrt(r()), y = 1.52 + 0.17 * (1 - d / 0.17) + 0.04 * r(); k.at(Math.cos(a) * d, y, Math.sin(a) * d * 0.8, 0, () => k.at(0, 0, 0, a, () => rosette(k, OCHRE, 0.045 + 0.02 * r(), 6, 0.04))); }
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.28; k.at(Math.cos(a) * 0.13, 1.48, Math.sin(a) * 0.1, Math.PI / 2 - a, () => acanthus(k, OCHRE, 0.08, 0.17, 0.05, 0.5)); }
  });
}
/** round-headed niche with its shell and vase; in a wall, middle at u */
const NICHE: Opening = { x: 0, y: 1.32, w: 1.0, h: 2.15, top: 'round' };
function niche(k: HallKit, u: number) {
  k.at(u, 0, 0, 0, () => k.again('prunk:stairs-niche', () => {
    const { w, y, h } = NICHE, r = w / 2, top = y + h - r;
    k.smooth(() => {
      k.net(STUCCO, 24, 6, (i, j) => { const a = Math.PI - (i / 24) * Math.PI; return [Math.cos(a) * r, y + ((top - y) * j) / 6, -Math.sin(a) * r * 0.9]; });
      k.net(STUCCO, 24, 10, (i, j) => { const a = Math.PI - (i / 24) * Math.PI, e = (j / 10) * Math.PI / 2; return [Math.cos(a) * r * Math.cos(e), top + Math.sin(e) * r, -Math.sin(a) * r * 0.9 * Math.cos(e)]; });
    }, 60);
    k.deck(STUCCO, Array.from({ length: 25 }, (_, i): V2 => { const a = Math.PI + (i / 24) * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r * 0.9]; }), y + 0.001);
    // a net of stucco threads with small stars in the head, held by a shell
    for (let m = 1; m < 8; m++) k.tube(STUCCO, Array.from({ length: 12 }, (_, i): V3 => { const e = (i / 11) * 1.4, a = Math.PI - (m / 8) * Math.PI; return [Math.cos(a) * r * Math.cos(e) * 0.985, top + Math.sin(e) * r * 0.985, -Math.sin(a) * r * 0.9 * Math.cos(e) * 0.985]; }), 0.006, 5);
    for (const e of [0.05, 0.4, 0.75, 1.1]) k.tube(STUCCO, Array.from({ length: 25 }, (_, i): V3 => { const a = Math.PI - (i / 24) * Math.PI; return [Math.cos(a) * r * Math.cos(e) * 0.985, top + Math.sin(e) * r * 0.985, -Math.sin(a) * r * 0.9 * Math.cos(e) * 0.985]; }), 0.006, 5);
    k.surround(STUCCO, NICHE, 0.05, -0.02, 0.03, true);
    k.surround(STUCCO, { ...NICHE, w: w + 0.1, h: h + 0.05 }, 0.09, -0.02, 0.045, true);
    k.surround(STUCCO, { ...NICHE, w: w + 0.28, h: h + 0.14 }, 0.03, -0.02, 0.06, true);
    // egg and leaf along the frame
    const p = outline({ ...NICHE, w: w + 0.19, h: h + 0.095 }), line = p.slice(1).concat([p[0]]);
    let run = 0; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; run < l; run += 0.075) { const f = run / l; turned(k, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0.045, Math.atan2(b[1] - a[1], b[0] - a[0]), () => leaf(k, STUCCO, 0, -0.03, 0, 0.055, 0.06, 0.012)); } run -= l; }
    k.at(0, top + r + 0.05, 0.05, 0, () => { shell(k, STUCCO, 0.17, 0.06, 7); for (const s of [-1, 1]) k.tube(STUCCO, spiral(s * 0.22, -0.03, 0.07, 1.4, s > 0 ? Math.PI : 0, s, 20, 0.0), 0.016, 6); });
    k.at(0, y, -0.24, 0, () => k.one('vase', () => vase(k)));
  }));
}
/** cloth hung in folds from two knots, its ends falling */
function drapery(k: HallKit, x0: number, x1: number, y: number) {
  const m = (x0 + x1) / 2, w = x1 - x0;
  k.at(m, y, 0, 0, () => k.again(`prunk:stairs-drapery:${w.toFixed(4)}`, () => {
    for (let i = 0; i < 5; i++) k.tube(STUCCO, Array.from({ length: 15 }, (_, j): V3 => { const u = j / 14, s = 0.1 * w + i * 0.045; return [-w / 2 + w * u, -4 * s * u * (1 - u) - i * 0.012, 0.012 + 0.025 * Math.sin(Math.PI * u)]; }), 0.026 - i * 0.002, 7);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.tube(STUCCO, swing([[(s * w) / 2 + (i - 1.5) * 0.022, 0.02, 0.02], [(s * w) / 2 + (i - 1.5) * 0.045, -0.25, 0.03], [(s * w) / 2 + (i - 1.5) * 0.06, -0.48 - 0.05 * (i % 2), 0.015]], 5), 0.018, 6);
    for (const s of [-1, 1]) k.at((s * w) / 2, 0.02, 0.02, 0, () => rosette(k, STUCCO, 0.045, 6));
  }));
}
/** a stucco panel with instruments and quivers bound to a ribbon */
function trophy(k: HallKit, u: number, y0: number, y1: number, w: number) {
  const h = y1 - y0;
  k.at(u, y0, 0, 0, () => k.again(`prunk:stairs-trophy:${h.toFixed(4)}:${w.toFixed(4)}`, () => {
    frame(k, w, 0, h, STUCCO, 0.025);
    const at = (y: number) => y * h;
    for (const s of [-1, 1]) { k.tube(STUCCO, swing([[0, at(0.93), 0.03], [s * w * 0.3, at(0.95), 0.03], [s * w * 0.32, at(0.84), 0.02], [s * w * 0.12, at(0.8), 0.03]], 8), 0.016, 6); k.tube(STUCCO, swing([[s * 0.02, at(0.88), 0.02], [s * 0.04, at(0.5), 0.03], [s * w * 0.2, at(0.18), 0.02], [s * w * 0.12, at(0.06), 0.02]], 8), 0.012, 6); }
    k.at(0, at(0.74), 0.02, 0, () => { for (let i = 0; i < 14; i++) turned(k, Math.cos((i / 14) * 6.28) * w * 0.17, Math.sin((i / 14) * 6.28) * w * 0.17, 0, (i / 14) * 6.28, () => acanthus(k, STUCCO, 0.06, 0.13, 0.03, 0.5)); });
    k.limb(STUCCO, [-w * 0.24, at(0.34), 0.03], [w * 0.2, at(0.66), 0.05], 0.045, 0.075, 14);
    for (let i = 0; i < 5; i++) k.limb(STUCCO, [w * (0.17 + i * 0.016), at(0.64), 0.05], [w * (0.24 + i * 0.03), at(0.74 - i * 0.01), 0.05], 0.007, 0.007, 5);
    k.limb(STUCCO, [w * 0.25, at(0.3), 0.03], [-w * 0.18, at(0.62), 0.04], 0.018, 0.018, 9);
    k.limb(STUCCO, [w * 0.25, at(0.3), 0.03], [w * 0.33, at(0.24), 0.03], 0.02, 0.06, 12);
    k.ball(STUCCO, [-w * 0.05, at(0.42), 0.02], [w * 0.13, h * 0.09, 0.045], 12);
    for (let i = 0; i < 9; i++) turned(k, (i % 2 ? 1 : -1) * w * (0.1 + 0.02 * i), at(0.1 + 0.035 * i), 0.015, (i % 2 ? -1 : 1) * (0.7 + 0.1 * i), () => acanthus(k, STUCCO, 0.07, 0.14, 0.03, 0.5));
  }));
}

/** the dark red door of the hall on this side: plain jambs, a segment-headed top with the inscription of 1726 */
function gate(k: HallKit) {
  const w = 2.7, h = 4.72, o: Opening = { x: 0, y: 0, w, h, fill: null };
  for (const [b, d] of [[0.4, 0.1], [0.34, 0.15], [0.17, 0.12], [0.07, 0.16]]) k.surround(DEEP, o, b, -0.05, d);
  for (const s of [-1, 1]) { k.box(DEEP, s * (w / 2 - 0.0), s * (w / 2 + 0.44), 0, 0.42, -0.05, 0.19); k.box(DEEP, s * (w / 2 + 0.38), s * (w / 2 + 0.5), 3.95, 4.9, -0.05, 0.1); }
  const R = (x: number, a: number) => a - 0.34 * (x / 1.9) ** 2, n = 24, row = (y: (x: number) => number, half: number): V2[] => Array.from({ length: n + 1 }, (_, i): V2 => { const x = half - (2 * half * i) / n; return [x, y(x)]; });
  k.slab(DEEP, [[-1.78, h + 0.3], [1.78, h + 0.3], ...row((x) => R(x, h + 1.0), 1.78)], -0.05, 0.12);
  for (const [a, b, d, half] of [[0.98, 1.04, 0.18, 1.86], [1.04, 1.13, 0.24, 1.92], [1.13, 1.21, 0.31, 1.99], [1.21, 1.32, 0.37, 2.05], [1.32, 1.37, 0.34, 2.02]]) k.slab(DEEP, [...row((x) => R(x, h + a), half).reverse(), ...row((x) => R(x, h + b), half)], -0.05, d);
  // the letters follow the bend of the frame
  const text = (t: string, y: number, size: number, bend: number) => letters(k, 'gilt:#b0893f', t, -t.length * size * 0.44, 0, size, (u, v) => [u, y + v - bend * (u / 1.9) ** 2, 0.124]);
  text('BIBLIOTHECA AVGVSTA', h + 0.72, 0.14, 0.26);
  text('CVRANTE GVNDACARO COM. AB ALTHANN', h + 0.56, 0.092, 0.2);
  text('SVP. AD. CAS. PRAEF. EXSTRVCTA . A . MDCCXXVI', h + 0.41, 0.074, 0.14);
}
/** Leaves of the great door, dark walnut: a fixed part above with an oval in each field, two leaves below, `open` by an angle. Frame: looking at them from outside, hinged at both sides of an opening 2.7 wide. */
export function hallDoor(k: HallKit, open: number) {
  const h = 3.12;
  for (const s of [-1, 1]) {
    k.at(s * 0.675, 0, 0, 0, () => { k.box(WALNUT_DARK, ...((s > 0 ? [-0.675, 0.9] : [-0.9, 0.675]) as V2), h, 5.0, -0.04, 0.04); k.box(WALNUT_DARK, ...((s > 0 ? [0.667, 0.9] : [-0.9, -0.667]) as V2), 0, h, -0.045, 0.045); for (const f of [0, Math.PI]) k.at(0, 0, 0, f, () => k.at(0, 0, 0.04, 0, () => { frame(k, 1.06, h + 0.2, 4.52, WALNUT_DARK, 0.035); k.surround(WALNUT_DARK, { x: 0, y: h + 0.4, w: 0.52, h: 0.8, top: 'oval' }, 0.045, -0.01, 0.03); })); });
    k.at(s * 1.34, 0, 0, s * open, () => k.one('leaf', () => {
      const X = (a: number, b: number): [number, number] => (s > 0 ? [-b, -a] : [a, b]);
      k.box(WALNUT_DARK, ...X(0.005, 1.33), 0.015, h - 0.01, -0.035, 0.035);
      for (const f of [0, Math.PI]) k.at(-s * 0.667, 0, 0, f, () => k.at(0, 0, 0.035, 0, () => { for (const [a, b] of [[0.18, 1.12], [1.24, 1.56], [1.68, 2.92]]) { frame(k, 1.02, a, b, WALNUT, 0.045); k.box(WALNUT_DARK, -0.38, 0.38, a + 0.14, b - 0.14, -0.01, 0.014); } }));
      k.at(-s * 1.24, 1.3, 0.035, 0, () => { k.box('brass:#a8843c', -0.035, 0.035, -0.13, 0.13, 0, 0.012); k.limb('brass:#a8843c', [0, 0.03, 0], [0, 0.03, 0.06], 0.012, 0.012, 8); k.limb('brass:#a8843c', [0, 0.03, 0.06], [s * 0.1, 0.03, 0.06], 0.011, 0.013, 8); });
    }));
  }
}

/** steps from (0,0) going up toward +x, `n` risers, `rise` in all, between z0 and z1; nosing rounded */
function flight(k: HallKit, n: number, tread: number, rise: number, z0: number, z1: number) {
  const r = rise / n;
  for (let i = 0; i < n; i++) {
    const x = i * tread, y = i * r;
    k.box(STEP, x + 0.03, x + tread + 0.14, y - 0.05, y + r - 0.05, z0, z1);
    k.mould(STEP, [[x + 0.03, z1], [x + 0.03, z0]].reverse() as V2[], [[-0.12, y + r - 0.052], [0.018, y + r - 0.052], [0.034, y + r - 0.044], [0.04, y + r - 0.025], [0.036, y + r - 0.008], [0.02, y + r], [-tread - 0.1, y + r]]);
  }
}

/** coat of a wall in the staircase: grey foot, two running bands, cornice under the cove */
function trims(k: HallKit, l: number, y: number, top: number) {
  const p: V2[] = [[-l / 2, 0], [l / 2, 0]];
  k.mould(FOOT, p, [[0, y], [0.035, y], [0.035, y + 0.18], [0.02, y + 0.2], [0, y + 0.2]]);
  k.mould(STUCCO, p, [[0, y + 0.2], [0.03, y + 0.21], [0.035, y + 0.235], [0.02, y + 0.255], [0, y + 0.26]]);
  k.mould(STUCCO, p, [[0, y + 0.88], [0.02, y + 0.89], [0.022, y + 0.92], [0.012, y + 0.925], [0.012, y + 1.03], [0.022, y + 1.035], [0.02, y + 1.07], [0, y + 1.08]]);
  // running dog
  const n = Math.floor(l / 0.17);
  for (let i = 0; i < n; i++) k.tube(STUCCO, spiral(-l / 2 + (i + 0.5) * (l / n), y + 0.977, 0.042, 1.1, Math.PI, -1, 12, 0.012), 0.0075, 5);
  k.mould(STUCCO, p, [[0, top - 0.42], [0.02, top - 0.41], [0.03, top - 0.36], [0.05, top - 0.34], [0.06, top - 0.22], [0.1, top - 0.2], [0.14, top - 0.13], [0.2, top - 0.1], [0.24, top - 0.04], [0.25, top], [0, top + 0.02]]);
}

/** portal, passage, staircase and the door of the hall as one sees it from the landing */
export function stairs(k: HallKit) {
  const G = GROUND, { x0, x1, z0, z1 } = WELL, top = 6.15, high = 7.05, F = RISE;
  // ------------------------------------------------------------ the passage behind the portal
  const P = PORCH, cx = (P.x0 + P.x1) / 2, hw = (P.x1 - P.x0) / 2, spring = G + 4.6, crown = 2.56, long = P.z1 - P.z0, wing: Opening = { x: PORTAL.x - cx, y: G - 0.03, w: PORTAL.half * 2 + 0.36, h: PORTAL.top + 0.45, top: 'round', fill: null, deep: 0.62 };
  k.one('porch', () => {
    k.deck(SLABS, [[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1 + 1.2], [P.x0, P.z1 + 1.2]], G);
    const link: Opening = { x: (LINK.z0 + LINK.z1) / 2, y: G - 0.03, w: LINK.z1 - LINK.z0, h: 4.9, top: 'round', fill: null, deep: 0.02 };
    const end = (f: number, holes: Opening[]) => facing(k, cx, f ? P.z0 : P.z1, f ? 0 : 2, () => k.wall(CHALK, 0, 0, 0, 0, 0, holes, [[-hw, G - 0.05], [hw, G - 0.05], ...Array.from({ length: 33 }, (_, i): V2 => { const a = (i / 32) * Math.PI; return [Math.cos(a) * hw, spring + Math.sin(a) * crown]; })]));
    end(1, []); end(0, [{ ...wing, x: -wing.x }]);
    facing(k, P.x0, (P.z0 + P.z1) / 2, 1, () => { const m = (P.z0 + P.z1) / 2; k.wall(CHALK, -long / 2, long / 2, G - 0.05, spring, 0, [{ ...link, x: -(link.x - m), h: 4.21 }]); });
    facing(k, P.x1, (P.z0 + P.z1) / 2, 3, () => k.wall(CHALK, -long / 2, long / 2, G - 0.05, spring, 0));
    k.net(CHALK, 34, 40, (i, j) => { const a = Math.PI - (j / 40) * Math.PI; return [cx + Math.cos(a) * hw, spring + Math.sin(a) * crown, P.z0 + (long * i) / 34]; }, true);
    // belts on flat pillars, a cornice at the springing, a foot of grey stone
    for (const z of [P.z0 + 0.3, -3.05, 2.9, P.z1 - 0.3]) {
      for (let i = 0; i < 40; i++) { const [a, b] = [i, i + 1].map((q) => (q / 40) * Math.PI), at = (e: number, d: number, s: number): V3 => [cx + Math.cos(e) * (hw - d), spring + Math.sin(e) * (crown - d), z + s * 0.36]; k.smooth(() => { k.quad(STUCCO, at(a, 0.09, -1), at(a, 0.09, 1), at(b, 0.09, 1), at(b, 0.09, -1)); k.quad(STUCCO, at(b, 0, 1), at(b, 0.09, 1), at(a, 0.09, 1), at(a, 0, 1)); k.quad(STUCCO, at(a, 0, -1), at(a, 0.09, -1), at(b, 0.09, -1), at(b, 0, -1)); }); }
      for (const s of [-1, 1]) { const X = s > 0 ? P.x1 : P.x0; k.box(STUCCO, X, X - s * 0.1, G, spring, z - 0.36, z + 0.36); }
    }
    const edge = (y: number): V2[] => { const o = 0.1; return [[o, y - 0.26], [o + 0.02, y - 0.24], [o + 0.03, y - 0.17], [o + 0.07, y - 0.14], [o + 0.12, y - 0.06], [o + 0.14, y], [0, y + 0.015]]; };
    for (const [X, f] of [[P.x0, 1], [P.x1, 3]]) facing(k, X, (P.z0 + P.z1) / 2, f, () => {
      k.mould(STUCCO, [[-long / 2, 0], [long / 2, 0]], [[0, spring - 0.3], ...edge(spring)]);
      const cut = f === 1 ? [[-long / 2, -(LINK.z1 - (P.z0 + P.z1) / 2)], [-(LINK.z0 - (P.z0 + P.z1) / 2), long / 2]] : [[-long / 2, long / 2]];
      for (const [a, b] of cut) k.mould(FOOT, [[a, 0], [b, 0]], [[0, G], [0.13, G], [0.13, G + 0.5], [0.11, G + 0.54], [0, G + 0.55]]);
      // stones of the Roman camp stand along both walls
      const list = f === 1 ? [[-6.4, 0], [-4.3, 9], [-1.6, 2]] : [[-6.6, 7], [-4.2, 6], [-1.4, 10], [1.4, 3], [4.3, 11], [6.6, 4]];
      for (const [u, no] of list) if (Math.abs(u) < long / 2 - 0.7) k.at(u, G + 0.95, 0, 0, () => lapis(k, no));
    });
  });
  // ------------------------------------------------------------ through the thick end of the hall's foot
  k.one('link', () => {
    const { x0: a, x1: b, z0: c, z1: d } = LINK, m = (c + d) / 2, r = (d - c) / 2, s = G + 1.78, e = 2.4;
    k.deck(SLABS, [[a, c], [b, c], [b, d], [a, d]], G);
    facing(k, (a + b) / 2, c, 0, () => { k.wall(CHALK, -(b - a) / 2, (b - a) / 2, G, s, 0); k.mould(FOOT, [[-(b - a) / 2, 0], [(b - a) / 2, 0]], [[0, G], [0.05, G], [0.05, G + 0.5], [0.03, G + 0.54], [0, G + 0.55]]); });
    facing(k, (a + b) / 2, d, 2, () => { k.wall(CHALK, -(b - a) / 2, (b - a) / 2, G, s, 0); k.mould(FOOT, [[-(b - a) / 2, 0], [(b - a) / 2, 0]], [[0, G], [0.05, G], [0.05, G + 0.5], [0.03, G + 0.54], [0, G + 0.55]]); });
    k.net(CHALK, 14, 30, (i, j) => { const q = Math.PI - (j / 30) * Math.PI; return [a + ((b - a) * i) / 14, s + Math.sin(q) * e, m - Math.cos(q) * r]; }, true);
  });
  // ------------------------------------------------------------ the staircase
  const lx = x1 - x0, lz = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  k.one('floor', () => {
    k.deck(SLABS, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], G);
    // landing halfway, along the far wall, and the one before the door
    const slab = (a: number, b: number, c: number, d: number, y: number) => { k.deck(SLABS, [[a, c], [b, c], [b, d], [a, d]], y); };
    slab(x0, F.x0 + 0.02, z0, z1, HALF);
    slab(F.x1 - 0.02, x1, z0, z1, 0);
    k.at(0, 0, 0, 0, () => k.roof(CHALK, [[F.x1, 0.42, z0], [x1, 0.42, z0], [x1, 0.42, z1], [F.x1, 0.42, z1]] as V3[]), [1, -1, 1]);
  });
  k.at(F.x1, G, 0, Math.PI, () => k.one('flight', () => flight(k, F.rows, TREAD, HALF - G, -F.low.z1, -F.low.z0)));
  k.at(F.x0, HALF, 0, 0, () => k.one('flight', () => flight(k, F.rows, TREAD, -HALF, F.high.z0, F.high.z1)));
  // solid under the flights: their sides toward the lower room, the wall under the middle landing, the front under the upper one
  const string = (z: number, f: number, y0: number, y1: number) => {
    // seen from the lower room
    const pts: V3[] = [[F.x0, G, z], [F.x1, G, z], [F.x1, y1 - 0.02, z], [F.x0, y0 - 0.02, z]];
    if (f > 0) k.quad(CHALK, pts[0], pts[1], pts[2], pts[3]); else k.quad(CHALK, pts[1], pts[0], pts[3], pts[2]);
  };
  string(F.low.z1, 1, HALF, G + 0.1);
  string(F.high.z0, -1, HALF, 0);
  facing(k, F.x0, (F.low.z1 + F.high.z0) / 2, 1, () => { const w = F.high.z0 - F.low.z1; k.wall(CHALK, -w / 2, w / 2, G, HALF - 0.14, 0, [{ x: 0, y: G + 0.9, w: 1.3, h: 2.2, top: 'round', fill: 'plaster:#c9c3b6', deep: 0.35 }]); k.mould(OCHRE, [[-w / 2, 0], [w / 2, 0]], [[0, HALF - 0.3], [0.03, HALF - 0.28], [0.05, HALF - 0.18], [0.1, HALF - 0.12], [0.1, HALF], [-0.3, HALF + 0.004]]); k.at(0, G + 0.9, -0.05, 0, () => k.one('vase', () => vase(k)), 1.05); });
  // the arcade that carries the upper landing
  facing(k, F.x1, (z0 + F.high.z0) / 2, 3, () => {
    const w = F.high.z0 - z0;
    const at = (z: number) => z - (z0 + F.high.z0) / 2;
    const arch = (c: number, d: number, h: number): Opening => ({ x: at((c + d) / 2), y: G - 0.03, w: d - c, h: h + 0.03, top: 'round', fill: null, deep: 0.45 });
    k.wall(CHALK, -w / 2, w / 2, G - 0.05, -0.12, 0, [arch(F.low.z0 + 0.35, F.low.z1 - 0.35, 6.6), arch(F.low.z1 + 0.35, F.high.z0 - 0.3, 5.4)]);
    k.mould(OCHRE, [[-w / 2, 0], [w / 2, 0]], [[0, -0.34], [0.03, -0.32], [0.05, -0.2], [0.1, -0.14], [0.1, 0], [-0.3, 0.004]]);
  });
  // the back of it, and pillars between
  facing(k, F.x1 + 0.45, (z0 + F.high.z0) / 2, 1, () => { const w = F.high.z0 - z0, at = (z: number) => z * -1 + (z0 + F.high.z0) / 2; k.wall(CHALK, -w / 2, w / 2, G - 0.05, -0.4, 0, [[F.low.z0 + 0.35, F.low.z1 - 0.35, 6.6], [F.low.z1 + 0.35, F.high.z0 - 0.3, 5.4]].map(([c, d, h]) => ({ x: at((c + d) / 2), y: G - 0.03, w: d - c, h: h + 0.03, top: 'round' as const, fill: null, deep: 0.02 }))); });
  // under the upper flight there is a closet, its wall stands across the room under the landing
  facing(k, F.x1 + 0.45, (F.high.z0 + z1) / 2, 1, () => k.wall(CHALK, -(z1 - F.high.z0) / 2, (z1 - F.high.z0) / 2, G, -0.4, 0));

  // balustrades
  const tilt = (up: number) => ({ l: F.x1 - F.x0, up });
  k.at((F.x0 + F.x1) / 2, HALF + 0.1, F.high.z0 + 0.02, 0, () => { const { l, up } = tilt(-HALF - 0.02); balustrade(k, l, up); });
  k.at((F.x0 + F.x1) / 2, G + 0.1, F.low.z1 - 0.02, Math.PI, () => { const { l, up } = tilt(HALF - G - 0.02); balustrade(k, l, up); });
  k.at(F.x0 - 0.2, HALF + 0.02, (F.low.z1 + F.high.z0) / 2, Math.PI / 2, () => balustrade(k, F.high.z0 - F.low.z1 - 0.44, 0, [false, false]));
  k.at(F.x1 + 0.2, 0.02, (z0 + F.high.z0) / 2 + 0.0, Math.PI / 2, () => balustrade(k, F.high.z0 - z0 - 0.22, 0, [false, false]));

  // walls from the ground to the cove
  const windows: Opening[] = [-46.4, -50.1, -53.8].map((x) => ({ x, y: -1.0, w: 1.7, h: 4.6, top: 'round', fill: null, deep: 0.8 }));
  facing(k, mx, z0, 0, () => {
    const o = windows.map((w) => ({ ...w, x: w.x - mx }));
    k.wall(CHALK, -lx / 2, lx / 2, G, top, 0, o);
    trims2(o);
    for (const w of o) { panes(k, w, -0.72, 4, 8, 'wood:#cfc9bb'); k.surround(STUCCO, w, 0.14, -0.02, 0.04, true); k.surround(STUCCO, { ...w, w: w.w + 0.28, h: w.h + 0.14 }, 0.05, -0.02, 0.07, true); k.at(w.x, w.y + w.h + 0.16, 0.05, 0, () => shell(k, STUCCO, 0.2, 0.06, 7)); drapery(k, w.x - 0.95, w.x + 0.95, 5.0); }
    // more of them beside the lower flight, each a hand higher than the one before
    [[F.x1 + 0.95, 1], [F.x1 - 0.75, 5], [F.x1 - 2.45, 12], [F.x1 - 4.15, 8], [F.x1 - 5.85, 15]].forEach(([x, no]) => { const up = Math.max(0, (F.x1 - x) / (F.x1 - F.x0)); if (x - 0.5 > x0 && x + 0.5 < x1) k.at(x - mx, G + (HALF - G) * up + (up ? 1.25 : 0.95), 0, 0, () => k.one(`lapis${no}`, () => lapis(k, no))); });
    for (const x of [-7.3, -3.55, 0.15, 3.85]) pilaster(x);
  });
  function trims2(_o: Opening[]) { k.mould(STUCCO, [[-lx / 2, 0], [lx / 2, 0]], [[0, top - 0.42], [0.02, top - 0.41], [0.03, top - 0.36], [0.05, top - 0.34], [0.06, top - 0.22], [0.1, top - 0.2], [0.14, top - 0.13], [0.2, top - 0.1], [0.24, top - 0.04], [0.25, top], [0, top + 0.02]]); }
  function pilaster(x: number) { k.at(x, 0, 0, 0, () => k.again('prunk:stairs-pilaster', () => { k.box(STUCCO, -0.27, 0.27, -3.2, top - 0.42, -0.02, 0.05); k.at(0, 0, 0.05, 0, () => { frame(k, 0.36, -2.9, top - 1.2, STUCCO, 0.02); trophyBand(k, -1.0, top - 1.35); }); k.at(0, top - 1.05, 0.05, 0, () => { for (const s of [-1, 1]) { k.tube(STUCCO, spiral(s * 0.2, 0.33, 0.1, 1.6, s > 0 ? Math.PI : 0, s, 26, 0.03), 0.022, 7); acanthusAt(k, s * 0.13, 0.0, s * 0.25); } shell(k, STUCCO, 0.13, 0.05, 5); }); })); }
  // the far wall over the middle landing: a tall framed field with a trophy to each side
  facing(k, x0, mz, 1, () => {
    k.wall(CHALK, -lz / 2, lz / 2, G, top, 0, [-1, 1].map((s) => ({ ...NICHE, x: s * 5.2, y: HALF + NICHE.y, fill: null, deep: 0.01 })));
    trims(k, lz, HALF, top);
    const big: Opening = { x: 0, y: HALF + 1.35, w: 2.9, h: 5.6, top: 'seg' };
    k.surround(STUCCO, big, 0.16, -0.02, 0.05); k.surround(STUCCO, { ...big, w: 2.5, h: 5.2, y: big.y + 0.2 }, 0.04, -0.02, 0.03);
    k.at(0, 0, 0.0, 0, () => trophy(k, 0, HALF + 2.0, HALF + 6.2, 1.5));
    for (const s of [-1, 1]) { trophy(k, s * 3.1, HALF + 1.4, top - 1.5, 0.9); drapery(k, s * 3.1 - 0.7, s * 3.1 + 0.7, top - 0.75); }
    for (const s of [-1, 1]) k.at(s * 5.2, HALF, 0, 0, () => niche(k, 0));
  });
  // the long wall by the upper flight
  facing(k, mx, z1, 2, () => {
    k.wall(CHALK, -lx / 2, lx / 2, G, top, 0);
    // u runs toward -x here: the foot follows the steps
    const u = (x: number) => mx - x, slope: V3[] = [[u(F.x1), 0.0, 0], [u(F.x0), HALF, 0]];
    for (const [a, b, t] of [[0, 0.32, 0.03], [0.98, 1.16, 0.02]]) { const t0: Tint = a ? STUCCO : FOOT; k.quad(t0, [slope[0][0], slope[0][1] + a, t], [slope[1][0], slope[1][1] + a, t], [slope[1][0], slope[1][1] + b, t], [slope[0][0], slope[0][1] + b, t]); k.quad(t0, [slope[0][0], slope[0][1] + b, t], [slope[1][0], slope[1][1] + b, t], [slope[1][0], slope[1][1] + b, 0], [slope[0][0], slope[0][1] + b, 0]); }
    const cap = (a: number, b: number, y: number) => k.at((a + b) / 2, 0, 0, 0, () => { k.mould(FOOT, [[-(b - a) / 2, 0], [(b - a) / 2, 0]], [[0, y], [0.035, y], [0.035, y + 0.2], [0, y + 0.21]]); k.mould(STUCCO, [[-(b - a) / 2, 0], [(b - a) / 2, 0]], [[0, y + 0.88], [0.022, y + 0.9], [0.022, y + 1.06], [0, y + 1.08]]); });
    cap(-lx / 2, u(F.x1), 0); cap(u(F.x0), lx / 2, HALF);
    trims2([]);
    for (let i = 0; i < 3; i++) { const x = -44.9 - i * 3.1, y = i * -1.35; k.at(u(x), 0, 0, 0, () => { trophy(k, 0, y + 0.75, top - 1.35, 1.25); drapery(k, -0.95, 0.95, top - 0.72); }); if (i < 3) pilaster(u(x) + 1.55); }
  });
  // wall of the door, its middle part bent back in two quarter rounds
  facing(k, x1, mz, 3, () => {
    // u runs toward +z
    const u = (z: number) => z - mz, r = 0.5, half = 2.45, door: Opening = { x: 0, y: 0, w: 2.7, h: 4.72, fill: null, deep: 0.94 };
    k.wall(CHALK, -lz / 2, lz / 2, G - 0.05, -0.45, 0, [{ x: u((LINK.z0 + LINK.z1) / 2), y: G - 0.03, w: LINK.z1 - LINK.z0, h: 4.21, top: 'round', fill: null, deep: 0.05 }]);
    k.at(u(0), 0, 0, 0, () => {
      k.at(0, 0, -r, 0, () => { k.wall(CHALK, -half + r, half - r, 0, top, 0, [{ ...door, deep: 0.5 }]); gate(k); });
      for (const s of [-1, 1]) {
        const at = (e: number, y: number, o = 0): V3 => [s * (half - r + (r - o) * Math.sin(e)), y, -r + (r - o) * (1 - Math.cos(e)) + o * 0];
        k.smooth(() => k.net(CHALK, 12, 8, (i, j) => at((i / 12) * Math.PI / 2, (top * j) / 8), s < 0), 60);
        // bands run round with it
        const line = [[s * (half - r + 0.15), -r - 0.3], ...Array.from({ length: 13 }, (_, i) => { const e = 0.32 + (i / 12) * (Math.PI / 2 - 0.32); return [s * (half - r + r * Math.sin(e)), -r + r * (1 - Math.cos(e))]; })] as V2[], way = s > 0 ? line : [...line].reverse();
        k.mould(FOOT, way, [[0, 0], [0.03, 0], [0.03, 0.2], [0, 0.21]]);
        k.mould(STUCCO, way, [[0, 0.88], [0.022, 0.9], [0.022, 1.06], [0, 1.08]]);
        k.mould(STUCCO, way, [[0, top - 0.42], [0.03, top - 0.36], [0.05, top - 0.34], [0.06, top - 0.22], [0.1, top - 0.2], [0.14, top - 0.13], [0.2, top - 0.1], [0.25, top], [0, top + 0.02]]);
      }
      k.deck(SLABS, [[-half, 0.02], [half, 0.02], [half, -r - 0.02], [-half, -r - 0.02]] as V2[], 0);
      k.quad(CHALK, [-half, top, 0.03], [-half, top, -r - 0.03], [half, top, -r - 0.03], [half, top, 0.03]);
    });
    const part = (a: number, b: number, holes: number[]) => { const l = b - a; k.at((a + b) / 2, 0, 0, 0, () => { k.wall(CHALK, -l / 2, l / 2, -0.45, top, 0, holes.map((h) => ({ ...NICHE, x: h - (a + b) / 2, fill: null, deep: 0.01 }))); trims(k, l, 0, top); for (const h of holes) niche(k, h - (a + b) / 2); }); };
    part(-lz / 2, u(-half), [u(-4.0)]);
    const right = u(half), rl = lz / 2 - right;
    k.at(right + rl / 2, 0, 0, 0, () => { k.wall(CHALK, -rl / 2, rl / 2, -0.45, top, 0); trims(k, rl, 0, top); });
    drapery(k, u(-4.95), u(-3.05), 4.75);
    // a door to the rooms beside the hall, its frame white
    const side: Opening = { x: u(-7.9), y: 0, w: 1.5, h: 2.9, fill: null };
    k.box(WALNUT_DARK, side.x - 0.75, side.x + 0.75, 0, 2.9, -0.02, 0.02);
    for (const s of [-1, 1]) for (const [a, b] of [[0.2, 1.2], [1.35, 2.7]]) k.at(side.x + s * 0.375, 0, 0.02, 0, () => frame(k, 0.56, a, b, WALNUT_DARK, 0.03));
    for (const [b, d] of [[0.2, 0.05], [0.15, 0.08], [0.05, 0.1]]) k.surround(STUCCO, side, b, -0.02, d);
    k.at(side.x, 0, 0, 0, () => { k.mould(STUCCO, [[-1.0, -0.02], [-1.0, 0.08], [1.0, 0.08], [1.0, -0.02]], [[0, 3.42], [0.03, 3.44], [0.05, 3.52], [0.12, 3.56], [0.14, 3.64], [0.22, 3.68], [0.23, 3.74], [0, 3.76]]); k.box(STUCCO, -0.95, 0.95, 3.12, 3.42, -0.02, 0.04); festoon(k, STUCCO, [-0.8, 3.36, 0.05], [0.8, 3.36, 0.05], 0.12, 0.035); });
  });
  // cove and ceiling with scrolls in stucco
  k.one('ceiling', () => {
    const c = 0.9, seg = 10, ring = (e: number): V2[] => { const o = c * (1 - Math.cos(e)) + 0.02; return [[x0 + o, z0 + o], [x1 - o, z0 + o], [x1 - o, z1 - o], [x0 + o, z1 - o]]; };
    k.smooth(() => { for (let i = 0; i < seg; i++) { const [a, b] = [i, i + 1].map((q) => ((q / seg) * Math.PI) / 2), [p, q] = [ring(a), ring(b)], [y, v] = [a, b].map((e) => top + Math.sin(e) * c); for (let s = 0; s < 4; s++) { const n = (s + 1) % 4; k.quad(CHALK, [p[s][0], y, p[s][1]], [p[n][0], y, p[n][1]], [q[n][0], v, q[n][1]], [q[s][0], v, q[s][1]]); } } }, 60);
    k.at(mx, high, mz, 0, () => k.bent(([x, y, z]) => [x, -z, y], 9, () => {
      const a = lx / 2 - c, b = lz / 2 - c;
      k.wall(CHALK, -a - 0.05, a + 0.05, -b - 0.05, b + 0.05, 0);
      k.rib(STUCCO, notch(a - 0.35, b - 0.35, 0.55), (u, v, o) => [u, v, o], 0.09, 0.05);
      k.rib(STUCCO, notch(a - 0.6, b - 0.6, 0.5), (u, v, o) => [u, v, o], 0.035, 0.025);
      k.rib(STUCCO, oval(2.7, 1.9), (u, v, o) => [u, v, o], 0.08, 0.05); k.rib(STUCCO, oval(2.45, 1.65), (u, v, o) => [u, v, o], 0.03, 0.03);
      k.at(0, 0, 0, 0, () => rosette(k, STUCCO, 0.5, 12, 0.09));
      for (let i = 0; i < 12; i++) turned(k, Math.cos((i / 12) * 6.283) * 0.55, Math.sin((i / 12) * 6.283) * 0.55, 0, (i / 12) * 6.283 - Math.PI / 2, () => acanthus(k, STUCCO, 0.22, 0.4, 0.07, 0.7));
      for (const s of [-1, 1]) for (const t of [-1, 1]) k.at(s * (a - 2.2), t * (b - 1.75), 0, 0, () => {
        scrolls(k, s, t);
      });
      for (const s of [-1, 1]) for (const t of [-1, 1]) k.at(s * 3.6, t * 0.0, 0, 0, () => { k.tube(STUCCO, spiral(0, t * 0.75, 0.55, 1.5, t > 0 ? -1.57 : 1.57, s * t, 34, 0.012), 0.035, 7); for (let i = 0; i < 5; i++) turned(k, s * (0.15 + i * 0.16), t * (0.25 + i * 0.1), 0, -s * (0.9 + i * 0.12) * (t > 0 ? 1 : 1.6), () => acanthus(k, STUCCO, 0.16, 0.34, 0.05, 0.6)); });
    }));
  });
  // light: a lantern in the passage, one in the way through, and shaded lamps that wash the walls of the stair
  const lamp = (x: number, y: number, z: number, power: number, drop: number) => {
    k.at(x, y, z, 0, () => k.one('lantern', () => {
      const t: Tint = 'brass:#7d6232';
      k.limb(t, [0, 0.42, 0], [0, 0.42 + drop, 0], 0.01, 0.01, 7);
      k.again('prunk:lantern', () => {
        k.lathe(t, [[0, 0.285], [0.19, 0.28], [0.21, 0.29], [0.2, 0.31], [0.06, 0.37], [0.05, 0.42], [0.02, 0.44], [0, 0.441]], 0, 0, 6);
        k.lathe(t, [[0.0, -0.36], [0.03, -0.35], [0.04, -0.31], [0.13, -0.27], [0.135, -0.25], [0.12, -0.24], [0.0, -0.24]], 0, 0, 6);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; k.limb(t, [Math.sin(a) * 0.13, -0.26, Math.cos(a) * 0.13], [Math.sin(a) * 0.2, 0.3, Math.cos(a) * 0.2], 0.009, 0.009, 6); }
        for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283; k.limb('wax:#efe6cf', [Math.sin(a) * 0.05, -0.22, Math.cos(a) * 0.05], [Math.sin(a) * 0.05, -0.06, Math.cos(a) * 0.05], 0.011, 0.011, 8); k.ball('lamp:#ffd9a0', [Math.sin(a) * 0.05, -0.02, Math.cos(a) * 0.05], [0.014, 0.035, 0.014], 9); }
      });
    }));
    k.light([x, y, z], [1, 0.85, 0.66], power * 0.36);
  };
  lamp(cx, spring + 0.5, 5.6, 18, crown - 0.95); lamp(cx, spring + 0.5, -2.2, 18, crown - 0.95);
  lamp(-37, G + 3.2, -6, 14, 0.55);
  lamp(-42.1, G + 4.6, -7.9, 16, 3.0); lamp(-47.6, G + 4.4, -4.35, 20, 9.9);
  for (const [x, z] of [[-42.6, -4.6], [-46.6, 0.6], [-51.2, 0.6], [-54.4, -7.4], [-48, -8.4]]) { k.limb('iron:#d8d3c8', [x, high, z], [x, high - 0.12, z], 0.05, 0.055, 14); k.limb('lamp:#ffe2b8', [x, high - 0.121, z], [x, high - 0.124, z], 0.045, 0.045, 14); k.light([x, high - 0.16, z], [1, 0.80, 0.58], 13, [x, 0, z], 0.35); }
}
const oval = (a: number, b: number): V2[] => Array.from({ length: 65 }, (_, i): V2 => [Math.cos((i / 64) * 6.2832) * a, Math.sin((i / 64) * 6.2832) * b]);
const notch = (a: number, b: number, r: number): V2[] => { const q: V2[] = []; for (const [s, t] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const c: V2[] = Array.from({ length: 9 }, (_, i): V2 => { const e = (i / 8) * Math.PI / 2; return [s * (a - r * Math.cos(e)), t * (b - r * Math.sin(e))]; }); q.push(...(s * t > 0 ? [...c].reverse() : c).reverse()); } return [...q, q[0]]; };
/** a corner of the ceiling: two great C-scrolls, leaves springing off them */
function scrolls(k: HallKit, s: number, t: number) {
  const line = swing([[-s * 1.3, t * 0.7, 0.012], [-s * 0.4, t * 0.95, 0.014], [s * 0.6, t * 0.6, 0.014], [s * 1.0, -t * 0.3, 0.012]], 10);
  k.tube(STUCCO, line, 0.036, 7);
  k.tube(STUCCO, spiral(-s * 1.3, t * 0.42, 0.28, 1.6, t > 0 ? 1.57 : -1.57, s * t, 30, 0.012), 0.032, 7);
  k.tube(STUCCO, spiral(s * 0.72, -t * 0.32, 0.28, 1.6, s > 0 ? 0 : Math.PI, s * t, 30, 0.012), 0.032, 7);
  for (let i = 3; i < line.length - 2; i += 3) { const p = line[i], q = line[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2; for (const e of [-0.7, 0.7]) turned(k, p[0], p[1], 0.01, a + e, () => acanthus(k, STUCCO, 0.13, 0.32, 0.05, 0.6)); }
  k.at(-s * 0.1, -t * 0.1, 0, 0, () => rosette(k, STUCCO, 0.22, 8, 0.06));
}
const acanthusAt = (k: HallKit, x: number, y: number, a: number) => turned(k, x, y, 0.01, -a, () => acanthus(k, STUCCO, 0.18, 0.3, 0.07, 0.7));
/** a string of husks and flowers down a pilaster */
function trophyBand(k: HallKit, y0: number, y1: number) { for (let y = y1, i = 0; y > y0; y -= 0.24, i++) { if (i % 3 === 0) k.at(0, y, 0.01, 0, () => rosette(k, STUCCO, 0.07, 6)); else for (const s of [-1, 1]) turned(k, s * 0.03, y, 0.005, Math.PI - s * 0.5, () => acanthus(k, STUCCO, 0.08, 0.17, 0.03, 0.5)); } }
