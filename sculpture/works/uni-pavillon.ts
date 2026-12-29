import type { Work } from '../lib/work.ts';
import { PLACES } from './uni-places.ts';
import { SIDES, add, bare, bearing, book, bosom, chlamys, cloth, crisp, across, figure, gown, hipCloth, lerp, mantle, openBook, place, scroll, shawl, skirt, sleeve, spline, staff, sweep, toga, tresses, tunic, veil, wound, beret, chiton, type Fig, type Pose, type Sculpt, type Side, type V3 } from './uni-lib.ts';

/** Corner pavilions of the University: scholars and rulers in the niches, women leaning on the arches of the great windows. */
const C = 0.026, H = 1.95;
const niche = (s: Sculpt, o: Pose, dress: (c: Fig) => void) => {
  s.tone = '#ded6c6'; s.nearTris = 15000; s.farTris = 400;
  s.stack([{ w: 0.5, d: 0.4, h: 0.09 }], 0);
  s.at({ pos: [0, 0.08, 0], scale: (H - 0.08) / 1.84 }, () => { figure(s, C, { dress: 'nude', muscle: 0.7, headScale: 1.12, toes: 14, footL: [0.1, 0.07, -0.02], footR: [-0.1, 0.07, 0.12], kneeR: [-0.2, 0, 1], ...o }, dress); });
};
/** bearded scholar in a himation, right hand held out, a scroll in the left (after the photograph) */
const scholar = (s: Sculpt) => niche(s, {
  hair: 'balding', beard: 'full', age: 0.7, head: { yaw: 14, pitch: 2 }, side: -4, handR: [-0.42, 1.04, 0.3], elbowR: [-0.8, -0.6, 0], palmR: { palm: [0.2, 1, 0], dir: [-0.6, 0, 0.8], curl: 0.3, spread: 0.2 }, handL: [0.28, 1.16, 0.22], elbowL: [1, -0.6, -0.4], holdL: [0.15, 1, 0.1], gripRadius: 0.028,
}, (c) => {
  tunic(c, C, { hem: 0.12, seed: 4, folds: 15 }); bare(c, [-1], () => { hipCloth(c, C, 1, { y: 1.05, hem: 0.16, low: 0.3, seed: 5, tail: 0, folds: 9, slim: true }); sweep(c, 1, 1.05, 0.16, 9, C, 0.055); across(c, C, 1, { low: 0.05, w: 1.15, amp: 0.035 }); shawl(c, C, 1, { over: 0.2, low: 0.55, seed: 5 }); }); sleeve(c, -1, 1.3, 0.068);
  const g = c.j.gripL; crisp(s, 0.026, () => scroll(s, add(g, [-0.03, -0.16, -0.01]), add(g, [0.03, 0.17, 0.02]), 0.032));
});
/** crowned ruler in a short tunic and a long cloak (after the photograph) */
const king = (s: Sculpt) => niche(s, {
  hair: 'bob', hat: 'crown', head: { yaw: -14, pitch: 0 }, side: 5, footR: [-0.1, 0.07, -0.02], footL: [0.16, 0.07, 0.14], kneeL: [0.3, 0, 1], handR: [-0.3, 0.94, 0.12], elbowR: [-1, 0, -0.3], palmR: { palm: [0.6, 0, -0.5], dir: [0, -1, 0.2], curl: 0.5 }, handL: [0.24, 1.12, 0.16], elbowL: [1, -0.4, -0.5], palmL: { palm: [-0.4, 0, -1], dir: [-0.8, 0.4, 0], curl: 0.6 },
}, (c) => { tunic(c, C, { hem: 0.62, seed: 5, folds: 13, belt: true }); sleeve(c, -1, 0.9, 0.07); sleeve(c, 1, 0.9, 0.07, 4); chlamys(c, C, 1, { hem: 0.12, seed: 4, wide: 0.36 }); bare(c, [-1, 1], () => across(c, C, 1, { w: 0.9 })); boots(c); });
/** ruler in plate and long mantle with sceptre */
const emperor = (s: Sculpt) => niche(s, {
  hair: 'long', hat: 'crown', beard: 'full', age: 0.6, head: { yaw: 16, pitch: 2 }, handR: [-0.32, 1.02, 0.22], elbowR: [-1, 0, -0.4], holdR: [0.1, 1, 0.05], gripRadius: 0.02, handL: [0.2, 1.08, 0.24], elbowL: [1, -0.4, -0.3], palmL: { palm: [-0.3, 1, 0], dir: [-0.3, 0.1, 1], curl: 0.5 },
}, (c) => {
  gown(c, C, { hem: 0.1, folds: 15, amp: 0.045, seed: 3, belt: 0.1 }); mantle(c, C, { hem: 0.04, seed: 5, open: 0.16, collar: true, folds: 13 });
  const g = c.j.gripR, l = c.j.gripL; crisp(s, 0.02, () => { staff(s, add(g, [-0.06, -0.3, -0.02]), add(g, [0.06, 0.42, 0.03]), 0.016); s.ball(add(g, [0.065, 0.45, 0.032]), 0.032, { k: 0.004 }); s.ball(add(l, [0, 0.05, 0]), 0.055, { k: 0.004 }); s.tube([add(l, [0, 0.1, 0]), add(l, [0, 0.17, 0])], 0.012, { k: 0.003 }); s.tube([add(l, [-0.028, 0.145, 0]), add(l, [0.028, 0.145, 0])], 0.012, { k: 0.003 }); });
});
/** humanist in gown and beret with an open book */
const humanist = (s: Sculpt) => niche(s, {
  hair: 'bob', head: { yaw: -10, pitch: 16 }, handL: [0.15, 1.1, 0.29], elbowL: [1, -0.2, -0.2], palmL: { palm: [-0.2, 1, -0.2], dir: [-0.6, 0.1, 0.7], curl: 0.3 }, handR: [-0.1, 1.2, 0.3], elbowR: [-1, -0.3, 0], palmR: { palm: [0.2, -0.7, 0.4], dir: [0.9, 0.0, 0.3], curl: 0.4 },
}, (c) => { gown(c, C, { hem: 0.03, folds: 17, amp: 0.045, seed: 6 }); bare(c, [-1, 1], () => mantle(c, C, { hem: 0.05, seed: 3, open: 0.13, collar: true, folds: 13 })); beret(c); sleeve(c, 1, 1.6, 0.09); sleeve(c, -1, 1.6, 0.09, 4); openBook(s, add(c.j.handL, [-0.02, 0.05, 0.03]), 0.26, 0.2, [[1, 0, 0], [0, 0.85, 0.5], [0, -0.5, 0.85]]); });
/** old physician with a snake-wound staff */
const physician = (s: Sculpt) => niche(s, {
  hair: 'curly', beard: 'long', age: 0.8, head: { yaw: -18, pitch: 6 }, side: 4, handR: [-0.3, 1.16, 0.24], elbowR: [-1, -0.4, 0], holdR: [0.02, 1, 0], gripRadius: 0.022, handL: [0.2, 1.0, 0.18], elbowL: [1, 0, -0.5], palmL: { palm: [-0.6, 0, -0.8], dir: [-0.8, 0.1, 0.4], curl: 0.5 },
}, (c) => {
  bare(c, [-1], () => { toga(c, C, 1, { hem: 0.14, seed: 9, sinus: 0.18, tail: 0.6 }); sweep(c, 1, 1.0, 0.18, 8, C, 0.055); });
  const g = c.j.gripR; crisp(s, 0.02, () => { staff(s, [g[0] - 0.02, 0.0, g[2] + 0.02], add(g, [0.01, 0.3, 0]), 0.022); const p = Array.from({ length: 40 }, (_, i): V3 => { const t = i / 39; return [g[0] - 0.015 + Math.sin(t * 17) * 0.036, 0.22 + t * 1.12, g[2] + 0.015 + Math.cos(t * 17) * 0.036]; }).filter((q) => Math.abs(q[1] - g[1]) > 0.06); s.tube(p.filter((q) => q[1] < g[1]), 0.016, { k: 0.004 }); s.tube(p.filter((q) => q[1] > g[1]), 0.018, { k: 0.004 }); });
});
/** monk writing on a tablet */
const monk = (s: Sculpt) => niche(s, {
  hair: 'tonsure', beard: 'short', head: { yaw: 10, pitch: 18 }, handL: [0.12, 1.12, 0.28], elbowL: [1, -0.2, -0.2], palmL: { palm: [-0.3, 0.7, -0.5], dir: [-0.7, 0.1, 0.6], curl: 0.4 }, handR: [-0.05, 1.21, 0.33], elbowR: [-1, -0.4, 0], fistR: true,
}, (c) => {
  gown(c, C, { hem: 0.03, folds: 19, amp: 0.04, seed: 8, belt: 0.04 }); sleeve(c, 1, 1.7, 0.1); sleeve(c, -1, 1.7, 0.1, 5);
  const { j } = c; cloth(s, C, 1, [[add(j.shoulderR, [-0.04, 0.05, 0.0]), add(j.neck, [-0.07, 0.03, 0.07]), add(j.neck, [0, -0.02, 0.11]), add(j.neck, [0.07, 0.03, 0.07]), add(j.shoulderL, [0.04, 0.05, 0.0])], [add(j.shoulderR, [-0.05, -0.06, 0.04]), add(j.neck, [-0.08, -0.12, 0.12]), add(j.neck, [0, -0.2, 0.15]), add(j.neck, [0.08, -0.12, 0.12]), add(j.shoulderL, [0.05, -0.06, 0.04])]], { folds: 6, amp: 0.03, top: 0.7, seed: 3 });
  s.tube(spline([add(j.neck, [-0.09, 0.06, 0.04]), add(j.neck, [-0.1, 0.07, -0.06]), add(j.neck, [0, 0.05, -0.12]), add(j.neck, [0.1, 0.07, -0.06]), add(j.neck, [0.09, 0.06, 0.04])], 4), 0.036, { k: 0.02 });
  crisp(s, 0.02, () => { s.slab([0.06, 1.17, 0.36], [0.24, 0.02, 0.18], 0.004, { k: 0.003, rx: 28 }); staff(s, add(j.handR, [0.02, -0.01, 0.02]), add(j.handR, [-0.05, 0.16, 0.0]), 0.01); });
});
/** jurist in a toga with the tablets of the law */
const jurist = (s: Sculpt) => niche(s, {
  hair: 'cropped', age: 0.6, head: { yaw: 20, pitch: 0 }, handR: [-0.14, 1.2, 0.2], elbowR: [-1, -0.5, 0], palmR: { palm: [0.4, 0, -1], dir: [0.8, 0.5, 0], curl: 0.4 }, handL: [0.3, 0.94, 0.16], elbowL: [1, 0, -0.4], palmL: { palm: [0.9, 0.2, 0], dir: [0, -1, 0.3], curl: 0.6 },
}, (c) => { tunic(c, C, { hem: 0.12, seed: 2, folds: 15 }); toga(c, C, 1, { hem: 0.1, seed: 3, sinus: 0.24, tail: 0.5 }); sweep(c, 1, 0.98, 0.16, 9, C, 0.055); crisp(s, 0.02, () => { for (const [z, x] of [[0.0, 0.0], [0.045, 0.02]]) s.slab([0.33 + x, 1.0, 0.1 + z], [0.24, 0.36, 0.035], 0.005, { k: 0.003, rz: -8 }); }); });
/** learned woman, veiled, with a closed book against her breast */
const learned = (s: Sculpt) => niche(s, {
  female: true, hair: 'bun', head: { yaw: -16, pitch: 6 }, side: -5, handR: [-0.02, 1.16, 0.25], elbowR: [-1, -0.4, 0], palmR: { palm: [0.1, 0, -1], dir: [0.9, 0.2, 0], curl: 0.4 }, handL: [0.29, 0.96, 0.14], elbowL: [1, 0, -0.4], palmL: { palm: [-0.8, 0, 0], dir: [0, -1, 0.3], curl: 0.6 },
}, (c) => { skirt(c, C, { folds: 19, amp: 0.05, seed: 4, top: 0.4 }); chiton(c, C, { sleeves: true, seed: 3, soft: true }); bare(c, [-1, 1], () => { hipCloth(c, C, 1, { y: 1.02, hem: 0.3, low: 0.4, seed: 5, tail: 0.6, folds: 9, slim: true }); sweep(c, 1, 1.0, 0.34, 9, C, 0.055); }); shawl(c, C, 1, { over: 0.1, low: 0.4, seed: 7 }); veil(c, { len: 0.5, seed: 5, cell: C }); book(s, add(c.j.handR, [0.05, 0.04, -0.03]), 0.17, 0.23, 0.05, [[0.97, 0.2, 0], [-0.2, 0.97, 0], [0, 0, 1]]); });

