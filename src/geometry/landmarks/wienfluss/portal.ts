import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { creeper, leaves } from '../water/green';
import { flat2, noise, within, type Plan } from '../water/plan';

/**
 * Where the Wien leaves its vault: the curved head wall with its arch, the ring of stairs above it, two pavilions, pillars with balls.
 * Friedrich Ohmann and Josef Hackhofer, 1903-06. Plan from the survey, heights from the laser scan (pavilions 10.3 m, pillars 5.5 m
 * above the park), forms from the photographs in reference/landmarks/wienfluss.
 */
const GRANITE: Mat = '#bba995', PALE: Mat = '#d5cfc1', BRONZE: Mat = '#6f9c8b', ROUGH: Mat = '#a89782';
/** foot of the walls, below the bed */
const BED = -8.9;
/** inner edge of the stairs, from the right bank round the head to the left bank */
const HEAD: Pt2[] = [[663.2, 388.8], [661.6, 389.05], [659.9, 389.1], [658.1, 389], [655.7, 388.5], [653.6, 387.6], [651.4, 386.3], [648.9, 384.3], [647.6, 382.8], [646.6, 381.1], [645.2, 378.3], [644.7, 376.4]];

/** the stairs and landings at the point of the ring nearest to (x, z) */
function levels(plan: Plan) {
  const all = plan.steps.map((s) => {
    const o = flat2(s.slice(1));
    return [o.reduce((a, q) => a + q[0] / o.length, 0), o.reduce((a, q) => a + q[1] / o.length, 0), s[0] / 100] as V3;
  }).filter(([x, z, y]) => x < 676 && z > 361 && y > -3.5);
  return (x: number, z: number): number => {
    let [w, y] = [0, 0];
    for (const [u, v, h] of all) {
      const k = 1 / (0.3 + (u - x) ** 2 + (v - z) ** 2) ** 3;
      w += k;
      y += k * h;
    }
    return y / w;
  };
}

