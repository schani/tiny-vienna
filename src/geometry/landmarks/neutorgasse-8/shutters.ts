import type { Pt2 } from '../../../types';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import { hash, stamp } from '../palais-ephrussi/kit';

/** The layered fronts of Neutorgasse 8: rails with folding shutters, and the wall of amber wood an arm's length behind them. */

/** tops of the rails; between each two of them hangs one storey of shutters */
export const RAILS = [7.69, 11.53, 15.39, 18.68, 21.95, 25.4];
/** how far the wall stands behind the shutters */
export const GAP = 0.95;
export const [BRONZE, DARK, RAIL, ALU]: Mat[] = ['metal#7f766c', 'metal#4a4540', 'metal#a8a6a2', 'metal#b4b7b6'];
export const WOOD: Mat[] = ['#cf9141', '#c98a3b', '#d3984a'];
const BLACK: Mat = 'metal#26282a';
/** p leaves shut, nearly flat; h leaves half open, each a tooth; k pack of leaves folded square to the wall; f one leaf square to the wall; l loggia; what is not listed stands open */
export type Item = [kind: 'p' | 'h' | 'k' | 'f' | 'l', from: number, to: number];

/** perforated leaf from a to b in plan, seen from both sides: frame, sheet with fine rows of holes */
function leaf(p: Part, a: Pt2, b: Pt2, y0: number, y1: number, light: number): void {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dz) || 1;
  const at = (s: number, y: number, o: number): V3 => [a[0] + (dx * s) / l - (dz / l) * o, y, a[1] + (dz * s) / l + (dx / l) * o];
  const face = (m: Mat, s0: number, s1: number, u: number, v: number, o: number, t: number): void => { p.quad(m, at(s0, u, o), at(s1, u, o), at(s1, v, o), at(s0, v, o), t); p.quad(m, at(s1, u, -o), at(s0, u, -o), at(s0, v, -o), at(s1, v, -o), t * 0.85); };
  face(BRONZE, 0, l, y0, y1, 0.006, light);
  p.detail(0.05, () => {
    for (const s of [0, l - 0.04]) face(RAIL, s, s + 0.04, y0, y1, 0.02, 0.95);
    for (const y of [y0, y1 - 0.05]) face(DARK, 0, l, y, y + 0.05, 0.016, 1);
  });
  p.detail(0.03, () => { for (let y = y0 + 0.13; y < y1 - 0.1; y += 0.11) face('metal#716960', 0.06, l - 0.06, y, y + 0.018, 0.009, 1); });
}
/** row of teeth from a to b: long leaf out, short leaf back */
function teeth(p: Part, a: number, b: number, w: number, depth: number, share: number, y0: number, y1: number, seed: number): void {
  const n = Math.max(1, Math.round((b - a) / w));
  const s = (b - a) / n;
  for (let i = 0; i < n; i++) {
    // nobody folds them all to the same angle
    const d = depth * (0.7 + 0.6 * hash(i + a, seed));
    const x = a + i * s;
    const m = x + s * share;
    const t = 0.93 + 0.14 * hash(i * 3 + a, seed + 2);
    leaf(p, [x + 0.01, -0.04], [m, -0.04 + d], y0, y1, t);
    leaf(p, [m, -0.04 + d], [x + s - 0.01, -0.04], y0, y1, t * 0.9);
    for (const y of [y0 - 0.07, y1]) p.box(BLACK, m - 0.05, m + 0.03, y, y + 0.07, -0.1, d, true);
  }
}
/** leaves folded together: seen from the street their light edges stand side by side */
function pack(p: Part, a: number, b: number, y0: number, y1: number): void {
  stamp(p, `pack${(b - a).toFixed(2)}${y0}`, a, 0, 0, (q) => {
    const w = b - a;
    q.box(DARK, 0.01, w - 0.01, y0, y1, -0.35, 0.44, true);
    const n = Math.max(2, Math.round(w / 0.17));
    for (let i = 0; i < n; i++) { const x = (i * w) / n; q.box(RAIL, x + 0.014, x + w / n - 0.014, y0, y1, 0.4, 0.46 + 0.02 * (i % 2)); }
    for (const x of [0, w]) { const o = x ? 0.004 : -0.004; const s = x ? 1 : -1; const c: [V3, V3, V3, V3] = [[x + o, y0, s * 0.42], [x + o, y0, -s * 0.34], [x + o, y1, -s * 0.34], [x + o, y1, s * 0.42]]; q.quad(BRONZE, ...(x ? c : [c[0], c[1], c[2], c[3]]) as [V3, V3, V3, V3], 0.96); }
    q.detail(0.02, () => { for (let y = y0 + 0.5; y < y1; y += 0.78) q.flat('metal#85827d', 0, w, y, y + 0.012, 0.485); });
    q.box(BLACK, w * 0.15, w * 0.85, y0 - 0.1, y0, -0.3, 0.3, true);
    q.box(BLACK, w * 0.15, w * 0.85, y1, y1 + 0.1, -0.3, 0.3, true);
  });
}
/** single leaf square to the wall */
export function fin(p: Part, x: number, y0: number, y1: number): void {
  stamp(p, `fin${y0}`, x, 0, 0, (q) => {
    q.box(BRONZE, -0.035, 0.035, y0, y1, -0.4, 0.4, true);
    q.box(RAIL, -0.05, 0.05, y0, y1, 0.36, 0.44, true);
    q.detail(0.03, () => { for (let y = y0 + 0.4; y < y1; y += 0.5) q.box(DARK, -0.056, 0.056, y, y + 0.03, 0.4, 0.45); });
    for (const y of [y0 - 0.1, y1]) q.box(BLACK, -0.06, 0.06, y, y + 0.1, -0.3, 0.25, true);
  });
}

