import { AXIS } from '../heroes/domRoof';
import { outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { HUNG } from './shell';
import { half } from './statues';
import { DEEPER, FLOOR, type InKit, STONE, against } from './insideKit';
import { BLACK, BRASS, GOLD, GREY, LINEN, PINK, RED, SILVER, WARM, WAX, WHITE, altar, candlestick, crest, facing, flowers, highAltar, painting, wingedAltar } from './altars';
import { SHEET, RATIO, type Sheet } from './sheet';
import { doors } from './ornament';
import { CHOIR_PIERS, CROSSING, GATE, NAVE, PIER, PIERS, STEPS, WALL, WEST_END } from './shell';

/**
 * What stands, hangs and leans in the cathedral, from the same photographs as the altars and "Pilgram-kanzel-stefansdom-totale", "Stephansdom Kanzel 1",
 * "Stephansdom Kanzelkorb", "Wien, Stephansdom, Orgelprospekt", and the pictures of the tomb of Frederick III. Where a thing stands along a wall is
 * often no more than near its real place.
 */

const OAK: Tint = 'wood:#3b2417', WALNUT: Tint = 'wood:#54321f', DARKWOOD: Tint = 'wood:#2c1b12', IRON: Tint = 'iron:#1d1c1b';
const CARVED: Tint = 'plain:#b3a48f', TOMB: Tint = 'marble:#71483a';
const TAU = Math.PI * 2;
const circle = (n: number, at: (a: number) => V3, a0 = 0, a1 = TAU): V3[] => Array.from({ length: n + 1 }, (_, i) => at(a0 + ((a1 - a0) * i) / n));

// ---------------------------------------------------------------- pulpit

/** Pilgram's pulpit, about 1500: a basket like a flower on a slender foot, four church fathers leaning out of it, a stair winding round the pier */
function pulpit(k: InKit, x: number, d: number) {
  k.one('pulpit', () => {
    k.at(x, 0, AXIS + d, 0, () => {
      const R = 2.42, a0 = 1.12, a1 = -1.75, base = FLOOR, top = 2.62, N = 13;
      const P = (r: number, a: number, y: number): V3 => [Math.cos(a) * r, y, Math.sin(a) * r];
      const h = (u: number) => top + (base - top) * u;
      const A = (u: number) => a0 + (a1 - a0) * u;
      // steps, seen from the side as a zigzag
      for (let i = 0; i < N; i++) {
        const [u, v] = [i / N, (i + 1) / N], y = h(u), y1 = h(v);
        for (let q = 0; q < 2; q++) {
          const [a, b] = [A(u + ((v - u) * q) / 2), A(u + ((v - u) * (q + 1)) / 2)];
          k.quad(CARVED, P(1.1, a, y), P(R, a, y), P(R, b, y), P(1.1, b, y));
          k.quad(CARVED, P(R, a, y - 0.42), P(R, b, y - 0.42), P(R, b, y), P(R, a, y));
        }
        k.quad(CARVED, P(1.1, A(v), y1), P(R, A(v), y1), P(R, A(v), y), P(1.1, A(v), y));
        k.fine(() => k.tube(CARVED, [P(R + 0.03, A(u), y + 0.01), P(R + 0.03, A(v), y + 0.01), P(R + 0.03, A(v), y1 + 0.01)], 0.032, 6));
      }
      // underside, hollowed by small vaults
      k.net(CARVED, 6, 36, (i, j) => { const u = j / 36, r = 1.05 + ((R - 1.05) * i) / 6; return P(r, A(u), Math.max(FLOOR - 0.02, h(u) - 0.42 - 0.34 * Math.sin((i / 6) * Math.PI) ** 0.5 * (0.6 + 0.4 * Math.cos(u * 25)))); }, true);
      // balustrade: wheels of three and four bladders rolling down the stair
      const wheel = R;
      const Q = (s: number, v: number, out = 0): V3 => { const u = s / ((a0 - a1) * R); return P(wheel + out, A(u), h(u) + v); };
      const long = (a0 - a1) * R;
      for (const [v, r] of [[0.13, 0.055], [1.02, 0.075], [0.2, 0.03], [0.93, 0.03]]) k.tube(CARVED, Array.from({ length: 41 }, (_, i) => Q((i / 40) * long, v)), r, 8);
      const n = 8;
      k.either(() => {
        for (let i = 0; i < n; i++) {
          const c = ((i + 0.5) * long) / n, r = 0.35, m = 0.565, legs = i % 2 ? 4 : 3;
          const at = (e: number, a: number): V3 => Q(c + Math.cos(a) * e * 1.02, m + Math.sin(a) * e);
          k.tube(CARVED, circle(30, (a) => at(r, a)), 0.034, 6);
          for (let q = 0; q < legs; q++) {
            const t = (q * TAU) / legs + i * 0.5;
            k.tube(CARVED, Array.from({ length: 10 }, (_, e) => at((r * e) / 9, t + 1.5 * Math.sin((e / 9) * Math.PI) * 0.62)), 0.026, 6);
            k.tube(CARVED, Array.from({ length: 8 }, (_, e) => at(r * (0.5 + 0.13 * Math.cos((e / 7) * TAU)), t + 0.72 + 0.3 * Math.sin((e / 7) * TAU))), 0.015, 5);
          }
          for (const e of [-1, 1]) k.tube(CARVED, [Q(c + (e * long) / n / 2, 0.2), Q(c + ((e * long) / n / 2) * 0.86, 0.565), Q(c + (e * long) / n / 2, 0.93)], 0.018, 5);
        }
        // toads and lizards creep along the rail
        for (let i = 0; i < 9; i++) { const s = ((i + 0.4) * long) / 9; const c = Q(s, 1.12); k.ball(CARVED, c, [0.055, 0.035, 0.05], 8); k.ball(CARVED, Q(s - 0.07, 1.13), 0.028, 6); for (const [e, o] of [[-0.05, 0.06], [0.05, 0.06], [-0.05, -0.06], [0.05, -0.06]]) k.limb(CARVED, c, Q(s + e, 1.09, o), 0.014, 0.01, 4); }
      }, () => { for (let i = 0; i < n; i++) { const c = ((i + 0.5) * long) / n; k.tube(CARVED, circle(10, (a) => Q(c + Math.cos(a) * 0.35, 0.565 + Math.sin(a) * 0.35)), 0.04, 4); k.tube(CARVED, [Q(c - 0.35, 0.565), Q(c + 0.35, 0.565)], 0.03, 3); k.tube(CARVED, [Q(c, 0.2), Q(c, 0.93)], 0.03, 3); } });
      // wall under the stair on the inner side, and the man at the window
      k.at(...P(R - 0.1, -0.1, 0), Math.PI / 2 + 0.1, () => {
        k.box(CARVED, -0.55, 0.55, FLOOR, 1.36, -0.9, 0);
        k.sheet('plain:#4d443a', [[-0.24, 0.62], [0.24, 0.62], [0.24, 1.2], [-0.24, 1.2]], [], 0.006);
        k.bars(CARVED, [{ p: [[-0.27, 0.58], [0.27, 0.58], [0.27, 1.24], [-0.27, 1.24], [-0.27, 0.58]], w: 0.08, d: 0.1 }], 0, 0, 0);
        k.stand('dom-kopf-jung', 0, 0.84, 0.06, 0.3, 0.2, CARVED, 0, { back: 0.05, wide: 0.17 });
        k.fine(() => { k.ball(CARVED, [0, 0.76, 0.06], [0.17, 0.12, 0.1], 10); k.limb(CARVED, [-0.16, 0.76, 0.08], [0.02, 0.66, 0.16], 0.05, 0.035); k.limb(CARVED, [0.16, 0.76, 0.08], [0.06, 0.67, 0.17], 0.05, 0.035); });
      });
      // the basket
      const c = P(2.35, 1.72, 0), y = 2.62, r = 0.98;
      k.at(c[0], 0, c[2], 0, () => {
        const T = 1.18, sides = 8;
        k.lathe(CARVED, [[0.3, 1.5], [0.42, 1.72], [0.7, 2.1], [0.95, 2.42], [1.05, 2.54], [1.08, 2.62], [1.0, 2.66]], 0, 0, sides, [1, 1], Math.PI / 8);
        k.deck(CARVED, Array.from({ length: 8 }, (_, i): V2 => [Math.cos((i + 0.5) * 0.785) * r, Math.sin((i + 0.5) * 0.785) * r]), y);
        const fathers = ['dom-heilige-bischof', 'schotten-gregor', 'franz-hieronymus', 'dom-heilige-moench'];
        for (let i = 0; i < sides; i++) {
          const a = (i * TAU) / sides, w = r * 0.414;
          // the way in from the stair is open
          if (Math.abs(((a + 0.35 + TAU) % TAU) - TAU / 2 - Math.PI * 0.5 + Math.PI * 1.02) < 0.3) continue;
          k.at(Math.cos(a) * r * 0.92, 0, Math.sin(a) * r * 0.92, Math.PI / 2 - a, () => {
            const front = i >= 1 && i <= 4;
            k.box(CARVED, -w, w, y, y + 0.16, -0.06, 0.06);
            k.box(CARVED, -w, w, y + T - 0.12, y + T, -0.09, 0.09);
            k.mould(CARVED, [[-w - 0.05, 0.02], [w + 0.05, 0.02]], [[0, y + T - 0.18], [0.09, y + T - 0.12], [0.11, y + T - 0.04], [0.11, y + T], [0, y + T + 0.02]]);
            k.mould(CARVED, [[-w - 0.05, 0.02], [w + 0.05, 0.02]], [[0, y - 0.1], [0.08, y - 0.04], [0.12, y + 0.06], [0.1, y + 0.14], [0, y + 0.18]]);
            k.box('plain:#6b6053', -w, w, y + 0.1, y + T - 0.1, -0.07, -0.05);
            k.box(CARVED, -w, w, y + 0.12, y + 0.36, -0.05, 0.1);
            if (front) {
              k.stand(fathers[i - 1], 0, y - 0.93, 0.14, 1.98, (i - 2.5) * 0.12, CARVED, 1.24, { wide: 0.33 });
              k.mould(CARVED, [[-w - 0.02, 0.1], [-w * 0.86, 0.3], [w * 0.86, 0.3], [w + 0.02, 0.1]], [[-0.16, y + 0.12], [-0.04, y + 0.2], [0.0, y + 0.29], [0.04, y + 0.31], [0.04, y + 0.36], [-0.3, y + 0.38]]);
              crest(k, CARVED, 0, y + T - 0.08, 0.1, w * 0.86, 0.2, 0.03);
            } else k.fine(() => k.bars(CARVED, [{ p: outline({ x: 0, y: y + 0.5, w: w * 1.4, h: 0.5, top: 'gothic' }), w: 0.05, d: 0.06 }], 0, 0, -0.04));
            // garland of tracery hanging below
            k.either(() => {
              for (let q = 0; q < 3; q++) k.tube(CARVED, Array.from({ length: 15 }, (_, e): V3 => { const t = (e / 14) * 2 - 1; return [t * w * (1 - q * 0.22), y - 0.12 - q * 0.05 - (0.62 - q * 0.15) * (1 - t * t), 0.06 - 0.3 * (1 - t * t)]; }), 0.027 - q * 0.004, 6);
              for (const s of [-1, 1]) for (let q = 0; q < 3; q++) k.tube(CARVED, Array.from({ length: 11 }, (_, e): V3 => { const g = (e / 10) * TAU * 0.86; return [s * w * (0.62 - q * 0.22) + Math.cos(g) * 0.08, y - 0.32 - q * 0.12 + Math.sin(g) * 0.08, -0.02 - q * 0.08]; }), 0.014, 5);
              for (const s of [-1, 0, 1]) k.at(s * w, y - 0.12 - (s ? 0 : 0.62), s ? 0.05 : -0.22, 0, () => k.bud(CARVED, 0, 0, 0, 0.16));
            }, () => k.tube(CARVED, [[-w, y - 0.12, 0.06], [0, y - 0.7, -0.24], [w, y - 0.12, 0.06]], 0.04, 4));
          });
          const e = a + TAU / 16;
          k.at(Math.cos(e) * r * 1.02, 0, Math.sin(e) * r * 1.02, Math.PI / 2 - e, () => {
            k.lathe(CARVED, [[0.07, y - 0.16], [0.09, y - 0.05], [0.05, y + 0.02], [0.045, y + T], [0.075, y + T + 0.03], [0.03, y + T + 0.1]], 0, 0, 8);
            k.stand(i % 2 ? 'dom-heilige-buch' : 'dom-heilige-schwert', 0, y + 0.36, 0.09, 0.42, 0, CARVED, 0, { back: 0.035 });
            k.fine(() => { k.pinnacle(CARVED, 0, y + 0.82, 0.08, 0.34, 0.05, 0, 4, 0.3); k.bud(CARVED, 0, y + 0.3, 0.05, 0.12); });
          });
        }
        // foot: bundle of slim piers with saints under canopies
        k.lathe(CARVED, [[0.62, FLOOR], [0.62, 0.42], [0.52, 0.5], [0.5, 0.72], [0.4, 0.78], [0.27, 0.86], [0.24, 1.6], [0.36, 1.78]], 0, 0, 12);
        k.ring(6, 0.34, () => { k.lathe(CARVED, [[0.09, 0.7], [0.05, 0.8], [0.045, 1.7], [0.08, 1.86], [0.12, 2.1]], 0, 0, 7); });
        k.ring(6, 0.36, (i) => { k.stand(['dom-heilige-buch', 'dom-heilige-heilige', 'dom-heilige-koenig'][i % 3], 0, 0.86, 0.02, 0.5, 0, CARVED); k.fine(() => k.pinnacle(CARVED, 0, 1.4, 0.02, 0.5, 0.1, 0, 4, 0.2)); }, Math.PI / 6);
      });
      k.light([c[0] + 1.6, 6.6, c[2] + 4.4], [1, 0.86, 0.68], 90, [c[0], 2.7, c[2]], 0.93);
      // black railing round it
      const ring: V2[] = Array.from({ length: 11 }, (_, i): V2 => { const a = -2.5 + (i * 5.3) / 10; const q = i > 6 ? 3.72 : 3.45; return [Math.cos(a) * q, Math.sin(a) * q]; });
      for (let i = 0; i + 1 < ring.length; i++) rail(k, ring[i], ring[i + 1], 1.12);
      k.solid(ring);
    });
  });
}
/** wrought-iron railing with scrolls between two points of the plan */
function rail(k: InKit, a: V2, b: V2, h: number, spikes = false) {
  k.one('rail', () => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    k.at((a[0] + b[0]) / 2, FLOOR, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => {
      for (const s of [-1, 1]) { k.box(IRON, (s * l) / 2 - 0.018, (s * l) / 2 + 0.018, 0, h + 0.05, -0.018, 0.018); k.ball(IRON, [(s * l) / 2, h + 0.08, 0], 0.035, 7); }
      k.box(IRON, -l / 2, l / 2, h - 0.03, h, -0.022, 0.022);
      for (const v of [0.12, h * 0.82]) k.box(IRON, -l / 2, l / 2, v, v + 0.02, -0.01, 0.01);
      const n = Math.max(2, Math.round(l / 0.36)), w = l / n;
      k.either(() => {
        for (let i = 0; i < n; i++) {
          const c = -l / 2 + (i + 0.5) * w;
          if (i) k.box(IRON, c - w / 2 - 0.007, c - w / 2 + 0.007, 0.12, h, -0.007, 0.007);
          for (const s of [-1, 1]) for (const v of [-1, 1]) k.tube(IRON, Array.from({ length: 15 }, (_, q): V3 => { const t = (q / 14) * 4.4, r = w * 0.24 * (1 - 0.62 * (q / 14)); return [c + s * (w * 0.23 - Math.cos(t) * r * 0.9), h * 0.47 + v * (0.07 + w * 0.3 + Math.sin(t) * r * 1.1) , 0]; }), 0.0065, 4);
          k.tube(IRON, circle(20, (t) => [c + Math.cos(t) * w * 0.17, h * 0.47 + Math.sin(t) * w * 0.17, 0]), 0.006, 4);
          for (const s of [-1, 1]) k.tube(IRON, circle(8, (t) => [c + s * w * 0.25 + Math.cos(t) * 0.05, h * 0.9 + Math.sin(t) * 0.05, 0]), 0.005, 4);
          if (spikes) k.lathe(IRON, [[0.012, h], [0.018, h + 0.06], [0.0, h + 0.18]], c, 0, 5);
        }
      }, () => { if (k.which === 'mid') for (let i = 0; i < n; i++) k.quad(IRON, [-l / 2 + (i + 0.4) * w, 0.12, 0], [-l / 2 + (i + 0.6) * w, 0.12, 0], [-l / 2 + (i + 0.6) * w, h, 0], [-l / 2 + (i + 0.4) * w, h, 0]); });
    });
  });
}
/** tall grille between two points, bars and a crest of scrolls and flowers */
function grille(k: InKit, a: V2, b: V2, h: number, block = true) {
  k.one('grille', () => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    k.at((a[0] + b[0]) / 2, FLOOR, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => {
      for (const s of [-1, 1]) k.box(IRON, (s * l) / 2 - 0.03, (s * l) / 2 + 0.03, 0, h + 0.1, -0.03, 0.03);
      for (const v of [0.1, 0.95, h - 0.25, h]) k.box(IRON, -l / 2, l / 2, v, v + 0.035, -0.016, 0.016);
      const n = Math.max(2, Math.round(l / 0.13)), w = l / n;
      k.either(() => {
        for (let i = 1; i < n; i++) { k.box(IRON, -l / 2 + i * w - 0.008, -l / 2 + i * w + 0.008, 0.05, h, -0.008, 0.008); k.lathe(IRON, [[0.008, h], [0.02, h + 0.05], [0, h + 0.16]], -l / 2 + i * w, 0, 5); }
        const m = Math.max(1, Math.round(l / 0.42)), g = l / m;
        for (let i = 0; i < m; i++) {
          const c = -l / 2 + (i + 0.5) * g;
          for (const s of [-1, 1]) {
            k.tube(IRON, Array.from({ length: 15 }, (_, q): V3 => { const t = (q / 14) * 5, r = g * 0.24 * (1 - 0.6 * (q / 14)); return [c + s * (g * 0.24 - Math.cos(t) * r), h + 0.15 + Math.sin(t) * r + 0.06, 0]; }), 0.009, 4);
            k.tube(IRON, circle(18, (t) => [c + s * g * 0.24 + Math.cos(t) * 0.07, h - 0.11 + Math.sin(t) * 0.07, 0]), 0.007, 4);
          }
          k.at(c, h + 0.28, 0, 0, () => k.finial(IRON, 0, 0, 0, 0.22));
        }
      }, () => { const m = k.which === 'mid' ? n / 2 : n / 6; for (let i = 0.5; i < m; i++) { const x = -l / 2 + (i * l) / m; k.quad(IRON, [x - 0.012, 0, 0], [x + 0.012, 0, 0], [x + 0.012, h, 0], [x - 0.012, h, 0]); k.quad(IRON, [x + 0.012, 0, 0], [x - 0.012, 0, 0], [x - 0.012, h, 0], [x + 0.012, h, 0]); } });
      if (block) k.block(-l / 2, l / 2, -0.08, 0.08);
    });
  });
}

