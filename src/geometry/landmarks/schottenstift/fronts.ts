import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { joints } from '../../heroes/eastKit';
import { mask } from '../../heroes/ringOrnament';
import { volute } from '../../heroes/palaceKit';
import { bars, belt, doors, lantern, light, middles, mould, pipe, row, type Look } from './kit';

/** Fronts of the Schottenhof. Heights and bays read off photographs of the Freyung and Schottengasse fronts, scaled to the eaves of the city's model. */

export const C = { wall: '#d8cfb2', low: '#cfc6a9', trim: '#e2dac0', deep: '#a39a80', sash: '#efece2', dark: '#55534a', plinth: 'ashlar#a9a294', tin: 'metal#9ba19f', wood: '#6b4630', gate: '#4a4038', leaf: '#ded6bd', joint: '#b3aa8f' };
/** levels: string course under the main floor, eaves */
export const Y = { foot: -1.2, belt: 9.3, main: 10.25, eave: 23.1 };
const MEZZ: Pt2 = [6.35, 8.5];
const MAIN: Pt2 = [11.4, 13.8];
const NEXT: Pt2 = [15.7, 17.75];
const LAST: Pt2 = [19.45, 21.1];
const casement: Look = { frame: C.trim, sash: C.sash, w: 0, deep: 0.13, sill: 0, bar: 0.07 };

/** half-round field over a main window: a shell between scrolls in a moulded arch */
function lunette(p: Part, x: number, w: number) {
  const r = w / 2 + 0.02;
  p.flat(C.wall, x - r, x + r, MAIN[1], MAIN[1] + r, -0.05);
  p.arc(C.trim, x, MAIN[1] + 0.12, r - 0.02, r + 0.14, 0, 0.07);
  p.box(C.trim, x - r - 0.14, x + r + 0.14, MAIN[1], MAIN[1] + 0.14, -0.1, 0.09);
  p.arc(C.leaf, x, MAIN[1] + 0.12, 0, r - 0.02, -0.1, -0.01);
  p.detail(0.1, () => {
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * (i + 0.5)) / 7;
      const l = r * (i % 2 ? 0.86 : 0.74);
      p.limb(C.leaf, [x + Math.cos(a) * 0.12, MAIN[1] + 0.2 + Math.sin(a) * 0.1, 0.01], [x + Math.cos(a) * l * 0.94, MAIN[1] + 0.16 + Math.sin(a) * l * 0.94, 0.03], 0.05, 0.085, 4);
    }
    for (const s of [-1, 1] as const) volute(p, C.leaf, x + s * r * 0.46, MAIN[1] + 0.27, 0, 0.12, s, 0.07, 1.3);
    p.ball(C.leaf, [x, MAIN[1] + 0.28, 0.03], [0.12, 0.13, 0.08], 6);
  });
}
/** panel with a sprig between two scrolls */
function sprig(p: Part, x: number, y: number, w: number, h: number, z = 0) {
  p.box(C.leaf, x - w / 2, x + w / 2, y, y + h, z, z + 0.025);
  p.detail(0.1, () => {
    for (const s of [-1, 1] as const) {
      volute(p, C.leaf, x + s * w * 0.2, y + h * 0.55, z + 0.02, h * 0.3, s, 0.06, 1.4);
      volute(p, C.leaf, x + s * w * 0.39, y + h * 0.42, z + 0.02, h * 0.22, -s as 1 | -1, 0.05, 1.2);
    }
    p.ball(C.leaf, [x, y + h / 2, z + 0.03], [0.09, h * 0.32, 0.05], 6);
  });
}
/** sill on two small brackets */
function sill(p: Part, o: Win, z = 0, brackets = true) {
  mould(p, C.trim, o.x - o.w / 2 - 0.22, o.x + o.w / 2 + 0.22, [[0, o.lo - 0.2], [0.1, o.lo - 0.17], [0.2, o.lo - 0.1], [0.2, o.lo - 0.02], [-0.1, o.lo + 0.01]], z);
  if (brackets) for (const s of [-1, 1]) p.prism(C.trim, [[o.x + s * (o.w / 2 + 0.06) - 0.07, o.lo - 0.42], [o.x + s * (o.w / 2 + 0.06) + 0.07, o.lo - 0.42], [o.x + s * (o.w / 2 + 0.06) + 0.09, o.lo - 0.18], [o.x + s * (o.w / 2 + 0.06) - 0.09, o.lo - 0.18]], z, z + 0.13);
}

/** belt over the banded storeys; three grooved tongues hang from it over every pier where `grooves` lists them */
function girdle(p: Part, x0: number, x1: number, grooves: number[]) {
  p.box(C.trim, x0, x1, Y.belt, Y.main - 0.3, 0, 0.05);
  mould(p, C.trim, x0, x1, [[0.05, Y.main - 0.34], [0.12, Y.main - 0.3], [0.16, Y.main - 0.2], [0.46, Y.main - 0.17], [0.46, Y.main - 0.02], [0.52, Y.main + 0.02], [0.52, Y.main + 0.08], [0, Y.main + 0.13]]);
  mould(p, C.trim, x0, x1, [[0.05, Y.belt - 0.02], [0.1, Y.belt], [0.1, Y.belt + 0.1], [0.05, Y.belt + 0.13]]);
  p.detail(0.09, () => { for (const x of grooves) for (const d of [-0.2, 0, 0.2]) { p.box(C.trim, x + d - 0.065, x + d + 0.065, Y.belt + 0.14, Y.main - 0.34, 0.05, 0.11); p.box(C.trim, x + d - 0.05, x + d + 0.05, Y.belt + 0.02, Y.belt + 0.1, 0.1, 0.14); } });
  p.quad(C.tin, [x0, Y.main + 0.09, 0.53], [x1, Y.main + 0.09, 0.53], [x1, Y.main + 0.16, 0], [x0, Y.main + 0.16, 0]);
}
/** main cornice with small roses in its frieze and the sheet metal that covers it */
export function eaves(p: Part, x0: number, x1: number, z = 0, roses: number[] = [], out = 0.95) {
  const y = Y.eave;
  p.box(C.wall, x0, x1, 21.75, y - 0.4, z - 0.1, z);
  mould(p, C.trim, x0, x1, belt(21.62, 21.8, 0.09), z);
  for (const x of roses) { p.ball(C.leaf, [x, 22.28, z], [0.14, 0.14, 0.07], 8); p.ball(C.leaf, [x, 22.28, z + 0.06], 0.05, 5); }
  mould(p, C.trim, x0, x1, [[0, y - 0.55], [0.08, y - 0.53], [0.1, y - 0.42], [0.2, y - 0.36], [0.24, y - 0.3], [out - 0.12, y - 0.27], [out - 0.12, y - 0.1], [out - 0.06, y - 0.05], [out, y + 0.05], [out, y + 0.1], [0, y + 0.12]], z);
  p.quad(C.tin, [x0, y + 0.11, z + out + 0.02], [x1, y + 0.11, z + out + 0.02], [x1, y + 0.3, z - 0.35], [x0, y + 0.3, z - 0.35]);
  p.quad(C.tin, [x0, y + 0.02, z + out + 0.02], [x1, y + 0.02, z + out + 0.02], [x1, y + 0.11, z + out + 0.02], [x0, y + 0.11, z + out + 0.02]);
}

