import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { joints } from '../../heroes/eastKit';
import { leaf as blade, scroll, smooth, strip, volute } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette, shape } from '../../heroes/ringOrnament';

/**
 * Windows, pilasters and mouldings of the Old Town Hall. Measured with solved cameras in "Wien Innere Stadt Altes Rathaus 966" (GFreihalter, CC BY-SA 4.0),
 * "Antiguo ayuntamiento … DD 05" (Diego Delso, CC BY-SA 4.0) and "20250503 Altes Rathaus Vienna 01" (Flocci Nivis, CC BY-SA 4.0). Heights in metres over the pavement.
 */
export const YELLOW: Mat = '#f0dab0';
export const WHITE: Mat = '#e8e5e3';
export const STONE: Mat = '#c9c0b1';
export const PALE: Mat = '#dedbd5';
export const GREY: Mat = '#c6c4c0';
export const SASH: Mat = '#b2bcc1';
export const GOLD: Mat = 'metal#c79a35';
export const LEAD: Mat = '#8b8881';
export const IRON: Mat = '#26282a';
export const COPPER: Mat = '#7fa18c';
export const TILE: Mat = 'tile#64544a';
export const FOOT = -0.2;
/** underside of the belt, sills, architrave, top of the cornice */
export const [BELT, SILL, ARCH, TOP] = [3.95, 5.02, 13.18, 14.76];

export function plate(p: Part, m: Mat, o: Pt2[], z0: number, z1: number) {
  shape(p, m, o, z1);
  o.forEach((a, i) => { const b = o[(i + 1) % o.length]; p.quad(m, [...a, z1], [...a, z0], [...b, z0], [...b, z1], 0.92); });
}
/** turns a part in the plane of the wall */
export function turnIn(q: Part, a: number) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  for (let i = 0; i < q.pos.length; i += 3) { const [u, v] = [q.pos[i], q.pos[i + 1]]; q.pos[i] = u * c - v * s; q.pos[i + 1] = u * s + v * c; }
}
/** one acanthus leaf at (x, y) that points `a` from upright, counter-clockwise */
export function sprig(p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number, out: number, a: number) {
  const q = new Part(); blade(q, m, 0, 0, 0, w, h, out); turnIn(q, a); p.add(q, x, y, z);
}
/** left half of an outline mirrored to a whole one, from the lowest middle point outwards and up */
export const whole = (half: Pt2[], x = 0, y = 0): Pt2[] => [...half.map(([u, v]): Pt2 => [x + u, y + v]), ...[...half].reverse().filter(([u]) => u > 0.001).map(([u, v]): Pt2 => [x - u, y + v])];

/** double casements below and above a transom, in an outer frame that lies almost flush with the wall */
export function sash(p: Part, w: Win, z: number, transom: number, rows: [number, number], m: Mat = SASH) {
  const [l, r] = [w.x - w.w / 2, w.x + w.w / 2];
  for (const [a, b, c, d] of [[l - 0.02, l + 0.07, w.lo, w.hi], [r - 0.07, r + 0.02, w.lo, w.hi], [l, r, w.hi - 0.07, w.hi + 0.02], [l, r, w.lo - 0.01, w.lo + 0.06]]) p.box(m, a, b, c, d, z, z + 0.13);
  const g = { x: w.x, w: w.w - 0.14 };
  p.pane({ ...g, lo: w.lo + 0.06, hi: transom - 0.045 }, z + 0.02, m, 2, rows[0], 0.055);
  p.pane({ ...g, lo: transom + 0.045, hi: w.hi - 0.07 }, z + 0.02, m, 2, rows[1], 0.055);
  p.box(m, l, r, transom - 0.05, transom + 0.05, z, z + 0.14);
  p.detail(0.05, () => { p.box(m, l, r, transom + 0.05, transom + 0.075, z, z + 0.17); for (const y of [w.lo + 0.35, w.hi - 0.45]) p.box(m, w.x + 0.05, w.x + 0.065, y, y + 0.1, z + 0.07, z + 0.1); });
}