/** wall of wooden panels z behind, with its windows */
export function timber(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[], z: number): void {
  p.wall(WOOD[0], x0, x1, y0, y1, wins, z, 0.16);
  // sheets a good metre wide, each of a slightly other tone, dark joints
  const n = Math.max(1, Math.round((x1 - x0) / 1.15));
  const lo = wins.length ? Math.min(...wins.map((w) => w.lo)) : y1;
  const hi = wins.length ? Math.max(...wins.map((w) => w.hi)) : y1;
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
    for (const [u, v] of [[y0, lo - 0.05], [hi + 0.06, y1]]) if (v - u > 0.1) { p.flat(WOOD[Math.floor(hash(i + x0, u) * 3)], a + 0.008, b - 0.008, u, v, z + 0.004, 0.94 + 0.12 * hash(i, u + x0)); p.detail(0.02, () => p.flat('#6d4a22', a - 0.008, a + 0.008, u, v, z + 0.005)); }
  }
  for (const w of wins) {
    const c = Math.max(1, Math.round(w.w / 0.95));
    p.pane(w, z - 0.14, ALU, c, 1, 0.075, '#46545a');
    const [l, r] = [w.x - w.w / 2, w.x + w.w / 2];
    p.box(ALU, l - 0.03, r + 0.03, w.lo - 0.05, w.lo, z - 0.1, z + 0.07);
    for (const [a, b, u, v] of [[l - 0.045, l, w.lo, w.hi], [r, r + 0.045, w.lo, w.hi], [l - 0.045, r + 0.045, w.hi, w.hi + 0.05]]) p.box(ALU, a, b, u, v, z - 0.1, z + 0.03);
  }
}

