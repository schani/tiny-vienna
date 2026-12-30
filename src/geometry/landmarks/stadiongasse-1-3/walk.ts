import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { archivolt, joints } from '../arkaden/kit';
import { balcony, shield } from '../arkaden/house';
import { crossArch, groin, lantern, paving, soffit, type Paint, type Pier } from '../arkaden/passage';
import { bevel, blocks, stamp } from '../palais-ephrussi/kit';
import { BACK, CUT, INNER, IRON, LOW, OAK, RISE, ROUGH, SPRING, TRIM } from './paint';

/**
 * The covered walk along the Reichsratsstraße: piers of rough blocks, white groin vaults with ochre bands, and at the back in turn
 * wide doors under balconies with three arched windows, and portals under a gable. After "Reichsratsstraße 07" on Wikimedia Commons.
 */
const PAINT: Paint = { field: '#dedbd2', edge: '#c39a58', line: '#9a5f38', rib: '#d9d5ca', arch: '#d8d4c8', panel: '#8a5d34', motif: '#c9a455', plain: true };
const GILT = 'metal#b8924a';

/** radial blocks round an arch; `far(a)` how far out the stone at the angle a reaches */
export function fan(p: Part, m: Mat, x: number, y: number, r: number, far: (a: number, i: number) => number, n: number, d: number): void {
  for (let i = 0; i < n; i++) {
    const [a, b] = [((i + 0.02) * Math.PI) / n, ((i + 0.98) * Math.PI) / n];
    const at = (t: number, k: number): Pt2 => [x + Math.cos(t) * k, y + Math.sin(t) * k];
    bevel(p, m, [at(a, r + 0.02), at(a, far(a, i)), at(b, far(b, i)), at(b, r + 0.02)], 0, d, 0.03);
  }
}

/** pier of the survey with a smooth foot and head and rough courses on all sides that the street sees */
export function pier(p: Part, q: Pier): void {
  const ring: Pt2[] = q.poly.map(([x, d]) => [x, -d]);
  if (ring.reduce((a, c, i) => { const n = ring[(i + 1) % ring.length]; return a + c[0] * n[1] - n[0] * c[1]; }, 0) > 0) ring.reverse();
  p.volume(ring, 0.1, SPRING, TRIM, LOW);
  p.run(ring, [[0.1, 0.1], [0.1, 0.84], [0.07, 0.92], [0.03, 0.98], [0, 1.0]], TRIM, true);
  p.run(ring, [[0, SPRING - 0.44], [0.04, SPRING - 0.42], [0.04, SPRING - 0.34], [0.02, SPRING - 0.32], [0.02, SPRING - 0.16], [0.09, SPRING - 0.1], [0.12, SPRING - 0.04], [0.12, SPRING], [0, SPRING + 0.004]], TRIM, true);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // towards the court side only smooth stone
    if (l < 0.3 || Math.min(a[1], b[1]) < -1.85 || (b[0] < a[0] - 0.2)) return;
    p.on(a, b, (w, k) => blocks(w, ROUGH, 0.01, k - 0.01, 1.02, SPRING - 0.46, 0.465, 0, 0.06, { len: 0.95 }));
  });
}

