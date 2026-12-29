import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { NICHE, SIDES, TAU, attic, bare, beret, book, boots, capsa, chlamys, cloth, crisp, fixed, folds, globe, gown, headOf, mantle, openBook, post, rock, ruff, scroll, statuette, strand, trunk, turnTo, type Fig } from './museum-lib.ts';
import { capelet, chisel, churchModel, collar, compasses, ctx, hammer, hose, mallet, orphrey, palette, plant, plumedHat, raptor, rococo, scapular, schaube, skull, telescope } from './museum-rock.ts';
import { shoe, sleeve } from './park-lib.ts';

/** Scholars and artists from the Middle Ages to about 1800 on the attics of the two museums. */
const KHM = 'Kunsthistorisches Museum', NHM = 'Naturhistorisches Museum';
const open = (palm: V3, dir: V3, curl = 0.4, spread = 0.3) => ({ palm, dir, curl, spread });
const fineTool = (s: Sculpt, fn: () => void, cell = 0.0145) => s.detail(fn, cell, 0.8);
const T14 = { tris: 14000 };
/** shoes and sleeves under a long robe */
const under = (c: Fig, r = 0.066) => { const C = ctx(c); for (const e of SIDES) { shoe(C, e, {}); sleeve(C, e, r, { end: 1.92, amp: 0.013 }); } };
const robe = (c: Fig, q: number, o: Parameters<typeof gown>[2]) => { bare(c, SIDES, () => gown(c, q, { folds: 17, amp: 0.036, top: 0.2, ...o })); under(c); };
const old: HumanOpt = { age: 0.75, traits: { nose: 1.1, hook: 0.3, brow: 1.1, hollow: 0.3 } };
const wig: HumanOpt = { hair: 'wig', age: 0.35, traits: { jaw: 1.05, hollow: -0.3, nose: 1.05 } };

