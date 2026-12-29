import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { crown, door } from '../parlament/order';
import { CARVED, casement, foot, GLASS, groundWindow, GROUND, L, mezz, mezzWindow, once, parapet, quoins, red, RED, STONE, vase, WOOD } from './members';

/**
 * Wings on the Wipplingerstraße and the Börsegasse, corner pavilions and the arcaded links beside the middle blocks.
 * After Commons "Börse Wien 01" and "03"; the axes and heights come from a camera fitted to the outline in the first of them.
 */

export const LINK = -5.3;
export const [P0, P1] = [33.0, 42.2];
export const [Z0, Z1, Z2, Z3] = [-5.2, -19.1, -77.0, -90.9];
export const WING = 41.5;
/** levels of the lower fronts: belt, cornice, roof */
const S = { belt: 11.05, under: 10.36, beam: 16.45, roof: 17.96, mezz: [7.78, 9.34] as Pt2, tower: 21.86, top: 22.62 };
const OCHRE = '#e8dfd0';

/** small column or half column with an Ionic (or plain, round) head */
function post(q: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, ionic = true) {
  const n = r < 0.2 ? 6 : 8;
  const cap = y1 - r * (ionic ? 0.95 : 1.1);
  const rows: Pt2[] = [[r * 1.3, y0 + r * 0.35], [r * 1.34, y0 + r * 0.6], [r * 1.08, y0 + r * 0.72], [r, y0 + r * 1.05], [r * 0.97, y0 + (y1 - y0) * 0.45], [r * 0.85, cap], [r * (ionic ? 0.95 : 1.22), y1 - r * (ionic ? 0.5 : 0.35)]];
  q.box(m, x - r * 1.4, x + r * 1.4, y0, y0 + r * 0.35, z - r * 0.2, z + r * 1.4);
  q.curve(() => {
    const at = (i: number, [a, y]: Pt2): V3 => { const t = -Math.PI / 2 + (Math.PI * i) / n; return [x + Math.sin(t) * a, y, z + Math.cos(t) * a]; };
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) q.quad(m, at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1]));
  });
  q.box(m, x - r * 1.35, x + r * 1.35, y1 - r * 0.35, y1, z - r * 0.2, z + r * 1.35);
  if (!ionic) return;
  for (const e of [-1, 1]) {
    q.arc(m, x + e * r * 1.12, y1 - r * 0.62, 0, r * 0.5, z - r * 0.1, z + r * 1.2, 0, Math.PI * 2, 6);
    q.arc('#c6beae', x + e * r * 1.12, y1 - r * 0.62, r * 0.18, r * 0.32, z + r * 1.2, z + r * 1.24, 0, Math.PI * 2, 5);
  }
}

/** places of the lights and of the columns beside them */
const lights = (n: number): number[] => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * 1.56);
const posts = (n: number): number[] => Array.from({ length: n + 1 }, (_, i) => (i - n / 2) * 1.56);
const LIGHT = { w: 0.88, lo: 11.98, hi: 14.16 };