/** moulded frame with ears at its upper corners */
function eared(p: Part, w: Win, z: number, band: number, ear: number, drop: number) {
  const [l, r] = [w.x - w.w / 2, w.x + w.w / 2];
  for (const s of [-1, 1]) {
    const e = s < 0 ? l : r;
    const side = (a: number, b: number): [number, number] => (s > 0 ? [e + a, e + b] : [e - b, e - a]);
    p.box(YELLOW, ...side(0, band), w.lo, w.hi, z, z + 0.06);
    p.box(YELLOW, ...side(band - 0.07, band), w.lo, w.hi - drop, z + 0.06, z + 0.11);
    p.box(YELLOW, ...side(0.02, 0.06), w.lo, w.hi, z + 0.06, z + 0.09);
    p.box(YELLOW, ...side(band - 0.02, band + ear), w.hi - drop, w.hi + band, z, z + 0.06);
    p.box(YELLOW, ...side(band + ear - 0.07, band + ear), w.hi - drop, w.hi + band, z + 0.06, z + 0.11);
    p.box(YELLOW, ...side(band - 0.05, band + ear - 0.07), w.hi - drop, w.hi - drop + 0.06, z + 0.06, z + 0.11);
    // drops under the ears
    p.detail(0.05, () => { for (let i = 0; i < 3; i++) { const [a, b] = side(band + 0.02 + i * 0.045, band + 0.05 + i * 0.045); p.box(YELLOW, a, b, w.hi - drop - 0.07, w.hi - drop, z + 0.02, z + 0.06); } });
  }
  p.box(YELLOW, l, r, w.hi, w.hi + band, z, z + 0.06);
  p.box(YELLOW, l - band - ear, r + band + ear, w.hi + band - 0.07, w.hi + band, z + 0.06, z + 0.11);
  p.box(YELLOW, l - 0.02, r + 0.02, w.hi + 0.02, w.hi + 0.06, z + 0.06, z + 0.09);
}

export type Hood = 'arch' | 'eagle' | 'flat' | 'arms';
const HIGH = { lo: 5.2, hi: 8.2 };
/** window of the main storey with its sill, apron and hood */
export function tall(p: Part, x: number, z: number, hood: Hood, white = false): Win {
  const w: Win = { x, w: 1.42, ...HIGH };
  sash(p, w, z - 0.14, 6.72, [2, 2]);
  eared(p, w, z, 0.3, hood === 'flat' ? 0.0 : 0.09, 0.42);
  // sill, on the arms' axis it lies over the crown of the door
  const e = hood === 'arms' ? 1.12 : 1.28;
  p.run([[x - e, z], [x + e, z]], [[0, 4.9], [0.08, 4.92], [0.1, 4.98], [0.2, 5.02], [0.24, 5.1]], YELLOW);
  p.box(LEAD, x - e - 0.24, x + e + 0.24, 5.1, 5.125, z, z + 0.27);
  p.box(YELLOW, x - 0.74, x + 0.74, 5.12, 5.2, z - 0.1, z + 0.06);
  if (hood !== 'arms') apron(p, x, z, white);
  if (hood === 'arch') archHood(p, x, z);
  if (hood === 'eagle') eagleHood(p, x, z);
  if (hood === 'flat') {
    p.box(YELLOW, x - 0.95, x + 0.95, 8.5, 8.82, z, z + 0.05);
    p.run([[x - 1.02, z], [x + 1.02, z]], [[0.05, 8.8], [0.1, 8.84], [0.14, 8.94], [0.3, 8.98], [0.32, 9.08], [0.36, 9.12]], YELLOW);
    p.box(LEAD, x - 1.4, x + 1.4, 9.12, 9.145, z, z + 0.4);
  }
  return w;
}

/** field under the sill: its sides flare towards the foot */
function apron(p: Part, x: number, z: number, white: boolean) {
  const flare = (h: number, g: number): Pt2[] => whole(smooth([[0, 4.3], [h + 0.1, 4.3], [h + 0.04, 4.42], [h, 4.62], [h, 4.88], [0, 4.88]], 3).map(([u, v]): Pt2 => [Math.max(0, u - (u > 0.01 ? g : 0)), 4.59 + (v - 4.59) * (1 - g * 1.5)]), x);
  plate(p, YELLOW, flare(1.08, 0), z, z + 0.09);
  p.detail(0.08, () => plate(p, white ? WHITE : YELLOW, flare(white ? 0.92 : 1.02, 0.09), z + 0.09, z + 0.105));
}

