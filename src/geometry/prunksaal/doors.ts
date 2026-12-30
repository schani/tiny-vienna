import * as THREE from 'three';
import { outline, type Opening, type Tint, type V2 } from '../heroes/churchKit';
import type { InKit } from '../dom/insideKit';
import { Hung } from '../dom/hung';
import { PORTAL } from './stairs';

/** The left one of the three portals on the Josefsplatz: two grey leaves with small panes, over them a fixed round head with two oval windows. Heights from the street. */
const GREY: Tint = 'wood:#6d747b', DARK: Tint = 'wood:#565d64', PANE: Tint = 'glass:#aab2b0', BRASS: Tint = 'brass:#a8843c';
export const TRANSOM = 3.9;
/** where the leaves hang, behind the frame of stone */
export const HUNG = 10.14;
export const OPEN = 1.5;
const FOOT = 0.24;

function leaf(k: InKit, s: number) {
  const [y0, y1] = [FOOT + 0.012, TRANSOM - 0.09], w = PORTAL.half - 0.006, X = (v: number) => -s * v;
  const box = (t: Tint, a: number, b: number, c: number, d: number, z: number) => k.box(t, Math.min(X(a), X(b)), Math.max(X(a), X(b)), c, d, -z, z);
  const e = 0.17, mid = 1.32, foot = 0.3;
  box(GREY, 0, e, y0, y1, 0.04); box(GREY, w - e, w, y0, y1, 0.04);
  box(GREY, e, w - e, y0, y0 + foot, 0.04); box(GREY, e, w - e, mid - 0.1, mid + 0.1, 0.04); box(GREY, e, w - e, y1 - 0.18, y1, 0.04);
  box(DARK, e, w - e, y0 + foot, mid - 0.1, 0.02);
  box(PANE, e, w - e, mid + 0.1, y1 - 0.18, 0.004);
  const W = w - 2 * e, H = y1 - 0.18 - mid - 0.1;
  for (let i = 1; i < 3; i++) box(GREY, e + (i * W) / 3 - 0.018, e + (i * W) / 3 + 0.018, mid + 0.1, y1 - 0.18, 0.028);
  for (let i = 1; i < 4; i++) box(GREY, e, w - e, mid + 0.1 + (i * H) / 4 - 0.018, mid + 0.1 + (i * H) / 4 + 0.018, 0.028);
  for (const f of [0, Math.PI]) k.at(X(w / 2), 0, 0, f, () => {
    const ring = (a: number, b: number, c: number): V2[] => [[-a, b], [a, b], [a, c], [-a, c], [-a, b]];
    // mouldings round panel and glass
    k.bars(GREY, [{ p: ring(W / 2 - 0.03, y0 + foot + 0.03, mid - 0.13), w: 0.06, d: 0.026 }, { p: ring(W / 2 - 0.16, y0 + foot + 0.16, mid - 0.26), w: 0.03, d: 0.012 }], 0, 0, 0.02);
    k.bars(GREY, [{ p: ring(W / 2, mid + 0.1, y1 - 0.18), w: 0.05, d: 0.014 }], 0, 0, 0.034);
    k.box('iron:#3f4448', -w / 2, w / 2, y0, y0 + 0.14, 0.04, 0.043);
  });
  // a strip over the gap between the leaves
  if (s > 0) k.box(DARK, X(w) - 0.04, X(w) + 0.04, y0, y1, 0.04, 0.06);
  for (const z of [-1, 1]) {
    k.box(BRASS, X(w - 0.085) - 0.03, X(w - 0.085) + 0.03, 1.18, 1.48, Math.min(z * 0.04, z * 0.048), Math.max(z * 0.04, z * 0.048));
    k.limb(BRASS, [X(w - 0.085), 1.36, z * 0.045], [X(w - 0.085), 1.36, z * 0.1], 0.012, 0.012, 9);
    k.limb(BRASS, [X(w - 0.085), 1.36, z * 0.1], [X(w - 0.22), 1.36, z * 0.105], 0.012, 0.014, 9);
  }
  for (const y of [0.7, 2.2, y1 - 0.4]) k.box('iron:#3f4448', -0.025, 0.025, y, y + 0.2, -0.055, 0.055);
}
/** transom and head */
function head(k: InKit) {
  const { half, spring } = PORTAL, n = 40, arch = (r: number, y0: number): V2[] => [[-r, y0], [r, y0], ...Array.from({ length: n + 1 }, (_, i): V2 => { const a = (i / n) * Math.PI; return [Math.cos(a) * r, spring + Math.sin(a) * r * 0.945]; })];
  const eyes: Opening[] = [-1, 1].map((s) => ({ x: s * 0.72, y: TRANSOM + 0.62, w: 0.82, h: 1.24, top: 'oval' as const, fill: null }));
  k.box(GREY, -half, half, TRANSOM - 0.09, TRANSOM + 0.13, -0.07, 0.07);
  k.box(GREY, -half, half, TRANSOM + 0.02, TRANSOM + 0.09, -0.1, 0.1);
  for (const f of [0, Math.PI]) k.at(0, 0, 0, f, () => {
    k.sheet(GREY, arch(half, TRANSOM + 0.13), eyes.map(outline), 0.035);
    for (const o of eyes) { k.inset(GREY, { ...o, deep: 0.04 }, 0.035); k.surround(GREY, o, 0.07, 0.03, 0.065); }
    k.bars(GREY, [{ p: [...arch(half - 0.12, TRANSOM + 0.26), [-half + 0.12, TRANSOM + 0.26]], w: 0.05, d: 0.02 }], 0, 0, 0.035);
    k.box(GREY, -0.05, 0.05, TRANSOM + 0.13, spring + half * 0.93, 0.03, 0.06);
  });
  for (const o of eyes) k.sheet(PANE, outline(o), [], 0);
}
/** all of it, the leaves turned inward by `a` */
export function portal(k: InKit, a: number): void {
  k.at(PORTAL.x, 0, HUNG, 0, () => { head(k); for (const s of [-1, 1]) k.at(s * PORTAL.half, 0, 0, -s * a, () => leaf(k, s)); });
}
export const squareDoor = (place: THREE.Matrix4) => new Hung(place, {
  at: new THREE.Matrix4().makeTranslation(PORTAL.x, 0, HUNG), half: PORTAL.half, open: OPEN, leaf, fixed: head, dark: [2 * PORTAL.half, PORTAL.top, -0.1],
});
