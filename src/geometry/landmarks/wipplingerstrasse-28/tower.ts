import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { bend } from '../../heroes/eastKit';
import { scroll, shell, spiral, strip } from '../../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette, vase } from '../../heroes/ringOrnament';
import { archivolt, frame } from '../arkaden/kit';
import { arabesque, escutcheon, headed, number } from '../einzelhaus/kit';
import { bevel, blocks, bracket, stamp } from '../palais-ephrussi/kit';
import { BRICK, bricks, DARK, drops, fan, GLASS, glazing, JOINT, leafBand, LEVELS, lining, pierced, SASH, STONE, TRIM, WHITE, win, ZINC } from './order';

/** Round tower over the corner. Every storey is drawn flat, its middle at x = 0, and bent round the axis; heights and radii come from the fitted photograph. */
export const AXIS: Pt2 = [-163.3, -793.0];
const FACE = (-89.5 * Math.PI) / 180;
/** windows stand 60° to either side of the entrance, the piers half way */
const TURN = Math.PI / 3;
/** half of what can be seen between the two wings */
const HALF = (92 * Math.PI) / 180;

/** one storey of radius r, drawn flat and bent; what `draw` gets is half its length */
function ring(p: Part, r: number, draw: (q: Part, half: number) => void): void { const q = new Part(); draw(q, r * HALF); bend(p, q, AXIS[0], AXIS[1], r, FACE, 0.45); }
/** walls split in short pieces so that the curve is even on both sides of an edge */
const wall = (q: Part, m: string, h: number, y0: number, y1: number, wins: Win[], depth = 0.32): void => q.curve(() => q.wall(m, -h, h, y0, y1, wins, 0, depth));
const course = (q: Part, h: number, prof: Pt2[], m: string | string[] = TRIM): void => q.curve(() => q.run([[-h, 0], [h, 0]], prof, m));

export function tower(p: Part): void {
  ground(p);
  canopy(p);
  middle(p);
  main(p);
  top(p);
  dome(p);
  banner(p);
}