const ends = (p: Part, x: number, y0: number, y1: number, z: number, u: number, d = 0.3) => {
  // leafy consoles that carry the ends of a hood
  for (const s of [-1, 1]) { scroll(p, YELLOW, x + s * u, y0, y1, z, d, 0.3); p.detail(0.08, () => { for (const a of [-0.35, 0, 0.35]) sprig(p, YELLOW, x + s * u + a * 0.2, y0 + 0.08, z + d * 0.45, 0.13, y1 - y0 - 0.12, 0.1, -a); }); }
};

/** hood that swings up to a flat arch, a shell with waves under it */
function archHood(p: Part, x: number, z: number) {
  const o: Pt2[] = [[-1.24, 0], [-0.82, 0], [-0.74, 0.05], ...Array.from({ length: 13 }, (_, i): Pt2 => { const a = Math.PI * (0.84 - (0.68 * i) / 12); return [Math.cos(a) * 0.8, 0.06 + (Math.sin(a) - Math.sin(Math.PI * 0.16)) * 0.86]; }), [0.74, 0.05], [0.82, 0], [1.24, 0]];
  crest(p, YELLOW, x, 8.8, o, z, 0.22, 0.09, YELLOW);
  crest(p, YELLOW, x, 8.88, o, z, 0.34, 0.1);
  crest(p, YELLOW, x, 8.97, o, z, 0.4, 0.05);
  crest(p, LEAD, x, 9.02, o, z, 0.42, 0.025);
  ends(p, x, 8.48, 8.8, z, 0.98, 0.24);
  p.ball(GREY, [x, 8.88, z + 0.05], [0.4, 0.22, 0.1], 12);
  p.detail(0.1, () => {
    for (let i = -4; i <= 4; i++) sprig(p, GREY, x + i * 0.02, 8.78, z + 0.08, 0.13, 0.36 - Math.abs(i) * 0.012, 0.1, -i * 0.33);
    for (const s of [-1, 1] as const) { volute(p, GREY, x + s * 0.42, 8.92, z + 0.02, 0.13, s, 0.12, 1.6); volute(p, GREY, x + s * 0.3, 8.68, z + 0.02, 0.1, s === 1 ? -1 : 1, 0.12, 1.5); const w = smooth([[0.1, 8.62], [0.3, 8.58], [0.48, 8.66], [0.62, 8.8]], 4).map(([u, v]): Pt2 => [x + s * u, v]); strip(p, GREY, w, w.map(() => 0.07), z + 0.02, 0.1); }
    p.ball(GREY, [x, 8.8, z + 0.16], [0.1, 0.08, 0.07], 7);
  });
}

/** hood that sags between raised ends, leafwork in the dip and a gilt eagle on a globe over it */
function eagleHood(p: Part, x: number, z: number) {
  const o: Pt2[] = smooth([[-1.32, 0.36], [-0.8, 0.36], [-0.55, 0.26], [-0.3, 0.06], [0, 0], [0.3, 0.06], [0.55, 0.26], [0.8, 0.36], [1.32, 0.36]], 3);
  crest(p, YELLOW, x, 8.66, o, z, 0.2, 0.09, YELLOW);
  crest(p, YELLOW, x, 8.75, o, z, 0.32, 0.1);
  crest(p, YELLOW, x, 8.84, o, z, 0.4, 0.05);
  crest(p, LEAD, x, 8.89, o, z, 0.42, 0.025);
  p.box(YELLOW, x - 1.1, x + 1.1, 8.48, 8.6, z, z + 0.05);
  ends(p, x, 8.6, 8.98, z, 0.98, 0.24);
  p.detail(0.12, () => {
    for (const [a, h] of [[0, 0.4], [0.5, 0.36], [-0.5, 0.36], [1, 0.32], [-1, 0.32]]) sprig(p, GREY, x, 8.92, z + 0.36, 0.16, h, 0.08, Math.PI + a);
    for (const s of [-1, 1] as const) { volute(p, GREY, x + s * 0.34, 8.86, z + 0.34, 0.14, s, 0.12, 1.7); volute(p, GREY, x + s * 0.2, 8.62, z + 0.3, 0.09, s, 0.1, 1.5); const w = smooth([[0.44, 8.98], [0.6, 9.08], [0.72, 9.0]], 4).map(([u, v]): Pt2 => [x + s * u, v]); strip(p, GREY, w, w.map(() => 0.06), z + 0.34, 0.1); }
  });
  eagle(p, x, 8.92, z + 0.36);
}

