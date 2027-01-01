import type { Tint, V2, V3 } from '../heroes/churchKit';
import { STROKES } from '../dom/insideKit';
import type { HallKit } from './kit';
import STONES from './stones.json';

/**
 * Roman stones of Dacia, most of them from the camp of the thirteenth legion at Apulum, which came to the court library by ship under Charles VI and were set in the walls of its staircase.
 * What they say, line by line, and how large they are: Epigraphic Database Heidelberg (edh.ub.uni-heidelberg.de, CC BY-SA 4.0), all stones it keeps in the "Nationalbibliothek"; the measures
 * of those it has none for are taken from their kind.
 */
export interface Stone { id: string; kind: string; h: number; w: number; lines: string[] }
export const stones: Stone[] = STONES;

const WIDE: Record<string, number> = { I: 1.9, ' ': 2.3, '.': 1.6, '|': 3.4, M: 5.5, N: 5.4, O: 5.3, Q: 5.6, E: 4.6, F: 4.5, L: 4.4, T: 4.9, S: 4.7, P: 4.7, B: 4.8 };
/** letters the cathedral has no use for: Q, and the sign of a centurion */
const MORE: Record<string, V2[][]> = { Q: [...STROKES.O, [[2.2, 1.6], [4.6, -0.9]]], '|': [[[2.6, 6], [0.6, 5.2], [0.6, 0.8], [2.6, 0]]] };
const wide = (c: string) => WIDE[c] ?? 5.1;
/** a line of letters cut into stone as a groove with two sloping sides, its middle at x; `most`: metres it may take */
function carve(k: HallKit, t: Tint, line: string, y: number, size: number, most: number, z: number, left: number | null) {
  const s0 = size / 6, long = [...line].reduce((n, c) => n + wide(c), -1) * s0, squeeze = Math.min(1, most / long), s = s0;
  let x = left ?? (-long * squeeze) / 2;
  const at = (u: number, v: number, o: number): V3 => [u, v, z + o];
  for (const c of line) {
    const strokes: V2[][] = MORE[c] ?? STROKES[c] ?? [], off = c === 'I' ? -1.4 : 0;
    const p = ([u, v]: V2): V2 => [x + (u + off) * s * squeeze, y + v * s];
    const groove = (a: V2, b: V2, h: number) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], e = h * 0.7, A: V2 = [a[0] - dx * e, a[1] - dy * e], B: V2 = [b[0] + dx * e, b[1] + dy * e], n: V2 = [-dy * h, dx * h], up = Math.min(0.0022, h * 0.75);
      for (const q of [1, -1]) {
        const o1 = at(A[0] + n[0] * q, A[1] + n[1] * q, up), o2 = at(B[0] + n[0] * q, B[1] + n[1] * q, up), i1 = at(a[0], a[1], 0.0003), i2 = at(b[0], b[1], 0.0003);
        if (q > 0) k.quad(t, i1, i2, o2, o1); else k.quad(t, i2, i1, o1, o2);
      }
    };
    for (const line_ of strokes) for (let j = 0; j + 1 < line_.length; j++) {
      const [a, b] = [line_[j], line_[j + 1]], steep = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) * 1.2;
      groove(p(a), p(b), s * (steep ? 0.42 : 0.27));
      // small feet where an upright ends
      for (const v of [a, b]) if (steep && (v[1] === 0 || v[1] === 6) && Math.abs(b[0] - a[0]) < 0.5) groove(p([v[0] - 0.75, v[1]]), p([v[0] + 0.75, v[1]]), s * 0.2);
    }
    x += wide(c) * s * squeeze;
  }
}