/** two or three round-headed lights between Ionic columns under a gable, on balusters */
export function gabled(p: Part, x: number, n: number) {
  const hw = n * 0.78 + 0.26;
  p.add(once(`gabled${n}`, (q) => {
    const [z, d] = [0, 0.24];
    q.wall(STONE, -hw, hw, S.belt, 14.42, lights(n).map((c): Win => ({ x: c, ...LIGHT, arch: true })), z + 0.05, 0.36);
    q.box(STONE, -hw - 0.1, hw + 0.1, S.belt, S.belt + 0.14, 0, d + 0.24);
    q.box(STONE, -hw - 0.12, hw + 0.12, 11.82, 11.95, 0, d + 0.26);
    for (const c of posts(n)) {
      q.box(STONE, c - 0.3, c + 0.3, S.belt + 0.14, 11.82, 0, d + 0.2);
      post(q, STONE, c, 0.1, 11.95, 14.4, 0.155);
    }
    for (const c of lights(n)) {
      q.flat('#bfb7a8', c - 0.48, c + 0.48, S.belt + 0.14, 11.82, 0.055);
      for (let i = 0; i < 4; i++) vase(q, STONE, c + (i - 1.5) * 0.235, 0.24, S.belt + 0.14, 11.82, 0.09);
      const top = LIGHT.hi - LIGHT.w / 2;
      q.arc(STONE, c, top, 0.44, 0.56, 0.05, 0.13, 0, Math.PI, 10);
      for (const e of [-1, 1]) q.box(STONE, c + e * 0.52 - 0.08, c + e * 0.52 + 0.08, top - 0.12, top, 0.05, 0.16);
      q.prism(STONE, [[c - 0.07, LIGHT.hi - 0.04], [c + 0.07, LIGHT.hi - 0.04], [c + 0.1, 14.4], [c - 0.1, 14.4]], 0.05, 0.22);
    }
    q.box(STONE, -hw + 0.02, hw - 0.02, 14.4, 14.58, 0, d + 0.06);
    q.box(STONE, -hw + 0.05, hw - 0.05, 14.58, 14.9, 0, d + 0.03);
    q.dentils(STONE, -hw, hw, 14.9, 14.98, 0, d + 0.14, 0.17);
    q.hood(STONE, 0, hw + 0.14, 14.98, 0, 1, 0.56, n > 2 ? 0.66 : 0.58);
  }), x, 0, 0);
  for (const c of lights(n)) p.pane({ x: x + c, ...LIGHT, arch: true }, -0.3, WOOD, 1, 3, 0.075, GLASS);
}
const gabledHoles = (x: number, n: number): Win[] => lights(n).map((c) => ({ x: x + c, w: LIGHT.w + 0.08, lo: LIGHT.lo - 0.04, hi: LIGHT.hi + 0.04, arch: true }));

/** lights of the mezzanine side by side in one frame */
const MEZZ = { w: 0.84, lo: S.mezz[0], hi: S.mezz[1] };
const mezzHoles = (x: number, n: number, e = 0): Win[] => lights(n).map((c) => ({ x: x + c, w: MEZZ.w + e, lo: MEZZ.lo - e / 2, hi: MEZZ.hi + e / 2 }));
function mezzGroup(p: Part, x: number, n: number) {
  p.add(once(`mezz${n}`, (q) => {
    const hw = n * 0.78 - 0.1;
    q.wall(STONE, -hw, hw, MEZZ.lo - 0.26, MEZZ.hi + 0.24, mezzHoles(0, n), 0.06, 0.38);
    for (const [a, b, c, d] of [[-hw, hw, MEZZ.hi + 0.18, MEZZ.hi + 0.26], [-hw, -hw + 0.07, MEZZ.lo - 0.2, MEZZ.hi + 0.18], [hw - 0.07, hw, MEZZ.lo - 0.2, MEZZ.hi + 0.18]]) q.box(STONE, a, b, c, d, 0, 0.11);
    q.box(STONE, -hw - 0.05, hw + 0.05, MEZZ.lo - 0.3, MEZZ.lo - 0.18, 0, 0.17);
    q.quad(STONE, [-hw, MEZZ.hi + 0.24, 0.06], [hw, MEZZ.hi + 0.24, 0.06], [hw, MEZZ.hi + 0.24, 0], [-hw, MEZZ.hi + 0.24, 0]);
  }), x, 0, 0);
  for (const o of mezzHoles(x, n)) p.pane(o, -0.3, WOOD, 2, 2, 0.075, GLASS);
}

/** consoles with lions' heads that carry the belt under each window */
function heads(p: Part, x: number, n: number) {
  for (const c of posts(n)) p.add(once('console', (q) => {
    q.box(STONE, -0.24, 0.24, S.under - 0.09, S.under, 0, 0.42);
    q.prism(STONE, [[-0.2, S.under - 0.5], [0.2, S.under - 0.5], [0.2, S.under - 0.09], [-0.2, S.under - 0.09]], 0, 0.2);
    q.prism(STONE, [[-0.12, S.under - 0.64], [0.12, S.under - 0.64], [0.18, S.under - 0.5], [-0.18, S.under - 0.5]], 0, 0.14);
    mask(q, CARVED, 0, S.under - 0.32, 0.22, 0.44, true);
  }), x + c, 0, 0);
}