function boots({ s, j }: Fig) { for (const [k, f] of [[j.kneeL, j.footL], [j.kneeR, j.footR]] as V3[][]) { const a = lerp(k, f, 0.35); s.ring(a, 0.062, 0.014, [k[0] - f[0], k[1] - f[1], k[2] - f[2]], { k: 0.006 }); s.limb(a, lerp(k, f, 0.86), 0.06, 0.046, { k: 0.012 }); } }

/** woman leaning on the arch of the great window. Arch centre at x = sg·1.549, y 0 (the impost), outer radius 1.78; sg = 1: left of the window */
function leaning(s: Sculpt, sg: Side) {
  s.tone = '#d9c4a0'; s.nearTris = 16000; s.farTris = 420;
  const m = (p: V3): V3 => [p[0] * sg, p[1], p[2]];
  const to = { hand: m([0.56, 1.7, 0.12]), elbow: m([0.3, -1, 0]), palm: { palm: [0, -0.6, 0.7] as V3, dir: m([0.9, 0.5, 0]), curl: 0.3 } }, off = { hand: m([-0.37, 1.74, 0.12]), elbow: m([-0.6, -1, 0]), palm: { palm: m([0.8, 0, -0.5]), dir: m([0.4, 0.9, 0]), curl: 0.6 } }, [L, R] = sg > 0 ? [to, off] : [off, to];
  const inner = m([0.06, 0.07, 0.02]), outer = m([-0.07, 0.07, 0.12]), kn = m([0.35, 0, 1]);
  place(s, -sg * 0.17, 0.5, 0.05, 0, 1, () => s.at({ pos: [0, 0, 0], rz: -sg * 24, scale: 1.0 }, () => figure(s, C, {
    female: true, dress: 'nude', hair: 'bun', headScale: 1.12, toes: 12, head: { yaw: sg * 34, pitch: 12, tilt: sg * 8 }, side: -sg * 10, twist: sg * 8, footL: sg > 0 ? inner : outer, footR: sg > 0 ? outer : inner, kneeL: sg > 0 ? [0, 0, 1] : kn, kneeR: sg > 0 ? kn : [0, 0, 1],
    handL: L.hand, elbowL: L.elbow, palmL: L.palm, handR: R.hand, elbowR: R.elbow, palmR: R.palm,
  }, (c) => { bosom(c); wound(c, C, sg, { hem: 0.14, seed: sg > 0 ? 4 : 7 }); if (sg < 0) tresses(c, { n: 2, len: 0.22 }); })));
}
void SIDES;

