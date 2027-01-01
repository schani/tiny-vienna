import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { barField, fence, hoop, span, strip, wheelField } from '../water/banks';
import { beamed, edges, rim, type Span } from '../water/bridge';
import { beam, frame, lanes } from '../water/deck';
import { noise, type Deck, type Plan } from '../water/plan';

/**
 * Bridges over the Wien. Friedrich Ohmann and Josef Hackhofer drew the iron ones with their railings about 1900; Otto Wagner's Stadtbahn,
 * now the U4, crosses on lattice girders below the Zollamtssteg; Hermann Czech's Stadtparksteg is of 1987. From photographs (reference/landmarks/wienfluss).
 */
export const GREEN: Mat = 'metal#447566', DARK: Mat = '#56695e', PALE: Mat = '#8fb27c';
const STONE: Mat = '#b0a28c';

/** curved bar of a rectangular section: x, y of its middle, `w` across at z, `h` deep square to the curve */
function bow(p: Part, m: Mat, at: (t: number) => [number, number, number], w: number, h: (t: number) => number, n: number) {
  const row = (t: number): V3[] => {
    const [x, y, z] = at(t);
    const [a, b] = [at(Math.max(0, t - 0.01)), at(Math.min(1, t + 0.01))];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [u, v] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const k = h(t) / 2;
    return [[x - u * k, y - v * k, z + w / 2], [x + u * k, y + v * k, z + w / 2], [x + u * k, y + v * k, z - w / 2], [x - u * k, y - v * k, z - w / 2]];
  };
  for (let s = 0; s < 4; s++) p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [row(i / n), row((i + 1) / n)];
      const e = (s + 1) % 4;
      p.quad(m, a[s], b[s], b[e], a[e]);
    }
  });
}
/** crossing bars of a lattice girder in the plane z, both faces */
function cross(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, w: number) {
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [x0, x1] : [x1, x0];
    const l = Math.hypot(x1 - x0, y1 - y0);
    const [u, v] = [(-(y1 - y0) / l) * (w / 2) * s, ((x1 - x0) / l) * (w / 2)];
    for (const f of [1, -1]) {
      const d = z + f * (0.05 + (s > 0 ? 0.02 : 0));
      const o: V3[] = [[a - u, y0 - v, d], [b - u, y1 - v, d], [b + u, y1 + v, d], [a + u, y0 + v, d]];
      if (f * s < 0) o.reverse();
      p.quad(m, o[0], o[1], o[2], o[3]);
    }
  }
}