/** entrance in brown stone, white blocks with three oval lights above */
function ground(p: Part): void {
  const r = 3.65;
  const u = r * TURN;
  const door: Win = { x: 0, w: 1.86, lo: 0.62, hi: 4.85 };
  const side = [-u, u].map((x): Win => ({ x, w: 1.1, lo: 1.72, hi: 4.4 }));
  ring(p, r, (q, h) => {
    wall(q, STONE, h, 0, 5.02, [door, ...side], 0.45);
    wall(q, WHITE, h, 5.02, 8.5, [], 0);
    // blocks of the brown storey
    blocks(q, STONE, -h, h, 1.7, 3.42, 0.57, 0, 0.055, { wins: [{ ...door, w: 3.5 }, ...side.map((w) => ({ ...w, w: 1.4 }))], len: 1.2 });
    blocks(q, STONE, -h, h, 3.62, 5.0, 0.46, 0, 0.055, { wins: [{ ...door, w: 2.7, hi: 5.2 }, ...side.map((w) => ({ ...w, w: 1.4, hi: 5.2 }))], len: 0.9 });
    course(q, h, [[0, 3.42], [0.06, 3.45], [0.06, 3.56], [0, 3.6]], STONE);
    // white courses round the ovals
    const eyes = [-u, 0, u].map((x) => ({ x, y: 6.9, r: 0.62 }));
    blocks(q, WHITE, -h, h, 5.06, 8.02, 0.49, 0, 0.06, { wins: eyes.map((e) => ({ x: e.x, w: 1.45, lo: 6.42, hi: 7.38 })), len: 1.7 });
    course(q, h, [[0, 8.0], [0.07, 8.04], [0.07, 8.2], [0.12, 8.24], [0.12, 8.4], [0.38, 8.44], [0.4, 8.56], [0.46, 8.64], [0.46, 8.7], [0, 8.8]]);
    q.dentils(TRIM, -h, h, 8.24, 8.4, 0.12, 0.36, 0.36, 0.17);
    for (const e of eyes) stamp(q, 'eye', e.x, e.y, 0, (t) => {
      const oval = (a: number, b: number, z0: number, z1: number, m: string): void => t.curve(() => { for (let i = 0; i < 28; i++) { const [s, f] = [i, i + 1].map((k) => (k / 28) * Math.PI * 2); const at = (g: number, v: number, z: number): V3 => [Math.cos(v) * 0.5 * g, Math.sin(v) * 0.34 * g, z]; if (a < 0.01) t.tri(m, [0, 0, z1], at(b, s, z1), at(b, f, z1)); else { t.quad(m, at(a, s, z1), at(b, s, z1), at(b, f, z1), at(a, f, z1)); t.quad(m, at(b, s, z1), at(b, s, z0), at(b, f, z0), at(b, f, z1)); t.quad(m, at(a, f, z1), at(a, f, z0), at(a, s, z0), at(a, s, z1)); } } });
      oval(0, 1.02, 0, 0.075, '#262c30');
      t.detail(0.02, () => { for (let i = -5; i <= 5; i++) { t.box('#4b5052', i * 0.09 - 0.006, i * 0.09 + 0.006, -0.32, 0.32, 0.075, 0.085); if (Math.abs(i) < 4) t.box('#4b5052', -0.48, 0.48, i * 0.09 - 0.006, i * 0.09 + 0.006, 0.075, 0.085); } });
      oval(1, 1.16, 0, 0.14, TRIM); oval(1.16, 1.32, 0, 0.1, TRIM);
      for (const s of [-1, 1]) { for (const v of [-1, 1]) strip(t, TRIM, spiral(s * 0.6, v * 0.26, 0.13, s > 0 ? 0.5 : 0, s * v * 1.4, 14), Array(15).fill(0.055), 0.06, 0.11); leaf(t, TRIM, [s * 0.68, 0.16], [s * 0.72, -0.18], 0.4, 0.06, 0.08, s * 0.08, true); }
      escutcheon(t, TRIM, 0, 0.52, 0.08, 0.34, 0.36); leaf(t, TRIM, [0, -0.4], [0, -0.64], 0.6, 0.05, 0.08, 0, true);
      t.box(TRIM, -0.72, 0.72, -0.5, 0.5, 0, 0.06);
    });
    // side windows: brown frame with a segment head and heavy wedge
    for (const w of side) {
      q.pane(w, -0.32, '#6b4a34', 1, 0, 0.08, GLASS);
      q.box(DARK, w.x - 0.55, w.x + 0.55, 4.38, 4.62, -0.3, 0.02);
      for (const s of [-1, 1]) { const o: Pt2[] = [[s * 0.18, 4.38], [s * 0.7, 4.3], [s * 0.78, 5.0], [s * 0.24, 5.0]]; bevel(q, DARK, (s > 0 ? o : o.reverse()).map(([a, b]): Pt2 => [w.x + a, b]), 0, 0.1, 0.025); }
      bevel(q, DARK, [[w.x - 0.16, 4.36], [w.x + 0.16, 4.36], [w.x + 0.22, 5.04], [w.x - 0.22, 5.04]], 0, 0.15, 0.025);
      for (const s of [-1, 1]) q.box(DARK, w.x + s * 0.62 - 0.07, w.x + s * 0.62 + 0.07, 1.7, 4.34, 0, 0.09);
      q.run([[w.x - 0.72, 0], [w.x - 0.72, 0.1], [w.x + 0.72, 0.1], [w.x + 0.72, 0]], [[0, 1.56], [0.1, 1.6], [0.12, 1.7], [-0.1, 1.74]], DARK);
    }
    // foot that swings out, with cellar grilles under the windows
    const holes = [-u, u].map((x): Win => ({ x: x * 1.0, w: 0.96, lo: 0.42, hi: 1.3 }));
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-h, -1.62] : [1.62, h];
      const hole = holes.filter((w) => w.x > a && w.x < b);
      q.curve(() => q.wall(DARK, a, b, 0, 1.46, hole, 0.34, 0.3));
      q.curve(() => q.run([[a, 0.34], [b, 0.34]], [[0, 1.4], [0.05, 1.43], [0.06, 1.52], [0, 1.58], [-0.2, 1.64], [-0.34, 1.72]], DARK));
      for (const w of hole) { q.flat('#1d2123', w.x - 0.5, w.x + 0.5, w.lo, w.hi, 0.06); q.detail(0.03, () => { for (let i = 0; i < 9; i++) q.box('#33383a', w.x - 0.47, w.x + 0.47, w.lo + 0.03 + i * 0.095, w.lo + 0.065 + i * 0.095, 0.24, 0.3); }); }
      const e = s * 1.62;
      q.quad(DARK, [e, 0, s > 0 ? 0 : 0.34], [e, 0, s > 0 ? 0.34 : 0], [e, 1.5, s > 0 ? 0.34 : 0], [e, 1.5, s > 0 ? 0 : 0.34]);
    }
  });
  // porch: jambs in three steps, segment arch, scrolled buttresses; flat like the door itself
  const q = new Part();
  const [w, z] = [0.93, r];
  const arch = (x0: number, rise: number, y: number): Pt2[] => Array.from({ length: 13 }, (_, i): Pt2 => { const v = -1 + i / 6; return [v * x0, y + rise * (1 - v * v)]; });
  for (const [a, b, d, y] of [[0, 0.13, 0.16, 4.5], [0.13, 0.27, 0.24, 4.62], [0.27, 0.42, 0.32, 4.74]]) {
    for (const s of [-1, 1]) q.box(STONE, Math.min(s * (w + a), s * (w + b)), Math.max(s * (w + a), s * (w + b)), 0.5, y + 0.02, z - 0.5, z + d - 0.12, true);
    crest(q, STONE, 0, y + 0.06, arch(w + b - 0.02, 0.36, 0), z - 0.5, 0.38 + d, b - a + 0.03);
  }
  // face over the arch
  const top = arch(w + 0.4, 0.36, 4.82);
  for (let i = 0; i < 12; i++) q.quad(STONE, [top[i][0], top[i][1], z + 0.1], [top[i + 1][0], top[i + 1][1], z + 0.1], [top[i + 1][0], 5.3, z + 0.1], [top[i][0], 5.3, z + 0.1]);
  escutcheon(q, STONE, 0, 5.2, z + 0.12, 0.6, 0.6);
  for (const s of [-1, 1]) {
    // buttress: block course with a big roll at the foot
    const c = s * 1.62;
    q.box(STONE, c - 0.26, c + 0.26, 0, 1.5, z - 1.2, z + 0.42, true);
    q.box(DARK, c - 0.3, c + 0.3, 1.46, 1.62, z - 1.2, z + 0.47, true);
    for (let i = 0; i < 4; i++) q.box(STONE, c - 0.22, c + 0.22, 2.42 + i * 0.52, 2.42 + (i + 1) * 0.52 - 0.03, z - 1.2, z + 0.02, true);
    scroll(q, STONE, c, 1.62, 2.44, z - 0.1, 0.46, 0.4);
    q.box(STONE, c - 0.27, c + 0.27, 4.5, 4.66, z - 1.2, z + 0.08, true);
  }
  // door of two wings with glass, fanlight over a transom
  const [d, OAK, LITE] = [z - 0.42, '#6e4326', '#7d4e2d'];
  for (const s of [-1, 1]) {
    const c = s * 0.46;
    const pane: Win = { x: c, w: 0.58, lo: 1.85, hi: 3.2 };
    q.wall(OAK, Math.min(0, s * w), Math.max(0, s * w), 0.62, 3.42, [pane], d, 0.06);
    q.pane(pane, d - 0.04, LITE, 1, 0, 0.03, GLASS);
    q.box(LITE, c - 0.3, c + 0.3, 0.8, 1.68, d, d + 0.03); bevel(q, LITE, [[c - 0.22, 0.9], [c + 0.22, 0.9], [c + 0.22, 1.58], [c - 0.22, 1.58]], d + 0.03, 0.03, 0.04);
    for (const v of [-1, 1]) q.box(LITE, c + v * 0.33 - 0.03, c + v * 0.33 + 0.03, 1.8, 3.25, d, d + 0.04);
    q.pane({ x: c, w: 0.8, lo: 3.62, hi: 4.86 }, d, OAK, 1, 0, 0.07, GLASS);
    q.detail(0.03, () => q.limb('metal#c0a56a', [s * 0.1, 1.72, d + 0.09], [s * 0.1, 2.02, d + 0.09], 0.016, 0.016, 6));
  }
  q.box(OAK, -w, w, 3.4, 3.64, d - 0.02, d + 0.09); q.box(LITE, -w, w, 3.56, 3.66, d, d + 0.14); q.box(OAK, -0.05, 0.05, 0.62, 4.9, d, d + 0.08);
  q.box('#f0f0ea', -0.72, -0.44, 2.3, 2.7, d + 0.0, d + 0.012); q.box('#f0f0ea', 0.36, 0.66, 2.1, 2.32, d, d + 0.012);
  // three round steps
  for (const [k, y0, y1] of [[1.35, 0, 0.24], [1.0, 0.24, 0.43], [0.66, 0.43, 0.62]]) {
    const o: Pt2[] = [[-1.36, z - 0.5], ...Array.from({ length: 11 }, (_, i): Pt2 => { const v = -1 + i / 5; return [v * (1.3 + k * 0.05), z + k * (0.62 + 0.38 * (1 - v * v))]; }), [1.36, z - 0.5]];
    q.volume(o, y0, y1, '#b3a995', '#a89d88');
  }
  // plates: number, door bells, wheelchair sign, office
  q.box('#24407c', 1.98, 2.36, 4.0, 4.28, z - 0.75, z - 0.42, true); 
  q.box('#e9e9e4', -1.86, -1.46, 1.7, 1.9, z + 0.4, z + 0.44); q.box('#2456a4', 1.48, 1.72, 1.8, 2.12, z + 0.4, z + 0.44);
  number(q, '#f4f4f0', '28', 2.17, 4.05, 0.17, z - 0.415);
  p.add(q, AXIS[0], 0, AXIS[1], FACE);
}