// ---------------------------------------------------------------- organs

/** pipe of tin with its mouth, h tall */
function pipe(k: InKit, x: number, y: number, z: number, r: number, h: number, t: Tint) {
  k.either(() => {
    k.lathe(t, [[r * 0.25, y], [r * 0.9, y + r * 4], [r, y + r * 4.4], [r, y + h], [r * 0.8, y + h], [r * 0.8, y + h - 0.05]], x, z, Math.min(14, 8 + Math.round(r * 60)));
    k.slab('iron:#15130f', [[x - r * 0.55, y + r * 4.5], [x + r * 0.55, y + r * 4.5], [x + r * 0.45, y + r * 5.2], [x - r * 0.45, y + r * 5.2]], z + r * 0.72, z + r * 0.98);
    k.slab(t, [[x - r * 0.62, y + r * 5.15], [x + r * 0.62, y + r * 5.15], [x, y + r * 7.6]], z + r * 0.7, z + r * 1.05);
  }, () => k.lathe(t, [[r * 0.3, y], [r, y + r * 4], [r, y + h]], x, z, k.which === 'mid' ? 6 : 4));
}
/** great organ on the west gallery: dark pipes rising to both sides of the window, a wooden case under them, the small one on the parapet */
function organ(k: InKit) {
  k.one('organ', () => {
    const deck = 8.6, TIN: Tint = 'silver:#5d5e60', BRIGHT: Tint = 'silver:#8d8f92';
    k.at(-26.6, 0, AXIS, Math.PI / 2, () => {
      k.box(WALNUT, -4.9, 4.9, deck, deck + 2.5, -1.4, 0.35);
      k.mould(WALNUT, [[-4.9, 0.35], [4.9, 0.35]], [[0, deck + 2.2], [0.08, deck + 2.3], [0.14, deck + 2.45], [0.14, deck + 2.55], [0, deck + 2.58]]);
      k.fine(() => { for (let i = 0; i < 14; i++) k.bars(OAK, [{ p: [[-4.75 + i * 0.68, deck + 0.3], [-4.18 + i * 0.68, deck + 0.3], [-4.18 + i * 0.68, deck + 1.95], [-4.75 + i * 0.68, deck + 1.95], [-4.75 + i * 0.68, deck + 0.3]], w: 0.06, d: 0.05 }], 0, 0, 0.35); });
      // flats of pipes; the tall ones stand outside
      const n = 46;
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1)) * 2 - 1, a = Math.abs(u), step = Math.floor(a * 6) / 6, h = 1.7 + step ** 1.4 * 7.3 + ((a * 6) % 1) * -0.55 + 0.3;
        pipe(k, u * 4.72, deck + 2.58, 0.06 + 0.1 * (i % 2), 0.055 + step * 0.045, h, i % 2 ? TIN : BRIGHT);
        if (i % 2) pipe(k, u * 4.6, deck + 2.58, -0.7, 0.07 + step * 0.04, h + 1.1, TIN);
      }
      // trumpets pointing into the nave
      for (let i = 0; i < 17; i++) { const x = -2.6 + i * 0.325; k.at(x, deck + 2.36, 0.4, 0, () => { k.limb(BRIGHT, [0, 0, -0.1], [0, 0.03 + 0.02 * Math.abs(i - 8), 1.0 + 0.05 * (8 - Math.abs(i - 8))], 0.014, 0.05, 9); }); }
    });
    k.at(-20.62, 0, AXIS, Math.PI / 2, () => {
      k.box(WALNUT, -1.35, 1.35, deck + 0.15, deck + 1.55, -0.85, 0.55);
      k.box(OAK, -1.45, 1.45, deck + 1.5, deck + 1.62, -0.9, 0.62);
      for (let i = 0; i < 25; i++) { const u = (i / 24) * 2 - 1; pipe(k, u * 1.26, deck + 1.62, 0.4 - 0.12 * Math.abs(u), 0.036, 2.7 - 1.7 * Math.abs(u) ** 0.8 + 0.1 * (i % 2), i % 2 ? TIN : BRIGHT); }
      for (const s of [-1, 1]) k.box(WALNUT, s * 1.36, s * 1.46, deck + 1.6, deck + 2.8, -0.5, 0.5);
    });
    for (const s of [-1, 1]) k.light([-21.2, deck + 1.9, AXIS + s * 3.6], WARM, 26);
  });
}
/** Pilgram's organ foot of 1513: ribs growing out of a window with his portrait, a balcony on them */
function organFoot(k: InKit, x: number) {
  k.one('organ foot', () => {
    against(k, -1, WALL, () => k.at(x, 0, 0.04, 0, () => {
      const y = 5.1, top = 8.6, R = 1.75, n = 5;
      const plan = Array.from({ length: n + 1 }, (_, i): V2 => { const a = Math.PI - (i / n) * Math.PI; return [Math.cos(a) * R * 1.12, Math.max(0, Math.sin(a)) * R]; });
      const rib = (a: V2, b: number) => Array.from({ length: 13 }, (_, i): V3 => { const u = i / 12, e = u ** 1.9; return [a[0] * (0.12 + 0.88 * e) + Math.sin(u * Math.PI) * b, y + 0.35 + (top - y - 0.35) * u ** 0.72, 0.12 + a[1] * e]; });
      plan.forEach((p, i) => { k.tube(CARVED, rib(p, 0), 0.07, 8); if (i < n) for (const s of [-1, 1]) k.fine(() => k.tube(CARVED, rib([(p[0] + plan[i + 1][0]) / 2, (p[1] + plan[i + 1][1]) / 2], s * 0.22), 0.045, 6)); });
      k.net(DEEPER, 12, 14, (i, j) => { const q = (j / 14) * n, m = Math.min(n - 1, Math.floor(q)), f = q - m; const p: V2 = [plan[m][0] + (plan[m + 1][0] - plan[m][0]) * f, plan[m][1] + (plan[m + 1][1] - plan[m][1]) * f]; const v = rib(p, 0)[i]; return [v[0] * 0.95, v[1] + 0.03, v[2] * 0.95 - 0.04]; }, false);
      k.mould(CARVED, plan, [[-0.06, top - 0.14], [0.06, top - 0.1], [0.12, top], [0.12, top + 0.1], [0.02, top + 0.16]]);
      k.deck(CARVED, plan, top + 0.05);
      k.edges(plan, false, (l) => k.parapet(-l / 2, l / 2, top + 0.12, 1.05, 0, CARVED, 0.6));
      // window with the builder, the date under him
      k.box('plain:#574c40', -0.36, 0.36, y - 0.62, y + 0.3, -0.02, 0.03);
      k.bars(CARVED, [{ p: [[-0.38, y - 0.64], [0.38, y - 0.64], [0.38, y + 0.32], [-0.38, y + 0.32], [-0.38, y - 0.64]], w: 0.1, d: 0.2 }], 0, 0, 0);
      k.stand('dom-kopf-baertig', 0, y - 0.56, 0.12, 0.62, 0.1, 'plain:#a08a70', 0, { back: 0.08, wide: 0.3 });
      k.light([2.2, 3.4, 3.6], [1, 0.8, 0.55], 34, [0, 7, 0.6], 0.8);
    }));
  });
}