/** two arched lights and a roundel in one arch between half columns: every bay of the wings at street level */
const LOW = { w: 0.82, lo: L.sill, hi: 5.28 };
const lowHoles = (x: number): Win[] => [{ x, w: 2.24, lo: L.sill - 0.01, hi: 5.95, arch: true }];
function lowBay(p: Part, x: number) {
  p.add(once('lowbay', (q) => {
    const o: Win = { x: 0, w: 2.1, lo: L.sill, hi: 5.86, arch: true };
    q.wall(STONE, -2.05, 2.05, L.sill, 6.22, [o], 0.05, 0.3);
    q.arc(STONE, 0, 4.81, 1.05, 1.22, 0.05, 0.13, 0, Math.PI, 14);
    // inner wall with the two lights
    q.add(inner(), 0, 0, 0);
    for (const s of [-1, 1]) {
      q.box(STONE, s * 1.16 - 0.12, s * 1.16 + 0.12, 4.66, 4.81, 0.05, 0.18);
      q.box(STONE, s * 1.72 - 0.34, s * 1.72 + 0.34, L.plinth, L.sill, 0.1, 0.44);
      q.box(STONE, s * 1.72 - 0.38, s * 1.72 + 0.38, L.sill - 0.12, L.sill, 0.1, 0.48);
      post(q, STONE, s * 1.72, 0.08, L.sill, 6.22, 0.25, false);
    }
    q.prism(STONE, [[-0.1, 5.8], [0.1, 5.8], [0.15, 6.22], [-0.15, 6.22]], 0.05, 0.26);
    beamOver(q, [[-2.12, 0], [-2.12, 0.34], [2.12, 0.34], [2.12, 0]]);
    q.quad(STONE, [-2.12, 6.221, 0], [2.12, 6.221, 0], [2.12, 6.221, 0.32], [-2.12, 6.221, 0.32], 0.75);
  }), x, 0, 0);
  for (const s of [-1, 1]) p.pane({ x: x + s * 0.5, ...LOW, arch: true }, -0.5, WOOD, 1, 2, 0.07, GLASS);
}
function inner(): Part {
  return once('inner', (q) => {
    q.wall(STONE, -1.06, 1.06, L.sill, 5.87, [-1, 1].map((s): Win => ({ x: s * 0.5, ...LOW, arch: true })), -0.24, 0.26);
    q.arc(STONE, 0, 5.42, 0.12, 0.2, -0.24, -0.18, 0, Math.PI * 2, 10);
    q.arc(CARVED, 0, 5.42, 0, 0.12, -0.24, -0.2, 0, Math.PI * 2, 8);
    post(q, STONE, 0, -0.28, L.sill, 4.87, 0.085, true);
  });
}
/** beam, frieze and cornice over the columns of the ground floor */
function beamOver(q: Part, path: Pt2[]) {
  q.run(path, [[-0.04, 6.22], [0, 6.22], [0, 6.38], [0.03, 6.4], [0.03, 6.56], [0.07, 6.58], [0.07, 6.64], [0, 6.66], [0, 7.02], [0.08, 7.1], [0.1, 7.16], [0.34, 7.2], [0.34, 7.36], [0.4, 7.5], [-0.4, 7.53]], STONE);
}