/** iron and glass canopy on a pair of wrought brackets */
function canopy(p: Part): void {
  const [r, IRON] = [3.65, '#26282a'];
  ring(p, r, (q) => {
    const h = 1.78;
    // roof sheet in bays, rim with a cresting of leaves hanging down
    q.curve(() => { for (let i = 0; i < 8; i++) { const [a, b] = [-h + (i * h) / 4, -h + ((i + 1) * h) / 4]; q.quad('metal#474c4f', [a, 5.46, 1.36], [b, 5.46, 1.36], [b, 6.28, 0.06], [a, 6.28, 0.06]); } });
    q.quad('#33383a', [-h, 5.4, 0.06], [h, 5.4, 0.06], [h, 5.4, 1.3], [-h, 5.4, 1.3]);
    for (let i = 0; i <= 8; i++) q.limb(IRON, [-h + (i * h) / 4, 5.47, 1.37], [-h + (i * h) / 4, 6.3, 0.06], 0.028, 0.028, 5);
    q.curve(() => q.run([[-h, 0.05], [-h, 1.3], [h, 1.3], [h, 0.05]], [[0, 5.12], [0.03, 5.14], [0.03, 5.36], [0.08, 5.4], [0.12, 5.48], [0.05, 5.52], [0, 5.53]], IRON));
    q.run([[h, 1.28], [-h, 1.28]], [[0, 5.12], [0, 5.5]], IRON);
    const n = 22;
    q.detail(0.08, () => { for (let i = 0; i < n; i++) { const x = -h + ((i + 0.5) * 2 * h) / n; stamp(q, 'rim', x, 5.14, 1.33, (t) => { palmette(t, IRON, 0, 0.02, 0, 0.15, 0.2, 0.03, 5); t.prism(IRON, [[-0.06, 0], [0, -0.13], [0.06, 0]], -0.02, 0.02); }); } });
    for (const s of [-1, 1]) for (const x of [s * (h - 0.12)]) {
      const side = new Part();
      // long bracket down the pier: scrolls between two bars
      for (const [a, b, c, d] of [[0.06, 3.3, 0.06, 5.2], [0.06, 3.3, 0.24, 3.9], [0.24, 3.9, 0.3, 4.6], [0.3, 4.6, 1.2, 5.16]]) side.limb(IRON, [a, b, 0], [c, d, 0], 0.03, 0.03, 5);
      strip(side, IRON, spiral(0.5, 4.86, 0.26, 0.6, 1.6, 18), Array(19).fill(0.05), 0, 0.03); strip(side, IRON, spiral(0.86, 5.0, 0.14, 0.6, 1.4, 14), Array(15).fill(0.04), 0, 0.03);
      strip(side, IRON, spiral(0.18, 4.4, 0.13, 0.4, 1.5, 14), Array(15).fill(0.04), 0, 0.03); strip(side, IRON, spiral(0.16, 3.7, 0.1, 0.4, -1.5, 14), Array(15).fill(0.04), 0, 0.03);
      leaf(side, IRON, [0.12, 3.5], [0.16, 3.0], 0.4, 0, 0.05, 0.05, true); leaf(side, IRON, [0.3, 4.3], [0.7, 4.62], 0.4, 0, 0.05, 0.1, true);
      q.add(side, x + 0.02, 0, 0, -Math.PI / 2); q.add(mirror(side), x - 0.02, 0, 0, Math.PI / 2);
    }
    // globe lamp under the glass
    q.limb(IRON, [0, 5.4, 0.7], [0, 5.2, 0.7], 0.012, 0.012, 4); q.ball('lamp#f3efe2', [0, 5.08, 0.7], 0.13, 10);
  });
}
/** turned over from left to right */
export function mirror(q: Part): Part { const o = new Part(); q.tint.forEach((m, i) => { const [a, b, c] = [0, 3, 6].map((k): V3 => [-q.pos[i * 9 + k], q.pos[i * 9 + k + 1], q.pos[i * 9 + k + 2]]); o.tri(m, a, c, b, q.light[i]); o.like(q, i); }); return o; }

