import type { Part } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { pocked } from './bartensteingasseB';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, field, house, run, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { scaled } from './stadiongasseA';
import { leafCap, pier, type Dress } from './textilKit';

/**
 * Landesgerichtsstraße 12 (Ladislaus Boguslawski, 1886/87): white over grey stone, nine windows, a portal between columns, heads on the piers of the
 * top storey, scrolls and discs under the eaves. After one photograph laid flat; trees hide the lower half of the main storey, drawn in the
 * manner of the rest.
 */
type V2 = [number, number];
type V3 = [number, number, number];
const M = { wall: '#d2d0cb', trim: '#d6d4cf', low: '#b1aca2', rough: '#a5a097', shade: '#8e8a82', foot: '#98948c', sash: 'sash#5b3a30', sash1: 'sash#4a342c', oak: 'wood#4a3226', grey: '#8f9396', green: '#1f5a3e', dark: 'wood#26221f', red: '#9c2530' } as const;
const L = 23.74, X = Array.from({ length: 9 }, (_, i) => +(1.62 + i * 2.535).toFixed(3)), MID = X[4], TOP = 22.9;
const d3: Dress = { h: 0.54, lo: 10.95, hi: 13.1, f: [0.13, 0.05], pier: { w: 0.2, d: 0.1, cap: 'leaves', foot: 0.2 }, fz: 0.3, top: 13.86, out: 0.45, eave: 1.14, ap: { y: 10.16, as: 'bal' } };
const d4: Dress = { h: 0.53, lo: 15.06, hi: 17.04, f: [0.11, 0.05], con: 0.46, fz: 0.22, top: 17.46, out: 0.4, eave: 1.02, stand: 0.74, ap: { y: 14.42, as: 'panel', d: 0.1 } };
const joint: Band = { h: 0.44, d: 0.01, gap: 0.015, m: M.wall, dark: '#a9a7a2', free: 0.32 };

/** pilaster of a hand's width with buds in its shaft and a small head of grooves */
const strip = (q: Part, x: number, y0: number, y1: number): void => stamp(q, `lg12 strip ${y0}`, x, 0, 0, (t) => { const m = M.low; t.box(m, -0.13, 0.13, y0, y0 + 0.14, 0, 0.12); t.box(m, -0.11, 0.11, y0 + 0.14, y1 - 0.34, 0, 0.09); t.box(m, -0.14, 0.14, y1 - 0.34, y1 - 0.29, 0, 0.12); t.box(m, -0.12, 0.12, y1 - 0.29, y1 - 0.08, 0, 0.1); t.box(m, -0.16, 0.16, y1 - 0.08, y1, 0, 0.16); t.detail(0.07, () => { for (const u of [-0.07, 0, 0.07]) t.box(m, u - 0.016, u + 0.016, y1 - 0.28, y1 - 0.1, 0.1, 0.13); const n = Math.round((y1 - y0 - 0.6) / 0.26); for (let i = 0; i < n; i++) leaf(t, m, [0, y0 + 0.2 + i * 0.26], [0, y0 + 0.44 + i * 0.26], 0.13, 0.09, 0.05, 0, true); }); });
/** stack of rough blocks between two windows */
const stack = (q: Part, a: number, b: number, y0: number, y1: number, n: number): void => { const h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const [u, v] = [y0 + i * h + 0.03, y0 + (i + 1) * h - 0.03]; bevel(q, M.rough, [[a, u], [b, u], [b, v], [a, v]], 0.16, 0.05, 0.06); pocked(q, M.rough, a + 0.09, b - 0.09, u + 0.08, v - 0.08, 0.155, { step: 0.24, d: 0.04 }); } };
/** row of small roses, each in a ring */
const roses = (q: Part, m: string, a: number, b: number, y: number, r: number): void => q.detail(0.07, () => {
  const n = Math.max(1, Math.round((b - a) / (r * 2.6))), c = Array.from({ length: 8 }, (_, i): V2 => [Math.cos((i + 0.5) * Math.PI / 4), Math.sin((i + 0.5) * Math.PI / 4)]);
  for (let i = 0; i < n; i++) {
    const x = a + ((i + 0.5) * (b - a)) / n;
    c.forEach((u, k) => {
      const v = c[(k + 1) % 8], at = (w: V2, s: number, z: number): V3 => [x + w[0] * r * s, y + w[1] * r * s, z];
      q.quad(m, at(u, 0.7, 0.035), at(u, 1, 0.03), at(v, 1, 0.03), at(v, 0.7, 0.035)); q.quad(m, at(u, 1, 0.03), at(u, 1, 0), at(v, 1, 0), at(v, 1, 0.03));
      // a flower in the ring
      q.tri(m, at(u, 0.42, 0.005), at(v, 0.42, 0.005), [x, y, 0.045]);
    });
  }
});