/** the footbridge of 1900 on two arched girders that rise through its deck */
function zollamtssteg(solid: Part, iron: Part, d: Deck) {
  lanes(solid, d, undefined, { 'Gehweg, Radweg': '#a7a196' });
  const f = frame(solid, d);
  const [q, thin] = [new Part(), new Part()];
  const HALF = 15.4, FOOT = -6.3, CROWN = 3.55, Z = 3.05;
  const y = (x: number) => FOOT + (CROWN - FOOT) * (1 - (x / HALF) ** 2) ** 0.86;
  const [z0, z1] = edges(f, 0)!;
  beam(q, f, GREEN, Array.from({ length: 14 }, (_, i): [number, number] => [-15.2 + (30.4 * i) / 13, 0.16]), z0, z1, -0.02);
  for (const s of [-1, 1]) {
    bow(q, GREEN, (t) => [-HALF + 2 * HALF * t, y(-HALF + 2 * HALF * t), s * Z], 0.46, () => 0.5, 34);
    // flanges of the box girder
    for (const e of [-1, 1]) bow(q, GREEN, (t) => [-HALF + 2 * HALF * t, y(-HALF + 2 * HALF * t) + e * 0.27, s * Z], 0.62, () => 0.05, 34);
    for (let x = -13.2; x <= 13.21; x += 1.32) {
      const [deck, arch] = [f.y(x, s * Z), y(x)];
      if (arch > deck + 0.5) q.box(GREEN, x - 0.09, x + 0.09, deck - 0.5, arch - 0.2, s * Z - 0.13, s * Z + 0.13, true);
      else if (arch < deck - 0.9) q.box(GREEN, x - 0.12, x + 0.12, arch + 0.2, deck - 0.4, s * Z - 0.12, s * Z + 0.12, true);
      // Riveted cover plates over the web joints, on the outward face.
      const z = s * (Z + 0.235);
      q.box(GREEN, x - 0.084, x + 0.084, arch - 0.19, arch + 0.19, z - 0.009, z + 0.009, true, 0.81);
      for (const dy of [-0.115, 0, 0.115]) q.ball('metal#486357', [x, arch + dy, z + s * 0.009], [0.022, 0.022, 0.014], 5);
      // braces between the two arches below the deck
      if (s > 0 && Math.abs(x) > 9) {
        const g = new Part();
        cross(g, GREEN, -Z, Z, arch, deck - 0.6, 0, 0.12);
        q.add(g, x, 0, 0, Math.PI / 2);
      }
    }
    // perforated band below the edge of the deck
    const n = 38;
    for (let i = 0; i < n; i++) {
      const [a, b] = [-15.2 + (30.4 * i) / n, -15.2 + (30.4 * (i + 1)) / n];
      const [ya, yb] = [f.y(a, s * z1) - 0.16, f.y(b, s * z1) - 0.16];
      const g = new Part();
      cross(g, GREEN, 0, b - a, -0.4, -0.06, 0, 0.05);
      g.box(GREEN, 0, b - a, -0.08, 0, -0.08, 0.08, true);
      g.box(GREEN, 0, b - a, -0.48, -0.4, -0.08, 0.08, true);
      const r = new Part();
      Object.assign(r, g, { pos: g.pos.map((v, k) => (k % 3 === 1 ? v + (g.pos[k - 1] / (b - a)) * (yb - ya) : v)) });
      q.add(r, a, ya, s * (Z + 0.42));
    }
    // horn with a lamp on the crown
    const top = CROWN + 0.28;
    q.curve(() => {
      let old: V3 = [-0.55, top, s * Z];
      for (let i = 1; i <= 10; i++) {
        const t = i / 10;
        const now: V3 = [-0.55 + 0.75 * t, top + 1.55 * Math.sin(t * 2.2), s * (Z - 0.75 * t * t)];
        q.limb(GREEN, old, now, 0.13 * (1 - t * 0.75), 0.13 * (1 - (t + 0.1) * 0.75), 6);
        old = now;
      }
    });
    q.lathe(GREEN, [[0.2, -0.16], [0.17, -0.02], [0.05, 0.1], [0, 0.14]].map(([r, h]) => [r, top + 1.02 + h]), 0.24, s * (Z - 0.78), 9);
    q.ball('glow#fff3d6', [0.24, top + 0.84, s * (Z - 0.78)], [0.13, 0.12, 0.13], 8);
    const edge = rim(f, s as 1, -15, 15, 0.12).map(([x, , z]): V3 => [x, f.y(x, z) + 0.01, z]);
    fence(q, thin, edge, { pace: 7.5, field: 1.9, kerb: 0, stone: GREEN, metal: GREEN, draw: wheelField, piers: false });
  }
  f.put(q);
  frame(iron, d).put(thin);
}

