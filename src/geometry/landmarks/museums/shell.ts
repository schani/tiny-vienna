import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { BOND, consoles, courses, crown, dressed, ground, TOE, SOFFIT, upper, Y, type Member, type Spec } from './front';
import { teeth } from './lean';
import { rustic, ZINC_DARK, type Style } from './parts';

/**
 * Outer walls of both museums in their own axes: x to the right along the entrance front, z out of it, dome over 0, 0.
 * Plan from the city's building model and orthophoto, axes counted on photographs of every side.
 */
const flat = (x: number): Member => ({ x, kind: 'flat', e: 0.25 });
const col = (x: number, e: number, statue = false): Member => ({ x, kind: 'column', e, statue });
const free = (x: number, e: number, statue = false): Member => ({ x, kind: 'free', e, statue });

const WING = 55.8;
const wing: Spec = { len: WING, members: Array.from({ length: 10 }, (_, i) => col(0.9 + 6 * i, 0.85)), wins: Array.from({ length: 9 }, (_, i) => 3.9 + 6 * i), rails: [[0, WING, 0.85]] };
const corner: Spec = { returns: [true, true], len: 14.2, members: [0.98, 3.98, 10.22, 13.22].map((x) => col(x, 0.8, true)), wins: [7.1], niches: [2.48, 11.72], rich: true, rough: [[0, 0.34], [13.86, 14.2]], rails: [[0, 14.2, 0.8]] };
const M = 34;
export const side: Spec = {
  returns: [true, true], len: 68,
  members: [...[-31.6, -29.7, -23.4, -17.3, 17.3, 23.4, 29.7, 31.6].map((x) => flat(M + x)), ...[-11.05, -9.15, -3.1, 3.1, 9.15, 11.05].map((x) => free(M + x, 1.5, true))].sort((a, b) => a.x - b.x),
  wins: [-26.5, -20.5, -14.3, -6, 0, 6, 14.3, 20.5, 26.5].map((x) => M + x),
  rough: [[0, 1.85], [66.15, 68]],
  rails: [[0, 22.2, 0.25], [22.2, 25.6, 1.5], [25.6, 30.2, 0.25], [30.2, 31.6, 1.5], [31.6, 36.4, 0.25], [36.4, 37.8, 1.5], [37.8, 42.4, 0.25], [42.4, 45.8, 1.5], [45.8, 68, 0.25]],
};
export const pylon: Spec = { len: 5.9, members: [free(0.98, 1.6, true), free(4.92, 1.6, true)], wins: [], niches: [2.95], porch: true, rich: true, rails: [[0, 5.9, 1.6]] };
export const middle: Spec = { len: 17.4, members: [flat(0.36), col(5.7, 0.95), col(11.7, 0.95), flat(17.04)], wins: [2.7, 8.7, 14.7], rich: true, rails: [[0, 17.4, 0.95]] };
export const rear: Spec = { ...middle, members: [flat(0.36), col(5.7, 0.85, true), col(11.7, 0.85, true), flat(17.04)], rails: [[0, 17.4, 0.85]] };

/** names on the red tablets as read on photographs, from left to right as seen from outside, `front` for the corner blocks beside the entrance (which of the two has Columbus is a guess after the order of the dates); those nobody has photographed legibly stay blank */
export const NAMES: Record<string, { front: Array<{ names: string[]; tags: string[] } | undefined>; corners: Array<{ names: string[]; tags: string[] }>; wings: string[][]; pylons: string[]; middle: string[] } | undefined> = {
  nhm: {
    front: [{ names: ['IMANUEL KANT'], tags: ['COLUMBUS', 'VASCO/DE/GAMA'] }, undefined],
    corners: [{ names: ['THALES V. MILET'], tags: ['JASON', 'KOLAIOS/VON/SAMOS'] }, { names: ['G. MERCATOR'], tags: ['ALEXANDER/DER/GROSSE', 'JULIUS/CAESAR'] }],
    wings: [['ANAXIMANDER', '', '', '', '', '', '', '', 'NIKANDER KOL.'], ['MOH. BEN GEBER']],
    pylons: ['NOAH', 'MOSES'],
    middle: ['PYTHAGORAS', 'SOKRATES', 'PLATO'],
  },
};