/** shallow gable over a middle part from x0 to x1: raking cornice with dentils before a plain field */
export function gable(p: Part, x0: number, x1: number, rise: number, z = 0) {
  const [m, y, out] = [(x0 + x1) / 2, Y.eave + 0.1, 0.92];
  const h = (x: number) => y + rise * (1 - Math.abs(x - m) / ((x1 - x0) / 2));
  p.tri(C.wall, [x0, y, z], [x1, y, z], [m, y + rise, z]);
  for (const s of [-1, 1]) {
    const a = s < 0 ? x0 - 0.75 : x1 + 0.75;
    const at = (x: number, d: number, k: number): [number, number, number] => [x, h(x) + d, z + k];
    // steps of the raking cornice, bottom to top, each [height over the slope, reach]
    const steps: Pt2[] = [[-0.62, 0], [-0.58, 0.1], [-0.44, 0.12], [-0.4, 0.24], [-0.34, out - 0.15], [-0.14, out - 0.15], [-0.08, out], [0.06, out], [0.12, 0]];
    for (let i = 0; i + 1 < steps.length; i++) {
      const [[d0, k0], [d1, k1]] = [steps[i], steps[i + 1]];
      if (s < 0) p.quad(C.trim, at(a, d0, k0), at(m, d0, k0), at(m, d1, k1), at(a, d1, k1));
      else p.quad(C.trim, at(m, d0, k0), at(a, d0, k0), at(a, d1, k1), at(m, d1, k1));
    }
    if (s < 0) p.quad(C.tin, at(a, 0.09, out + 0.03), at(m, 0.09, out + 0.03), at(m, 0.2, -0.6), at(a, 0.2, -0.6));
    else p.quad(C.tin, at(m, 0.09, out + 0.03), at(a, 0.09, out + 0.03), at(a, 0.2, -0.6), at(m, 0.2, -0.6));
    const n = Math.floor((Math.abs(a - m) - 1) / 0.34);
    p.detail(0.12, () => { for (let i = 0; i < n; i++) { const x = m + s * (0.2 + i * 0.34); p.prism(C.trim, [[x - 0.09, h(x - 0.09) - 0.56], [x + 0.09, h(x + 0.09) - 0.56], [x + 0.09, h(x + 0.09) - 0.4], [x - 0.09, h(x - 0.09) - 0.4]], z + 0.05, z + 0.24); } });
  }
}

/** arms of the abbey under a mitre and crozier, held by two kneeling angels */
function arms(p: Part, x: number, y: number, z: number) {
  const m = '#cfc7ae';
  const shield: Pt2[] = [[0, 0], [0.55, 0.35], [0.72, 0.85], [0.66, 1.55], [-0.66, 1.55], [-0.72, 0.85], [-0.55, 0.35]];
  p.prism(m, shield.map(([a, b]): Pt2 => [x + a, y + b]), z, z + 0.2);
  p.prism(C.leaf, shield.map(([a, b]): Pt2 => [x + a * 0.84, y + 0.13 + b * 0.84]), z + 0.2, z + 0.26);
  p.box(m, x - 0.03, x + 0.03, y + 0.2, y + 1.4, z + 0.26, z + 0.3);
  p.box(m, x - 0.58, x + 0.58, y + 0.82, y + 0.88, z + 0.26, z + 0.3);
  for (const [a, b] of [[-0.3, 1.12], [0.3, 1.12], [-0.27, 0.55], [0.27, 0.55]]) p.ball(m, [x + a, y + b, z + 0.27], [0.13, 0.16, 0.06], 6);
  for (const s of [-1, 1] as const) volute(p, m, x + s * 0.7, y + 1.5, z + 0.05, 0.24, s, 0.2, 1.5);
  // mitre
  for (const s of [-1, 1]) p.prism(m, [[x + s * 0.42 - 0.24, y + 1.62], [x + s * 0.42 + 0.24, y + 1.62], [x + s * 0.42 + 0.27, y + 1.88], [x + s * 0.42, y + 2.22], [x + s * 0.42 - 0.27, y + 1.88]], z + 0.05, z + 0.24);
  p.limb(m, [x, y + 1.5, z + 0.1], [x, y + 2.3, z + 0.14], 0.045, 0.045, 6);
  volute(p, m, x + 0.1, y + 2.42, z + 0.08, 0.15, 1, 0.1, 1.5);
  for (const s of [-1, 1]) {
    const at = (a: number, b: number, c: number): [number, number, number] => [x + s * a, y + b, z + c];
    // kneeling body, arm on the shield, wings behind
    p.limb(m, at(1.75, 0.18, 0.12), at(1.35, 0.62, 0.2), 0.2, 0.24, 8);
    p.limb(m, at(1.38, 0.6, 0.2), at(1.22, 1.3, 0.2), 0.27, 0.2, 8);
    p.limb(m, at(1.45, 0.55, 0.26), at(1.0, 0.32, 0.3), 0.19, 0.13, 7);
    p.limb(m, at(1.02, 0.34, 0.28), at(1.2, 0.02, 0.24), 0.13, 0.09, 6);
    p.limb(m, at(1.75, 0.18, 0.12), at(2.2, 0.06, 0.1), 0.15, 0.06, 6);
    p.ball(m, at(1.14, 1.6, 0.22), [0.15, 0.19, 0.16], 9);
    p.ball(m, at(1.19, 1.66, 0.16), [0.18, 0.18, 0.16], 8);
    p.limb(m, at(1.2, 1.3, 0.3), at(0.86, 1.08, 0.36), 0.09, 0.07, 6);
    p.limb(m, at(0.86, 1.08, 0.36), at(0.6, 1.3, 0.3), 0.07, 0.05, 6);
    for (let i = 0; i < 6; i++) { const t = i / 5; p.limb(m, at(1.42 + t * 0.12, 1.2 - t * 0.1, 0.1), at(2.25 - t * 0.35, 1.75 - t * 0.95, 0.06), 0.11, 0.035, 5); }
    p.limb(m, at(1.3, 0.95, 0.08), at(1.95, 0.5, 0.06), 0.14, 0.03, 5);
  }
}