/** arched relief in a small gabled frame on the pilasters of the back wall */
const tablet = (p: Part, x: number, gilt: boolean): void => stamp(p, `tablet13${gilt}`, x, 0, 0.2, (q) => {
  const m = gilt ? GILT : TRIM;
  q.box(TRIM, -0.5, 0.5, 2.28, 2.42, 0, 0.12); q.box(TRIM, -0.42, 0.42, 2.1, 2.28, 0, 0.07);
  for (const s of [-1, 1]) q.box(TRIM, s * 0.4 - 0.07, s * 0.4 + 0.07, 2.42, 4.0, 0, 0.09);
  q.box(TRIM, -0.5, 0.5, 4.0, 4.1, 0, 0.13);
  q.prism(TRIM, [[-0.54, 4.1], [0.54, 4.1], [0, 4.46]], 0, 0.12);
  q.box(m, -0.32, 0.32, 2.42, 3.65, 0, 0.03); q.arc(m, 0, 3.65, 0.001, 0.32, 0, 0.03, 0, Math.PI, 12);
  // a standing woman in long folds
  q.detail(0.06, () => {
    q.curve(() => { for (const [a, b, r0, r1] of [[[-0.02, 2.5], [0.03, 3.05], 0.15, 0.12], [[0.03, 3.05], [0, 3.42], 0.11, 0.1]] as Array<[Pt2, Pt2, number, number]>) q.limb(m, [a[0], a[1], 0.05], [b[0], b[1], 0.06], r0, r1, 8); });
    q.ball(m, [0.01, 3.56, 0.08], [0.07, 0.09, 0.07], 7);
    q.limb(m, [0.08, 3.38, 0.08], [0.21, 3.2, 0.12], 0.04, 0.03, 5); q.limb(m, [0.21, 3.2, 0.12], [0.1, 3.05, 0.15], 0.03, 0.025, 5);
    q.limb(m, [-0.08, 3.38, 0.08], [-0.22, 3.5, 0.1], 0.04, 0.03, 5); q.ball(m, [-0.22, 3.56, 0.1], 0.06, 6);
    for (const s of [-0.09, 0, 0.09]) q.limb(m, [s, 2.48, 0.17], [s * 0.7 + 0.02, 3.0, 0.15], 0.022, 0.015, 4);
  });
  if (gilt) for (const [a, b, c, d, g] of [[-0.46, -0.02, 1.36, 1.7, '#2f2b26'], [0.02, 0.46, 1.36, 1.7, GILT], [-0.46, -0.02, 1.72, 2.02, GILT], [0.02, 0.46, 1.72, 2.02, GILT]] as Array<[number, number, number, number, Mat]>) q.box(g, a, b, c, d, 0, 0.035);
});

/** wide door under a flat arch */
function wide(p: Part, x: number): void {
  const [h, y0, up] = [1.62, 2.86, 1.05];
  const at = (t: number, k = 0): Pt2 => [x + Math.cos(t) * (h + k), y0 + Math.sin(t) * (up + k)];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * Math.PI) / n, ((i + 1) * Math.PI) / n];
    const [u, v] = [at(a), at(b)];
    p.prism(BACK, [[v[0], v[1]], [u[0], u[1]], [u[0], y0 + up + 0.01], [v[0], y0 + up + 0.01]], -0.3, 0);
    p.prism(TRIM, [at(a), at(a, 0.17), at(b, 0.17), at(b)], 0, 0.07);
  }
  for (const s of [-1, 1]) {
    const [a, b] = [x + s * h, x + s * (h + 0.3)].sort((c, d) => c - d);
    p.box(TRIM, a, b, 0.29, y0, 0, 0.09); blocks(p, TRIM, a, b, 0.95, y0 - 0.05, 0.3, 0.09, 0.03, { len: 1 });
    p.box(TRIM, a - 0.04, b + 0.04, y0 - 0.02, y0 + 0.12, 0, 0.15);
    shield(p, TRIM, x + s * 1.35, 4.12, 0.02, 0.62, 0.42);
  }
  p.pane({ x, w: 2 * h, lo: 0.95, hi: y0 + up }, -0.27, OAK, 4, 0, 0.1, '#262c2f');
  p.box(OAK, x - h, x + h, 0.29, 0.98, -0.3, -0.2); p.box(OAK, x - h, x + h, 2.66, 2.84, -0.28, -0.12);
  p.detail(0.06, () => { for (let i = 0; i < 4; i++) { const c = x - h + ((i + 0.5) * h) / 2; p.box('#3a3733', c - 0.28, c + 0.28, 0.42, 0.86, -0.2, -0.17); } p.box('metal#c2a35e', x + 0.06, x + 0.085, 1.1, 1.3, -0.2, -0.14, true); });
}