const at = (id: string) => { const [x, z, y, yaw] = PLACES[id]; return { x, z, y, facing: bearing(yaw) }; };
/** a niche stands 0.24 m behind the wall's face; the listed places are already there */
const N = Object.keys(PLACES).filter((k) => k.startsWith('niche-')), Z = Object.keys(PLACES).filter((k) => /^spandrel-(south|north)-\d/.test(k));
const KIND: Array<[string, string, string, (s: Sculpt) => void]> = [
  ['gelehrter', 'Scholar with a scroll', 'Bearded scholar in an antique cloak.', scholar], ['koenig', 'Crowned ruler', 'Crowned ruler in a short tunic and a long cloak.', king],
  ['humanist', 'Humanist', 'Scholar in gown and beret with an open book.', humanist], ['kaiser', 'Ruler with sceptre and orb', 'Ruler in a long mantle.', emperor],
  ['arzt', 'Physician', 'Old physician with a staff wound by a snake.', physician], ['jurist', 'Jurist', 'Man in a toga with tablets.', jurist], ['moench', 'Monk', 'Monk writing on a tablet.', monk], ['gelehrte', 'Learned woman', 'Veiled woman with a book.', learned],
];
// the pair of the photograph stands on the pavilion's front towards the Ring; neighbours are never the same
const PAIR = [[0, 1], [2, 3], [4, 5], [6, 7]], turn = (i: number) => { const p = PAIR[(i >> 1) % 4 ^ ((i >> 3) & 1)]; return p[i % 2]; };
export default [
  ...KIND.flatMap(([id, name, about, build], k): Work[] => {
    const p = N.filter((_, i) => turn(i) === k).map(at);
    return p.length ? [{ id: `uni-nische-${id}`, name, place: 'University, corner pavilions', artist: '', year: '1884', about, photo: `uni-nische-${id}`, series: 'University pavilions', fixed: true, ...p[0], ...(p.length > 1 ? { also: p.slice(1) } : {}), build }] : [];
  }),
  ...([['links', 1], ['rechts', -1]] as Array<[string, Side]>).map(([n, sg]): Work => {
    // left ones have the window on the viewer's right
    const p = Z.filter((k) => k.endsWith(sg > 0 ? '-1' : '-2')).map(at).map((q) => ({ ...q, y: 18.48 }));
    return { id: `uni-bogen-${n}`, name: 'Woman on the arch', place: 'University, corner pavilions', artist: '', year: '1884', about: 'High relief beside the great window of a corner pavilion.', photo: `uni-bogen-${n}`, series: 'University pavilions', fixed: true, ...p[0], also: p.slice(1), build: (s) => leaning(s, sg) };
  }),
];
