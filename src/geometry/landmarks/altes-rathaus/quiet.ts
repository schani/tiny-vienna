import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { joints } from '../../heroes/eastKit';
import { smooth, strip, volute } from '../../heroes/palaceKit';
import { COPPER, FOOT, GOLD, IRON, LEAD, plate, sash, sprig } from './parts';

/**
 * The quieter fronts: walls of the great court after "Altes Rathaus - 2" (Ricardalovesmonuments), "Wien Innere Stadt Altes Rathaus 970" and "972" (GFreihalter),
 * lanes after "Wien 01 Salvatorgasse a" and "Wien 01 Stoß im Himmel a", all on Commons. Four storeys, the top one over the main cornice.
 */
export interface Tone { wall: Mat; trim: Mat; base: Mat; sash: Mat; plinth: Mat; joint: Mat }
export const COURTLY: Tone = { wall: '#ebe8e3', trim: '#e6cc8f', base: '#ebdcb4', sash: '#4c6b5a', plinth: '#b9b4aa', joint: '#c9b98f' };
export const LANE: Tone = { wall: '#d5c6a0', trim: '#c9b88f', base: '#dccfa9', sash: '#3f5b4d', plinth: '#b5ad9c', joint: '#978a68' };
export const LANE_DARK: Tone = { ...LANE, sash: '#4a4239' };
export type Low = 'window' | 'bars' | 'blind' | 'gate' | 'door' | 'glass' | 'tall' | 'none';
export type Top = 'flat' | 'gable' | 'arch' | 'arms' | 'none';
export interface Bay { x: number; low: Low; hood: Top }
export const [CORNICE, EAVE] = [15.55, 19.15];

/** flat frame with ears, one step inside */
function frame(p: Part, m: Mat, w: Win, z: number, band: number, ear = 0.08) {
  const [l, r] = [w.x - w.w / 2, w.x + w.w / 2];
  for (const s of [-1, 1]) {
    const e = s < 0 ? l : r;
    const X = (a: number, b: number): [number, number] => (s > 0 ? [e + a, e + b] : [e - b, e - a]);
    p.box(m, ...X(0, band), w.lo, w.hi, z, z + 0.05); p.box(m, ...X(band - 0.06, band), w.lo, w.hi - (ear ? 0.35 : 0), z + 0.05, z + 0.09);
    if (ear) { p.box(m, ...X(band - 0.02, band + ear), w.hi - 0.35, w.hi + band, z, z + 0.05); p.box(m, ...X(band + ear - 0.06, band + ear), w.hi - 0.35, w.hi + band, z + 0.05, z + 0.09); }
  }
  p.box(m, l, r, w.hi, w.hi + band, z, z + 0.05); p.box(m, l - band - ear, r + band + ear, w.hi + band - 0.06, w.hi + band, z + 0.05, z + 0.09);
}

