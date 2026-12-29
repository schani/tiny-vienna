import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, offset, Part, type Mat, type V3, type Win } from '../heroes/iconicKit';
import { roofAt, shrub, swag } from '../heroes/palaceKit';
import { mask, rosette } from '../heroes/ringOrnament';
import { archivolt, keystone, spot } from './arkaden/kit';
import { dir, escutcheon, number, skylight, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bracket, clearStamps, hash, stamp, teeth } from './palais-ephrussi/kit';
import { ashlar, balcony, bandsOf, belt, column, crown, door, entablature, glazed, herm, ledge, low, lowCrown, meander, MEZ, noble, OAK, ONE, pilaster, plainRound, post, quoins, rail, RED, round, SASH, SHEET, shops, shopWindow, STONE, TRIM, TWO, upper, vine, WALL, win, Y } from './werdertorgasse-5/order';
import * as survey from './werdertorgasse-5/survey';

/**
 * Werdertorgasse 5 and 7. Plan, eaves and roof planes: Vienna's building model; roof lights and terraces: orthophoto of 2025 (data.wien.gv.at).
 * Fronts from Wikimedia Commons: "20250503 Werdertorgasse 5 Vienna" (corner, close), "Werdertorgasse 5" (all three fronts, measured) and
 * "Wien - Werdertorgasse 9 - 03" (block next to no. 9). The four eastern axes of the Neutorgasse and the seven between the blocks repeat what those show.
 */
type Span = [Pt2, Pt2];
const [W0, W1]: Span = [[-73.37, -981.86], [-64.81, -969.37]];
const [T0, C0, C1, T1]: Pt2[] = [[-65.17, -968.77], [-58.52, -959.04], [-54.17, -958.33], [-44.56, -964.97]];
const [E0, E1]: Span = [[-44.66, -965.6], [-24.35, -979.47]];
const [F0, F1]: Span = [[-23.92, -979.19], [-14.06, -985.96]];
const len = ([a, b]: Span): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
const STEP = 3.44;

