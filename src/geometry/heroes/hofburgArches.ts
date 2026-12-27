import type { Pt2 } from '../../types';
import type { Mat, Part, Win } from './iconicKit';

/** The kit's walls, panes and frames with round arches of N chords. */
const N = 28;
const arc = (o: Win, r = o.w / 2) => Array.from({ length: N + 1 }, (_, i): Pt2 => [o.x - Math.cos((Math.PI * i) / N) * r, o.hi - o.w / 2 + Math.sin((Math.PI * i) / N) * r]);

export function archWall(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[], z = 0, depth = 0.28) {
  p.wall(m, x0, x1, y0, y1, wins.map((o) => ({ ...o, arch: false })), z, depth);
  for (const o of wins) {
    if (!o.arch || o.hi - o.w / 2 < y0 || o.hi > y1) continue;
    const line = arc(o);
    for (let i = 0; i < N; i++) {
      const [a, b] = [line[i], line[i + 1]];
      p.quad(m, [...a, z], [...b, z], [b[0], o.hi, z], [a[0], o.hi, z]);
      p.quad(m, [...a, z - depth], [...b, z - depth], [...b, z], [...a, z], 0.72);
    }
  }
}

export function archPane(p: Part, o: Win, z: number, frame: Mat, cols = 2, rows = 0, bar = 0.09, glass = '#3a4a54') {
  if (!o.arch) return p.pane(o, z, frame, cols, rows, bar, glass);
  const top = o.hi - o.w / 2;
  p.pane({ ...o, arch: false, hi: top + bar / 2 }, z, frame, cols, rows || 1, bar, glass);
  const line = arc(o);
  for (let i = 0; i < N; i++) p.tri(`glass${glass}`, [o.x, top, z], [...line[i + 1], z], [...line[i], z], 1.35);
  p.arc(frame, o.x, top, o.w / 2 - bar, o.w / 2, z, z + 0.03, 0, Math.PI, N);
  p.flat(frame, o.x - bar / 2, o.x + bar / 2, top, o.hi, z + 0.03);
}

export function archSurround(p: Part, m: Mat, o: Win, z: number, w = 0.2, d = 0.1, sill = 0.16) {
  if (!o.arch) return p.surround(m, o, z, w, d, sill);
  const top = o.hi - o.w / 2;
  for (const s of [-1, 1]) p.box(m, o.x + (s * (o.w + w)) / 2 - w / 2, o.x + (s * (o.w + w)) / 2 + w / 2, o.lo, top, z, z + d);
  p.arc(m, o.x, top, o.w / 2, o.w / 2 + w, z, z + d, 0, Math.PI, N);
  if (sill) p.box(m, o.x - o.w / 2 - w - 0.06, o.x + o.w / 2 + w + 0.06, o.lo - sill, o.lo, z, z + d + 0.1);
}

/** segmental hood over an opening, see Part.hood */
export function archHood(p: Part, m: Mat, x: number, hw: number, b: number, z: number, d = 0.42, rise = hw * 0.42) {
  p.hood(m, x, hw, b, z, 0, d);
  const w = hw + 0.06;
  const r = (w * w + rise * rise) / (2 * rise);
  const [a, y] = [Math.asin(w / r), b + 0.22 + rise - r];
  const [from, to] = [Math.PI / 2 - a, Math.PI / 2 + a];
  p.arc(m, x, y, r, r + 0.14, z, z + d, from, to, 16);
  p.prism(m, Array.from({ length: 17 }, (_, i): Pt2 => [x + Math.cos(from + (2 * a * i) / 16) * r, y + Math.sin(from + (2 * a * i) / 16) * r]), z, z + d * 0.4);
}