/** window of the main storey: panel under the sill, two scrolls beside a frieze, hood */
function great(p: Part, t: Tone, x: number, z: number, hood: Top): Win {
  const w: Win = { x, w: 1.4, lo: 5.3, hi: 8.45 };
  if (hood === 'none') return w;
  sash(p, w, z - 0.16, 6.9, [2, 2], t.sash);
  frame(p, t.trim, w, z, 0.24, hood === 'arms' ? 0 : 0.08);
  if (hood !== 'arms') {
    p.run([[x - 1.12, z], [x + 1.12, z]], [[0, 5.02], [0.08, 5.05], [0.1, 5.12], [0.18, 5.16], [0.2, 5.24]], t.trim); p.box(LEAD, x - 1.33, x + 1.33, 5.24, 5.26, z, z + 0.22);
    p.box(t.trim, x - 1.06, x + 1.06, 4.32, 5.04, z, z + 0.05);
    p.detail(0.06, () => { p.box(t.wall, x - 0.82, x + 0.82, 4.52, 4.88, z + 0.05, z + 0.055); for (const [a, b, c, d] of [[-0.88, 0.88, 4.45, 4.5], [-0.88, 0.88, 4.9, 4.95], [-0.88, -0.83, 4.5, 4.9], [0.83, 0.88, 4.5, 4.9]]) p.box(t.trim, x + a, x + b, c, d, z + 0.05, z + 0.08); });
  }
  if (hood === 'flat' || hood === 'gable') {
    p.box(t.trim, x - 0.94, x + 0.94, 8.69, 9.24, z, z + 0.05); p.box(t.wall, x - 0.66, x + 0.66, 8.8, 9.1, z + 0.05, z + 0.055);
    if (hood === 'flat') for (const s of [-1, 1] as const) { volute(p, t.trim, x + s * 0.86, 9.08, z + 0.03, 0.11, s, 0.09, 1.5); volute(p, t.trim, x + s * 0.94, 8.84, z + 0.03, 0.09, s === 1 ? -1 : 1, 0.09, 1.5); }
    else p.prism(t.trim, [[x - 0.12, 8.72], [x + 0.12, 8.72], [x + 0.2, 9.2], [x - 0.2, 9.2]], z + 0.05, z + 0.14);
    p.run([[x - 1.02, z], [x + 1.02, z]], [[0.05, 9.2], [0.09, 9.24], [0.12, 9.34], [0.26, 9.38], [0.28, 9.48], [0.34, 9.56]], t.trim);
    if (hood === 'flat') p.quad(LEAD, [x - 1.38, 9.56, z + 0.36], [x + 1.38, 9.56, z + 0.36], [x + 1.3, 9.72, z], [x - 1.3, 9.72, z]);
    else {
      p.tri(t.wall, [x - 1.1, 9.56, z + 0.06], [x + 1.1, 9.56, z + 0.06], [x, 10.08, z + 0.06]);
      const o: Pt2[] = [[-1.4, 0], [0, 0.62], [1.4, 0]];
      crest(p, t.trim, x, 9.5, o, z, 0.24, 0.1); crest(p, t.trim, x, 9.6, o, z, 0.36, 0.08); crest(p, LEAD, x, 9.68, o, z, 0.38, 0.025);
    }
  }
  if (hood === 'arch' || hood === 'arms') {
    for (const s of [-1, 1]) { p.box(t.trim, x + s * 0.96 - 0.14, x + s * 0.96 + 0.14, 8.45, 9.2, z, z + 0.16); p.run([[x + s * 0.96 - 0.14, z + 0.1], [x + s * 0.96 + 0.14, z + 0.1]], [[0.06, 9.08], [0.1, 9.12], [0.12, 9.2], [0.2, 9.24], [0.2, 9.3], [0, 9.32]], t.trim); if (hood === 'arms') p.box(t.trim, x + s * 0.96 - 0.11, x + s * 0.96 + 0.11, 5.0, 8.45, z, z + 0.1); }
    p.box(t.trim, x - 0.86, x + 0.86, 8.7, 9.2, z, z + 0.05); if (hood === 'arch') p.box(t.wall, x - 0.62, x + 0.62, 8.8, 9.08, z + 0.05, z + 0.055);
    const o: Pt2[] = [[-1.22, 0], [-0.98, 0.02], [-0.78, 0.16], [-0.66, 0.36], [-0.46, 0.52], [-0.2, 0.6], [0.2, 0.6], [0.46, 0.52], [0.66, 0.36], [0.78, 0.16], [0.98, 0.02], [1.22, 0]];
    crest(p, t.trim, x, 9.38, smooth(o, 2), z, 0.26, 0.1); crest(p, t.trim, x, 9.48, smooth(o, 2), z, 0.38, 0.09); crest(p, LEAD, x, 9.57, smooth(o, 2), z, 0.4, 0.03);
    plate(p, hood === 'arms' ? t.trim : t.wall, [[-0.72, 9.32], [0.72, 9.32], [0.66, 9.6], [0.44, 9.86], [0.2, 9.96], [-0.2, 9.96], [-0.44, 9.86], [-0.66, 9.6]].map(([u, v]): Pt2 => [x + u, v]), z, z + 0.07);
    // corbel on which the angel with the two shields sits
    if (hood === 'arms') { plate(p, '#d9d5cb', [[-0.16, 8.72], [0.16, 8.72], [0.3, 9.06], [-0.3, 9.06]].map(([u, v]): Pt2 => [x + u, v]), z + 0.05, z + 0.3); p.box('#d9d5cb', x - 0.34, x + 0.34, 9.06, 9.12, z, z + 0.36); }
  }
  return w;
}