/** opening of a shop: door leaf beside a show window, blind box above */
export function shop(p: Part, o: Win, k: { frame?: Mat; sign?: string; board?: Mat; ink?: Mat; awning?: [Mat, Mat]; warm?: Mat; door?: -1 | 0 | 1 } = {}) {
  const f = k.frame ?? '#3f3d39';
  const [a, b] = [o.x - o.w / 2, o.x + o.w / 2];
  const deep = -0.36;
  const d = k.door ?? 1;
  const split = d ? (d > 0 ? b - 1.05 : a + 1.05) : a;
  p.flat(k.warm ?? 'warm#8a7a62', a, b, o.lo, o.hi, deep - 1.3);
  if (d) {
    const e: Win = { x: (split + (d > 0 ? b : a)) / 2, w: 1.0, lo: 0.22, hi: Math.min(o.hi - 0.1, 2.75) };
    doors(p, e, deep, f, { glass: true, leaves: 1, transom: 2.35 });
  }
  const [l, r] = d > 0 ? [a, split] : d < 0 ? [split, b] : [a, b];
  if (r - l > 0.3) {
    p.box(f, l, r, o.lo, 0.72, deep, deep + 0.08);
    p.pane({ x: (l + r) / 2, w: r - l, lo: 0.72, hi: o.hi - 0.1 }, deep, f, Math.max(1, Math.round((r - l) / 1.5)), 1, 0.07);
    // goods on two boards
    for (const y of [0.75, 1.5]) p.box('#8d7a5f', l + 0.1, r - 0.1, y - 0.03, y, deep - 0.6, deep - 0.2);
    p.detail(0.2, () => { for (let i = 0; i < (r - l) / 0.34 - 1; i++) { const c = ['#a33b32', '#d9c79a', '#3f5d68', '#7a8a4c', '#cfa14a', '#e4ddcf'][Math.abs(i * 5 + Math.round(o.x)) % 6]; for (const y of [0.75, 1.5]) p.box(c, l + 0.2 + i * 0.34, l + 0.42 + i * 0.34, y, y + 0.22 + 0.1 * ((i + (y > 1 ? 1 : 0)) % 3), deep - 0.5, deep - 0.3, true); } });
  }
  p.box(f, a, b, o.hi - 0.14, o.hi, deep - 0.05, deep + 0.1);
  if (k.awning) {
    // folding awning with a scalloped valance
    const [m, e] = k.awning;
    const n = Math.max(3, Math.round((o.w + 0.4) / 0.24));
    for (let i = 0; i < n; i++) {
      const [u, v] = [a - 0.2 + ((o.w + 0.4) * i) / n, a - 0.2 + ((o.w + 0.4) * (i + 1)) / n];
      const c = i % 2 ? e : m;
      const [y0, y1] = [o.hi + 0.15, o.hi - 0.75];
      p.quad(p.canvas(c), [u, y1, 1.15], [v, y1, 1.15], [v, y0, 0.06], [u, y0, 0.06]);
      p.quad(p.canvas(c), [v, y1 - 0.02, 1.15], [u, y1 - 0.02, 1.15], [u, y0 - 0.02, 0.06], [v, y0 - 0.02, 0.06], 0.7);
      p.prism(p.canvas(c), [[(u + v) / 2, y1 - 0.24], [v, y1 - 0.16], [v, y1], [u, y1], [u, y1 - 0.16]], 1.13, 1.16);
    }
    for (const x of [a - 0.18, b + 0.18]) p.limb('metal#8d9192', [x, o.hi - 0.76, 1.13], [x, o.hi - 0.7, 0.05], 0.02, 0.02, 5);
  }
  if (k.sign) {
    if (k.board) p.box(k.board, a, b, o.hi + 0.2, o.hi + 0.72, 0.04, 0.12);
    p.text(k.ink ?? '#efe7d3', k.sign, o.x, o.hi + 0.3, 0.32, k.board ? 0.12 : 0.07, k.board ? 0.02 : 0.07);
  }
}

/** upper storeys over the belt; `kind` per bay: 0 plain, 1 with straight hoods, 2 three lights wide */
function upper(p: Part, x0: number, x1: number, xs: number[], kind: (i: number) => 0 | 1 | 2, z: number, relief: boolean) {
  const w = (i: number) => (kind(i) === 2 ? 3.1 : 1.32);
  const main = xs.map((x, i): Win => ({ x, w: w(i), lo: MAIN[0], hi: MAIN[1] }));
  const next = xs.map((x, i): Win => ({ x, w: w(i), lo: NEXT[0], hi: NEXT[1] }));
  const last = xs.map((x, i): Win => ({ x, w: w(i), lo: LAST[0], hi: LAST[1] }));
  const q = new Part();
  q.wall(C.wall, x0, x1, Y.main - 0.1, 15.2, main, 0, 0.2);
  q.wall(C.wall, x0, x1, 15.2, 18.6, next, 0, 0.2);
  q.wall(C.wall, x0, x1, 18.6, 21.8, last, 0, 0.2);
  xs.forEach((x, i) => {
    const k = kind(i);
    if (k === 2) {
      for (const o of [main[i], next[i], last[i]]) {
        q.pane(o, -0.13, C.sash, 3, 0, 0.08);
        for (const s of [-1, 1]) q.box(C.trim, x + s * 0.55 - 0.11, x + s * 0.55 + 0.11, o.lo, o.hi, -0.14, -0.02);
        sill(q, o);
      }
      mould(q, C.trim, x - 1.85, x + 1.85, belt(MAIN[1] + 0.1, MAIN[1] + 0.42, 0.24));
      mould(q, C.trim, x - 1.85, x + 1.85, belt(NEXT[1] + 0.12, NEXT[1] + 0.4, 0.22));
      return;
    }
    light(q, main[i], 0, casement);
    lunette(q, x, 1.32);
    sill(q, main[i], 0, false);
    light(q, next[i], 0, casement);
    sill(q, next[i]);
    light(q, last[i], 0, casement);
    sill(q, last[i], 0, false);
    if (k) { mould(q, C.trim, x - 1.02, x + 1.02, [[0, 18.1], [0.06, 18.14], [0.1, 18.24], [0.28, 18.28], [0.3, 18.42], [0, 18.5]]); q.quad(C.tin, [x - 1.04, 18.43, 0.31], [x + 1.04, 18.43, 0.31], [x + 1.04, 18.53, 0], [x - 1.04, 18.53, 0]); }
    else if (relief) sprig(q, x, 18.12, 1.36, 0.56);
  });
  p.add(q, 0, 0, z);
}

