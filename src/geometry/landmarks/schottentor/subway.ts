import earcut from 'earcut';
import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { hash, outward } from '../schottenstift/kit';
import { digits } from './digits';
import { CEILING, inside, PLATFORM, SUBWAYS } from './form';
import { lights, slats } from './hall';

/** Tiled subways between the hall and the stairs across the street. Assumed, in the manner of the hall: see SUBWAYS in form.ts. */
const TILES = ['#cfc8b4', '#c9c1ac', '#d4cdba', '#c5bda8'];
const POSTERS: Array<[ground: Mat, one: Mat, two: Mat]> = [['#1d3f86', '#f1eee4', '#e8b321'], ['#e8b321', '#2f4a34', '#f1eee4'], ['#3f7d4e', '#f1eee4', '#c8102e'], ['#c8102e', '#f1eee4', '#23211f']];

/** framed sheet with plain shapes, no maker's name */
function poster(p: Part, x: number, k: number) {
  const [ground, one, two] = POSTERS[k % POSTERS.length];
  const y = PLATFORM + 0.75;
  p.box('#4b4d4f', x - 0.68, x + 0.68, y, y + 1.75, 0.01, 0.06);
  p.flat(ground, x - 0.62, x + 0.62, y + 0.06, y + 1.69, 0.066, 1.2);
  if (k % 2) { p.arc(one, x, y + 1.05, 0, 0.4, 0.06, 0.07, 0, Math.PI * 2, 20); p.arc(two, x + 0.14, y + 0.95, 0, 0.2, 0.06, 0.074, 0, Math.PI * 2, 16); }
  else for (let i = 0; i < 3; i++) p.flat(i % 2 ? two : one, x - 0.45 + i * 0.32, x - 0.2 + i * 0.32, y + 0.45, y + 0.85 + i * 0.27, 0.07, 1.15);
  p.flat(one, x - 0.45, x + 0.3, y + 0.2, y + 0.26, 0.07, 1.15); p.flat(one, x - 0.45, x + 0.05, y + 0.31, y + 0.35, 0.07, 1.15);
}

/** wall of glazed tiles with a red course, dark skirting and a handrail */
function wall(p: Part, len: number, seed: number) {
  const [y0, y1, s] = [PLATFORM, CEILING + 0.08, 0.3];
  p.flat('#8f8774', 0, len, y0, y1, 0);
  p.box('#4a4540', 0, len, y0, y0 + 0.14, 0, 0.02);
  const n = Math.max(1, Math.round(len / s));
  p.detail(s, () => {
    for (let r = 0; y0 + 0.15 + r * s < y1 - 0.1; r++) for (let i = 0; i < n; i++) {
      const y = y0 + 0.15 + r * s;
      p.flat(r === 5 ? '#a8362c' : TILES[Math.floor(hash(i + seed * 31, r) * 4)], (len * i) / n + 0.004, (len * (i + 1)) / n - 0.004, y + 0.004, Math.min(y1, y + s) - 0.004, 0.008, 1.05);
    }
  });
  if (len < 2) return;
  p.curve(() => p.limb('metal#b0aea6', [0.12, y0 + 0.92, 0.09], [len - 0.12, y0 + 0.92, 0.09], 0.022, 0.022, 7));
  for (let x = 0.4; x < len; x += 1.6) p.limb('metal#b0aea6', [x, y0 + 0.86, 0], [x, y0 + 0.9, 0.09], 0.01, 0.01, 5);
  for (let x = 4.2, k = seed; x < len - 2.5; x += 6.8, k++) poster(p, x, k);
}

/** board hung across the way: the trams for those who come from the stairs (+z), the way out for those from the hall */
function board(): Part {
  const q = new Part();
  const y = PLATFORM + 2.5;
  for (const x of [-1.2, 1.2]) q.limb('#3c3d3e', [x, y + 0.36, 0], [x, CEILING, 0], 0.012, 0.012, 5);
  q.box('#1c4f9c', -1.45, 1.45, y, y + 0.36, -0.04, 0.04, true, 1.2);
  const [trams, exit] = [new Part(), new Part()];
  digits(trams, '#f4f4f0', '37  38  40  41  42', 0.2, y + 0.11, 0.15, 0.045);
  exit.text('#f4f4f0', 'AUSGANG', 0.2, y + 0.11, 0.15, 0.045, 0);
  // arrow straight on
  for (const f of [trams, exit]) { f.tri('#f4f4f0', [-1.3, y + 0.18, 0.045], [-1.04, y + 0.18, 0.045], [-1.17, y + 0.3, 0.045], 1.2); f.flat('#f4f4f0', -1.2, -1.14, y + 0.06, y + 0.18, 0.045, 1.2); }
  q.add(trams, 0, 0, 0); q.add(exit, 0, 0, 0, Math.PI);
  return q;
}

export function subways(p: Part) {
  SUBWAYS.forEach(({ ring, open, door, line }, s) => {
    p.volume(ring, PLATFORM - 0.1, PLATFORM, '#a9a08c', null);
    slats(p, [ring], 0, CEILING, 0.17, 0.12, ['#a39d8f', '#9c9688', '#a9a395'], '#3d3a35', 1.15);
    lights(p, [ring]);
    // a lid wider than the way keeps sun and sky out: its underside closes the gaps between slats and walls
    const lid = offset(outward(ring), 0.4, true), low = CEILING + 0.08;
    p.volume(lid, low, CEILING + 0.4, '#6f6a60', '#6f6a60');
    const t = earcut(lid.flat()).map((i): V3 => [lid[i][0], low, lid[i][1]]);
    for (let i = 0; i < t.length; i += 3) {
      const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
      if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) p.tri('#3d3a35', a, b, c); else p.tri('#3d3a35', a, c, b);
    }
    ring.forEach((a, i) => {
      if (open.includes(i)) return;
      const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const inwards = inside(ring, (a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * 0.05, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * 0.05);
      const [from, to]: [Pt2, Pt2] = inwards ? [a, b] : [b, a];
      p.on(from, to, (q, len) => wall(q, len, i + s * 5));
    });
    // beam over the gap in the hall's wall
    p.on(door[0], door[1], (q, len) => q.box('#7c766b', 0, len, CEILING - 0.12, CEILING + 0.06, -0.12, 0.12, true));
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (const t of l > 14 ? [2.2, l - 5] : i ? [] : [2.2]) p.add(board(), a[0] + ((b[0] - a[0]) * t) / l, 0, a[1] + ((b[1] - a[1]) * t) / l, Math.atan2(b[0] - a[0], b[1] - a[1]));
    }
  });
}