/** stands with its foot at 0 against the wall, 0.13 of it before the wall; `no` in the list */
export function lapis(k: HallKit, no: number) {
  const { kind, h, w, lines } = stones[no % stones.length], tone = ['#a89d8a', '#b3a892', '#9d9485', '#ada08b', '#a49a8c'][no % 5], t: Tint = `plain:${tone}`, dark: Tint = `plain:${['#6e6557', '#776c5b', '#675f54', '#7a5b4a', '#6b6357'][no % 5]}`, D = 0.13;
  // a worn block: its edge is never quite straight
  const worn = (i: number) => 0.004 * Math.sin(i * 2.3 + no * 1.7) + 0.003 * Math.sin(i * 5.1 + no);
  const block = (hw: number, y0: number, y1: number, d: number) => {
    const n = 10, L: V2[] = Array.from({ length: n + 1 }, (_, i): V2 => [-hw + worn(i), y0 + ((y1 - y0) * i) / n]), R: V2[] = Array.from({ length: n + 1 }, (_, i): V2 => [hw + worn(i + 20), y0 + ((y1 - y0) * i) / n]);
    k.slab(t, [...R, ...L.reverse()], -0.02, d - 0.008);
    k.slab(t, [...R.map(([a, b]): V2 => [a - 0.008, Math.min(y1 - 0.008, Math.max(y0 + 0.008, b))]), ...L.map(([a, b]): V2 => [a + 0.008, Math.min(y1 - 0.008, Math.max(y0 + 0.008, b))])], d - 0.01, d);
  };
  const path = (hw: number, d: number): V2[] => [[-hw, -0.02], [-hw, d], [hw, d], [hw, -0.02]];
  let y0 = 0, y1 = h, hw = w / 2, face = D;
  if (kind === 'altar' || kind === 'base') {
    // foot and head with their mouldings, the body between them a little narrower
    const foot = h * 0.13, head = h * (kind === 'altar' ? 0.17 : 0.12), o = 0.035;
    hw = w / 2 - o; face = D - o; y0 = foot; y1 = h - head;
    block(hw, foot * 0.8, h - head * 0.8, face);
    k.mould(t, path(hw, face), [[o, 0], [o, foot * 0.55], [o * 0.9, foot * 0.62], [o * 0.45, foot * 0.7], [o * 0.4, foot * 0.8], [o * 0.15, foot * 0.88], [0, foot]]);
    k.mould(t, path(hw, face), [[0, h - head], [o * 0.2, h - head * 0.92], [o * 0.35, h - head * 0.85], [o * 0.8, h - head * 0.74], [o, h - head * 0.68], [o, h - head * 0.42], [o * 0.9, h - head * 0.4], [-0.06, h - head * 0.4]]);
    if (kind === 'altar') {
      // rolls at both ends of the top, a low gable between
      for (const e of [-1, 1]) { const c = e * (w / 2 - 0.055); k.tube(t, [[c, h - head * 0.4 + 0.035, 0], [c, h - head * 0.4 + 0.035, D + 0.004]], 0.042, 14); k.ball(t, [c, h - head * 0.4 + 0.035, D], [0.03, 0.03, 0.012], 10); }
      k.slab(t, [[-w / 2 + 0.1, h - head * 0.42], [w / 2 - 0.1, h - head * 0.42], [0, h - head * 0.05]], 0, face + 0.012);
    } else k.box(t, -w / 2 + 0.01, w / 2 - 0.01, h - head * 0.42, h, -0.02, D - 0.015);
  } else {
    block(hw, 0, h, face);
    const f = kind === 'tabula' ? 0.055 : 0.05, gable = kind === 'stele' ? h * 0.2 : 0;
    y0 = f + 0.02; y1 = h - f - gable - 0.02; 
    k.rib(t, [[-hw + f, f], [hw - f, f], [hw - f, h - f - gable], [-hw + f, h - f - gable], [-hw + f, f]], (u, v, o) => [u, v, face + o], 0.024, 0.012);
    if (gable) {
      const g = h - gable;
      k.rib(t, [[-hw + f, g], [hw - f, g], [0, h - f * 0.8], [-hw + f, g]], (u, v, o) => [u, v, face + o], 0.022, 0.012);
      // a rosette in the gable, leaves in the corners over it
      const m = g + gable * 0.34, r = gable * 0.2;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; k.ball(t, [Math.cos(a) * r * 0.6, m + Math.sin(a) * r * 0.6, face], [r * 0.42, r * 0.42, 0.013], 10); }
      k.ball(t, [0, m, face + 0.004], [r * 0.26, r * 0.26, 0.016], 10);
      for (const e of [-1, 1]) for (let i = 0; i < 3; i++) k.ball(t, [e * (hw - f - 0.035 - i * 0.03), h - f - 0.02 - i * 0.012, face], [0.026, 0.017, 0.01], 8);
    }
    hw -= f + 0.012;
  }
  // letters: the first line and the last often larger, the size as large as they fit
  const n = lines.length, big = (i: number) => (i === 0 && lines[0].length < 8 ? 1.3 : 1), total = lines.reduce((s, _, i) => s + big(i), 0), high = Math.min(0.085, ((y1 - y0 - 0.04) / total) * 0.68), gap = Math.min(high * 1.55, (y1 - y0 - 0.04) / total);
  let y = y1 - Math.max(0.02, (y1 - y0 - gap * total) * 0.4);
  lines.forEach((l, i) => {
    y -= gap * big(i);
    const middle = l.length < 9 || (kind !== 'tabula' && (i === 0 || i === n - 1));
    carve(k, dark, l, y, high * big(i), 2 * hw - 0.05, face, middle ? null : -hw + 0.025);
  });
}