/** one face given in a bridge's frame */
function put(f: ReturnType<typeof frame>, m: Mat, o: V3[], light: number): Part {
  const [q, r] = [new Part(), new Part()];
  q.quad(m, o[0], o[1], o[2], o[3], light);
  f.put(q, r);
  return r;
}
/** where a tunnel of the Stadtbahn opens in the river wall: plate girder under the street, piers of rough granite with round heads */
function mouth(p: Part, a: [number, number], b: [number, number]) {
  p.on(a, b, (q, l) => {
    q.quad('ashlar#b3a184', [0, -13, 0], [l, -13, 0], [l, -6.55, 0], [0, -6.55, 0]);
    q.box(GREEN, 0, l, -1.72, 0.02, -0.3, 0.1, true);
    q.box(GREEN, 0, l, -1.78, -1.7, -0.3, 0.32, true);
    q.box(GREEN, 0, l, -0.12, -0.02, -0.3, 0.3, true);
    for (let i = 1; i < 12; i++) q.box(GREEN, (l * i) / 12 - 0.05, (l * i) / 12 + 0.05, -1.7, -0.12, 0.1, 0.15);
    for (const x of [-0.95, l + 0.95]) {
      const h = 0.62;
      for (let i = 0; i < 20; i++) q.box(ROCK, x - 0.98 + 0.03 * (i % 2), x + 0.98 - 0.03 * (i % 2), -13 + i * h, -13 + (i + 1) * h - 0.05, -0.2, 0.5 + 0.06 * (i % 2), true, 0.94 + 0.12 * noise(i, x));
      q.box(ROCK, x - 0.94, x + 0.94, -13, -0.6, -0.2, 0.46, true, 0.8);
      q.box(ROCK, x - 1.12, x + 1.12, -0.6, -0.3, -0.4, 0.66, true);
      q.box(ROCK, x - 1.05, x + 1.05, -0.3, 0.45, -0.7, 0.6, true);
      q.box(ROCK, x - 0.74, x + 0.74, 0.45, 1.75, -0.7, 0.42, true, 1.04);
      q.box(ROCK, x - 0.86, x + 0.86, 1.75, 1.95, -0.82, 0.54, true);
      // round head
      const n = 8;
      q.prism(ROCK, Array.from({ length: n + 1 }, (_, i): [number, number] => [x + 0.74 * Math.cos((Math.PI * i) / n), 1.95 + 0.6 * Math.sin((Math.PI * i) / n)]), -0.7, 0.42);
      q.prism(ROCK, Array.from({ length: n + 1 }, (_, i): [number, number] => [x - 0.74 * Math.cos((Math.PI * i) / n), 1.95 + 0.6 * Math.sin((Math.PI * i) / n)]).reverse(), -0.71, 0.4);
    }
  });
}
const ROCK: Mat = '#b9a48e';
/** blind arches high on the right river wall: the wall from its downstream to its upstream end, groups, arches in each, from arch to arch, half their width */
const BLIND: Array<[[number, number], [number, number], number, number, number, number]> = [
  [[1086.75, -446], [1085.05, -432], 1, 7, 2, 0.65],
  [[968.1, -125], [950.13, -88], 9, 3, 1.3, 0.47],
  [[907.69, 0], [896.04, 24], 6, 3, 1.3, 0.47],
];
function blind(p: Part) {
  for (const [a, b, groups, per, pace, r] of BLIND) p.on(a, b, (q, l) => {
    for (let i = 0; i < groups * per; i++) {
      const x = (l * (Math.floor(i / per) + 0.5)) / groups + ((i % per) - (per - 1) / 2) * pace;
      const [low, spring] = [per > 3 ? -1.9 : -2.5, -0.7 - r];
      q.arc('#c3b498', x, spring, r, r + 0.2, 0, 0.09, 0, Math.PI, 8);
      q.flat('#8d7f69', x - r, x + r, low, spring, 0.03);
      q.curve(() => { for (let k = 0; k < 8; k++) { const [s, e] = [(k * Math.PI) / 8, ((k + 1) * Math.PI) / 8]; q.tri('#8d7f69', [x, spring, 0.03], [x + r * Math.cos(s), spring + r * Math.sin(s), 0.03], [x + r * Math.cos(e), spring + r * Math.sin(e), 0.03]); } });
      q.box('#c3b498', x - r - 0.12, x + r + 0.12, low - 0.13, low, 0, 0.12);
    }
  });
}
/** railing between the granite posts of the street: slim bars that curl at their ends */
export const curls: typeof wheelField = (iron, solid, a, b, m) => {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const [q, s] = [new Part(), new Part()];
  const n = Math.round(l / 0.34);
  for (const y of [0.16, 0.8]) strip(q, m, 0, l, y, y + 0.035);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * l) / n;
    strip(q, m, x - 0.016, x + 0.016, 0.03, 0.98);
    hoop(q, m, x + 0.075, i % 2 ? 0.08 : 0.9, 0.07, 0.07, 0.03, 0, 4);
  }
  span(iron, q, a, b);
  s.box(m, 0, l, 0.98, 1.03, -0.035, 0.035);
  span(solid, s, a, b);
};
/** what stands at the four corners of a bridge, at x from its middle; `y` the ground there */
function corners(p: Part, d: Deck, x: number, one: Part, y?: number) {
  const f = frame(p, d);
  const [z0, z1] = edges(f, 0)!;
  const q = new Part();
  for (const s of [-1, 1]) for (const z of [z0 + 0.15, z1 - 0.15]) q.add(one, s * x, y ?? f.y(s * x, z), z);
  f.put(q);
}
/** stone post: plinth, shaft, cap */
function post(h: number, w: number): Part {
  const one = new Part();
  one.box(STONE, -w - 0.13, w + 0.13, -0.6, 0.5, -w - 0.13, w + 0.13, true);
  one.box(STONE, -w, w, 0.5, h - 0.3, -w, w, true);
  one.box(STONE, -w - 0.1, w + 0.1, h - 0.3, h - 0.12, -w - 0.1, w + 0.1, true);
  one.box(STONE, -w + 0.02, w - 0.02, h - 0.12, h, -w + 0.02, w - 0.02, true);
  return one;
}
/** post with a bronze lantern */
function lantern(h: number): Part {
  const one = post(h, 0.42);
  one.lathe(DARK, [[0.3, h], [0.16, h + 0.14], [0.2, h + 0.24]], 0, 0, 8);
  one.lathe('glow#fff3d6', [[0.2, h + 0.24], [0.29, h + 0.5], [0.26, h + 0.86]], 0, 0, 8);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; one.limb(DARK, [Math.cos(a) * 0.21, h + 0.24, Math.sin(a) * 0.21], [Math.cos(a) * 0.28, h + 0.86, Math.sin(a) * 0.28], 0.018, 0.018, 4); }
  one.lathe(DARK, [[0.36, h + 0.86], [0.3, h + 0.94], [0.12, h + 1.12], [0.06, h + 1.3], [0, h + 1.36]], 0, 0, 8);
  return one;
}
/** Stubenbrücke: broad post with a round head, on which a white head by Franz West stands (sculptures.json) */
function headless(): Part {
  const one = post(1.55, 0.5);
  const n = 8;
  const o = Array.from({ length: n + 1 }, (_, i): [number, number] => [0.52 * Math.cos((Math.PI * i) / n), 1.55 + 0.4 * Math.sin((Math.PI * i) / n)]);
  one.prism(STONE, o, -0.5, 0.5);
  return one;
}
/** Kleine Ungarbrücke: low pedestal with a slim lamp */
function lamp(): Part {
  const one = post(1.35, 0.4);
  one.lathe(DARK, [[0.2, 1.35], [0.13, 1.5], [0.07, 1.62], [0.055, 2.9], [0.1, 2.95], [0.12, 3.02]], 0, 0, 8);
  one.lathe('glow#fff3d6', [[0.12, 3.02], [0.18, 3.36]], 0, 0, 8);
  one.lathe(DARK, [[0.24, 3.36], [0.16, 3.46], [0.05, 3.6], [0, 3.72]], 0, 0, 8);
  return one;
}
/** railing of the Kleine Ungarbrücke: swelling posts with scrolls, cartouches between slim bars */
const cartouches: typeof wheelField = (iron, solid, a, b, m, last) => {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const [q, s] = [new Part(), new Part()];
  for (const y of [0.12, 0.3, 0.66, 0.84]) strip(q, m, 0, l, y, y + 0.035);
  for (const k of [1, 2]) for (const e of [-0.09, 0.09]) strip(q, m, (l * k) / 3 + e - 0.014, (l * k) / 3 + e + 0.014, 0.12, 0.98);
  for (const k of [0.5, 1.5, 2.5]) {
    const x = (l * k) / 3;
    hoop(q, m, x, 0.5, 0.13, 0.19, 0.045, 0, 8);
    q.detail(0.1, () => q.quad(m, [x, 0.38, 0], [x + 0.075, 0.51, 0], [x, 0.62, 0], [x - 0.075, 0.51, 0]));
  }
  for (const [x, e] of [[0, 1], [l, -1]]) for (const [y, r] of [[0.84, 0.11], [0.2, 0.08]]) hoop(q, m, x + e * (r + 0.05), y, r, r, 0.03, 0, 8);
  span(iron, q, a, b);
  s.box(m, 0, l, 0.98, 1.03, -0.035, 0.035);
  for (const x of last ? [0, l] : [0]) {
    s.lathe(m, [[0.035, -0.1], [0.05, 0.2], [0.075, 0.62], [0.04, 1], [0.045, 1.08]], x, 0, 6);
    s.ball(m, [x, 1.13, 0], 0.065, 6);
  }
  span(solid, s, a, b);
};

