import type { Pt2 } from '../../types';
import type { Part, V3 } from '../heroes/iconicKit';
import type { OutlineEdge, WallSpan } from '../roofModel';
import type { FrontPlan } from './plan';

/** Main cornice and last masonry course can be different heights (Graben 26–28).
 * A row with no windows still builds a wall. Honour the same overrides as drawFront. */
export function frontHeight(plan: FrontPlan, i: number): number {
  let top = plan.top;
  for (const [k, row] of plan.rows.entries()) {
    if (row.lines && !row.lines.includes(i)) continue;
    top = Math.max(top, (plan.lines[i].rows?.[k]?.y ?? row.y)[1]);
  }
  return top;
}

/** Clip a rising verge at its actual intersection with the front. Rejecting the
 * whole span when one end was low left the upper triangle open to the sky. */
export function aboveFront(edge: OutlineEdge, top: number, clear = Infinity): OutlineEdge {
  const spans: WallSpan[] = [];
  for (const s of edge.spans) {
    const high = Math.max(s.ya, s.yb);
    if (high >= clear || high <= top + 0.05) continue;
    if (Math.min(s.ya, s.yb) >= top) spans.push(s);
    else {
      const t = s.a + ((top - s.ya) / (s.yb - s.ya)) * (s.b - s.a);
      spans.push(s.ya < top ? { ...s, a: t, ya: top } : { ...s, b: t, yb: top });
    }
  }
  return { ...edge, spans };
}

/** Return the survey wall behind a recessed attic. The measured deck remains
 * the head of the recess. Close the sill, soffit and the two jambs as well. */
export function recessedAttic(p: Part, a: Pt2, b: Pt2, edge: OutlineEdge, top: number, depth: number, stone: string) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz);
  if (!len) return;
  const v = (t: number, y: number, d = 0): V3 => [a[0] + t * dx - (d * dz) / len, y, a[1] + t * dz + (d * dx) / len];
  for (const [i, s] of edge.spans.entries()) {
    const l = v(s.b, top),
      r = v(s.a, top),
      u = v(s.b, s.yb),
      w = v(s.a, s.ya);
    const lb = v(s.b, top, depth),
      rb = v(s.a, top, depth),
      ub = v(s.b, s.yb, depth),
      wb = v(s.a, s.ya, depth);
    p.quad(stone, lb, rb, wb, ub, 0.73);
    p.quad('metal#82827e', l, r, rb, lb);
    p.quad(stone, ub, wb, w, u, 0.68);
    const prev = edge.spans[i - 1],
      next = edge.spans[i + 1];
    const right = prev?.b === s.a ? prev.yb : top,
      left = next?.a === s.b ? next.ya : top;
    if (right < s.ya) p.quad(stone, v(s.a, right), w, wb, v(s.a, right, depth));
    if (left < s.yb) p.quad(stone, v(s.b, left, depth), ub, u, v(s.b, left));
  }
}