// ---------------------------------------------------------------- seats

/** oak pew from -hw to hw along x, its front toward +z */
function pew(k: InKit, hw: number, z: number) {
  k.one('pew', () => {
    k.at(0, FLOOR, z, 0, () => {
      const side: V2[] = [[-0.36, 0], [0.42, 0], [0.42, 0.08], [0.3, 0.14], [0.27, 0.45], [0.36, 0.62], [0.32, 0.8], [0.14, 0.84], [-0.02, 0.62], [-0.12, 0.58], [-0.19, 0.95], [-0.27, 1.06], [-0.37, 1.02], [-0.36, 0.9]];
      for (const s of [-1, 1]) k.at(s * hw, 0, 0, -Math.PI / 2, () => {
        k.slab(OAK, side, s > 0 ? -0.06 : 0, s > 0 ? 0 : 0.06, true);
        k.fine(() => k.volute(OAK, -0.02, 0.32, 0.13, s > 0 ? -0.062 : 0.05, s > 0 ? -0.05 : 0.075, 1));
      });
      k.box(WALNUT, -hw, hw, 0.44, 0.475, -0.24, 0.16);
      k.at(0, 0, 0, 0, () => { k.quad(WALNUT, [-hw, 0.5, -0.2], [hw, 0.5, -0.2], [hw, 0.98, -0.29], [-hw, 0.98, -0.29]); k.quad(WALNUT, [hw, 0.1, -0.23], [-hw, 0.1, -0.23], [-hw, 0.98, -0.32], [hw, 0.98, -0.32]); });
      k.box(OAK, -hw, hw, 0.96, 1.0, -0.36, -0.25);
      k.box(OAK, -hw, hw, 0.84, 0.865, -0.56, -0.31);
      k.box(WALNUT, -hw, hw, 0.2, 0.235, -0.72, -0.56);
      k.fine(() => { for (let i = 0; i < 2; i++) if (k.rnd() > 0.35) { const x = -hw + 0.4 + k.rnd() * (2 * hw - 0.8); k.box(k.rnd() > 0.5 ? 'cloth:#5b1f1b' : 'cloth:#23324a', x, x + 0.13, 0.866, 0.892, -0.52, -0.34); } });
    });
  });
}
/** bent plywood chair on black legs */
function chair(k: InKit, x: number, z: number, turn: number) {
  k.one('chair', () => {
    k.at(x, FLOOR, z, turn, () => {
      const W: Tint = 'wood:#7b4a26';
      k.either(() => {
        const row: V2[] = [[0.2, 0.44], [0.12, 0.455], [-0.02, 0.44], [-0.13, 0.45], [-0.19, 0.5], [-0.22, 0.6], [-0.24, 0.74], [-0.25, 0.86]];
        for (const s of [1, -1]) k.net(W, row.length - 1, 4, (i, j) => { const u = j / 2 - 1, b = i > 5 ? 0.2 : 0.21 - (i === 4 ? 0.03 : 0); return [u * b, row[i][1] + (i > 5 ? -0.03 * u * u : 0) - (s < 0 ? 0.012 : 0), row[i][0] + (i > 3 ? 0.03 * u * u : 0) + (s < 0 && i > 3 ? -0.012 : 0)]; }, s > 0);
        for (const s of [-1, 1]) k.tube(IRON, [[s * 0.2, 0, 0.2], [s * 0.18, 0.43, 0.15], [s * 0.18, 0.43, -0.12], [s * 0.2, 0, -0.24]], 0.01, 6);
        k.tube(IRON, [[-0.18, 0.42, 0.1], [0.18, 0.42, 0.1]], 0.008, 5);
      }, () => {
        k.quad(W, [-0.2, 0.44, 0.2], [0.2, 0.44, 0.2], [0.2, 0.46, -0.18], [-0.2, 0.46, -0.18]);
        k.quad(W, [-0.2, 0.48, -0.19], [0.2, 0.48, -0.19], [0.2, 0.86, -0.25], [-0.2, 0.86, -0.25]);
        k.quad(W, [0.2, 0.48, -0.2], [-0.2, 0.48, -0.2], [-0.2, 0.86, -0.26], [0.2, 0.86, -0.26]);
        if (k.which === 'mid') for (const s of [-1, 1]) for (const v of [-0.22, 0.18]) k.limb(IRON, [s * 0.19, 0, v], [s * 0.18, 0.44, v * 0.8], 0.012, 0.012, 3);
      });
    });
  });
}
/** carved stalls of the choir: a high back with busts on it, desks before both rows */
function stalls(k: InKit, x0: number, x1: number, s: number, y: number) {
  k.one('stalls', () => {
    k.at((x0 + x1) / 2, y, AXIS + s * 4.2, s > 0 ? Math.PI : 0, () => {
      const hw = (x1 - x0) / 2, n = Math.round((x1 - x0) / 0.86), w = (2 * hw) / n;
      k.box(DARKWOOD, -hw, hw, 0, 0.42, -0.42, 1.0);
      k.box(DARKWOOD, -hw, hw, 0, 0.18, 1.0, 2.5);
      k.box(OAK, -hw, hw, 0.42, 3.9, -0.42, -0.3);
      k.mould(OAK, [[-hw, -0.42], [-hw, -0.3], [hw, -0.3], [hw, -0.42]], [[0, 3.5], [0.1, 3.56], [0.12, 3.7], [0.3, 3.82], [0.34, 3.95], [0.38, 4.0], [0, 4.02]]);
      k.mould(OAK, [[-hw, -0.3], [hw, -0.3]], [[0, 1.68], [0.08, 1.74], [0.12, 1.86], [0, 1.9]]);
      for (const [floor, z, back] of [[0.42, -0.28, true], [0.18, 1.02, false]] as Array<[number, number, boolean]>) {
        for (let i = 0; i <= n; i++) {
          const x = -hw + i * w;
          k.at(x, floor, z, -Math.PI / 2, () => k.slab(OAK, [[0, 0], [0.5, 0], [0.46, 0.3], [0.38, 0.55], [0.52, 0.72], [0.5, 0.86], [0.36, 0.95], [0.1, 0.98], [0, 1.15]], -0.035, 0.035, true));
          if (back) {
            k.pilaster(WALNUT, x, 1.9, 3.52, 0.17, -0.3, 0.1, 'corinth', OAK);
            k.lathe(OAK, [[0.15, 3.99], [0.17, 4.02], [0.11, 4.08], [0.13, 4.14], [0.01, 4.145]], x, -0.17, 10);
            k.stand(['king', 'cleric', 'zuccone', 'virgin', 'veil', 'diadem'][(i * 5 + (s > 0 ? 2 : 0)) % 6], x, 4.14, -0.17, 0.46, 0, WALNUT, 0, { wide: 0.2 });
          }
        }
        for (let i = 0; i < n; i++) {
          const c = -hw + (i + 0.5) * w;
          k.box(WALNUT, c - w / 2 + 0.04, c + w / 2 - 0.04, floor + 0.42, floor + 0.46, z + 0.04, z + 0.44);
          k.box(WALNUT, c - w / 2, c + w / 2, floor, floor + 1.12, z, z + 0.05);
          if (back) {
            k.bars(WALNUT, [{ p: [...outline({ x: c, y: 2.02, w: w * 0.52, h: 1.3, top: 'round' }), [c - w * 0.26, 2.02]], w: 0.06, d: 0.07 }], 0, 0, -0.3);
            k.stand((i + (s > 0 ? 1 : 0)) % 2 ? 'prophet' : 'scroll', c, 2.04, -0.3, 1.1, 0, WALNUT, 0, { back: 0.02 });
            k.fine(() => k.leaf(WALNUT, c, 3.36, -0.28, 0.3, 0.16, 0.06));
          }
        }
      }
      // desks, carved fronts
      for (const [floor, z] of [[0.18, 0.72], [0, 2.3]]) {
        k.box(OAK, -hw, hw, floor, floor + (z < 1 ? 1.22 : 1.02), z, z + 0.08);
        k.quad(WALNUT, [-hw, floor + (z < 1 ? 1.2 : 1.0), z + 0.12], [hw, floor + (z < 1 ? 1.2 : 1.0), z + 0.12], [hw, floor + (z < 1 ? 1.3 : 1.1), z - 0.22], [-hw, floor + (z < 1 ? 1.3 : 1.1), z - 0.22]);
        for (let i = 0; i < n; i++) k.bars(WALNUT, [{ p: [[-hw + i * w + 0.08, floor + 0.2], [-hw + (i + 1) * w - 0.08, floor + 0.2], [-hw + (i + 1) * w - 0.08, floor + 0.86], [-hw + i * w + 0.08, floor + 0.86], [-hw + i * w + 0.08, floor + 0.2]], w: 0.06, d: 0.05 }], 0, 0, z + 0.08);
      }
      for (let i = 1; i < 8; i += 2) k.light([-hw + (i * 2 * hw) / 8, 2.0, 0.6], WARM, 4);
      k.block(-hw, hw, -0.5, 2.45);
    });
  });
}