/** face of the beams all round, half of it; walked with the outside to the left hand of the map */
const HALF: Pt2[] = [
  [8.7, 16.25], [8.7, 17.8], [14.75, 17.8], [14.75, 10.85], [70.2, 10.85], [70.2, 14.7], [84.85, 14.7],
  ...[[-8.3, -11.7], [-16.3, -17.7], [-22.5, -23.9], [-28.5, -31.9]].flatMap(([a, b]): Pt2[] => [[84.85, a], [86.1, a], [86.1, b], [84.85, b]]),
  [84.85, -54.9], [70.2, -54.9], [70.2, -50.7], [14.75, -50.7], [14.75, -56.8], [8.7, -56.8], [8.7, -55.45],
];
export const RING: Pt2[] = [...HALF, ...[...HALF].reverse().map(([u, v]): Pt2 => [-u, v])];
export const COURTS: Pt2[][] = [1, -1].map((s) => [[14.6 * s, -9.9], [64.4 * s, -9.9], [64.4 * s, -30.4], [14.6 * s, -30.4]] as Pt2[]);

/** plain return of rough blocks between two planes of the front */
function turn(p: Part, s: Style, len: number, rail: boolean, left: boolean) {
  const o: Spec = { len, returns: [left, !left], members: [], wins: [], rails: [[0, len, 0.2]] };
  ground(p, s, o);
  p.flat(s.wall, 0, len, Y.terrace - 0.05, Y.beam + 0.1, 0);
  rustic(p, s, 0.02, len - 0.02, Y.terrace, Y.beam, 0, 0.09, 0.6, 1.6);
  crown(p, s, o, rail);
}

export function shell(p: Part, s: Style) {
  const front = (a: Pt2, b: Pt2, o: Spec, f = true) => p.on(a, b, (q) => {
    ground(q, s, o);
    upper(q, s, o);
    crown(q, s, o);
    if (f) consoles(q, s, frieze(o));
  });
  for (const k of [-1, 1]) {
    const w = (u: number, v: number): Pt2 => [u, v];
    const [a, b] = k < 0 ? [-70.4, -14.6] : [14.6, 70.4];
    front(w(a, 10), w(b, 10), wing);
    const n = NAMES[s.key];
    const i = k > 0 ? 0 : 1;
    front(w(b, -49.85), w(a, -49.85), { ...wing, names: n?.wings[i] });
    const [c, d] = k < 0 ? [-84.6, -70.4] : [70.4, 84.6];
    front(w(c, 13.9), w(d, 13.9), { ...corner, ...n?.front[1 - i] });
    front(w(d, -54.1), w(c, -54.1), { ...corner, ...n?.corners[i] });
  }
  front([84.6, 13.9], [84.6, -54.1], side);
  front([-84.6, -54.1], [-84.6, 13.9], side);
  // returns: corner blocks against the wings, middle block against the wings
  const back = (a: Pt2, b: Pt2, rail = true) => p.on(a, b, (q, l) => turn(q, s, l, rail, Math.abs(a[1]) > Math.abs(b[1])));
  back([-70.4, 13.9], [-70.4, 10]);
  back([70.4, 10], [70.4, 13.9]);
  back([70.4, -54.1], [70.4, -49.85]);
  back([-70.4, -49.85], [-70.4, -54.1]);
  back([14.6, 16.2], [14.6, 10], false);
  back([-14.6, 10], [-14.6, 16.2], false);
  back([14.6, -49.85], [14.6, -55.2]);
  back([-14.6, -55.2], [-14.6, -49.85]);
  // solid ends of the balustrades at the corners
  for (const k of [-1, 1]) for (const [u, v] of [[84.3, 14.2], [84.3, -54.4], [70.75, 14.2], [70.75, -54.4], [70.4, 10.5], [70.4, -50.35], [14.4, -56.4]] as Pt2[]) {
    p.box(s.stone, k * u - 0.62, k * u + 0.62, Y.roof, Y.attic - 0.12, v - 0.62, v + 0.62, true);
    p.box(s.stone, k * u - 0.7, k * u + 0.7, Y.attic - 0.16, Y.attic, v - 0.7, v + 0.7, true);
  }
  // the four projections of each long side turn back to the wall
  for (const k of [-1, 1]) for (const [a, b] of [[-8.3, -11.7], [-16.3, -17.7], [-22.5, -23.9], [-28.5, -31.9]]) for (const v of [a - 0.3, b + 0.3]) p.box(s.stone, Math.min(k * 84.4, k * 85.8), Math.max(k * 84.4, k * 85.8), Y.roof, Y.attic, v - 0.28, v + 0.28, true);
  // outer corners: plinth and string courses run round, the beams are closed from below
  const post: Pt2[] = [[0.05, Y.string], [0.09, Y.string], [0.22, Y.string + 0.06], [0.22, Y.string + 0.26], [0.16, Y.string + 0.32], [0.05, Y.sill], [0.05, Y.ground + 0.02]];
  for (const k of [-1, 1]) for (const [u, v, du, dv] of [[84.6, 13.9, 0.25, 0.8], [84.6, -54.1, 0.25, -0.8], [70.4, 13.9, -0.2, 0.8], [70.4, -54.1, -0.2, -0.8], [14.6, 16.2, 0.15, 1.6], [14.6, -55.2, 0.15, -1.6]]) {
    const [a, b] = [k * u, k * (u - Math.sign(du) * 0.5)].sort((x, y) => x - y);
    const [c, d] = [v, v - Math.sign(dv) * 0.5].sort((x, y) => x - y);
    const o: Pt2[] = [[a, d], [b, d], [b, c], [a, c]];
    // The old square post covered half a metre of both plinths and cut
    // through the blocks. Stop both walls at one joint and lay the return once.
    const q = new Part();
    const path: Pt2[] = [[-BOND, 0], [0, 0], [0, -BOND]];
    dressed(q, s.stone, path, TOE, 0.045);
    courses(q, s, path, 5, 0.09, k * u + v);
    const angle = Math.atan2(Math.sign(k * du), Math.sign(dv)) - Math.PI / 4;
    p.add(q, k * u, 0, v, angle);
    p.run(o, post, s.rough, true);
    p.run(o, [[0.05, Y.terrace - 0.05], [0.05, Y.beam + 0.05]], s.rough, true);
    const [e, f] = [k * u, k * (u + du)].sort((x, y) => x - y);
    const [g, h] = [v, v + dv].sort((x, y) => x - y);
    for (const y of [Y.beam, Y.ground]) p.quad(SOFFIT, [e, y, g], [f, y, g], [f, y, h], [e, y, h], 1.25);
  }
  cornices(p, s);
}

