import { add, lerp, type V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { cable, plate } from '../ornament.ts';
import { letter } from '../letters.ts';
import { onlyNear, bows, dotted } from './rest-lib.ts';
import { D2R, SIDES, TAU, coat, legOf, man, mass, sleeve, trousers, type V2 } from './park-lib.ts';

/** Memorial to the victims of the Gestapo: blocks of Mauthausen granite with the traces of the drill, a prisoner stepping out between them (Leopold Grausam the younger, 1985) */
const G = '#96938e', GD = '#6c6965', GL = '#aca9a3';
const hash = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
interface Rough { m?: string; /** drill grooves on front, back or sides: v upright, h lying; pitch */ front?: 'v' | 'h'; back?: 'v' | 'h'; side?: 'v' | 'h'; step?: number; seed?: number; skew?: number }
/** quarried block x0..x1, y0..y1, z0..z1 with a slightly uneven outline, half-round drill grooves on the named faces */
function quarry(s: Sculpt, [x0, x1, y0, y1, z0, z1]: number[], o: Rough = {}) {
  const S = o.seed ?? 1, j = (i: number) => (hash(i, S) - 0.5) * (o.skew ?? 0.05), m = o.m ?? G, st = o.step ?? 0.075;
  // outline in plan, more points so that the edges run broken
  const n = 5, plan = (k: number): V2[] => { const P: V2[] = []; for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]] as V2[][]) for (let i = 0; i < n; i++) { const t = i / n; P.push([a[0] + (b[0] - a[0]) * t + j(P.length + k * 50) * 0.7, a[1] + (b[1] - a[1]) * t + j(P.length + k * 50 + 25) * 0.7]); } return P; };
  const p0 = plan(0), p1 = plan(1), pm = p0.map((a, i): V2 => [(a[0] + p1[i][0]) / 2, (a[1] + p1[i][1]) / 2]);
  const inset = (P: V2[], d: number): V2[] => P.map(([x, z]) => [x + Math.sign((x0 + x1) / 2 - x) * d, z + Math.sign((z0 + z1) / 2 - z) * d]);
  s.frustum(inset(p0, 0.025), p0, y0, y0 + 0.03, m); s.frustum(p0, pm, y0 + 0.03, (y0 + y1) / 2, m); s.frustum(pm, p1, (y0 + y1) / 2, y1 - 0.03, m); s.frustum(p1, inset(p1, 0.03), y1 - 0.03, y1, m);
  const face = (kind: 'v' | 'h' | undefined, w0: number, w1: number, P: (u: number, v: number, d: number) => V3, k: number) => {
    if (!kind) return; const [a0, a1, b0, b1] = kind === 'v' ? [w0, w1, y0, y1] : [y0, y1, w0, w1], c = Math.floor((a1 - a0) / st);
    onlyNear(s, () => { for (let i = 0; i < c; i++) { const a = a0 + st * (i + 0.5) + (hash(i, k + S) - 0.5) * st * 0.3, l0 = b0 + 0.03 + hash(i, k + S + 3) * 0.05, l1 = b1 - 0.03 - hash(i, k + S + 7) * 0.05 * (i % 4 === 0 ? 4 : 1); const line = [0, 0.33, 0.66, 1].map((t): V3 => { const b = l0 + (l1 - l0) * t, dd = 0.004 + 0.006 * hash(i * 3 + t * 9, k + S); return kind === 'v' ? P(a, b, dd) : P(b, a, dd); }); cable(s, line, st * 0.36, { m, n: 6, front: null, ao: 0.8 }); } });
  };
  face(o.front, x0 + 0.03, x1 - 0.03, (u, v, d) => [u, v, z1 + d], 1); face(o.back, x0 + 0.03, x1 - 0.03, (u, v, d) => [u, v, z0 - d], 2);
  face(o.side, z0 + 0.03, z1 - 0.03, (u, v, d) => [x1 + d, v, u], 3); face(o.side, z0 + 0.03, z1 - 0.03, (u, v, d) => [x0 - d, v, u], 4);
}
function stones(s: Sculpt) {
  quarry(s, [-1.42, -0.55, 0, 0.48, -0.4, 0.3], { front: 'v', side: 'v', seed: 2, m: GD }); quarry(s, [-0.86, 0.58, 0, 0.27, -0.4, 0.36], { front: 'v', seed: 3 }); quarry(s, [0.6, 1.55, 0, 0.61, -0.4, 0.34], { front: 'v', side: 'v', seed: 4, step: 0.12 });
  // one long stone below at the back, a smooth one on it, the ends of both split along the drill holes
  quarry(s, [-1.42, 1.56, 0, 0.56, -1.05, -0.38], { back: 'v', side: 'v', seed: 12, m: GD, step: 0.09 }); quarry(s, [-0.38, 1.5, 0.6, 1.42, -1.03, -0.42], { side: 'h', seed: 5, step: 0.09 }); quarry(s, [-0.42, 0.5, 1.42, 1.85, -0.96, -0.42], { side: 'h', back: 'h', m: GL, seed: 15, step: 0.11 });
  s.block([0.1, 1.95, -0.6], [1.0, 0.56, 0.3], GD);
  quarry(s, [0.7, 1.52, 0.61, 1.4, -0.4, 0.28], { front: 'h', side: 'h', seed: 6, step: 0.085, m: GL }); quarry(s, [0.52, 1.7, 1.41, 2.3, -1.0, 0.42], { front: 'v', back: 'h', side: 'v', seed: 7, step: 0.13, m: GL });
  quarry(s, [-1.38, -0.06, 1.84, 2.22, -1.0, 0.3], { seed: 8, m: GD, skew: 0.07 }); quarry(s, [-1.66, 1.24, 2.24, 2.86, -0.95, 0.52], { seed: 9, skew: 0.07, m: '#807d78' });
  // stumps of the drill holes along the upper edge of the lintel
  onlyNear(s, () => { for (let i = 0; i < 24; i++) for (const e of SIDES) { const x = -1.56 + i * 0.118, z = e > 0 ? 0.515 : -0.945; cable(s, [[x, 2.85, z - e * 0.012], [x, 2.85 - 0.05 - 0.05 * hash(i, 5 + e), z]], 0.014, { m: '#5d5a56', n: 5, front: null }); } });
  // tablet with the text, its lower edge rounded off
  const t: V2[] = [[-1.65, 0.62], [-1.62, 0.52], [-1.5, 0.485], [-0.55, 0.48], [-0.38, 0.53], [-0.28, 0.66], [-0.255, 0.8], [-0.26, 1.82], [-0.3, 1.86], [-1.2, 1.87], [-1.62, 1.86], [-1.65, 1.8]];
  plate(s, t, -0.98, 0.5, { m: G, front: null, far: true });
  const rows: [string, number, boolean?][] = [['HIER STAND DAS HAUS', 1], ['DER GESTAPO', 0.6, true], ['ES WAR FÜR DIE BEKENNER', 1], ['ÖSTERREICHS DIE HÖLLE', 1], ['ES WAR FÜR VIELE VON IHNEN', 1], ['DER VORHOF DES TODES', 1], ['ES IST IN TRÜMMER GESUNKEN', 1], ['WIE DAS TAUSENDJÄHRIGE', 1], ['REICH ÖSTERREICH ABER', 1], ['IST WIEDERAUFERSTANDEN', 1], ['UND MIT IHM UNSERE TOTEN', 1], ['DIE UNSTERBLICHEN OPFER', 1]];
  rows.forEach(([w, f, right], i) => dotted(s, w, [right ? -0.955 + 0.62 * (1 - f) : -0.955, 1.7 - i * 0.0925, 0.501], i === 8 || i === 9 ? 0.074 : 0.064, 1.22 * f, '#2b2a28', { face: 'humanist', depth: 0.012 }));
  letter(s, 'NIEMALS VERGESSEN', [-0.2, 2.57, 0.5], 0.13, 1.92, '#4a4038', { face: 'humanist', depth: 0.045 });
  plate(s, [[-1.5, 2.64], [-1.34, 2.64], [-1.42, 2.5]], 0.48, 0.555, { m: '#c8352b', front: null, far: true });
  plate(s, Array.from({ length: 12 }, (_, i): V2 => { const a = (i / 12) * TAU, r = i % 2 ? 0.058 : 0.1; return [0.95 + Math.sin(a) * r, 2.575 + Math.cos(a) * r]; }), 0.48, 0.555, { m: '#d9a92e', front: null, far: true });
  onlyNear(s, () => { for (let i = 0; i < 10; i++) cable(s, [[-1.655, 0.62 + 0.0 * i, 0.36 - i * 0.135], [-1.655, 1.82 - 0.1 * hash(i, 9), 0.36 - i * 0.135]], 0.03, { m: GL, n: 6, front: null }); });
  // two low stones with a hollow cut out of the shoulder, left and right of the way up
  for (const e of SIDES) { const p: V2[] = [[-0.16, 0], [-0.16, 0.45], [-0.1, 0.78], [0.02, 0.8], [0.07, 0.7]]; for (let i = 0; i <= 8; i++) { const a = (100 + i * 20) * D2R; p.push([0.16 + Math.cos(a) * 0.15, 0.55 + Math.sin(a) * 0.15]); } p.push([0.16, 0.4], [0.16, 0]); s.at({ pos: [e * 3.1, 0, 0.8], ry: e < 0 ? 0 : 180 }, () => plate(s, p, -0.13, 0.13, { m: GL, front: null, far: true })); }
}
function prisoner(s: Sculpt) {
  s.at({ pos: [0.13, 0.26, 0.02] }, () => man(s, 1.02, {
    muscle: 0, hair: 'none', age: 0.62, girth: 0.88, headScale: 1.06, pelvis: [0, 0.95, 0.0], lean: -1, twist: -2,
    head: { yaw: -3, pitch: 1 }, traits: { nose: 1.05, hollow: 0.75, jaw: 1.05, brow: 1.15, frown: 0.45, lips: 0.85, smile: -0.35 },
    footL: [0.27, 0.07, 0.12], footR: [-0.25, 0.07, 0.02], kneeL: [0.35, 0, 1], kneeR: [-0.25, 0, 1], toes: 20,
    handL: [0.37, 1.03, 0.24], elbowL: [1, 0.1, -0.35], fistL: true, handR: [-0.36, 0.87, 0.12], elbowR: [-1, 0.1, -0.35], palmR: { palm: [0.75, 0, -0.6], dir: [0.1, -0.95, 0.3], curl: 0.35, spread: 0.3 },
  }, (c) => {
    const { T } = c; trousers(c, { r: 0.077, end: 0.05, amp: 0.02, hem: 0.066 }); const J = c.j;
    // thin cloth clinging to the legs, dragged into slanting folds
    { for (const e of SIDES) { const [K, F] = legOf(J, e), P = T(e * 0.088, -0.03, 0), on = (t: number, x: number): V3 => { const a = t < 1 ? lerp(P, K, t) : lerp(K, F, t - 1); return add(a, [x, 0, 0.13]); }; bows(s, [[on(0.25, e * 0.05), on(0.45, 0), on(0.62, -e * 0.05)], [on(0.45, e * 0.05), on(0.7, 0.01), on(0.95, -e * 0.045)], [on(0.8, -e * 0.05), on(0.93, 0), on(1.02, e * 0.05)], [on(1.0, -e * 0.05), on(1.18, 0), on(1.4, e * 0.04)], [on(1.3, -e * 0.045), on(1.5, 0), on(1.68, e * 0.045)], [on(1.62, -e * 0.045), on(1.74, 0), on(1.8, e * 0.045)], [on(1.75, -e * 0.045), on(1.83, 0), on(1.87, e * 0.04)]], 0.012, 0.035); } }
    // open neck: the chest shows between the edges of the jacket
    c.p(() => { for (const e of SIDES) s.tube([T(e * 0.02, 0.5, 0.09), T(e * 0.07, 0.505, 0.075), T(e * 0.11, 0.49, 0.04)], [0.006, 0.011, 0.008], { k: 0.014 }); for (let i = 0; i < 4; i++) for (const e of SIDES) s.tube([T(e * 0.02, 0.42 - i * 0.035, 0.118), T(e * 0.06, 0.43 - i * 0.035, 0.112)], [0.004, 0.007], { k: 0.012 }); });
    for (const e of SIDES) sleeve(c, e, 0.062, { amp: 0.02, folds: 7, end: 1.78 });
    coat(c, { w: 0.178, waist: 0.158, front: [24, 13, 4, 14], hem: 0.83, flare: 0.19, thick: 0.016, folds: 8, amp: 0.022, seed: 6 });
    bows(s, [[T(0.16, 0.42, 0.2), T(0.12, 0.28, 0.25), T(0.05, 0.12, 0.25)], [T(-0.16, 0.42, 0.2), T(-0.12, 0.26, 0.25), T(-0.05, 0.1, 0.25)], [T(0.17, 0.3, 0.18), T(0.13, 0.14, 0.24), T(0.07, -0.02, 0.25)], [T(-0.17, 0.3, 0.18), T(-0.13, 0.12, 0.24), T(-0.07, -0.04, 0.25)], [T(0.1, 0.47, 0.2), T(0.085, 0.36, 0.25), T(0.05, 0.24, 0.25)], [T(-0.1, 0.47, 0.2), T(-0.085, 0.36, 0.25), T(-0.05, 0.24, 0.25)], [T(0.16, 0.06, 0.2), T(0.12, -0.03, 0.24), T(0.1, -0.12, 0.25)], [T(-0.16, 0.04, 0.2), T(-0.12, -0.05, 0.24), T(-0.09, -0.13, 0.25)]], 0.012, 0.035);
    c.f(() => mass(c, { brow: 0.66, temple: 0.72, thick: () => 0.007, strands: 18, fine: 0.0014, locks: 6, deep: 0.003, sweep: 0.4, nape: -0.9, burns: -0.3 }));
  }));
}
function memorial(s: Sculpt) { s.nearTris = 60000; s.farTris = 2600; stones(s); s.tone = '#4a4b46'; prisoner(s); }
export default works({
  id: 'gestapo-denkmal', name: 'Memorial to the Victims of the Gestapo', place: 'Morzinplatz', artist: 'Leopold Grausam', year: '1985',
  about: 'The Hotel Metropole, headquarters of the Gestapo in Vienna, stood here until 1945. The granite comes from the quarry of the Mauthausen concentration camp.',
  x: 341.5, z: -767.3, facing: 16, photo: 'gestapo', clear: 3, build: memorial,
});