/** entrance of a pavilion: an arched doorway between pairs of columns, wider ones for three axes */
function portal(p: Part, x: number, wide: boolean, porch = false) {
  if (!wide) { lowBay(p, x); return; }
  // behind a porch there is only the arched door itself
  p.add(once(porch ? 'gate' : 'portal', (q) => {
    const o: Win = { x: 0, w: 2.0, lo: L.plinth, hi: 5.75, arch: true };
    if (porch) { q.wall(STONE, -3.4, 3.4, L.foot, 6.8, [{ ...o, lo: L.plinth }], 0.3, 0.85); return; }
    q.wall(STONE, -4.0, 4.0, L.sill, 6.22, [o], 0.05, 0.55);
    q.wall(STONE, -1.7, 1.7, L.plinth - 0.4, L.sill, [o], 0.3, 0.8);
    q.arc(STONE, 0, 4.75, 1.0, 1.24, 0.05, 0.15, 0, Math.PI, 14);
    q.prism(STONE, [[-0.12, 5.7], [0.12, 5.7], [0.18, 6.22], [-0.18, 6.22]], 0.05, 0.3);
    for (const s of [-1, 1]) {
      q.box(STONE, s * 1.12 - 0.13, s * 1.12 + 0.13, 4.58, 4.75, 0.05, 0.2);
      q.box(STONE, s * 3.02 - 1.0, s * 3.02 + 1.0, L.foot, L.sill, 0.05, 0.98);
      q.box(STONE, s * 3.02 - 1.05, s * 3.02 + 1.05, L.sill - 0.14, L.sill, 0.05, 1.03);
      for (const c of [2.5, 3.55]) post(q, STONE, s * c, 0.5, L.sill, 6.22, 0.29, false);
      for (const c of [2.5, 3.55]) q.quad(STONE, ...((k: number): [V3, V3, V3, V3] => [[k + 0.27, L.sill, 0.5], [k - 0.27, L.sill, 0.5], [k - 0.25, 6.22, 0.5], [k + 0.25, 6.22, 0.5]])(s * c), 0.8);
    }
    beamOver(q, [[-4.05, 0], [-4.05, 0.82], [-2.0, 0.82], [-2.0, 0.34], [2.0, 0.34], [2.0, 0.82], [4.05, 0.82], [4.05, 0]]);
    q.quad(STONE, [-2.1, 6.221, 0], [2.1, 6.221, 0], [2.1, 6.221, 0.32], [-2.1, 6.221, 0.32], 0.75);
    for (const s of [-1, 1]) q.quad(STONE, [s * 3.02 - 1.0, 6.22, 0.05], [s * 3.02 + 1.0, 6.22, 0.05], [s * 3.02 + 1.0, 6.22, 0.8], [s * 3.02 - 1.0, 6.22, 0.8], 0.75);
  }), x, 0, 0);
  p.box(STONE, x - 1.0, x + 1.0, L.plinth - 0.12, L.plinth, -0.7, 0.3);
  door(p, x, 2.0, L.plinth, 4.6, -0.45, { m: '#6d3d24', rows: 3, glass: 2 });
  p.box(WOOD, x - 1, x + 1, 4.55, 4.75, -0.45, -0.32);
  p.pane({ x, w: 2, lo: 4.75, hi: 5.75, arch: true }, -0.46, WOOD, 2, 1, 0.08, GLASS);
}
const portalHoles = (x: number): Win[] => [{ x, w: 2.12, lo: L.sill - 0.01, hi: 5.83, arch: true }];

/** link: three great arches between coupled Ionic pilasters over three windows of each lower storey */
export const LINKS = [2.25, 6.2, 10.15];
function link(q: Part, l: number) {
  const low = LINKS.flatMap((x) => [{ x, ...GROUND }, mezz(x, S.mezz[0], S.mezz[1], 0.96)]);
  red(q, 0, l, L.sill, S.under, low);
  for (const x of LINKS) { groundWindow(q, x); mezzWindow(q, mezz(x, S.mezz[0], S.mezz[1])); }
  foot(q, 0, l, LINKS);
  const o = { w: 1.62, lo: 11.98, hi: 15.34, arch: true };
  const top = o.hi - o.w / 2;
  q.wall(STONE, 0, l, S.belt, S.beam, LINKS.map((x): Win => ({ x, ...o })), 0, 0.4);
  // balusters under the arches, low walls between them
  q.box(STONE, 0, l, 11.84, 11.98, 0, 0.42);
  let from = 0;
  for (const x of [...LINKS, null]) {
    const to = x === null ? l : x - 0.95;
    q.box(STONE, from, to, S.belt, 11.84, 0, 0.36);
    if (x === null) break;
    q.flat('#bfb7a8', x - 0.95, x + 0.95, S.belt, 11.84, 0.01);
    for (let i = 0; i < 7; i++) vase(q, STONE, x + (i - 3) * 0.26, 0.24, S.belt, 11.84, 0.095);
    from = x + 0.95;
    q.pane({ x, ...o }, -0.36, WOOD, 2, 3, 0.09, GLASS);
    q.arc(STONE, x, top, 0.81, 0.98, 0, 0.09, 0, Math.PI, 12);
    q.arc(STONE, x, top, 0.98, 1.06, 0, 0.14, 0, Math.PI, 12);
    q.prism(CARVED, [[x - 0.1, o.hi - 0.04], [x + 0.1, o.hi - 0.04], [x + 0.17, 15.78], [x - 0.17, 15.78]], 0, 0.26);
    for (const s of [-1, 1]) {
      q.box(STONE, x + s * 0.95 - 0.13, x + s * 0.95 + 0.13, top - 0.16, top, 0, 0.17);
      const c = x + s * 1.42;
      if (c < 0.3 || c > l - 0.3) continue;
      q.box(STONE, c - 0.25, c + 0.25, 11.98, 12.2, 0, 0.26);
      q.box(STONE, c - 0.2, c + 0.2, 12.2, 15.4, 0, 0.17);
      q.box(STONE, c - 0.27, c + 0.27, 15.66, 15.78, 0, 0.27);
      for (const e of [-1, 1]) { q.arc(CARVED, c + e * 0.17, 15.52, 0, 0.13, 0, 0.26, 0, Math.PI * 2, 8); q.arc('#bdb29c', c + e * 0.17, 15.52, 0.045, 0.08, 0.26, 0.27, 0, Math.PI * 2, 6); }
    }
  }
}