/** three arched windows over the balcony */
const three = (x: number): Win[] => [{ x: x - 1.27, w: 0.66, lo: 4.86, hi: 7.0, arch: true }, { x, w: 1.16, lo: 4.86, hi: 7.42, arch: true }, { x: x + 1.27, w: 0.66, lo: 4.86, hi: 7.0, arch: true }];
function windows(p: Part, x: number): void {
  for (const o of three(x)) {
    p.pane(o, -0.24, OAK, o.w > 1 ? 2 : 1, 0, 0.06, '#2c353a');
    const r = o.w / 2;
    archivolt(p, TRIM, o.x, o.hi - r, [[r, r + 0.08, 0.04], [r + 0.08, r + 0.15, 0.09]], 0, 0, Math.PI, 12);
    shield(p, TRIM, o.x, o.hi + 0.17, 0.02, 0.3, 0.24);
  }
  for (const s of [-1.75, -0.76, 0.76, 1.75]) stamp(p, 'mid post13', x + s, 4.8, 0, (q) => { q.box(TRIM, -0.14, 0.14, 0, 0.3, 0, 0.18); q.column(TRIM, 0, 0.07, 0.3, 2.02, 0.09, 8, 0.2); q.box(TRIM, -0.17, 0.17, 2.0, 2.1, 0, 0.2); });
  balcony(p, { x0: x - 2.28, x1: x + 2.28, y: 4.76, d: 0.95, m: TRIM, iron: IRON, h: 1.0, at: [x - 1.95, x, x + 1.95], drop: 0.62 });
}

/** portal: arch between columns under a gable, an iron gate in it */
function portal(p: Part, x: number): Win {
  const r = 1.06;
  const o: Win = { x, w: r * 2, lo: 0.29, hi: 4.16, arch: true };
  archivolt(p, TRIM, x, o.hi - r, [[r, r + 0.12, 0.06], [r + 0.12, r + 0.3, 0.12]], 0, 0, Math.PI, 18);
  for (const s of [-1, 1]) {
    p.box(TRIM, x + s * (r + 0.15) - 0.15, x + s * (r + 0.15) + 0.15, 0.29, o.hi - r, 0, 0.1); p.box(TRIM, x + s * (r + 0.15) - 0.19, x + s * (r + 0.15) + 0.19, o.hi - r - 0.14, o.hi - r, 0, 0.16);
    stamp(p, 'portal column13', x + s * 1.66, 0, 0.3, (q) => { q.box(TRIM, -0.3, 0.3, 0.29, 1.3, -0.3, 0.27); q.run([[-0.3, 0.27], [0.3, 0.27]], [[0.05, 0.29], [0.05, 0.44], [0, 0.5], [0, 1.18], [0.05, 1.24], [0.05, 1.3], [-0.5, 1.31]], TRIM); q.column(TRIM, 0, 0, 1.3, 4.55, 0.2, 14, 0.42); q.box(TRIM, -0.29, 0.29, 4.5, 4.62, -0.3, 0.28); });
  }
  p.box(TRIM, x - 1.95, x + 1.95, 4.6, 4.98, 0, 0.56);
  p.run([[x - 1.97, 0], [x - 1.97, 0.56], [x + 1.97, 0.56], [x + 1.97, 0]], [[0, 4.92], [0.04, 4.96], [0.16, 5.08], [0.16, 5.16], [-0.56, 5.18]], TRIM);
  p.prism(TRIM, [[x - 1.9, 5.16], [x + 1.9, 5.16], [x, 6.0]], 0, 0.42);
  for (const s of [-1, 1]) { const g: Pt2[] = [[x + s * 2.13, 5.14], [x + s * 2.13, 5.28], [x, 6.24], [x, 6.05]]; p.prism(TRIM, s > 0 ? g : g.reverse(), 0, 0.7); }
  shield(p, TRIM, x, 5.5, 0.42, 1.1, 0.5);
  // gate of iron bars before dark glass
  p.pane(o, -0.27, OAK, 2, 2, 0.08, '#23292c');
  p.detail(0.05, () => { for (let i = -6; i <= 6; i++) p.limb(IRON, [x + i * 0.155, 0.35, -0.16], [x + i * 0.155, o.hi - r + Math.sqrt(Math.max(0, (r - 0.08) ** 2 - (i * 0.155) ** 2)), -0.16], 0.014, 0.014, 4); for (const y of [0.9, 2.0, 3.1]) p.box(IRON, x - r, x + r, y - 0.03, y + 0.03, -0.19, -0.13); for (const s of [-0.5, 0.5]) for (const y of [1.45, 2.55]) p.arc(IRON, x + s * r, y, 0.24, 0.28, -0.17, -0.14, 0, Math.PI * 2, 12); });
  return o;
}