/** eagle that lands on a globe: wings spread 2.2 m, long quills in two rows */
function eagle(p: Part, x: number, y: number, z: number) {
  p.ball(GOLD, [x, y + 0.12, z], 0.13, 10);
  p.ball(GOLD, [x, y + 0.42, z + 0.03], [0.14, 0.2, 0.13], 10);
  p.limb(GOLD, [x, y + 0.52, z + 0.05], [x - 0.02, y + 0.72, z + 0.13], 0.1, 0.06, 8);
  p.ball(GOLD, [x - 0.03, y + 0.75, z + 0.16], [0.07, 0.065, 0.08], 8);
  p.limb(GOLD, [x - 0.05, y + 0.75, z + 0.22], [x - 0.08, y + 0.7, z + 0.28], 0.026, 0.006, 5);
  for (const s of [-1, 1]) {
    p.limb(GOLD, [x + s * 0.06, y + 0.34, z + 0.05], [x + s * 0.07, y + 0.2, z + 0.06], 0.06, 0.03, 6);
    // the arm rises a little and falls again towards the tip
    const arm = (t: number): V3 => [x + s * (0.1 + t * 0.98), y + 0.52 + 0.2 * Math.sin(Math.min(1, t * 1.25) * 2.3) - 0.16 * t * t, z + 0.02 - 0.05 * t];
    p.curve(() => { for (let i = 0; i < 6; i++) p.limb(GOLD, arm(i / 6), arm((i + 1) / 6), 0.075 - i * 0.009, 0.067 - i * 0.009, 7); });
    p.detail(0.07, () => {
      for (let i = 0; i < 13; i++) {
        const t = i / 12; const o = arm(t); const a = -1.75 + t * 1.45; const l = 0.3 + 0.16 * Math.sin(t * 2.6);
        p.limb(GOLD, o, [o[0] + s * Math.cos(a) * l, o[1] + Math.sin(a) * l, z - 0.03], 0.045, 0.014, 5);
        if (i < 11) p.limb(GOLD, [o[0], o[1], o[2] + 0.035], [o[0] + s * Math.cos(a) * l * 0.5, o[1] + Math.sin(a) * l * 0.5, z + 0.03], 0.042, 0.02, 5);
      }
      for (let i = 0; i < 3; i++) p.limb(GOLD, [x + s * i * 0.04, y + 0.3, z - 0.05], [x + s * i * 0.07, y + 0.06, z - 0.08], 0.04, 0.02, 5);
    });
  }
}

/** window of the upper storey, its head at the architrave */
export function upper(p: Part, x: number, z: number): Win {
  const w: Win = { x, w: 1.36, lo: 10.62, hi: 12.8 };
  sash(p, w, z - 0.14, 12.08, [2, 1]);
  eared(p, w, z, 0.28, 0.1, 0.3);
  p.run([[x - 0.98, z], [x + 0.98, z]], [[0, 10.42], [0.06, 10.44], [0.08, 10.5], [0.16, 10.54], [0.18, 10.6]], YELLOW);
  p.box(LEAD, x - 1.17, x + 1.17, 10.6, 10.62, z, z + 0.21);
  for (const s of [-1, 1]) { p.box(YELLOW, x + s * 0.86 - 0.16, x + s * 0.86 + 0.16, 10.24, 10.44, z, z + 0.07); p.box(YELLOW, x + s * 0.86 - 0.19, x + s * 0.86 + 0.19, 10.2, 10.26, z, z + 0.1); }
  return w;
}