/** one block of three axes that stands out like a tower */
function tower(p: Part, l: number, wood: boolean): void {
  const c = l / 2;
  const xs = [-1, 0, 1].map((k) => c + k * STEP);
  const r = 0.95;
  shops(p, l, xs.map((x) => ({ x, r })), [c - STEP / 2, c + STEP / 2, c - STEP - 1.95, c + STEP + 1.95]);
  for (const x of xs) shopWindow(p, x, r, wood ? OAK : undefined, wood);
  // mezzanine in long bands
  const mez = xs.map((x) => win(x, 1.0, MEZ));
  p.wall(STONE, 0, l, Y.ledge, Y.belt + 0.4, mez, 0, 0.3);
  bandsOf(p, STONE, 0.01, l - 0.01, Y.mezz + 0.06, 9.24, 0.328, [...mez.map((w) => ({ ...w, w: 1.62, lo: 6.4, hi: 8.6 })), ...mez.map((w) => ({ ...w, w: 1.7, lo: 8.55, hi: 9.3 })), ...[-1, 1].map((s): Win => ({ x: c + s * 1.72, w: 0.4, lo: 0, hi: 9.3 }))]);
  for (const w of mez) { glazed(p, w); low(p, w.x); }
  belt(p, [], l, [-1, 1].map((s): Pt2 => [c + s * 1.72 - 0.3, c + s * 1.72 + 0.3]));
  balcony(p, c, 2.72, 1.18, 1.72, true);
  // first floor
  const [one, two] = [xs.map((x) => win(x, 1.12, ONE)), xs.map((x) => win(x, 1.06, TWO))];
  p.wall(WALL, 0, l, Y.belt + 0.4, Y.gable, one, 0, 0.32); p.wall(WALL, 0, l, Y.gable, Y.key, two, 0, 0.32);
  for (const w of [...one, ...two]) glazed(p, w);
  xs.forEach((x, i) => { noble(p, x, { rail: i !== 1 }); upper(p, x); });
  for (const s of [-1, 1]) vine(p, c + s * 1.72, 11.12, 13.52, 0.5);
  const e = xs[0] - 1.12;
  p.run([[0, 0], [e + 0.1, 0]], [[0, 10.88], [0.05, 10.92], [0.05, 11.02], [0, Y.rail]], TRIM); p.run([[l - e - 0.1, 0], [l, 0]], [[0, 10.88], [0.05, 10.92], [0.05, 11.02], [0, Y.rail]], TRIM);
  quoins(p, 0, 0.78, Y.floor + 0.05, 20.0); quoins(p, l - 0.78, l, Y.floor + 0.05, 20.0, true);
  ashlar(p, 0.78, l - 0.78, 14.9, 20.0, [...two.map((w) => ({ ...w, w: 1.7, lo: 15.1, hi: 18.2 })), ...two.map((w) => ({ ...w, w: 2.4, lo: 17.9, hi: 19.4 }))]);
  meander(p, [], l);
  // top floor
  const top = xs.map((x): Win => ({ x, w: 1.04, lo: Y.attic + 0.02, hi: 22.76, arch: true }));
  p.wall(WALL, 0, l, Y.key, Y.eave - 0.3, top, 0, 0.32);
  for (const w of top) { glazed(p, w); round(p, w.x, 0.52, 22.76); for (const s of [-1, 1]) pilaster(p, w.x + s * 1.16); }
  for (const s of [-1, 1]) { vine(p, c + s * 1.72, 20.62, 23.3, 0.34); pilaster(p, c + s * (c - 0.22), 0.36); if (xs[0] - 1.16 - 0.4 > 0.72) vine(p, c + s * (c - 0.72), 20.62, 23.3, 0.26); }
  const n = 10;
  const u = (l - 0.5) / (n - 1);
  crown(p, [], Array.from({ length: n }, (_, i) => 0.25 + i * u), Array.from({ length: n - 1 }, (_, i) => 0.25 + (i + 0.5) * u));
  parapet(p, l, [xs[0], xs[1], xs[2]]);
}
/** wall over the great cornice: solid piers, short balustrades over the axes */
function parapet(p: Part, l: number, open: number[]): void {
  const [y, z0, z1] = [Y.eave, -0.62, -0.3];
  let a = 0;
  for (const c of [...open, null]) {
    const b = c === null ? l : c - 0.72;
    p.box(WALL, a, b, y - 0.1, Y.top, z0, z1, true); p.box(SHEET, a - 0.04, b + 0.04, Y.top, Y.top + 0.06, z0 - 0.06, z1 + 0.06, true);
    if (c === null) break;
    p.box(TRIM, b, c + 0.72, y - 0.1, y + 0.3, z0 + 0.04, z1 - 0.04, true);
    rail(p, b, c + 0.72, y + 0.3, 1.18, (z0 + z1) / 2, 0.24); p.box(SHEET, b, c + 0.72, y + 1.48, y + 1.52, z0, z1, true);
    a = c + 0.72;
  }
}