/** window under the main cornice: eared frame, sill over a carved ribbon */
function second(p: Part, t: Tone, x: number, z: number): Win {
  const w: Win = { x, w: 1.32, lo: 10.95, hi: 13.05 };
  sash(p, w, z - 0.16, 12.3, [2, 1], t.sash);
  frame(p, t.trim, w, z, 0.2);
  p.run([[x - 0.95, z], [x + 0.95, z]], [[0, 10.76], [0.08, 10.78], [0.1, 10.84], [0.15, 10.88], [0.16, 10.93]], t.trim);
  p.detail(0.1, () => {
    for (const s of [-1, 1] as const) { const o = smooth([[0.06, 10.66], [0.24, 10.56], [0.46, 10.64], [0.68, 10.6], [0.8, 10.7]], 4).map(([u, v]): Pt2 => [x + s * u, v]); strip(p, t.trim, o, o.map((_, i) => 0.1 - 0.004 * i), z, 0.08); volute(p, t.trim, x + s * 0.24, 10.66, z, 0.08, s, 0.08, 1.4); sprig(p, t.trim, x + s * 0.44, 10.62, z + 0.02, 0.12, 0.24, 0.07, -s * 1.7); }
    sprig(p, t.trim, x, 10.72, z + 0.04, 0.16, 0.2, 0.08, Math.PI);
  });
  return w;
}

/** window of the storey over the cornice */
function attic(p: Part, t: Tone, x: number, z: number): Win {
  const w: Win = { x, w: 1.2, lo: 16.1, hi: 17.85 };
  sash(p, w, z - 0.14, 17.25, [2, 1], t.sash);
  frame(p, t.trim, w, z, 0.2, 0);
  p.box(t.trim, x - 0.8, x + 0.8, 15.9, 16.1, z, z + 0.05); p.box(LEAD, x - 0.66, x + 0.66, 16.06, 16.09, z - 0.05, z + 0.09);
  return w;
}

/** iron grille of wavy bars in front of a window */
function grille(p: Part, w: Win, z: number) {
  p.detail(0.04, () => {
    const [l, r] = [w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1];
    for (const y of [w.lo - 0.05, (w.lo + w.hi) / 2, w.hi + 0.05]) p.box(IRON, l, r, y - 0.015, y + 0.015, z + 0.13, z + 0.16);
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const u = l + 0.04 + ((r - l - 0.08) * i) / n;
      const at = (k: number): V3 => [u + (k % 2 ? 0.036 : -0.036) * (i % 2 ? 1 : -1), w.lo - 0.08 + ((w.hi - w.lo + 0.16) * k) / 9, z + 0.15];
      for (let k = 0; k < 9; k++) p.limb(IRON, at(k), at(k + 1), 0.014, 0.014, 4);
    }
    for (const u of [l, r]) for (const y of [w.lo + 0.1, w.hi - 0.1]) p.limb(IRON, [u, y, z], [u, y, z + 0.15], 0.012, 0.012, 4);
  });
}