/** boss of eight stone leaves where the groins meet, seen from below */
const boss = (p: Part, x: number, y: number, z: number): void => stamp(p, 'boss13', x, y, z, (q) => {
  const down = (m: Mat, a: V3, b: V3, c: V3): void => { const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (n < 0) q.tri(m, a, b, c); else q.tri(m, a, c, b); };
  for (let k = 0; k < 8; k++) {
    const g = (k * Math.PI) / 4, long = k % 2 ? 0.4 : 0.54, drop = k % 2 ? 0.1 : 0.14, at = (r: number, w: number, d: number): V3 => [Math.cos(g) * r - Math.sin(g) * w, -d, Math.sin(g) * r + Math.cos(g) * w];
    const L = [[0.08, 0.05, 0.02], [0.3, 0.13, 0], [0.55, 0.1, 0.02], [0.72, 0.17, -0.01], [0.9, 0.08, 0.01], [1, 0, -0.03]];
    for (let i = 0; i + 1 < L.length; i++) for (const s of [-1, 1]) { const [u, v] = [L[i], L[i + 1]], ridge = (t: number[]): V3 => at(t[0] * long, 0, drop + 0.05 + t[2]), rim = (t: number[]): V3 => at(t[0] * long, s * t[1], drop + t[2] - 0.02); down(TRIM, ridge(u), rim(u), rim(v)); down(TRIM, ridge(u), rim(v), ridge(v)); down(CUT, rim(u), at(u[0] * long, s * u[1] * 0.6, 0), rim(v)); }
  }
  q.lathe(TRIM, [[0, -0.26], [0.07, -0.25], [0.1, -0.2], [0.13, -0.12]], 0, 0, 10);
});

