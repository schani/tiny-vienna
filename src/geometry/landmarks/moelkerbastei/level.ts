import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import info from '../moelkerbastei.json';
import { CUT, Faces, HOUSE, walls, type Block } from '../schottentor/faces';
import type { LevelKind } from '../schottentor/level';
import { CORNER, FLIGHTS, GARDEN, GARDEN_TOP, HOUSES, KERB_LINE, LANDINGS, ringPoint, ringSteps, ringTread, LOW, PATCH, SETTS, steig, steigY, STEPS, stones, TERRACE_W, TERRACES, WIDTH, YARD } from './form';
import { COURT, GRAVEL, ground, KERBS, LANE, PATH, PAVE, ROUND, SLOPE, SLOPE_END, tiles, UNDER, WALL, X0, Z0 } from './ground';

/**
 * What one can stand on on the Mölkerbastei: ramp, lanes, paths, steps and slope, with the very triangles of the model.
 * Heights are those of the model, whose level street lies at 0.2. The model is one rigid piece, so the app must add one and the same lift everywhere,
 * that of the landmark's group (its `base` as the app places it), never the height of the ground at the point; `from` is without that lift too.
 */
const KINDS: LevelKind[] = ['ramp', 'bastion', 'lawn', 'stairs'];
const [RAMP, BASTION, LAWN, STAIRS] = KINDS.map((_, i) => i);
/** how much higher than the feet a surface may lie that is still stepped on */
const STEP = 0.6;

function build(): Faces {
  const cut = info.cuts[0] as Pt2[];
  // squares like those of the grid of heights
  const f = new Faces(X0, Z0, Math.max(...cut.map((q) => q[0])) + 2, Math.max(...cut.map((q) => q[1])) + 2);
  f.later(cut, () => f.flat(CUT, cut, 0));
  for (const r of HOUSES) f.later(r, () => f.flat(HOUSE, r, 0));
  const paved = (kind: number, rings: Pt2[][], lift: number) => { for (const r of rings) f.later(r, (box) => f.list(kind, tiles([r], lift, box)), true); };
  paved(RAMP, [UNDER], -0.03);
  paved(RAMP, [...LANE, ...ROUND], 0);
  paved(BASTION, [...PAVE, ...SETTS], 0.1);
  paved(BASTION, GRAVEL, 0);
  paved(BASTION, PATH, 0.02);
  paved(BASTION, [PATCH], -0.02);
  f.list(BASTION, CORNER);
  paved(LAWN, SLOPE, 0);
  COURT.forEach((r, i) => f.later(r, () => { f.flat(CUT, r, 0); f.flat(i ? BASTION : LAWN, r, YARD); }));
  for (const line of [...KERBS, KERB_LINE]) f.later(line, () => { for (const { at, s, t } of stones(line)) f.quad(BASTION, at(s, -0.1, 0.1), at(t, -0.1, 0.1), at(t, 0.1, 0.1), at(s, 0.1, 0.1)); });
  const strip = (kind: number, d0: number, d1: number, y: number, w0 = 0, w1 = WIDTH) => f.quad(kind, steig(d0, w0, y), steig(d1, w0, y), steig(d1, w1, y), steig(d0, w1, y));
  // the steps stand on the street beside the opening, the yard reaches a little over its edge: both count as inside
  strip(CUT, LANDINGS[0][0], 11.15, 0, -0.22, TERRACE_W[1]);
  for (const [d0, d1, y] of LANDINGS) strip(STAIRS, d0, d1, y);
  for (const [d0, d1, y0, y1] of FLIGHTS) for (let i = 0; i < STEPS; i++) strip(STAIRS, d0 + ((d1 - d0) * i) / STEPS, d0 + ((d1 - d0) * (i + 1)) / STEPS, y0 - ((y0 - y1) * (i + 1)) / STEPS);
  for (const [d0, d1, y] of TERRACES) { strip(LAWN, d0, d1 - 0.3, y + 0.02, ...TERRACE_W); strip(BASTION, d1 - 0.34, d1 + 0.06, y + 0.1, ...TERRACE_W); }
  for (let i = 0; i < ringSteps; i++) {
    const tread = ringTread(i);
    f.quad(CUT, ...tread);
    f.quad(STAIRS, ...tread);
  }
  return f;
}