const lower = (q: Part): void => {
  const m = M.low;
  // ledge over the shops
  q.run([[0, 0], [L, 0]], [[0, 2.9], [0.08, 2.92], [0.1, 3.02], [0.2, 3.1], [0.26, 3.12], [0.26, 3.2], [0.16, 3.26], [0.16, 3.36], [0.2, 3.38], [0.2, 3.46], [0, 3.48]], m);
  for (const [k, [y0, y1, n]] of ([[3.48, 5.36, 5], [7.06, 9.24, 6]] as const).entries()) for (let i = 0; i <= X.length; i++) {
    const a = i ? X[i - 1] + 0.54 : 0, b = i < X.length ? X[i] - 0.54 : L, gate = k === 0 && (i === 4 || i === 5);
    if (i && !(gate && i === 5)) { q.box(M.trim, a, a + 0.09, y0, y1 - 0.02, 0, 0.05); strip(q, a + 0.21, y0, y1); } if (i < X.length && !(gate && i === 4)) { q.box(M.trim, b - 0.09, b, y0, y1 - 0.02, 0, 0.05); strip(q, b - 0.21, y0, y1); }
    const [u, v] = [i ? a + 0.4 : 0.08, i < X.length ? b - 0.4 : L - 0.08]; if (!gate) stack(q, u, v, y0, y1, n); else if (i === 4) stack(q, a + 0.4, MID - 1.72, y0, y1, n); else stack(q, MID + 1.72, b - 0.4, y0, y1, n);
  }
  for (const [i, x] of X.entries()) { q.box(M.trim, x - 0.63, x + 0.63, 9.16, 9.24, 0, 0.05); if (i !== 4) { q.box(M.trim, x - 0.63, x + 0.63, 5.3, 5.36, 0, 0.05); roses(q, m, x - 0.86, x + 0.86, 5.55, 0.12); } }
  // cornice with teeth under the first floor, sunk strip with leaf work below its windows
  q.run([[0, 0], [L, 0]], [[0, 5.36], [0.05, 5.37], [0.05, 5.42], [0, 5.43]], m); q.run([[0, 0], [L, 0]], [[0, 5.72], [0.06, 5.74], [0.08, 5.84], [0.08, 5.98], [0.3, 6.0], [0.32, 6.1], [0.4, 6.16], [0.4, 6.24], [0, 6.3]], m); q.detail(0.07, () => { for (let x = 0.2; x < L; x += 0.42) q.box(m, x - 0.09, x + 0.09, 5.86, 5.98, 0, 0.26); });
  q.run([[0, 0], [L, 0]], [[0, 6.9], [0.1, 6.94], [0.13, 7.0], [0.13, 7.06], [0, 7.08]], m); for (const [i, x] of X.entries()) { carve(q, m, x, 6.62, 0.62, 0.34, 0.02, false); field(q, m, x - 0.76, x + 0.76, 6.38, 6.86, 0, 0.05, 0.03); if (i) field(q, m, X[i - 1] + 0.84, x - 0.84, 6.38, 6.86, 0, 0.05, 0.03); }
  // frieze and cornice under the main storey
  for (const x of X) roses(q, m, x - 0.86, x + 0.86, 9.42, 0.1); q.run([[0, 0], [L, 0]], [[0, 9.56], [0.06, 9.58], [0.1, 9.68], [0.12, 9.78], [0.36, 9.82], [0.38, 9.92], [0.45, 9.98], [0.45, 10.06], [0, 10.12]], M.trim); q.detail(0.07, () => q.dentils(M.trim, 0.05, L - 0.05, 9.68, 9.78, 0.08, 0.2, 0.17));
};
const upper = (q: Part): void => {
  const m = M.trim;
  for (const x of X) { carve(q, m, x, 17.6, 0.5, 0.26, 0.2, false); q.detail(0.08, () => roses(q, m, x - 0.5, x + 0.5, 17.16, 0.085)); carve(q, m, x, 13.42, 0.5, 0.24, 0.06, true); consoles(q, m, [x - 0.74, x + 0.74], { y: [14.4, 14.86], d: 0.18, w: 0.2 }); }
  // running wave and teeth under the top storey
  q.run([[0, 0], [L, 0]], [[0, 17.98], [0.05, 18.0], [0.05, 18.05], [0.015, 18.07], [0.015, 18.32], [0.08, 18.34], [0.1, 18.48], [0.2, 18.52], [0.24, 18.6], [0.24, 18.66], [0, 18.7]], m); q.detail(0.07, () => { q.dentils(m, 0.04, L - 0.04, 18.36, 18.47, 0.06, 0.19, 0.15); const n = 58; for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / n; q.arc(m, x, 18.2, 0.05, 0.1, 0.01, 0.045, -0.4, Math.PI * 1.35, 7); q.box(m, x + 0.05, x + L / n - 0.06, 18.1, 18.13, 0.01, 0.04); } });
  // top storey: piers with a head each, sunk fields between them
  for (let i = 0; i <= X.length; i++) {
    const a = i ? X[i - 1] + 0.62 : 0.06, b = i < X.length ? X[i] - 0.62 : L - 0.06, at0 = i === 0 || i === X.length ? [a + 0.2, b - 0.2] : [a + 0.2, b - 0.2];
    for (const x of at0) stamp(q, 'lg12 head pier', x, 0, 0, (t) => { t.box(m, -0.2, 0.2, 18.7, 20.76, 0, 0.09); t.box(m, -0.23, 0.23, 18.7, 18.86, 0, 0.12); t.detail(0.06, () => { for (const u of [-0.1, 0, 0.1]) t.flat('#a9a7a2', u - 0.022, u + 0.022, 18.98, 20.0, 0.094); }); t.box(m, -0.24, 0.24, 20.66, 20.78, 0, 0.16); mask(t, m, 0, 20.36, 0.1, 0.42); t.detail(0.09, () => { for (const s of [-1, 1]) leaf(t, m, [s * 0.1, 20.5], [s * 0.17, 20.2], 0.12, 0.1, 0.07, s * 0.03, true); leaf(t, m, [0, 20.14], [0, 19.96], 0.1, 0.09, 0.05, 0, true); }); });
    if (b - a > 1.2) field(q, m, a + 0.47, b - 0.47, 18.84, 20.6, 0, 0.05, 0.04);
  }
  q.run([[0, 0], [L, 0]], [[0, 20.78], [0.06, 20.79], [0.06, 20.92], [0.1, 20.94], [0.1, 21.08], [0.14, 21.12], [0.02, 21.16], [0.02, 21.28], [0.1, 21.3], [0.16, 21.42], [0.16, 21.46], [0, 21.48]], m); q.detail(0.07, () => q.dentils(m, 0.04, L - 0.04, 21.2, 21.3, 0.02, 0.12, 0.13));
  // scrolls and discs under the eaves
  const cs = run(0.18, L - 0.18, 28); for (const x of cs) stamp(q, 'lg12 eaves', x, 0, 0, (t) => { scroll(t, m, 0, 21.52, 22.02, 0, 0.42, 0.25); t.box(m, -0.17, 0.17, 22.02, 22.3, 0, 0.72); t.box(m, -0.2, 0.2, 22.24, 22.32, 0, 0.78); t.detail(0.09, () => leaf(t, m, [0, 21.86], [0, 21.46], 0.24, 0.2, 0.1, 0, true)); });
  for (let i = 0; i + 1 < cs.length; i++) stamp(q, 'lg12 disc', (cs[i] + cs[i + 1]) / 2, 21.74, 0, (t) => { t.arc(m, 0, 0, 0.17, 0.215, 0, 0.05, 0, Math.PI * 2, 14); t.detail(0.09, () => { t.arc(m, 0, 0, 0.1, 0.125, 0, 0.035, 0, Math.PI * 2, 10); rosette(t, m, 0, 0, 0.01, 0.09); }); });
  q.run([[0, 0], [L, 0]], [[0, 22.3], [0.8, 22.32], [0.82, 22.5], [0.86, 22.56], [0.92, 22.72], [0.96, 22.8], [0.96, TOP], [0, TOP + 0.05]], m);
};
/** portal: two columns with carved feet, beam with roses, shield between scrolls above it; round-arched door */
const portal = (q: Part): void => at(q, 0, (t) => {
  const m = M.low, r = 0.2, sp = 2.32, w = 0.74;
  for (const s of [-1, 1]) {
    const x = s * 1.29; t.box(m, x - 0.32, x + 0.32, -0.3, 0.28, 0, 0.72); t.lathe(m, [[r * 1.4, 0.28], [r * 1.42, 0.38], [r * 1.08, 0.46], [r * 1.1, 0.52], [r * 1.1, 1.42], [r * 1.2, 1.46], [r * 1.2, 1.54], [r, 1.58], [r * 0.86, 3.42]], x, 0.4, 14); at(t, 0.2, (u) => leafCap(u, m, x, 3.92, 0.4, 0.42));
    t.detail(0.09, () => { for (const g of [-0.9, 0, 0.9]) { const c: V2 = [x + Math.sin(g) * r * 1.05, 0.4 + Math.cos(g) * r * 1.05]; leaf(t, m, [c[0], 0.6], [c[0], 1.0], 0.15, c[1], 0.06, 0, true); leaf(t, m, [c[0], 1.0], [c[0], 1.36], 0.13, c[1], 0.06, 0, true); } });
    pier(t, m, s * 1.29, 0.42, -0.3, 3.9, 0.14, 'plain', { foot: 0.3 }); t.box(m, s * (w + 0.12) - 0.12, s * (w + 0.12) + 0.12, -0.3, sp - 0.08, 0, 0.1); t.box(m, s * (w + 0.12) - 0.16, s * (w + 0.12) + 0.16, sp - 0.08, sp + 0.04, 0, 0.16);
    festoon(t, m, s > 0 ? 0.2 : -0.95, s > 0 ? 0.95 : -0.2, 3.62, 0.04, 0.16, 0.05);
  }
  t.curve(() => { t.arc(m, 0, sp, w, w + 0.13, 0, 0.1, 0, Math.PI, 18); t.arc(m, 0, sp, w + 0.13, w + 0.24, 0, 0.15, 0, Math.PI, 18); }); t.prism(m, [[-0.11, sp + w - 0.03], [0.11, sp + w - 0.03], [0.17, sp + w + 0.42], [-0.17, sp + w + 0.42]], 0, 0.22); mask(t, m, 0, sp + w + 0.24, 0.2, 0.36);
  // door in two leaves, glass in the arch
  t.box(M.oak, -w, w, sp - 0.14, sp + 0.06, -0.32, -0.18); for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-w, 0] : [0, w]; t.box(M.oak, a + 0.01, b - 0.01, -0.3, sp - 0.14, -0.32, -0.24); for (const [y0, y1] of [[0.12, 0.8], [0.94, 1.96]]) t.box(M.oak, a + 0.13, b - 0.13, y0, y1, -0.24, -0.2); } t.pane({ x: 0, w: 2 * w, lo: sp, hi: sp + w, arch: true }, -0.28, M.oak, 3, 0, 0.06, '#2b3032');
  t.quad(m, [-w, -0.3, 0], [-w, -0.3, -0.32], [-w, sp, -0.32], [-w, sp, 0]); t.quad(m, [w, -0.3, -0.32], [w, -0.3, 0], [w, sp, 0], [w, sp, -0.32]); t.curve(() => { for (let k = 0; k < 12; k++) { const p = (g: number, z: number): [number, number, number] => [Math.cos(g) * w, sp + Math.sin(g) * w, z], a = (k * Math.PI) / 12, b = ((k + 1) * Math.PI) / 12; t.quad(m, p(a, 0), p(a, -0.32), p(b, -0.32), p(b, 0), 0.7); } });
  // beam, frieze of roses, cornice, crest with shield
  const e = 1.62; t.run([[-e, 0], [-e, 0.66], [e, 0.66], [e, 0]], [[0, 3.92], [0.02, 3.94], [0.02, 4.08], [0.06, 4.1], [0.06, 4.18], [-0.02, 4.2], [-0.02, 4.6], [0.04, 4.62], [0.06, 4.72], [0.24, 4.76], [0.26, 4.86], [0.32, 4.92], [0.32, 4.98], [-0.66, 5.02]], m); t.quad(m, [-e, 3.92, 0], [e, 3.92, 0], [e, 3.92, 0.66], [-e, 3.92, 0.66]);
  t.detail(0.09, () => { for (let i = 0; i < 4; i++) { rosette(t, m, -1.15 + i * 0.77, 4.4, 0.64, 0.15); if (i < 3) leaf(t, m, [-0.77 + i * 0.77, 4.26], [-0.77 + i * 0.77, 4.54], 0.2, 0.64, 0.06, 0, true); } });
  t.box(m, -1.2, 1.2, 5.0, 5.12, 0, 0.5); t.prism(m, [[-1.1, 5.12], [1.1, 5.12], [0.8, 5.36], [0.42, 5.94], [-0.42, 5.94], [-0.8, 5.36]], 0, 0.3); t.box(m, -0.52, 0.52, 5.92, 6.0, 0, 0.42); field(t, m, -0.34, 0.34, 5.3, 5.84, 0.3, 0.06, 0.06); for (const s of [-1, 1]) { t.arc(m, s * 0.92, 5.3, 0.06, 0.2, 0.1, 0.44, 0, Math.PI * 2, 12); t.arc(m, s * 0.5, 5.76, 0.03, 0.12, 0.1, 0.42, 0, Math.PI * 2, 10); t.detail(0.09, () => { leaf(t, m, [s * 1.0, 5.4], [s * 1.38, 5.2], 0.22, 0.16, 0.12, s * 0.08, true); leaf(t, m, [s * 0.6, 5.5], [s * 0.86, 5.5], 0.2, 0.3, 0.1, s * 0.06, true); }); } carve(t, m, 0, 5.18, 0.4, 0.2, 0.3, false);
}, MID);
const shops = (q: Part): void => {
  const m = M.low;
  // courses with open joints and wedges over the openings on the left
  for (let i = 0; i <= 4; i++) { const a = i ? X[i - 1] + 0.7 : 0.04, b = i < 4 ? X[i] - 0.7 : MID - 1.66; for (let k = 0; k < 6; k++) bevel(q, m, [[a, 0.3 + k * 0.33], [b, 0.3 + k * 0.33], [b, 0.6 + k * 0.33], [a, 0.6 + k * 0.33]], 0.07, 0.03, 0.03); }
  for (const x of X.slice(0, 4)) q.prism(M.low, [[x - 0.16, 2.24], [x + 0.16, 2.24], [x + 0.26, 2.84], [x - 0.26, 2.84]], 0, 0.14);
  for (const x of [X[0], X[2]]) { q.box(M.green, x - 1.0, x + 1.0, 2.26, 2.72, 0.02, 0.16); field(q, '#c9d2c4', x - 0.98, x + 0.98, 2.28, 2.7, 0.16, 0.02, 0.006); letters(q, '#dfe3da', 'Hemma', x, 2.49, 0.26, 0.162, 1.6, 0.01, true); }
  // cloth hood over the door of the inn
  { const x = X[1], c = '#30363c', w = 0.86, up: V2 = [2.24, 0.1], lip: V2 = [1.66, 0.66], end = 1.44; q.quad(c, [x - w, lip[0], lip[1]], [x + w, lip[0], lip[1]], [x + w * 0.62, up[0], up[1]], [x - w * 0.62, up[0], up[1]]); q.quad(c, [x - w, end, lip[1]], [x + w, end, lip[1]], [x + w, lip[0], lip[1]], [x - w, lip[0], lip[1]]);
    for (const s of [-1, 1]) { const o: Array<[number, number, number]> = [[x + s * w, end, 0.02], [x + s * w, end, lip[1]], [x + s * w, lip[0], lip[1]], [x + s * w * 0.62, up[0], up[1]], [x + s * w * 0.8, lip[0], 0.02]]; for (let i = 1; i + 1 < o.length; i++) { q.tri(c, o[0], o[i], o[i + 1]); q.tri(c, o[0], o[i + 1], o[i]); } } }
  for (const x of [X[0] + 1.26, X[1] + 1.26, X[2] + 1.26]) { q.box('metal#24272a', x - 0.02, x + 0.02, 1.62, 1.68, 0, 0.26); q.prism('#cfd6bd', [[x - 0.06, 1.18], [x + 0.06, 1.18], [x + 0.1, 1.5], [x - 0.1, 1.5]], 0.16, 0.36); q.prism('metal#24272a', [[x - 0.12, 1.5], [x + 0.12, 1.5], [x, 1.64]], 0.14, 0.38); }
  for (const x of [X[1] - 1.02, X[1] + 1.02]) { q.box(M.green, x - 0.26, x + 0.26, 0.86, 1.02, 0.06, 0.2); q.box('#d5d8d2', x - 0.24, x + 0.24, 0.42, 0.86, 0.06, 0.16); }
  // grey painted front on the right with a board and a rolled blind
  const a = MID + 1.7, b = L - 0.12, g = M.grey; for (const x of [a + 0.12, ...X.slice(5, 8).flatMap((v) => [v + 0.86, v + 1.68]), b - 0.12]) q.box(g, x - 0.12, x + 0.12, -0.2, 2.1, 0, 0.1); q.box(g, a, b, 2.06, 2.9, 0, 0.06); q.run([[a, 0], [b, 0]], [[0.06, 2.06], [0.36, 2.06], [0.36, 2.26], [0.34, 2.3], [0.06, 2.3]], M.red); q.box('#b9bcbe', a, b, 2.3, 2.36, 0, 0.38); letters(q, '#e2ddd6', 'OHH! Sushi & Wok', X[6] + 1.1, 2.17, 0.17, 0.362, 2.6, 0.006, false);
  q.box('#17191c', X[6] - 0.9, X[7] + 0.9, 2.42, 2.86, 0, 0.12); letters(q, '#b9c3cc', 'OHH! SUSHI & WOK', X[6] + 1.27, 2.64, 0.26, 0.122, 3.5, 0.008, true);
  bluePlate(q, MID - 1.9, 2.5, 0.08, 'Landesgerichtsstraße', '12', 0.4);
};
const F: Side = {
  edges: [0, 1, 2, 3, 4], L, xs: X,
  base: [{ a: 0, b: L, top: 6.3, wall: M.low, trim: M.low, course: 0, split: 3.3, foot: [0.28, 0.08, M.foot], holes: [
    ...X.slice(0, 4).map((x, i): Hole => ({ x, w: 1.3, lo: i === 1 ? -0.1 : 0.42, hi: 2.08, as: i === 1 ? 'glazed' : 'shop', m: M.dark, ring: 0, kind: 'restaurant', unit: [0.7, 9.8] })), { x: MID, w: 1.48, lo: -0.6, hi: 3.06, arch: true, as: 'none', open: true },
    ...X.slice(5).map((x, i): Hole => ({ x, w: 1.42, lo: i === 2 ? -0.1 : 0.42, hi: 2.04, as: i === 2 ? 'glazed' : 'shop', m: M.dark, ring: 0, kind: 'restaurant', unit: [13.6, 23.2] })),
    ...X.filter((x) => x !== MID).map((x): Hole => ({ x, w: 1.08, lo: 3.5, hi: 5.3, as: 'sash', m: M.sash1, ring: 0 }))] }],
  more: (q) => { lower(q); upper(q); portal(q); shops(q); },
};
const storeys: Storey[] = [
  { y: [6.3, 9.9], w: 1.08, lo: 7.1, hi: 9.16, wall: M.low, sashes: M.sash1 }, { y: [9.9, 14.2], w: 1.08, lo: 10.95, hi: 13.1, dress: d3, band: { ...joint, y: [10.95, 14.2] } },
  { y: [14.2, 18.6], w: 1.06, lo: 15.06, hi: 17.04, dress: d4, band: { ...joint, y: [15.0, 17.9] } }, { y: [18.6, TOP], w: 0.98, lo: 18.8, hi: 20.6 },
];
export const l12 = scaled(house('landesgericht', 'L12', { id: 'context-1251', photos: ['commons:Landesgerichtsstraße 03.JPG'], top: TOP, wall: M.wall, trim: M.trim, rough: M.rough, sash: M.sash, foot: M.foot, up: 0.2, sides: [F], storeys, members: [] }), 1.1);