// ---------------------------------------------------------------- lamps

/** brass chandelier: a great ball at the foot, arms in three tiers, an eagle on top; the steel rope from the vault has gilt balls on it */
function chandelier(k: InKit, x: number, d: number, y: number, top: number, s = 1, arms = 8) {
  k.one('chandelier', () => {
    k.at(x, y, AXIS + d, 0, () => {
      k.limb('iron:#77726a', [0, 1.62 * s, 0], [0, top - y, 0], 0.009, 0.009, 7);
      for (let i = 1; i < 4; i++) k.ball(BRASS, [0, 1.62 * s + ((top - y - 1.62 * s) * i) / 4, 0], 0.075, 14);
      k.lathe(BRASS, [[0.001, -0.5], [0.028, -0.485], [0.034, -0.46], [0.016, -0.43], [0.03, -0.41], [0.06, -0.395], [0.03, -0.37], [0.1, -0.345], [0.175, -0.28], [0.21, -0.19], [0.21, -0.13], [0.175, -0.04], [0.1, 0.025], [0.045, 0.045], [0.04, 0.07], [0.075, 0.09], [0.085, 0.115], [0.085, 0.2], [0.07, 0.22], [0.035, 0.25], [0.03, 0.3], [0.07, 0.36], [0.085, 0.42], [0.07, 0.48], [0.035, 0.52], [0.075, 0.55], [0.08, 0.58], [0.08, 0.65], [0.065, 0.67], [0.03, 0.7], [0.06, 0.77], [0.07, 0.83], [0.05, 0.9], [0.06, 0.93], [0.062, 1.0], [0.03, 1.03], [0.05, 1.1], [0.055, 1.14], [0.03, 1.19], [0.065, 1.21], [0.02, 1.24]].map(([r, h]): V2 => [r * s, h * s]), 0, 0, 28);
      // the eagle, wings open
      k.at(0, 1.24 * s, 0, 0, () => {
        k.ball(BRASS, [0, 0.13, 0], [0.05, 0.1, 0.045], 12); k.ball(BRASS, [0, 0.25, 0.01], [0.028, 0.034, 0.034], 10); k.limb(BRASS, [0, 0.245, 0.03], [0, 0.228, 0.072], 0.011, 0.002, 6);
        for (const e of [-1, 1]) {
          for (let i = 0; i < 7; i++) k.limb(BRASS, [e * 0.035, 0.18 - i * 0.012, -0.005], [e * (0.2 - i * 0.017), 0.36 - i * 0.052, -0.02], 0.016, 0.006, 6);
          k.limb(BRASS, [e * 0.02, 0.06, 0.01], [e * 0.03, 0, 0.02], 0.014, 0.008, 6);
          for (let i = 0; i < 3; i++) k.limb(BRASS, [0, 0.05, -0.02], [e * i * 0.022, -0.05, -0.05], 0.014, 0.008, 6);
        }
        k.tube(BRASS, circle(16, (a) => [Math.cos(a) * 0.04, 0.35 + Math.sin(a) * 0.04, 0]), 0.008, 6);
        k.limb(BRASS, [0, 0.27, 0], [0, 0.31, 0], 0.008);
        k.limb(BRASS, [0, 0.38, 0], [0, 0.42, 0], 0.01);
      }, s);
      for (const [n, h, r, turn] of [[arms, 0.16, 0.86, 0], [arms, 0.615, 0.66, Math.PI / arms], [Math.max(5, arms - 3), 0.965, 0.44, 0.3]]) k.ring(n, 0, () => {
        // a swung S: down from the stem, out, up to the pan, its beginning rolled in
        const p = (u: number): V3 => [0, (h - 0.17 * Math.sin(u * Math.PI * 1.18) * (0.6 + 0.4 * r) + 0.13 * u ** 2.4) * s, (0.07 + r * (u - 0.07 * Math.sin(u * Math.PI * 2))) * s];
        const curl = (c: V3, q: number, from: number, turns: number, w: number) => k.tube(BRASS, Array.from({ length: 22 }, (_, i): V3 => { const u = i / 21, e = from + u * turns; return [0, c[1] + Math.sin(e) * q * (1 - 0.75 * u) * s, c[2] + Math.cos(e) * q * (1 - 0.75 * u) * s]; }), w * s, 7);
        k.tube(BRASS, Array.from({ length: 25 }, (_, i) => p(i / 24)), 0.0125 * s, 9);
        const a = p(0.36), b = p(0.72), e = p(1);
        curl([0, a[1] + 0.074 * s, a[2]], 0.074, -Math.PI / 2, -6.2, 0.0085);
        curl([0, b[1] - 0.05 * s, b[2] + 0.004 * s], 0.05, Math.PI / 2, -6, 0.007);
        k.ball(BRASS, p(0.52), 0.021 * s, 10);
        k.lathe(BRASS, [[0.001, -0.05], [0.014, -0.045], [0.009, -0.03], [0.016, -0.02], [0.03, -0.005], [0.074, 0.012], [0.086, 0.028], [0.084, 0.032], [0.03, 0.02], [0.016, 0.03], [0.018, 0.045], [0.026, 0.05], [0.026, 0.085], [0.019, 0.09]].map(([q, v]): V2 => [q * s, e[1] + v * s]), 0, e[2], 18);
        k.lathe(WAX, [[0.0155 * s, e[1] + 0.07 * s], [0.0155 * s, e[1] + 0.29 * s], [0.004, e[1] + 0.296 * s]], 0, e[2], 10);
        k.flame(0, e[1] + 0.296 * s, e[2], 0.066);
      }, turn);
      k.light([0, 0.62 * s, 0], WARM, 46 * s);
    });
  });
}
/** wrought wreath of iron leaves with tall candles in two rings round a gilt ball, over the crossing of the choir */
function wreath(k: InKit, x: number, d: number, y: number, top: number) {
  k.one('wreath', () => k.at(x, y, AXIS + d, 0, () => {
    k.limb(IRON, [0, 0.2, 0], [0, top - y, 0], 0.02, 0.02, 8);
    for (let i = 1; i < 6; i++) k.ball('gilt:#c08c3a', [0, 1.9 + i * 0.9, 0], 0.07, 12);
    k.ball('gilt:#b98435', [0, -0.35, 0], 0.4, 36);
    k.lathe(IRON, [[0.001, -0.95], [0.03, -0.92], [0.02, -0.85], [0.06, -0.8], [0.05, -0.74]], 0, 0, 14);
    for (const [R, h, n] of [[1.3, 0.3, 12], [0.78, 1.35, 8]]) {
      k.tube(IRON, circle(48, (a) => [Math.cos(a) * R, h, Math.sin(a) * R]), 0.026, 9);
      k.tube(IRON, circle(48, (a) => [Math.cos(a) * R * 0.97, h + 0.14 + 0.03 * Math.sin(a * n * 2), Math.sin(a) * R * 0.97]), 0.014, 7);
      k.ring(4, 0, () => { k.tube(IRON, Array.from({ length: 14 }, (_, i): V3 => { const u = i / 13; return [0, h + 0.5 * (1 - u) ** 2, u * R]; }), 0.018, 7); });
      k.ring(n, R, () => {
        k.fine(() => { for (const e of [-1, 0, 1]) k.at(e * 0.1, h - 0.03, 0.015, e * 0.35, () => { k.at(0, 0, 0, 0, () => k.leaf(IRON, 0, 0, 0, 0.32, 0.4, 0.3), 0.55); k.at(0, 0.02, 0, 0, () => k.leaf(IRON, 0, -0.38, 0, 0.3, 0.36, 0.2), 0.5); }); });
        k.tube(IRON, Array.from({ length: 16 }, (_, i): V3 => { const u = i / 15; return [0, h + 0.02 - 0.2 * Math.sin(u * 3), u * 0.26]; }), 0.012, 7);
        k.lathe(IRON, [[0.01, h - 0.04], [0.07, h - 0.01], [0.085, h + 0.03], [0.03, h + 0.03], [0.03, h + 0.1]], 0, 0.26, 14);
        k.lathe(WAX, [[0.024, h + 0.06], [0.024, h + 0.68], [0.006, h + 0.69]], 0, 0.26, 12);
      });
    }
  }));
}
/** plain metal lamp of the last century */
function pendant(k: InKit, x: number, d: number, y: number, top: number) {
  k.one('pendant', () => {
    k.at(x, y, AXIS + d, 0, () => {
      k.limb(IRON, [0, 0.5, 0], [0, top - y, 0], 0.006, 0.006, 4);
      k.lathe(SILVER, [[0.13, 0], [0.17, 0.08], [0.17, 0.16], [0.13, 0.17], [0.12, 0.4], [0.05, 0.48], [0.001, 0.5]], 0, 0, 16);
      k.lathe('lamp:#ffe6bd', [[0.001, 0.02], [0.125, 0.021]], 0, 0, 14);
      k.light([0, -0.1, 0], [1, 0.85, 0.66], 60, [0, -5, 0], 0.62);
    });
  });
}
/** rack of small candles that people have lit, h high; about 60 burn */
function votives(k: InKit, x: number, d: number, turn: number, hw = 0.75) {
  k.one('votives', () => {
    k.at(x, FLOOR, AXIS + d, turn, () => {
      for (const s of [-1, 1]) k.box(IRON, s * hw - 0.02, s * hw + 0.02, 0, 0.85, -0.2, 0.2);
      for (let row = 0; row < 4; row++) {
        const y = 0.72 + row * 0.1, z = 0.24 - row * 0.15;
        k.box(IRON, -hw, hw, y, y + 0.018, z - 0.07, z + 0.07);
        const n = Math.round(hw * 22);
        k.either(() => { for (let i = 0; i < n; i++) if (k.rnd() < 0.72) { const c = -hw + ((i + 0.5) * 2 * hw) / n, h = 0.03 + k.rnd() * 0.05; k.lathe(WAX, [[0.018, y + 0.018], [0.018, y + 0.018 + h], [0.001, y + 0.016 + h]], c, z, 7); k.flame(c, y + 0.018 + h, z, 0.036); } },
          () => { for (let i = 0; i < n; i += 2) { const c = -hw + ((i + 0.5) * 2 * hw) / n; k.quad(WAX, [c - 0.03, y + 0.02, z], [c + 0.03, y + 0.02, z], [c + 0.03, y + 0.07, z], [c - 0.03, y + 0.07, z]); } });
      }
      k.box(IRON, -hw, hw, 0.03, 0.06, -0.24, 0.3);
      k.light([0, 1.15, 0.1], [1, 0.6, 0.28], 7);
      k.block(-hw, hw, -0.25, 0.35);
    });
  });
}