/** consoles: a wide one over every pier, narrow ones between them about 1.5 m apart */
export function frieze(o: Spec): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  const e = (x: number) => o.rails.find(([a, b]) => x >= a && x <= b)?.[2] ?? 0;
  const xs = o.members.map((m) => m.x);
  for (const x of xs) out.push([x, 1.02, e(x)]);
  const walls = [0.35, ...xs, o.len - 0.35];
  for (let i = 0; i + 1 < walls.length; i++) {
    const l = walls[i + 1] - walls[i];
    const n = Math.max(0, Math.round(l / 1.5) - 1);
    for (let k = 1; k <= n; k++) {
      const x = walls[i] + (k * l) / (n + 1);
      const [q, a, b] = [e(x), e(x - 0.3), e(x + 0.3)];
      if (a === q && b === q) out.push([x, 0.48, q]);
    }
  }
  return out;
}

/** both cornices all round with their brackets, and the lead over them */
function cornices(p: Part, s: Style) {
  p.run(RING, [[0, 11.55], [0, 11.7], [0.05, 11.72], [0.05, 11.86], [0.11, 11.92], [0.11, 11.97], [0, 12], [0, 12.86], [0.1, 12.88], [0.12, 12.95], [0.62, 12.99], [0.62, 13.2], [0.7, 13.28], [0.76, 13.44], [0.76, 13.5]], s.stone, true);
  p.run(RING, [[0.78, 13.48], [0.78, 13.52], [-0.4, 13.62]], ZINC_DARK, true);
  p.run(RING, [[0, 24.2], [0, 24.42], [0.05, 24.44], [0.05, 24.68], [0.12, 24.76], [0.14, 24.9], [0.02, 24.95], [0.02, 25.58], [0.1, 25.62], [0.14, 25.7], [0.2, 25.72], [0.2, 25.98], [1, 26], [1, 26.2], [1.08, 26.26], [1.18, 26.42], [1.18, 26.48]], s.stone, true);
  p.run(RING, [[1.2, 26.46], [1.2, 26.5], [-0.6, 26.6]], ZINC_DARK, true);
  RING.forEach((a, i) => {
    const b = RING[(i + 1) % RING.length];
    p.on(a, b, (q, l) => {
      if (l < 1.2) return;
      teeth(q, s.stone, 0, l, 25.77, 25.99, 0.2, 0.92, 0.62, 0.3);
      teeth(q, s.stone, 0, l, 25.59, 25.7, 0.03, 0.17, 0.32, 0.17);
      // small blocks under the lower cornice
      teeth(q, s.stone, 0, l, 12.9, 12.99, 0.1, 0.54, 0.75, 0.36);
    });
  });
}