/** low storey of white blocks, balcony on scrolls above it */
function middle(p: Part): void {
  const r = 3.35;
  const u = r * TURN;
  ring(p, r, (q, h) => {
    const wins = [-u, 0, u].map((x) => win(x, LEVELS.mezzanine));
    wall(q, WHITE, h, 8.7, 12.9, wins);
    course(q, h, [[0, 9.02], [0.08, 9.05], [0.1, 9.14], [0.1, 9.22], [0, 9.28]]);
    blocks(q, WHITE, -h, h, 9.28, 12.42, 0.36, 0, 0.07, { wins: wins.map((w) => ({ ...w, w: 1.2, hi: 12.5 })), len: 0.75 });
    for (const w of wins) { glazing(q, w); fan(q, w.x, 11.9); for (const s of [-1, 1]) { drops(q, w.x + s * 0.72, 11.1, 12.1, 0.075); drops(q, w.x + s * 0.72, 10.0, 10.6, 0.075); } }
    course(q, h, [[0, 12.4], [0.06, 12.43], [0.06, 12.56], [0, 12.6]]);
    q.dentils(TRIM, -h, h, 12.62, 12.76, 0, 0.12, 0.13, 0.07);
    // scrolls under the slab, leaves on their faces
    for (const x of [-u * 1.5, -u * 0.5, u * 0.5, u * 1.5]) stamp(q, 'console', x, 0, 0, (t) => { scroll(t, TRIM, 0, 11.86, 12.8, 0, 1.0, 0.36); palmette(t, TRIM, 0, 11.7, 0.12, 0.34, 0.5, 0.1, 5); leaf(t, TRIM, [0, 11.9], [0, 11.5], 0.6, 0.02, 0.1, 0, true); });
    // slab with a rounded edge
    q.curve(() => q.run([[-h, 0], [h, 0]], [[0, 12.8], [1.18, 12.8], [1.26, 12.84], [1.36, 12.9], [1.36, 12.98], [1.46, 13.02], [1.46, 13.08], [1.2, 13.12], [0, 13.14]], TRIM));
    // pierced parapet between posts
    const posts = Array.from({ length: 9 }, (_, i) => -h + (i * 2 * h) / 8);
    for (let i = 0; i < 9; i++) { if (i) pierced(q, posts[i - 1] + 0.1, posts[i] - 0.1, 13.24, 13.8, 1.26); q.box(TRIM, posts[i] - 0.11, posts[i] + 0.11, 13.08, 13.84, 1.2, 1.4, true); }
    q.curve(() => { q.run([[-h, 1.24], [h, 1.24]], [[-0.04, 13.12], [0.12, 13.12], [0.12, 13.2], [0.08, 13.25], [-0.04, 13.25]], TRIM); q.run([[-h, 1.24], [h, 1.24]], [[-0.06, 13.78], [0.13, 13.78], [0.17, 13.84], [0.17, 13.9], [0.1, 13.96], [-0.08, 13.96], [-0.08, 13.78]], TRIM); });
  });
}

