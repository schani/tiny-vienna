import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { boot, bridle, cling, creases, forelock, hanger, legOf, locks, mane, piping, rider, saddleCloth, sash, skirt, sleeve, steed, stirrup, strap } from './equestrian.ts';
import { SIDES, arc, buttons, cuff, frill, jabot, lace, patch, stud, tricorne, vest, type Ctx, type Side } from './park-lib.ts';

/** The four field marshals on horseback of the Maria Theresia monument. */
type Horse = Parameters<typeof steed>[1];
interface Marshal {
  horse: Partial<Horse>;
  /** hair of the crest: falling to one side, or plaited short */
  crest: 'left' | 'right' | 'short';
  tail: number;
  man: HumanOpt;
  /** opening of the coat at breast and waist, degrees */
  open?: [number, number];
  fringe?: boolean;
  laced?: boolean;
  drop?: number;
  dress: (c: Ctx) => void;
}
const marshal = (m: Marshal) => (s: Sculpt) => {
  s.tone = '#7ea494';
  s.nearTris = 62000;
  s.farTris = 7000;
  s.at({ scale: 1.7 }, () => s.piece(() => {
    const h = steed(s, {
      girth: 1.06, cut: 1.1,
      fl: { on: [0.15, 0, 0.5], can: 0, past: 22 }, fr: { arm: 78, can: -14, past: -42, hoof: -62, e: [0, 0.05, 0.06], out: 0.05 },
      hl: { on: [0.15, 0, -0.36], can: 24, past: 32 }, hr: { on: [-0.15, 0, -1.0], can: -2, past: 26 },
      neck: { a0: 92, a1: 40, w: 1.14, len: 1.06 }, head: { nose: 72, size: 1.06 }, ...m.horse,
    });
    s.detail(() => {
      if (m.crest === 'short') mane(s, h, 1, 22, () => 0.07, { wave: 0.004, r: 0.024, back: 0.7 });
      else {
        const e: Side = m.crest === 'left' ? 1 : -1;
        mane(s, h, e, 24, (t) => 0.58 - 0.16 * t, { wave: 0.035, r: 0.031, back: 0.35 });
        mane(s, h, e === 1 ? -1 : 1, 13, () => 0.1, { wave: 0.012, r: 0.026, back: 0.6, seed: 5 });
      }
      forelock(s, h, 6, 0.2, { sweep: 0.02 });
      const d = h.dock, t = m.tail;
      locks(s, [add(d, [0, 0, 0.07]), add(d, [0, 0.04, -0.1]), add(d, [t * 0.3, -0.1, -0.22]), add(d, [t * 0.7, -0.45, -0.27]), add(d, [t, -0.85, -0.25])], [0.05, 0.065, 0.095, 0.11, 0.05], 13, { wave: 0.8, w: 1.4, tip: 0.05 });
    }, 0.032, 0.8);
    const cl = saddleCloth(s, h, -0.52, 0.32, 1.08, { round: 0.12, folds: 4, amp: 0.012 });
    s.detail(() => {
      for (const g of cl) {
        const R = g.length - 1;
        if (m.fringe) for (let i = 0; i < g[R].length; i += 1) s.limb(g[R][i], add(g[R][i], [0, -0.075, 0]), 0.013, 0.012, { k: 0.003 });
        piping(s, [...g.map((r) => r[0]).slice(4), ...g[R], ...g.map((r) => r[r.length - 1]).slice(4).reverse()], 0.013);
        piping(s, [...g.map((r) => r[3]).slice(6, R - 2), ...g[R - 3].slice(3, -3), ...g.map((r) => r[r.length - 4]).slice(6, R - 2).reverse()], 0.01);
        // chased scroll between the two borders
        const mid = g[R - 1].map((p, i) => add(lerp(p, g[R - 2][i], 0.5), [0, 0.018 * Math.sin(i * 1.4), 0]));
        s.tube(spline(mid.slice(2, -2), 2).map((p) => cling(s, p, 0.002)), 0.009, { k: 0.004 });
      }
      // breast strap, girth, saddle
      strap(s, [h.B(0.34, 1.3, 0.3), h.B(0.32, 1.25, 0.52), h.B(0.23, 1.2, 0.82), h.B(0, 1.17, 0.98), h.B(-0.23, 1.2, 0.82), h.B(-0.32, 1.25, 0.52), h.B(-0.34, 1.3, 0.3)], 0.021);
      s.ball(cling(s, h.B(0, 1.17, 1.0), 0.006), 0.034, { k: 0.006 });
      for (const z of [0.12, 0.19]) strap(s, [h.B(0.38, 1.06, z), h.B(0.32, 0.92, z), h.B(0, 0.8, z), h.B(-0.32, 0.92, z), h.B(-0.38, 1.06, z)], 0.022);
      s.tube(spline([h.B(0.2, 1.52, 0.31), h.B(0.1, 1.68, 0.35), h.B(0, 1.73, 0.36), h.B(-0.1, 1.68, 0.35), h.B(-0.2, 1.52, 0.31)], 3), 0.034, { k: 0.02 });
      // pistol holsters under fringed caps
      for (const q of SIDES) {
        s.limb(h.B(q * 0.24, 1.56, 0.42), h.B(q * 0.37, 1.12, 0.5), 0.075, 0.055, { k: 0.012 });
        for (const [y, r] of [[1.46, 0.105], [1.36, 0.1]] as const) s.limb(h.B(q * (0.27 + (1.46 - y) * 0.3), y + 0.06, 0.43), h.B(q * (0.3 + (1.46 - y) * 0.3), y - 0.07, 0.455), r * 0.85, r, { k: 0.004, folds: { n: 9, amp: 0.007 } });
        for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, b = h.B(q * 0.33 + Math.cos(a) * 0.085, 1.31, 0.465 + Math.sin(a) * 0.085); s.limb(b, add(b, [0, -0.085, 0]), 0.0135, 0.012, { k: 0.003 }); }
      }
    }, 0.026, 0.8);
    const c = rider(s, h.B(0, 1.615, 0.02), 1.02, {
      girth: 1.04, headScale: 1.08, handL: [0.07, 1.14, 0.32], elbowL: [1, -0.3, -0.35], footL: [0.37, 0.2, 0.2], footR: [-0.37, 0.2, 0.2], kneeL: [0.5, 0.2, 1], kneeR: [-0.5, 0.2, 1], lean: -2, ...m.man,
    }, (c) => {
      const { s, j, T } = c, [a1, a2] = m.open ?? [16, 26], w = 0.2;
      vest(c, { w: 0.184, low: 0.0 });
      // body of the coat left open over the waistcoat
      const G = drape(s, [arc(c, 0.565, 0.085, 0.078, 40, -0.01), arc(c, 0.5, w * 0.95, w * 0.6, a1), arc(c, 0.4, w, w * 0.8, a1, 0.008), arc(c, 0.25, 0.196, 0.166, (a1 + a2) / 2, 0.006), arc(c, 0.08, 0.186, 0.166, a2)], { folds: 7, amp: 0.01, top: 0.4, thick: 0.03, seed: 4, fall: 0.4 });
      creases(c, 0.08, 0.015);
      for (const sg of SIDES) {
        const [K, F] = legOf(j, sg);
        sleeve(c, sg, 0.068, { amp: 0.02, end: 1.5 });
        s.limb(lerp(T(sg * 0.09, 0, 0), K, 0.1), K, 0.112, 0.082, { k: 0.02, wrinkle: { n: 5, amp: 0.009, phase: sg } });
        const b = boot(c, sg, 0.93, 0.056, 0.084, { wrinkle: 0.006, top: 0.013 });
        c.p(() => stirrup(s, F, b.d, null));
        const S = skirt(c, sg, { knee: 0.66, side: m.drop ?? 0.36, back: 0.44, amp: 0.045, folds: 6, y: 0.1, w: 0.182, hem: 0.03, a0: a2 });
        c.p(() => {
          const R = S.length - 1, e = sg > 0 ? 0 : S[0].length - 1;
          s.tube([...S.slice(2).map((r) => r[0])], 0.02, { k: 0.004 });
          s.tube([...S.slice(2).map((r) => r[r.length - 1])], 0.02, { k: 0.004 });
          s.tube(S[R], 0.02, { k: 0.004 });
          for (let i = 3; i < R - 1; i += 2) stud(s, add(S[i][e], [sg * 0.05, 0, 0.02]), 0.014);
          cuff(c, sg, 1.36, 1.72, 0.084);
          frill(c, sg, 1.74, 0.044, 0.05);
        });
      }
      c.p(() => {
        for (const e of [0, 1] as const) {
          if (m.laced !== false) lace(c, G, e, { wide: 6, from: 3, r: 0.0095 });
          s.tube(G.slice(2).map((r) => r[e ? r.length - 1 : 0]), 0.0195, { k: 0.004 });
          for (let i = 0; i < 6; i++) stud(s, lerp(G[4][e ? G[4].length - 9 : 8], G[G.length - 2][e ? G[0].length - 9 : 8], i / 5), 0.0145);
        }
        jabot(c, 0.42, 0.034);
      });
      m.dress(c);
    });
    s.detail(() => bridle(s, h, { hand: c.W(add(c.j.gripL, [0, 0.0, 0.02])), curb: true, single: true, sag: 0.1, r: 0.012 }), 0.024, 0.8);
  }, 0.042));
};
/** baton in the fist of side sg: d along it, from a behind the grip to b before it */
const baton = (c: Ctx, sg: Side, d0: V3, a: number, b: number) => {
  const { s, j } = c, g = sg > 0 ? j.gripL : j.gripR, d = norm(d0);
  s.limb(add(g, mul(d, -a)), add(g, mul(d, b)), 0.0215, 0.0215, { k: 0.003 });
  for (const t of [-a, -a + 0.05, b - 0.05, b]) s.ring(add(g, mul(d, t)), 0.0225, 0.0085, d, { k: 0.003 });
};
const starOf = (c: Ctx, x: number, y: number, r = 0.034) => { const p = cling(c.s, c.T(x, y, 0.24), 0.006); for (let i = 0; i < 8; i++) { const a = i * 0.7854; c.s.limb(p, add(p, [Math.sin(a) * r * (i % 2 ? 0.7 : 1), Math.cos(a) * r * (i % 2 ? 0.7 : 1), 0]), 0.009, 0.004, { k: 0.002 }); } c.s.ball(p, 0.014, { k: 0.002 }); };
const sword = (c: Ctx) => hanger(c.s, c.T(0.24, 0.06, 0.02), [0.22, -0.78, -0.62], 0.86, [0, 0.4, 1], { basket: true });
/** sash with its tassels at the left hip */
const waistband = (c: Ctx, y = 0.12) => {
  const { s, T } = c;
  sash(c, y, 0.182, 5, 0.019, 0.006);
  for (const q of [0, 1]) {
    const p = [T(0.15, y, 0.12), T(0.19, y - 0.1, 0.17 - q * 0.05), T(0.21 + q * 0.03, y - 0.21, 0.18 - q * 0.07)].map((v) => cling(s, v, 0.012));
    s.tube(p, [0.018, 0.019, 0.022], { k: 0.005, folds: { n: 4, amp: 0.003 } });
    for (let i = 0; i < 6; i++) { const a = i * 1.047; s.limb(add(p[2], [Math.cos(a) * 0.014, 0, Math.sin(a) * 0.014]), add(p[2], [Math.cos(a) * 0.024, -0.085, Math.sin(a) * 0.024]), 0.0095, 0.009, { k: 0.002 }); }
  }
};