/** head wall with the arch, its ring of voussoirs, parapet and the vault behind */
function mouth(p: Part, level: (x: number, z: number) => number) {
  const pts: Pt2[] = [];
  for (let i = 0; i + 1 < HEAD.length; i++) for (let k = 0; k < 3; k++) pts.push([HEAD[i][0] + ((HEAD[i + 1][0] - HEAD[i][0]) * k) / 3, HEAD[i][1] + ((HEAD[i + 1][1] - HEAD[i][1]) * k) / 3]);
  pts.push(HEAD[HEAD.length - 1]);
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = s[s.length - 1];
  const [MID, HALF, CROWN, SPRING] = [L * 0.53, L * 0.47, -1.35, -6.7];
  /** lower edge of the wall */
  const arch = (t: number) => {
    const k = (t - MID) / HALF;
    return Math.abs(k) >= 1 ? BED : SPRING + (CROWN - SPRING) * Math.sqrt(1 - k * k) ** 1.25;
  };
  const top = (t: number, x: number, z: number) => Math.max(level(x, z) + 0.95, 1.35 - ((t - MID) / 5.2) ** 2 * 1.2);
  const at = (t: number): Pt2 => {
    const n = s.findIndex((v) => v >= t);
    const i = n < 0 ? s.length - 1 : Math.max(1, n);
    const k = (t - s[i - 1]) / (s[i] - s[i - 1]);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
  };
  /** out of the wall, over the river */
  const out = (t: number): Pt2 => {
    const [a, b] = [at(Math.max(0, t - 0.4)), at(Math.min(L, t + 0.4))];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const spot = (t: number, d: number, y: number): V3 => {
    const [q, o] = [at(t), out(t)];
    return [q[0] + o[0] * d, y, q[1] + o[1] * d];
  };
  const n = 60;
  const T = Array.from({ length: n + 1 }, (_, i) => (L * i) / n);
  const topAt = T.map((t) => top(t, ...at(t)));
  for (let i = 0; i < n; i++) {
    const [a, b] = [T[i], T[i + 1]];
    p.quad('ashlar#b5a48f', spot(a, 0, arch(a)), spot(b, 0, arch(b)), spot(b, 0, topAt[i + 1] - 0.2), spot(a, 0, topAt[i] - 0.2));
    p.quad('ashlar#b5a48f', spot(b, -0.6, topAt[i + 1] - 2.4), spot(a, -0.6, topAt[i] - 2.4), spot(a, -0.6, topAt[i] - 0.2), spot(b, -0.6, topAt[i + 1] - 0.2));
    // coping
    p.quad(GRANITE, spot(a, 0.1, topAt[i] - 0.2), spot(b, 0.1, topAt[i + 1] - 0.2), spot(b, 0.1, topAt[i + 1]), spot(a, 0.1, topAt[i]));
    p.quad(GRANITE, spot(b, -0.7, topAt[i + 1] - 0.2), spot(a, -0.7, topAt[i] - 0.2), spot(a, -0.7, topAt[i]), spot(b, -0.7, topAt[i + 1]));
    p.up(GRANITE, spot(a, 0.1, topAt[i]), spot(b, 0.1, topAt[i + 1]), spot(b, -0.7, topAt[i + 1]));
    p.up(GRANITE, spot(a, 0.1, topAt[i]), spot(b, -0.7, topAt[i + 1]), spot(a, -0.7, topAt[i]));
  }
  // voussoirs, every other one longer
  const m = 34;
  for (let i = 0; i < m; i++) {
    const ends = [i, i + 1].map((k) => MID - HALF * 0.995 * Math.cos((Math.PI * k) / m));
    const long = i % 2 ? 0.95 : 1.2;
    const q = ends.map((t) => {
      const [y0, y1] = [arch(t - 0.05), arch(t + 0.05)];
      const l = Math.hypot(0.1, y1 - y0);
      return { t, y: arch(t), u: -(y1 - y0) / l, v: 0.1 / l };
    });
    const [a, b] = q;
    const gap = 0.03;
    const mix = (k: number) => ({ t: a.t + (b.t - a.t) * k, y: a.y + (b.y - a.y) * k, u: a.u + (b.u - a.u) * k, v: a.v + (b.v - a.v) * k });
    const [c, d] = [mix(gap), mix(1 - gap)];
    const f = (o: typeof a, r: number, z: number) => spot(o.t + o.u * r, z, o.y + o.v * r);
    const light = 0.9 + 0.16 * noise(i, 4);
    p.quad(GRANITE, f(c, 0, 0.18), f(d, 0, 0.18), f(d, long, 0.18), f(c, long, 0.18), light);
    p.quad(GRANITE, f(c, 0, 0), f(c, 0, 0.18), f(c, long, 0.18), f(c, long, 0), light);
    p.quad(GRANITE, f(d, 0, 0.18), f(d, 0, 0), f(d, long, 0), f(d, long, 0.18), light);
    p.quad(GRANITE, f(c, long, 0.18), f(d, long, 0.18), f(d, long, 0), f(c, long, 0), light);
  }
  // the vault runs back under the town square to the chord, and ends in the dark
  const [A, B] = [at(MID - HALF), at(MID + HALF)];
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const back: Pt2 = [(B[1] - A[1]) / l, -(B[0] - A[0]) / l];
  const [DEEP, LOW] = [16, -3.2];
  p.curve(() => {
    for (let i = 0; i < 36; i++) {
      const [a, b] = [i, i + 1].map((k) => MID - HALF * Math.cos((Math.PI * k) / 36));
      const [u, v] = [spot(a, 0.1, arch(a)), spot(b, 0.1, arch(b))];
      const flat = (k: number): Pt2 => { const t = (k - (MID - HALF)) / (2 * HALF); return [A[0] + (B[0] - A[0]) * t + back[0] * DEEP, A[1] + (B[1] - A[1]) * t + back[1] * DEEP]; };
      const [e, f] = [flat(a), flat(b)];
      // it dips behind the ring, below the landings
      const mid = (q: V3, r: Pt2, k: number): V3 => [q[0] + (r[0] - q[0]) * k, q[1] + (Math.min(q[1], LOW) - q[1]) * Math.min(1, k / 0.3), q[2] + (r[1] - q[2]) * k];
      for (const [k0, k1, light] of [[0, 0.3, 1], [0.3, 0.65, 0.55], [0.65, 1, 0.25]]) p.quad('#544d44', mid(v, f, k0), mid(u, e, k0), mid(u, e, k1), mid(v, f, k1), light);
      for (const [g, h, c, d] of [[e, f, a, b], [f, e, b, a]] as const) p.quad('#0d0c0a', [g[0], BED, g[1]], [h[0], BED, h[1]], [h[0], Math.min(LOW, arch(d)), h[1]], [g[0], Math.min(LOW, arch(c)), g[1]]);
    }
  });
  // jambs: no light between the wall and the vault
  for (const [t, s] of [[MID - HALF, -1], [MID + HALF, 1]]) {
    const o = [spot(t - s * 0.03, -0.12, BED), spot(t + s * 0.7, -0.12, BED), spot(t + s * 0.7, -0.12, -5), spot(t - s * 0.03, -0.12, -5)];
    if (s < 0) o.reverse();
    p.quad('#544d44', o[0], o[1], o[2], o[3], 0.8);
  }
  const floor = (k: number, d: number): V3 => [A[0] + (B[0] - A[0]) * k + back[0] * d, -8.3, A[1] + (B[1] - A[1]) * k + back[1] * d];
  p.quad('#6d6455', floor(-0.03, -5), floor(1.03, -5), floor(1.03, DEEP + 0.4), floor(-0.03, DEEP + 0.4), 0.5);
  // boulders and stone bowls over the crown
  const rock = (x: number, z: number, y: number, r: number, h: number, seed: number) => {
    const o = Array.from({ length: 7 }, (_, i): Pt2 => { const a = (i / 7) * 2 * Math.PI; const k = r * (0.75 + 0.4 * noise(seed, i)); return [x + Math.cos(a) * k, z + Math.sin(a) * k]; });
    const low = o.map(([u, v]): V3 => [u, y, v]);
    const high = o.map(([u, v], i): V3 => [x + (u - x) * 0.74, y + h * (0.72 + 0.4 * noise(seed + 3, i)), z + (v - z) * 0.74]);
    low.forEach((a, i) => { const j = (i + 1) % 7; p.quad(ROUGH, low[j], a, high[i], high[j], 0.95 + 0.1 * noise(i, seed)); p.up(ROUGH, high[i], high[j], [x, y + h, z]); });
  };
  const c = at(MID);
  const o = out(MID);
  rock(649.2, 385, 0.9, 1.15, 1.9, 1);
  rock(652.6, 387.3, 0.9, 1.2, 2, 5);
  p.lathe(GRANITE, [[0.5, 0.6], [0.95, 0.85], [1.35, 1.35], [1.45, 1.6], [1.3, 1.62], [1.05, 1.35], [0, 1.3]], c[0] + o[0] * 0.35, c[1] + o[1] * 0.35, 18);
  p.lathe('#3d4a3a', [[1.12, 1.46], [0, 1.47]], c[0] + o[0] * 0.35, c[1] + o[1] * 0.35, 18);
  // creepers, tubs with clipped box
  for (const [t, w, d] of [[L * 0.2, 2, 1.9], [L * 0.34, 1.4, 2.4], [L * 0.7, 1.7, 2.6], [L * 0.9, 1.6, 1.8]]) {
    const [a, b] = [spot(t - w / 2, 0, top(t, ...at(t))), spot(t + w / 2, 0, top(t, ...at(t)))];
    creeper(p, a, b, out(t), d, 9);
  }
  for (const t of [L * 0.12, L * 0.8]) tub(p, spot(t, -0.3, top(t, ...at(t)) - 0.05));
  return { at, out, L };
}
function tub(p: Part, [x, y, z]: V3) {
  p.lathe(GRANITE, [[0.42, y], [0.62, y + 0.12], [0.66, y + 0.42], [0.58, y + 0.5], [0.5, y + 0.44]], x, z, 14);
  p.ball('#5d6d41', [x, y + 0.85, z], [0.48, 0.46, 0.48], 8);
  leaves(p, [x, y + 0.85, z], [0.55, 0.53, 0.55], 220, ['#6c7d4a', '#7b8c55', '#5d6d41'], 0.11);
}

/** courses of rough blocks that step back and forth, as on the wing walls; x runs from left to right in the wall */
function bosses(p: Part, x0: number, x1: number, y0: number, y1: number, seed: number) {
  const h = 0.52;
  for (let r = 0; y0 + r * h < y1 - 0.2; r++) {
    if (r % 4 === 3) continue;
    let x = x0 + noise(seed, r) * 0.6;
    while (x < x1 - 0.4) {
      const w = Math.min(x1 - x, 0.5 + 0.6 * noise(seed + r, x));
      if (noise(x, seed + r * 7) > 0.06) {
        const [a, b, u, v] = [x + 0.02, x + w - 0.03, y0 + r * h + 0.03, y0 + r * h + h - 0.05];
        const d = 0.16 + 0.12 * noise(x, r);
        const m: V3 = [a + (b - a) * (0.3 + 0.4 * noise(r, x)), (u + v) / 2, d + 0.035];
        const o: V3[] = [[a, u, 0], [b, u, 0], [b, v, 0], [a, v, 0]];
        const i: V3[] = [[a + 0.03, u + 0.04, d], [b - 0.03, u + 0.04, d], [b - 0.03, v - 0.04, d], [a + 0.03, v - 0.04, d]];
        for (let k = 0; k < 4; k++) {
          const e = (k + 1) % 4;
          p.quad(ROUGH, o[k], o[e], i[e], i[k], 0.92 + 0.14 * noise(x, k));
          p.tri(ROUGH, i[k], i[e], m, 0.94 + 0.14 * noise(x + 1, k));
        }
      }
      x += w;
    }
  }
}
/** wreath of bronze leaves with its ribbon */
function wreath(p: Part, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 2 * Math.PI;
    p.ball(BRONZE, [x + Math.cos(a) * r, y + Math.sin(a) * r, z + 0.05], [0.085, 0.085, 0.07], 5);
  }
  for (const s of [-1, 1]) p.box(BRONZE, x + s * 0.06 - 0.035, x + s * 0.06 + 0.035, y - r - 0.42, y - r, z, z + 0.05);
}
/** square pier of banded blocks with a bronze frieze; front +z, foot at y0 */
function blockPier(p: Part, w: number, d: number, y0: number, y1: number) {
  const n = Math.round((y1 - 1.05 - y0) / 0.62);
  const h = (y1 - 1.05 - y0) / n;
  for (let i = 0; i < n; i++) {
    p.box(GRANITE, -w / 2, w / 2, y0 + i * h, y0 + (i + 1) * h - 0.09, -d, 0, true, 0.95 + 0.1 * noise(i, w));
    p.box(GRANITE, -w / 2 + 0.05, w / 2 - 0.05, y0 + (i + 1) * h - 0.09, y0 + (i + 1) * h, -d + 0.05, -0.05, true, 0.8);
  }
  const y = y1 - 1.05;
  p.box(GRANITE, -w / 2 + 0.04, w / 2 - 0.04, y, y + 0.68, -d + 0.04, -0.04, true);
  p.box(BRONZE, -w / 2 + 0.02, w / 2 - 0.02, y + 0.12, y + 0.42, -d + 0.02, -0.02, true);
  p.box(BRONZE, -w / 2 - 0.02, w / 2 + 0.02, y + 0.42, y + 0.47, -d - 0.02, 0.02, true);
  for (let k = 0; k < 3; k++) wreath(p, (k - 1) * 0.56, y + 0.12, 0.02, 0.21);
  p.box(GRANITE, -w / 2 - 0.1, w / 2 + 0.1, y + 0.62, y + 0.8, -d - 0.1, 0.1, true);
  p.box(GRANITE, -w / 2 - 0.02, w / 2 + 0.02, y + 0.8, y + 1.05, -d - 0.02, 0.02, true);
}