/** loggia between a and b behind the wall's line: glazing at the back, glass rail in front */
function loggia(p: Part, a: number, b: number, y0: number, y1: number): void {
  const [f, d] = [-GAP, -GAP - 1.9];
  p.quad('#8d8f8c', [a, y0, f], [a, y0, d], [a, y1, d], [a, y1, f], 0.9); p.quad('#8d8f8c', [b, y0, d], [b, y0, f], [b, y1, f], [b, y1, d], 0.9);
  p.quad('#a7a8a4', [a, y1, d], [b, y1, d], [b, y1, f], [a, y1, f], 0.9);
  p.quad('#8a7a66', [a, y0 + 0.02, f], [b, y0 + 0.02, f], [b, y0 + 0.02, d], [a, y0 + 0.02, d]);
  const n = Math.max(1, Math.round((b - a) / 1.5));
  for (let i = 0; i < n; i++) p.pane({ x: a + ((i + 0.5) * (b - a)) / n, w: (b - a) / n, lo: y0 + 0.08, hi: y1 - 0.3 }, d + 0.03, 'metal#55595a', 1, 1, 0.06, '#3d4b4f');
  p.box('metal#55595a', a, b, y1 - 0.3, y1, d, d + 0.06);
  // sheets of glass clamped to the edge
  const k = Math.max(1, Math.round((b - a) / 1.4));
  for (let i = 0; i < k; i++) { const [u, v] = [a + ((b - a) * i) / k + 0.015, a + ((b - a) * (i + 1)) / k - 0.015]; p.box('sky#9db8af', u, v, y0 + 0.02, y0 + 1.12, f + 0.02, f + 0.045, true); }
  p.box(ALU, a, b, y0 + 1.12, y0 + 1.15, f + 0.01, f + 0.055, true);
}

/** front l long with five storeys of shutters; the lists run from the lowest storey up and are measured from the corner; `flip` when the corner is at the right; the first and last metres belong to the rounded corners */
export function layers(p: Part, l: number, list: Item[][], x0: number, x1: number, flip = false): void {
  list.forEach((items, r) => {
    const [y0, y1] = [RAILS[r], RAILS[r + 1]];
    const [lo, hi] = [y0 + 0.16, y1 - 0.34];
    const own = items.map(([k, a, b]): Item => (flip ? [k, l - b, l - a] : [k, a, b])).sort((a, b) => a[1] - b[1]);
    for (const [k, a, b] of own) {
      if (k === 'p') teeth(p, a, b, 1.22, 0.17, 0.72, lo, hi, r);
      else if (k === 'h') teeth(p, a, b, 0.98, 0.5, 0.88, lo, hi, r);
      else if (k === 'k') pack(p, a, b, lo, hi);
      else if (k === 'f') fin(p, (a + b) / 2, lo, hi);
    }
    // the wall behind: loggias, windows where the shutters are open, others behind shut ones
    const gaps = own.filter(([k]) => k === 'l');
    let from = x0;
    for (const g of [...gaps, ['l', x1, x1] as Item]) {
      const [a, b] = [from, g[1]];
      if (b - a > 0.05) {
        const shut = own.filter(([k, u, v]) => k !== 'l' && k !== 'f' && v > a && u < b);
        const wins: Win[] = [];
        let u = a;
        const put = (s: number, e: number): void => { if (e - s < 0.7) return; const n = Math.max(1, Math.round((e - s) / 3.4)); for (let i = 0; i < n; i++) { const [c, d] = [s + ((e - s) * i) / n + 0.14, s + ((e - s) * (i + 1)) / n - 0.14]; wins.push({ x: (c + d) / 2, w: d - c, lo: y0 + (y1 - y0 > 3.5 ? 1.0 : 0.72), hi: y1 - 0.86 }); } };
        for (const [k, s, e] of shut) { put(u, s); if (k === 'p' || k === 'h') put(Math.max(a, s), Math.min(b, e)); u = Math.max(u, e); }
        put(u, b);
        timber(p, a, b, y0 - 0.1, y1 - 0.1, wins, -GAP);
      }
      if (g[2] > g[1]) loggia(p, g[1], g[2], y0, y1 - 0.12);
      from = g[2];
    }
  });
}
