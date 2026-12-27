import { add, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { acanthus, blossoms, drop, figure, lionHead, loincloth, many, oval, place, roll, SIDES, TAU, turned, visage, type Side, type V2 } from './palace-lib.ts';

/** Roof bronzes and stucco of the Anker-Haus, after "Graben 10 Ankerhaus" pictures pal-1 to pal-5 in reference/streets/heroes/ankerhaus. */
const GREEN = '#4f8f6c';

/** boy with a bow taller than his chest, one leg forward; sg = hand that holds the bow aloft */
function archer(s: Sculpt, sg: Side) {
  s.tone = GREEN;
  s.nearTris = 30000;
  s.farTris = 1500;
  s.piece(() => s.slab([0, 0.05, 0], [0.62, 0.1, 0.56], 0.01, { k: 0.004 }), 0.04);
  s.at({ pos: [0, 0.1, 0], scale: 1.5 }, () => {
    const up: V3 = [sg * 0.24, 1.08, 0.12], low: V3 = [-sg * 0.32, 0.86, 0.16];
    figure(s, 0.036, {
      child: true, dress: 'nude', hair: 'curly', side: -sg * 8, twist: sg * 8, head: { yaw: -sg * 18, pitch: -8 },
      footL: sg > 0 ? [0.1, 0.05, 0.14] : [0.07, 0.05, -0.05], footR: sg > 0 ? [-0.07, 0.05, -0.05] : [-0.1, 0.05, 0.14],
      handL: sg > 0 ? up : [0.32, 0.86, 0.16], handR: sg > 0 ? low : up, elbowL: [1, -0.4, 0], elbowR: [-1, -0.4, 0], holdL: sg > 0 ? [0, 1, 0] : undefined, holdR: sg < 0 ? [0, 1, 0] : undefined,
    }, (c) => {
      const { j } = c, g = sg > 0 ? j.gripL : j.gripR;
      const bow = spline([add(g, [-sg * 0.02, 0.2, 0]), add(g, [sg * 0.05, 0.1, 0]), g, add(g, [sg * 0.07, -0.22, -0.02]), add(g, [sg * 0.03, -0.5, -0.05]), add(g, [-sg * 0.08, -0.7, -0.06])], 5);
      s.tube(bow, bow.map((_, i) => 0.012 + 0.016 * Math.sin((i / (bow.length - 1)) * Math.PI)), { k: 0.004 });
      loincloth(c, -sg as Side, 0.036, 4, 0.04);
    });
  });
}

/** tripod: bowl with lions' heads and swags on three clawed legs */
function tripod(s: Sculpt) {
  s.tone = GREEN;
  s.nearTris = 34000;
  s.farTris = 1500;
  s.piece(() => {
    s.slab([0, 0.18, 0], [1.05, 0.36, 1.05], 0.02, { k: 0.004 });
    turned(s, [[0.1, 1.06], [0.34, 1.16], [0.5, 1.36], [0.52, 1.56], [0.46, 1.66], [0.52, 1.74], [0.44, 1.8], [0.3, 1.74]]);
    turned(s, [[0.16, 0.5], [0.24, 0.56], [0.24, 0.62], [0.08, 0.7], [0.05, 1.1]]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + TAU / 8, d: V3 = [Math.sin(a), 0, Math.cos(a)], q = (r: number, y: number): V3 => [d[0] * r, y, d[2] * r];
      s.tube(spline([q(0.52, 1.44), q(0.56, 1.1), q(0.44, 0.76), q(0.42, 0.5), q(0.5, 0.42)], 4), 0.075, { k: 0.015 });
      s.ell(q(0.52, 0.42), [0.11, 0.07, 0.11], { k: 0.02 });
      const b = a + TAU / 4, f = Array.from({ length: 9 }, (_, k): V3 => { const t = a + ((b - a) * (k + 0.6)) / 9.2; return [Math.sin(t) * 0.56, 1.5 - 0.24 * Math.sin((k / 8) * Math.PI), Math.cos(t) * 0.56]; });
      s.tube(f, f.map((_, k) => 0.035 + 0.035 * Math.sin((k / 8) * Math.PI)), { k: 0.01, wrinkle: { n: 9, amp: 0.016 } });
    }
  }, 0.036);
  for (let i = 0; i < 4; i++) { const a = i * 90 + 45, t = (a * Math.PI) / 180; s.at({ pos: [Math.sin(t) * 0.52, 1.54, Math.cos(t) * 0.52], ry: a, scale: 0.92 }, () => s.piece(() => lionHead(s, [0, 0, 0], [0, -0.05, 1], [0, 1, 0], 0.2, 0.026), 0.036)); }
}

/** stucco on the corner piers: lion's mask on a banded block, oval with a woman's mask, swags, anchor-like scrolls below */
function pier(s: Sculpt) {
  s.tone = '#eadfbd';
  s.nearTris = 42000;
  s.farTris = 1900;
  s.piece(() => {
    for (const e of SIDES) {
      s.slab([e * 0.36, 3.46, 0.02], [0.36, 0.22, 0.09], 0.01, { k: 0.004 });
      s.slab([e * 0.28, 3.72, 0.02], [0.28, 0.16, 0.09], 0.01, { k: 0.004 });
      s.slab([e * 0.24, 3.2, 0.02], [0.2, 0.14, 0.09], 0.01, { k: 0.004 });
      roll(s, [e * 0.42, 2.72, 0.05], 0.12, e > 0 ? 0.25 : 0.25, -e * 1.2, 0.034);
      s.tube(spline([[e * 0.42, 2.82, 0.04], [e * 0.52, 2.4, 0.05], [e * 0.54, 1.9, 0.05], [e * 0.42, 1.5, 0.05]], 4), 0.045, { k: 0.01 });
      for (let i = 0; i < 9; i++) blossoms(s, [e * (0.52 + 0.04 * Math.sin(i * 0.8)), 2.56 - i * 0.14, 0.07], 0.075, 4, 0.034);
      acanthus(s, [[e * 0.1, 2.76, 0.08], [e * 0.24, 2.86, 0.1], [e * 0.4, 2.98, 0.05]], 0.18);
      roll(s, [e * 0.34, 0.62, 0.05], 0.15, e > 0 ? 0.4 : 0.1, e * 1.3, 0.042);
      s.tube(spline([[e * 0.1, 1.42, 0.05], [e * 0.3, 1.2, 0.07], [e * 0.22, 0.9, 0.06], [e * 0.1, 0.62, 0.05], [e * 0.18, 0.34, 0.05]], 4), 0.042, { k: 0.01 });
      acanthus(s, [[e * 0.18, 1.3, 0.05], [e * 0.34, 1.26, 0.08], [e * 0.46, 1.08, 0.03]], 0.17);
    }
    s.tube(oval([0, 2.12, 0.07], 0.35, 0.55), 0.05, { k: 0.008 });
    s.ell([0, 2.12, 0], [0.35, 0.55, 0.07], { k: 0.006 });
    drop(s, [0, 1.44, 0.1], 0.6, 0.11);
    acanthus(s, [[0, 0.72, 0.08], [0, 0.4, 0.1], [0, 0.06, 0.04]], 0.24);
    s.tube([[0, 3.2, 0.06], [0, 2.7, 0.08]], [0.05, 0.035], { k: 0.01 });
  }, 0.032);
  s.at({ pos: [0, 3.46, 0.07], scale: 1.25 }, () => s.piece(() => lionHead(s, [0, 0, 0], [0, -0.1, 1], [0, 1, 0], 0.5, 0.026), 0.034));
  s.at({ pos: [0, 1.86, -0.02], scale: 1.85 }, () => visage(s, 0.03, { female: true, hair: 'wavy', shout: true }));
}

/** capital, book and flowers hanging on a ribbon */
function emblem(s: Sculpt) {
  s.tone = '#eadfbd';
  s.nearTris = 18000;
  s.farTris = 700;
  s.piece(() => {
    for (const r of [0.13, 0.05]) s.ring([0, 2.5, 0.04], r, 0.02, [0, 0, 1], { k: 0.004 });
    s.ell([0, 2.5, 0], [0.15, 0.15, 0.04], { k: 0.004 });
    s.tube([[0, 2.36, 0.03], [0.01, 2.0, 0.04], [0, 1.5, 0.03], [0.01, 0.9, 0.03], [0, 0.2, 0.02]], 0.02, { k: 0.004, squash: [[0, 0, 1], 0.5] });
    const rib = (x: number, y: number, w: number, e: number) => s.tube(spline([[x, y, 0.03], [x + e * w * 0.35, y + 0.07, 0.06], [x + e * w * 0.7, y - 0.03, 0.03], [x + e * w, y + 0.05, 0.05], [x + e * w * 1.06, y - 0.1, 0.02]], 4), 0.03, { k: 0.005, squash: [[0, 0, 1], 0.4] });
    for (const e of SIDES) { rib(e * 0.12, 2.42, 0.36, e); rib(e * 0.03, 2.0, 0.24, e); rib(e * 0.05, 0.82, 0.34, e); rib(e * 0.04, 0.44, 0.24, e); }
    // Ionic capital lying aslant on a book and a square
    s.at({ pos: [0, 1.52, 0.06], rz: 24 }, () => {
      for (const e of SIDES) { for (const r of [0.095, 0.05]) s.ring([e * 0.23, 0, 0.05], r, 0.02, [0, 0, 1], { k: 0.003 }); s.ell([e * 0.23, 0, 0], [0.1, 0.1, 0.06], { k: 0.004 }); }
      s.slab([0, 0.08, 0.02], [0.56, 0.06, 0.12], 0.01, { k: 0.004 });
      s.slab([0, 0, 0.02], [0.4, 0.1, 0.1], 0.02, { k: 0.004 });
      for (let i = -3; i <= 3; i++) s.tube([[i * 0.05, -0.06, 0.05 - i * i * 0.004], [i * 0.047, -0.2, 0.05 - i * i * 0.004]], 0.022, { k: 0.003 });
    });
    s.slab([-0.18, 1.72, 0.02], [0.24, 0.17, 0.06], 0.008, { k: 0.004, rz: 30 });
    s.slab([0.2, 1.28, 0.02], [0.24, 0.17, 0.06], 0.008, { k: 0.004, rz: 26 });
    for (const [x, y, a] of [[0.32, 1.74, 50], [-0.34, 1.4, 60], [-0.2, 1.22, 40], [0.36, 1.46, 20]]) for (const d of [0, 32]) s.ell([x, y, 0.03], [0.1, 0.03, 0.02], { k: 0.004, rz: a + d });
    blossoms(s, [0, 0.76, 0.05], 0.12, 9, 0.045);
    blossoms(s, [0, 0.34, 0.04], 0.09, 7, 0.036);
    s.tube(oval([0, 0.1, 0.02], 0.045, 0.1, 0, 1, 14), 0.014, { k: 0.003 });
  }, 0.022);
}

const far: V2 = [18.29, -172.44], e_: V2 = [36.5, -225.8], w_: V2 = [24.28, -232.32], end: V2 = [6.31, -210.57];
const L = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const G = place(e_, w_), S = place(far, e_), D = place(w_, end);
const [g, sp, d] = [L(e_, w_), L(far, e_), L(w_, end)];
const an = (w: Omit<Work, 'artist' | 'year' | 'photo' | 'fixed' | 'about' | 'place'>): Work => ({ place: 'Graben 10', artist: 'Unknown', year: '1894–1895', photo: 'ankerhaus', fixed: true, about: 'Ornament of the insurance house that Otto Wagner built.', ...w });

export default works(
  an({ id: 'anker-archer-left', name: 'Boy with a bow, left', ...G(g / 2 - 2.7, 32.1, -1.48), build: (s) => archer(s, -1) }),
  an({ id: 'anker-archer-right', name: 'Boy with a bow, right', ...G(g / 2 + 2.7, 32.1, -1.48), build: (s) => archer(s, 1) }),
  an({ id: 'anker-tripods', name: 'Tripod on the roof', ...many([G(0.4, 26.4, -0.3), G(g - 0.4, 26.4, -0.3), D(d / 6 + 0.1, 26.4, -0.4), S(sp - sp / 11 - 0.1, 26.4, -0.4)]), build: tripod }),
  an({ id: 'anker-piers', name: 'Mask on the corner', ...many([G(0.95, 20.4, 0.05), G(g - 0.95, 20.4, 0.05), S(sp - 0.85, 20.4, 0.05), S(sp - sp / 11 - 0.1, 20.4, 0.05), D(0.85, 20.4, 0.05), D(d / 6 + 0.1, 20.4, 0.05)]), build: pier }),
  an({ id: 'anker-emblems', name: 'Emblem of architecture', ...many([-3.2, 3.2].map((x) => G(g / 2 + x, 21.2, 0.06))), build: emblem }),
);