/** pavilion of pale stone, 5.4 m square: four arches, broken corners, a flat dome with ribs. Front +z over the river, floor at 0.2 */
function pavilion(): Part {
  const p = new Part();
  const H = 2.7, Y = 0.2;
  const [SPR, R, TOP] = [Y + 3.55, 1.28, Y + 6.1];
  for (let s = 0; s < 4; s++) {
    const q = new Part();
    const win: Win = { x: 0, w: R * 2, lo: Y, hi: SPR + R, arch: true };
    // lower storey down to the promenade: rough courses, on the river's side a barred window under a lion's mask
    if (s === 0) {
      const low: Win = { x: 0.2, w: 1.5, lo: Y - 2.35, hi: Y - 0.95, arch: true };
      q.wall(PALE, -H, H, -4, Y, [low], H, 0.45);
      q.flat('#23241f', -0.6, 1, Y - 2.4, Y - 0.9, H - 0.4);
      for (let i = 0; i < 8; i++) q.limb(PALE_IRON, [-0.5 + i * 0.2, Y - 2.35, H - 0.1], [-0.5 + i * 0.2, Y - 1.05, H - 0.02], 0.018, 0.018, 4);
      for (let i = 0; i < 9; i++) {
        const a = (Math.PI * (i + 0.5)) / 9;
        q.box(PALE, 0.2 + Math.cos(a) * 1.02 - 0.13, 0.2 + Math.cos(a) * 1.02 + 0.13, Y - 1.72 + Math.sin(a) * 1.02 - 0.16, Y - 1.72 + Math.sin(a) * 1.02 + 0.16, H, H + 0.14 + 0.06 * (i % 2));
      }
      q.courses(PALE, -H, -0.95, -3.6, Y - 0.35, H, 0.1, 0.42, [], 0.7, 0.05);
      q.courses(PALE, 1.35, H, -3.6, Y - 0.35, H, 0.1, 0.42, [], 0.7, 0.05);
    } else if (s === 1 || s === 3) {
      q.wall(PALE, -H, H, -4, Y, [], H);
      q.courses(PALE, -H, H, -3.6, Y - 0.35, H, 0.08, 0.42, [], 0.7, 0.05);
    }
    q.box(PALE, -H - 0.12, H + 0.12, Y - 0.3, Y + 0.02, H - 0.1, H + 0.14);
    q.wall(PALE, -H + 0.25, H - 0.25, Y, TOP, [win], H - 0.12, 0.6);
    // archivolt in two steps, keystone with a cartouche, imposts
    q.arc(PALE, 0, SPR, R, R + 0.16, H - 0.12, H + 0.02, 0, Math.PI, 14);
    q.arc(PALE, 0, SPR, R + 0.16, R + 0.36, H - 0.12, H + 0.1, 0, Math.PI, 14);
    for (const k of [-1, 1]) {
      q.box(PALE, k * (R + 0.18) - 0.19, k * (R + 0.18) + 0.19, Y, SPR, H - 0.12, H + 0.04);
      q.box(PALE, k * (R + 0.2) - 0.24, k * (R + 0.2) + 0.24, SPR - 0.26, SPR, H - 0.12, H + 0.12);
      // slanting buttress at the corner
      q.prism(PALE, [[k * 1.98 - 0.02, Y], [k * 1.98 + k * 0.72 + (k < 0 ? 0 : 0), Y], [k * 2.5, TOP - 0.7], [k * 1.98, TOP - 0.7]].sort((a, b) => Math.atan2(a[1] - 3, a[0] - k * 2.3) - Math.atan2(b[1] - 3, b[0] - k * 2.3)) as Pt2[], H - 0.12, H + 0.16);
      q.box(PALE, k * 2.27 - 0.36, k * 2.27 + 0.36, TOP - 0.95, TOP - 0.45, H - 0.12, H + 0.26);
      // three drops below it, a garland to the keystone
      for (let i = 0; i < 3; i++) q.box(PALE, k * 2.27 - 0.2 + i * 0.15, k * 2.27 - 0.1 + i * 0.15, TOP - 1.5, TOP - 0.95, H, H + 0.22);
      q.curve(() => {
        for (let i = 0; i < 6; i++) {
          const g = (t: number): V3 => [k * (0.25 + 1.75 * t), TOP - 0.62 - 0.42 * Math.sin(Math.PI * t), H + 0.05];
          q.limb(PALE, g(i / 6), g((i + 1) / 6), 0.1, 0.1, 6);
        }
      });
    }
    q.box(PALE, -0.24, 0.24, SPR + R - 0.12, SPR + R + 0.72, H - 0.1, H + 0.24);
    q.ball(PALE, [0, SPR + R + 0.42, H + 0.24], [0.3, 0.32, 0.12], 8);
    // cornice, bent up a little over the arch
    for (const [y, h, d] of [[TOP - 0.42, 0.14, 0.1], [TOP - 0.28, 0.18, 0.3], [TOP - 0.1, 0.12, 0.4]]) q.box(PALE, -H + 0.12 - d * 0.3, H - 0.12 + d * 0.3, y, y + h, H - 0.4, H - 0.12 + d);
    // balustrade in the arch, three slim posts to each side of a grille
    if (s !== 2) {
      q.box(PALE, -R, R, Y + 0.95, Y + 1.12, H - 0.62, H - 0.2, true);
      q.box(PALE, -R, R, Y, Y + 0.16, H - 0.6, H - 0.22, true);
      for (let i = 0; i < 7; i++) q.box(PALE, -R + 0.1 + i * 0.36, -R + 0.24 + i * 0.36, Y + 0.16, Y + 0.95, H - 0.5, H - 0.32, true);
    }
    p.add(q, 0, 0, 0, (s * Math.PI) / 2);
  }
  // inner shell: floor, ceiling
  p.box('#9f988b', -H + 0.1, H - 0.1, Y - 0.05, Y + 0.02, -H + 0.1, H - 0.1, true);
  p.box(PALE, -H + 0.3, H - 0.3, TOP - 0.35, TOP - 0.1, -H + 0.3, H - 0.3, true, 0.8);
  const eight = (r: number, y: number): V3[] => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const rings: Pt2[] = [[2.95, TOP], [2.95, TOP + 0.55], [2.7, TOP + 0.62], [2.62, TOP + 0.95], [2.42, TOP + 1.7], [1.95, TOP + 2.45], [1.35, TOP + 2.95], [1.32, TOP + 3.1], [0.85, TOP + 3.3], [0.8, TOP + 3.5], [0.35, TOP + 3.72], [0, TOP + 3.98]];
  for (let j = 0; j + 1 < rings.length; j++) {
    const [a, b] = [eight(...rings[j]), eight(...rings[j + 1])];
    for (let i = 0; i < 8; i++) p.quad(PALE, a[(i + 1) % 8], a[i], b[i], b[(i + 1) % 8], 0.96);
  }
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    const on = (k: number): V3 => [Math.cos(a) * (rings[k][0] + 0.03), rings[k][1], Math.sin(a) * (rings[k][0] + 0.03)];
    for (let k = 3; k < 6; k++) p.limb(PALE, on(k), on(k + 1), 0.13, 0.12, 5);
  }
  return p;
}
const PALE_IRON: Mat = '#c9cbbd';