let faces: Faces | undefined;
/**
 * Surface at (x, z): the highest that is at most a step above `from`, the feet of whoever walks; without `from` the topmost.
 * Undefined inside the houses and outside the opening in the street, but for the Mölker Steig, which stands on the street beside it.
 */
export function level(x: number, z: number, from?: number): { y: number; kind: LevelKind } | undefined {
  const f = (faces ??= build());
  if (!f.find(x, z, from === undefined ? Infinity : from + STEP) || !f.inside || f.house) return undefined;
  return { y: f.y, kind: KINDS[f.kind] };
}

function made(): Block[] {
  const b: Block[] = HOUSES.flatMap((r) => walls(r, 0, 13));
  for (const r of HOUSES) b.push(...walls([r[r.length - 1], r[0]], 0, 13));
  // retaining wall: its foot towards the street, the inner face of its parapet towards the ramp
  for (let i = 0; i + 1 < WALL.length; i++) {
    const [[ax, az, afx, afz, ag, af, ap], [bx, bz, bfx, bfz, bg, bf, bp]] = [WALL[i], WALL[i + 1]];
    const l = Math.hypot(bx - ax, bz - az);
    const [ox, oz] = [(0.45 * (bz - az)) / l, (-0.45 * (bx - ax)) / l];
    const rail = ax > -544 && ag - af > 0.55 ? 0.72 : 0;
    const top = Math.max(ag + ap, bg + (bp - ap > 0.5 ? ap : bp)) + 0.13 + rail;
    b.push([afx, afz, bfx, bfz, Math.min(af, bf), top], [ax + ox, az + oz, bx + ox, bz + oz, Math.min(ag, bg), top]);
    if (i && i + 2 < WALL.length) continue;
    const [x, z, fx, fz] = i ? [bx, bz, bfx, bfz] : [ax, az, afx, afz];
    b.push([fx, fz, x + ox, z + oz, Math.min(af, bf), top]);
  }
  SLOPE_END.slice(3).forEach((e, i) => {
    const a = SLOPE_END[i + 2], n = Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1])), at = (k: number): Pt2 => [a[0] + ((e[0] - a[0]) * k) / n, a[1] + ((e[1] - a[1]) * k) / n];
    for (let k = 0; k < n; k++) b.push([...at(k), ...at(k + 1), -0.6, ground(...at(k)) + 0.16]);
  });
  for (const w of [0.05, 0.95]) for (let i = 0; i < ringSteps; i++) {
    const [x, y, z] = ringPoint(i, w), [u, , v] = ringPoint(i + 1, w);
    b.push([x, z, u, v, -0.65, y + 0.95]);
  }
  // rails and side walls of the steps, a metre at a time; the terraces beside them; the garden's wall
  for (const w of [-0.13, WIDTH + 0.13]) for (let k = 0; k < 12; k++) {
    const [d0, d1] = [k, k + 1].map((v) => v * 0.95 - 0.2);
    const [p, q] = [steig(d0, w, 0), steig(d1, w, 0)];
    b.push([p[0], p[2], q[0], q[2], LOW - 0.8, steigY(d0) + 1.05]);
  }
  for (const [d0, d1, y] of TERRACES) { const r = ([[d0, TERRACE_W[1]], [d1, TERRACE_W[1]], [d1, TERRACE_W[0]]] as Pt2[]).map(([d, w]): Pt2 => { const p: V3 = steig(d, w, 0); return [p[0], p[2]]; }); b.push(...walls(r, LOW - 0.8, y + 0.95)); }
  b.push(...walls(GARDEN, 0, GARDEN_TOP + 0.95));
  return b;
}
/** House walls, retaining wall with parapet and rail, rails of the steps, in the heights of level(). What ends less than 0.3 above the feet, or begins above the head, stops nobody. */
export const blocks: Block[] = made();