const men: Record<string, (s: Sculpt) => void> = {
  // ------------------------------------------------------------ natural history
  albertus: (s) => attic(s, { hair: 'tonsure', ...old, head: { yaw: -12, pitch: 8 }, side: 4, handL: [0.2, 1.1, 0.25], elbowL: [1, 0, -0.1], palmL: open([-0.4, 0.7, -0.4], [-0.3, 0.2, 1], 0.7), handR: [-0.28, 1.3, 0.3], elbowR: [-1, -0.5, 0], palmR: open([0.5, 0, 0.9], [0, 1, 0.1], 0.3, 0.2) }, (c, q) => {
    robe(c, q, { hem: 0.03, seed: 3, belt: 0 }); scapular(c, q, { hem: 0.17 }); mantle(c, q, { hem: 0.1, seed: 8, open: 0.18, folds: 11 }); capelet(c, q, { low: 0.2 });
    fineTool(s, () => book(s, add(c.j.gripL, [0.0, 0.1, 0.02]), 0.19, 0.27, 0.06, turnTo([-0.3, 0.25, 1])));
  }, T14),
  polo: (s) => attic(s, { hair: 'long', beard: 'full', age: 0.35, traits: { nose: 1.1, hook: 0.2 }, head: { yaw: 24, pitch: -4 }, side: -5, footL: [0.12, 0.07, 0], footR: [-0.15, 0.07, 0.15], handR: [-0.4, 1.2, 0.2], elbowR: [-1, -0.2, -0.1], holdR: [0.03, 1, 0.03], gripRadius: 0.018, handL: [0.24, 1.04, 0.24], elbowL: [1, 0, -0.2], holdL: [0.6, 0.3, 0.6] }, (c, q) => {
    const C = ctx(c); bare(c, SIDES, () => gown(c, q, { hem: 0.36, seed: 5, belt: 1, folds: 15, wide: 0.94, amp: 0.036 })); boots(c, { h: 0.3 }); for (const e of SIDES) sleeve(C, e, 0.072, { end: 1.9, amp: 0.015 });
    chlamys(c, q, -1, { hem: 0.2, seed: 6, wide: 0.28 });
    // fur cap, pouch, staff and letters of safe conduct
    s.detail(() => { const H = headOf(c); s.ell(H(0, 0.1, -0.01), [0.1, 0.085, 0.108], { k: 0.006 }); s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return H(Math.sin(a) * 0.105, 0.075, Math.cos(a) * 0.115 - 0.01); }), 0.034, { k: 0.008, bump: { size: 0.03, amp: 0.007 } }); s.ball(H(0, 0.19, -0.01), 0.018, { k: 0.006 }); s.slab(add(c.T(0.14, 0.0, 0.14), [0, 0, 0.03]), [0.12, 0.14, 0.06], 0.02, { k: 0.008 }); s.slab(add(c.T(0.14, 0.035, 0.14), [0, 0, 0.055]), [0.13, 0.07, 0.03], 0.012, { k: 0.004 }); scroll(s, add(c.j.gripL, [-0.08, -0.03, -0.06]), add(c.j.gripL, [0.08, 0.05, 0.08]), 0.03); }, 0.016, 0.8);
    const g = c.j.gripR; crisp(s, 0.018, () => { s.tube([[g[0] - 0.03, 0.02, g[2]], g, [g[0] + 0.02, 1.72, g[2] + 0.01]], 0.0165, { k: 0.003 }); s.ball([g[0] + 0.02, 1.74, g[2] + 0.01], 0.032, { k: 0.005 }); });
  }, { tris: 14000, shift: 0.08 }),
  gessner: (s) => attic(s, { hair: 'short', beard: 'full', age: 0.5, traits: { nose: 1.15, long: 1.05 }, head: { yaw: 10, pitch: 10 }, side: 4, handL: [0.2, 1.08, 0.27], elbowL: [1, 0, -0.2], palmL: open([0, 1, 0.1], [-0.4, 0, 1], 0.4), handR: [-0.24, 1.18, 0.3], elbowR: [-1, -0.1, 0], holdR: [0.1, 1, 0.1], gripRadius: 0.008 }, (c, q) => {
    robe(c, q, { hem: 0.1, seed: 4, wide: 0.8, belt: 1 }); schaube(c, q, { hem: 0.09, seed: 6, fur: true }); beret(c, { r: 0.14 });
    fineTool(s, () => { openBook(s, add(c.j.gripL, [-0.01, 0.02, 0.05]), 0.36, 0.25, turnTo([0, 1, 0.45], [0, 0, -1])); plant(s, c.j.gripR, [0.1, 1, 0.1], 0.3, 'star', 2); });
  }, T14),
  vesal: (s) => attic(s, { hair: 'curly', beard: 'short', age: 0.2, muscle: 0.4, traits: { nose: 1.1, brow: 1.1, frown: 0.3 }, head: { yaw: -26, pitch: 6 }, side: -5, footL: [0.13, 0.07, 0.0], footR: [-0.18, 0.07, 0.15], handR: [-0.34, 1.16, 0.3], elbowR: [-1, 0, -0.1], palmR: open([0, 1, 0.1], [-0.1, 0, 1], 0.6), handL: [0.26, 1.02, 0.18], elbowL: [1, 0, -0.5], fistL: true }, (c, q) => {
    hose(c, q, { seed: 3 }); chlamys(c, q, 1, { hem: 0.42, seed: 5, wide: 0.3 });
    fineTool(s, () => { skull(s, add(c.j.gripR, [0, 0.085, 0.03]), 0.088, turnTo([0.2, -0.1, 1])); for (const e of SIDES) s.tube([c.F(e * 0.02, 0.53, 0.02), c.F(e * 0.06, 0.535, 0.015), c.F(e * 0.05, 0.49, 0.02)], [0.014, 0.018, 0.008], { k: 0.004 }); });
    post(s, 0.36, -0.06, 0.62, 0.2, 0.22); s.detail(() => { book(s, [0.36, 0.67, -0.04], 0.23, 0.29, 0.07, turnTo([0, 1, 0], [0.3, 0, 1])); book(s, [0.35, 0.735, -0.04], 0.2, 0.26, 0.055, turnTo([0, 1, 0], [-0.2, 0, 1])); }, 0.0155, 0.8);
  }, { tris: 14000, shift: -0.12 }),
  clusius: (s) => attic(s, { hair: 'short', beard: 'goatee', ...old, head: { yaw: -14, pitch: 12 }, side: 5, handR: [-0.22, 1.2, 0.3], elbowR: [-1, -0.1, 0], holdR: [-0.1, 1, 0.1], gripRadius: 0.008, handL: [0.32, 0.98, 0.14], elbowL: [1, 0, -0.6], palmL: open([-0.6, 0, -0.8], [-0.3, -0.7, 0.4], 0.5) }, (c, q) => {
    robe(c, q, { hem: 0.04, seed: 7, belt: 1, wide: 0.92, folds: 19 }); for (const e of SIDES) { const S = e > 0 ? c.j.shoulderL : c.j.shoulderR; cloth(s, q, e, [[[0.07, S[1] + 0.07, 0.04], [0.15, S[1] + 0.07, -0.03], [0.2, S[1] + 0.02, -0.1]], [[0.13, 1.1, 0.16], [0.24, 1.12, 0.03], [0.22, 1.12, -0.14]], [[0.15, 0.12, 0.2], [0.29, 0.12, 0.04], [0.24, 0.12, -0.18]]], { folds: 5, amp: 0.04, top: 0.25, seed: 5 + e }); }
    ruff(c, 0.135); fineTool(s, () => { plant(s, c.j.gripR, [-0.1, 1, 0.1], 0.3, 'tulip', 1); for (let i = 0; i < 9; i++) s.ball(c.F(0, 0.44 - i * 0.04, 0.004), 0.012, { k: 0.004 }); });
    // a pot of tulips at his left
    s.piece(() => { s.tube([[0.4, 0.03, 0.04], [0.4, 0.14, 0.04], [0.4, 0.25, 0.04]], [0.07, 0.1, 0.115], { k: 0.006 }); s.ring([0.4, 0.25, 0.04], 0.115, 0.018, [0, 1, 0], { k: 0.005 }); }, 0.02);
    s.detail(() => { for (const [x, z, d, l] of [[0.36, 0.06, -0.15, 0.36], [0.42, 0.02, 0.05, 0.42], [0.45, 0.07, 0.22, 0.32]]) plant(s, [x, 0.3, z], [d, 1, 0.1], l, 'tulip', x * 40); }, 0.0155, 0.8);
  }, { tris: 14000, shift: -0.17 }),
  galilei: (s) => attic(s, { hair: 'balding', beard: 'full', age: 0.8, traits: { nose: 1.15, brow: 1.2 }, head: { yaw: 16, pitch: -14 }, side: -4, footL: [0.11, 0.07, 0], footR: [-0.16, 0.07, 0.14], handR: [-0.2, 1.08, 0.3], elbowR: [-1, 0, -0.1], holdR: [0.85, 0.5, 0.4], gripRadius: 0.032, handL: [0.22, 1.32, 0.3], elbowL: [1, -0.6, 0], palmL: open([-0.4, 0.5, 0.6], [0.2, 0.9, 0.3], 0.35, 0.5) }, (c, q) => {
    robe(c, q, { hem: 0.12, seed: 9, belt: 1, wide: 0.86 }); schaube(c, q, { hem: 0.1, seed: 3, puff: false }); collar(c, { r: 0.15 });
    const g = c.j.gripR, d = norm([0.85, 0.5, 0.4] as V3); fineTool(s, () => telescope(s, add(g, mul(d, -0.16)), add(g, mul(d, 0.36))));
    s.piece(() => { const G: V3 = [0.38, 0.21, 0.05]; s.ball(G, 0.15, { k: 0.004 }); s.ring(G, 0.165, 0.018, [0, 1, 0.1], { k: 0.004 }); s.ring(G, 0.157, 0.013, [1, 0.3, 0.2], { k: 0.004 }); s.drum([0.38, 0, 0.05], [0.38, 0.05, 0.05], 0.1, { k: 0.008 }); }, 0.022);
  }, { tris: 14000, shift: -0.15 }),
  tournefort: (s) => attic(s, { hair: 'allonge', age: 0.4, traits: { nose: 1.15, hook: 0.3, hollow: -0.3 }, head: { yaw: 18, pitch: 6 }, side: 4, handR: [-0.24, 1.2, 0.32], elbowR: [-1, 0, 0], holdR: [0, 1, 0.1], gripRadius: 0.008, handL: [0.34, 0.98, 0.18], elbowL: [1, 0, -0.5], palmL: open([-0.5, 0.2, -0.8], [0.1, -0.5, 1], 0.6) }, (c, q) => {
    rococo(c, q, { seed: 3, front: [36, 22, 20, 34], hem: 0.44, flare: 0.31 }); chlamys(c, q, 1, { hem: 0.24, seed: 7, wide: 0.27 });
    fineTool(s, () => { plant(s, c.j.gripR, [0, 1, 0.1], 0.32, 'bells', 1); book(s, add(c.j.gripL, [0.03, 0.04, -0.03]), 0.18, 0.26, 0.05, turnTo([-0.8, 0.1, 0.6])); }); trunk(s, 0.27, -0.13, 0.5, 0.1, 4);
  }, { tris: 14000, shift: -0.1 }),
  leibniz: (s) => attic(s, { hair: 'allonge', age: 0.55, traits: { nose: 1.2, hook: 0.35, long: 1.05, chin: 1.1 }, head: { yaw: -18, pitch: 4 }, side: -5, footL: [0.12, 0.07, 0], footR: [-0.17, 0.07, 0.15], handR: [0.02, 1.26, 0.2], elbowR: [-1, 0, 0], palmR: open([0.2, 0, -1], [1, 0.2, 0], 0.4), handL: [0.32, 0.96, 0.22], elbowL: [1, 0, -0.4], holdL: [0.4, 0.3, 0.9], gripRadius: 0.03 }, (c, q) => {
    rococo(c, q, { seed: 5, front: [36, 26, 24, 34], hem: 0.42, flare: 0.3 });
    // state mantle gathered on the left arm
    chlamys(c, q, -1, { hem: 0.1, seed: 9, wide: 0.32 }); cloth(s, q, 1, [[add(c.j.elbowL, [-0.05, 0.05, 0.05]), add(c.j.elbowL, [0.02, 0.07, 0]), add(c.j.elbowL, [0.07, 0.0, -0.07])], [add(c.j.elbowL, [-0.02, -0.3, 0.09]), add(c.j.elbowL, [0.06, -0.32, 0.04]), add(c.j.elbowL, [0.09, -0.28, -0.1])], [[0.24, 0.3, 0.14], [0.35, 0.24, 0.08], [0.36, 0.34, -0.12]]], { folds: 5, amp: 0.045, top: 0.5, seed: 4, hem: 0.05 });
    fineTool(s, () => scroll(s, add(c.j.gripL, [-0.07, -0.05, -0.12]), add(c.j.gripL, [0.08, 0.06, 0.16]), 0.032)); post(s, -0.36, -0.08, 0.5, 0.2, 0.2); fineTool(s, () => { book(s, [-0.36, 0.55, -0.06], 0.22, 0.28, 0.07, turnTo([0, 1, 0], [0.3, 0, 1])); book(s, [-0.35, 0.62, -0.06], 0.2, 0.25, 0.06, turnTo([0, 1, 0], [-0.4, 0, 1])); }, 0.0155);
  }, { tris: 14000, shift: 0.12 }),
  linne: (s) => attic(s, { ...wig, traits: { nose: 1.1, jaw: 0.95, smile: 0.5, hollow: -0.4, eyes: 1.1 }, head: { yaw: -16, pitch: 12 }, side: 5, handR: [-0.2, 1.22, 0.32], elbowR: [-1, 0, 0], holdR: [0.05, 1, 0.15], gripRadius: 0.008, handL: [0.22, 1.0, 0.24], elbowL: [1, 0, -0.3], palmL: open([-0.4, 0.8, -0.3], [-0.3, 0.1, 1], 0.6) }, (c, q) => {
    rococo(c, q, { seed: 6 }); fineTool(s, () => { plant(s, c.j.gripR, [0.05, 1, 0.15], 0.28, 'bells', 3); book(s, add(c.j.gripL, [0.0, 0.05, 0.02]), 0.18, 0.25, 0.05, turnTo([-0.3, 0.8, 0.5])); });
    // vasculum hanging at his side
    s.detail(() => { s.drum([0.3, 0.72, -0.04], [0.3, 0.72, 0.2], 0.07, { k: 0.005 }); for (const z of [-0.04, 0.2]) s.ring([0.3, 0.72, z], 0.07, 0.012, [0, 0, 1], { k: 0.004 }); strand(s, [[0.3, 0.78, -0.02], [0.2, 1.1, 0.0], c.F(0.02, 0.4, 0.012), add(c.j.shoulderR, [0.02, 0.09, 0.0])], 0.012, { k: 0.004 }); }, 0.0165, 0.8); rock(s, [-0.3, 0.08, -0.1], [0.14, 0.12, 0.12], 3);
  }, { tris: 14000, shift: 0.06 }),
  buffon: (s) => attic(s, { ...wig, age: 0.5, girth: 1.08, traits: { nose: 1.15, jaw: 1.1, chin: 1.1, brow: 1.1, hollow: -0.3 }, head: { yaw: 22, pitch: -6 }, side: -6, footL: [0.12, 0.07, 0], footR: [-0.18, 0.07, 0.16], handR: [-0.38, 1.0, 0.24], elbowR: [-1, 0, -0.3], palmR: open([0.2, 0.7, 0.6], [-0.3, 0, 1], 0.35, 0.4), handL: [0.34, 0.94, 0.12], elbowL: [1, 0, -0.4], palmL: open([0, -1, 0], [0.1, -0.2, 1], 0.4) }, (c, q) => {
    rococo(c, q, { seed: 8, front: [38, 32, 36, 48], hem: 0.46, flare: 0.31, tail: true }); post(s, 0.38, 0.02, 0.76, 0.2, 0.22);
    // a bird of prey sits before the block
    s.piece(() => s.slab([0.38, 0.05, 0.2], [0.24, 0.1, 0.2], 0.012, { k: 0.01 }), 0.022); raptor(s, [0.38, 0.1, 0.2], 0.4, 0.018, { look: 30 });
  }, { tris: 14000, shift: -0.15 }),
  jacquin: (s) => attic(s, { ...wig, traits: { nose: 1.05, jaw: 1.0, long: 0.96, smile: 0.3 }, head: { yaw: 12, pitch: 14 }, side: 4, handR: [-0.1, 1.06, 0.32], elbowR: [-1, 0, -0.1], palmR: open([0.3, 0.6, -0.4], [0.8, 0, 0.5], 0.5), handL: [0.2, 1.04, 0.32], elbowL: [1, 0, -0.1], palmL: open([-0.3, 0.6, -0.4], [-0.8, 0, 0.5], 0.5) }, (c, q) => {
    rococo(c, q, { seed: 9, front: [38, 26, 26, 40] }); chlamys(c, q, -1, { hem: 0.3, seed: 4, wide: 0.27 });
    s.detail(() => { const p = add(lerp(c.j.gripL, c.j.gripR, 0.5), [0, 0.03, 0.04]); s.tube([add(p, [0, -0.06, 0]), add(p, [0, 0.02, 0]), add(p, [0, 0.07, 0])], [0.055, 0.075, 0.086], { k: 0.005 }); s.ring(add(p, [0, 0.07, 0]), 0.086, 0.013, [0, 1, 0], { k: 0.004 }); for (let i = 0; i < 9; i++) { const a = i * 0.698, u: V3 = [Math.sin(a), 0, Math.cos(a)]; s.tube([add(p, [0, 0.07, 0]), add(add(p, mul(u, 0.06)), [0, 0.2, 0]), add(add(p, mul(u, 0.14)), [0, 0.22, 0]), add(add(p, mul(u, 0.19)), [0, 0.13, 0])], [0.012, 0.026, 0.022, 0.004], { k: 0.004 }); } plant(s, add(p, [0, 0.1, 0]), [0, 1, 0], 0.24, 'star', 1); }, 0.0155, 0.8); trunk(s, 0.27, -0.13, 0.5, 0.1, 6);
  }, { tris: 14000, shift: -0.1 }),
  hauy: (s) => attic(s, { hair: 'long', age: 0.6, traits: { nose: 1.1, hollow: 0.2, smile: 0.2 }, head: { yaw: -20, pitch: 14 }, side: 5, handR: [-0.2, 1.22, 0.32], elbowR: [-1, 0, 0], palmR: open([0, 1, 0], [0.2, 0.1, 1], 0.7), handL: [0.26, 1.0, 0.2], elbowL: [1, 0, -0.3], palmL: open([-0.6, 0.5, -0.5], [-0.3, 0, 1], 0.6) }, (c, q) => {
    robe(c, q, { hem: 0.03, seed: 11, belt: 1, wide: 0.9 }); mantle(c, q, { hem: 0.14, seed: 4, open: 0.2 }); collar(c, { bands: true });
    fineTool(s, () => { for (let i = 0; i < 12; i++) s.ball(c.F(0, 0.36 - i * 0.045, 0.003), 0.011, { k: 0.004 }); const H = headOf(c); s.ell(H(0, 0.095, -0.03), [0.083, 0.055, 0.09], { k: 0.005 }); book(s, add(c.j.gripL, [0, 0.06, 0]), 0.17, 0.24, 0.045, turnTo([-0.6, 0.4, 0.5]));
      // crystal: a six-sided prism with pyramids
      const p = add(c.j.gripR, [0, 0.09, 0.01]); s.frustum(Array.from({ length: 6 }, (_, i) => [p[0] + Math.sin(i * 1.047) * 0.05, p[2] + Math.cos(i * 1.047) * 0.05]) as never, Array.from({ length: 6 }, (_, i) => [p[0] + Math.sin(i * 1.047) * 0.05, p[2] + Math.cos(i * 1.047) * 0.05]) as never, p[1] - 0.05, p[1] + 0.05); s.frustum(Array.from({ length: 6 }, (_, i) => [p[0] + Math.sin(i * 1.047) * 0.05, p[2] + Math.cos(i * 1.047) * 0.05]) as never, Array.from({ length: 6 }, (_, i) => [p[0] + Math.sin(i * 1.047) * 0.004, p[2] + Math.cos(i * 1.047) * 0.004]) as never, p[1] + 0.05, p[1] + 0.12); });
    post(s, 0.36, -0.08, 0.3, 0.2, 0.2); s.piece(() => { for (const [x, z, r, h] of [[0.33, -0.08, 0.05, 0.3], [0.4, -0.05, 0.04, 0.22], [0.37, -0.13, 0.035, 0.17]]) s.tube([[x, 0.28, z], [x + 0.01, 0.28 + h * 0.75, z], [x + 0.01, 0.28 + h, z]], [r, r, 0.005], { k: 0.003 }); }, 0.018);
  }, { tris: 14000, shift: -0.12 }),
  fabricius: (s) => attic(s, { hair: 'wavy', beard: 'mutton', age: 0.4, traits: { nose: 1.05, jaw: 1.05 }, head: { yaw: 14, pitch: 18 }, side: -4, footL: [0.12, 0.07, 0], footR: [-0.15, 0.07, 0.14], handR: [-0.06, 1.24, 0.34], elbowR: [-1, 0, 0], holdR: [0.6, 0.6, 0.2], gripRadius: 0.011, handL: [0.18, 1.04, 0.32], elbowL: [1, 0, -0.1], palmL: open([0, 1, 0.1], [-0.6, 0, 0.8], 0.4) }, (c, q) => {
    rococo(c, q, { seed: 10, stock: true, front: [38, 34, 40, 60], hem: 0.44, tail: true, cuffs: 0.9 });
    fineTool(s, () => { const g = c.j.gripR, d = norm([0.6, 0.6, 0.2] as V3); s.tube([add(g, mul(d, -0.06)), add(g, mul(d, 0.09))], 0.011, { k: 0.003 }); s.ring(add(g, mul(d, 0.15)), 0.058, 0.011, norm([0.2, -0.4, 1]), { k: 0.003 }); const b = add(c.j.gripL, [-0.02, 0.035, 0.05]), B = turnTo([0, 1, 0.25], [0, 0, -1]); s.slab(b, [0.26, 0.2, 0.045], 0.005, { k: 0.003, basis: B }); for (let i = 0; i < 6; i++) { const o = add(b, add(mul(B[0], -0.08 + (i % 3) * 0.08), add(mul(B[1], i < 3 ? 0.045 : -0.045), mul(B[2], 0.026)))); s.ell(o, [0.012, 0.022, 0.012], { k: 0.003, basis: B }); for (const e of SIDES) s.ell(add(o, add(mul(B[0], e * 0.018), mul(B[1], 0.008))), [0.018, 0.013, 0.005], { k: 0.003, basis: B }); } });
    trunk(s, -0.27, -0.13, 0.5, 0.1, 7);
  }, { tris: 14000, shift: 0.1 }),
  jussieu: (s) => attic(s, { hair: 'short', ...old, head: { yaw: -24, pitch: 2 }, side: 5, handR: [-0.36, 1.08, 0.24], elbowR: [-1, 0, -0.2], holdR: [-0.2, 1, 0.2], gripRadius: 0.01, handL: [0.28, 0.98, 0.18], elbowL: [1, 0, -0.4], palmL: open([-0.7, 0.2, -0.6], [-0.1, -0.3, 1], 0.6) }, (c, q) => {
    rococo(c, q, { seed: 12, stock: true, front: [36, 24, 24, 40], hem: 0.34, flare: 0.3, cuffs: 0.85 }); chlamys(c, q, 1, { hem: 0.12, seed: 9, wide: 0.3 });
    fineTool(s, () => { plant(s, c.j.gripR, [-0.2, 1, 0.2], 0.36, 'fern', 1); book(s, add(c.j.gripL, [0.02, 0.05, 0]), 0.2, 0.28, 0.06, turnTo([-0.7, 0.2, 0.6])); });
  }, T14),
  mineral: (s) => attic(s, { hair: 'wavy', beard: 'sideburns', age: 0.3, traits: { nose: 1.05, jaw: 1.08 }, head: { yaw: 18, pitch: 10 }, side: -5, footL: [0.12, 0.07, -0.02], footR: [-0.17, 0.22, 0.2], kneeR: [-0.4, 0.2, 1], handR: [-0.36, 0.96, 0.2], elbowR: [-1, 0, -0.4], holdR: [0.1, 0.5, 1], gripRadius: 0.015, handL: [0.2, 1.16, 0.32], elbowL: [1, 0, 0], palmL: open([0, 1, 0], [-0.2, 0.1, 1], 0.7) }, (c, q) => {
    rococo(c, q, { seed: 13, stock: true, front: [40, 40, 56, 80], hem: 0.4, tail: true, cuffs: 0, long: 0.0, boots: true }); boots(c, { h: 0.33 });
    rock(s, [-0.2, 0.08, 0.2], [0.17, 0.11, 0.13], 5); rock(s, [0.27, 0.14, -0.1], [0.12, 0.2, 0.12], 8); fineTool(s, () => { hammer(s, c.j.gripR, [0.1, 0.5, 1], 0.36, 0.13, 0.045); rock(s, add(c.j.gripL, [0, 0.065, 0.01]), [0.065, 0.055, 0.06], 6); });
  }, { tris: 14000, shift: -0.04 }),
  reise: (s) => attic(s, { hair: 'short', age: 0.2, traits: { nose: 1.0, jaw: 1.0, brow: 1.1 }, head: { yaw: -28, pitch: -6 }, side: 5, handR: [-0.38, 1.24, 0.22], elbowR: [-1, 0, -0.1], holdR: [0, 1, 0], gripRadius: 0.018, handL: [0.24, 1.06, 0.26], elbowL: [1, 0, -0.2], palmL: open([-0.2, 0.8, -0.3], [-0.4, 0, 1], 0.6) }, (c, q) => {
    rococo(c, q, { seed: 14, stock: true, front: [36, 18, 16, 30], hem: 0.36, cuffs: 0.8, boots: true }); boots(c, { h: 0.3, plain: true }); mantle(c, q, { hem: 0.16, seed: 7, open: 0.24, wide: 0.3, collar: true });
    const g = c.j.gripR; crisp(s, 0.016, () => { s.tube([[g[0], 0.02, g[2]], [g[0], 1.58, g[2]]], 0.017, { k: 0.003 }); s.slab([g[0], 1.5, g[2] + 0.012], [0.065, 0.28, 0.03], 0.005, { k: 0.003 }); s.ball([g[0], 1.66, g[2]], 0.026, { k: 0.006 }); }); fineTool(s, () => openBook(s, add(c.j.gripL, [-0.02, 0.03, 0.05]), 0.28, 0.2, turnTo([0, 1, 0.45], [0, 0, -1])));
    // shells and a palm stump at his foot
    trunk(s, 0.19, -0.16, 0.42, 0.09, 9);
  }, { tris: 14000, shift: 0.04 }),
  knochen: (s) => attic(s, { hair: 'curly', age: 0.55, girth: 1.08, traits: { nose: 1.2, hook: 0.2, jaw: 1.1, brow: 1.1 }, head: { yaw: 14, pitch: 14 }, side: 4, handL: [0.3, 1.02, 0.28], elbowL: [1, 0, -0.2], palmL: open([0, 1, 0.1], [0, 0, 1], 0.5), handR: [-0.06, 1.14, 0.34], elbowR: [-1, 0, 0], palmR: open([0.3, -0.8, 0], [0.9, 0, 0.4], 0.4) }, (c, q) => {
    robe(c, q, { hem: 0.3, seed: 15, wide: 0.8, belt: 0 }); schaube(c, q, { hem: 0.1, seed: 8, puff: false, w: 0.2 }); collar(c, { r: 0.13 }); chlamys(c, q, 1, { hem: 0.16, seed: 2, wide: 0.29 });
    // skull of a primeval beast
    fineTool(s, () => { const p = add(c.j.gripL, [-0.03, 0.09, 0.05]); s.tube([add(p, [0.06, 0.02, -0.03]), add(p, [-0.03, 0.015, 0.03]), add(p, [-0.14, -0.015, 0.09])], [0.08, 0.06, 0.035], { k: 0.01 }); for (const e of SIDES) { s.ball(add(p, [0.015 + e * 0.028, 0.045, 0.02 + e * 0.052]), 0.022, { k: 0.005, cut: true }); s.tube([add(p, [-0.13, -0.03, 0.08 + e * 0.02]), add(p, [-0.16, -0.075, 0.1 + e * 0.02]), add(p, [-0.13, -0.11, 0.1 + e * 0.02])], [0.014, 0.011, 0.004], { k: 0.004 }); } s.tube([add(p, [0.06, -0.05, -0.02]), add(p, [-0.02, -0.06, 0.03]), add(p, [-0.1, -0.055, 0.075])], [0.022, 0.018, 0.012], { k: 0.005 }); });
    s.piece(() => { strand(s, [[-0.34, 0.03, 0.1], [-0.35, 0.3, 0.02], [-0.3, 0.62, -0.06]], [0.065, 0.045, 0.075], { k: 0.01 }); s.ball([-0.27, 0.64, -0.03], 0.05, { k: 0.02 }); }, 0.02);
  }, { tris: 14000, shift: 0.08 }),
  // ------------------------------------------------------------ history of art
  isidor: (s) => attic(s, { hair: 'curly', beard: 'short', age: 0.3, locks: { vol: 1.3 }, traits: { nose: 1.1, brow: 1.1 }, head: { yaw: -16, pitch: 8 }, side: 5, footL: [0.12, 0.07, 0], footR: [-0.16, 0.07, 0.13], handR: [-0.3, 1.14, 0.3], elbowR: [-1, 0, -0.1], palmR: open([0, 1, 0.1], [-0.1, 0.1, 1], 0.4), handL: [0.16, 0.98, 0.22], elbowL: [1, 0, -0.2], fistL: true }, (c, q) => {
    const C = ctx(c); bare(c, SIDES, () => gown(c, q, { hem: 0.5, seed: 4, belt: 1, folds: 15, wide: 0.95, amp: 0.036 })); for (const e of SIDES) { sleeve(C, e, 0.068, { end: 1.93, amp: 0.013 }); shoe(C, e, {}); } chlamys(c, q, -1, { hem: 0.2, seed: 6, wide: 0.3 });
    orphrey(c, [[c.F(-0.11, 0.44, 0.012), c.F(-0.05, 0.4, 0.014), c.F(0.0, 0.39, 0.014), c.F(0.05, 0.4, 0.014), c.F(0.11, 0.44, 0.012)]], 0.022);
    s.detail(() => { s.ell(add(c.j.shoulderR, [0.04, 0.02, 0.09]), [0.034, 0.034, 0.02], { k: 0.005 }); s.slab(add(c.T(0.1, 0.02, 0.17), [0, 0, 0.02]), [0.13, 0.15, 0.06], 0.02, { k: 0.01 }); s.slab(add(c.T(0.1, 0.06, 0.17), [0, 0, 0.048]), [0.14, 0.07, 0.03], 0.012, { k: 0.004 }); }, 0.016, 0.8);
    churchModel(s, add(c.j.gripR, [0, 0.0, 0.03]), 0.3, 'dome', -10);
  }, { tris: 15000 }),
  bernward: (s) => attic(s, { hair: 'long', hat: 'mitre', age: 0.35, traits: { nose: 1.05, hollow: 0.2 }, head: { yaw: 10, pitch: 18 }, side: -4, handR: [-0.32, 0.94, 0.24], elbowR: [-1, 0, -0.3], palmR: open([0.3, 0.6, 0.5], [-0.1, -0.1, 1], 0.4), handL: [0.2, 1.1, 0.28], elbowL: [1, 0, -0.1], holdL: [0, 1, 0.1], gripRadius: 0.02 }, (c, q) => {
    robe(c, q, { hem: 0.03, seed: 5, belt: 0 }); scapular(c, q, { hem: 0.24, w: 0.1, seed: 6 }); mantle(c, q, { hem: 0.12, seed: 9, open: 0.14, folds: 12 });
    const N = c.j.neck; orphrey(c, [-1, 1].map((e): V3[] => [add(N, [e * 0.075, -0.02, 0.09]), add(N, [e * 0.115, -0.2, 0.165]), [e * 0.17, 0.85, 0.215], [e * 0.19, 0.14, 0.235]])); s.detail(() => { s.slab(add(N, [0, -0.13, 0.17]), [0.17, 0.05, 0.03], 0.012, { k: 0.005 }); s.ell(add(N, [0, -0.13, 0.19]), [0.026, 0.026, 0.012], { k: 0.004 }); const g = c.j.gripL; s.tube([add(g, [0, -0.09, 0]), add(g, [0, 0.12, 0.01])], 0.018, { k: 0.004 }); s.slab(add(g, [0, 0.2, 0.012]), [0.05, 0.26, 0.03], 0.008, { k: 0.004 }); s.slab(add(g, [0, 0.23, 0.012]), [0.18, 0.05, 0.03], 0.008, { k: 0.004 }); }, 0.016, 0.8);
  }, T14),
  eligius: (s) => attic(s, { hair: 'long', hat: 'mitre', beard: 'long', age: 0.7, traits: { nose: 1.15 }, head: { yaw: -12, pitch: 4 }, side: 4, handR: [-0.36, 1.0, 0.24], elbowR: [-1, 0, -0.3], holdR: [0.1, 0.6, 0.8], gripRadius: 0.015, handL: [0.06, 1.14, 0.28], elbowL: [1, 0, -0.1], fistL: true }, (c, q) => {
    robe(c, q, { hem: 0.03, seed: 8, belt: 0 }); mantle(c, q, { hem: 0.1, seed: 3, open: 0.12, folds: 12 });
    const N = c.j.neck, g = c.j.gripL; orphrey(c, [[add(N, [-0.075, -0.02, 0.09]), add(N, [-0.08, -0.18, 0.17]), add(g, [-0.02, 0.04, 0.03]), [-0.05, 0.75, 0.23], [-0.13, 0.14, 0.24]], [add(N, [0.075, -0.02, 0.09]), add(N, [0.1, -0.2, 0.165]), add(g, [0.05, 0.0, 0.02]), [0.13, 0.72, 0.22], [0.2, 0.14, 0.235]]]);
    folds(s, [0, 1, 2, 3].map((i): V3[] => [add(g, [0.03, -0.03 - i * 0.02, 0.0]), add(g, [0.12, -0.12 - i * 0.05, -0.05]), [0.25, 0.85 - i * 0.09, 0.08]]), 0.016);
    fineTool(s, () => hammer(s, c.j.gripR, [0.1, 0.6, 0.8], 0.34, 0.14, 0.05)); trunk(s, 0.36, 0.02, 0.36, 0.12, 5); s.piece(() => { s.slab([0.36, 0.42, 0.04], [0.15, 0.1, 0.22], 0.012, { k: 0.008 }); s.tube([[0.36, 0.44, 0.14], [0.36, 0.46, 0.28]], [0.045, 0.01], { k: 0.01 }); }, 0.02);
  }, { tris: 14000, shift: -0.12 }),
  alcuin: (s) => attic(s, { hair: 'tonsure', beard: 'short', ...old, head: { yaw: 18, pitch: 12 }, side: 4, handL: [0.12, 1.12, 0.32], elbowL: [1, 0, 0], palmL: open([0, 1, 0.2], [-0.6, 0, 0.8], 0.4), handR: [-0.06, 1.2, 0.36], elbowR: [-1, 0, 0], holdR: [0, 0.8, 0.4], gripRadius: 0.007 }, (c, q) => {
    robe(c, q, { hem: 0.03, seed: 12, belt: 0, wide: 1.05, folds: 19 }); scapular(c, q, { hem: 0.22, w: 0.13, seed: 9 }); capelet(c, q, { low: 0.18, seed: 7 });
    for (const [E, A, e] of [[c.j.elbowL, c.j.handL, 1], [c.j.elbowR, c.j.handR, -1]] as Array<[V3, V3, number]>) cloth(s, q, 1, [[add(E, [e * 0.03, 0.02, -0.03]), lerp(E, A, 0.45), lerp(E, A, 0.88)], [add(E, [e * 0.04, -0.14, -0.03]), add(lerp(E, A, 0.45), [e * 0.03, -0.16, 0]), add(lerp(E, A, 0.88), [e * 0.02, -0.1, 0])], [add(E, [e * 0.03, -0.24, -0.02]), add(lerp(E, A, 0.45), [e * 0.03, -0.32, 0]), add(lerp(E, A, 0.88), [e * 0.02, -0.26, 0])]], { folds: 4, amp: 0.03, top: 0.5, seed: 5 + e, clear: false });
    fineTool(s, () => { openBook(s, add(c.j.gripL, [-0.05, 0.03, 0.05]), 0.36, 0.25, turnTo([0, 1, 0.4], [0, 0, -1])); s.tube([add(c.j.gripR, [0, -0.09, -0.03]), c.j.gripR, add(c.j.gripR, [0, 0.13, 0.07])], [0.004, 0.008, 0.02], { k: 0.003 }); }); post(s, 0.36, -0.1, 0.4, 0.2, 0.2);
  }, { tris: 14000, shift: -0.12 }),
  sens: (s) => attic(s, { hair: 'bob', age: 0.3, traits: { nose: 1.1, jaw: 1.05 }, head: { yaw: -20, pitch: 6 }, side: -5, footL: [0.12, 0.07, 0], footR: [-0.16, 0.07, 0.14], handR: [-0.33, 1.1, 0.22], elbowR: [-1, 0, -0.2], holdR: [0, 1, 0], gripRadius: 0.02, handL: [0.26, 1.02, 0.26], elbowL: [1, 0, -0.2], palmL: open([-0.4, -0.2, -0.8], [-0.4, -0.7, 0.5], 0.7) }, (c, q) => {
    const C = ctx(c); bare(c, SIDES, () => gown(c, q, { hem: 0.32, seed: 9, belt: 1, folds: 15, wide: 0.94, amp: 0.036 })); for (const e of SIDES) { sleeve(C, e, 0.07, { end: 1.93, amp: 0.013 }); shoe(C, e, {}); } capelet(c, q, { low: 0.24, seed: 3 });
    s.detail(() => { const H = headOf(c); s.tube([H(0, 0.09, -0.01), H(0, 0.15, -0.02), H(0, 0.185, -0.03)], [0.102, 0.09, 0.05], { k: 0.01 }); s.ring(H(0, 0.075, -0.01), 0.104, 0.017, H.u, { k: 0.005 }); compasses(s, add(c.j.gripL, [0, 0.03, 0.01]), [-0.05, -1, 0.15], 0.4, 0.09); }, 0.0155, 0.8);
    const g = c.j.gripR; crisp(s, 0.018, () => { s.slab([g[0], 0.82, g[2]], [0.036, 1.6, 0.026], 0.004, { k: 0.003 }); for (let i = 0; i < 9; i++) s.slab([g[0], 0.2 + i * 0.16, g[2] + 0.014], [0.03, 0.012, 0.012], 0.002, { k: 0.002 }); });
    // capital of a column with buds
    s.piece(() => { s.drum([0.29, 0.02, 0.04], [0.29, 0.14, 0.04], 0.1, { k: 0.006 }); s.tube([[0.29, 0.14, 0.04], [0.29, 0.26, 0.04], [0.29, 0.34, 0.04]], [0.095, 0.11, 0.15], { k: 0.006 }); s.ring([0.29, 0.15, 0.04], 0.1, 0.018, [0, 1, 0], { k: 0.005 }); s.slab([0.29, 0.375, 0.04], [0.32, 0.06, 0.32], 0.008, { k: 0.005 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; strand(s, [[0.29 + Math.sin(a) * 0.1, 0.17, 0.04 + Math.cos(a) * 0.1], [0.29 + Math.sin(a) * 0.135, 0.28, 0.04 + Math.cos(a) * 0.135], [0.29 + Math.sin(a) * 0.17, 0.31, 0.04 + Math.cos(a) * 0.17]], [0.024, 0.03, 0.036], { k: 0.008 }); } }, 0.018);
  }, T14),
  steinbach: (s) => attic(s, { hair: 'long', beard: 'long', age: 0.6, traits: { nose: 1.1, brow: 1.1 }, head: { yaw: 16, pitch: 10 }, side: 5, handL: [0.24, 1.06, 0.3], elbowL: [1, 0, -0.2], palmL: open([0, 1, 0.1], [-0.2, 0, 1], 0.5), handR: [-0.3, 1.0, 0.24], elbowR: [-1, 0, -0.3], holdR: [0.2, 0.9, 0.3], gripRadius: 0.014 }, (c, q) => {
    robe(c, q, { hem: 0.05, seed: 10, belt: 1, folds: 19 }); mantle(c, q, { hem: 0.12, seed: 6, open: 0.22, folds: 11 }); beret(c, { r: 0.125, tilt: 0 });
    fineTool(s, () => { compasses(s, add(c.j.gripR, [0, 0.08, 0.02]), [0.0, -1, 0.2], 0.32, 0.07); s.slab(c.F(-0.12, 0.03, 0.02), [0.1, 0.12, 0.05], 0.018, { k: 0.008 }); }); churchModel(s, add(c.j.gripL, [0, 0.0, 0.05]), 0.36, 'towers', 14);
  }, { tris: 15000 }),
  duerer: (s) => attic(s, { hair: 'long', beard: 'goatee', age: 0.2, locks: { vol: 1.35 }, traits: { nose: 1.15, long: 1.06, hollow: 0.15 }, head: { yaw: -10, pitch: 2 }, side: -5, footL: [0.12, 0.07, 0], footR: [-0.16, 0.07, 0.14], handR: [-0.02, 1.22, 0.24], elbowR: [-1, 0, 0], palmR: open([0.3, 0, -1], [0.9, 0.3, 0.1], 0.5), handL: [0.28, 1.02, 0.24], elbowL: [1, 0, -0.3], palmL: open([-0.6, 0.4, -0.6], [-0.3, 0, 1], 0.6) }, (c, q) => {
    hose(c, q, { low: 0.42 }); schaube(c, q, { hem: 0.28, seed: 9, fur: true }); fineTool(s, () => { const b = turnTo([-0.5, 0.3, 0.9]); s.slab(add(c.j.gripL, [0.02, 0.1, 0.01]), [0.26, 0.34, 0.025], 0.004, { k: 0.003, basis: b }); s.tube([add(c.j.gripL, [-0.02, 0.0, 0.05]), add(c.j.gripL, [-0.06, 0.26, 0.05])], [0.009, 0.005], { k: 0.003 }); });
    // his curls fall over the collar
    s.detail(() => { const H = headOf(c); for (const e of SIDES) for (let i = 0; i < 5; i++) strand(s, [H(e * (0.085 - i * 0.008), 0.0, 0.02 - i * 0.024), H(e * (0.115 - i * 0.012), -0.09, 0.02 - i * 0.03), H(e * (0.105 - i * 0.012), -0.17, 0.045 - i * 0.034), H(e * (0.12 - i * 0.014), -0.23, 0.05 - i * 0.036)], [0.017, 0.022, 0.02, 0.007], { k: 0.004, folds: { n: 2, amp: 0.004, twist: 16 } }); }, 0.0145, 0.8);
  }, T14),
  malerR: (s) => attic(s, { hair: 'long', age: 0.05, traits: { nose: 0.98, jaw: 0.92, lips: 1.1, hollow: -0.4, brow: 0.5 }, head: { yaw: 20, pitch: 4 }, side: 6, footL: [0.1, 0.07, 0], footR: [-0.16, 0.07, 0.15], handL: [0.24, 1.08, 0.28], elbowL: [1, 0, -0.2], palmL: open([0, 1, 0], [-0.3, 0, 1], 0.5), handR: [-0.24, 1.18, 0.32], elbowR: [-1, 0, 0], holdR: [0.5, 0.6, 0.5], gripRadius: 0.007 }, (c, q) => {
    const C = ctx(c); for (const e of SIDES) shoe(C, e, { square: true }); bare(c, SIDES, () => gown(c, q, { hem: 0.62, seed: 6, belt: 1, folds: 17, wide: 0.95, amp: 0.036 })); for (const e of SIDES) { const [S, E] = e > 0 ? [c.j.shoulderL, c.j.elbowL] : [c.j.shoulderR, c.j.elbowR]; strand(s, [add(S, [0, 0.02, 0]), lerp(S, E, 0.35), lerp(S, E, 0.72), lerp(S, E, 0.9)], [0.085, 0.105, 0.095, 0.07], { k: 0.02, folds: { n: 9, amp: 0.013, phase: e } }); sleeve(C, e, 0.06, { end: 1.93, amp: 0.012 }); }
    chlamys(c, q, 1, { hem: 0.26, seed: 5, wide: 0.29 }); beret(c, { r: 0.145, tilt: 0.3 }); fineTool(s, () => { palette(s, add(c.j.gripL, [0.0, 0.03, 0.06]), turnTo([0, 1, 0.5], [-0.4, 0, 1])); s.tube([add(c.j.gripR, [-0.06, -0.08, -0.06]), add(c.j.gripR, [0.09, 0.11, 0.09]), add(c.j.gripR, [0.115, 0.14, 0.115])], [0.006, 0.007, 0.011], { k: 0.003 }); });
    post(s, -0.34, -0.12, 0.42, 0.2, 0.2);
  }, { tris: 14000, shift: 0.1 }),
  bildhauerR: (s) => attic(s, { hair: 'curly', beard: 'curly', age: 0.65, muscle: 1.2, girth: 1.06, traits: { nose: 1.2, brow: 1.3, frown: 0.4 }, head: { yaw: 20, pitch: 14 }, side: -5, footL: [0.15, 0.07, 0.14], footR: [-0.12, 0.07, -0.02], handR: [-0.38, 1.0, 0.24], elbowR: [-1, 0, -0.4], holdR: [0.2, 0.7, 0.7], gripRadius: 0.016, handL: [0.28, 1.06, 0.26], elbowL: [1, 0, -0.1], holdL: [0.4, -0.9, 0.2] }, (c, q) => {
    const C = ctx(c); for (const e of SIDES) shoe(C, e, {}); bare(c, SIDES, () => gown(c, q, { hem: 0.56, seed: 11, belt: 1, folds: 15, wide: 0.94, amp: 0.036 })); scapular(c, q, { hem: 0.44, w: 0.15, seed: 7 }); for (const e of SIDES) { const [S, E, A] = e > 0 ? [c.j.shoulderL, c.j.elbowL, c.j.handL] : [c.j.shoulderR, c.j.elbowR, c.j.handR]; strand(s, [add(S, [0, 0.01, 0]), lerp(S, E, 0.5), E, lerp(E, A, 0.2)], [0.08, 0.086, 0.076, 0.068], { k: 0.02, folds: { n: 7, amp: 0.012, twist: 0.8 } }); s.ring(lerp(E, A, 0.22), 0.063, 0.018, norm(sub(A, E)), { k: 0.008 }); }
    fineTool(s, () => { mallet(s, c.j.gripR, [0.2, 0.7, 0.7]); chisel(s, c.j.gripL, [0.4, -0.9, 0.2]); }); post(s, 0.4, 0.06, 0.2, 0.24, 0.24); statuette(s, [0.4, 0.2, 0.08], 0.66, 0.018, 'boy', -30);
  }, { tris: 15000, shift: -0.18 }),
  baumeisterR: (s) => attic(s, { hair: 'balding', beard: 'full', age: 0.7, traits: { nose: 1.15, jaw: 1.05 }, head: { yaw: -18, pitch: 8 }, side: 4, handR: [-0.28, 1.14, 0.3], elbowR: [-1, 0, -0.1], palmR: open([0, 1, 0], [0.1, 0, 1], 0.4), handL: [0.32, 0.98, 0.2], elbowL: [1, 0, -0.4], holdL: [0.3, 0.3, 0.9], gripRadius: 0.03 }, (c, q) => {
    robe(c, q, { hem: 0.04, seed: 13, belt: 1, wide: 0.88, folds: 17 }); schaube(c, q, { hem: 0.12, seed: 4, puff: true }); churchModel(s, add(c.j.gripR, [0, 0.0, 0.04]), 0.32, 'palace', -12); fineTool(s, () => scroll(s, add(c.j.gripL, [-0.06, -0.06, -0.15]), add(c.j.gripL, [0.06, 0.06, 0.18]), 0.034)); capsa(s, [0.36, 0.0, -0.08], 0.1, 0.3);
  }, { tris: 15000, shift: -0.1 }),
  goldschmied: (s) => attic(s, { hair: 'short', beard: 'full', age: 0.3, muscle: 0.4, traits: { nose: 1.15, hook: 0.3, brow: 1.2, frown: 0.3 }, head: { yaw: 24, pitch: 0 }, side: -6, footL: [0.12, 0.07, 0], footR: [-0.19, 0.07, 0.16], handL: [0.3, 1.24, 0.28], elbowL: [1, -0.2, -0.1], holdL: [0, 1, 0], gripRadius: 0.018, handR: [-0.24, 1.0, 0.1], elbowR: [-1, 0, -0.5], fistR: true }, (c, q) => {
    hose(c, q, { seed: 5 }); chlamys(c, q, -1, { hem: 0.4, seed: 8, wide: 0.3 }); ruff(c, 0.115);
    // tall covered cup
    fineTool(s, () => { const g = c.j.gripL, a = (y: number): V3 => add(g, [0, y, 0]); s.drum(a(-0.135), a(-0.12), 0.062, { k: 0.003 }); s.drum(a(-0.12), a(-0.1), 0.045, { k: 0.006 }); s.tube([a(-0.1), a(-0.07), a(0.04), a(0.07)], [0.024, 0.016, 0.017, 0.028], { k: 0.006 }); s.tube([a(0.07), a(0.12), a(0.19), a(0.21)], [0.035, 0.066, 0.075, 0.08], { k: 0.004, folds: { n: 9, amp: 0.006 } }); s.ring(a(0.21), 0.078, 0.01, [0, 1, 0], { k: 0.003 }); s.tube([a(0.22), a(0.26), a(0.3)], [0.074, 0.05, 0.016], { k: 0.004, folds: { n: 9, amp: 0.004 } }); s.ball(a(0.33), 0.022, { k: 0.005 }); s.ball(a(0), 0.028, { k: 0.006 }); });
    post(s, 0.36, -0.1, 0.46, 0.2, 0.2); s.piece(() => { s.slab([0.36, 0.52, -0.08], [0.14, 0.1, 0.18], 0.01, { k: 0.008 }); s.tube([[0.36, 0.53, 0.0], [0.36, 0.55, 0.12]], [0.045, 0.01], { k: 0.01 }); }, 0.02);
  }, { tris: 14000, shift: -0.12 }),
  malerB: (s) => attic(s, { hair: 'wavy', beard: 'vandyke', age: 0.3, traits: { nose: 1.1, hook: 0.2, jaw: 1.02 }, head: { yaw: -20, pitch: 0 }, side: 5, footL: [0.11, 0.07, 0], footR: [-0.17, 0.07, 0.15], handL: [0.26, 1.06, 0.26], elbowL: [1, 0, -0.2], palmL: open([0, 1, 0], [-0.3, 0, 1], 0.5), handR: [-0.36, 0.98, 0.18], elbowR: [-1, 0, -0.5], holdR: [0.3, 0.3, 0.9], gripRadius: 0.007 }, (c, q) => {
    const C = ctx(c); hose(c, q, { low: 0.75 }); boots(c, { h: 0.3 }); mantle(c, q, { hem: 0.3, seed: 11, open: 0.26, wide: 0.3 }); collar(c, { r: 0.17 }); plumedHat(c, 1); void C;
    fineTool(s, () => { palette(s, add(c.j.gripL, [0, 0.03, 0.06]), turnTo([0.1, 1, 0.5], [-0.4, 0, 1])); s.tube([add(c.j.gripR, [-0.03, -0.04, -0.09]), add(c.j.gripR, [0.05, 0.05, 0.16])], [0.006, 0.009], { k: 0.003 }); });
  }, T14),
  bildhauerB: (s) => attic(s, { hair: 'wavy', beard: 'moustache', age: 0.25, muscle: 0.9, traits: { nose: 1.1, brow: 1.2, frown: 0.2 }, head: { yaw: 26, pitch: -4 }, side: -7, footL: [0.12, 0.07, 0], footR: [-0.18, 0.2, 0.2], kneeR: [-0.4, 0.2, 1], handR: [-0.3, 1.22, 0.28], elbowR: [-1, -0.2, 0], holdR: [0.4, 0.9, 0.1], gripRadius: 0.016, handL: [0.36, 1.0, 0.16], elbowL: [1, 0, -0.4], palmL: open([0, -1, 0], [0.2, -0.2, 1], 0.5) }, (c, q) => {
    rococo(c, q, { seed: 7, front: [44, 56, 80, 100], hem: 0.62, stock: true, long: -0.1, cuffs: 0, tail: true }); chlamys(c, q, 1, { hem: 0.2, seed: 3, wide: 0.3 });
    rock(s, [-0.18, 0.07, 0.18], [0.12, 0.11, 0.13], 7); post(s, 0.4, 0.02, 0.42, 0.22, 0.24);
    // bust of an emperor on the block
    s.at({ pos: [0.4, 0.41, 0.03], scale: 1.3, ry: -16 }, () => s.detail(() => {
      s.slab([0, 0.016, 0], [0.12, 0.04, 0.1], 0.006, { k: 0.004 });
      s.ell([0, 0.085, -0.005], [0.125, 0.06, 0.062], { k: 0.012 }); s.limb([0, 0.11, -0.005], [0, 0.185, 0.005], 0.047, 0.042, { k: 0.018 });
      s.ell([0, 0.252, 0], [0.056, 0.066, 0.066], { k: 0.01 }); s.ell([0, 0.212, 0.018], [0.042, 0.042, 0.046], { k: 0.014 });
      s.tube([[0, 0.252, 0.06], [0, 0.224, 0.076]], [0.008, 0.0125], { k: 0.006 }); for (const e of SIDES) { s.tube([[e * 0.008, 0.258, 0.062], [e * 0.036, 0.258, 0.05]], 0.008, { k: 0.005 }); s.ball([e * 0.02, 0.242, 0.055], 0.008, { k: 0.002 }); }
      for (let i = 0; i < 46; i++) { const h = 1 - (i / 46) * 1.35, r = Math.sqrt(Math.max(0, 1 - h * h)), w = i * 2.4, z = Math.cos(w) * r; if (z > 0.35 && h < 0.52) continue; s.ball([Math.sin(w) * r * 0.057, 0.254 + h * 0.068, z * 0.067], 0.0145, { k: 0.004 }); }
      for (let i = 0; i < 13; i++) { const w = (i / 12 - 0.5) * 2.3; for (const q of [0, 1]) s.ball([Math.sin(w) * 0.043, 0.196 - q * 0.02 + 0.03 * Math.abs(w) * 0.6, 0.016 + Math.cos(w) * 0.044], 0.0125, { k: 0.004 }); }
    }, 0.0115, 0.8));
    fineTool(s, () => mallet(s, c.j.gripR, [0.4, 0.9, 0.1]));
  }, { tris: 15000, shift: -0.12 }),
  baumeisterB: (s) => attic(s, { hair: 'allonge', age: 0.45, traits: { nose: 1.1, jaw: 1.08, hollow: -0.4 }, head: { yaw: -14, pitch: 8 }, side: 5, handL: [0.3, 1.08, 0.3], elbowL: [1, 0, -0.1], holdL: [1, 0.2, 0.1], gripRadius: 0.024, handR: [-0.12, 1.06, 0.34], elbowR: [-1, 0, -0.1], palmR: open([0.2, 0, -1], [0.8, -0.4, 0.2], 0.4) }, (c, q) => {
    rococo(c, q, { seed: 11, front: [38, 28, 26, 42], hem: 0.42, flare: 0.31 }); chlamys(c, q, -1, { hem: 0.22, seed: 6, wide: 0.29 });
    // unrolled plan with the elevation of a dome
    s.detail(() => { const a = add(c.j.gripL, [0.07, 0.0, 0.03]), b = add(c.j.gripR, [0.0, 0.05, 0.05]); s.sheet([0, 0.35, 0.7, 1].map((t) => Array.from({ length: 9 }, (_, i) => add(lerp(a, b, i / 8), [0, -t * 0.3, 0.03 * Math.sin(t * 3) + 0.012 * Math.cos(i)]))), 0.014, { k: 0.004 }); s.limb(add(a, [0.02, 0, 0]), add(b, [-0.03, 0.01, 0]), 0.022, 0.022, { k: 0.004 }); s.limb(add(a, [0.02, -0.3, 0.02]), add(b, [-0.03, -0.29, 0.02]), 0.026, 0.026, { k: 0.004 }); const m = add(lerp(a, b, 0.5), [0, -0.17, 0.052]); s.tube([-0.07, -0.05, 0, 0.05, 0.07].map((x) => add(m, [x, Math.sqrt(Math.max(0, 0.0049 - x * x)) + 0.01, 0])), 0.006, { k: 0.003 }); for (const x of [-0.07, -0.035, 0, 0.035, 0.07]) s.tube([add(m, [x, 0.01, 0]), add(m, [x, -0.07, 0])], 0.005, { k: 0.003 }); }, 0.0145, 0.8); post(s, 0.36, -0.1, 0.4, 0.2, 0.2); s.detail(() => compasses(s, [0.36, 0.44, -0.02], [0, -0.3, 1], 0.2, 0.06), 0.016, 0.8);
  }, { tris: 15000, shift: -0.12 }),
};
/** James Cook in the uniform of a captain, chart in hand: the fourth corner niche of the front */
function cook(s: Sculpt) {
  attic(s, { hair: 'queue', age: 0.4, traits: { nose: 1.2, jaw: 1.1, brow: 1.2, chin: 1.1 }, head: { yaw: 20, pitch: -4 }, side: 4, handR: [-0.36, 0.98, 0.18], elbowR: [-1, 0, -0.5], holdR: [0.3, 0.2, 1], gripRadius: 0.032, handL: [0.24, 1.08, 0.28], elbowL: [1, 0, -0.2], holdL: [0.7, 0.4, 0.4] }, (c, q) => {
    rococo(c, q, { seed: 5, front: [40, 34, 40, 56], hem: 0.46, tail: true, long: -0.24 });
    fineTool(s, () => { const g = c.j.gripR, d = norm([0.3, 0.2, 1] as V3); telescope(s, add(g, mul(d, -0.12)), add(g, mul(d, 0.3))); scroll(s, add(c.j.gripL, [-0.13, -0.08, -0.08]), add(c.j.gripL, [0.13, 0.08, 0.08]), 0.034); });
    s.piece(() => { globe(s, [0.36, 0.22, -0.02], 0.17); s.drum([0.36, 0.0, -0.02], [0.36, 0.05, -0.02], 0.12, { k: 0.01 }); }, 0.02);
  }, { tris: 20000, tone: NICHE, scale: 1.46, shift: -0.1 });
}
const guess = ' No free photograph shows it clearly, the form is guessed from the time and the trade.';
const M = (id: string, name: string, about: string, places: string[], build: string, photo: string, series: string, artist = '') => fixed(places, { id, name, about: about + (photo === 'khm-isidor' || photo === 'khm-bernward' || photo === 'khm-eligius' ? '' : guess), artist, year: 'um 1880', photo, series }, men[build]);
const n = (k: string) => 'nhm-attic-' + k, h = (k: string) => 'khm-attic-' + k;
export default works(
  M('nhm-albertus-magnus', 'Albertus Magnus', 'Dominican scholar of the 13th century with a book.', [n('museumsplatz-01')], 'albertus', 'nhm-attika-links', NHM),
  M('nhm-marco-polo', 'Marco Polo', 'Venetian traveller with fur cap, staff and letters.', [n('museumsplatz-02')], 'polo', 'nhm-attika-links', NHM),
  M('nhm-gessner', 'Conrad Gessner', 'Naturalist of the 16th century in a fur-lined gown, with book and flower.', [n('museumsplatz-03')], 'gessner', 'nhm-attika-links', NHM),
  M('nhm-vesalius', 'Andreas Vesalius', 'Anatomist of the 16th century with a skull.', [n('museumsplatz-04')], 'vesal', 'nhm-attika-links', NHM),
  M('nhm-clusius', 'Carolus Clusius', 'Botanist with ruff and tulips.', [n('museumsplatz-05')], 'clusius', 'nhm-attika-links', NHM),
  M('nhm-galilei', 'Galileo Galilei', 'Galilei with his telescope.', [n('museumsplatz-06')], 'galilei', 'nhm-attika-links', NHM),
  M('nhm-tournefort', 'Joseph Pitton de Tournefort', 'Botanist in full-bottomed wig with a bellflower.', [n('entrance-07')], 'tournefort', 'nhm-attika-mitte', NHM),
  M('nhm-leibniz', 'Gottfried Wilhelm Leibniz', 'Leibniz in full-bottomed wig and state mantle.', [n('entrance-08')], 'leibniz', 'nhm-attika-mitte', NHM, 'Carl Costenoble'),
  M('nhm-linne', 'Carl von Linné', 'Linnaeus with his twinflower, book and botanist\'s box.', [n('entrance-09')], 'linne', 'nhm-attika-mitte', NHM),
  M('nhm-buffon', 'Georges-Louis Leclerc de Buffon', 'Buffon in court dress, a bird of prey at his side.', [n('entrance-10')], 'buffon', 'nhm-attika-mitte', NHM),
  M('nhm-jacquin', 'Nikolaus Joseph von Jacquin', 'Jacquin with an exotic plant from Schönbrunn.', [n('entrance-11')], 'jacquin', 'nhm-attika-mitte', NHM),
  M('nhm-hauy', 'René-Just Haüy', 'Abbé Haüy with a crystal.', [n('entrance-12')], 'hauy', 'nhm-attika-mitte', NHM),
  M('nhm-fabricius', 'Johann Christian Fabricius', 'Fabricius looks at insects through a lens.', [n('entrance-13')], 'fabricius', 'nhm-attika-mitte', NHM),
  M('nhm-jussieu', 'Antoine-Laurent de Jussieu', 'Jussieu with fern and book.', [n('entrance-14')], 'jussieu', 'nhm-attika-mitte', NHM),
  M('nhm-attika-mineraloge', 'Mineraloge um 1800', 'Mineralogist with hammer and stone. Whom the row on the Ring shows is not known here.', [n('ring-15'), n('ring-18')], 'mineral', 'nhm-attika-rechts', NHM),
  M('nhm-attika-reisender', 'Forschungsreisender um 1800', 'Travelling naturalist with barometer and notebook. Whom the row on the Ring shows is not known here.', [n('ring-16'), n('ring-19')], 'reise', 'nhm-attika-rechts', NHM),
  M('nhm-attika-zoologe', 'Zoologe um 1800', 'Anatomist of primeval beasts with a fossil skull. Whom the row on the Ring shows is not known here.', [n('ring-17'), n('ring-20')], 'knochen', 'nhm-attika-rechts', NHM),
  fixed(['nhm-front-corner-niche-4'], { id: 'nhm-cook', name: 'James Cook', about: 'Captain Cook with telescope and chart.' + guess, year: 'um 1880', photo: 'nhm-kolumbus', series: NHM }, cook),
  M('khm-isidor', 'Isidor von Milet', 'Builder of the Hagia Sophia with a model of the dome.', [h('museumsplatz-15')], 'isidor', 'khm-isidor', KHM),
  M('khm-alkuin', 'Alkuin', 'Scholar at the court of Charlemagne, writing.', [h('museumsplatz-16')], 'alcuin', 'khm-bernward', KHM),
  M('khm-bernward', 'Bernward von Hildesheim', 'Bishop Bernward in mitre and cope, looking down.', [h('museumsplatz-17')], 'bernward', 'khm-bernward', KHM),
  M('khm-eligius', 'Eligius', 'Bishop and goldsmith with hammer and anvil.', [h('museumsplatz-18')], 'eligius', 'khm-eligius', KHM),
  M('khm-wilhelm-von-sens', 'Wilhelm von Sens', 'Master builder with measuring rod and compasses.', [h('museumsplatz-19')], 'sens', 'khm-eligius', KHM),
  M('khm-erwin-von-steinbach', 'Erwin von Steinbach', 'Master builder with the model of a minster.', [h('museumsplatz-20')], 'steinbach', 'khm-eligius', KHM),
  M('khm-duerer', 'Albrecht Dürer', 'Dürer with long curls in a fur-lined gown, drawing board in his arm.', [h('entrance-07')], 'duerer', 'khm-attika-links', KHM),
  M('khm-attika-baumeister-renaissance', 'Baumeister der Renaissance', 'Architect of the Renaissance with a model.', [h('ring-01'), h('entrance-08'), h('back-13')], 'baumeisterR', 'khm-attika-links', KHM),
  M('khm-attika-maler-renaissance', 'Maler der Renaissance', 'Young painter of the Renaissance with palette.', [h('ring-02'), h('entrance-12'), h('back-11')], 'malerR', 'khm-attika-links', KHM),
  M('khm-attika-bildhauer-renaissance', 'Bildhauer der Renaissance', 'Bearded sculptor of the Renaissance with mallet and chisel.', [h('ring-03'), h('entrance-10')], 'bildhauerR', 'khm-attika-links', KHM),
  M('khm-attika-goldschmied', 'Goldschmied', 'Goldsmith of the 16th century with a covered cup.', [h('ring-04'), h('entrance-11')], 'goldschmied', 'khm-attika-links', KHM),
  M('khm-attika-maler-barock', 'Maler des Barock', 'Baroque painter in plumed hat and cloak.', [h('ring-05'), h('entrance-09'), h('back-14')], 'malerB', 'khm-attika-links', KHM),
  M('khm-attika-baumeister-barock', 'Baumeister des Barock', 'Baroque architect in full-bottomed wig with a plan.', [h('ring-06'), h('entrance-14')], 'baumeisterB', 'khm-attika-links', KHM),
  M('khm-attika-bildhauer-barock', 'Bildhauer des Barock', 'Baroque sculptor with mallet and a bust.', [h('entrance-13'), h('back-12')], 'bildhauerB', 'khm-attika-links', KHM),
);