/** banded storeys with their openings already cut; sunk fields over the shops */
function banded(p: Part, x0: number, x1: number, wins: Win[], fields: number[]) {
  const all = [...wins, ...fields.map((x): Win => ({ x, w: 1.6, lo: 4.75, hi: 5.75 }))];
  p.wall(C.low, x0, x1, Y.foot, Y.belt, wins, 0, 0.42);
  p.box(C.plinth, x0, x1, Y.foot, 0.95, 0, 0.09);
  // gaps in the plinth where doors go through it
  for (const o of wins) if (o.lo < 0.9) p.box(C.deep, o.x - o.w / 2, o.x + o.w / 2, Y.foot, 0.24, -0.4, 0.1);
  p.courses(C.low, x0, x1, 0.95, Y.belt, 0, 0.07, 0.47, all, 0, 0.055);
  for (const x of fields) { p.flat(C.wall, x - 0.72, x + 0.72, 4.83, 5.67, 0.02); p.surround(C.low, { x, w: 1.44, lo: 4.83, hi: 5.67 }, 0, 0.08, 0.07, 0); }
}

/** plinth and foot of the wall for openings that reach the pavement: split into the parts between them */
export const between = (x0: number, x1: number, wins: Win[]): Pt2[] => { const l: Pt2[] = []; let x = x0; for (const o of [...wins].filter((w) => w.lo < 0.9).sort((a, b) => a.x - b.x)) { if (o.x - o.w / 2 > x) l.push([x, o.x - o.w / 2]); x = o.x + o.w / 2; } if (x1 > x) l.push([x, x1]); return l; };