/** two storeys of brick between white strips */
function main(p: Part): void {
  const r = 3.6;
  const u = r * TURN;
  ring(p, r, (q, h) => {
    const one = [-u, 0, u].map((x) => win(x, [13.16, 17.0], 1.1));
    const two = [-u, 0, u].map((x) => win(x, [19.6, 21.9]));
    wall(q, BRICK, h, 12.9, 18.9, one);
    wall(q, BRICK, h, 18.9, 23.05, two);
    bricks(q, BRICK, JOINT, -h, h, 13.2, 23.0, 0, [...one, ...two].map((w) => ({ ...w, w: 1.9 })));
    for (const w of one) { glazing(q, w); lining(q, w, 0.3); stately(q, w.x); }
    for (const w of two) { glazing(q, w); lining(q, w, 0.3); light(q, w.x); }
    // string courses that tie the windows together
    for (const [y0, y1] of [[18.92, 19.12], [20.72, 20.86], [22.42, 22.6]]) for (const [a, b] of [[-h, -u - 0.8], [-u + 0.8, -0.8], [0.8, u - 0.8], [u + 0.8, h]]) q.box(TRIM, a, b, y0, y1, 0, 0.06);
    // strips: blocks below, carved field, smooth above with a medallion
    for (const x of [-u * 0.5, u * 0.5, -u * 1.45, u * 1.45]) stamp(q, 'strip', x, 0, 0, (t) => {
      t.box(TRIM, -0.4, 0.4, 13.1, 23.05, 0, 0.09);
      for (let i = 0; i < 6; i++) { const k = i % 2 ? 0.36 : 0.45; bevel(t, WHITE, [[-k, 13.2 + i * 0.68], [k, 13.2 + i * 0.68], [k, 13.2 + (i + 1) * 0.68 - 0.03], [-k, 13.2 + (i + 1) * 0.68 - 0.03]], 0.05, 0.14, 0.03); }
      t.run([[-0.42, 0.02], [0.42, 0.02]], [[0.1, 17.28], [0.18, 17.34], [0.18, 17.44], [0.08, 17.5]], TRIM);
      mask(t, TRIM, 0, 18.5, 0.1, 0.44); palmette(t, TRIM, 0, 18.72, 0.1, 0.4, 0.24, 0.07, 5);
      t.detail(0.06, () => { for (let i = 0; i < 8; i++) t.ball(TRIM, [(i % 3 - 1) * 0.06, 18.16 - i * 0.08, 0.13], [0.08, 0.055, 0.06], 6); });
      t.run([[-0.42, 0.02], [0.42, 0.02]], [[0.08, 18.86], [0.16, 18.92], [0.16, 19.06], [0.08, 19.12]], TRIM);
      t.box(WHITE, -0.33, 0.33, 19.3, 22.5, 0.09, 0.13);
      archivolt(t, TRIM, 0, 21.0, [[0.14, 0.22, 0.05], [0.22, 0.29, 0.09]], 0.12, 0, Math.PI * 2, 18); mask(t, TRIM, 0, 21.0, 0.14, 0.3);
      leaf(t, TRIM, [0, 20.72], [0, 20.36], 0.4, 0.13, 0.05, 0, true);
      escutcheon(t, TRIM, 0, 22.72, 0.12, 0.42, 0.44);
    });
    course(q, h, [[0, 23.02], [0.05, 23.05], [0.05, 23.1], [0.02, 23.14], [0.02, 23.5], [0.08, 23.54], [0.08, 23.62], [0.26, 23.68], [0.34, 23.8], [0.34, 23.86], [0, 23.96]]);
    leafBand(q, -h, h, 0);
  });
}

