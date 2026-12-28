import { AXIS } from '../heroes/domRoof';
import { band, outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { FLOOR, type InKit } from './insideKit';
import { RATIO, SHEET, type Sheet } from './sheet';

/**
 * Altars of the cathedral. After "Hochaltar im Stephanddom Wien Innenstadt in Farbe", "Stephansdom innere Seitenaltäre - 2", "- 5" and "- 7",
 * "Stephansdom Josephsaltar", "Stephansdom Frauenaltar" and "Wien, Stephansdom, Wiener Neustädter Altar", all Commons.
 * Each is drawn in a frame of its own: x across, y up, z = 0 the back, +z toward who stands before it.
 */

export const RED: Tint = 'marble:#613a30', PINK: Tint = 'marble:#947468', GREY: Tint = 'marble:#7a7771', BLACK: Tint = 'marble:#1f2427', WHITE: Tint = 'skin:#b9b0a2';
export const GOLD: Tint = 'gilt:#e0a93f', SILVER: Tint = 'silver:#c4c1b8', BRASS: Tint = 'brass:#b98c3c', WAX: Tint = 'wax:#efe6cf', LINEN: Tint = 'cloth:#e9e5dc';
export const WARM: V3 = [1, 0.72, 0.42], SPOT: V3 = [1, 0.84, 0.64];

/** candle burning on whatever stands under it */
export function candle(k: InKit, x: number, y: number, z: number, h: number, r = 0.022, lit = true) {
  k.lathe(WAX, [[r, y], [r, y + h - 0.01], [r * 0.7, y + h], [0.002, y + h - 0.006]], x, z, 8);
  if (lit) k.flame(x, y + h, z, 0.062 + 0.5 * r);
}
export function candlestick(k: InKit, x: number, y: number, z: number, h: number, t: Tint = SILVER, wax = 0.5) {
  k.one('candlestick', () => {
    k.at(x, y, z, 0, () => {
      k.either(() => {
        k.lathe(t, [[0.13, 0], [0.13, 0.02], [0.115, 0.03], [0.1, 0.07], [0.05, 0.12], [0.028, 0.17], [0.045, h * 0.3], [0.05, h * 0.34], [0.024, h * 0.42], [0.034, h * 0.6], [0.042, h * 0.68], [0.02, h * 0.76], [0.026, h * 0.88], [0.075, h * 0.96], [0.08, h * 0.985], [0.03, h], [0.001, h]], 0, 0, 16);
        k.ring(3, 0.115, () => k.ball(t, [0, 0.012, 0], 0.024, 6));
      }, () => k.lathe(t, [[0.12, 0], [0.03, 0.17], [0.03, h * 0.9], [0.07, h]], 0, 0, 6));
      candle(k, 0, h, 0, wax);
    });
  });
}
/** flowers in a vase */
export function flowers(k: InKit, x: number, y: number, z: number, h: number, bloom: Tint = 'cloth:#eee6d8', pot: Tint = 'glass:#8fa79a', n = 13) {
  k.one('flowers', () => {
    k.at(x, y, z, 0, () => {
      k.lathe(pot.startsWith('glass') ? 'marble:#5c6f66' : pot, [[h * 0.09, 0], [h * 0.12, h * 0.06], [h * 0.1, h * 0.26], [h * 0.14, h * 0.4], [0.001, h * 0.38]], 0, 0, 10);
      k.either(() => {
        for (let i = 0; i < n * 2; i++) {
          const a = i * 2.4, u = Math.sqrt((i + 0.5) / (n * 2)), top: V3 = [Math.cos(a) * u * h * 0.42, h * (0.98 - u * 0.36 + k.rnd() * 0.08), Math.sin(a) * u * h * 0.42];
          k.limb('plain:#3d5a2c', [top[0] * 0.1, h * 0.36, top[2] * 0.1], top, 0.004, 0.003, 3);
          if (i % 2) k.at(...top, a, () => { for (let p = 0; p < 6; p++) k.at(0, 0, 0, p * 1.047, () => k.tri(bloom, [-0.022, 0, 0.012], [0.022, 0, 0.012], [0, 0.03 + 0.012 * (p % 2), 0.075])); k.ball('plain:#b98d2c', [0, 0.012, 0], 0.012, 4); });
          else k.at(top[0] * 0.8, top[1] - 0.1, top[2] * 0.8, a, () => { const l = h * 0.2; k.tri('plain:#46682f', [-0.02, 0, l * 0.4], [0, 0.02, 0], [0, l * 0.3, l]); k.tri('plain:#3c5c2a', [0, 0.02, 0], [0.02, 0, l * 0.4], [0, l * 0.3, l]); });
        }
      }, () => { k.ball('plain:#48602f', [0, h * 0.62, 0], [h * 0.34, h * 0.24, h * 0.34], 5); k.ball(bloom, [0, h * 0.78, 0], [h * 0.34, h * 0.17, h * 0.34], 5); });
    });
  });
}
/** crucifix on a foot */
export function crucifix(k: InKit, x: number, y: number, z: number, h: number, t: Tint = BRASS) {
  k.one('crucifix', () => {
    k.at(x, y, z, 0, () => {
      k.lathe(t, [[h * 0.16, 0], [h * 0.15, h * 0.03], [h * 0.05, h * 0.1], [h * 0.03, h * 0.2], [h * 0.05, h * 0.24], [h * 0.02, h * 0.3]], 0, 0, 12);
      k.box(t, -h * 0.018, h * 0.018, h * 0.28, h, -0.012, 0.012);
      k.box(t, -h * 0.2, h * 0.2, h * 0.74, h * 0.78, -0.012, 0.012);
      for (const [a, b] of [[0, 1], [-0.2, 0.76], [0.2, 0.76]]) k.ball(t, [a * h, b * h, 0], h * 0.034, 6);
      k.fine(() => {
        k.limb(SILVER, [0, h * 0.48, 0.03], [0, h * 0.73, 0.035], h * 0.018, h * 0.026, 6);
        k.ball(SILVER, [0, h * 0.775, 0.045], h * 0.022, 6);
        for (const s of [-1, 1]) k.limb(SILVER, [s * h * 0.02, h * 0.725, 0.03], [s * h * 0.16, h * 0.765, 0.02], h * 0.011, h * 0.007, 5);
      });
    });
  });
}
/** white cloth with a lace edge over a table */
function linen(k: InKit, hw: number, y: number, z0: number, z1: number, drop = 0.2) {
  k.box(LINEN, -hw, hw, y, y + 0.008, z0, z1 + 0.012);
  const lace = (l: number, z: number) => {
    const n = Math.round((l * 2) / 0.09), p: V2[] = [[l, y + 0.008], [-l, y + 0.008]];
    k.either(() => {
      for (let i = 0; i < n; i++) for (const [u, v] of [[0, 0.02], [0.25, 0.006], [0.5, 0], [0.75, 0.006]]) p.push([-l + ((i + u) * 2 * l) / n, y - drop + v]);
      k.sheet(LINEN, [...p, [l, y - drop + 0.02]].reverse() as V2[], Array.from({ length: n }, (_, i): V2[] => { const c = -l + ((i + 0.5) * 2 * l) / n; return [[c - 0.012, y - drop + 0.05], [c, y - drop + 0.034], [c + 0.012, y - drop + 0.05], [c, y - drop + 0.066]]; }), z);
    }, () => k.quad(LINEN, [-l, y - drop, z], [l, y - drop, z], [l, y, z], [-l, y, z]));
  };
  lace(hw, z1 + 0.014);
  for (const s of [-1, 1]) k.at(s * hw, 0, (z0 + z1) / 2, (s * Math.PI) / 2, () => lace((z1 - z0) / 2, 0.006));
}
/** table with an inlaid front */
export function mensa(k: InKit, hw: number, z0: number, z1: number, o: { t: Tint; field: Tint; inlay: Tint; star?: boolean; y?: number; h?: number }) {
  const y = o.y ?? FLOOR + 0.16, h = o.h ?? 0.92, c = y + h / 2;
  k.box(o.t, -hw, hw, y, y + h, z0, z1);
  k.mould(o.t, [[-hw, z0], [-hw, z1], [hw, z1], [hw, z0]], [[0.06, y], [0.06, y + 0.08], [0.02, y + 0.12], [0, y + 0.14]]);
  k.mould(o.t, [[-hw, z0], [-hw, z1], [hw, z1], [hw, z0]], [[0, y + h - 0.14], [0.03, y + h - 0.1], [0.05, y + h - 0.06], [0.09, y + h - 0.05], [0.09, y + h], [0, y + h]]);
  k.sheet(o.field, [[-hw + 0.14, y + 0.2], [hw - 0.14, y + 0.2], [hw - 0.14, y + h - 0.2], [-hw + 0.14, y + h - 0.2]], [], z1 + 0.004);
  k.bars(o.inlay, [{ p: [[-hw + 0.14, y + 0.2], [hw - 0.14, y + 0.2], [hw - 0.14, y + h - 0.2], [-hw + 0.14, y + h - 0.2], [-hw + 0.14, y + 0.2]], w: 0.03, d: 0.02 }], 0, 0, z1 + 0.002);
  const R = h * 0.29;
  k.fine(() => {
    k.arc(o.inlay, 0, c, R, R + 0.05, z1, z1 + 0.014, 0, Math.PI * 2, 36);
    for (const s of [-1, 1]) k.arc(o.inlay, s * (hw * 0.62), c, R * 0.6, R * 0.6 + 0.035, z1, z1 + 0.012, 0, Math.PI * 2, 26);
    if (o.star) {
      k.sheet(BLACK, Array.from({ length: 30 }, (_, i): V2 => [Math.cos(i * 0.2094) * R, c + Math.sin(i * 0.2094) * R]), [], z1 + 0.007);
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, p = (r: number, b: number): V3 => [Math.cos(a + b) * r, c + Math.sin(a + b) * r, z1 + 0.01]; k.tri('skin:#e6dfd0', p(0, 0), p(R * 0.42, -0.39), p(R * 0.95, 0)); k.tri('marble:#c9b9a4', p(0, 0), p(R * 0.95, 0), p(R * 0.42, 0.39)); }
    } else for (let i = 0; i < 3; i++) k.at(0, c - R * 0.7 + i * R * 0.42, z1 + 0.012, 0, () => { for (const s of [-1, 1]) k.leaf(o.inlay, s * R * (0.55 - i * 0.12), 0, 0, R * 0.4, R * 0.62, 0.02); });
  });
}
/** rays, clouds and a triangle or a heart */
export function glory(k: InKit, x: number, y: number, z: number, r: number) {
  k.one('glory', () => {
    k.at(x, y, z, 0, () => {
      const n = 44;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, l = r * [1, 0.72, 0.88, 0.66][i % 4], w = 0.05;
        const p = (e: number, b: number, d: number): V3 => [Math.cos(a + b) * e, Math.sin(a + b) * e, d];
        k.tri(GOLD, p(r * 0.24, -w, 0), p(l, 0, 0.02), p(r * 0.24, 0, 0.05));
        k.tri(GOLD, p(r * 0.24, 0, 0.05), p(l, 0, 0.02), p(r * 0.24, w, 0));
      }
      k.at(0, 0, 0.04, 0, () => { k.slab(GOLD, [[-r * 0.24, -r * 0.15], [r * 0.24, -r * 0.15], [0, r * 0.26]], 0, 0.05); });
      for (let i = 0; i < 9; i++) { const a = -0.35 - (i / 8) * 2.45; k.ball(WHITE, [Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.34, 0.07], [r * 0.15, r * 0.11, r * 0.09], 9); }
    });
  });
}
/** small gable with balls for crockets, for work too fine for `gable` */
export function crest(k: InKit, t: Tint, x: number, y: number, z: number, hw: number, h: number, w = 0.025) {
  k.bars(t, [{ p: [[x - hw, y], [x, y + h], [x + hw, y]], w, d: w * 1.6 }], 0, 0, z);
  k.fine(() => {
    for (const s of [-1, 1]) for (let i = 1; i < 6; i++) k.ball(t, [x + s * hw * (1 - i / 6) + s * w * 0.8, y + (h * i) / 6 + w * 0.6, z + w * 0.8], w * 0.62, 5);
    k.lathe(t, [[0, 0], [w * 0.5, w * 0.6], [w * 0.4, w * 1.6], [w * 1.2, w * 2.2], [w * 0.5, w * 2.8], [w * 0.8, w * 3.4], [0, w * 4.4]].map(([r, v]): V2 => [r, v + y + h]), x, z + w * 0.8, 7);
  });
}
/** outline of a painting from (0,0), w wide and h high in all; `neck`: arch narrower than the rest, as share of the width */
function shape(w: number, h: number, kind: 'round' | 'flat' | 'neck' | 'oval', neck = 0.76): V2[] {
  if (kind === 'flat') return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
  if (kind !== 'neck') return outline({ x: 0, y: 0, w, h, top: kind === 'oval' ? 'oval' : 'round' });
  const a = (w * neck) / 2, s = h - a, f = s - h * 0.09;
  return [[-w / 2, 0], [w / 2, 0], [w / 2, f], [w * 0.47, f + h * 0.012], ...Array.from({ length: 5 }, (_, i): V2 => { const t = (i / 4) * (Math.PI / 2); return [w * 0.47 - (w * 0.47 - a) * Math.sin(t), f + h * 0.012 + (s - f - h * 0.012) * (1 - Math.cos(t))]; }),
    ...Array.from({ length: 21 }, (_, i): V2 => { const t = (i / 20) * Math.PI; return [Math.cos(t) * a, s + Math.sin(t) * a]; }), ...Array.from({ length: 5 }, (_, i): V2 => { const t = (1 - i / 4) * (Math.PI / 2); return [-w * 0.47 + (w * 0.47 - a) * Math.sin(t), f + h * 0.012 + (s - f - h * 0.012) * (1 - Math.cos(t))]; }), [-w * 0.47, f + h * 0.012], [-w / 2, f]];
}
/** painting in a gilt frame with its foot at y */
export function painting(k: InKit, pic: Sheet, y: number, w: number, kind: 'round' | 'flat' | 'neck' | 'oval', z: number, o: { neck?: number; frame?: Tint; band?: Tint } = {}): number {
  return k.one('painting', () => {
    const cut = SHEET[pic], h = (w * (cut[3] - cut[1]) * RATIO) / (cut[2] - cut[0]);
    k.at(0, y, z, 0, () => {
      const p = shape(w, h, kind, o.neck);
      k.picture('paint:#ffffff', -w / 2, w / 2, 0, h, 0.01, cut, p);
      const ring = [...p, p[0]], s = w * 0.045 + 0.02;
      const out = (b: number) => ring.map(([x, v]): V2 => [x * (1 + (2 * b) / w), h / 2 + (v - h / 2) * (1 + (2 * b) / h)]);
      if (o.band) k.bars(o.band, [{ p: out(s * 1.6), w: s * 2.2, d: 0.13 }], 0, 0, 0);
      k.bars(o.frame ?? GOLD, [{ p: out(s * 0.42), w: s, d: 0.11 }, { p: out(s * 0.95), w: s * 0.5, d: 0.15 }], 0, 0, 0);
      k.fine(() => {
        // carved leaves along the frame
        const q = out(s * 0.42);
        for (let i = 0; i + 1 < q.length; i++) {
          const [a, b] = [q[i], q[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 0.13);
          for (let e = 0; e < n; e++) k.ball(o.frame ?? GOLD, [a[0] + ((b[0] - a[0]) * (e + 0.5)) / n, a[1] + ((b[1] - a[1]) * (e + 0.5)) / n, 0.1], 0.02, 5);
        }
      });
    });
    return h;
  });
}
const ENTABLATURE = (y: number, h: number, o = 1): V2[] => [[0, y], [0.04 * o, y], [0.04 * o, y + h * 0.16], [0.06 * o, y + h * 0.18], [0.06 * o, y + h * 0.3], [0.02 * o, y + h * 0.34], [0.02 * o, y + h * 0.58], [0.08 * o, y + h * 0.64], [0.1 * o, y + h * 0.72], [0.22 * o, y + h * 0.78], [0.22 * o, y + h * 0.88], [0.27 * o, y + h * 0.95], [0.27 * o, y + h], [0, y + h]];

export interface Altar { pic?: Sheet; kind?: 'round' | 'flat' | 'neck'; w?: number; neck?: number; t: Tint; body: Tint; shafts: Tint; top: 'glory' | 'picture' | 'oval' | 'niche'; saints: string[]; attic?: string[]; crown?: string; star?: boolean; lean?: number; low?: boolean }
/** tall altar of the seventeenth or eighteenth century: table, columns, a painting, a smaller storey over it */
export function altar(k: InKit, a: Altar) {
  k.one('altar', () => {
    const w = a.w ?? 1.9, Y = FLOOR + 0.16, foot = 2.05;
    const e1 = w / 2 + 0.5, e2 = e1 + 0.62, B = e2 + 0.3;
    const cut = a.pic && SHEET[a.pic];
    const h = cut ? (w * (cut[3] - cut[1]) * RATIO) / (cut[2] - cut[0]) : 3.2;
    const cap = foot + h + 0.28, E = 0.62, up = cap + E;
    k.box(a.t, -B - 0.7, B + 0.7, FLOOR - 0.02, Y, -0.4, 2.35);
    k.mould(a.t, [[-B - 0.7, -0.4], [-B - 0.7, 2.35], [B + 0.7, 2.35], [B + 0.7, -0.4]], band(0.02, Y - 0.05, Y - 0.01));
    mensa(k, 1.35, 0.7, 1.62, { t: a.t, field: a.star ? RED : PINK, inlay: a.star ? 'skin:#dccfb8' : 'skin:#d8cdbd', star: a.star });
    linen(k, 1.43, Y + 0.93, 0.72, 1.7);
    // pedestals of the columns, and what carries the painting
    k.box(a.body, -B, B, Y, foot - 0.1, -0.3, 0.55);
    k.box(a.t, -1.2, 1.2, Y + 0.9, foot - 0.32, 0.5, 0.92);
    for (const s of [-1, 1]) for (const [x, z] of [[e1, 0.72], [e2, 0.52]]) {
      k.box(a.body, s * x - 0.27, s * x + 0.27, Y, foot - 0.12, 0.2, z + 0.27);
      k.mould(a.t, [[s * x - 0.27, 0.2], [s * x - 0.27, z + 0.27], [s * x + 0.27, z + 0.27], [s * x + 0.27, 0.2]], [[0, foot - 0.24], [0.05, foot - 0.18], [0.07, foot - 0.12], [0.07, foot - 0.02], [0, foot]]);
      k.mould(a.t, [[s * x - 0.27, 0.2], [s * x - 0.27, z + 0.27], [s * x + 0.27, z + 0.27], [s * x + 0.27, 0.2]], [[0.06, Y], [0.06, Y + 0.14], [0.02, Y + 0.2], [0, Y + 0.22]]);
      k.fine(() => k.sheet(a.t, [[s * x - 0.18, Y + 0.36], [s * x + 0.18, Y + 0.36], [s * x + 0.18, foot - 0.36], [s * x - 0.18, foot - 0.36]], [], z + 0.274));
      k.column(a.shafts, s * x, z, foot - 0.02, cap, 0.165, 'corinth', 20, WHITE);
    }
    // back wall
    k.slab(a.body, [[-B, foot - 0.12], [B, foot - 0.12], [B, cap + 0.1], [-B, cap + 0.1]], -0.3, 0.3);
    if (a.pic) painting(k, a.pic, foot + 0.1, w, a.kind ?? 'round', 0.3, { neck: a.neck, band: a.t });
    else {
      // niche with a figure in rays
      k.slab(a.t, outline({ x: 0, y: foot + 0.05, w: w * 0.98, h: h, top: 'round' }), 0.3, 0.36);
      k.sheet('marble:#40343a', outline({ x: 0, y: foot + 0.15, w: w * 0.84, h: h - 0.2, top: 'round' }), [], 0.37);
      glory(k, 0, foot + h * 0.62, 0.4, w * 0.52);
      k.lathe(WHITE, [[0.4, foot], [0.4, foot + 0.1], [0.3, foot + 0.18], [0.34, foot + 0.4], [0.02, foot + 0.42]], 0, 0.8, 18);
      k.stand('hof-maria', 0, foot + 0.4, 0.62, 2.15, 0, WHITE, 0, { back: 0.08 });
    }
    const n = e1 - 0.32;
    const plan: V2[] = [[-B - 0.02, -0.3], [-B - 0.02, 0.8], [-(e2 - 0.3), 0.8], [-(e2 - 0.3), 1], [-n, 1], [-n, 0.42], [n, 0.42], [n, 1], [e2 - 0.3, 1], [e2 - 0.3, 0.8], [B + 0.02, 0.8], [B + 0.02, -0.3]];
    k.mould(a.t, plan, ENTABLATURE(cap, E));
    k.deck(a.t, plan, up - 0.01);
    k.fine(() => { for (let i = 0; i < 24; i++) { const x = -n + 0.06 + (i * (2 * n - 0.12)) / 23; k.box(a.t, x - 0.025, x + 0.025, cap + E * 0.64, cap + E * 0.74, 0.5, 0.56); } });
    // broken pediment curling up on both sides
    for (const s of [-1, 1]) {
      // from beside the statue on the corner to beside the upper storey
      const from = B - 0.62, to = 1.2;
      const c: V2[] = Array.from({ length: 15 }, (_, i): V2 => { const u = i / 14; return [s * (from - u * (from - to)), up + 0.06 + 0.8 * Math.sin(u * 1.5) * u]; });
      k.slab(a.t, s > 0 ? [[to, up], [from, up], ...c] : [...[...c].reverse(), [-from, up], [-to, up]], 0.4, 0.68);
      k.bars(a.t, [{ p: s > 0 ? [...c].reverse() : c, w: 0.15, d: 0.3 }], 0, 0.04, 0.6);
      k.at(c[14][0], c[14][1] - 0.1, 0, 0, () => k.volute(a.t, 0, 0, 0.19, 0.4, 0.88, s));
    }
    a.attic?.forEach((id, i) => k.stand(id, (i ? 1 : -1) * (B - 0.26), up, 0.26, 1.45, 0, WHITE, 0, { back: 0.55, wide: 0.3 }));
    // upper storey
    const m = 0.86, t0 = up + 0.12, T = 2.0;
    k.box(a.t, -m - 0.12, m + 0.12, up - 0.05, t0 + 0.12, -0.25, 0.5);
    k.slab(a.body, [[-m, t0], [m, t0], [m, t0 + T - 0.2], [m * 0.7, t0 + T], [-m * 0.7, t0 + T], [-m, t0 + T - 0.2]], -0.25, 0.32);
    for (const s of [-1, 1]) {
      k.pilaster(a.t, s * (m - 0.12), t0 + 0.1, t0 + T - 0.12, 0.2, 0.32, 0.1, 'corinth', WHITE);
      k.at(s * (m + 0.1), t0 + 0.24, 0, 0, () => { k.volute(a.t, 0, 0.1, 0.2, 0, 0.34, -s); k.bars(a.t, [{ p: [[s * 0.18, 0.1], [s * 0.1, 0.5], [0, 0.95], [-s * 0.02, 1.4]], w: 0.14, d: 0.3 }], 0, 0, 0); });
    }
    const arch: V2[] = Array.from({ length: 13 }, (_, i): V2 => { const x = -m - 0.12 + (i * (2 * m + 0.24)) / 12; return [x, t0 + T + 0.42 * Math.cos((x / (m + 0.12)) * 1.35)]; });
    k.slab(a.body, [[-m - 0.1, t0 + T - 0.1], [m + 0.1, t0 + T - 0.1], ...[...arch].reverse()], -0.2, 0.4);
    k.bars(a.t, [{ p: arch, w: 0.2, d: 0.34 }], 0, 0.06, 0.3);
    if (a.top === 'picture') painting(k, 'maria', t0 + 0.28, 0.98, 'flat', 0.34, { band: a.t });
    else if (a.top === 'oval') painting(k, 'putten', t0 + 0.24, 1.08, 'oval', 0.34, { band: a.t });
    else if (a.top === 'niche') { k.sheet('marble:#40343a', outline({ x: 0, y: t0 + 0.2, w: 0.95, h: 1.6, top: 'round' }), [], 0.33); k.lathe(WHITE, [[0.05, t0 - 0.12], [0.2, t0], [0.3, t0 + 0.1], [0.3, t0 + 0.16], [0.01, t0 + 0.17]], 0, 0.6, 16); k.stand(a.crown ?? 'schotten-madonna', 0, t0 + 0.16, 0.56, 1.5, 0, WHITE, 0, { back: 0.19 }); }
    else glory(k, 0, t0 + 1, 0.4, 0.95);
    if (a.top !== 'glory') {
      if (a.crown && a.top !== 'niche') k.stand(a.crown, 0, t0 + T + 0.5, 0.2, 1.05, 0, WHITE);
      else glory(k, 0, t0 + T + 0.85, 0.15, 0.62);
    } else k.cross(GOLD, 0, t0 + T + 0.42, 0.1, 0.8);
    // saints beside the columns
    a.saints.forEach((id, i) => {
      const s = i ? 1 : -1, x = s * (B + 0.36);
      k.box(a.body, x - 0.3, x + 0.3, Y, foot - 0.42, -0.1, 0.72);
      k.mould(a.t, [[x - 0.3, -0.1], [x - 0.3, 0.72], [x + 0.3, 0.72], [x + 0.3, -0.1]], [[0, foot - 0.56], [0.05, foot - 0.5], [0.05, foot - 0.42], [0, foot - 0.4]]);
      k.stand(id, x, foot - 0.4, 0.34, 1.95, -s * 0.15, WHITE, 0, { wide: 0.31 });
    });
    // garlands and shells of white stone
    k.at(0, cap + 0.12, 0.56, 0, () => { k.slab(WHITE, outline({ x: 0, y: -0.28, w: 0.46, h: 0.62, top: 'oval' }), 0, 0.09); k.bars(GOLD, [{ p: [...outline({ x: 0, y: -0.22, w: 0.34, h: 0.5, top: 'oval' }), [0.17, 0.03]], w: 0.03, d: 0.04 }], 0, 0, 0.08); k.fine(() => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.ball(WHITE, [s * (0.28 + i * 0.09), 0.1 - 0.2 * Math.sin((i / 6) * Math.PI * 0.9), 0.05], 0.055 - i * 0.004, 6); }); });
    // on the table
    crucifix(k, 0, Y + 1.14, 1.0, 0.8, a.star ? SILVER : BRASS);
    for (const x of [-1.02, -0.62, 0.62, 1.02]) candlestick(k, x, Y + 1.14, 0.98 + (Math.abs(x) > 1 ? 0.06 : 0), 0.62 + (Math.abs(x) > 1 ? 0 : 0.08), a.star ? SILVER : BRASS, 0.42);
    k.box(a.t, -1.25, 1.25, Y + 0.93, Y + 1.14, 0.8, 1.15);
    for (const s of [-1, 1]) flowers(k, s * 1.24, Y + 0.935, 1.35, 0.52, s < 0 ? 'cloth:#efe9dc' : 'cloth:#e8dfcf');
    k.light([0, Y + 1.8, 1.35], WARM, 5);
    k.light([0, 7.4, 6.2], SPOT, 130, [0, foot + h * 0.62, 0.3], 0.93);
    k.block(-B - 0.75, B + 0.75, -0.4, 1.95);
  });
}