/** stretch between the blocks: flat pilasters, plain walls, lower cornice */
function middle(p: Part, l: number, xs: number[], doors: number[], bal?: number): void {
  const r = 0.86;
  shops(p, l, xs.map((x, i) => ({ x, r: doors.includes(i) ? 0.94 : r, door: doors.includes(i) })), []);
  xs.forEach((x, i) => (doors.includes(i) ? door(p, x, 0.94, i ? RED : OAK) : shopWindow(p, x, r, i % 2 ? undefined : '#4b443a')));
  for (const i of doors) carved(p, xs[i]);
  const mez = xs.map((x) => win(x, 1.0, MEZ));
  p.wall(STONE, 0, l, Y.ledge, Y.belt + 0.4, mez, 0, 0.3);
  bandsOf(p, STONE, 0.01, l - 0.01, Y.mezz + 0.06, 9.24, 0.328, [...mez.map((w) => ({ ...w, w: 1.62, lo: 6.4, hi: 8.6 })), ...mez.map((w) => ({ ...w, w: 1.7, lo: 8.55, hi: 9.3 }))]);
  for (const w of mez) { glazed(p, w); low(p, w.x); }
  belt(p, [], l, bal === undefined ? [] : [[xs[bal] - 1.5, xs[bal] - 0.85], [xs[bal] + 0.85, xs[bal] + 1.5]]);
  const [one, two] = [xs.map((x) => win(x, 1.12, ONE)), xs.map((x) => win(x, 1.06, TWO))];
  p.wall(WALL, 0, l, Y.belt + 0.4, Y.gable, one, 0, 0.32); p.wall(WALL, 0, l, Y.gable, Y.key, two, 0, 0.32);
  for (const w of [...one, ...two]) glazed(p, w);
  xs.forEach((x, i) => { noble(p, x, { flat: true, rail: i !== bal }); upper(p, x); plainRound(p, x); });
  const cuts = [0, ...xs.flatMap((x) => [x - 1.12, x + 1.12]), l];
  for (let i = 0; i < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > 0.1) p.run([[cuts[i], 0], [cuts[i + 1], 0]], [[0, 10.88], [0.05, 10.92], [0.05, 11.02], [0, Y.rail]], TRIM);
  if (bal !== undefined) { balcony(p, xs[bal], 1.62, 1.05, 1.16, false); escutcheon(p, TRIM, xs[bal], 15.0, 0.42, 0.85, 0.66); }
  meander(p, [], l);
  const top = xs.map((x): Win => ({ x, w: 1.0, lo: Y.attic + 0.02, hi: 22.7, arch: true }));
  p.wall(WALL, 0, l, Y.key, Y.low - 0.1, top, 0, 0.32);
  for (const w of top) glazed(p, w);
  lowCrown(p, [[0, 0], [l, 0]], l);
}
/** carved work over an entrance: shield between scrolls and garlands on the keystone */
const carved = (p: Part, x: number): void => { escutcheon(p, STONE, x, 4.62, 0.3, 0.62, 0.62); for (const s of [-1, 1]) { swag(p, STONE, x + s * 1.02, x + s * 0.3, 4.72, 0.08, 0.2, 0.09, 6); rosette(p, STONE, x + s * 1.04, 4.72, 0.08, 0.09); } };