/** opening of the ground floor */
function ground(p: Part, t: Tone, b: Bay, z: number): Win {
  const x = b.x;
  const tablets = (w: Win) => { p.box(t.base, x - 0.17, x + 0.17, w.hi + 0.16, w.hi + 0.46, z, z + 0.09); p.box(t.base, x - 0.62, x + 0.62, w.hi + 0.2, w.hi + 0.32, z, z + 0.06); };
  if (b.low === 'gate' || b.low === 'blind') {
    const arc = (r: number, d: number, w: number, m: Mat) => p.arc(m, x, 2.34, r - w, r, z, z + d, 0, Math.PI, 28);
    arc(1.62, 0.06, 0.12, t.base);
    for (const s of [-1, 1]) { p.box(t.base, x + s * 1.72 - 0.24, x + s * 1.72 + 0.24, 0.8, 2.3, z, z + 0.05); p.run([[x + s * 1.72 - 0.24, z], [x + s * 1.72 + 0.24, z]], [[0, 2.24], [0.07, 2.27], [0.08, 2.34], [0.14, 2.38], [0.14, 2.42], [0, 2.44]], t.base); }
    p.prism(t.base, [[x - 0.12, 3.84], [x + 0.12, 3.84], [x + 0.2, 4.1], [x - 0.2, 4.1]], z, z + 0.08);
    if (b.low === 'gate') return { x, w: 3.0, lo: FOOT, hi: 3.84, arch: true };
    const w: Win = { x, w: 1.72, lo: 1.5, hi: 2.95 };
    p.pane(w, z - 0.18, t.sash, 2, 1, 0.075); p.box(t.sash, x - 0.94, x + 0.94, 2.95, 3.03, z - 0.02, z + 0.05); p.box(t.sash, x - 0.94, x + 0.94, 1.42, 1.5, z - 0.02, z + 0.05); for (const s of [-1, 1]) p.box(t.sash, x + s * 0.9 - 0.04, x + s * 0.9 + 0.04, 1.5, 2.95, z - 0.02, z + 0.05);
    return w;
  }
  if (b.low === 'door' || b.low === 'tall' || b.low === 'glass') {
    const w: Win = { x, w: b.low === 'glass' ? 1.7 : 1.2, lo: FOOT, hi: b.low === 'tall' ? 3.5 : 3.2 };
    frame(p, t.base, { ...w, lo: 0.0 }, z, 0.2, 0); tablets(w);
    if (b.low === 'glass') { p.pane({ ...w, lo: 0.04 }, z - 0.5, '#2e3335', 2, 1, 0.05, '#333d42'); p.box('#8d8a83', x - 0.85, x + 0.85, FOOT, 0.04, z - 0.5, z, true); return w; }
    p.box(t.sash, x - w.w / 2, x + w.w / 2, FOOT, w.hi, z - 0.3, z - 0.2);
    for (const s of [-1, 1]) for (const [a, c] of [[0.2, 0.9], [1.05, 2.3]]) { p.box(t.sash, x + s * w.w * 0.25 - 0.2, x + s * w.w * 0.25 + 0.2, a, c, z - 0.2, z - 0.165); p.box(t.sash, x + s * w.w * 0.25 - 0.13, x + s * w.w * 0.25 + 0.13, a + 0.08, c - 0.08, z - 0.165, z - 0.145); }
    p.pane({ x, w: w.w - 0.1, lo: 2.48, hi: w.hi - 0.06 }, z - 0.2, t.sash, 2, 1, 0.06); p.ball(GOLD, [x + 0.08, 1.1, z - 0.14], 0.03, 6);
    return w;
  }
  const w: Win = { x, w: b.low === 'bars' ? 1.25 : 1.4, lo: 1.42, hi: 3.18 };
  if (b.low === 'none') return w;
  frame(p, t.base, { ...w, lo: 1.24 }, z, 0.22, 0.06); tablets(w);
  p.pane(w, z - 0.18, t.sash, 2, 3, 0.07);
  p.box(LEAD, x - w.w / 2 - 0.12, x + w.w / 2 + 0.12, 1.36, 1.42, z - 0.05, z + 0.13);
  if (b.low === 'bars') grille(p, w, z);
  return w;
}