// ---------------------------------------------------------------- tombs and tablets

/** tomb of the emperor in speckled red marble inside its balustrade */
function tomb(k: InKit, x: number, d: number) {
  k.one('tomb', () => {
    k.at(x, 0, AXIS + d, 0, () => {
      const [a, b] = [2.95, 1.95];
      k.box('marble:#a98a72', -a - 0.55, a + 0.55, FLOOR - 0.02, 0.5, -b - 0.55, b + 0.55);
      k.box('marble:#a98a72', -a - 0.25, a + 0.25, 0.5, 0.72, -b - 0.25, b + 0.25);
      k.edges([[-a, b], [a, b], [a, -b], [-a, -b]], true, (l) => {
        k.box(TOMB, -l / 2, l / 2, 0.72, 0.94, -0.2, 0.2);
        k.mould(TOMB, [[-l / 2, 0.2], [l / 2, 0.2]], [[0, 0.72], [0.06, 0.74], [0.06, 0.88], [0, 0.94]]);
        const n = Math.max(3, Math.round(l / 0.78)), w = l / n;
        const holes = Array.from({ length: n }, (_, i) => outline({ x: -l / 2 + (i + 0.5) * w, y: 0.94, w: w * 0.7, h: 0.78, top: 'round' }));
        for (const [z, f] of [[0.13, 0], [-0.13, Math.PI]]) k.at(0, 0, z, f, () => k.sheet(TOMB, [[-l / 2, 0.94], [l / 2, 0.94], [l / 2, 1.86], [-l / 2, 1.86]], holes, 0));
        for (const o of holes) k.either(() => { for (let i = 0; i < o.length; i++) { const [p, q] = [o[i], o[(i + 1) % o.length]]; k.quad(TOMB, [...p, -0.13], [...p, 0.13], [...q, 0.13], [...q, -0.13]); } }, () => {});
        k.mould(TOMB, [[-l / 2, 0], [l / 2, 0]], [[0.13, 1.84], [0.2, 1.88], [0.26, 1.96], [0.26, 2.04], [-0.26, 2.04], [-0.26, 1.96], [-0.13, 1.84]]);
        for (let i = 0; i <= n; i++) {
          const c = -l / 2 + i * w;
          k.lathe(TOMB, [[0.1, 0.94], [0.1, 1.0], [0.06, 1.05], [0.055, 1.12]], c, 0.19, 8);
          k.stand(['dom-heilige-buch', 'dom-heilige-koenig', 'dom-heilige-moench', 'dom-heilige-heilige', 'dom-heilige-bischof'][i % 5], c, 1.12, 0.21, 0.56, 0, TOMB, 0, { back: 0.05 });
          crest(k, TOMB, c, 1.7, 0.16, 0.11, 0.12, 0.022);
        }
      });
      // the chest, wider above, with animals and skulls in the hollow and arms round the lid
      const [p, q] = [1.95, 1.05];
      const plan: V2[] = [[-p, q], [p, q], [p, -q], [-p, -q]];
      k.box(TOMB, -p, p, 0.7, 1.7, -q, q);
      k.mould(TOMB, plan, [[0, 1.55], [0.1, 1.62], [0.02, 1.75], [0.04, 1.98], [0.22, 2.1], [0.26, 2.2], [0.2, 2.24], [0.2, 2.72], [0.27, 2.78], [0.29, 2.86], [0.18, 2.92], [0.1, 2.94]], true);
      k.deck(TOMB, plan.map(([u, v]): V2 => [u * 1.06, v * 1.1]), 2.94);
      k.edges(plan, true, (l) => {
        const n = Math.round(l / 0.42);
        for (let i = 0; i < n; i++) {
          const c = -l / 2 + ((i + 0.5) * l) / n;
          k.slab(TOMB, [[c - 0.13, 2.36], [c, 2.29], [c + 0.13, 2.36], [c + 0.13, 2.65], [c - 0.13, 2.65]], 0.2, 0.245);
          k.fine(() => { if (i % 2) k.bars(TOMB, [{ p: [[c, 2.32], [c, 2.63]], w: 0.05, d: 0.03 }, { p: [[c - 0.11, 2.5], [c + 0.11, 2.5]], w: 0.05, d: 0.03 }], 0, 0, 0.24); else k.leaf(TOMB, c, 2.36, 0.24, 0.2, 0.24, 0.03); k.ball(TOMB, [c, 1.86, 0.1], [0.075, 0.08, 0.07], 7); k.limb(TOMB, [c - 0.12, 1.78, 0.1], [c + 0.14, 1.8, 0.13], 0.035, 0.025); });
        }
      });
      // the emperor lying in his robes
      k.at(0, 2.94, 0, 0, () => {
        k.box(TOMB, -1.75, 1.75, 0, 0.07, -0.88, 0.88);
        k.at(-1.62, 0.3, 0, 0, () => { k.either(() => {
          k.ball(TOMB, [0.42, 0.02, 0], [0.17, 0.15, 0.13], 12);
          k.ball(TOMB, [0.16, -0.12, 0], [0.24, 0.12, 0.4], 10);
          for (let i = 0; i < 6; i++) k.ball(TOMB, [0.24, 0.02 + 0.13 * Math.sin((i / 5) * Math.PI), -0.13 + i * 0.052], 0.035, 6);
          k.net(TOMB, 16, 12, (i, j) => { const u = i / 16, v = (j / 12) * 2 - 1; const w = 0.3 + 0.24 * Math.sin(Math.min(1, u * 1.6) * 1.57) - 0.02 * u; return [0.58 + u * 2.3, -0.24 + (0.3 + 0.06 * Math.sin(u * 7)) * Math.sqrt(Math.max(0, 1 - v * v)) + 0.02 * Math.sin(v * 22 + u * 3), v * w]; }, true);
          k.limb(TOMB, [0.9, 0.06, 0.3], [1.35, 0.13, 0.05], 0.08, 0.05); k.limb(TOMB, [0.9, 0.06, -0.3], [1.3, 0.13, -0.05], 0.08, 0.05);
          k.limb(TOMB, [0.7, -0.02, 0.62], [2.7, -0.02, 0.62], 0.025); k.ball(TOMB, [1.5, 0.14, 0], 0.07, 7);
          for (const s of [-1, 1]) k.ball(TOMB, [2.98, 0, s * 0.16], [0.12, 0.16, 0.09], 8);
        }, () => k.box(TOMB, 0.3, 2.9, -0.2, 0.02, -0.4, 0.4)); });
      });
      k.light([3.2, 7, 4.6], [1, 0.82, 0.6], 85, [0, 1.8, 0], 0.86);
      k.block(-a - 0.6, a + 0.6, -b - 0.6, b + 0.6);
    });
  });
}
/** tablet with an inscription in a carved frame against the wall behind z = 0 */
function tablet(k: InKit, pic: Sheet, x: number, y: number, w: number, t: Tint, style: number) {
  k.one('tablet', () => {
    const c = SHEET[pic], h = (w * (c[3] - c[1]) * RATIO) / (c[2] - c[0]);
    k.at(x, y, 0, 0, () => {
      k.box(t, -w / 2 - 0.1, w / 2 + 0.1, -0.1, h + 0.1, -0.12, 0.1);
      k.picture('script:#d8d2c8', -w / 2, w / 2, 0, h, 0.104, c);
      k.bars(t, [{ p: [[-w / 2 - 0.02, -0.02], [w / 2 + 0.02, -0.02], [w / 2 + 0.02, h + 0.02], [-w / 2 - 0.02, h + 0.02], [-w / 2 - 0.02, -0.02]], w: 0.07, d: 0.07 }], 0, 0, 0.1);
      k.mould(t, [[-w / 2 - 0.12, -0.12], [-w / 2 - 0.12, 0.1], [w / 2 + 0.12, 0.1], [w / 2 + 0.12, -0.12]], [[0, h + 0.1], [0.05, h + 0.13], [0.07, h + 0.18], [0.13, h + 0.22], [0.13, h + 0.27], [0, h + 0.3]]);
      k.mould(t, [[-w / 2 - 0.12, -0.12], [-w / 2 - 0.12, 0.1], [w / 2 + 0.12, 0.1], [w / 2 + 0.12, -0.12]], [[0, -0.3], [0.04, -0.27], [0.08, -0.2], [0.1, -0.14], [0.03, -0.1], [0, -0.1]]);
      if (style % 3 === 0) {
        for (const s of [-1, 1]) k.column(style % 2 ? BLACK : PINK, s * (w / 2 + 0.24), 0.12, -0.08, h + 0.1, 0.075, 'corinth', 12, WHITE);
        for (const s of [-1, 1]) k.box(t, s * (w / 2 + 0.24) - 0.13, s * (w / 2 + 0.24) + 0.13, h + 0.1, h + 0.3, -0.1, 0.26), k.box(t, s * (w / 2 + 0.24) - 0.12, s * (w / 2 + 0.24) + 0.12, -0.28, -0.08, -0.1, 0.24);
        k.slab(t, [[-w / 2 - 0.3, h + 0.3], [w / 2 + 0.3, h + 0.3], [w * 0.28, h + 0.72], [-w * 0.28, h + 0.72]], -0.1, 0.1);
        k.stand('annexe-kopf', 0, h + 0.36, 0.14, 0.36, 0, WHITE, 0, { back: 0.01 });
      } else if (style % 3 === 1) {
        k.gable(0, h + 0.3, 0.06, w / 2 + 0.06, 0.6, { fill: 'none', cope: 0.07, thick: 0.14, step: 0.16, finial: 0.22, t });
        k.at(0, h + 0.34, 0.04, 0, () => k.slab(t, [[-0.13, 0.1], [0, 0], [0.13, 0.1], [0.13, 0.3], [-0.13, 0.3]], 0, 0.07));
        for (const s of [-1, 1]) k.pinnacle(t, s * (w / 2 + 0.14), h * 0.5, 0.05, h * 0.5 + 0.75, 0.09, 0, 5, 0.5);
      } else {
        for (const s of [-1, 1]) { k.volute(t, s * (w / 2 + 0.17), 0.1, 0.12, -0.05, 0.08, s); k.volute(t, s * (w / 2 + 0.15), h - 0.1, 0.09, -0.05, 0.08, -s); }
        k.at(0, h + 0.52, 0.05, 0, () => { k.ball(WHITE, [0, 0, 0.03], [0.1, 0.12, 0.1], 10); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.limb(WHITE, [s * 0.08, -0.05, 0], [s * (0.34 - i * 0.05), 0.12 - i * 0.09, -0.02], 0.04, 0.012, 5); });
      }
    });
  });
}
/** carved scene or figure in a moulded frame against the wall behind z = 0, h high within */
function epitaph(k: InKit, scan: string, y: number, h: number, t: Tint) {
  k.one('epitaph', () => {
    const [hw, hd] = half(scan), w = hw * h + 0.07, top = y + h + 0.07, D = Math.min(0.3, hd * h * 1.3) + 0.06;
    k.box(t, -w - 0.14, w + 0.14, y - 0.1, top + 0.12, -0.1, 0.04);
    k.sheet('marble:#3a3230', [[-w, y - 0.02], [w, y - 0.02], [w, top], [-w, top]], [], 0.044);
    for (const s of [-1, 1]) { k.box(t, s * w, s * (w + 0.14), y - 0.1, top + 0.12, 0, D * 0.7); k.pilaster(t, s * (w + 0.07), y - 0.02, top, 0.1, D * 0.7, 0.035, 'corinth', WHITE); }
    k.box(t, -w - 0.14, w + 0.14, y - 0.12, y - 0.015, 0, D);
    const path: V2[] = [[-w - 0.15, -0.1], [-w - 0.15, D * 0.7], [w + 0.15, D * 0.7], [w + 0.15, -0.1]];
    k.mould(t, path, [[0, y - 0.34], [0.03, y - 0.3], [0.05, y - 0.2], [0.1, y - 0.12], [0.1, y - 0.06], [0.04, y - 0.015], [-0.3, y - 0.015]]);
    k.mould(t, path, [[-0.3, top], [0, top], [0.03, top + 0.06], [0.05, top + 0.14], [0.12, top + 0.2], [0.13, top + 0.27], [0, top + 0.31], [-0.3, top + 0.31]]);
    k.slab(t, [[-w * 0.9, top + 0.31], [w * 0.9, top + 0.31], [w * 0.45, top + 0.5], [0, top + 0.56], [-w * 0.45, top + 0.5]], -0.1, D * 0.5);
    k.fine(() => k.bud(WHITE, 0, top + 0.42, D * 0.5 + 0.01, 0.14));
    k.stand(scan, 0, y - 0.015, 0.05, h, 0, 'skin:#a89a84', 0, { back: 0 });
  });
}
/** late Gothic canopy on four slender piers over an altar */
function baldachin(k: InKit, x: number, d: number, icon: boolean) {
  k.one('baldachin', () => {
    k.at(x, 0, AXIS + d, Math.PI / 2, () => {
      const a = 1.55, y = 4.6;
      for (const [u, v] of [[-a, -a], [a, -a], [a, a], [-a, a]]) {
        k.mould(STONE, Array.from({ length: 9 }, (_, i): V2 => [u + 0.29 * Math.cos(-i * 0.7854 + 0.3927), v + 0.29 * Math.sin(-i * 0.7854 + 0.3927)]), [[0.07, FLOOR], [0.07, 0.36], [0.05, 0.4], [0, 0.44], [0, 0.7], [-0.03, 0.73], [-0.12, 0.735]]);
        k.lathe(STONE, [[0.24, 0.72], [0.26, 0.75], [0.25, 0.79], [0.22, 0.8], [0.235, 0.84], [0.215, 0.88], [0.17, 0.9], [0.14, 0.95], [0.14, y - 0.3], [0.15, y - 0.29], [0.17, y - 0.27], [0.15, y - 0.25], [0.19, y - 0.1], [0.24, y - 0.06], [0.24, y]], u, v, 24);
        for (let i = 0; i < 4; i++) k.lathe(STONE, [[0.07, 0.88], [0.07, 0.93], [0.05, 0.96], [0.045, 1], [0.045, y - 0.3], [0.06, y - 0.27], [0.05, y - 0.25], [0.075, y - 0.12]], u + Math.cos(i * 1.57 + 0.785) * 0.15, v + Math.sin(i * 1.57 + 0.785) * 0.15, 14);
        k.pinnacle(STONE, u, y, v, 3.2, 0.32, 0, 7, 0.36);
        k.at(u, 0, v, Math.atan2(u, v), () => k.stand(u > 0 ? 'dom-heilige-buch' : 'dom-heilige-koenig', 0, 2.3, 0.34, 1.05, 0, CARVED, 0, { back: 0.08, wide: 0.19 }));
        k.at(u, 0, v, Math.atan2(u, v), () => k.lathe(CARVED, [[0.02, 1.95], [0.08, 2.05], [0.1, 2.14], [0.22, 2.22], [0.25, 2.3], [0.001, 2.31]], 0, 0.34, 12));
        k.block(u - 0.3, u + 0.3, v - 0.3, v + 0.3);
      }
      k.edges([[-a, a], [a, a], [a, -a], [-a, -a]], true, (l) => {
        const w = l / 2 - 0.12;
        k.gable(0, y - 0.1, 0.1, w, 2.1, { fill: 'open', cope: 0.13, thick: 0.24, step: 0.3, finial: 0.6, t: STONE });
        k.parapet(-w, w, y + 0.55, 0.7, -0.05, STONE, 0.5);
        k.bars(STONE, [{ p: Array.from({ length: 19 }, (_, i): V2 => { const t = (i / 18) * Math.PI; return [Math.cos(t) * w, y - 1.05 + Math.sin(t) * 1.05]; }), w: 0.16, d: 0.26 }], 0, 0, -0.12);
        k.fine(() => { for (let i = 1; i < 8; i++) { const t = (i / 8) * Math.PI; k.at(Math.cos(t) * w * 0.93, y - 1.05 + Math.sin(t) * 0.92, 0.02, 0, () => k.ball(STONE, [0, 0, 0], 0.05, 6)); } });
      });
      k.net('plaster:#c5b697', 10, 10, (i, j) => { const [u, v] = [(i / 5 - 1) * a, (j / 5 - 1) * a]; const e = Math.max(Math.abs(u), Math.abs(v)) / a; return [u, y - 0.1 + 0.75 * (1 - e * e) , v]; }, false);
      // altar under it
      if (icon) {
        k.box(GREY, -1.0, 1.0, FLOOR, 1.18, -0.9, -0.1);
        k.box(LINEN, -1.05, 1.05, 1.18, 1.19, -0.92, -0.06);
        k.quad(LINEN, [-1.05, 0.98, -0.055], [1.05, 0.98, -0.055], [1.05, 1.19, -0.055], [-1.05, 1.19, -0.055]);
        k.box(SILVER, -0.62, 0.62, 1.35, 3.0, -0.86, -0.72);
        painting(k, 'maria', 1.6, 0.84, 'flat', -0.72, { frame: GOLD, band: SILVER });
        k.at(0, 2.2, -0.7, 0, () => k.fine(() => { for (let i = 0; i < 40; i++) { const t = (i / 40) * TAU; k.tri(SILVER, [Math.cos(t - 0.05) * 0.62, Math.sin(t - 0.05) * 0.8, -0.06], [Math.cos(t + 0.05) * 0.62, Math.sin(t + 0.05) * 0.8, -0.06], [Math.cos(t) * (i % 2 ? 0.85 : 1), Math.sin(t) * (i % 2 ? 1.02 : 1.2), -0.08]); } }));
        for (const s of [-1, 1]) { candlestick(k, s * 0.75, 1.19, -0.4, 0.45, SILVER, 0.4); flowers(k, s * 0.42, 1.19, -0.3, 0.5, 'cloth:#c23a34'); }
        k.light([0, 3.3, 0.8], [1, 0.82, 0.6], 9, [0, 2.2, -0.8], 0.6);
        k.block(-1.1, 1.1, -1, 0);
      } else {
        k.lathe(TOMB, [[0.75, FLOOR], [0.75, 0.42], [0.5, 0.5], [0.3, 0.7], [0.34, 0.9], [0.62, 1.1], [0.66, 1.3], [0.58, 1.3], [0.5, 1.2], [0.01, 1.16]], 0, 0, 14, [1, 1], 0.1);
        k.solid(Array.from({ length: 8 }, (_, i): V2 => [Math.cos(i * 0.785) * 0.8, Math.sin(i * 0.785) * 0.8]));
        k.light([0, 3.6, 0], [1, 0.84, 0.64], 4);
      }
    });
  });
}