/** main window of the tower: straight head, scroll brackets, broken gable with a shell */
const stately = (p: Part, x: number): void => stamp(p, 'stately', x, 0, 0, (q) => {
  frame(q, TRIM, win(0, [13.16, 17.0], 1.1), 0.14, 0.08, 0, false);
  for (const s of [-1, 1]) {
    const c = s * 0.86;
    q.box(TRIM, c - 0.17, c + 0.17, 13.14, 16.3, 0, 0.1); drops(q, c, 14.6, 16.0, 0.1); q.detail(0.05, () => rosette(q, TRIM, c, 14.55, 0.1, 0.08));
    q.run([[c - 0.17, 0], [c + 0.17, 0]], [[0.1, 16.1], [0.16, 16.14], [0.16, 16.22], [0.12, 16.28], [0.18, 16.36], [0.18, 16.44], [0, 16.46]], TRIM);
    bracket(q, TRIM, c, 16.44, 17.4, 0.04, 0.42, 0.24); q.arc(TRIM, c, 17.16, 0.03, 0.11, 0.4, 0.47, 0, Math.PI * 2, 12); palmette(q, TRIM, c, 16.5, 0.24, 0.24, 0.3, 0.06, 5);
    q.box(TRIM, c - 0.2, c + 0.2, 17.38, 17.56, 0, 0.46);
    q.run([[c - 0.24, 0], [c - 0.24, 0.32], [c + 0.24, 0.32], [c + 0.24, 0]], [[0, 17.54], [0.06, 17.58], [0.14, 17.72], [0.14, 17.78], [-0.1, 17.82]], TRIM);
    // halves of the gable
    const line = Array.from({ length: 7 }, (_, i): Pt2 => { const v = 1.12 - (0.68 * i) / 6; return [s * v, 0.86 * (1 - (v / 1.16) ** 2)]; });
    crest(q, TRIM, 0, 17.78, s > 0 ? line.reverse() : line, 0, 0.4, 0.12, TRIM);
    strip(q, TRIM, spiral(s * 0.42, 18.42, 0.13, s > 0 ? 0.5 : 0, -s * 1.3, 12), Array(13).fill(0.06), 0.24, 0.12);
  }
  q.box(TRIM, -0.7, 0.7, 17.3, 18.1, 0, 0.07);
  shell(q, TRIM, 0, 17.86, 0.1, 0.42);
  escutcheon(q, TRIM, 0, 18.5, 0.14, 0.5, 0.6);
  bevel(q, TRIM, [[-0.13, 17.02], [0.13, 17.02], [0.19, 17.66], [-0.19, 17.66]], 0, 0.26, 0.02);
  for (const s of [-1, 1]) festoon(q, TRIM, Math.min(s * 0.18, s * 0.6), Math.max(s * 0.18, s * 0.6), 17.46, 0.09, 0.16, 0.06);
});

/** window of the upper floor of the tower */
const light = (p: Part, x: number): void => stamp(p, 'light', x, 0, 0, (q) => {
  const w = win(0, [19.6, 21.9]);
  frame(q, TRIM, w, 0.24, 0.1, 0, false);
  bevel(q, TRIM, [[-0.13, 21.82], [0.13, 21.82], [0.19, 22.34], [-0.19, 22.34]], 0, 0.2, 0.02); mask(q, TRIM, 0, 22.14, 0.15, 0.4);
  for (const s of [-1, 1]) { strip(q, TRIM, spiral(s * 0.24, 22.3, 0.08, s > 0 ? 0.5 : 0, s * 1.2, 11), Array(12).fill(0.04), 0.08, 0.07); leaf(q, TRIM, [s * 0.3, 22.24], [s * 0.6, 22.2], 0.45, 0.1, 0.05, s * 0.05, true); q.box(TRIM, s * 0.66 - 0.12, s * 0.66 + 0.12, 19.2, 19.5, 0, 0.12); }
  q.run([[-0.8, 0], [-0.8, 0.1], [0.8, 0.1], [0.8, 0]], [[0, 22.36], [0.05, 22.4], [0.14, 22.5], [0.16, 22.6], [0, 22.66]], TRIM);
  q.run([[-0.8, 0], [-0.8, 0.1], [0.8, 0.1], [0.8, 0]], [[0, 19.42], [0.06, 19.46], [0.1, 19.55], [0.1, 19.6], [-0.1, 19.62]], TRIM);
});

/** white top storey: windows in pairs, trophies between them, heavy round cornice */
function top(p: Part): void {
  const r = 3.55;
  const u = r * TURN;
  ring(p, r, (q, h) => {
    const wins = [-u, 0, u].flatMap((x) => [-0.52, 0.52].map((e): Win => ({ x: x + e, w: 0.66, lo: 24.4, hi: 25.9 })));
    wall(q, WHITE, h, 23.9, 27.5, wins, 0.3);
    for (const w of wins) { q.pane(w, -0.26, SASH, 1, 0, 0.06, GLASS); frame(q, TRIM, w, 0.07, 0.05, 0, false); }
    for (const x of [-u, 0, u]) {
      for (const e of [-1.02, 0, 1.02]) { q.box(TRIM, x + e - 0.1, x + e + 0.1, 24.1, 26.0, 0, 0.08); q.box(TRIM, x + e - 0.13, x + e + 0.13, 25.86, 26.0, 0, 0.12); }
      escutcheon(q, TRIM, x, 26.86, 0.06, 0.8, 0.94); mask(q, TRIM, x, 26.42, 0.1, 0.32);
      for (const s of [-1, 1]) arabesque(q, TRIM, x + s * 0.76, 26.72, 0.02, 0.66, 0.34, 0.06);
    }
    for (const x of [-u * 0.5, u * 0.5, -u * 1.48, u * 1.48]) {
      q.box(TRIM, x - 0.42, x + 0.42, 23.95, 26.1, 0, 0.11);
      escutcheon(q, TRIM, x, 25.5, 0.11, 0.66, 0.84);
      q.detail(0.06, () => { for (let i = 0; i < 9; i++) q.ball(TRIM, [x + (i % 3 - 1) * 0.09 * (1 - i / 12), 25.02 - i * 0.07, 0.13], [0.08 - i * 0.004, 0.065, 0.07], 6); });
      headed(q, TRIM, x, 26.34, 27.2, 0.6, 0.44);
      for (const s of [-1, 1]) q.arc(TRIM, x + s * 0.24, 24.16, 0.02, 0.14, 0.11, 0.15, 0, Math.PI, 8);
    }
    course(q, h, [[0, 24.0], [0.06, 24.04], [0.06, 24.12], [0, 24.16]]);
    course(q, h, [[0, 26.1], [0.06, 26.12], [0.1, 26.22], [0.1, 26.28], [0, 26.32]]);
  });
  // the cornice goes right round, over the roofs behind too
  const R = (d: number): number => r + d;
  p.lathe(WHITE, [[R(-0.02), 24.0], [R(-0.02), 27.4]], ...AXIS, 60, FACE + HALF, FACE - HALF + Math.PI * 2);
  p.lathe(TRIM, [[R(0), 27.16], [R(0.08), 27.2], [R(0.08), 27.5], [R(0.98), 27.54], [R(0.98), 27.7], [R(1.04), 27.74], [R(1.08), 27.88], [R(1.2), 27.98], [R(1.26), 28.14], [R(1.26), 28.22]], ...AXIS, 72);
  p.lathe(ZINC, [[R(1.26), 28.22], [R(0.6), 28.32], [R(-0.5), 28.5]], ...AXIS, 72);
  const n = 26;
  for (let i = 0; i < n; i++) stamp(p, 'mutule', AXIS[0], 0, AXIS[1], (t) => { t.box(TRIM, -0.17, 0.17, 27.24, 27.5, r, r + 0.8, true); t.box(TRIM, -0.2, 0.2, 27.44, 27.53, r, r + 0.86, true); }, FACE + ((i + 0.5) / n) * Math.PI * 2);
}