/** round pillar with a ball, tops at the height the scan gives; pieces of curved railing between */
function pillars(p: Part, line: Pt2[], ends: [boolean, boolean]) {
  const one = new Part();
  one.box(PALE, -0.36, 0.36, -1.2, 1.35, -0.36, 0.36, true);
  one.box(PALE, -0.42, 0.42, 1.35, 1.5, -0.42, 0.42, true);
  one.lathe(PALE, [[0.27, 1.5], [0.24, 1.7], [0.24, 4.35], [0.3, 4.42], [0.3, 4.55], [0.2, 4.62], [0.14, 4.7]], 0, 0, 10);
  one.ball(PALE, [0, 4.98, 0], 0.32, 10);
  one.ball(BRONZE, [0, 1.9, 0.26], [0.12, 0.3, 0.08], 6);
  line.forEach((a, i) => {
    const b = line[i + 1];
    const t = b ?? line[i - 1];
    p.add(one, a[0], 0.2, a[1], Math.atan2(a[1] - t[1], t[0] - a[0]) + (b ? 0 : Math.PI));
    if (!b) return;
    p.on(a, b, (q, l) => {
      // stone rail on square posts
      q.box(PALE, 0.36, l - 0.36, 1.2, 1.36, -0.16, 0.16, true);
      q.box(PALE, 0.36, l - 0.36, 0.05, 0.42, -0.2, 0.2, true);
      const n = Math.max(1, Math.round(l / 0.75));
      for (let k = 1; k < n; k++) q.box(PALE, (k * l) / n - 0.09, (k * l) / n + 0.09, 0.42, 1.2, -0.1, 0.1, true);
      if (!ends[0]) return;
      // hanging grille above it
      const m = Math.round(l / 0.2);
      const y = (x: number) => 3.6 - 0.35 * Math.sin((Math.PI * x) / l);
      for (let k = 1; k < m; k++) { const x = (k * l) / m; q.box('#59635a', x - 0.012, x + 0.012, 2.5, y(x), -0.012, 0.012, true); }
      for (let k = 0; k < 8; k++) q.limb('#59635a', [(k * l) / 8, y((k * l) / 8), 0], [((k + 1) * l) / 8, y(((k + 1) * l) / 8), 0], 0.02, 0.02, 4);
      q.box('#59635a', 0.24, l - 0.24, 2.5, 2.54, -0.02, 0.02, true);
    });
  });
}