/** Black marble altar of the choir with the stoning of the patron, white saints and a second picture above; as high as the windows. */
export function highAltar(k: InKit, y: number) {
  k.one('high altar', () => {
    const w = 3.5, cut = SHEET.stephanus, h = (w * (cut[3] - cut[1]) * RATIO) / (cut[2] - cut[0]);
    const foot = y + 2.1, cap = foot + h + 0.5, E = 1.05, up = cap + E;
    for (let i = 0; i < 3; i++) k.box(i % 2 ? PINK : RED, -4.3 + i * 0.2, 4.3 - i * 0.2, y + i * 0.15 - 0.02, y + (i + 1) * 0.15, -0.6, 4.1 - i * 0.4);
    const Y = y + 0.45;
    k.at(0, 0, 0.9, 0, () => {
      mensa(k, 1.9, 0.7, 1.7, { t: RED, field: PINK, inlay: 'skin:#d8cdbd', y: Y, h: 0.98 });
      linen(k, 1.98, Y + 0.985, 0.72, 1.78, 0.26);
      k.box(RED, -1.85, 1.85, Y + 0.98, Y + 1.24, 0.7, 1.12);
      for (let i = 0; i < 6; i++) candlestick(k, (i - 2.5) * 0.56 + Math.sign(i - 2.5) * 0.14, Y + 1.24, 0.92, 0.9, GOLD, 0.6);
      crucifix(k, 0, Y + 1.24, 1.06, 1.35, GOLD);
      for (const s of [-1, 1]) flowers(k, s * 1.72, Y + 0.99, 1.3, 0.75);
    });
    // tabernacle
    k.box(GOLD, -0.42, 0.42, Y + 1.2, foot + 0.1, 1.2, 1.62);
    const e1 = w / 2 + 0.72, e2 = e1 + 1.0, B = e2 + 0.42;
    k.box(BLACK, -B, B, Y - 0.1, foot - 0.12, -0.5, 0.8);
    k.slab(BLACK, [[-B, foot - 0.12], [B, foot - 0.12], [B, cap + 0.2], [-B, cap + 0.2]], -0.5, 0.3);
    for (const s of [-1, 1]) {
      for (const [x, z] of [[e1, 1.05], [e2, 0.75]]) {
        k.box(BLACK, s * x - 0.4, s * x + 0.4, Y - 0.1, foot - 0.14, 0, z + 0.4);
        k.mould(BLACK, [[s * x - 0.4, 0], [s * x - 0.4, z + 0.4], [s * x + 0.4, z + 0.4], [s * x + 0.4, 0]], [[0, foot - 0.36], [0.07, foot - 0.28], [0.1, foot - 0.18], [0.1, foot - 0.03], [0, foot]]);
        k.column(BLACK, s * x, z, foot - 0.02, cap, 0.27, 'corinth', 26, 'marble:#8d8779');
      }
      // before the gap between the columns
      const g = (s * (e1 + e2)) / 2;
      k.stand(s < 0 ? 'peter-petrus' : 'peter-paulus', g, Y + 1.0, 1.8, 2.05, -s * 0.1, WHITE, 0, { back: 0.3, wide: 0.42 });
      k.box(BLACK, g - 0.4, g + 0.4, Y, Y + 1.0, 1.46, 2.2);
      k.box(BLACK, s * (B + 0.5) - 0.45, s * (B + 0.5) + 0.45, y - 0.02, foot - 0.4, -0.1, 0.8);
      k.stand(s < 0 ? 'jesuiten-ruestung' : 'schotten-chorrock', s * (B + 0.5), foot - 0.4, 0.35, 2.5, -s * 0.15, WHITE, 0, { wide: 0.43 });
      k.stand(s < 0 ? 'peter-hoffnung' : 'peter-glaube', s * (B - 0.42), up, 0.45, 2.0, -s * 0.1, WHITE);
    }
    painting(k, 'stephanus', foot + 0.2, w, 'round', 0.3, { band: BLACK });
    const n = e1 - 0.5;
    const plan: V2[] = [[-B, -0.5], [-B, 1.2], [-(e2 - 0.44), 1.2], [-(e2 - 0.44), 1.5], [-n, 1.5], [-n, 0.6], [n, 0.6], [n, 1.5], [e2 - 0.44, 1.5], [e2 - 0.44, 1.2], [B, 1.2], [B, -0.5]];
    k.mould(BLACK, plan, ENTABLATURE(cap, E, 1.5));
    k.deck(BLACK, plan, up - 0.01);
    k.fine(() => { for (let i = 0; i < 30; i++) { const x = -n + 0.1 + (i * (2 * n - 0.2)) / 29; k.box(BLACK, x - 0.04, x + 0.04, cap + E * 0.64, cap + E * 0.76, 0.7, 0.8); } });
    // white festoons over the arch of the picture
    for (const s of [-1, 1]) k.either(() => { for (let i = 0; i < 22; i++) { const u = i / 21; k.ball(WHITE, [s * (0.3 + u * 1.75), cap - 0.1 - 0.62 * u * u - 0.18 * Math.sin(u * Math.PI * 2.5), 0.5], [0.11 + 0.05 * Math.sin(i * 2.1), 0.1, 0.09], 7); } }, () => k.limb(WHITE, [s * 0.3, cap - 0.1, 0.5], [s * 2, cap - 0.7, 0.5], 0.1, 0.08, 4));
    // storey of the crowning of the Virgin, statues on both sides of it
    const t0 = up + 0.3, kc = SHEET.kroenung, W2 = 2.7, H2 = (W2 * (kc[3] - kc[1]) * RATIO) / (kc[2] - kc[0]), T = H2 + 0.8;
    k.box(BLACK, -2.05, 2.05, up - 0.02, t0 + 0.12, -0.4, 0.75);
    k.slab(BLACK, [[-1.95, t0], [1.95, t0], [1.95, t0 + T], [-1.95, t0 + T]], -0.4, 0.4);
    painting(k, 'kroenung', t0 + 0.4, W2, 'flat', 0.4, { band: BLACK });
    for (const s of [-1, 1]) {
      k.stand('peter-engel', s * 2.5, up, 0.9, 1.7, 0, WHITE);
      k.at(s * 2.15, t0 + 0.1, 0, 0, () => k.volute(BLACK, 0, 0.12, 0.34, -0.25, 0.2, -s));
      k.stand(s < 0 ? 'annexe-putto-l' : 'annexe-putto-r', s * 1.55, t0 + T + 0.45, 0.2, 1.05, 0, WHITE);
    }
    k.mould(BLACK, [[-1.98, -0.4], [-1.98, 0.62], [-1.2, 0.62], [-1.2, 0.48], [1.2, 0.48], [1.2, 0.62], [1.98, 0.62], [1.98, -0.4]], ENTABLATURE(t0 + T - 0.05, 0.5));
    k.slab(BLACK, [[-1.3, t0 + T + 0.44], [1.3, t0 + T + 0.44], [0.5, t0 + T + 0.95], [-0.5, t0 + T + 0.95]], -0.2, 0.4);
    k.ball(GOLD, [0, t0 + T + 1.2, 0.1], 0.27, 14);
    k.stand('schotten-madonna', 0, t0 + T + 1.42, 0.1, 1.75, 0, WHITE);
    for (const s of [-1, 1]) k.light([s * 2.4, 9, 9], SPOT, 330, [0, foot + h * 0.55, 0.3], 0.93);
    k.light([0, Y + 2.6, 2.6], WARM, 12);
    k.block(-B - 0.95, B + 0.95, -1, 2.75);
  });
}