/** the U4 on lattice girders; tracks run along z of the bridge's frame */
function stadtbahn(p: Part, d: Deck) {
  const f = frame(p, d);
  const q = new Part();
  // [x of the girders], ends along the tracks, rail level
  const [A, B, Y] = [-5.1, 4.1, -5.5];
  // it crosses at a slant: where it leaves the left bank and where it reaches the right one, by x
  const [from, to] = [(x: number) => -17.1 - 1.675 * x, (x: number) => 44.9 - 1.73 * x];
  const DEEP = 11;
  const [LOW, HIGH] = [from(B) - DEEP, to(A) + DEEP];
  q.box('#6b5048', A, B, Y - 0.2, Y - 0.08, LOW, HIGH, true);
  for (let i = 0; i < 260; i++) {
    const z = LOW + ((HIGH - LOW) * (i + 0.5)) / 260;
    q.quad('#76594f', [A + 0.35, Y - 0.05, z + 0.14], [B - 0.35, Y - 0.05, z + 0.14], [B - 0.35, Y - 0.05, z - 0.14], [A + 0.35, Y - 0.05, z - 0.14]);
  }
  for (const c of [-2.35, 1.35]) {
    for (const s of [-0.72, 0.72]) q.box('metal#8f8a84', c + s - 0.035, c + s + 0.035, Y - 0.05, Y + 0.11, LOW, HIGH, true);
    q.box('metal#6d6058', c + (c < 0 ? -1.35 : 1.35) - 0.05, c + (c < 0 ? -1.35 : 1.35) + 0.05, Y - 0.05, Y + 0.13, LOW, HIGH, true);
  }
  // cable troughs and pipes between the tracks and along the girders
  for (const x of [-0.5]) for (let k = 0; k < 3; k++) q.box('#5c4f48', x + k * 0.16, x + k * 0.16 + 0.1, Y, Y + 0.08, LOW, HIGH, true);
  for (const [x, out] of [[A, -1], [B, 1]] as const) {
    const g = new Part();
    const [LOW, HIGH, n] = [from(x) - 0.6, to(x) + 0.6, 22];
    const at = (i: number) => LOW + ((HIGH - LOW) * i) / n;
    g.box(DARK, LOW, HIGH, Y - 1.05, Y - 0.85, -0.24, 0.24, true);
    g.box(DARK, LOW, HIGH, Y + 1.5, Y + 1.62, -0.36, 0.36, true);
    g.box(DARK, LOW, HIGH, Y + 1.28, Y + 1.5, -0.16, 0.16, true);
    for (let i = 0; i <= n; i++) g.box(DARK, at(i) - 0.1, at(i) + 0.1, Y - 0.85, Y + 1.28, -0.13, 0.13, true);
    for (let i = 0; i < n; i++) cross(g, DARK, at(i) + 0.1, at(i + 1) - 0.1, Y - 0.85, Y + 1.28, 0, 0.17);
    for (let k = 0; k < 5; k++) g.box('#b0a28c', LOW, HIGH, Y + 0.3 + k * 0.17, Y + 0.38 + k * 0.17, out * -0.42 - 0.04, out * -0.42 + 0.04, true);
    // turned so that its length runs along z
    q.add(g, x, 0, 0, -Math.PI / 2);
  }
  for (let z = from(A); z < to(B); z += 4) q.box(DARK, A, B, Y - 0.95, Y - 0.2, z - 0.15, z + 0.15, true);
  // wires on lattice masts
  for (const z of [2, 30]) {
    for (const s of [-1, 1]) q.box(DARK, B + 0.1, B + 0.18, Y + 1.6, Y + 5.6, z + s * 0.16 - 0.03, z + s * 0.16 + 0.03, true);
    for (let k = 0; k < 9; k++) q.box(DARK, B + 0.11, B + 0.17, Y + 1.7 + k * 0.45, Y + 1.74 + k * 0.45, z - 0.16, z + 0.16, true);
  }
  // the tunnels go on in the dark
  const [XA, XB] = [-6, 5];
  for (const [end, s] of [[from, -1], [to, 1]] as const) {
    const [a, b] = [end(XA), end(XB)];
    const r = (x: number, y: number, k: number): V3 => [x, y, (x === XA ? a : b) + s * DEEP * k];
    for (const [k0, k1, light] of [[0, 0.35, 0.5], [0.35, 1, 0.3]]) for (const x of [XA, XB]) {
      const o = [r(x, -6.6, k0), r(x, -6.6, k1), r(x, -1.6, k1), r(x, -1.6, k0)];
      if ((x === XA) === s > 0) o.reverse();
      p.add(put(f, '#2b2824', o, light), 0, 0, 0);
    }
    for (const [y, dark] of [[-1.6, 0.2], [-6.6, 0.15]]) {
      const o = [r(XA, y, 0), r(XB, y, 0), r(XB, y, 1), r(XA, y, 1)];
      p.add(put(f, '#1d1b18', o, dark), 0, 0, 0);
      p.add(put(f, '#1d1b18', [...o].reverse(), dark), 0, 0, 0);
    }
    const o = [r(XA, -6.6, 1), r(XB, -6.6, 1), r(XB, -1.6, 1), r(XA, -1.6, 1)];
    p.add(put(f, '#0c0c0b', s > 0 ? o.reverse() : o, 1), 0, 0, 0);
    const w = (x: number, z: number): [number, number] => [d.o[0] + x * d.u[0] - z * d.u[1], d.o[1] + x * d.u[1] + z * d.u[0]];
    mouth(p, ...(s < 0 ? [w(XA, a), w(XB, b)] : [w(XB, b), w(XA, a)]) as [[number, number], [number, number]]);
  }
  f.put(q);
  // round pier of granite blocks in the river
  p.lathe('ashlar#b3a184', [[1.75, -13], [1.75, -7.9], [1.95, -7.85], [1.95, -7.5], [1.8, -7.45], [1.8, -6.6], [0, -6.6]], PIER[0], PIER[1], 20);
}
const PIER = [1069, -428];