/** giant pilaster over a leafy corbel, with a scroll capital */
export function giant(p: Part, x: number, z: number, w = 0.95, corbel = true) {
  p.box(YELLOW, x - w / 2, x + w / 2, 5.4, 12.5, z, z + 0.07);
  p.box(YELLOW, x - w / 2 + 0.14, x + w / 2 - 0.14, 5.4, 12.5, z + 0.07, z + 0.1);
  p.run([[x - w / 2, z], [x + w / 2, z]], [[0.16, 5.0], [0.16, 5.12], [0.19, 5.14], [0.2, 5.2], [0.16, 5.24], [0.13, 5.28], [0.15, 5.32], [0.1, 5.4]], YELLOW);
  p.box(YELLOW, x - w / 2 - 0.16, x + w / 2 + 0.16, 4.92, 5.02, z, z + 0.24);
  capital(p, x, 12.84, z, w);
  if (!corbel) return;
  // corbel (Commons "Altes Rathaus 968"): four fluted straps that part upwards, the outer ones rolled out over the edge, the inner ones in to a cone; vine leaves between
  p.box(YELLOW, x - 0.6, x + 0.6, 4.86, 4.95, z, z + 0.32); p.box(LEAD, x - 0.66, x + 0.66, 4.95, 4.97, z, z + 0.36);
  p.prism(YELLOW, [[x - 0.3, 4.26], [x + 0.3, 4.26], [x + 0.56, 4.86], [x - 0.56, 4.86]], z, z + 0.07);
  for (const s of [-1, 1] as const) {
    const strap = (o: Pt2[], w: number, d: number) => { const c = smooth(o, 4).map(([u, v]): Pt2 => [x + s * u, v]); strip(p, YELLOW, c, c.map((_, i) => w * (0.8 + 0.35 * (i / c.length))), z, d); };
    strap([[0.27, 4.26], [0.3, 4.42], [0.42, 4.62], [0.62, 4.8]], 0.14, 0.24);
    strap([[0.17, 4.26], [0.19, 4.42], [0.28, 4.6], [0.4, 4.72]], 0.1, 0.17);
    strap([[0.07, 4.26], [0.08, 4.45], [0.16, 4.64], [0.22, 4.8]], 0.12, 0.22);
    volute(p, YELLOW, x + s * 0.64, 4.74, z, 0.1, s, 0.32, 1.6);
    volute(p, YELLOW, x + s * 0.12, 4.75, z, 0.08, s === 1 ? -1 : 1, 0.28, 1.6);
  }
  p.detail(0.1, () => {
    for (const s of [-1, 1]) { for (const [u, h, a] of [[0.27, 0.22, 0], [0.36, 0.22, -0.3], [0.46, 0.2, -0.5]]) sprig(p, YELLOW, x + s * u, 4.84, z + 0.2, 0.13, h, 0.09, Math.PI + s * a); for (const u of [0.08, 0.16, 0.24, 0.31]) p.ball(YELLOW, [x + s * u, 4.27, z + 0.16], [0.045, 0.035, 0.05], 6); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < (j === 3 ? 1 : 3); i++) p.ball(YELLOW, [x + (i - (j === 3 ? 0 : 1)) * 0.03, 4.6 - j * 0.035, z + 0.2 + (i === 1 ? 0.02 : 0)], 0.026, 5);
  });
}

/** grey capital: slab with hollowed edge, large scrolls at the corners, a cloth of leaves and fruit between them */
function capital(p: Part, x: number, y: number, z: number, w: number) {
  const h = w / 2;
  p.run([[x - h - 0.1, z], [x + h + 0.1, z]], [[0.1, y + 0.2], [0.16, y + 0.22], [0.18, y + 0.29], [0.24, y + 0.31], [0.24, y + 0.34]], GREY);
  p.box(GREY, x - h, x + h, y - 0.34, y + 0.2, z, z + 0.12);
  p.box(GREY, x - h - 0.02, x + h + 0.02, y - 0.4, y - 0.34, z, z + 0.14);
  for (const s of [-1, 1] as const) { volute(p, GREY, x + s * (h - 0.02), y + 0.05, z + 0.06, 0.19, s, 0.2, 1.9); if (w > 0.7) volute(p, GREY, x + s * 0.14, y + 0.09, z + 0.1, 0.11, s === 1 ? -1 : 1, 0.12, 1.5); }
  p.detail(0.09, () => { festoon(p, GREY, x - h + 0.12, x + h - 0.12, y - 0.02, z + 0.17, 0.24, 0.075); for (const s of [-1, 1]) sprig(p, GREY, x + s * (h - 0.06), y - 0.1, z + 0.12, 0.16, 0.24, 0.1, Math.PI); for (const u of [-0.2, 0, 0.2]) sprig(p, GREY, x + u * w, y - 0.36, z + 0.1, 0.2, 0.26, 0.08, 0); });
}