/** front on the Freyung: nine bays, seven of them behind giant pilasters under a gable; the great doorway leads to the courts */
export function freyung(p: Part, len: number) {
  const xs = [2, 5.1, 8.05, 11, 13.95, 16.9, 19.85, 22.8, 25.9];
  const mid = xs[4];
  const mezz = row(xs, 1.36, ...MEZZ);
  const gate: Win[] = [{ x: mid, w: 3, lo: 0.2, hi: 4.95 }, { x: mid - 3.05, w: 1.45, lo: 0.2, hi: 4.25 }, { x: mid + 3.05, w: 1.45, lo: 0.2, hi: 4.25 }];
  const shops: Win[] = [{ x: 2, w: 2.2, lo: 0.2, hi: 3.35 }, { x: 6.7, w: 4.1, lo: 0.2, hi: 4 }, { x: 23.1, w: 2.3, lo: 0.2, hi: 4 }];
  const lights: Win[] = [{ x: 20.4, w: 1.15, lo: 1.35, hi: 3.95 }, { x: 26.1, w: 1.15, lo: 1.35, hi: 3.95 }];
  const all = [...gate, ...shops, ...lights, ...mezz];
  p.wall(C.deep, 0, len, Y.foot, 5.6, [...gate, ...shops, ...lights], 0, 0.42);
  p.wall(C.deep, 0, len, 5.6, Y.belt, mezz, 0, 0.2);
  for (const [a, b] of between(0, len, all)) p.box(C.plinth, a, b, Y.foot, 0.75, 0, 0.08);
  p.courses(C.low, 0, len, 0.75, Y.belt, 0, 0.07, 0.475, [...all, { x: mid, w: 8.9, lo: 0.2, hi: 6.25 }, { x: 2, w: 1.6, lo: 4.5, hi: 5.2 }], 0, 0.055);
  for (const o of mezz) { light(p, o, 0, { ...casement, sill: 0 }); p.box(C.trim, o.x - 0.8, o.x + 0.8, o.lo - 0.14, o.lo, 0, 0.12); }
  // doorway: two narrow doors beside the carriage gate, carved brackets between them, one slab over all
  for (const [a, b] of [[mid - 4.45, mid - 3.78], [mid + 3.78, mid + 4.45]]) { p.box(C.trim, a, b, 0.2, 5.5, 0, 0.16); joints(p, C.joint, a, b, 0.2, 5.5, 0.47, 0.16, [], 0.03); }
  for (const s of [-1, 1]) {
    const x = mid + s * 1.92;
    p.box(C.trim, x - 0.41, x + 0.41, 0.2, 5.5, 0, 0.14);
    p.box(C.trim, x - 0.34, x + 0.34, 0.2, 0.9, 0.14, 0.3);
    // long carved bracket: scrolls above, bunches of fruit and leaves hanging down
    p.box(C.gate, x - 0.27, x + 0.27, 1.5, 5.2, 0.14, 0.24);
    p.detail(0.12, () => {
      volute(p, '#6d5e4c', x, 4.85, 0.24, 0.27, s as 1 | -1, 0.26, 1.6);
      mask(p, '#6d5e4c', x, 4.2, 0.22, 0.55, true);
      for (let i = 0; i < 9; i++) p.ball('#6d5e4c', [x + 0.09 * Math.sin(i * 2.1), 3.75 - i * 0.24, 0.26], [0.17 - i * 0.008, 0.15, 0.1], 6);
    });
    p.box(C.trim, x - 0.4, x + 0.4, 5.2, 5.5, 0, 0.42);
  }
  p.box(C.trim, mid - 4.45, mid + 4.45, 5.5, 6.05, 0, 0.2);
  mould(p, C.trim, mid - 4.6, mid + 4.6, [[0.2, 5.95], [0.26, 6], [0.3, 6.08], [0.55, 6.12], [0.58, 6.25], [0, 6.33]]);
  p.quad(C.tin, [mid - 4.6, 6.27, 0.6], [mid + 4.6, 6.27, 0.6], [mid + 4.6, 6.36, 0], [mid - 4.6, 6.36, 0]);
  for (const o of gate.slice(1)) {
    p.flat('warm#6b5c48', o.x - o.w / 2, o.x + o.w / 2, 0.2, o.hi, -1.6);
    for (const s of [-1, 1]) p.box(C.gate, o.x + s * (o.w / 2 - 0.05) - 0.05, o.x + s * (o.w / 2 - 0.05) + 0.05, 0.2, 3.3, -1.1, -0.36, true);
    p.box(C.gate, o.x - o.w / 2, o.x + o.w / 2, 3.3, 3.45, -0.42, -0.3, true);
    p.pane({ ...o, lo: 3.45 }, -0.36, C.gate, 2, 1, 0.06);
  }
  // leaves of the great gate stand open against the walls of the passage
  for (const s of [-1, 1]) p.box(C.gate, mid + s * 1.44 - 0.05, mid + s * 1.44 + 0.05, 0.24, 3.75, -1.85, -0.42, true);
  p.box(C.gate, mid - 1.5, mid + 1.5, 3.75, 3.95, -0.5, -0.32, true);
  p.pane({ x: mid, w: 3, lo: 3.95, hi: 4.95 }, -0.4, C.gate, 6, 1, 0.06);
  for (const s of [-1, 1]) lantern(p, mid + s * 4.1, 4.3, 0.16, 1.1);
  p.box('#f2efe6', mid + 4.05, mid + 4.4, 4.6, 4.9, 0.17, 0.2);
  p.text('#2d3c72', '6', mid + 4.22, 4.66, 0.18, 0.2, 0.006);
  // shops
  shop(p, shops[0], { frame: '#7c1f24', awning: ['#8c2227', '#d9cdb6'] });
  p.box('#1d1d1c', 0.85, 3.15, 3.42, 3.85, 0.05, 0.16);
  p.text('#f3efe6', 'BONBONS', 2, 3.5, 0.27, 0.16, 0.02, 8);
  p.box('#23272d', 1.4, 2.6, 4.7, 5.05, 0.05, 0.08);
  shop(p, shops[1], { frame: '#2f2b28', door: 0, warm: 'warm#a07a4c' });
  p.text('#8b2f2a', 'SPLENDID', 7.4, 5.1, 0.42, 0.1, 0.07, 7.2);
  p.box('#8b2f2a', 4.6, 5.2, 4.85, 5.6, 0.07, 0.16);
  p.text('#7a6a50', 'SCHOTTENKELLER', 7.1, 4.42, 0.24, 0.07, 0.03);
  p.box('#7e1d22', 21.4, 25.2, 4.9, 5.85, 0.08, 0.2);
  p.text('#f3ead6', 'MUSEUM', 23.3, 5.45, 0.24, 0.2, 0.02);
  p.text('#f3ead6', 'KLOSTERLADEN', 23.3, 5.06, 0.24, 0.2, 0.02);
  const o = shops[2];
  p.flat('warm#b08c5c', o.x - o.w / 2, o.x + o.w / 2, 0.2, o.hi, -1.4);
  doors(p, { x: o.x, w: 1.3, lo: 0.2, hi: o.hi }, -0.38, C.wood, { glass: true, transom: 2.9 });
  for (const s of [-1, 1]) {
    p.box(C.wood, o.x + s * 0.9 - 0.25, o.x + s * 0.9 + 0.25, 0.2, o.hi, -0.42, -0.34);
    // leaves folded back on the wall
    p.box(C.wood, o.x + s * 1.62 - 0.45, o.x + s * 1.62 + 0.45, 0.35, 3.9, 0.09, 0.15);
    for (const y0 of [0.55, 1.7, 2.85]) p.box('#7f5638', o.x + s * 1.62 - 0.33, o.x + s * 1.62 + 0.33, y0, y0 + 0.95, 0.15, 0.18);
  }
  for (const w of lights) {
    light(p, w, 0, { ...casement, w: 0.12, d: 0.08, sill: 0.14, deep: 0.3 });
    bars(p, 'metal#4c4c48', { ...w, hi: w.lo + 1.3 }, -0.1, 0.16);
    p.box(C.sash, w.x + 0.75, w.x + 1.25, w.lo, w.hi - 0.9, 0.09, 0.13);
  }
  girdle(p, 0, len, [3.6, 6.57, 9.52, 12.47, 15.42, 18.37, 21.32, 24.3].flatMap((x) => [x - 0.75, x, x + 0.75]));
  // upper storeys: the middle seven bays stand forward
  const [a, b] = [3.05, 24.85];
  const out = 0.26;
  upper(p, 0, a, [xs[0]], () => 1, 0, true);
  upper(p, b, len, [xs[8]], () => 1, 0, true);
  upper(p, a, b, xs.slice(1, 8), () => 0, out, true);
  p.quad(C.wall, [a, Y.main, 0], [a, Y.main, out], [a, Y.eave, out], [a, Y.eave, 0], 0.92);
  p.quad(C.wall, [b, Y.main, out], [b, Y.main, 0], [b, Y.eave, 0], [b, Y.eave, out], 0.92);
  for (const x of xs.slice(1, 8)) {
    p.box(C.trim, x - 0.95, x + 0.95, 10.2, 10.38, out, out + 0.3);
    p.balustrade(C.trim, x - 0.95, x + 0.95, 10.38, 0.92, out + 0.14, 0.27, 0.2);
  }
  for (const x of [3.6, 6.57, 9.52, 12.47, 15.42, 18.37, 21.32, 24.3]) {
    const w = 1.02;
    p.box(C.trim, x - w / 2 - 0.09, x + w / 2 + 0.09, 10.2, 11.35, out, out + 0.4);
    mould(p, C.trim, x - w / 2 - 0.03, x + w / 2 + 0.03, [[0.2, 11.35], [0.3, 11.36], [0.32, 11.45], [0.26, 11.52], [0.28, 11.58], [0.2, 11.64]], out);
    p.box(C.trim, x - w / 2, x + w / 2, 11.35, 21.1, out, out + 0.2);
    // capital: egg band, cushion rolled up at both ends, slab
    p.box(C.trim, x - w / 2 - 0.02, x + w / 2 + 0.02, 20.92, 20.98, out, out + 0.23);
    p.detail(0.1, () => { for (let i = 0; i < 5; i++) p.ball(C.trim, [x + (i - 2) * 0.17, 21.12, out + 0.22], [0.07, 0.1, 0.06], 5); });
    for (const s of [-1, 1] as const) volute(p, C.trim, x + s * w * 0.52, 21.2, out + 0.16, 0.2, s, 0.14, 1.9);
    p.box(C.trim, x - w * 0.52, x + w * 0.52, 21.22, 21.36, out, out + 0.27);
    p.box(C.trim, x - w * 0.66, x + w * 0.66, 21.4, 21.54, out, out + 0.34);
  }
  eaves(p, -0.9, a, 0, [1.4]);
  eaves(p, b, len + 0.2, 0, [26.4]);
  eaves(p, a - 0.1, b + 0.1, out + 0.16, [6.57, 9.52, 12.47, 15.42, 18.37, 21.32, 24.3]);
  gable(p, a - 0.1, b + 0.1, 3.75, out + 0.16);
  arms(p, mid, Y.eave + 0.5, out + 0.16);
  // low parapet beside the gable
  p.box(C.wall, -0.2, 3.4, Y.eave + 0.2, Y.eave + 1.15, -0.9, -0.5, true);
  p.box(C.trim, -0.28, 3.5, Y.eave + 1.15, Y.eave + 1.27, -0.98, -0.42, true);
  pipe(p, C.tin, len - 0.35, 0.3, 22.4, 0.12);
}