// ---------------------------------------------------------------- small things

/** confessional: three bays, a curtain in the outer ones */
function confessional(k: InKit, x: number) {
  k.one('confessional', () => {
    k.at(x, FLOOR, 0.05, 0, () => {
      k.box(OAK, -1.45, 1.45, 0, 2.5, 0.35, 0.42);
      for (const c of [-1.45, -0.52, 0.52, 1.45]) { k.box(OAK, c - 0.05, c + 0.05, 0, 2.5, 0.3, 1.25); k.pilaster(WALNUT, c, 0.1, 2.35, 0.17, 1.25, 0.06, 'tuscan'); }
      k.mould(OAK, [[-1.5, 0.3], [-1.5, 1.25], [1.5, 1.25], [1.5, 0.3]], [[0, 2.35], [0.05, 2.42], [0.06, 2.55], [0.18, 2.66], [0.2, 2.74], [0, 2.78]]);
      k.slab(OAK, [[-0.7, 2.76], [0.7, 2.76], [0.42, 3.16], [0, 3.28], [-0.42, 3.16]], 1.0, 1.2);
      k.box(OAK, -0.5, 0.5, 0, 1.02, 1.16, 1.22);
      k.fine(() => k.bars(WALNUT, [{ p: [[-0.36, 0.2], [0.36, 0.2], [0.36, 0.84], [-0.36, 0.84], [-0.36, 0.2]], w: 0.06, d: 0.05 }], 0, 0, 1.22));
      for (const s of [-1, 1]) k.net('cloth:#5a1a1c', 20, 3, (i, j) => [s * 0.98 + ((i / 20) * 2 - 1) * 0.42, 2.3 - j * 0.68, 1.12 + 0.035 * Math.sin(i * 1.9) * (0.5 + j * 0.2)], true);
      k.net('cloth:#5a1a1c', 14, 2, (i, j) => [((i / 14) * 2 - 1) * 0.47, 2.3 - j * 0.55, 1.12 + 0.03 * Math.sin(i * 2.1)], true);
      k.box(OAK, -1.5, 1.5, 2.6, 2.78, 0.2, 1.25);
      k.cross(GOLD, 0, 3.26, 1.1, 0.4);
      k.block(-1.55, 1.55, 0, 1.35);
    });
  });
}
/** balustrade of red marble curving round the steps of an altar */
function rounds(k: InKit, x: number, d: number, r: number, a0: number, a1: number) {
  k.one('rounds', () => {
    k.at(x, 0, AXIS + d, 0, () => {
      const P = (a: number, y: number, o = 0): V3 => [Math.cos(a) * (r + o), y, Math.sin(a) * (r + o)];
      const n = Math.max(6, Math.round((Math.abs(a1 - a0) * r) / 0.3));
      for (const [y0, y1, w] of [[FLOOR, 0.42, 0.17], [0.98, 1.12, 0.19]]) {
        for (const [o, f] of [[w, false], [-w, true]] as Array<[number, boolean]>) k.net('marble:#b08663', n, 1, (i, j) => P(a0 + ((a1 - a0) * i) / n, j ? y1 : y0, o), a1 > a0 ? !f : f);
        k.net('marble:#b08663', n, 1, (i, j) => P(a0 + ((a1 - a0) * i) / n, y1, j ? w : -w), a1 < a0);
      }
      for (let i = 0; i < n; i++) { const p = P(a0 + ((a1 - a0) * (i + 0.5)) / n, 0); k.lathe('marble:#8f5140', [[0.075, 0.42], [0.05, 0.48], [0.085, 0.64], [0.04, 0.84], [0.075, 0.98]], p[0], p[2], 8); }
      for (let i = 0; i < 4; i++) { const [u, v] = [a0 + ((a1 - a0) * i) / 4, a0 + ((a1 - a0) * (i + 1)) / 4]; k.solid([P(u, 0, 0.2), P(v, 0, 0.2), P(v, 0, -0.2), P(u, 0, -0.2)].map(([p, , q]): V2 => [p, q])); }
    });
  });
}
/** stand with a panel for visitors, a case for offerings beside it */
function stand(k: InKit, x: number, d: number, turn: number) {
  k.one('stand', () => {
    k.at(x, FLOOR, AXIS + d, turn, () => {
      k.lathe(IRON, [[0.2, 0], [0.2, 0.012], [0.02, 0.02], [0.02, 1.0]], 0, 0, 14);
      k.at(0, 1.02, 0, 0, () => { k.quad('cloth:#6b1f3a', [-0.24, -0.02, 0.17], [0.24, -0.02, 0.17], [0.24, 0.2, -0.1], [-0.24, 0.2, -0.1]); k.quad(IRON, [0.24, -0.03, 0.17], [-0.24, -0.03, 0.17], [-0.24, 0.19, -0.1], [0.24, 0.19, -0.1]); k.fine(() => { for (let i = 0; i < 6; i++) { const u = 0.15 + i * 0.12; k.quad('cloth:#d9cdbd', [-0.18, -0.017 + 0.22 * u, 0.172 - 0.27 * u], [0.02 + 0.14 * ((i * 37) % 5) / 5, -0.017 + 0.22 * u, 0.172 - 0.27 * u], [0.02 + 0.14 * ((i * 37) % 5) / 5, -0.007 + 0.22 * u, 0.16 - 0.27 * u], [-0.18, -0.007 + 0.22 * u, 0.16 - 0.27 * u]); } }); });
      k.block(-0.22, 0.22, -0.2, 0.2);
    });
  });
}