/** pair of fluted brackets in the frieze over a pilaster */
export function pair(p: Part, x: number, z: number, one = false) {
  for (const s of one ? [0] : [-1, 1]) {
    const u = x + s * 0.27;
    scroll(p, YELLOW, u, 13.5, 14.2, z, 0.36, 0.25);
    p.detail(0.05, () => { for (const k of [-0.07, 0, 0.07]) p.box(YELLOW, u + k - 0.018, u + k + 0.018, 13.56, 13.86, z + 0.06, z + 0.15); p.box(YELLOW, u - 0.14, u + 0.14, 13.88, 13.93, z, z + 0.24); for (const k of [-0.08, 0, 0.08]) p.ball(YELLOW, [u + k, 13.47, z + 0.07], [0.03, 0.045, 0.03], 5); });
  }
}
/** wheel between two scrolls with branches, in the frieze over a window; every other wheel whirls */
export function wheel(p: Part, x: number, z: number, whirl: boolean) {
  p.arc(YELLOW, x, 13.8, 0.25, 0.33, z, z + 0.14, 0, Math.PI * 2, 24);
  p.arc(YELLOW, x, 13.8, 0, 0.25, z, z + 0.04, 0, Math.PI * 2, 18);
  p.detail(0.06, () => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.2;
      if (whirl) { const o = smooth([[0.05, 0], [0.13, 0.05], [0.23, 0.02]], 3).map(([u, v]): Pt2 => [x + u * Math.cos(a) - v * Math.sin(a), 13.8 + u * Math.sin(a) + v * Math.cos(a)]); strip(p, YELLOW, o, o.map((_, k) => 0.05 + k * 0.008), z + 0.03, 0.08); }
      else leaf(p, YELLOW, [x, 13.8], [x + Math.cos(a) * 0.25, 13.8 + Math.sin(a) * 0.25], 0.12, z + 0.04, 0.07, 0, true);
    }
    p.ball(YELLOW, [x, 13.8, z + 0.08], [0.06, 0.06, 0.05], 7);
  });
  for (const s of [-1, 1] as const) {
    scroll(p, YELLOW, x + s * 0.56, 13.48, 14.2, z, 0.36, 0.28);
    p.detail(0.09, () => {
      const o = smooth([[0.62, 13.5], [0.84, 13.46], [1.05, 13.56], [1.24, 13.76]], 4).map(([u, v]): Pt2 => [x + s * u, v]);
      strip(p, YELLOW, o, o.map((_, k) => 0.07 - k * 0.003), z, 0.06);
      volute(p, YELLOW, x + s * 0.44, 13.52, z, 0.1, s === 1 ? -1 : 1, 0.12, 1.4);
      for (const [a, b, c, d] of [[0.78, 13.47, 0.92, 13.72], [0.95, 13.52, 1.2, 13.5], [1.02, 13.56, 1.06, 13.82], [1.2, 13.72, 1.4, 13.86], [1.14, 13.64, 1.38, 13.66]]) leaf(p, YELLOW, [x + s * a, b], [x + s * c, d], 0.13, z + 0.02, 0.06, 0.03 * s, true);
    });
  }
}