/** Schottengasse: 102 m under one cornice; corner parts stand a little forward, thirteen metres of gable in the middle */
export function schottengasse(p: Part, len: number, gable0: number, gable1: number) {
  const corner = 9.1;
  const left = middles(corner + 0.2, gable0 - 0.2, 8);
  const right = middles(gable1 + 0.2, len - corner - 0.2, 7).filter((_, i) => i < 7);
  const c = middles(gable0 + 4.6, gable1 - 4.6, 7);
  const centre = [gable0 + 2.4, ...c, gable1 - 2.4];
  const ends = [[2.6, 6], [len - 6, len - 2.6]];
  const xs = [...ends[0], ...left, ...centre, ...right, ...ends[1]];
  const mid = c[3];
  const wide = (x: number) => x === centre[0] || x === centre[8];
  const mezz = xs.map((x): Win => ({ x, w: wide(x) ? 3.1 : 1.36, lo: MEZZ[0], hi: MEZZ[1] }));
  // from north to south: who rents what, as far as photographs show it
  const kinds: Parameters<typeof shop>[2][] = [{}, { sign: 'KAFFEE', board: '#2e2c29' }, {}, { frame: '#5d5a52' }, { awning: ['#6c7f6a', '#6c7f6a'] }, { sign: 'OPTIK', board: '#e8e2d2', ink: '#2c2b28' }, {}, { frame: '#7d7567' }, { sign: 'BUCH', board: '#394a57' }, {}, { frame: '#4a4138' }, { sign: 'PUB', board: '#a01c23', ink: '#f4ecd8' }, {}, {}, { sign: 'ZATTL', board: '#6e1a24', ink: '#f0dfb4', warm: 'warm#a9804e' }, { frame: '#6b5a3a', warm: 'warm#a9804e' }, { frame: '#6b5a3a', warm: 'warm#a9804e' }, { frame: '#8a8576' }, { awning: ['#b1486a', '#b1486a'] }, { frame: '#77736a' }, {}, { frame: '#8a867b' }, { frame: '#8a867b' }, { awning: ['#8c2227', '#d9cdb6'], frame: '#7c1f24' }, {}, {}];
  const open = xs.map((x, i): Win => ({ x, w: x === mid ? 3 : wide(x) ? 3 : 1.9 + 0.35 * ((i * 7) % 3) * 0.5, lo: 0.2, hi: x === mid ? 4.6 : 3.7, arch: x === mid }));
  const wins = [...open, ...mezz];
  p.wall(C.deep, 0, len, Y.foot, 5.6, open, 0, 0.42);
  p.wall(C.deep, 0, len, 5.6, Y.belt, mezz, 0, 0.2);
  for (const [a, b] of between(0, len, open)) p.box(C.plinth, a, b, Y.foot, 0.85, 0, 0.08);
  const fields = xs.filter((x) => x !== mid);
  p.courses(C.low, 0, len, 0.85, Y.belt, 0, 0.07, 0.47, [...wins, ...fields.map((x): Win => ({ x, w: 1.64, lo: 4.7, hi: 5.72 }))], 0, 0.055);
  for (const x of fields) { p.flat(C.wall, x - 0.74, x + 0.74, 4.8, 5.62, 0.02); p.surround(C.low, { x, w: 1.48, lo: 4.8, hi: 5.62 }, 0, 0.08, 0.075, 0); }
  open.forEach((o, i) => { if (o.x !== mid) shop(p, o, { ...kinds[i % kinds.length], door: i % 3 === 0 ? -1 : 1 }); });
  // gate to the great court
  p.arc(C.trim, mid, 4.6 - 1.5, 1.5, 1.9, 0, 0.14, 0, Math.PI, 14);
  for (const s of [-1, 1]) p.box(C.trim, mid + s * 1.7 - 0.2, mid + s * 1.7 + 0.2, 0.2, 3.1, 0, 0.14);
  for (const s of [-1, 1]) p.box(C.gate, mid + s * 1.44 - 0.05, mid + s * 1.44 + 0.05, 0.24, 3.05, -1.9, -0.42, true);
  p.pane({ x: mid, w: 3, lo: 3.1, hi: 4.6, arch: true }, -0.4, C.gate, 4, 1, 0.07);
  for (const o of mezz) { if (o.w > 2) { p.pane(o, -0.13, C.dark, 3, 0, 0.08); for (const s of [-1, 1]) p.box(C.low, o.x + s * 0.55 - 0.11, o.x + s * 0.55 + 0.11, o.lo, o.hi, -0.14, 0); } else light(p, o, 0, { ...casement, sash: C.dark }); p.box(C.trim, o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, o.lo - 0.14, o.lo, 0, 0.12); }
  const piers = (l: number[]) => l.slice(1).map((x, i) => (x + l[i]) / 2);
  girdle(p, corner, gable0, []);
  girdle(p, gable1, len - corner, []);
  for (const [a, b, l] of [[0, corner, ends[0]], [gable0, gable1, centre], [len - corner, len, ends[1]]] as Array<[number, number, number[]]>) {
    girdle(p, a, b, [a + 0.55, ...piers(l), b - 0.55].flatMap((x) => [x - 0.75, x, x + 0.75]).filter((x) => x > a + 0.3 && x < b - 0.3));
  }
  // storeys above
  const out = 0.2;
  upper(p, corner, gable0, left, () => 1, 0, false);
  upper(p, gable1, len - corner, right, () => 1, 0, false);
  upper(p, 0, corner, ends[0], () => 0, out, true);
  upper(p, len - corner, len, ends[1], () => 0, out, true);
  upper(p, gable0, gable1, centre, (i) => (i === 0 || i === 8 ? 2 : 1), out, false);
  for (const [a, b] of [[0, corner], [gable0, gable1], [len - corner, len]]) {
    p.quad(C.wall, [a, Y.main, 0], [a, Y.main, out], [a, Y.eave, out], [a, Y.eave, 0], 0.92);
    p.quad(C.wall, [b, Y.main, out], [b, Y.main, 0], [b, Y.eave, 0], [b, Y.eave, out], 0.92);
    // smooth stone of the corner parts keeps its joints
    if (b - a < 12) joints(p, C.joint, a, b, Y.main + 0.2, 21.6, 0.62, out, xs.filter((x) => x > a && x < b).flatMap((x) => [{ x, w: 1.5, lo: 11, hi: 14.8 }, { x, w: 1.5, lo: 15.3, hi: 18.6 }, { x, w: 1.4, lo: 19.2, hi: 21.2 }]), 0.025);
  }
  eaves(p, corner, gable0);
  eaves(p, gable1, len - corner);
  eaves(p, -0.9, corner + 0.05, out);
  eaves(p, gable0 - 0.05, gable1 + 0.05, out);
  eaves(p, len - corner - 0.05, len + 0.9, out);
  gable(p, gable0 - 0.05, gable1 + 0.05, 4.35, out);
  for (const x of [corner - 0.25, gable0 + 0.35, gable1 - 0.35, len - corner + 0.25]) pipe(p, C.tin, x, 0.3, 22.4, out + 0.12);
  for (const x of [corner + 6, gable0 - 6, mid - 6, mid + 6, gable1 + 6]) lantern(p, x + 1.75, 4.4, 0.1, 1);
}

