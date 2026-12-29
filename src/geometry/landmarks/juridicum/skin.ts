import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { hash, stamp } from '../palais-ephrussi/kit';

/** Glass skin of the Juridicum: narrow panes between blue bars, a clear row and a blind row in turn, and the steel ties it hangs from. */

/** the street is taken 0.4 m lower than in the survey's model, half way between the ground at both ends of the house */
const D = 0.4;
/** underside of the hung box, of the storeys that reach further down between the towers, top of the glass, roof deck round it, roof of the plant floor */
export const [SOFFIT, LOWER, TOP, TERRACE, DECK] = [14.0 + D, 6.94 + D, 29.9 + D, 29.35 + D, 39.0 + D];
/** one storey, and the blind row in it */
export const [STOREY, BLIND] = [3.53, 1.7];
export const [BLUE, TIE, DARK, CONCRETE]: Mat[] = ['metal#4c587a', 'metal#8b888c', '#23262d', '#ada28f'];
const GLASS = '#8fa3b0';

export type Row = [kind: 'blind' | 'clear', y0: number, y1: number];
/** rows of panes between two heights; the blind ones begin at the undersides and repeat with every storey */
export const rows = (y0: number, y1: number): Row[] => {
  const out: Row[] = [];
  for (let y = SOFFIT - 4 * STOREY; y < y1; y += STOREY) for (const [k, a, b] of [['blind', y, y + BLIND], ['clear', y + BLIND, y + STOREY]] as Row[]) {
    const [lo, hi] = [Math.max(a, y0), Math.min(b, y1)];
    if (hi - lo > 0.2) out.push([k, lo, hi]);
  }
  return out;
};

/** glass wall l long with n panes to a row; every fourth clear pane opens and has a heavy blue frame of its own; `aged` lets the coating of blind panes turn yellow */
export function skin(p: Part, l: number, n: number, list: Row[], opens: (i: number) => boolean, aged = 0, ends = true): void {
  const s = l / n;
  const [y0, y1] = [list[0][1], list[list.length - 1][2]];
  for (let i = ends ? 0 : 1; i <= (ends ? n : n - 1); i++) p.box(BLUE, i * s - 0.028, i * s + 0.028, y0, y1, -0.02, 0.055);
  list.forEach(([kind, lo, hi], r) => {
    p.box(BLUE, 0, l, lo - (r ? 0.035 : 0), lo + 0.035, -0.02, 0.045);
    if (r === list.length - 1) p.box(BLUE, 0, l, hi - 0.06, hi, -0.02, 0.06);
    if (kind === 'blind') {
      for (let i = 0; i < n; i++) {
        const t = hash(i * 1.37 + l, lo + n);
        const old = aged && hash(i + 0.4, lo * 1.3 + aged) < aged;
        p.flat(old ? 'sky#bcb89c' : 'sky#a3b7c4', i * s, (i + 1) * s, lo, hi, -0.01, 0.9 + 0.18 * t);
      }
      return;
    }
    // rooms are half a bay wide; what is behind the glass and whether it is lit belongs to a room
    for (let i = 0; i < n;) {
      const g = Math.min(n - i, n - i < 7 ? n - i : hash(i + lo, l) < 0.5 ? 5 : 6);
      const w: Win = { x: (i + g / 2) * s, w: g * s, lo, hi };
      p.pane(w, -0.02, BLUE, 1, 1, 0.045, GLASS);
      // blinds let down behind single panes
      for (let k = 0; k < g; k++) { const h = hash(i + k + l * 3, lo * 2.1); if (h < 0.42) p.flat(h < 0.2 ? '#cdd1d0' : 'sky#c3d0d7', (i + k) * s + 0.03, (i + k + 1) * s - 0.03, hi - (hi - lo) * (h < 0.1 || h > 0.2 ? 0.97 : 0.35 + h), hi - 0.04, -0.012, 0.85); }
      i += g;
    }
    for (let i = 0; i < n; i++) if (opens(i)) {
      const [a, b] = [i * s + 0.028, (i + 1) * s - 0.028];
      for (const [x0, x1, c, d] of [[a, a + 0.055, lo + 0.03, hi - 0.03], [b - 0.055, b, lo + 0.03, hi - 0.03], [a, b, lo + 0.03, lo + 0.09], [a, b, hi - 0.09, hi - 0.03]]) p.box(BLUE, x0, x1, c, d, -0.01, 0.075);
      if (hash(i * 3.3 + l, lo) < 0.035) p.flat('#4b3f35', a + 0.055, b - 0.055, lo + 0.09, hi - 0.09, 0.004);
    }
  });
}