/** opening of the ground floor in its stepped frame; a fluted console or wedge as keystone, scrolled ears in the portal bays */
export type Shop = 'window' | 'door' | 'bar' | 'office';
export function shop(p: Part, x: number, z: number, kind: Shop, ears = false): Win {
  const w: Win = { x, w: 1.62, lo: kind === 'window' ? 1.12 : FOOT, hi: 3.14 };
  const [l, r] = [x - 0.81, x + 0.81];
  for (const s of [-1, 1]) {
    const e = s < 0 ? l : r;
    const side = (a: number, b: number): [number, number] => (s > 0 ? [e + a, e + b] : [e - b, e - a]);
    p.box(YELLOW, ...side(0, 0.32), 0.28, 3.14, z, z + 0.08);
    p.box(STONE, ...side(0, 0.36), FOOT, 0.28, z, z + 0.12);
    p.box(YELLOW, ...side(0.03, 0.08), 0.28, 3.14, z + 0.08, z + 0.1);
    if (ears) {
      const o = smooth([[0.32, 2.3], [0.34, 2.75], [0.52, 3.15], [0.56, 3.4], [0.46, 3.54], [0.3, 3.62], [0.16, 3.8]], 3).map(([u, v]): Pt2 => [e + s * u, v]);
      plate(p, YELLOW, s > 0 ? [[e, 2.3], ...o, [e, 3.8]] : [[e, 2.3], [e, 3.8], ...[...o].reverse()], z, z + 0.07);
      strip(p, YELLOW, o, o.map(() => 0.06), z + 0.05, 0.07);
      p.arc(YELLOW, e + s * 0.36, 3.38, 0.09, 0.13, z + 0.07, z + 0.11, 0, Math.PI * 2, 16); p.ball(YELLOW, [e + s * 0.36, 3.38, z + 0.08], [0.05, 0.05, 0.03], 7);
    } else { p.box(YELLOW, ...side(0.2, 0.48), 2.86, 3.72, z, z + 0.06); p.box(YELLOW, ...side(0.42, 0.48), 2.86, 3.72, z + 0.06, z + 0.09); }
  }
  p.box(YELLOW, l, r, 3.14, ears ? 3.8 : 3.72, z, z + 0.08);
  p.box(YELLOW, l - 0.02, r + 0.02, 3.17, 3.22, z + 0.08, z + 0.1);
  if (ears) { scroll(p, YELLOW, x, 3.2, 3.95, z + 0.08, 0.26, 0.42); p.detail(0.05, () => { for (let i = 0; i < 5; i++) p.box(YELLOW, x - 0.17 + i * 0.075, x - 0.13 + i * 0.075, 3.24, 3.6, z + 0.1, z + 0.22); }); }
  else for (const [a, b, c, d, e] of [[-0.62, -0.3, -0.74, -0.34, 0.1], [-0.28, 0.28, -0.36, 0.36, 0.2], [0.3, 0.62, 0.34, 0.74, 0.1]]) p.prism(YELLOW, [[x + a, 3.16], [x + b, 3.16], [x + d, 3.95], [x + c, 3.95]], z + 0.02, z + 0.04 + e);
  if (kind === 'window') {
    p.box(LEAD, l - 0.04, r + 0.04, 1.08, 1.13, z - 0.1, z + 0.13);
    p.box(STONE, l + 0.06, r - 0.06, 0.3, 0.98, z, z + 0.05); p.box(YELLOW, l, r, FOOT, 0.26, z, z + 0.06);
    p.detail(0.05, () => { for (const [a, b, c, d] of [[l + 0.14, r - 0.14, 0.36, 0.4], [l + 0.14, r - 0.14, 0.88, 0.92], [l + 0.14, l + 0.18, 0.4, 0.88], [r - 0.18, r - 0.14, 0.4, 0.88]]) p.box(STONE, a, b, c, d, z + 0.05, z + 0.075); });
    p.pane({ x, w: 1.62, lo: 1.13, hi: 2.6 }, z - 0.2, SASH, 1, 1, 0.07); p.pane({ x, w: 1.62, lo: 2.66, hi: 3.14 }, z - 0.2, SASH, 1, 1, 0.06); p.box(SASH, l, r, 2.58, 2.68, z - 0.2, z - 0.1);
  } else {
    const m = kind === 'office' ? '#5d6a68' : '#33383a';
    p.box('#a5a096', l, r, FOOT - 0.1, 0.03, z - 0.4, z + 0.04, true);
    p.pane({ x, w: 1.62, lo: 0.03, hi: 3.14 }, z - 0.24, m, kind === 'bar' ? 2 : 1, 1, 0.055, kind === 'office' ? '#4d6664' : '#2f3a3f');
    if (kind !== 'bar') { p.box(m, l, r, 2.4, 2.45, z - 0.24, z - 0.19); p.box(m, x + 0.02, x + 0.05, 0.03, 2.4, z - 0.24, z - 0.2); }
    for (const s of [-1, 1]) p.detail(0.03, () => { p.limb('metal#b8bbbd', [x + s * 0.12, 0.5, z - 0.13], [x + s * 0.12, 2.0, z - 0.13], 0.016, 0.016, 6); for (const y of [0.62, 1.88]) p.limb('metal#b8bbbd', [x + s * 0.12, y, z - 0.21], [x + s * 0.12, y, z - 0.13], 0.012, 0.012, 5); });
  }
  return w;
}