/** cut-off corner: great door, two floors of paired arches behind columns, balcony, round window */
function corner(p: Part, l: number): void {
  const c = l / 2;
  shops(p, l, [{ x: c, r: 1.07, door: true }], [c - 1.77, c + 1.77]);
  // three leaves of red-brown wood, glazed
  const [z, s, r] = [-0.36, Y.spring, 1.07];
  p.pane({ x: c, w: r * 2, lo: s - 0.2, hi: s + r, arch: true }, z, RED, 1, 0, 0.1, '#33393a');
  p.box(RED, c - r, c + r, s - 0.3, s - 0.1, z, z + 0.12); p.box('#b4ad9f', c - r, c + r, 0, 0.12, z - 0.2, 0.16);
  for (const k of [-1, 0, 1]) { const x = c + k * 0.713; p.pane({ x, w: 0.7, lo: 1.1, hi: s - 0.3 }, z, RED, 1, 0, 0.13, '#59635f'); p.box(RED, x - 0.35, x + 0.35, 0.12, 1.1, z - 0.02, z + 0.02); p.box(RED, x - 0.22, x + 0.22, 0.3, 0.95, z + 0.02, z + 0.045); p.box(RED, x - 0.35, x + 0.35, 2.02, 2.1, z, z + 0.05); p.box('metal#b8995a', x + 0.24, x + 0.27, 1.0, 1.3, z + 0.05, z + 0.1); }
  // mezzanine: two windows, men at both sides, blank board
  const mez = [-0.82, 0.82].map((u) => win(c + u, 0.78, MEZ));
  p.wall(STONE, 0, l, Y.ledge, Y.belt + 0.8, mez, 0, 0.3);
  bandsOf(p, STONE, 0.01, l - 0.01, Y.mezz + 0.06, 9.24, 0.328, [...mez.map((w) => ({ ...w, w: 0.98, lo: 0, hi: 8.7 })), ...[-1, 1].map((e): Win => ({ x: c + e * 1.77, w: 0.4, lo: 0, hi: 9.3 }))]);
  for (const w of mez) { glazed(p, w); for (const e of [-1, 1]) p.box(TRIM, w.x + e * 0.44 - 0.05, w.x + e * 0.44 + 0.05, 6.55, 8.68, 0, 0.07); p.box(TRIM, w.x - 0.49, w.x + 0.49, 8.55, 8.68, 0, 0.07); }
  p.box('#d8d3c6', c - 1.42, c + 1.42, 5.92, 6.5, 0.04, 0.16, true);
  const deep = 1.02;
  balcony(p, c, 2.36, deep, 1.77, true);
  stamp(p, 'w5mid', c, 0, 0, (q) => { bracket(q, TRIM, 0, 9.0, 9.94, 0, deep * 0.9, 0.36); q.box(TRIM, -0.22, 0.22, 9.86, 9.95, 0, deep * 0.95); bracket(q, TRIM, 0, 8.6, 9.0, 0, 0.3, 0.26); });
  p.box(TRIM, c - 0.17, c + 0.17, Y.floor, 11.12, deep - 0.42, deep - 0.02); stamp(p, 'w5midmask', c, 10.64, deep - 0.02, (q) => mask(q, TRIM, 0, 0, 0, 0.5, true));

  // bay with two loggias
  const [half, d] = [1.98, 0.44];
  const loggia = (y0: number, sill: number, spring: number, top: number, end: number): void => {
    const wins = [-0.9, 0.9].map((u): Win => ({ x: c + u, w: 0.92, lo: sill, hi: spring + 0.46, arch: true }));
    p.on([c - half, d], [c + half, d], (q) => { q.wall(WALL, 0, half * 2, y0, end, wins.map((w) => ({ ...w, x: w.x - c + half })), 0, 0.3); });
    for (const e of [-1, 1]) p.on(e > 0 ? [c + half, d] : [c - half, 0], e > 0 ? [c + half, 0] : [c - half, d], (q, k) => { q.wall(WALL, 0, k, y0, end, []); });
    for (const w of wins) {
      p.on([c - 3, d], [c + 3, d], (q) => {
        const o = { ...w, x: w.x - c + 3 };
        glazed(q, o);
        for (const e of [-1, 1]) for (const [a, b, t] of [[0, 0.07, 0.03], [0.14, 0.25, 0.07], [0.27, 0.32, 0.04]]) q.box(TRIM, Math.min(o.x + e * (0.46 + a), o.x + e * (0.46 + b)), Math.max(o.x + e * (0.46 + a), o.x + e * (0.46 + b)), sill, spring, 0, t);
        archivolt(q, TRIM, o.x, spring, [[0.46, 0.53, 0.03], [0.6, 0.71, 0.07], [0.73, 0.78, 0.04]], 0, 0, Math.PI, 20);
        keystone(q, TRIM, o.x, spring + 0.44, top, 0.2, 0.3, 0, 0.18);
        for (const e of [-1, 1]) { swag(q, TRIM, o.x + e * 0.62, o.x + e * 0.17, top - 0.16, 0.04, 0.13, 0.06, 6); swag(q, TRIM, o.x + e * 0.66, o.x + e * 0.72, top - 0.2, 0.04, 0.42, 0.06, 6); rosette(q, TRIM, o.x + e * 0.66, top - 0.14, 0.03, 0.08); }
        // low rail across the foot of the window
        q.detail(0.03, () => { for (const y of [sill + 0.1, sill + 0.24, sill + 0.4]) q.box(SASH, o.x - 0.46, o.x + 0.46, y, y + 0.035, -0.04, -0.01, true); for (const u of [-0.3, 0, 0.3]) q.box(SASH, o.x + u - 0.012, o.x + u + 0.012, sill + 0.1, sill + 0.42, -0.04, -0.01, true); });
      });
    }
    for (const e of [-1, 1]) column(p, c + e * 1.75, sill - 0.04, top, d + 0.12, 0.155);
    herm(p, c, sill - 0.04, top, d);
  };
  loggia(Y.floor, 11.16, 13.34, 14.3, 14.32);
  p.on([c - half - 0.02, 0], [c + half + 0.02, 0], (q, k) => { entablature(q, k / 2, k / 2, 14.3, 15.24, 0.72); });
  p.box(SHEET, c - 2.28, c + 2.28, 15.235, 15.26, 0, 1.0);
  // balustrade of the upper loggia
  const parapetOf = (y: number, h: number, z0: number): void => { for (const e of [-1, 1]) { post(p, c + e * 1.78, 0.42, y, h, z0, z0 + 0.34); } post(p, c, 0.36, y, h, z0, z0 + 0.34); for (const e of [-1, 1]) rail(p, Math.min(c + e * 0.18, c + e * 1.57), Math.max(c + e * 0.18, c + e * 1.57), y, h - 0.04, z0 + 0.16, 0.2); };
  parapetOf(15.24, 0.9, 0.5); stamp(p, 'w5midmask2', c, 15.68, 0.84, (q) => mask(q, TRIM, 0, 0, 0, 0.44, true));
  for (const e of [-1, 1]) p.on(e > 0 ? [c + 1.92, 0.7] : [c - 1.92, 0], e > 0 ? [c + 1.92, 0] : [c - 1.92, 0.7], (q, k) => q.box(TRIM, 0, k, 15.24, 16.1, -0.2, 0));
  loggia(15.24, 16.2, 18.07, 19.16, 19.2);
  // frieze with heads between bunches of fruit, slab, balcony of the top floor
  p.box(TRIM, c - half, c + half, 19.16, 19.62, 0, d + 0.24);
  const ring: Pt2[] = [[c - half, 0], [c - half, d + 0.24], [c + half, d + 0.24], [c + half, 0]];
  p.run(ring, [[0, 19.14], [0.03, 19.16], [0.03, 19.22], [0.06, 19.25], [0, 19.28]], TRIM);
  p.on([c - half, d + 0.24], [c + half, d + 0.24], (q) => { for (const u of [-0.9, 0.9]) { mask(q, TRIM, half + u, 19.42, 0, 0.5); for (const e of [-1, 1]) swag(q, TRIM, half + u + e * 0.72, half + u + e * 0.2, 19.5, 0.02, 0.09, 0.1, 6); } for (const u of [-1.75, 0, 1.75]) for (let i = -1; i <= 1; i++) q.box(TRIM, half + u + i * 0.09 - 0.03, half + u + i * 0.09 + 0.03, 19.28, 19.58, 0, 0.03); });
  p.run(ring, [[0, 19.58], [0.05, 19.62], [0.2, 19.66], [0.24, 19.7], [0.24, 19.84], [0.28, 19.87], [0.36, 20.06], [0.36, 20.12]], TRIM); p.volume([[c - half - 0.36, 0], [c - half - 0.36, d + 0.6], [c + half + 0.36, d + 0.6], [c + half + 0.36, 0]], 20.1, 20.13, SHEET, SHEET);
  teeth(p, TRIM, ring, 19.6, 19.66, 0.02, 0.1, 0.11);
  parapetOf(20.13, 0.78, 0.56);
  p.detail(0.04, () => { for (const y of [21.1, 21.24]) p.limb(SASH, [c - 1.62, y, 0.72], [c + 1.62, y, 0.72], 0.016, 0.016, 5); for (const u of [-1.62, 0, 1.62]) p.limb(SASH, [c + u, 20.9, 0.72], [c + u, 21.24, 0.72], 0.014, 0.014, 5); });
  for (const u of [-0.85, 0, 0.85]) { p.box('#d5d0c4', c + u - 0.36, c + u + 0.36, 20.93, 21.05, 0.63, 0.81, true); p.detail(0.04, () => { for (let i = 0; i < 26; i++) p.ball(i % 3 ? '#7c3a44' : '#5b6b42', [c + u + (hash(i, u) - 0.5) * 0.66, 21.08 + 0.05 * hash(u, i), 0.72 + (hash(i, 9) - 0.5) * 0.14], 0.035, 4); }); }
  // walls at both sides of the bay, top floor
  p.wall(WALL, 0, l, Y.belt + 0.7, Y.key, [], -0.0, 0.2);
  for (const e of [0, 1]) quoins(p, e ? l - 0.2 : 0, e ? l : 0.2, Y.floor + 0.05, 20.0, !!e);
  const top: Win = { x: c, w: 1.0, lo: Y.attic + 0.02, hi: 22.9, arch: true };
  p.wall(WALL, 0, l, Y.key, Y.eave - 0.3, [top], 0, 0.32); glazed(p, top); round(p, c, 0.5, 22.9);
  for (const u of [-1.78, -1.12, 1.12, 1.78]) pilaster(p, c + u, 0.36);
  crown(p, [], [-1.78, -1.12, 0, 1.12, 1.78].map((u) => c + u), [c - 0.56, c + 0.56], [c - 1.45, c + 1.45]);
  parapet(p, l, [c]);
}