/** white box girders arch over the wooden path, held apart by a frame at the crown */
function stadtparksteg(solid: Part, iron: Part, d: Deck) {
  const f = frame(solid, d);
  const [q, thin] = [new Part(), new Part()];
  const WHITE: Mat = '#d9dad4';
  const [a, b] = [-20.3, 20.3];
  // planks
  const n = 135;
  for (let i = 0; i < n; i++) {
    const x = a + ((b - a) * (i + 0.5)) / n;
    const y = f.y(x, 0);
    q.box(['#8f8272', '#867a6b', '#978a79'][i % 3], x - 0.142, x + 0.142, y - 0.06, y, -1.35, 1.35, true);
  }
  const seg = Array.from({ length: 15 }, (_, i) => a + ((b - a) * i) / 14);
  for (const s of [-1, 1]) {
    beam(q, f, '#b9b3a4', seg.map((x): [number, number] => [x, 0.12]), s > 0 ? 1.35 : -1.75, s > 0 ? 1.75 : -1.35, -0.05);
    for (let i = 0; i < 14; i++) q.quad('#b9b3a4', [seg[i], f.y(seg[i], 0) + 0.05, s > 0 ? 1.75 : -1.35], [seg[i + 1], f.y(seg[i + 1], 0) + 0.05, s > 0 ? 1.75 : -1.35], [seg[i + 1], f.y(seg[i + 1], 0) + 0.05, s > 0 ? 1.35 : -1.75], [seg[i], f.y(seg[i], 0) + 0.05, s > 0 ? 1.35 : -1.75]);
    beam(q, f, '#8c9a86', seg.map((x): [number, number] => [x, 0.55]), s * 1.2 - 0.12, s * 1.2 + 0.12, 0.06);
    const HALF = 12.6, CROWN = f.y(0, 0) + 2.95, FOOT = -6.4;
    // the arches lean towards each other
    const y = (x: number) => CROWN - (CROWN - FOOT) * Math.abs(x / HALF) ** 2.25;
    bow(q, WHITE, (t) => {
      const x = -HALF + 2 * HALF * t;
      return [x, y(x), s * (1.55 + 1.15 * Math.abs(x / HALF) ** 1.5)];
    }, 0.34, () => 0.52, 36);
    for (const x of [-2.4, 2.4]) q.box(WHITE, x - 0.09, x + 0.09, f.y(x, 0), y(x) - 0.2, s * 1.62 - 0.09, s * 1.62 + 0.09, true);
    const edge = seg.map((x): V3 => [x, f.y(x, 0) + 0.05, s * 1.66]);
    fence(q, thin, edge, { pace: 10, field: 2, kerb: 0, stone: PALE, metal: PALE, draw: barField, piers: false });
    // concrete blocks where the arches stand
    for (const e of [-1, 1]) q.box('#a39c8f', e * HALF - 0.7, e * HALF + 0.7, FOOT - 2.4, FOOT + 0.25, s * 2.7 - 0.6, s * 2.7 + 0.6, true);
  }
  for (const x of [-2.4, 2.4]) q.box(WHITE, x - 0.11, x + 0.11, f.y(0, 0) + 2.55, f.y(0, 0) + 2.8, -1.7, 1.7, true);
  f.put(q);
  frame(iron, d).put(thin);
}