/** the great crucifix: a cross of light beams, an old carved body, h high from its foot */
function crucified(k: InKit, h: number) {
  k.one('crucified', () => {
    const W: Tint = 'wood:#cf9455', at = (v: number) => v * h;
    // the scan has a small cross of its own, which disappears in this one
    k.box(W, -0.05 * h, 0.05 * h, at(-0.1), at(1.1), -0.108 * h, -0.06 * h);
    k.box(W, -0.42 * h, 0.42 * h, at(0.805), at(0.91), -0.106 * h, -0.058 * h);
    k.box('cloth:#d8caa8', -0.06 * h, 0.06 * h, at(0.965), at(1.02), -0.06 * h, -0.052 * h);
    k.stand('crucified', 0, 0, 0, h, 0, 'wood:#4a2f1d');
  });
}
export function furniture(k: InKit) {
  const front = 1.2;
  // altars at the piers, facing west
  const N = -PIER, S = PIER;
  facing(k, CROSSING - 1.5, N + 0.35, 180, () => altar(k, { pic: 'frauen', kind: 'flat', w: 1.75, t: RED, body: 'marble:#7d655a', shafts: PINK, top: 'niche', crown: 'schotten-madonna', saints: ['catherine', 'barbara'], attic: ['peter-hoffnung', 'hof-engel-a'] }));
  facing(k, CROSSING - 1.5, S - 0.35, 180, () => altar(k, { pic: 'josef', kind: 'flat', w: 1.7, t: RED, body: 'marble:#7d655a', shafts: PINK, top: 'glory', saints: ['zechariah', 'veronica'], attic: ['franz-engel', 'schotten-engel'] }));
  facing(k, PIERS[2] - front, N, 180, () => altar(k, { pic: 'geburt', kind: 'neck', neck: 0.68, w: 1.9, t: 'marble:#9c6a5f', body: GREY, shafts: 'marble:#8d4a3e', top: 'niche', crown: 'immaculata', saints: ['luke', 'matthew'], attic: ['peter-glaube', 'hof-engel-b'], star: true }));
  facing(k, PIERS[2] - front, S, 180, () => altar(k, { pic: 'katharina', kind: 'round', w: 2.0, t: RED, body: 'marble:#8a5546', shafts: PINK, top: 'picture', crown: 'peter-engel', saints: ['peter', 'paul'], attic: ['jesuiten-engel', 'peter-hoffnung'] }));
  facing(k, PIERS[1] - front, S, 180, () => altar(k, { w: 1.9, t: BLACK, body: 'marble:#6d4a40', shafts: 'marble:#7b3a30', top: 'glory', crown: 'madonna', saints: ['antonius', 'francis'], attic: ['hof-engel-b', 'hof-engel-c'] }));
  facing(k, PIERS[0] - front, S, 180, () => altar(k, { pic: 'karl', kind: 'neck', neck: 0.76, w: 1.8, t: RED, body: PINK, shafts: PINK, top: 'oval', saints: ['nepomuk', 'donatus'], attic: ['peter-glaube', 'peter-hoffnung'] }));
  facing(k, PIERS[0] - front, N, 180, () => altar(k, { w: 1.8, t: RED, body: GREY, shafts: BLACK, top: 'niche', crown: 'saviour', saints: ['abbot', 'brigitta'], attic: ['hof-engel-a', 'peter-glaube'] }));
  pulpit(k, PIERS[1], N);

  // choir
  const y = STEPS[2].y;
  k.at(0, y - FLOOR, 0, 0, () => facing(k, 67.2, 0, 180, () => highAltar(k, FLOOR)));
  for (const s of [-1, 1]) {
    stalls(k, CROSSING + 6.6, CHOIR_PIERS[2] - 0.6, s, y);
    k.at(0, y - FLOOR, 0, 0, () => facing(k, 60.2, s * 4.7, 180 + s * 14, () => k.at(0, 0, 0, 0, () => altar(k, { ...(s < 0 ? { pic: 'geburt' as const, neck: 0.68 } : { pic: 'karl' as const, neck: 0.76 }), kind: 'neck', w: 1.6, t: RED, body: PINK, shafts: PINK, top: s < 0 ? 'picture' : 'oval', saints: s < 0 ? ['longinus', 'polyhymnia'] : ['simeon', 'priestess'] }), 0.82)));
    chandelier(k, 57.2, s * 2.6, 6.2, 21, 1.15, 10);
  }
  chandelier(k, 49.4, 0, 6.9, 21.5, 1.2, 10);
  wreath(k, 38.6, 0, 9.3, 21.4);
  // floodlights on the capitals and on the altar, turned up to the vault
  const FLOOD: V3 = [1, 0.92, 0.78];
  for (const s of [-1, 1]) {
    for (const [a, b] of [[36.2, 37.6], [47.8, 47.8], [55.6, 57]]) k.light([a, 13.2, AXIS + s * 4.4], FLOOD, 135, [b, 21, AXIS - s * 1.6], 0.45);
    k.light([64.6, 13.6, AXIS + s * 4.7], FLOOD, 230, [68.4, 20.4, AXIS - s * 1.2], 0.4);
    k.light([58.6, 13.4, AXIS + s * 3.4], FLOOD, 150, [68.4, 10.5, AXIS + s * 1.4], 0.9);
  }
  // side choirs
  facing(k, 62.4, -10.4, 180, () => wingedAltar(k));
  tomb(k, 55.2, 11.9);
  facing(k, 62.5, 10.4, 180, () => { k.at(0, 0, 0, 0, () => altar(k, { w: 1.7, t: RED, body: GREY, shafts: PINK, top: 'glory', crown: 'sorrows', saints: ['david', 'ludwig'] }), 0.9); });

  // middle of the church: the table of today, the reading desk, the great crucifix over them
  k.at(28.6, 0, AXIS, -Math.PI / 2, () => {
    for (const [i, w] of [[0, 4.4], [1, 4.05]]) k.box('marble:#b7a48e', -w, w, FLOOR - 0.02 + i * 0.15, FLOOR + (i + 1) * 0.15, -3.1 + i * 0.35, 3.1 - i * 0.35);
    k.box('marble:#d2c8b8', -1.15, 1.15, FLOOR + 0.3, 1.45, -0.55, 0.55);
    k.box('marble:#ddd4c6', -1.35, 1.35, 1.45, 1.6, -0.7, 0.7);
    k.fine(() => { for (let i = 0; i < 9; i++) k.box('marble:#bfb3a1', -1.0 + i * 0.25 - 0.03, -1.0 + i * 0.25 + 0.03, 0.62, 1.38, 0.55, 0.575); });
    k.box(LINEN, -1.37, 1.37, 1.6, 1.61, -0.45, 0.45);
    for (const s of [-1, 1]) { k.quad(LINEN, [s * 1.375, 1.1, s * 0.45], [s * 1.375, 1.1, -s * 0.45], [s * 1.375, 1.61, -s * 0.45], [s * 1.375, 1.61, s * 0.45]); candlestick(k, s * 1.1, 1.61, 0, 0.22, SILVER, 0.3); }
    flowers(k, 1.75, FLOOR + 0.3, 1.25, 1.0, 'cloth:#e8c33c', 'marble:#7d6f60', 18);
    k.at(-3.0, FLOOR + 0.3, 1.5, 0.35, () => { k.slab('marble:#d2c8b8', [[-0.32, 0], [0.32, 0], [0.38, 1.05], [-0.38, 1.05]], -0.2, 0.2); k.quad(BRASS, [-0.36, 1.06, 0.24], [0.36, 1.06, 0.24], [0.36, 1.24, -0.2], [-0.36, 1.24, -0.2]); k.quad('cloth:#efe8da', [-0.24, 1.09, 0.2], [0.24, 1.09, 0.2], [0.24, 1.25, -0.14], [-0.24, 1.25, -0.14]); });
    k.block(-1.4, 1.4, -0.75, 0.75);
    k.block(-3.45, -2.6, 1.2, 1.8);
    k.at(0, 9.0, -3.2, 0, () => crucified(k, 3.9));
    for (const s of [-1, 1]) k.limb(IRON, [s * 1.3, 12.5, -3.52], [s * 1.6, 21.5, -3.52], 0.01, 0.01, 4);
    for (const s of [-1, 1]) k.light([s * 3.4, 12, 9], [1, 0.86, 0.68], 150, [0, 1.4, 0], 0.9);
    k.light([0, 6, 5], [1, 0.84, 0.64], 80, [0, 11.4, -3.2], 0.93);
  });
  for (const s of [-1, 1]) rounds(k, CROSSING - 1.4, s * (PIER - 0.2), 3.5, Math.PI - s * 0.75, Math.PI + s * 0.62);

  // pews, chairs and the way between them
  for (const s of [-1, 1]) {
    k.at(0, 0, AXIS + s * 3.05, Math.PI / 2, () => {
      // none where the altars and the pulpit stand
      for (let i = 0; i < 4; i++) pew(k, 1.28, -6.6 + i * 0.99);
      for (let i = 0; i < 2; i++) pew(k, 1.28, 5.3 + i * 0.99);
      k.block(-1.34, 1.34, -7.35, -3.2);
      k.block(-1.34, 1.34, 4.5, 6.75);
    });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if (k.rnd() > 0.03) chair(k, 12.6 + i * 0.94 + (k.rnd() - 0.5) * 0.07, AXIS + s * (1.55 + j * 0.56) + (k.rnd() - 0.5) * 0.05, Math.PI / 2 + (k.rnd() - 0.5) * 0.12);
    k.block(12.2, 18.6, AXIS + s * (s > 0 ? 1.25 : 4.1), AXIS + s * (s > 0 ? 4.1 : 1.25));
    k.at(0, 0, AXIS + s * 11.7, Math.PI / 2, () => { for (let i = 0; i < 9; i++) pew(k, 1.75, 12.0 + i * 0.99); k.block(-1.82, 1.82, 11.3, 20.4); });
    k.at(0, 0, AXIS + s * 10.6, Math.PI / 2, () => { for (let i = 0; i < 7; i++) pew(k, 1.9, 40.5 + i * 0.99); k.block(-1.96, 1.96, 39.8, 47.0); });
  }
  // the iron fence across the church at the first piers, its gates open
  const f = WEST_END + 4.6;
  for (const s of [-1, 1]) {
    grille(k, [f, AXIS + s * (NAVE + 0.75)], [f, AXIS + s * 1.75], 2.3);
    grille(k, [f, AXIS + s * 1.75], [f + 1.5, AXIS + s * 2.35], 2.3);
    grille(k, [f, AXIS + s * (NAVE + 0.75)], [WEST_END + 0.6, AXIS + s * (PIER + 0.4)], 2.3);
    // gates of the west chapels
    const g = s > 0 ? 14.9 : -14.9;
    grille(k, [WEST_END - 0.35, AXIS + g + 1.2], [WEST_END - 0.35, AXIS + g - 1.2], 3.4);
  }
  baldachin(k, -15.4, 10.2, true);
  baldachin(k, -15.4, -10.2, false);
  votives(k, PIERS[1] + 2.1, PIER, Math.PI / 2);
  votives(k, -12.7, 13.1, Math.PI / 2);
  votives(k, -13.2, -13.6, Math.PI / 2 + 0.3, 0.55);
  k.at(-12.0, 0, AXIS + 10.9, -Math.PI / 2, () => { for (let i = 0; i < 2; i++) pew(k, 0.95, -1.3 - i * 1.0); k.block(-1.01, 1.01, -2.8, -0.9); });

  organ(k);
  organFoot(k, PIERS[2]);

  // tablets on the aisle walls
  const T: Record<string, Tint> = { slab0: RED, slab1: BLACK, slab2: TOMB, slab3: TOMB, slab4: RED, slab5: PINK };
  const HIGH: Record<string, number> = { slab: 2.25, prophet: 1.75, scroll: 1.75, singers: 1.5, magi: 1.35, tondo: 1.35, temple: 1.4 };
  HUNG.forEach((list, side) => against(k, side ? -1 : 1, WALL, (X) => list.forEach(([x, , what], i) => k.at(X(x), 0, 0.12, 0, () => {
    if (what === 'confessional') confessional(k, 0);
    else if (T[what]) tablet(k, what as Sheet, 0, what === 'slab4' ? 2.2 : 1.7, what === 'slab4' ? 1.3 : 1.12, T[what], what === 'slab4' ? 1 : i + side);
    else epitaph(k, what, what === 'slab' ? 1.45 : 1.8, HIGH[what], ([RED, TOMB, 'marble:#7d655a', BLACK] as Tint[])[(i + side) % 4]);
  }))));

  // chandeliers in the arches, plain lamps over the aisles
  const all = [WEST_END, ...PIERS, GATE];
  for (const s of [-1, 1]) {
    for (let i = 1; i + 1 < all.length; i++) chandelier(k, (all[i] + all[i + 1]) / 2, s * PIER, 5.6, 20, 1, 8);
    for (let i = 0; i + 1 < all.length; i++) for (const e of [-2.4, 2.4]) pendant(k, (all[i] + all[i + 1]) / 2 + e, s * 11.8, 7.4, 20);
    for (const x of [43.8, 51.6]) pendant(k, x, s * 11.8, 7, 20);
    pendant(k, 25.5, s * 23.5, 8, 19);
    k.at(0, 0, 0, 0, () => chandelier(k, 59.4, s * 11.6, 5.2, 21, 0.9, 6));
  }
  for (const x of [-28.4, -24.6]) for (const s of [-1, 1]) pendant(k, x, s * 2.6, 5.1, 7.4);
  chandelier(k, -13.9, 0, 7.2, 27, 1.2, 10);
  // the entrance hall
  for (const s of [-1, 1]) {
    k.at(-25.2, 0, AXIS + s * NAVE, s > 0 ? Math.PI : 0, () => {
      doors(k, 0, FLOOR, 1.5, 4.1, 0.08, true);
      k.surround(STONE, { x: 0, y: FLOOR, w: 1.56, h: 3.9, top: 'gothic' }, 0.2, 0, 0.16, true);
      tablet(k, s > 0 ? 'slab4' : 'slab5', s > 0 ? 3.25 : -3.25, 1.9, s > 0 ? 1.25 : 0.95, RED, 2);
      k.lathe(PINK, [[0.3, FLOOR], [0.3, 0.36], [0.14, 0.46], [0.11, 0.9], [0.2, 1.0], [0.38, 1.12], [0.4, 1.2], [0.33, 1.2], [0.24, 1.12], [0.01, 1.1]], s * -2.75, 1.0, 22);
      k.block(s * -2.75 - 0.4, s * -2.75 + 0.4, 0.55, 1.45);
    });
    stand(k, -19.4, s * 3.9, Math.PI / 2 + s * 0.5);
    k.at(-20.9, FLOOR, AXIS + s * 4.55, Math.PI / 2, () => { k.box(OAK, -0.5, 0.5, 0, 0.95, -0.3, 0.2); k.box(WALNUT, -0.55, 0.55, 0.95, 1.0, -0.35, 0.25); k.fine(() => { for (let i = 0; i < 5; i++) k.box(['cloth:#ded5c6', 'cloth:#7e2333', 'cloth:#2f4a6b', 'cloth:#c9b26b', 'cloth:#48603f'][i], -0.42 + i * 0.18, -0.3 + i * 0.18, 1.0, 1.03 + 0.012 * i, -0.15, 0.06); }); k.block(-0.55, 0.55, -0.35, 0.25); });
  }
  stand(k, 2.6, -1.95, -0.6);
  stand(k, 50.6, 14.2, 2.4);
  // sculpture against the walls of the tower halls, under canopies
  const GREAT: Array<[number, number, string, number, number]> = [[22.36, 1, 'pieta', 1.75, 0.95], [28.64, 1, 'moses', 2.1, 0.85], [22.36, -1, 'dolorosa', 1.7, 0.7], [28.64, -1, 'risen', 2.15, 0.5]];
  for (const [x, s, scan, h, w] of GREAT) k.at(x, 0, AXIS + s * 21, x < 25 ? Math.PI / 2 : -Math.PI / 2, () => k.one('monument', () => {
    const [, hd] = half(scan), d = 2 * hd * h + 0.12, y = scan === 'risen' ? 1.35 : 1.05, b = -0.46;
    k.box(GREY, -w, w, FLOOR, y, b, b + d);
    k.mould(GREY, [[-w, b], [-w, b + d], [w, b + d], [w, b]], [[0.07, FLOOR], [0.07, 0.4], [0.02, 0.46], [0, 0.52], [0, y - 0.16], [0.03, y - 0.12], [0.07, y - 0.06], [0.07, y], [0, y + 0.02]]);
    k.fine(() => k.bars(GREY, [{ p: [[-w + 0.12, 0.62], [w - 0.12, 0.62], [w - 0.12, y - 0.24], [-w + 0.12, y - 0.24], [-w + 0.12, 0.62]], w: 0.05, d: 0.04 }], 0, 0, b + d));
    k.stand(scan, 0, y, b + d / 2, h, 0, WHITE);
    k.light([0, y + h + 1.6, 3], WARM, 30, [0, y + h * 0.5, 0], 0.8);
    k.block(-w - 0.05, w + 0.05, b, b + d + 0.05);
  }));
}