/** ochre upper storey of a pavilion: arches between flat pilasters, the outer ones blind */
function tower(p: Part) {
  const [y0, y1] = [S.roof - 0.25, S.tower - 0.62];
  const ring: Pt2[] = [[P0, Z1], [P0, Z0], [P1, Z0], [P1, Z1]];
  const draw = (q: Part, l: number, open: number[], blind: number[], pil: number[]) => {
    const o = { w: 0.86, lo: 18.42, hi: 20.46, arch: true };
    q.wall(OCHRE, 0, l, y0, y1, open.map((x): Win => ({ x, ...o })), 0, 0.32);
    q.box(OCHRE, 0, l, y0, 18.25, 0, 0.1);
    q.box(OCHRE, 0, l, 18.25, 18.33, 0, 0.14);
    for (const x of open) q.pane({ x, ...o }, -0.28, WOOD, 1, 3, 0.075, GLASS);
    for (const x of [...open, ...blind]) {
      const t = o.hi - o.w / 2;
      q.arc(OCHRE, x, t, 0.43, 0.56, 0, 0.07, 0, Math.PI, 10);
      for (const s of [-1, 1]) q.box(OCHRE, x + s * 0.56 - 0.13, x + s * 0.56 + 0.13, t - 0.12, t, 0, 0.1);
      q.prism(OCHRE, [[x - 0.07, o.hi - 0.03], [x + 0.07, o.hi - 0.03], [x + 0.1, 20.78], [x - 0.1, 20.78]], 0, 0.14);
    }
    for (const x of blind) {
      for (const s of [-1, 1]) q.box(OCHRE, x + s * 0.47 - 0.04, x + s * 0.47 + 0.04, 18.42, 20.03, 0, 0.05);
      q.flat('#d9cfbd', x - 0.43, x + 0.43, 18.42, 20.03, 0.012);
      q.arc('#d9cfbd', x, 20.03, 0, 0.43, 0, 0.012, 0, Math.PI, 10);
    }
    for (const x of pil) {
      q.box(OCHRE, x - 0.27, x + 0.27, 18.33, 18.55, 0, 0.13);
      q.box(OCHRE, x - 0.22, x + 0.22, 18.55, 20.9, 0, 0.09);
      q.box(OCHRE, x - 0.27, x + 0.27, 20.9, 21.0, 0, 0.13);
      q.box(OCHRE, x - 0.3, x + 0.3, 21.0, y1, 0, 0.17);
    }
  };
  for (let i = 0; i < 4; i++) p.on(ring[i], ring[(i + 1) % 4], (q, l) => {
    const c = l / 2;
    if (l < 11) draw(q, l, [c - 0.8, c + 0.8], [c - 2.4, c + 2.4], [0.32, 1.2, c - 1.6, c, c + 1.6, l - 1.2, l - 0.32]);
    else draw(q, l, [c - 1.6, c, c + 1.6], [c - 3.2, c + 3.2], [0.32, 1.6, c - 4.0, c - 2.4, c - 0.8, c + 0.8, c + 2.4, c + 4.0, l - 1.6, l - 0.32]);
  });
  p.run(ring, [[0.05, y1], [0.07, y1 + 0.14], [0.03, y1 + 0.17], [0.03, y1 + 0.32], [0.12, y1 + 0.4], [0.16, y1 + 0.44], [0.4, y1 + 0.47], [0.42, y1 + 0.58], [0.48, y1 + 0.64], [-0.4, S.tower + 0.04]], OCHRE, true);
  parapet(p, [...ring, ring[0]].map(([x, z]): Pt2 => [x, z]), S.tower + 0.02, S.top, 3.4, 0.45);
}

