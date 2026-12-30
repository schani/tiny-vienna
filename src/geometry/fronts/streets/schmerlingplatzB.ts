import { Part } from '../../heroes/iconicKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { pocked } from './bartensteingasseB';
import { bluePlate } from './hohenstaufengassePieces';
import { at, field, house, passageDoor, type Band, type Side, type Storey } from './rathausKit';
import { bowed } from './ringKit';
import { scaled } from './stadiongasseA';
import { parapet, stoneBalcony, type Dress } from './textilKit';

/**
 * Schmerlingplatz 8: white palace of seven axes beside the Palais Epstein; rough courses at the foot, portal between hanging piers, two old
 * balconies, round and pointed gables, deep eaves on scrolls. After one straight photograph, laid flat. On the city map the front lies on
 * two buildings with a seam beside the portal: both are drawn from the same measures, x in metres over the whole front.
 */
const S = 'schmerling';
type V2 = [number, number];
const M = { wall: '#d0cfcc', trim: '#d5d4d1', shade: '#a2a19e', rough: '#c3c2be', foot: '#bdbbb6', sash: 'sash#3d1f27', oak: 'wood#5a2618', old: '#a89d8e', slab: '#8a8780' } as const;
const L = 21.87, SEAM = 11.61, PORT = 12.2, AX = [2.0, 4.98, 7.95, 10.93, 13.9, 16.88, 19.85], DOOR = AX[3], GROUND = -0.85, SP = 2.34, R = 0.95;
const d2: Dress = { h: 0.6, lo: 6.0, hi: 8.62, f: [0.24, 0.08], top: 9.5, out: 0.5, rise: 0.66, round: true, eave: 1.36 }, d3: Dress = { h: 0.59, lo: 10.72, hi: 13.22, f: [0.24, 0.08], top: 14.12, out: 0.5, rise: 0.56, eave: 1.34 }, d4: Dress = { h: 0.57, lo: 15.32, hi: 17.5, f: [0.22, 0.08], top: 18.08, out: 0.42, eave: 1.17 }, d5: Dress = { h: 0.52, lo: 19.4, hi: 21.3, f: [0.26, 0.06] };
const joint: Band = { h: 0.375, d: 0.012, gap: 0.022, m: M.wall, dark: M.shade, free: 0.42 };
const storeys: Storey[] = [
  { y: [4.1, 10.3], w: 1.2, lo: 6.0, hi: 8.62, dress: d2, band: { ...joint, y: [6.02, 10.28] } }, { y: [10.3, 14.9], w: 1.18, lo: 10.72, hi: 13.22, dress: d3, band: { ...joint, y: [10.72, 14.9] } },
  { y: [14.9, 19.0], w: 1.14, lo: 15.32, hi: 17.5, dress: d4, band: { ...joint, y: [14.9, 18.55] } }, { y: [19.0, 23.78], w: 1.04, lo: 19.4, hi: 21.3, dress: d5 },
];
/** hanging pilaster strip beside a window: foot, scroll under the gable, small plate at its end */
const strip = (t: Part, s: number, y0: number, y1: number, con: number, lion: boolean): void => {
  const m = M.trim, x = s * 1.0; t.box(m, x - 0.09, x + 0.09, y0 + 0.16, y1 - con - 0.2, 0, 0.05); t.box(m, x - 0.13, x + 0.13, y0, y0 + 0.16, 0, 0.08); scroll(t, m, x, y1 - con, y1, 0.02, 0.3, 0.2); t.box(m, x - 0.13, x + 0.13, y1 - 0.04, y1 + 0.02, 0, 0.36);
  t.detail(0.09, () => { leaf(t, m, [x, y1 - con * 0.55], [x, y1 - con - 0.06], 0.17, 0.1, 0.07, 0, true); t.box(m, x - 0.1, x + 0.1, y1 - con - 0.16, y1 - con - 0.06, 0, 0.12); for (const u of [-0.06, 0, 0.06]) t.box(m, x + u - 0.018, x + u + 0.018, y1 - con - 0.22, y1 - con - 0.16, 0, 0.09); if (lion) mask(t, m, x, y1 - 0.2, 0.26, 0.24); else rosette(t, m, x, y1 - con - 0.33, 0.05, 0.07); });
};
/** what every axis has over the ground floor */
const axis = (q: Part, x: number, balcony: boolean): void => {
  const m = M.trim;
  stamp(q, 'sch8 axis', x, 0, 0, (t) => {
    // round gable: shell between leaves, below it a bearded head between garlands
    for (const s of [-1, 1]) { strip(t, s, 6.02, 9.2, 0.95, true); strip(t, s, 10.74, 13.86, 0.75, false); }
    t.detail(0.1, () => { for (let k = 0; k < 7; k++) { const g = (Math.PI * (k + 0.5)) / 7; t.limb(m, [Math.cos(g) * 0.05, 9.58, 0.2], [Math.cos(g) * 0.27, 9.56 + Math.sin(g) * 0.3, 0.24], 0.025, 0.055, 5); } for (const s of [-1, 1]) { leaf(t, m, [s * 0.2, 9.56], [s * 0.62, 9.76], 0.2, 0.18, 0.09, s * 0.05, true); leaf(t, m, [s * 0.4, 9.54], [s * 0.9, 9.58], 0.16, 0.18, 0.08, 0, true); } });
    t.box(m, -0.86, 0.86, 8.86, 9.24, 0, 0.04); mask(t, m, 0, 8.98, 0.08, 0.44, true); t.detail(0.07, () => { for (const s of [-1, 1]) { festoon(t, m, s > 0 ? 0.2 : -0.78, s > 0 ? 0.78 : -0.2, 9.1, 0.08, 0.2, 0.055); rosette(t, m, s * 0.78, 9.12, 0.06, 0.08); } t.dentils(m, -0.86, 0.86, 9.18, 9.25, 0.02, 0.14, 0.09); });
    // pointed gable: teeth, carved field, stone wedge
    t.detail(0.06, () => t.dentils(m, -0.86, 0.86, 13.78, 13.86, 0.02, 0.14, 0.09)); field(t, m, -0.62, 0.62, 13.5, 13.74, 0.06, 0.03, 0.03); t.detail(0.06, () => { for (let k = 0; k < 6; k++) leaf(t, m, [-0.45 + k * 0.18, 13.6], [-0.3 + k * 0.18, 13.65], 0.1, 0.07, 0.05, 0.02, true); for (const s of [-1, 1]) rosette(t, m, s * 0.76, 13.62, 0.06, 0.055); }); t.prism(m, [[-0.16, 13.2], [0.16, 13.2], [0.24, 13.5], [-0.24, 13.5]], 0, 0.15);
    // third floor: ears, sill with teeth on scrolls, two small feet
    for (const s of [-1, 1]) { t.box(m, s * 0.87 - 0.08, s * 0.87 + 0.08, 14.98, 17.72, 0, 0.045); t.box(m, s * 0.87 - 0.12, s * 0.87 + 0.12, 14.86, 14.98, 0, 0.1); t.box(m, s * 0.86 - 0.12, s * 0.86 + 0.12, 17.3, 17.74, 0, 0.1); t.detail(0.07, () => { t.prism(m, s > 0 ? [[0.42, 17.7], [0.74, 17.56], [0.76, 17.72]] : [[-0.76, 17.72], [-0.74, 17.56], [-0.42, 17.7]], 0.08, 0.12); leaf(t, m, [s * 0.08, 15.02], [s * 0.6, 14.98], 0.12, 0.02, 0.06, s * 0.05, true); t.arc(m, s * 0.62, 14.98, 0.03, 0.08, 0, 0.06, 0, Math.PI * 2, 8); }); }
    t.run([[-0.78, 0], [0.78, 0]], [[0, 15.1], [0.1, 15.12], [0.16, 15.2], [0.2, 15.22], [0.2, 15.3], [0, 15.34]], m); t.detail(0.05, () => t.dentils(m, -0.7, 0.7, 15.12, 15.19, 0.06, 0.16, 0.08));
    // top floor: flat arch with leaves and a head
    bowed(t, m, 0.52, 21.3, 0.16, -0.2, 0.05); const y = (u: number): number => 21.62 - 0.26 * (u / 0.84) ** 2; for (let k = 0; k < 8; k++) { const [a, b] = [-0.84 + k * 0.21, -0.63 + k * 0.21]; t.prism(m, [[a, y(a) - 0.09], [b, y(b) - 0.09], [b, y(b)], [a, y(a)]], 0, 0.17); }
    mask(t, m, 0, 21.56, 0.14, 0.36); t.detail(0.08, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const u = s * (0.2 + k * 0.2); leaf(t, m, [u, y(u) + 0.02], [u + s * 0.2, y(u + s * 0.2) + 0.03], 0.15, 0.03, 0.07, 0, true); } });
    for (const s of [-1, 1]) t.box(m, s * 0.8 - 0.05, s * 0.8 + 0.05, 19.36, 21.34, 0, 0.03);
  });
  // balusters under the window, or the old balcony
  if (balcony) { const [a, b] = x < 10 ? [0.14, 3.86] : [L - 3.86, L - 0.14]; stoneBalcony(q, M.old, a, b, 5.2, 1.05, [a + 0.36, b - 0.36], { posts: [a + 1.24, a + 2.48], h: 0.84, con: 1.0 }); scroll(q, M.old, x, 4.28, 4.88, 0, 0.6, 0.34); q.box(M.old, x - 0.19, x + 0.19, 4.18, 4.28, 0, 0.16); }
  else stamp(q, 'sch8 sill', x, 0, 0, (t) => { for (const s of [-1, 1]) t.box(m, s * 0.88 - 0.22, s * 0.88 + 0.22, 5.16, 5.88, 0, 0.24); t.box(M.shade, -0.66, 0.66, 5.18, 5.86, 0, 0.012); parapet(t, M.trim, -0.66, 0.66, 5.16, 5.88, 0.22, 0.215); t.run([[-1.14, 0], [1.14, 0]], [[0.2, 5.82], [0.27, 5.86], [0.33, 5.9], [0.33, 5.97], [0, 6.0]], m); });
};
/** sunk panel and flowers between two windows of the top floor */
const panel = (q: Part, a: number, b: number): void => { const m = M.trim, c = (a + b) / 2; field(q, m, a, b, 19.46, 21.36, 0, 0.05, 0.04); field(q, m, a + 0.1, b - 0.1, 19.6, 21.22, 0, 0.025, 0.02); q.detail(0.09, () => { rosette(q, m, c, 21.62, 0.02, 0.13); if (b - a > 0.9) for (const s of [-1, 1]) rosette(q, m, c + s * 0.48, 21.62, 0.02, 0.07); }); };
/** bars across a stretch of the front from x0 to x1 */
const belts = (q: Part, x0: number, x1: number): void => {
  const m = M.trim, go = (prof: V2[], a = x0, b = x1, z = 0): void => { if (b - a > 0.02) q.run([[a, z], [b, z]], prof, m); }, teeth = (y0: number, y1: number, z0: number, z1: number, step: number, a = x0, b = x1): void => q.detail(0.05, () => q.dentils(m, a, b, y0, y1, z0, z1, step));
  go([[0, 4.04], [0.1, 4.06], [0.12, 4.16], [0.03, 4.18]]); go([[0, 4.28], [0.05, 4.3], [0.05, 4.34], [0, 4.35]]); go([[0, 4.68], [0.06, 4.7], [0.06, 4.82], [0.24, 4.86], [0.26, 4.96], [0.36, 5.04], [0.4, 5.12], [0, 5.18]]); teeth(4.72, 4.81, 0.06, 0.18, 0.13);
  { const [a, b] = [Math.max(x0, 8.68), Math.min(x1, 13.2)]; go([[0, 4.66], [0.12, 4.68], [0.18, 4.86], [0.38, 4.88], [0.4, 4.97], [0.5, 5.05], [0.54, 5.13], [0, 5.19]], a, b); }
  go([[0, 5.84], [0.08, 5.86], [0.12, 5.92], [0.12, 5.98], [0, 6.0]]);
  go([[0, 10.3], [0.05, 10.32], [0.05, 10.56], [0.1, 10.6], [0.18, 10.66], [0.19, 10.72], [0, 10.76]]); teeth(10.6, 10.66, 0.08, 0.17, 0.1);
  go([[0, 18.56], [0.05, 18.6], [0.05, 18.7], [0.08, 18.72], [0.08, 18.96], [0.2, 19.02], [0.24, 19.12], [0.34, 19.2], [0.36, 19.28], [0, 19.36]]); teeth(18.62, 18.7, 0.05, 0.15, 0.13);
  go([[0, 21.84], [0.05, 21.86], [0.09, 21.94], [0.04, 21.96]]); go([[0.02, 22.1], [0.06, 22.12], [0.12, 22.24], [0.16, 22.26], [0.16, 22.32], [0.04, 22.35]]); teeth(22.14, 22.22, 0.06, 0.15, 0.11);
  go([[0.02, 22.72], [0.12, 22.74], [0.16, 22.84], [0.2, 22.9], [0.02, 22.96]]); teeth(22.74, 22.88, 0.1, 0.28, 0.15); go([[0.02, 23.02], [0.98, 23.06], [0.98, 23.28], [1.02, 23.3], [1.06, 23.42], [1.18, 23.58], [1.22, 23.7], [1.22, 23.8], [-0.1, 23.9]]);
  const P = 0.994; for (let i = 0; i < 22; i++) { const x = (i + 0.5) * P; if (x < x0 || x >= x1) continue; stamp(q, 'sch8 eaves', x, 0, 0, (t) => { scroll(t, m, 0, 22.36, 22.86, 0, 0.36, 0.26); t.box(m, -0.16, 0.16, 22.86, 23.04, 0, 0.9); t.box(m, -0.19, 0.19, 23.0, 23.06, 0, 0.95); t.detail(0.09, () => { for (let k = 0; k < 5; k++) { const g = (Math.PI * (k + 0.5)) / 5; t.limb(m, [Math.cos(g) * 0.03, 22.42, 0.14], [Math.cos(g) * 0.12, 22.42 + Math.sin(g) * 0.13, 0.17], 0.015, 0.03, 4); } for (const u of [-0.07, 0, 0.07]) t.box(m, u - 0.015, u + 0.015, 22.6, 22.84, 0.3, 0.375); }); }); if (x + P / 2 < x1 || x1 > SEAM) q.detail(0.07, () => { const c = x + P / 2; if (c > L - 0.3) return; field(q, m, c - 0.24, c + 0.24, 22.42, 22.68, 0.01, 0.03, 0.03); for (let k = 0; k < 5; k++) q.box(m, c - 0.17 + k * 0.085 - 0.018, c - 0.17 + k * 0.085 + 0.018, 22.47, 22.64, 0.01, 0.04); }); }
  q.detail(0.08, () => { for (let x = 0.25 + Math.ceil((x0 - 0.25) / 0.5) * 0.5; x < Math.min(x1, L - 0.4); x += 0.5) { stamp(q, 'sch8 bud', x, 18.84, 0.08, (t) => { t.ball(m, [0, 0, 0], [0.07, 0.08, 0.06], 6); t.box(m, -0.05, 0.05, -0.12, -0.08, 0, 0.05); }); stamp(q, 'sch8 disc', x, 10.44, 0.05, (t) => { t.arc(m, 0, 0, 0.03, 0.07, 0, 0.03, 0, Math.PI * 2, 8); t.arc(m, 0.25, 0, 0.03, 0.07, 0, 0.03, 0, Math.PI * 2, 8); }); } });
};
/** ground floor from x0 to x1: rough courses with free widths round windows, cellar fields and portal */
const foot = (q: Part, x0: number, x1: number): void => {
  const m = M.trim, xs = AX.filter((x) => x !== DOOR && x > x0 && x < x1), door = DOOR > x0 && DOOR < x1, n = 13, h = 4.36 / n;
  q.wall(M.shade, x0, x1, GROUND - 1.4, 4.1, [...xs.map((x) => ({ x, w: 1.16, lo: 1.68, hi: 3.84 })), ...(door ? [{ x: DOOR, w: 2 * R, lo: GROUND - 1.4, hi: SP + R, arch: true }] : [])], 0, 0.32);
  const blocks = (a: number, b: number, y: number): void => { if (b - a < 0.08) return; bevel(q, M.rough, [[a, y + 0.02], [b, y + 0.02], [b, y + h - 0.02], [a, y + h - 0.02]], 0.12, 0.05, 0.06); if (b - a > 0.4) pocked(q, M.rough, a + 0.09, b - 0.09, y + 0.08, y + h - 0.08, 0.115, { step: 0.26, d: 0.06 }); };
  for (let i = 0; i < n; i++) {
    const y = -0.3 + i * h, c = y + h / 2, free: V2[] = xs.map((x): V2 => [x, c < 0.72 ? 0.68 : c < 1.06 ? 0.26 : c < 1.62 ? 0.86 : 0.8]);
    if (door) { const o = SP + R + 0.46; free.push([DOOR, c < SP ? R + 0.06 : c < o ? Math.max(0.5, Math.sqrt(Math.max(0, 1.42 ** 2 - (c - SP) ** 2)) + 0.03) : 0.45]); } if (c > 1.75) for (const s of [-1, 1]) free.push([DOOR + s * 1.69, 0.29]);
    let a = x0; for (const [x, w] of [...free.filter(([x]) => x > x0 && x < x1).sort((u, v) => u[0] - v[0]), [x1, 0] as V2]) { blocks(a, x - w, y); a = Math.max(a, x + w); }
  }
  let a = x0; for (const [x, w] of [...(door ? [[DOOR, R + 0.04] as V2] : []), [x1, 0] as V2]) { q.box(M.foot, a, x - w, GROUND - 1.4, -0.36, 0, 0.16); q.run([[a, 0], [x - w, 0]], [[0.16, -0.36], [0.12, -0.31], [0, -0.28]], M.foot); a = x + w; }
  for (const x of xs) stamp(q, 'sch8 low', x, 0, 0, (t) => {
    for (const s of [-1, 1]) t.box(m, s * 0.69 - 0.11, s * 0.69 + 0.11, 1.66, 4.03, 0, 0.09); t.box(m, -0.8, 0.8, 3.84, 4.03, 0, 0.09); t.run([[-0.8, 0], [0.8, 0]], [[0.09, 3.94], [0.14, 3.96], [0.14, 4.03], [0, 4.05]], m); t.run([[-0.86, 0], [0.86, 0]], [[0, 1.52], [0.16, 1.54], [0.22, 1.6], [0.24, 1.66], [0, 1.7]], m); t.box(m, -0.8, 0.8, 1.36, 1.54, 0, 0.13);
    for (const s of [-1, 1]) t.prism(m, s > 0 ? [[0.62, 1.4], [0.7, 1.08], [0.82, 1.4]] : [[-0.82, 1.4], [-0.7, 1.08], [-0.62, 1.4]], 0, 0.13); t.box(M.rough, -0.58, 0.58, 1.1, 1.36, 0, 0.09);
    t.pane({ x: 0, w: 1.16, lo: 1.68, hi: 3.84 }, -0.22, M.sash, 2, 2, 0.07); t.box(m, -0.66, 0.66, -0.28, 0.72, 0, 0.03); t.prism(m, [[-0.22, 0.62], [0.22, 0.62], [0.34, 1.1], [-0.34, 1.1]], 0, 0.16); t.prism(m, [[-0.15, 0.58], [0.15, 0.58], [0.24, 1.14], [-0.24, 1.14]], 0, 0.21);
    field(t, m, -0.25, 0.25, -0.18, 0.32, 0.03, 0.05, 0.05); t.box('#3a3937', -0.2, 0.2, -0.13, 0.27, 0.02, 0.035); t.detail(0.05, () => { for (const [u, v] of [[0, 0], [0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]]) t.arc(m, u, 0.07 + v, 0.03, 0.06, 0.03, 0.06, 0, Math.PI * 2, 8); for (const s of [-1, 1]) t.limb(m, [-0.18 * s, -0.11, 0.045], [0.18 * s, 0.25, 0.045], 0.014, 0.014, 4); });
  });
  if (!door) return;
  passageDoor(q, { x: DOOR, w: 2 * R, hi: SP + R, z: 0, back: -0.36, wall: M.trim, wood: M.oak, lo: GROUND + 0.1 }); q.arc(m, DOOR, SP, R, R + 0.05, 0, 0.1, 0, Math.PI, 18); for (const s of [-1, 1]) q.box(m, DOOR + s * (R + 0.025) - 0.025, DOOR + s * (R + 0.025) + 0.025, GROUND, SP, 0, 0.1);
  at(q, 0, (t) => { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const g = 0.12 + k * 0.29, e = g + 0.26, p = (v: number, r: number): V2 => [s * Math.cos(v) * r, SP + Math.sin(v) * r], o: Array<V2> = [p(g, R + 0.07), p(g, 1.4), p(e, 1.4 + k * 0.05), p(e, R + 0.07)]; bevel(t, M.rough, (s > 0 ? o : [...o].reverse()) as [V2, V2, V2, V2], 0.12, 0.05, 0.05); } }, DOOR);
  // shield with leaves over the arch, garlands from ring to ring
  at(q, 0, (t) => { t.box(m, -0.3, 0.3, 3.36, 3.95, 0, 0.14); t.curve(() => t.ball(m, [0, 3.76, 0.14], [0.2, 0.27, 0.12], 12)); t.detail(0.1, () => { t.arc(m, 0, 3.76, 0.24, 0.31, 0.1, 0.2, 0, Math.PI * 2, 16); for (const s of [-1, 1]) { leaf(t, m, [s * 0.3, 3.5], [s * 0.42, 4.0], 0.16, 0.12, 0.1, s * 0.06, true); leaf(t, m, [s * 0.05, 4.05], [s * 0.26, 4.2], 0.16, 0.14, 0.09, 0, true); leaf(t, m, [s * 0.05, 3.42], [s * 0.24, 3.3], 0.14, 0.14, 0.08, 0, true); festoon(t, m, s > 0 ? 0.42 : -1.08, s > 0 ? 1.08 : -0.42, 3.8, 0.14, 0.26, 0.07); rosette(t, m, s * 1.1, 3.84, 0.12, 0.08); for (let k = 0; k < 3; k++) t.ball(m, [s * 1.1, 3.66 - k * 0.11, 0.15], [0.07 - k * 0.012, 0.07, 0.05], 5); } rosette(t, m, 0, 4.12, 0.14, 0.11); }); }, DOOR);
  for (const s of [-1, 1]) stamp(q, 'sch8 hung pier', DOOR + s * 1.69, 0, 0, (t) => {
    t.box(m, -0.26, 0.26, 4.1, 4.68, 0, 0.12); t.box(m, -0.36, 0.36, 3.94, 4.04, 0, 0.32); t.box(m, -0.31, 0.31, 3.84, 3.94, 0, 0.26); t.box(m, -0.24, 0.24, 2.76, 3.84, 0, 0.17); t.detail(0.09, () => { for (const e of [-1, 1]) { t.arc(m, e * 0.24, 3.66, 0, 0.14, 0.1, 0.3, 0, Math.PI * 2, 10); t.arc(m, e * 0.24, 3.66, 0.05, 0.1, 0.3, 0.33, 0, Math.PI * 2, 8); } for (let k = 0; k < 4; k++) t.ball(m, [0, 3.74 - k * 0.07, 0.27], [0.035, 0.035, 0.03], 5); for (const u of [-0.14, -0.05, 0.05, 0.14]) t.flat(M.shade, u - 0.022, u + 0.022, 2.84, 3.42, 0.174); });
    t.box(m, -0.33, 0.33, 2.66, 2.76, 0, 0.26); t.detail(0.05, () => t.dentils(m, -0.28, 0.28, 2.57, 2.66, 0.02, 0.22, 0.09)); t.box(m, -0.24, 0.24, 2.0, 2.57, 0, 0.12); t.curve(() => t.ball(m, [0, 2.24, 0.12], [0.15, 0.2, 0.11], 10)); t.detail(0.09, () => { for (const e of [-1, 1]) { leaf(t, m, [e * 0.2, 2.48], [e * 0.26, 1.98], 0.13, 0.1, 0.09, e * 0.04, true); } festoon(t, m, -0.24, 0.24, 2.02, 0.12, 0.14, 0.05); rosette(t, m, 0, 2.46, 0.12, 0.08); });
  });
  bluePlate(q, DOOR, 2.98, -0.26, 'Schmerlingplatz', '8', 0.36);
};
const part = (edge: number, x0: number, x1: number, f0: number, f1: number): Side => {
  const l = x1 - x0, xs = AX.filter((x) => x > x0 && x < x1);
  return { edges: [edge], L: l, xs: xs.map((x) => x - x0), base: [], more: (q) => {
    const t = new Part(); foot(t, f0, f1); belts(t, x0, x1); for (const x of xs) axis(t, x, x === AX[0] || x === AX[6]);
    const cuts = [0.02, ...AX.flatMap((x) => [x - 0.86, x + 0.86]), L - 0.02]; for (let i = 0; i < cuts.length; i += 2) { const [a, b] = [cuts[i] + 0.06, cuts[i + 1] - 0.06]; if (b > x0 && b <= x1 + 0.01) panel(t, a, b); } q.add(t, -x0, 0, 0);
  } };
};
/** the wall between the two halves on the map runs askew behind the portal: nothing of it below the first floor */
const between = (edge: number): Side => ({ edges: [edge], L: 15.42, xs: [7.71], rows: { 1: null, 2: null, 3: null, 4: null }, base: [] });
const make = (no: string, id: string, sides: Side[], up: number): ReturnType<typeof house> => scaled(house(S, no, { id, photos: ['commons:Schmerlingplatz 8.jpg'], top: 23.78, wall: M.wall, trim: M.trim, rough: M.rough, sash: M.sash, foot: M.foot, sides, members: [], storeys, up }), 1.02);
export const s8 = make('N8', 'context-1383', [part(15, 0, SEAM, 0, PORT), between(16)], 0.93);
export const s8b = make('N8b', 'context-1028', [part(0, SEAM, L, PORT, L), between(2)], 0.773);
