import type { Pt2 } from '../../../types';
import type { Part } from '../../heroes/iconicKit';
import { colonnade, gabled, paired, riverFront } from './centre';
import { LEGS, long, RING, type Leg } from './plan';
import { bandLine, EAVES, EAVE_SKINS, EAVE, LEDGE, ledgeLine, mouldLine, RUST, TRIM, WALL, wing, BASE, MOULD, SHEET } from './parts';

const PITCH = 4.28;
/** axes spread evenly over a stretch */
const spread = (l: number, n = Math.max(1, Math.round(l / PITCH))) => Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n);

/** k counts on from the north; the fronts away from the Ring get simpler heads */
function draw(p: Part, l: Leg, k: number) {
  p.on(l.a, l.b, (q, len) => {
    if (l.kind === 'colonnade') return colonnade(q, len);
    if (l.kind === 'gabled') return gabled(q, len, k);
    if (l.kind === 'paired') return paired(q, len, k);
    if (l.kind === 'round') {
      wing(q, len, k % 2 ? [] : [len / 2], { plain: k > 28, heads: k, w: 1.2 });
      return;
    }
    if (l.kind === 'back') {
      // plain wall between the middle block and the lower wings
      return wing(q, len, len > 8 ? spread(len, 2) : [len / 2], { plain: k > 28, heads: k });
    }
    if (l.kind === 'rear') return gabled(q, len, k, true);
    if (l.kind === 'river') return riverFront(q, len);
    if (l.kind === 'corner') {
      wing(q, len, spread(len, 2), { plain: k > 28, heads: k });
      for (const x of [0.36, len - 0.36]) for (let y = LEDGE + 0.3; y < 25.4; y += 1.06) q.box(TRIM, x - 0.34, x + 0.34, y, y + 0.98, 0, 0.07);
      return;
    }
    wing(q, len, spread(len), { plain: k > 28, heads: k });
  });
}
export function fronts(p: Part) {
  LEGS.forEach((l, i) => {
    draw(p, l, i * 3);
    const n = LEGS[(i + 1) % LEGS.length];
    const gap: Leg = { a: l.b, b: n.a, kind: 'short' };
    if (long(gap) < 0.05) return;
    // return where the next stretch stands further out or back
    p.on(gap.a, gap.b, (q, len) => {
      q.wall(BASE, 0, len, 0.2, 2.36, [], 0.14);
      q.wall(RUST, 0, len, 2.36, MOULD, []);
      for (let j = 0; j < 8; j++) q.box(RUST, 0, len, 2.36 + j * 0.7425, 2.36 + j * 0.7425 + 0.672, 0, 0.1);
      q.wall(WALL, 0, len, MOULD, EAVE, []);
    });
  });
  // foot and rows of stone meet at the corners
  RING.forEach((v, i) => {
    const [a, b] = [RING[(i + RING.length - 1) % RING.length], RING[(i + 1) % RING.length]];
    const to = (e: Pt2, d: number): Pt2 => { const l = Math.hypot(e[0] - v[0], e[1] - v[1]); const k = Math.min(0.45, d / l); return [v[0] + (e[0] - v[0]) * k, v[1] + (e[1] - v[1]) * k]; };
    p.run([to(a, 0.32), v, to(b, 0.32)], [[0.143, 0.2], [0.143, 2.3], [0.02, 2.36]], BASE);
    for (let j = 0; j < 8; j++) { const y = 2.36 + j * 0.7425; p.run([to(a, 0.32), v, to(b, 0.32)], [[0, y], [0.103, y + 0.01], [0.103, y + 0.665], [0, y + 0.672]], RUST); }
  });
  p.run(RING, mouldLine, TRIM, true);
  p.run(RING, ledgeLine, TRIM, true);
  p.run(RING, bandLine, TRIM, true);
  p.run(RING, EAVES, EAVE_SKINS, true);
}