export type Kind = 'balcony' | 'portal';
/** the whole walk in the frame of the street front; `at` the bays: middle, radius, kind, ends of the bay from pier to pier (their middles) */
export function passage(p: Part, piers: Pier[], at: Array<{ c: number; r: number; kind: Kind }>, length: number): void {
  const mids = piers.map((q) => (q.x0 + q.x1) / 2);
  const nib = piers.map((q): Pt2 => { const xs = q.poly.filter(([, d]) => d > q.d1 - 0.16).map(([x]) => x); return [Math.min(...xs), Math.max(...xs)]; });
  const inner = -1.3;
  const n = at.length;
  at.forEach(({ c, r, kind }, i) => {
    const [a, b] = [i ? mids[i] : 1.1, i < n - 1 ? mids[i + 1] : length - 1.1];
    // the vault runs a little into the arches across, so that nothing shows between the two
    const [v0, v1] = [i ? Math.min(nib[i][1], mids[i] + 0.68) : 1.1, i < n - 1 ? Math.max(nib[i + 1][0], mids[i + 1] - 0.68) : length - 1.1];
    p.on([b, inner], [a, inner], (q, l) => {
      const o: Win = { x: b - c, w: r * 2, lo: SPRING, hi: SPRING + r, arch: true };
      q.wall(BACK, 0, l, SPRING, INNER + RISE + 0.1, [o], 0, 0);
      archivolt(q, TRIM, o.x, SPRING, [[r, r + 0.1, 0.05], [r + 0.1, r + 0.2, 0.08]], 0);
    });
    soffit(p, { rough: ROUGH, smooth: LOW, trim: TRIM, wood: OAK }, c, SPRING, r, i === 0 || i === n - 1 ? 0.2 : -0.17, inner);
    groin(p, PAINT, v0, v1, -5.5, inner, INNER, RISE);
    boss(p, (v0 + v1) / 2, INNER + RISE - 0.05, (inner - 5.5) / 2);
    if (i % 3 === 0) lantern(p, (v0 + v1) / 2, INNER + RISE - 0.08, (inner - 5.5) / 2);
    const [e, f] = [i ? a : 0, i < n - 1 ? b : length];
    const m = i === 0 || i === n - 1 ? (v0 + v1) / 2 : c;
    p.on([e, -5.5], [f, -5.5], (q, l) => {
      const x = m - e;
      const holes: Win[] = kind === 'balcony' ? [{ x, w: 3.24, lo: 0.29, hi: 3.91 }, ...three(x)] : [portal(q, x)];
      q.wall(BACK, 0, l, 0.1, INNER + RISE + 0.1, holes, 0, 0.3);
      if (kind === 'balcony') { wide(q, x); windows(q, x); }
      joints(q, '#a9a69d', 0, l, 0.3, 1.3, 0.5, holes.filter((h) => h.lo < 1), 1.6);
    });
  });
  // arches across, on pilasters that carry the reliefs
  mids.forEach((x, i) => {
    if (i === 0 || i === piers.length - 1) return;
    const hw = 0.72;
    p.on([x - hw - 0.06, -5.5], [x + hw + 0.06, -5.5], (q, l) => {
      q.box(BACK, 0, l, 0.1, INNER, 0, 0.2);
      q.run([[0, 0], [0, 0.2], [l, 0.2], [l, 0]], [[0.08, 0.1], [0.08, 0.52], [0.05, 0.6], [0.05, 1.2], [0, 1.28]], TRIM);
      q.run([[0, 0], [0, 0.2], [l, 0.2], [l, 0]], [[0, INNER - 0.46], [0.03, INNER - 0.44], [0.03, INNER - 0.18], [0.1, INNER - 0.1], [0.12, INNER - 0.03], [0.12, INNER], [-0.2, INNER + 0.004]], TRIM);
      q.detail(0.07, () => { for (const k of [0.2, 0.4, 0.6, 0.8]) q.box(i < 5 ? '#c3a05e' : TRIM, l * k - 0.07, l * k + 0.07, INNER - 0.4, INNER - 0.22, 0.2, 0.24); });
      tablet(q, l / 2, i === 2 || i === 3);
    });
    p.on([x, inner + 0.02], [x, -5.3], (q, len) => {
      const m = new Part();
      crossArch(m, PAINT.arch, len / 2, INNER, RISE - 0.42, 0.62, -hw, hw, i < 5 ? PAINT.panel : BACK, i < 5 ? PAINT.motif : TRIM, 28);
      q.add(m, len / 2, 0, 0);
    });
    // the piers go on up to the inner arches
    p.box(LOW, x - hw - 0.05, x + hw + 0.05, SPRING, INNER, inner + 0.01, -0.9);
    p.box(TRIM, x - hw - 0.1, x + hw + 0.1, INNER - 0.14, INNER, inner - 0.05, -0.9);
  });
  // arches into the side streets, seen from inside
  for (const s of [0, 1]) {
    const x = s ? length - 1.1 : 1.1;
    const run: [Pt2, Pt2] = s ? [[x, -5.5], [x, inner + 0.3]] : [[x, inner + 0.3], [x, -5.5]];
    p.on(...run, (q, l) => {
      const o: Win = { x: s ? 5.5 - 3.4 : 3.4 + inner + 0.3, w: 3.42, lo: SPRING, hi: SPRING + 1.71, arch: true };
      q.wall(BACK, 0, l, SPRING, INNER + RISE + 0.1, [o], 0, 0);
      archivolt(q, TRIM, o.x, SPRING, [[1.71, 1.81, 0.05], [1.81, 1.92, 0.08]], 0);
    });
    const [a, b] = s ? [length - 1.12, length] : [0, 1.12];
    p.box(LOW, a, b, 0.1, SPRING, -5.52, -5.1, true); p.run(s ? [[a, -5.5], [a, -5.1], [b, -5.1], [b, -5.5]] : [[a, -5.5], [a, -5.1], [b, -5.1], [b, -5.5]], [[0, SPRING - 0.2], [0.08, SPRING - 0.1], [0.1, SPRING], [-0.3, SPRING + 0.004]], TRIM);
  }
  paving(p, 0, length, -0.15, 5.5, mids.slice(1, -1), '#c6c5c0', '#96989a');
}