/** yellow ground floor in courses over worn stone slabs */
export function banded(p: Part, x0: number, x1: number, z: number, holes: Win[], solid: Array<[number, number]> = []) {
  p.wall(YELLOW, x0, x1, FOOT, SILL, holes, z, 0.36);
  const blocks: Win[] = [...holes.map((h): Win => ({ x: h.x, w: 2.36, lo: FOOT, hi: 4 })), ...solid.map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: FOOT, hi: 4 }))].sort((a, b) => a.x - b.x);
  p.courses(YELLOW, x0, x1, 1.16, BELT, z, 0.045, 0.465, blocks, 0, 0.05);
  p.detail(0.05, () => joints(p, '#b7a274', x0, x1, 1.135, BELT - 0.025, 0.465, z, blocks.map((b) => ({ ...b, w: b.w - 0.4, lo: 0, hi: 3.8 })), 0.05));
  let x = x0;
  const tones: Mat[] = ['#c9c0b1', '#c2bbb0', '#cfc7ba', '#c6bba9'];
  for (const b of [...blocks, { x: x1, w: 0, lo: 0, hi: 0 }]) {
    const e = b.x - b.w / 2;
    const n = Math.max(1, Math.round((e - x) / 1.15));
    if (e - x > 0.05) for (let i = 0; i < n; i++) { const [a, c] = [x + ((e - x) * i) / n, x + ((e - x) * (i + 1)) / n]; p.box(tones[(i * 3 + Math.round(x * 7)) & 3], a + (i ? 0.006 : 0), c, FOOT, 1.13, z, z + 0.06); }
    if (e - x > 0.05) p.box(STONE, x, e, 1.13, 1.17, z, z + 0.05);
    x = b.x + b.w / 2;
  }
}

export const beltOf = (p: Part, pts: Pt2[]) => {
  p.run(pts, [[0.045, 3.94], [0.07, 3.98], [0.08, 4.04], [0.17, 4.08], [0.2, 4.14], [0.24, 4.16], [0.26, 4.2]], YELLOW);
  p.run(pts, [[0.28, 4.2], [0.28, 4.22], [0, 4.3]], LEAD);
};
export const sillLine = (p: Part, pts: Pt2[]) => p.run(pts, [[0, 4.92], [0.05, 4.94], [0.07, 5.0], [0.11, 5.03], [0.11, 5.07], [0, 5.12]], YELLOW);
export const corniceOf = (p: Part, pts: Pt2[]) => {
  p.run(pts, [[0, ARCH], [0.05, 13.2], [0.05, 13.27], [0.09, 13.29], [0.09, 13.36], [0.15, 13.4], [0.17, 13.46], [0, 13.5]], YELLOW);
  p.run(pts, [[0, 14.14], [0.06, 14.18], [0.1, 14.27], [0.44, 14.3], [0.44, 14.33], [0.47, 14.35], [0.47, 14.46], [0.53, 14.5], [0.62, 14.62], [0.68, 14.7], [0.7, 14.72], [0.7, TOP]], YELLOW);
  // sheet over the edge, round gutter, sheet up to the tiles
  p.run(pts, [[0.72, TOP - 0.02], [0.76, TOP], [0.74, 14.86], [0.82, 14.84], [0.9, 14.88], [0.92, 14.98], [0.86, 15.06], [0.76, 15.06], [0.7, 15.02], [-0.25, 15.36]], COPPER);
};
export { mask, rosette };