const w = { place: 'Maria-Theresien-Platz', artist: 'Kaspar von Zumbusch', year: '1888', photo: 'maria-theresia', fixed: true, y: 4.6 };
const f = (yaw: number) => (180 - yaw + 360) % 360;
export default works(
  {
    ...w, id: 'mt-daun', name: 'Field marshal Daun', x: -677.77, z: 177.08, facing: f(86.7),
    about: 'Leopold Joseph Count Daun, who beat Frederick the Great at Kolin in 1757, on the monument to Maria Theresa.',
    build: marshal({
      horse: { head: { nose: 80, size: 1.06, yaw: 6 }, neck: { a0: 96, a1: 40, w: 1.16, len: 1.06, yaw: 8 } }, crest: 'left', tail: 0.06, laced: true,
      man: { hair: 'queue', head: { yaw: 14, pitch: 0 }, age: 0.35, traits: { nose: 1.12, jaw: 1.1, hollow: -0.5, long: 1.02 }, handR: [-0.28, 1.12, 0.42], elbowR: [-0.9, -0.5, -0.2], holdR: [0.25, 0.4, 0.9] },
      dress: (c) => { tricorne(c, { point: 0 }); c.p(() => { waistband(c); starOf(c, 0.1, 0.33); baton(c, -1, [0.25, 0.4, 0.9], 0.18, 0.24); sword(c); patch(c, [[[-0.17, 0.47], [-0.12, 0.5]], [[-0.02, 0.32], [0.03, 0.35]], [[0.12, 0.15], [0.17, 0.18]]], 0.014, 0.012); }); },
    }),
  },
  {
    ...w, id: 'mt-laudon', name: 'Field marshal Laudon', x: -684.08, z: 170.01, facing: f(176.7),
    about: 'Gideon Ernst von Laudon, who took Belgrade in 1789, points the way with his baton on the monument to Maria Theresa.',
    build: marshal({
      horse: { fr: { on: [-0.15, 0, 0.5], can: 0, past: 22 }, fl: { arm: 80, can: -10, past: -44, hoof: -64, e: [0, 0.05, 0.06], out: 0.05 }, hr: { on: [-0.15, 0, -0.98], can: -2, past: 26 }, hl: { on: [0.15, 0, -0.42], can: 24, past: 32 }, head: { nose: 74, size: 1.06, yaw: -8 }, neck: { a0: 94, a1: 36, w: 1.12, len: 1.06, yaw: -6 } }, crest: 'right', tail: -0.06, open: [34, 44], fringe: true, laced: false, drop: 0.3,
      man: { hair: 'queue', head: { yaw: -16, pitch: 2 }, twist: 6, age: 0.95, traits: { nose: 1.2, hook: 0.35, hollow: 1, long: 1.06, brow: 1.2, frown: 0.5 }, handR: [-0.24, 1.42, 0.5], elbowR: [-1, 0.1, 0.1], holdR: [0.5, 0.36, 0.78] },
      dress: (c) => { tricorne(c, { point: 60, up: 0.125, wide: 0.205 }); c.p(() => { waistband(c); baton(c, -1, [0.5, 0.36, 0.78], 0.22, 0.3); sword(c); buttons(c, 0, 0.4, 0, 0.18, 6); }); },
    }),
  },
  {
    ...w, id: 'mt-traun', name: 'Field marshal Traun', x: -691.15, z: 176.32, facing: f(266.7),
    about: 'Otto Ferdinand Count Traun, the general from whom Frederick the Great said he had learnt war, on the monument to Maria Theresa.',
    build: marshal({
      horse: { fr: { on: [-0.15, 0, 0.5], can: 0, past: 22 }, fl: { arm: 70, can: -20, past: -44, hoof: -64, e: [0, 0.04, 0.06], out: 0.05 }, hr: { on: [-0.15, 0, -0.98], can: -2, past: 26 }, hl: { on: [0.15, 0, -0.42], can: 24, past: 32 }, head: { nose: 78, size: 1.08 }, neck: { a0: 96, a1: 34, w: 1.2, len: 1.04 } }, crest: 'short', tail: 0.1, fringe: true,
      man: { hair: 'long', locks: { wave: 0.014, ends: -0.23, vol: 1.3 }, head: { yaw: -4, pitch: 8 }, age: 0.75, traits: { nose: 1.25, hook: 0.5, jaw: 1.1, hollow: -0.4, chin: 1.1 }, handR: [-0.27, 0.98, 0.24], elbowR: [-1, 0.0, -0.4], holdR: [0.35, 0.18, 0.92], girth: 1.12 },
      dress: (c) => { tricorne(c, { point: 0, trim: true, wide: 0.18 }); c.p(() => { waistband(c); baton(c, -1, [0.35, 0.18, 0.92], 0.16, 0.3); sword(c); }); },
    }),
  },
  {
    ...w, id: 'mt-khevenhueller', name: 'Field marshal Khevenhüller', x: -684.84, z: 183.39, facing: f(356.7),
    about: 'Ludwig Andreas Count Khevenhüller, who saved Upper Austria and took Munich in 1742, on the monument to Maria Theresa.',
    build: marshal({
      horse: { head: { nose: 62, size: 1.05, yaw: 14, open: 0.4 }, neck: { a0: 96, a1: 48, w: 1.1, len: 1.1, yaw: 10 }, fr: { arm: 84, can: -22, past: -44, hoof: -66, e: [0, 0.06, 0.06], out: 0.05 } }, crest: 'left', tail: 0.08, fringe: true,
      man: { hair: 'long', locks: { wave: 0.016, ends: -0.25, vol: 1.4 }, head: { yaw: 16, pitch: 6 }, twist: 6, age: 0.45, traits: { nose: 1.15, long: 1.04 }, handR: [-0.06, 1.2, 0.3], elbowR: [-1, -0.4, -0.2], holdR: [0.5, 0.75, 0.4], handL: [0.08, 1.12, 0.3] },
      dress: (c) => { tricorne(c, { point: 0, trim: true, wide: 0.19 }); c.p(() => { waistband(c); baton(c, -1, [0.5, 0.75, 0.4], 0.12, 0.16); sword(c); buttons(c, 0, 0.4, 0, 0.18, 6); }); },
    }),
  },
);