/** tube along points, with soft bends */
export function tube(p: Part, m: Mat, line: V3[], r: number, seg = 10): void {
  for (let i = 0; i + 1 < line.length; i++) p.limb(m, line[i], line[i + 1], r, r, seg);
  for (const o of line.slice(1, -1)) p.ball(m, o, [r, r, r], 8);
}

/** how far the ties stand off the glass */
export const OFF = 0.42;
/** steel tie before the glass: a tube held at every storey, which bends over the roof edge and climbs to the plant floor `run` metres in; the glass is at z = 0 */
export function tie(p: Part, x: number, y0: number, run: number, to: number, key = ''): void {
  stamp(p, `tie${y0}${run.toFixed(2)}${to}${key}`, x, 0, 0, (q) => {
    const y = TOP + 0.35;
    tube(q, TIE, [[0, y0, OFF], [0, y, OFF], [0, y + 0.22, OFF - 0.06], [0, y + 0.44, OFF - 0.26], [0, to, -run]], 0.17);
    q.lathe(TIE, [[0, y0 - 0.02], [0.2, y0 - 0.02], [0.2, y0 + 0.1], [0.17, y0 + 0.12]], 0, OFF, 12);
    // dark slot in the skin behind the tie, and the arms that hold it
    q.box(DARK, -0.17, 0.17, y0 - 0.2, TOP, -0.02, 0.07);
    for (let h = SOFFIT - 2 * STOREY + BLIND / 2; h < TOP; h += STOREY) if (h > y0) {
      q.box(TIE, -0.07, 0.07, h - 0.24, h + 0.24, 0.05, OFF);
      q.box(DARK, -0.12, 0.12, h - 0.3, h + 0.3, 0.05, 0.12);
      q.limb(DARK, [-0.21, h, OFF], [0.21, h, OFF], 0.055, 0.055, 6);
    }
    // knuckle under the bend
    for (const s of [-1, 1]) { q.limb(TIE, [s * 0.1, y - 0.12, 0.02], [s * 0.22, y - 0.12, 0.02], 0.2, 0.2, 14); q.limb(DARK, [s * 0.2, y - 0.12, 0.02], [s * 0.235, y - 0.12, 0.02], 0.08, 0.08, 8); }
    q.box(TIE, -0.1, 0.1, y - 0.3, y + 0.05, -0.1, OFF);
    q.box(DARK, -0.12, 0.12, TERRACE - 0.1, y - 0.15, -0.16, 0.1);
  });
}

/** outline with its corners rounded off; [x, z, radius] in turn */
export function rounded(o: Array<[number, number, number]>, closed: boolean, step = 0.6): Pt2[] {
  return o.flatMap(([x, z, r], i): Pt2[] => {
    if (!r || (!closed && (i === 0 || i === o.length - 1))) return [[x, z]];
    const [a, b] = [o[(i + o.length - 1) % o.length], o[(i + 1) % o.length]];
    const u = [a, b].map((q): Pt2 => { const l = Math.hypot(q[0] - x, q[1] - z); return [(q[0] - x) / l, (q[1] - z) / l]; });
    const half = Math.acos(Math.max(-1, Math.min(1, u[0][0] * u[1][0] + u[0][1] * u[1][1]))) / 2;
    const [t, m] = [r / Math.tan(half), r / Math.sin(half)];
    const w: Pt2 = [u[0][0] + u[1][0], u[0][1] + u[1][1]];
    const wl = Math.hypot(...w);
    const c: Pt2 = [x + (w[0] / wl) * m, z + (w[1] / wl) * m];
    const [s, e] = u.map(([p, q]) => Math.atan2(z + q * t - c[1], x + p * t - c[0]));
    let turn = e - s;
    if (turn > Math.PI) turn -= 2 * Math.PI;
    if (turn < -Math.PI) turn += 2 * Math.PI;
    const n = Math.max(1, Math.round((Math.abs(turn) * r) / step));
    return Array.from({ length: n + 1 }, (_, k): Pt2 => [c[0] + Math.cos(s + (turn * k) / n) * r, c[1] + Math.sin(s + (turn * k) / n) * r]);
  });
}

/** stretches of a line across a closed outline: along x at z = v, or along z at x = v */
export function across(ring: Pt2[], v: number, along: 0 | 1): Pt2[] {
  const at: number[] = [];
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; const [s, t] = [a[1 - along], b[1 - along]]; if (s > v !== t > v) at.push(a[along] + ((b[along] - a[along]) * (v - s)) / (t - s)); });
  at.sort((a, b) => a - b);
  return Array.from({ length: at.length >> 1 }, (_, i): Pt2 => [at[2 * i], at[2 * i + 1]]);
}