/** quiet street front towards the Helferstorferstrasse: the same storeys, over a low row of shops from the last century */
export function helferstorfer(p: Part, len: number, seed: number) {
  const n = Math.max(3, Math.round(len / 3.45));
  const xs = middles(0.5, len - 0.5, n);
  const mezz = row(xs, 1.36, ...MEZZ);
  const low = row(xs, 1.36, 1.6, 4);
  p.wall(C.deep, 0, len, Y.foot, 5.2, low, 0, 0.3);
  p.wall(C.deep, 0, len, 5.2, Y.belt, mezz, 0, 0.2);
  p.box(C.plinth, 0, len, Y.foot, 0.95, 0, 0.08);
  p.courses(C.low, 0, len, 0.95, Y.belt, 0, 0.07, 0.47, [...mezz, ...low], 0, 0.055);
  for (const o of [...mezz, ...low]) { light(p, o, 0, casement); p.box(C.trim, o.x - 0.8, o.x + 0.8, o.lo - 0.14, o.lo, 0, 0.12); }
  girdle(p, 0, len, []);
  upper(p, 0, len, xs, () => 1, 0, false);
  eaves(p, seed ? 0 : -0.3, len + (seed ? 0.9 : 0.3));
}

/** low row of shops before the Helferstorferstrasse front, glass between thin piers under a flat metal roof */
export function pavilion(p: Part, len: number) {
  const n = Math.round(len / 3.7);
  const h = 4.6;
  const signs = ['', 'BLUMEN', '', 'MODE', '', 'HAAR', '', 'SCHUHE', '', 'CAFE', '', ''];
  p.box('#6e6a60', 0, len, Y.foot, 0.3, -0.3, 0.02);
  for (let i = 0; i < n; i++) {
    const [a, b] = [(len * i) / n, (len * (i + 1)) / n];
    p.box('slab#bdb5a4', a, a + 0.28, 0.2, 3.7, -0.3, 0.06);
    shop(p, { x: (a + 0.28 + b) / 2, w: b - a - 0.28, lo: 0.2, hi: 3.2 }, { frame: 'metal#5a5d5c', door: i % 2 ? 1 : -1 });
    if (signs[i]) p.text('#3a3833', signs[i], (a + b) / 2 + 0.14, 3.32, 0.3, 0.05, 0.04);
  }
  p.box('slab#bdb5a4', len - 0.28, len, 0.2, 3.7, -0.3, 0.06);
  p.box('#cfc8b8', 0, len, 3.2, 3.9, -0.3, 0.03);
  p.box('metal#8a8f8d', -0.1, len + 0.1, 3.9, h - 0.3, -0.4, 0.35);
  p.box('metal#9ca19f', -0.15, len + 0.15, h - 0.3, h, -0.4, 0.42);
}

/** plaster blocks over a flat window fan out like the stones of an arch; with `blind` they ring a shallow round field */
function fan(p: Part, o: Win, m: Mat, blind: boolean) {
  const d = 0.05;
  if (blind) {
    const r = o.w / 2 + 0.16;
    const y = o.hi + 0.12;
    p.arc(m, o.x, y, r + 0.05, r + 0.56, 0, d, 0.1, Math.PI - 0.1, 9);
    p.detail(0.03, () => { for (let k = 1; k < 9; k++) { const t = (k / 9) * Math.PI; const [c, n] = [Math.cos(t), Math.sin(t)]; const at = (q: number, e: number): V3 => [o.x + c * q - n * e, y + n * q + c * e, d + 0.003]; p.quad('#b8a67a', at(r + 0.06, -0.018), at(r + 0.56, -0.018), at(r + 0.56, 0.018), at(r + 0.06, 0.018)); } });
    p.box(m, o.x - r, o.x + r, y - 0.09, y, 0, 0.05);
    return;
  }
  const n = 7;
  for (let k = 0; k < n; k++) {
    const x = (t: number, e: number) => o.x + (t / n - 0.5) * (o.w + 0.1 + e * 0.95);
    const h = 0.42 + 0.3 * (1 - Math.abs(k - 3) / 3);
    const [a, b] = [k + 0.05, k + 0.95];
    p.quad(m, [x(a, 0), o.hi + 0.04, d], [x(b, 0), o.hi + 0.04, d], [x(b, h), o.hi + 0.04 + h, d], [x(a, h), o.hi + 0.04 + h, d]);
    p.quad(m, [x(a, h), o.hi + 0.04 + h, d], [x(b, h), o.hi + 0.04 + h, d], [x(b, h), o.hi + 0.04 + h, 0], [x(a, h), o.hi + 0.04 + h, 0], 0.95);
    p.quad(m, [x(a, 0), o.hi + 0.04, 0], [x(b, 0), o.hi + 0.04, 0], [x(b, 0), o.hi + 0.04, d], [x(a, 0), o.hi + 0.04, d], 0.8);
  }
}

/**
 * wall of the great court, after photographs of its northern end: two banded storeys with fanned joints, straight hoods on the second floor, blind arches on the third,
 * pairs of slots below the cornice
 */