/** slate dome with grey ribs, a ring and a small cap; dormers to the streets, vases between them */
function dome(p: Part): void {
  const q = new Part();
  const prof: Pt2[] = [[3.12, 28.4], [3.02, 29.6], [2.92, 30.8], [2.8, 31.9], [2.62, 33.0], [2.42, 34.0], [2.16, 35.0], [1.86, 35.9], [1.66, 36.4]];
  q.lathe(ZINC, [[3.2, 28.3], [3.2, 29.5], [3.24, 29.56], [3.24, 29.66], [3.04, 29.72]], 0, 0, 48);
  q.lathe('tile#55565c', prof, 0, 0, 48);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    // broad flat rib with raised edges
    q.curve(() => { for (let k = 0; k + 1 < prof.length; k++) for (const [e, f, g, h] of [[-0.24, -0.16, 0.03, 0.11], [-0.16, 0.16, 0.08, 0.08], [0.16, 0.24, 0.11, 0.03]]) {
      const at = (j: number, d: number, o: number): V3 => { const s = 1 - 0.35 * (j / (prof.length - 1)); const b = a + (d * s) / prof[j][0]; return [Math.sin(b) * (prof[j][0] + o), prof[j][1], Math.cos(b) * (prof[j][0] + o)]; };
      q.quad(ZINC, at(k, e, g), at(k, f, h), at(k + 1, f, h), at(k + 1, e, g));
    } });
    for (const y of [31.4, 34.4]) { const R = y < 32 ? 2.98 : 2.42; q.limb('metal#6d7573', [Math.sin(a) * R, y, Math.cos(a) * R], [Math.sin(a) * (R + 0.34), y + 0.16, Math.cos(a) * (R + 0.34)], 0.025, 0.02, 5); }
  }
  // ring, low neck, bell-shaped cap
  q.lathe(ZINC, [[1.6, 36.24], [1.8, 36.3], [1.92, 36.42], [1.92, 36.56], [1.76, 36.7], [1.5, 36.8], [1.42, 36.92], [1.42, 37.02], [1.5, 37.1], [1.46, 37.22], [1.3, 37.3]], 0, 0, 40);
  q.lathe(ZINC, [[1.24, 37.24], [1.2, 37.6], [1.1, 38.0], [0.92, 38.36], [0.66, 38.62], [0.34, 38.76], [0.001, 38.8]], 0, 0, 32);
  q.detail(0.05, () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const c: Pt2[] = [[1.24, 37.24], [1.2, 37.6], [1.1, 38.0], [0.92, 38.36], [0.66, 38.62], [0.34, 38.76]]; for (let k = 0; k + 1 < c.length; k++) q.limb(ZINC, [Math.sin(a) * c[k][0], c[k][1], Math.cos(a) * c[k][0]], [Math.sin(a) * c[k + 1][0], c[k + 1][1], Math.cos(a) * c[k + 1][0]], 0.022, 0.022, 5); } });
  for (let i = 0; i < 6; i++) { const a = FACE + (i * Math.PI) / 3; if (i % 3 !== 0 && i !== 1 && i !== 5 && i !== 2 && i !== 4) continue; if (i === 3) continue; const d = new Part(); gable(d); q.add(d, Math.sin(a) * 3.55, 28.35, Math.cos(a) * 3.55, a); }
  for (let i = 0; i < 6; i++) { const a = FACE + ((i + 0.5) * Math.PI) / 3; stamp(q, 'vase', Math.sin(a) * 3.5, 28.3, Math.cos(a) * 3.5, (t) => { t.box(ZINC, -0.26, 0.26, 0, 0.3, -0.26, 0.26, true); vase(t, ZINC, 0, 0.3, 0, 1.25); }, a); }
  p.add(q, AXIS[0], 0, AXIS[1]);
}