const arched: Span = { supports: [], mid: 0.85, over: 2.2, end: 2.2, pier: null, low: -9, beams: 6, m: GREEN, pierM: STONE, rail: GREEN, slab: 0.35 };
export const ROADS: Record<string, [Span, boolean]> = {
  // whether the app draws the carriageway: it runs level with the street
  '5567526': [{ ...arched, mid: 1.8, end: 1.8, fascia: 'panels', supports: [-13.6, 13.6], beams: 9 }, true],
  '5566781': [{ ...arched, arch: 'segment', mid: 0.65, end: 2.5, supports: [-13.4, 13.4], beams: 4 }, false],
  '5567532': [{ ...arched, mid: 1.7, end: 1.7, fascia: 'scallops', supports: [-14.4, 14.4], beams: 7 }, true],
  '5567648': [{ ...arched, arch: 'round', mid: 1.05, end: 3.9, slab: 0.4, supports: [-15.5, 0, 15.5], over: 3.4, pier: { foot: 1.7, flare: 0, n: 1, w: 30 }, pierM: '#c9bfac', beams: 9 }, true],
};
export function bridges(solid: Part, iron: Part, plan: Plan) {
  blind(solid);
  for (const d of plan.decks) {
    if (d.id === '5574434') zollamtssteg(solid, iron, d);
    else if (d.id === '5717448') stadtbahn(solid, d);
    else if (d.id === '5566767') stadtparksteg(solid, iron, d);
    const s = ROADS[d.id];
    if (d.id === '5567648') corners(solid, d, 16.3, lantern(2.7), 0.2);
    if (d.id === '5567526') corners(solid, d, 14.6, headless(), 0.2);
    if (d.id === '5566781') corners(solid, d, 13.9, lamp());
    if (s) beamed(solid, iron, s[1] ? level(d) : d, s[0], s[1] ? () => false : undefined, d.id === '5566781' ? cartouches : wheelField, 1.9);
  }
}
/** the app's street lies level at 0.2; what I add must not stand off it */
const level = (d: Deck): Deck => ({ ...d, co: [0.1, 0, 0, 0, 0, 0, 0] });