/** Winged altar of 1447, opened: gilt figures under gilt canopies on a red and blue ground */
export function wingedAltar(k: InKit) {
  k.one('winged altar', () => {
    const Y = FLOOR + 0.16;
    const FRAME: Tint = 'wood:#7c2a1c', BLUE: Tint = 'cloth:#22324e', LEAF: Tint = 'gilt:#e6ab3c';
    k.box('marble:#97856f', -1.9, 1.9, FLOOR - 0.02, Y, -0.3, 2.1);
    mensa(k, 1.55, 0.1, 1.1, { t: 'marble:#a4927c', field: 'marble:#b7a68e', inlay: 'marble:#8e7d68' });
    linen(k, 1.62, Y + 0.93, 0.12, 1.16, 0.24);
    // predella and reliquaries
    k.box(FRAME, -1.35, 1.35, 1.3, 1.62, 0.12, 0.62);
    k.box(FRAME, -1.42, 1.42, 1.6, 2.36, 0.1, 0.46);
    for (let i = 0; i < 8; i++) { const c = -1.19 + i * 0.34; k.slab(LEAF, outline({ x: c, y: 1.7, w: 0.28, h: 0.54, top: 'gothic' }), 0.46, 0.475); k.stand(i % 2 ? 'dom-heilige-heilige' : 'dom-heilige-buch', c, 1.72, 0.52, 0.46, 0, i % 3 ? 'cloth:#7e2b22' : 'cloth:#2c4a6a', 0, { back: 0.03, wide: 0.15 }); }
    k.box(LEAF, -1.37, 1.37, 1.68, 1.72, 0.44, 0.68);
    const H = 3.5, y = 2.4, hw = 1.42;
    const field = (w: number, y0: number, h: number, z: number, ids: string[], big: boolean) => {
      // cell with figures under three gilt canopies
      k.sheet(LEAF, [[-w, y0], [w, y0], [w, y0 + h], [-w, y0 + h]], [], z);
      k.sheet(BLUE, [[-w + 0.04, y0 + h * 0.52], [w - 0.04, y0 + h * 0.52], [w - 0.04, y0 + h - 0.04], [-w + 0.04, y0 + h - 0.04]], [], z + 0.004);
      k.box(LEAF, -w, w, y0, y0 + 0.07, z, z + (big ? 0.4 : 0.2));
      const n = ids.length, s = (2 * w) / n;
      ids.forEach((id, i) => {
        const c = -w + (i + 0.5) * s, mid = big && i === 1;
        k.stand(id, c, y0 + 0.07, z + (big ? 0.2 : 0.11), h * (mid ? 0.61 : 0.58), 0, mid ? 'gilt:#edb950' : i % 2 ? 'gilt:#d9a040' : 'gilt:#e2ad4b', 0, { back: big ? 0.14 : 0.05, wide: s / 2 - 0.035 });
        k.at(c, y0 + h * 0.66, z + (big ? 0.3 : 0.14), 0, () => {
          crest(k, LEAF, 0, 0, 0, s * 0.44, h * 0.21, 0.026);
          k.fine(() => k.bars(LEAF, [{ p: Array.from({ length: 13 }, (_, q): V2 => [s * 0.44 * Math.cos((q / 12) * Math.PI), -h * 0.06 + h * 0.13 * Math.sin((q / 12) * Math.PI) + 0.02 * Math.cos((q / 12) * Math.PI * 6)]), w: 0.025, d: 0.04 }], 0, 0, 0));
        });
        k.fine(() => { for (const e of [0, 1]) k.pinnacle(LEAF, c - s / 2 + e * s, y0 + h * 0.5, z + (big ? 0.28 : 0.13), h * 0.46, 0.05, 0, 5, 0.5); });
        // net of tracery behind the canopies
        k.fine(() => { for (let q = 0; q < 4; q++) k.box(LEAF, c - s * 0.36 + q * s * 0.24, c - s * 0.36 + q * s * 0.24 + 0.012, y0 + h * 0.72, y0 + h - 0.03, z + 0.03, z + 0.05); });
      });
    };
    const shrine = (w: number, z: number, deep: number, draw: () => void) => {
      k.box(FRAME, -w - 0.09, w + 0.09, y - 0.09, y + H + 0.09, z - 0.06, z);
      for (const s of [-1, 1]) k.box(FRAME, s * w, s * (w + 0.09), y - 0.09, y + H + 0.09, z, z + deep);
      for (const v of [y - 0.09, y + H]) k.box(FRAME, -w - 0.09, w + 0.09, v, v + 0.09, z, z + deep);
      k.bars(LEAF, [{ p: [[-w, y], [w, y], [w, y + H], [-w, y + H], [-w, y]], w: 0.05, d: 0.03 }], 0, 0, z + deep);
      draw();
    };
    shrine(hw, 0.08, 0.46, () => {
      field(hw, y, H * 0.52, 0.09, ['minorit-margarete', 'minorit-madonna', 'dom-heilige-heilige'], true);
      field(hw, y + H * 0.52, H * 0.48, 0.09, ['peter-petrus', 'schotten-betend', 'dom-heilige-koenig'], true);
    });
    for (const s of [-1, 1]) k.at(s * (hw + 0.12), 0, 0.5, -s * 0.42, () => k.at(s * 0.72, 0, 0, 0, () => shrine(0.66, 0, 0.16, () => {
      field(0.62, y + 0.02, H * 0.49, 0.01, s < 0 ? ['schotten-betend', 'dom-heilige-buch'] : ['dom-heilige-koenig', 'minorit-heilige'], false);
      field(0.62, y + H * 0.51, H * 0.48, 0.01, s < 0 ? ['dom-heilige-heilige', 'dom-heilige-koenig'] : ['peter-simon', 'dom-heilige-moench'], false);
    })));
    crucifix(k, 0, Y + 0.94, 0.85, 0.62, GOLD);
    for (const s of [-1, 1]) { candlestick(k, s * 0.9, Y + 0.94, 0.85, 0.4, BRASS, 0.35); flowers(k, s * 1.35, Y + 0.94, 0.8, 0.45); }
    k.light([0, 6.5, 5.5], SPOT, 120, [0, 4.1, 0.2], 0.9);
    k.block(-1.95, 1.95, -0.6, 1.5);
  });
}
/** frame of an altar whose back stands at (x, d), facing the angle `to` (0 east, 90 south) */
export const facing = (k: InKit, x: number, d: number, to: number, draw: () => void) => k.at(x, 0, AXIS + d, Math.PI / 2 - (to * Math.PI) / 180, draw);