/** white dormer with an arched window under a round gable */
const gable = (p: Part): void => stamp(p, 'gable', 0, 0, 0, (q) => {
  const w: Win = { x: 0, w: 0.72, lo: 0.62, hi: 1.85, arch: true };
  q.wall(TRIM, -0.8, 0.8, 0, 1.95, [w], 0, 0.24);
  q.pane(w, -0.2, SASH, 1, 0, 0.07, GLASS); q.box(SASH, -0.36, 0.36, 1.38, 1.48, -0.2, -0.1);
  for (const s of [-1, 1]) {
    q.quad(TRIM, ...((s < 0 ? [[-0.8, 0, -1.3], [-0.8, 0, 0], [-0.8, 1.95, 0], [-0.8, 1.95, -1.3]] : [[0.8, 0, 0], [0.8, 0, -1.3], [0.8, 1.95, -1.3], [0.8, 1.95, 0]]) as [V3, V3, V3, V3]));
    q.box(TRIM, s * 0.62 - 0.17, s * 0.62 + 0.17, 0, 1.62, 0, 0.12); q.box(TRIM, s * 0.62 - 0.2, s * 0.62 + 0.2, 1.56, 1.74, 0, 0.18);
    // scroll that leans on the side
    strip(q, TRIM, spiral(s * 1.0, 0.2, 0.2, s > 0 ? 0.5 : 0, -s * 1.4, 14), Array(15).fill(0.09), -0.1, 0.16); leaf(q, TRIM, [s * 0.84, 0.3], [s * 0.86, 0.95], 0.4, -0.02, 0.1, s * 0.12);
  }
  const arc = (r: number): Pt2[] => Array.from({ length: 15 }, (_, i): Pt2 => { const a = (i / 14) * Math.PI; return [-Math.cos(a) * r, Math.sin(a) * r]; });
  archivolt(q, TRIM, 0, 1.49, [[0.37, 0.47, 0.06], [0.47, 0.6, 0.12]], 0, 0, Math.PI, 14);
  q.prism(TRIM, arc(0.78).reverse().map(([x, y]): Pt2 => [x, 1.72 + y]), -0.2, 0.05);
  crest(q, TRIM, 0, 1.72, arc(0.74), 0, 0.2, 0.09, TRIM); crest(q, TRIM, 0, 1.76, arc(0.82), 0, 0.3, 0.1);
  // round lead roof running back into the slates
  q.curve(() => { const o = arc(0.84); for (let i = 0; i < 14; i++) q.quad(ZINC, [o[i][0], 1.8 + o[i][1], 0.12], [o[i + 1][0], 1.8 + o[i + 1][1], 0.12], [o[i + 1][0], 1.8 + o[i + 1][1], -1.4], [o[i][0], 1.8 + o[i][1], -1.4]); });
  bevel(q, TRIM, [[-0.09, 1.9], [0.09, 1.9], [0.14, 2.3], [-0.14, 2.3]], 0.05, 0.18, 0.02);
  palmette(q, TRIM, 0, 2.6, 0.24, 0.62, 0.42, 0.12, 7); for (const s of [-1, 1]) strip(q, TRIM, spiral(s * 0.26, 2.64, 0.1, s > 0 ? 0.5 : 0, -s * 1.2, 11), Array(12).fill(0.05), 0.22, 0.1);
});

/** tall sail-like sign on arms before the tower, in bands from violet to green */
function banner(p: Part): void {
  const q = new Part();
  const [z0, z1] = [5.02, 5.95];
  const bands: Array<[number, number, string]> = [[8.35, 8.95, '#c4572c'], [8.95, 11.7, '#2f9a5a'], [11.7, 13.4, '#2c8a55'], [13.4, 15.9, '#3c62b4'], [15.9, 18.0, '#3a4fa6'], [18.0, 20.4, '#46409a'], [20.4, 22.4, '#4c3672'], [22.4, 23.4, '#d9d8d4']];
  const n = 8;
  const wide = (i: number): Pt2 => { const t = i / n; return [0.17 * Math.sin(Math.PI * Math.min(1, t * 1.1)), z0 + (z1 - z0) * t]; };
  for (const [a, b, m] of bands) for (const s of [-1, 1]) q.curve(() => { for (let i = 0; i < n; i++) { const [c, d] = [wide(i), wide(i + 1)]; const o: V3[] = [[s * c[0], a, c[1]], [s * d[0], a, d[1]], [s * d[0], b, d[1]], [s * c[0], b, c[1]]]; if (s > 0) o.reverse(); q.quad(s > 0 ? m : m, o[0], o[1], o[2], o[3]); } });
  q.box('#c9c9c6', -0.16, 0.16, 8.3, 8.36, z0, z1, true);
  for (const y of [8.75, 12.6, 18.4, 22.5]) {
    const r = y < 9 ? 3.65 : y < 13 ? 3.36 : 3.6;
    for (const s of [-1, 1]) { const a = s * 0.3; q.limb('#cfcfcb', [Math.sin(a) * r, y, Math.cos(a) * r], [0, y + 0.05, z0 + 0.1], 0.045, 0.04, 7); q.box('#d5d4cf', Math.sin(a) * r - 0.15, Math.sin(a) * r + 0.15, y - 0.13, y + 0.13, Math.cos(a) * r - 0.1, Math.cos(a) * r + 0.08, true); }
  }
  p.add(q, AXIS[0], 0, AXIS[1], FACE);
}