export function yard(p: Part, len: number, doorsAt: number[] = [], gate?: [number, number, number]) {
  const W = '#e3d3a4', B = '#e0cf9f', T = '#e9dcb4', JOINT = '#d3c295';
  const n = Math.max(1, Math.round((len - 0.6) / 3.3));
  const xs = len < 2.4 ? [] : middles(0.3, len - 0.3, n);
  const free = (x: number, w: number) => !gate || Math.abs(x - gate[0]) > (gate[1] + w) / 2 + 0.3;
  const isDoor = (i: number) => doorsAt.includes(i);
  const ground = xs.map((x, i): Win => (isDoor(i) ? { x, w: 1.5, lo: 0.2, hi: 3.3 } : { x, w: 1.2, lo: 1.35, hi: 3.2 })).filter((o) => free(o.x, o.w));
  const first = row(xs.filter((x) => !gate || gate[2] < 5.6 || free(x, 1.2)), 1.22, 5.95, 7.95);
  const holes = gate ? [...ground, { x: gate[0], w: gate[1], lo: 0.2, hi: gate[2], arch: true }] : ground;
  const top = Y.eave - 0.2;
  const blind = (o: Win) => o.lo > 1 && Math.round(o.x / 3.3) % 2 === 0;
  p.wall(JOINT, 0, len, Y.foot, 5, holes, 0, 0.3);
  p.wall(JOINT, 0, len, 5, 9.1, first, 0, 0.22);
  for (const [a, b] of between(0, len, holes)) p.box(C.plinth, a, b, Y.foot, 0.95, 0, 0.07);
  // blocks leave room for the fans over the windows
  const room = (o: Win, r: boolean): Win[] => (r ? [o, { x: o.x, w: o.w + 1.42, lo: o.hi + 0.02, hi: o.hi + 0.12 + o.w / 2 + 0.72 }] : [o, { x: o.x, w: o.w + 0.8, lo: o.hi + 0.02, hi: o.hi + 0.76 }]);
  p.courses(B, 0, len, 0.95, 5.0, 0, 0.05, 0.42, [...holes, ...ground.flatMap((o) => room(o, blind(o)))], 0, 0.04);
  p.courses(B, 0, len, 5.0, 8.75, 0, 0.05, 0.42, first.flatMap((o) => room(o, false)), 0, 0.04);
  for (const o of ground) { if (blind(o)) p.flat(W, o.x - o.w / 2 - 0.71, o.x + o.w / 2 + 0.71, o.hi + 0.02, o.hi + 0.12 + o.w / 2 + 0.72, 0.004); fan(p, o, B, blind(o)); }
  for (const o of first) fan(p, o, B, false);
  const look: Look = { frame: T, sash: C.sash, w: 0.05, d: 0.055, deep: 0.1, sill: 0.1 };
  for (const o of ground) if (o.lo < 1) { doors(p, o, -0.25, C.wood); if (o.x > 6) lantern(p, o.x - 1.35, 2.7, 0.1, 0.8); } else light(p, o, 0, look);
  for (const w of first) light(p, w, 0, look);
  // cellar gratings in the plinth
  p.detail(0.1, () => { for (const o of ground) if (o.lo > 1) { p.flat('#4c4a45', o.x - 0.3, o.x + 0.3, 0.42, 0.7, 0.074); for (let k = -2; k < 3; k++) p.flat('#a9a59a', o.x + k * 0.11 - 0.02, o.x + k * 0.11 + 0.02, 0.42, 0.7, 0.077); } });
  // three-stepped belt over the banded storeys
  mould(p, T, 0, len, [[0, 8.75], [0.07, 8.78], [0.07, 8.94], [0.14, 8.99], [0.14, 9.14], [0.22, 9.2], [0.22, 9.33], [0, 9.4]]);
  const rows: Pt2[] = [[10.5, 12.75], [14.7, 16.75], [18.85, 20.5]];
  rows.forEach(([lo, hi], r) => {
    const o = row(xs, 1.2, lo, hi);
    p.wall(W, 0, len, r ? (rows[r - 1][1] + lo) / 2 + 0.55 : 9.1, r < 2 ? (hi + rows[r + 1][0]) / 2 + 0.55 : top, o, 0, 0.18);
    for (const w of o) {
      light(p, w, 0, { ...look, w: 0.1, d: 0.035, far: r > 0, hood: r === 0 ? 0 : undefined, gap: 0.24, sill: 0.13 });
      if (r === 1) p.curve(() => { p.arc(T, w.x, hi + 0.12, 0.86, 0.95, 0, 0.045, 0, Math.PI, 12); for (const s of [-1, 1]) p.box(T, w.x + s * 0.905 - 0.045, w.x + s * 0.905 + 0.045, lo - 0.1, hi + 0.12, 0, 0.045); });
    }
  });
  mould(p, T, 0, len, belt(13.75, 13.9, 0.06));
  p.detail(0.2, () => { for (const x of xs) for (const s of [-0.36, 0.36]) { p.flat('#47453f', x + s - 0.27, x + s + 0.27, 21.45, 21.72, 0.006); p.box(T, x + s - 0.31, x + s + 0.31, 21.4, 21.45, 0, 0.03); p.flat('#8d8a80', x + s - 0.015, x + s + 0.015, 21.45, 21.72, 0.01); } });
  mould(p, T, 0, len, [[0, top - 0.85], [0.08, top - 0.8], [0.1, top - 0.62], [0.26, top - 0.5], [0.3, top - 0.34], [0.72, top - 0.28], [0.74, top - 0.08], [0.82, top], [0.6, top + 0.03]]);
  p.quad(C.tin, [0, top, 0.82], [len, top, 0.82], [len, top + 0.24, -1.15], [0, top + 0.24, -1.15]);
  if (len > 14) for (const x of [0.4, len - 0.4]) pipe(p, C.tin, x, 0.3, top - 0.9, 0.13);
}

/** wire fence on a low kerb round the garden of the court */
export function fence(p: Part, ring: Pt2[]) {
  p.run(ring, [[0.12, 0.1], [0.12, 0.5], [-0.12, 0.52], [-0.12, 0.1]], '#8f8a7e', true);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    p.on(a, b, (q, len) => {
      const n = Math.max(1, Math.round(len / 2.1));
      q.detail(0.05, () => {
        for (let k = 0; k < n; k++) q.box('#c9c5b8', (len * k) / n - 0.03, (len * k) / n + 0.03, 0.45, 1.62, -0.03, 0.03, true);
        for (const y of [0.6, 1.5]) q.box('#c9c5b8', 0, len, y, y + 0.03, -0.015, 0.015, true);
        // the mesh runs both ways on the slant
        const step = 0.17;
        for (let x = -0.9; x < len; x += step) for (const s of [1, -1]) {
          const [c, d] = [Math.max(0, x), Math.min(len, x + 0.9)];
          if (d - c < 0.05) continue;
          const y = (u: number) => (s > 0 ? 0.62 + (u - x) : 1.52 - (u - x));
          const e = 0.007;
          for (const f of [1, -1]) { const v: V3[] = [[c, y(c) - e, 0], [d, y(d) - e, 0], [d, y(d) + e, 0], [c, y(c) + e, 0]]; if (f < 0) v.reverse(); q.quad('#bdb9ac', v[0], v[1], v[2], v[3]); }
        }
      });
    });
  });
}