/** the ring of stairs in plan, from its inner wall to a little beyond the pillars */
const UNDER: Pt2[] = [[651, 366.8], [645.1, 376.6], [646.2, 380], [648, 382.6], [650.6, 385.2], [653.4, 387.2], [656, 388.4], [659, 389.2], [663.4, 389.1], [671.6, 379.6], [676.5, 383.5], [670, 391.5], [665.6, 395.4], [661, 398], [651.6, 398], [645.6, 391.5], [640, 386.6], [637.6, 379.4], [638.8, 372], [643.4, 366], [646.8, 363.6]];
/** solid ground below the steps: the survey leaves gaps between them */
function under(p: Part, level: (x: number, z: number) => number) {
  const W = 0.6;
  const q = (x: number, z: number): V3 => [x, Math.min(0.12, level(x, z) - 0.15), z];
  for (let x = 639; x < 677; x += W) for (let z = 363; z < 397; z += W)
    if (within(x + W / 2, z + W / 2, UNDER)) p.quad('#a59d8f', q(x, z + W), q(x + W, z + W), q(x + W, z), q(x, z), 0.8);
}

export function portal(p: Part, plan: Plan) {
  const level = levels(plan);
  mouth(p, level);
  under(p, level);
  // the survey leaves a crack between the bed and the left wall
  const foot: V3[] = [[655.2, -7.99, 362.2], [652.2, -8.01, 365.9], [649.8, -8.11, 369.6], [647.3, -8.07, 373.2], [645.5, -8.8, 379]];
  for (let i = 0; i < 4; i++) {
    const [a, b, c, d] = [[foot[i], 0.5], [foot[i + 1], 0.5], [foot[i + 1], -1.3], [foot[i], -1.3]].map(([q, k]) => { const [x, y, z] = q as V3; return [x + 0.8 * (k as number), y, z + 0.6 * (k as number)] as V3; });
    p.up('#a39a8a', a, b, c);
    p.up('#a39a8a', a, c, d);
  }
  // wing wall of the right bank: from the head to the block pier, then on to the shore wall
  const right: [Pt2, Pt2] = [[671.4, 379.4], [663.2, 388.8]];
  const left: [Pt2, Pt2] = [[644.7, 376.4], [650.6, 367.2]];
  for (const [[a, b], sign] of [[right, 1], [left, -1]] as const) p.on(a, b, (q, l) => {
    const n = 12;
    const world = (x: number): Pt2 => [a[0] + ((b[0] - a[0]) * x) / l, a[1] + ((b[1] - a[1]) * x) / l];
    const top = (x: number) => Math.max(-1.7, level(...world(x)) + 0.9 - 0.35 * Math.sin((Math.PI * ((x / l) * 2)) % Math.PI));
    for (let i = 0; i < n; i++) {
      const [u, v] = [(l * i) / n, (l * (i + 1)) / n];
      q.quad('ashlar#b5a48f', [u, BED, 0], [v, BED, 0], [v, top(v) - 0.18, 0], [u, top(u) - 0.18, 0]);
      q.quad('ashlar#b5a48f', [v, top(v) - 2.6, -0.7], [u, top(u) - 2.6, -0.7], [u, top(u) - 0.18, -0.7], [v, top(v) - 0.18, -0.7]);
      q.quad(GRANITE, [u, top(u) - 0.18, 0.1], [v, top(v) - 0.18, 0.1], [v, top(v), 0.1], [u, top(u), 0.1]);
      q.quad(GRANITE, [u, top(u), 0.1], [v, top(v), 0.1], [v, top(v), -0.8], [u, top(u), -0.8]);
      q.quad(GRANITE, [v, top(v) - 0.18, -0.8], [u, top(u) - 0.18, -0.8], [u, top(u), -0.8], [v, top(v), -0.8]);
    }
    bosses(q, 0.1, l - 0.1, -7.4, -3.2, sign + 5);
    // the way out for the wardens, behind bars
    const d = sign > 0 ? 2.9 : l - 3;
    q.box('#1b1a17', d - 0.55, d + 0.55, -8.5, -6.5, 0.02, 0.2);
    for (let i = 0; i < 6; i++) q.limb('#6f7a6b', [d - 0.5 + i * 0.2, -8.5, 0.24], [d - 0.5 + i * 0.2, -6.55, 0.24], 0.022, 0.022, 4);
    q.box(GRANITE, d - 0.9, d - 0.55, -8.7, -6.4, 0, 0.3);
    q.box(GRANITE, d + 0.55, d + 0.9, -8.7, -6.4, 0, 0.3);
    q.box(GRANITE, d - 0.95, d + 0.95, -6.5, -6, 0, 0.34);
    const at = sign > 0 ? 1.3 : l - 1.3;
    const pier = new Part();
    blockPier(pier, 2.1, 1.5, -3.4, 0.35);
    pier.box(GRANITE, -1.05, 1.05, BED, -3.4, -1.5, 0, true);
    q.add(pier, at, 0, 0.3);
    creeper(q, [l * 0.45, top(l * 0.45), 0], [l * 0.45 + 1.2, top(l * 0.45), 0], [0, 1], 2.4, 9);
  });
  // pavilions, their fronts parallel to the river
  p.add(pavilion(), 645.2, 0, 362.3, Math.atan2(0.79, 0.61));
  p.add(pavilion(), 675.1, 0, 385.95, Math.atan2(-0.79, -0.61));
  // pillars along the outer edge of the stairs, as the scan shows them
  pillars(p, [[672.2, 388.4], [668.2, 390.7], [665.3, 393.6], [661.2, 394.4], [657.2, 394.2], [653.2, 393.2]], [true, true]);
  pillars(p, [[643.6, 386], [641.2, 380], [641.4, 374], [643.6, 369.6], [645.6, 366.6]], [true, true]);
  // column behind the crown, a ring of lamps below its vase
  const [x, z] = [650.4, 397.6];
  p.box(PALE, x - 0.75, x + 0.75, 0.1, 1.6, z - 0.75, z + 0.75, true);
  p.column(PALE, x, z, 1.6, 8.2, 0.42, 14, 0.5);
  p.lathe(PALE, [[0.5, 8.2], [0.3, 8.4], [0.5, 8.9], [0.62, 9.4], [0.4, 9.75], [0.2, 9.9], [0.26, 10.1], [0, 10.4]], x, z, 12);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    p.limb(BRONZE, [x + Math.cos(a) * 0.4, 7.4, z + Math.sin(a) * 0.4], [x + Math.cos(a) * 0.85, 7.6, z + Math.sin(a) * 0.85], 0.04, 0.03, 5);
    p.ball('glow#fff3d6', [x + Math.cos(a) * 0.85, 7.8, z + Math.sin(a) * 0.85], 0.17, 8);
  }
}