/** pavilion: narrow front to the main street, wide one to the side street */
function pavilion(p: Part, back: boolean, porch: boolean) {
  const m = new Part();
  const c1 = (P1 - P0) / 2;
  m.on([P0, Z0], [P1, Z0], (q, l) => {
    red(q, 0, l, S.belt, S.beam, gabledHoles(c1, 2));
    red(q, 0, l, L.sill, S.under, [...lowHoles(c1), ...mezzHoles(c1, 2, 0.08)]);
    gabled(q, c1, 2); heads(q, c1, 2); mezzGroup(q, c1, 2); portal(q, c1, false);
    foot(q, 0, l, [c1], 0, [1, 1]);
  });
  m.on([P1, Z0], [P1, Z1], (q, l) => {
    const c = l / 2;
    red(q, 0, l, S.belt, S.beam, gabledHoles(c, 3));
    red(q, 0, l, L.sill, S.under, [...portalHoles(c), ...mezzHoles(c, 3, 0.08)]);
    gabled(q, c, 3); heads(q, c, 3); mezzGroup(q, c, 3); portal(q, c, true, porch);
    foot(q, 0, c - 1.65, [], 0, [1, 0]); foot(q, c + 1.65, l, [], 0, [0, 1]);
  });
  m.on([P1, Z1], [WING, Z1], (q, l) => red(q, 0, l, L.sill, S.beam));
  m.on([P0, LINK], [P0, Z0], (q, l) => red(q, 0, l, L.sill, S.beam));
  for (const [a, b] of [[L.sill, S.under], [S.belt, S.beam]]) {
    m.on([P0, Z0], [P1, Z0], (q, l) => { quoins(q, 0, 1, a, b); quoins(q, l, -1, a, b); });
    m.on([P1, Z0], [P1, Z1], (q, l) => { quoins(q, 0, 1, a, b); quoins(q, l, -1, a, b); });
  }
  tower(m);
  if (!back) p.add(m, 0, 0, 0);
  else {
    // the rear pavilion is the same one turned over
    const flip = (z: number) => Z0 + Z3 - z;
    for (let i = 0; i < m.pos.length; i += 9) for (const k of [2, 5, 8]) m.pos[i + k] = flip(m.pos[i + k]);
    for (let i = 0; i < m.pos.length; i += 9) for (let k = 0; k < 3; k++) [m.pos[i + 3 + k], m.pos[i + 6 + k]] = [m.pos[i + 6 + k], m.pos[i + 3 + k]];
    m.rooms.forEach((r, i) => r && (m.rooms[i] = [r[0], r[1], r[4], r[5], r[2], r[3]]));
    p.add(m, 0, 0, 0);
  }
}

/** half of everything beside the middle blocks, x > 0 */
export function half(porchFront: boolean, porchBack: boolean): Part {
  const p = new Part();
  p.on([21.15, LINK], [P0, LINK], link);
  p.on([P0, Z3 + 0.1], [21.15, Z3 + 0.1], (q, l) => { const m = new Part(); link(m, l); q.add(m, 0, 0, 0); });
  pavilion(p, false, porchFront);
  pavilion(p, true, porchBack);
  p.on([WING, Z1], [WING, Z2], (q, l) => {
    const at = Array.from({ length: 11 }, (_, i) => ((i + 0.5) * l) / 11);
    red(q, 0, l, S.belt, S.beam, at.flatMap((x) => gabledHoles(x, 2)));
    red(q, 0, l, L.sill, S.under, at.flatMap((x) => [...lowHoles(x), ...mezzHoles(x, 2, 0.08)]));
    for (const x of at) { gabled(q, x, 2); heads(q, x, 2); mezzGroup(q, x, 2); lowBay(q, x); }
    foot(q, 0, l, at);
  });
  const path: Pt2[] = [[21.15, LINK], [P0, LINK], [P0, Z0], [P1, Z0], [P1, Z1], [WING, Z1], [WING, Z2], [P1, Z2], [P1, Z3], [P0, Z3], [P0, Z3 + 0.1], [21.15, Z3 + 0.1]];
  p.run(path, [[0.04, S.under], [0.08, S.under + 0.12], [0.1, S.under + 0.16], [0.3, S.under + 0.24], [0.42, S.under + 0.27], [0.43, S.under + 0.46], [0.5, S.under + 0.58], [0.52, S.belt - 0.04], [0.02, S.belt]], STONE);
  crown(p, path, { y0: S.beam, frieze: 16.68, dentil: 17.18, top: S.roof, out: 0.84, brackets: 0.6, step: 0.19 }, STONE);
  void RED; void casement;
  return p;
}