/** joins of the blocks with the lower stretches */
function side(p: Part, a: Pt2, b: Pt2): void {
  p.on(a, b, (q, l) => { q.wall(STONE, 0, l, 0, Y.belt + 0.4, []); q.wall(WALL, 0, l, Y.belt + 0.4, Y.eave, []); });
}

/** roof edge set back behind the parapets, body of the loft, roof lights */
function loft(p: Part): void {
  const D = 1.9;
  const chain: Pt2[] = [W0, C0, C1, F1];
  const inner = offset(chain, -D, false);
  const gap = (q: Pt2, a: Pt2, b: Pt2): [number, number] => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [(q[0] - a[0]) * u + (q[1] - a[1]) * v, -(q[0] - a[0]) * v + (q[1] - a[1]) * u]; };
  // corners of the surveyed planes that lie on the street wall move in with the roof edge
  const pull = (f: V3[]): V3[] => {
    const [o, e, g] = [f[0], f[1], f.reduce((s, v) => { const n = (t: V3): number => Math.abs((f[1][0] - f[0][0]) * (t[1] - f[0][1]) - (t[0] - f[0][0]) * (f[1][1] - f[0][1])); return n(v) > n(s) ? v : s; }, f[2])];
    const det = (e[0] - o[0]) * (g[1] - o[1]) - (g[0] - o[0]) * (e[1] - o[1]);
    const h = (x: number, z: number): number => { const a = ((x - o[0]) * (g[1] - o[1]) - (g[0] - o[0]) * (z - o[1])) / det; const b = ((e[0] - o[0]) * (z - o[1]) - (x - o[0]) * (e[1] - o[1])) / det; return o[2] + a * (e[2] - o[2]) + b * (g[2] - o[2]); };
    return f.map((v): V3 => {
      const k = chain.findIndex((q) => Math.hypot(q[0] - v[0], q[1] - v[1]) < 0.7);
      if (k >= 0) return [inner[k][0], inner[k][1], h(...inner[k])];
      for (let i = 0; i + 1 < chain.length; i++) { const [s, d] = gap([v[0], v[1]], chain[i], chain[i + 1]); if (d > -D && d < 1 && s > -0.3 && s < Math.hypot(chain[i + 1][0] - chain[i][0], chain[i + 1][1] - chain[i][1]) + 0.3) { const q = spot(chain[i], chain[i + 1], s, -D); return [q[0], q[1], h(...q)]; } }
      return v;
    });
  };
  const faces = survey.FACES.map(pull);
  const floors: Pt2[] = [[1.3, 3.3], [6.4, 8.4], [11.2, 13.4], [15.8, 17.9], [20.4, 22.3], [24.0, 25.4]];
  const mine = [W1, T0, C0, C1, T1, E0, E1, F0].concat([W0]);
  const fronts = survey.WALLS.map((w, i) => (mine.some((q) => Math.hypot(w[0] - q[0], w[1] - q[1]) < 0.3) ? i : -1)).filter((i) => i >= 0);
  // small steps in the outline belong to the fronts as well
  survey.WALLS.forEach((w, i) => { if (!fronts.includes(i) && Math.hypot(w[2] - w[0], w[3] - w[1]) < 0.6) fronts.push(i); });
  snug(p, { ...survey, FACES: faces }, fronts, floors, { wall: '#d3cdc0', trim: '#dcd7cc', sash: '#e8e4da', tile: (_, s) => (s > 0.1 ? 'seam#9aa4a7' : undefined), flat: '#b1a898', side: 'metal#8a9498' }, 25.6);
  // dark slope from the gutter up to the roof edge
  const strip = (a: Pt2, b: Pt2, s0: number, s1: number, y0: number, y1: number, out: number, i0?: Pt2, i1?: Pt2): void => {
    const [o0, o1] = [spot(a, b, s0, out), spot(a, b, s1, out)];
    const [n0, n1] = [i0 ?? spot(a, b, s0, -D), i1 ?? spot(a, b, s1, -D)];
    p.quad('seam#6e787c', [o0[0], y0, o0[1]], [o1[0], y0, o1[1]], [n1[0], y1, n1[1]], [n0[0], y1, n0[1]]);
    // its back towards the flat roof
    p.quad('metal#7e888b', [n1[0], y1 - 1.6, n1[1]], [n0[0], y1 - 1.6, n0[1]], [n0[0], y1, n0[1]], [n1[0], y1, n1[1]], 0.9);
    p.limb('metal#7e888b', [n0[0], y1, n0[1]], [n1[0], y1, n1[1]], 0.07, 0.07, 6);
  };
  const [lw, le] = [len([W0, C0]), len([C1, F1])];
  const [a, b, c] = [len([W0, W1]), len([C1, T1]), le - len([F0, F1])];
  strip(W0, C0, 0, a, Y.low, 27.71, 0); strip(W0, C0, a, lw, Y.eave, 28.32, -0.4, undefined, inner[1]);
  strip(C0, C1, 0, len([C0, C1]), Y.eave, 28.32, -0.4, inner[1], inner[2]);
  strip(C1, F1, 0, b, Y.eave, 28.32, -0.4, inner[2]); strip(C1, F1, b, c, Y.low, 27.36, 0); strip(C1, F1, c, le, Y.eave, 28.13, -0.4);
  // ends of the blocks over the lower roofs
  for (const [q, r, s, e] of [[W0, C0, a, 1], [C1, F1, b, -1], [C1, F1, c, 1]] as Array<[Pt2, Pt2, number, number]>) p.on(spot(q, r, s, 0), spot(q, r, s + 1, 0), (o) => { const [x0, x1] = e > 0 ? [0.02, 0.3] : [-0.3, -0.02]; o.box(WALL, x0, x1, 24, Y.top, -2.6, -0.3, true); o.box(SHEET, x0 - 0.04, x1 + 0.04, Y.top, Y.top + 0.06, -2.64, -0.26, true); });
  // white skin of the loft along both streets, long roof lights in it
  const skin = (q: Pt2, r: Pt2, s0: number, s1: number, d0: number, d1: number): void => {
    const n = Math.max(1, Math.round((s1 - s0) / 1.3));
    const at = (i: number, d: number): V3 => { const o = spot(q, r, s0 + ((s1 - s0) * i) / n, -d); return [o[0], roofAt(faces, o[0], o[1]) + 0.07, o[1]]; };
    const m = 3;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const [u, v] = [d0 + ((d1 - d0) * j) / m, d0 + ((d1 - d0) * (j + 1)) / m];
      const o: [V3, V3, V3, V3] = [at(i, u), at(i + 1, u), at(i + 1, v), at(i, v)];
      const y = o.map((c) => c[1]);
      if (Math.min(...y) > 24 && Math.max(...y) - Math.min(...y) < 1.0) p.quad('#dfe0dc', ...o);
    }
  };
  skin(W0, C0, 0.3, lw - 1.2, 2.3, 5.6); skin(C1, F1, 1.2, b, 2.0, 5.4); skin(C1, F1, b + 0.3, c - 0.3, 2.1, 5.4); skin(C1, F1, c, le - 0.3, 2.0, 5.2);
  const lie = (q: Pt2, r: Pt2, list: Array<[number, number]>, d: number, w: number): void => { for (const [s, l] of list) skylight(p, { ...survey, FACES: faces.map((f) => f.map((v): V3 => [v[0], v[1], v[2] + 0.07])) }, spot(q, r, s, -d), dir(q, r), l, w); };
  lie(W0, C0, [[3.0, 1.6], [6.2, 1.6], [9.4, 1.6], [18.5, 2.6], [22.0, 2.0]], 4.1, 1.5); lie(C1, F1, [[4.5, 2.2], [8.0, 2.2], [15.0, 1.6], [18.4, 1.2], [20.8, 1.2], [31.5, 1.9]], 3.8, 1.5); lie(C1, F1, [[39.0, 1.8], [42.0, 2.4], [45.0, 1.8]], 3.6, 1.6);
  // chimneys, plants on the terraces
  const [tw, te] = [turn(W0, C0), turn(C1, F1)];
  for (const [x, z, n, r] of [[-39.5, -1003.2, 5, te], [-52.6, -994.8, 6, te], [-24.2, -998.5, 5, tw], [-45.6, -988.0, 4, tw], [-62.0, -988.4, 5, te], [-30.6, -986.4, 4, te]] as Array<[number, number, number, number]>) stack(p, { ...survey, FACES: faces }, x, z, 1.1, n, r);
  for (const [x, z, y] of [[-57.2, -973.6, 28.32], [-50.0, -967.2, 28.32], [-21.5, -987.8, 28.13], [-19.6, -988.6, 28.13], [-61.8, -978.2, 28.32]] as V3[]) { p.box('#8d8579', x - 0.3, x + 0.3, y, y + 0.45, z - 0.3, z + 0.3, true); shrub(p, '#56703f', [x, y + 0.75, z], [0.45, 0.5, 0.45]); }
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  p.on(W0, W1, (q, l) => middle(q, l, [-1.5, -0.5, 0.5, 1.5].map((k) => l / 2 + k * 3.72), []));
  p.on(T0, C0, (q, l) => tower(q, l, false));
  p.on(C0, C1, corner);
  p.on(C1, T1, (q, l) => tower(q, l, false));
  p.on(E0, E1, (q, l) => middle(q, l, [-3, -2, -1, 0, 1, 2, 3].map((k) => l / 2 + k * 3.52), [0, 6], 3));
  p.on(F0, F1, (q, l) => tower(q, l, true));
  side(p, W1, T0); side(p, T1, E0); side(p, E1, F0);
  // mouldings run round the corners in one piece
  const back = spot(F0, F1, len([F0, F1]), -1);
  for (const path of [[W1, T0, C0, C1, T1, E0], [E1, F0, F1, back]] as Pt2[][]) { ledge(p, path); belt(p, path, 0); meander(p, path, 0); crown(p, path, [], []); }
  for (const path of [[W0, W1], [E0, E1]] as Pt2[][]) { ledge(p, path); belt(p, path, 0); meander(p, path, 0); }
  p.on(E0, E1, (q, l) => { number(q, '#22305c', '5', l / 2 - 3 * 3.52 + 1.55, 3.2, 0.28, 0.1); number(q, '#22305c', '7', l / 2 + 3 * 3.52 - 1.55, 3.2, 0.28, 0.1); signs(q, l / 2); });
  loft(p);

  const group = new THREE.Group();
  group.name = 'werdertorgasse-5';
  group.add(...meshes(p, data, 'context-2321'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

/** the chemist's red letter on its white box, blue band of the shop */
function signs(p: Part, m: number): void {
  const x = m - 2 * 3.52 - 1.45;
  p.on([x + 0.06, 0.2], [x + 0.06, 1.15], (q, l) => { q.box('#f1f0ec', 0, l, 3.3, 4.35, -0.12, 0); q.box('metal#6a6e70', 0, l, 3.26, 3.3, -0.13, 0.01); for (const [a, b, c, d] of [[0.2, 3.45, 0.47, 4.2], [0.75, 3.45, 0.47, 4.2], [0.3, 3.72, 0.66, 3.72]]) q.limb('#c3202a', [a, b, 0.012], [c, d, 0.012], 0.05, 0.05, 4); });
  p.on([x - 0.06, 1.15], [x - 0.06, 0.2], (q, l) => { q.box('#f1f0ec', 0, l, 3.3, 4.35, -0.05, 0); for (const [a, b, c, d] of [[0.2, 3.45, 0.47, 4.2], [0.75, 3.45, 0.47, 4.2], [0.3, 3.72, 0.66, 3.72]]) q.limb('#c3202a', [a, b, 0.012], [c, d, 0.012], 0.05, 0.05, 4); });
}