/** one stretch of a quiet front from x0 to x1; `mould` draws its level mouldings, off where they run on round a corner */
export function quiet(p: Part, x0: number, x1: number, bays: Bay[], t: Tone, o: { z?: number; attic?: boolean; mould?: boolean; smooth?: boolean; holes?: Win[] } = {}) {
  const { z = 0, attic: high = true, mould = true } = o;
  const low = [...bays.map((b) => ground(p, t, b, z)).filter((_, i) => bays[i].low !== 'none'), ...(o.holes ?? [])].sort((a, b) => a.x - b.x);
  const main = bays.map((b) => great(p, t, b.x, z, b.hood)).filter((_, i) => bays[i].hood !== 'none');
  const next = bays.map((b) => second(p, t, b.x, z));
  p.wall(t.base, x0, x1, FOOT, 4.2, low, z, 0.3);
  p.wall(t.wall, x0, x1, 4.2, 9.9, main, z, 0.16);
  p.wall(t.wall, x0, x1, 9.9, CORNICE, next, z, 0.16);
  if (high) p.wall(t.wall, x0, x1, CORNICE, EAVE, bays.map((b) => attic(p, t, b.x, z)), z, 0.14);
  // courses drawn into the ground floor, stone at its foot
  const gaps = bays.filter((b) => b.low !== 'none').map((b): Win => ({ x: b.x, w: b.low === 'gate' || b.low === 'blind' ? 3.6 : 1.6, lo: 0, hi: 4 })).concat((o.holes ?? []).map((h) => ({ ...h, w: 3.7, lo: 0, hi: 4 })));
  if (!o.smooth) p.detail(0.04, () => joints(p, t.joint, x0, x1, 1.18, 4.02, 0.47, z, gaps, 0.035));
  let x = x0;
  for (const h of [...low.filter((l) => l.lo < 0.3), { x: x1, w: 0, lo: 0, hi: 0 }]) {
    const e = h.x - h.w / 2;
    const n = Math.max(1, Math.round((e - x) / 1.4));
    if (e - x > 0.05) for (let i = 0; i < n; i++) { const [a, c] = [x + ((e - x) * i) / n, x + ((e - x) * (i + 1)) / n]; p.box(t.plinth, a + (i ? 0.006 : 0), c, FOOT, 1.1 - (i % 2) * 0.004, z, z + 0.05, false, 0.96 + ((i * 7) % 5) * 0.015); }
    x = h.x + h.w / 2;
  }
  if (!mould) return;
  mouldings(p, t, [[x0, z], [x1, z]], high);
}

/** belt, line under the cornice, cornice and eaves along a path; the belt can be broken by a portal */
export function mouldings(p: Part, t: Tone, path: Pt2[], high = true, belts: Pt2[][] = [path]) {
  for (const b of belts) { p.run(b, [[0, 4.06], [0.05, 4.08], [0.07, 4.16], [0.16, 4.2], [0.18, 4.28]], t.base); p.run(b, [[0.2, 4.28], [0.2, 4.3], [0, 4.4]], LEAD); }
  p.run(path, [[0, 13.62], [0.05, 13.64], [0.05, 13.74], [0.08, 13.76], [0.08, 13.86], [0.12, 13.9], [0, 13.94]], t.trim);
  p.run(path, [[0, 14.66], [0.06, 14.7], [0.1, 14.8], [0.3, 14.86], [0.32, 15], [0.38, 15.04], [0.46, 15.18], [0.5, 15.26]], t.trim); p.run(path, [[0.52, 15.24], [0.54, 15.28], [-0.25, 15.55]], LEAD);
  if (high) eaves(p, t, path);
}
/** cornice at the eaves of the top storey with its gutter */
export function eaves(p: Part, t: Tone, path: Pt2[]) {
  p.run(path, [[0, 18.36], [0.05, 18.4], [0.08, 18.5], [0.24, 18.56], [0.26, 18.7], [0.32, 18.74], [0.38, 18.86]], t.trim);
  p.run(path, [[0.38, 18.84], [0.48, 18.84], [0.56, 18.9], [0.56, 19.02], [0.48, 19.06], [0.4, 19.02], [-0.2, 19.28]], COPPER);
}
