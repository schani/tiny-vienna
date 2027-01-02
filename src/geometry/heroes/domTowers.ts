import { Tracery } from './domTracery';
import { archFrieze, ngon, outline, rect, type V2, type V3 } from './churchKit';
import { COPPER, DARK, DEEP, DomKit, GILT, HOLE, TRIM, WALL } from './domKit';

/** side length of an octagon over the distance of its sides */
const OCT = 2 * Math.tan(Math.PI / 8);
const HALF = Math.PI / 2;
const EIGHTH = Math.cos(Math.PI / 8);
/** copper of the north tower's cap; distance between the seams of a sheet */
const CAP = 'sheet:#8fc3ad';
const SEAM = 0.625;
const box2 = (hw: number, z0: number, z1: number): V2[] => rect(-hw, hw, z0, z1);

/** [foot, top, reach along the diagonal, width] of a corner pier, tier by tier */
type Tier = [number, number, number, number];
/** reach and height after the city's LOD2.1 model and Rudolf Koppitz, "Wien, Stephanskirche", 1925 (Commons) */
const PIER: Tier[] = [
  [15, 24, 11.8, 5.4], [24, 31, 10.2, 4.9], [31, 38, 9.9, 4.6], [38, 44.5, 9.6, 4.4], [44.5, 51, 9.3, 4.1], [51, 57, 8.9, 3.8],
  [57, 62.5, 8.5, 3.5], [62.5, 68, 8.1, 3.2], [68, 73.5, 7.8, 2.9], [73.5, 78.8, 7.5, 2.6], [78.8, 83.8, 7.2, 2.2],
];

/** corner pier in a frame turned to the diagonal, +z outward */
function pier(k: DomKit, tiers: Tier[], inner: number) {
  tiers.forEach(([y0, y1, d, w], i) => {
    const r = w / 2;
    // the last tier stands free of the octagon
    const free = i === tiers.length - 1;
    const back = free ? d - 1.75 : inner;
    const c = r * 0.46;
    const step = 0.42;
    // front stepped in three facets
    const plan: V2[] = [[-r, back], [-r, d - step], [-c, d - step], [-c, d], [c, d], [c, d - step], [r, d - step], [r, back]];
    k.edges(plan, false, (l) => {
      const n = l > 1.8 ? Math.round(l / 0.95) : 1;
      if (l < 0.5) k.quad(TRIM, [-l / 2, y0, 0], [l / 2, y0, 0], [l / 2, y1, 0], [-l / 2, y1, 0], 0.9);
      else {
        const m = y0 + (y1 - y0) * 0.45;
        k.quad(WALL, [-l / 2, y0, 0], [l / 2, y0, 0], [l / 2, m, 0], [-l / 2, m, 0]);
        k.blind(-l / 2, l / 2, m, y1, 0, n);
      }
    });
    k.mould(TRIM, plan, [[0, y0 + (y1 - y0) * 0.45], [0.12, y0 + (y1 - y0) * 0.45 + 0.05], [0, y0 + (y1 - y0) * 0.45 + 0.25]]);
    k.deck(DEEP, plan, y1);
    k.course(plan, y1, 0.4, 0.22, false);
    if (free) k.quad(WALL, [r, y0, back], [-r, y0, back], [-r, y1, back], [r, y1, back]);
    const next = tiers[i + 1];
    const h = next ? (next[1] - y1) * 0.95 : 8;
    // gablet and pinnacles set before the next tier
    k.gable(0, y1 - 1.5, d + 0.16, c * 1.15, c * 3.4, { fill: 'none', thick: 0.3, step: 0.55, back: false });
    for (const s of [-1, 1]) {
      k.pinnacle(TRIM, s * (r - 0.18), y1 - 0.3, d - step - 0.1, h * 0.92, 0.5, 0, 3);
      k.pinnacle(TRIM, s * (r + 0.02), y1 - 0.3, (d + inner) / 2, h * 0.75, 0.44, 0, 2);
      k.at(s * r, 0, (d + inner) / 2 + (d - inner) * 0.05, (s * Math.PI) / 2, () => k.gable(0, y1 - 1.3, 0.14, 0.62, 2, { fill: 'none', thick: 0.25, step: 0.6, back: false, finial: 0.6 }));
    }
    if (!next) k.pinnacle(TRIM, 0, y1 - 0.4, d - 0.9, 7, 1.3, 0, 6, 0.42);
    else if (i % 3 === 1) k.saint(0, y0 + 0.7, d, 1.9);
  });
}

/** tall belfry window with gables before its foot, in a face frame with the wall at z */
function bellStage(k: DomKit, z: number, hw: number, y: number, top: number, w: number, gable: number, gablets: number, louvre: boolean) {
  k.pierced(WALL, -hw, hw, y, top, z, [{ x: 0, y: y + 5, w, h: top - y - 7.5, top: 'gothic', lights: 3, pane: louvre ? 'louvre' : 'dark', splay: 0.75, deep: 1.1 }]);
  k.leafCornice(hw * 2, y, z, 0.55);
  const g = (hw * 2 - 0.5) / gablets;
  for (let i = 0; i < gablets; i++) {
    const x = (i - (gablets - 1) / 2) * g;
    k.wimperg(x, y + 0.15, z + 0.75, g * 0.46, { rail: 1.3, spring: g * 0.92, eave: g * 1.02, h: g * 2.1, lights: 3, kind: i % 2 ? 'fish' : 'four', finial: 1.5 });
    if (i) k.pinnacle(TRIM, x - g / 2, y + 0.2, z + 0.6, g * 2.6, 0.34, 0, 3, 0.5);
  }
  k.box(TRIM, -hw * 0.68, hw * 0.68, y + g * 1.6 - 0.15, y + g * 1.6, z, z + 0.5);
  k.wimperg(0, y + g * 1.6, z + 0.42, hw * 0.66, { rail: 1.1, spring: gable * 0.3, eave: 0, h: gable, lights: 4, kind: 'fish', finial: 2.8, arch: hw * 0.27, wings: 0.55 });
  for (const s of [-1, 1]) k.pinnacle(TRIM, s * hw * 0.78, y + 0.2, z + 0.5, gable * 0.95, 0.6, 0, 5, 0.6);
}

/** high south tower on its square base, turning into an octagon at 62 m; the origin is its axis on the ground */
export function southTower(k: DomKit) {
  for (let i = 0; i < 4; i++) {
    k.at(0, 0, 0, (i + 0.5) * (Math.PI / 2), () => k.again('pier', () => pier(k, PIER, 3)));
    k.at(0, 0, 0, (i * Math.PI) / 2, () => k.again('tower side', () => {
      // storey of narrow windows
      const c = 6.7;
      k.pierced(WALL, -4.9, 4.9, 15, 24.6, c, [-1, 1].map((s) => ({ x: s * 1.75, y: 16.6, w: 1.7, h: 6.6, top: 'gothic' as const, lights: 2, splay: 0.45 })));
      k.blind(-0.55, 0.55, 15.6, 23, c + 0.25, 1);
      for (const s of [-1, 1]) k.blind(s * 4 - 0.7, s * 4 + 0.7, 15.6, 23, c + 0.1, 2);
      k.pinnacle(TRIM, 0, 15.2, c + 0.3, 9, 0.6, 0, 4, 0.6);
      bellStage(k, 6.5, 4.6, 24.8, 50.4, 3.1, 10.5, 3, false);
      k.leafCornice(9, 50.6, 6.4, 0.5);
      k.parapet(-4.2, 4.2, 50.8, 1.3, 6.7);
      // crossing gables before the windows of the octagon
      k.pierced(WALL, -4.1, 4.1, 50.4, 73.4, 5.6, [{ x: 0, y: 56.5, w: 2.5, h: 14.8, top: 'gothic', lights: 2, splay: 0.7, deep: 1 }]);
      for (const s of [-1, 1]) {
        k.wimperg(s * 1.95, 51.6, 6.25 + s * 0.12, 2.3, { rail: 1.9, spring: 3.3, eave: 0, h: 10, lights: 4, kind: 'fish', finial: 2.4, arch: 1.02 });
        for (const [x, w] of [[3.1, 0.75], [1.95, 0.42]] as V2[])
          for (const [y, h] of [[62.6, 7.2], [69.2, 6.6], [75, 6.4], [80.4, 7]] as V2[]) k.pinnacle(TRIM, s * x, y, 5.7 - (y - 62) * 0.028, h, w, 0, 4, 0.55);
      }
      // the watchman's windows, each over a small balcony; "Stephansdom Südturm", Commons
      k.box(TRIM, -1.25, 1.25, 66.5, 66.8, 4.6, 4.95);
      for (const s of [-1, 1])
        k.at(s * 0.63, 0, 4.7, 0, () => {
          k.box(TRIM, -0.55, 0.55, 63.2, 66.5, -0.1, 0);
          k.box('#6a4330', -0.45, 0.45, 64.6, 66.4, 0, 0.06);
          for (const y of [64.7, 65.6]) k.quad('#2a3038', [-0.36, y, 0.07], [0.36, y, 0.07], [0.36, y + 0.7, 0.07], [-0.36, y + 0.7, 0.07]);
          k.lathe(TRIM, [[0.1, 63.9], [0.3, 64.3], [0.5, 64.5], [0.54, 64.65], [0.02, 64.66]], 0, 0.1, 6);
          k.box(TRIM, -0.13, 0.13, 63.6, 64.4, 0, 0.42);
        });
      k.gable(0, 50.6, 6.95, 1.9, 5.4, { fill: 'blind', step: 0.6, finial: 1.6, cope: 0.24 });
      // the octagon above, closed by an openwork gallery
      k.gable(0, 69.6, 5.8, 2.2, 6.6, { fill: 'none', step: 0.55, finial: 1.9, cope: 0.24 });
      k.bars(TRIM, new Tracery(0.1).foiled(0, 73.1, 0.62, 3, HALF, 0.9).foiled(0, 74.35, 0.36, 3, HALF, 0.8).foiled(-1.25, 71.3, 0.3, 3).foiled(1.25, 71.3, 0.3, 3).bars, 0, 0, 5.6);
      k.quad(WALL, [-3.4, 73.4, 5.3], [3.4, 73.4, 5.3], [3.1, 84, 4.95], [-3.1, 84, 4.95]);
      k.blind(-1.5, 1.5, 78, 83.6, 5.3, 3);
      k.course(box2(3.6, 0, 5.5), 73.4, 0.4, 0.25);
      k.at(0, 0, 0, 0, () => k.parapet(-1.9, 1.9, 78.6, 1.9, 5.4, TRIM, 1.25));
    }));
  }
  k.lathe(WALL, [[5.55, 73.4], [5.2, 84]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.lathe(DEEP, [[7.2, 73.2], [5.2, 73.6]], 0, 0, 8, [1, 1], Math.PI / 8);
  spire(k);
}

/** half widths of the pierced spire at its corners */
const HELM: V2[] = [[4.6, 83.6], [3.55, 90.5], [2.9, 96.5], [2.3, 103.5], [1.72, 112], [1.24, 120], [0.95, 126.4]];
const helm = (y: number) => {
  const i = Math.max(1, HELM.findIndex(([, h]) => h >= y));
  const [[r0, y0], [r1, y1]] = [HELM[i - 1], HELM[i]];
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
};
/** openwork of one face; heights after "Stephansdom Südturm" and "Wien - Stephansdom, Südturm", Commons */
function spire(k: DomKit) {
  const cos = Math.cos(Math.PI / 8);
  const [FOOT, SPLIT, JOIN, TIP] = [90.7, 99.6, 105.2, 118.6];
  const half = (y: number) => (helm(y) * cos * OCT) / 2;
  const face = (y: number) => helm(y) * cos - 0.1;
  const net = new Tracery(0.12);
  // lower storey: column in the middle, four strips of cusped arches one above the other
  for (let y = FOOT; y < SPLIT - 0.6; y += 1.27) {
    const w = half(y + 1.2);
    for (const s of [-1, 1]) for (const c of [0.27, 0.74]) net.light(s * w * c, w * 0.215, y + 1.27 - w * 0.4, 0.8);
  }
  for (const s of [-1, 1]) {
    const at = (u: number, y: number): V2 => [s * half(y) * u, y];
    net.line([at(0.5, FOOT), at(0.5, SPLIT + 2.4)], 1.1);
    // the column forks and its arms run to the corner ribs
    net.line([[0, SPLIT - 0.2], at(0.42, SPLIT + 2.1), at(0.98, JOIN)], 2.4);
    // upper storey: two tall lights, their heads, and a gable
    net.line([at(0.42, JOIN - 1.6), at(0.42, 111)], 1);
    net.light(s * half(111) * 0.44, half(111) * 0.38, 111, 0.9).light(s * half(106.4) * 0.44, half(106.4) * 0.38, 106.4, 0.8);
    net.line([at(0.96, 112.4), [0, TIP]], 1.9);
    net.line([at(0.34, 114.2), at(0.34, 125.4)], 0.9);
    net.light(s * half(125) * 0.5, half(125) * 0.36, 125, 0.7);
  }
  net.line([[0, SPLIT + 0.4], [0, 125.4]], 1.2).foiled(0, 114.2, half(114) * 0.42, 3);
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () => k.again('spire side', () => {
      for (let j = 1; j < HELM.length; j++) {
        const [y0, y1] = [HELM[j - 1][1], HELM[j][1]];
        k.quad('#46413b', [-half(y0), y0, face(y0) - 0.12], [half(y0), y0, face(y0) - 0.12], [half(y1), y1, face(y1) - 0.12], [-half(y1), y1, face(y1) - 0.12]);
      }
      k.bars(TRIM, net.bars, 0, 0, 0, 1.4, face);
      k.limb(TRIM, [0, FOOT, face(FOOT) + 0.08], [0, SPLIT, face(SPLIT) + 0.08], 0.17, 0.15, 6);
      k.lathe(TRIM, [[0.15, SPLIT - 0.3], [0.27, SPLIT - 0.1], [0.27, SPLIT + 0.05], [0.12, SPLIT + 0.3]], 0, face(SPLIT) + 0.06, 6);
      // slim pinnacles within the fork
      for (const s of [-1, 1]) k.pinnacle(TRIM, s * half(103) * 0.44, SPLIT + 2.2, face(103) + 0.12, 4.2, 0.24, 0, 3, 0.35);
      for (const s of [-1, 1]) for (let q = 0; q < 4; q++) {
        const u = (q + 0.6) / 4.4;
        const y = 112.4 + (TIP - 112.4) * u;
        k.at(s * half(112.4) * 0.96 * (1 - u), y, face(y) + 0.05, (s * Math.PI) / 2, () => k.bud(TRIM, 0, 0, 0.05, 0.26));
      }
      k.finial(TRIM, 0, TIP, face(TIP) + 0.05, 1.3);
      k.box(TRIM, -half(FOOT), half(FOOT), FOOT - 0.2, FOOT + 0.05, face(FOOT) - 0.1, face(FOOT) + 0.16);
      // gables around the foot
      k.gable(0, 84, 4.55, 1.55, 5.6, { fill: 'open', step: 0.55, finial: 1.5 });
    }));
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, ((i + 0.5) * Math.PI) / 4, () => k.again('spire edge', () => {
      k.pinnacle(TRIM, 0, 82.6, 4.75, 8.4, 0.62, 0, 5, 0.5);
      for (let j = 1; j < HELM.length; j++) k.limb(TRIM, [0, HELM[j - 1][1], HELM[j - 1][0]], [0, HELM[j][1], HELM[j][0]], 0.24 - j * 0.014, 0.23 - j * 0.014, 5);
      for (let y = 91.6; y < 125.6; y += 1.6) {
        const s = 1.02 - (y - 91) * 0.0085;
        k.bud(y % 3 < 1.4 ? DARK : TRIM, 0, y - s * 0.3, helm(y) + 0.1, s);
      }
    }));
  k.lathe(TRIM, [[3.55, 90.2], [3.95, 90.45], [3.95, 90.75], [3.5, 91]], 0, 0, 8, [1, 1], Math.PI / 8);
  // collar with its railing, leaf crown, ball, eagle and cross; "Turmspitze Stephansdom", Commons
  k.lathe(TRIM, [[0.95, 125.6], [1.05, 126.1], [1.32, 126.5], [1.32, 126.95], [0.7, 127.1], [0.55, 129.2], [0.62, 129.4], [0.44, 130.8], [0.4, 131.4], [0.44, 131.45], [0.44, 131.55], [0.38, 131.6], [0.35, 133]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.ring(8, 1.24, () => k.box(DARK, -0.02, 0.02, 126.9, 128, -0.02, 0.02));
  for (const y of [127.45, 127.98]) k.lathe(DARK, [[1.22, y], [1.26, y], [1.26, y + 0.04], [1.22, y + 0.04]], 0, 0, 16);
  // wreath of curled leaves
  k.lathe(HOLE, [[0.6, 129.2], [1.15, 129.7], [1.2, 130.7], [0.5, 130.8]], 0, 0, 16);
  k.ring(16, 0, (i) => {
    k.limb(DARK, [0, 129.45, 0.8], [0, 129.75, 1.25], 0.12, 0.14, 6);
    k.bud(DARK, 0, 129.75, 1.05, 0.62);
    k.bud(DARK, i % 2 ? 0.1 : -0.1, 130.35, 1, 0.66);
    k.leaf(DARK, 0, 130.15, 1.22, 0.42, i * 1.3);
  });
  k.lathe(GILT, [[0.3, 132.85], [0.36, 132.95], [0.5, 133.15], [0.53, 133.35], [0.5, 133.55], [0.3, 133.82], [0.1, 133.95], [0.08, 134.1]], 0, 0, 18);
  eagle(k, GILT, 0, 133.8, 0, 1.6, true);
}
/** double-headed eagle of sheet metal under a cross, each feather a blade of its own; h is the height to the necks */
export function eagle(k: DomKit, t: string, x: number, y: number, z: number, h: number, double: boolean) {
  k.at(x, y, z, 0, () => {
    /** flat blade from a to b, w wide in the middle */
    const blade = ([ax, ay]: V2, [bx, by]: V2, w: number, d = 0.035) => {
      const l = Math.hypot(bx - ax, by - ay);
      const [ux, uy] = [(bx - ax) / l, (by - ay) / l];
      const p = [[0, 0.3], [0.25, 0.8], [0.6, 1], [0.85, 0.8], [1, 0], [0.85, -0.8], [0.6, -1], [0.25, -0.8], [0, -0.3]].map(([u, v]): V2 => [ax + ux * u * l - (uy * v * w) / 2, ay + uy * u * l + (ux * v * w) / 2]);
      k.slab(t, p, -d, d, true);
    };
    k.lathe(t, [[0, 0.1], [0.06, 0.16], [0.13, 0.5], [0.16, 0.66], [0.1, 0.82], [0, 0.88]], 0, 0, 10, [1, 0.6]);
    k.lathe(t, [[0.045, -0.12], [0.03, 0.2]], 0, 0, 8);
    for (const s of [-1, 1]) {
      // arm of the wing, seven quills, tail, leg
      k.limb(t, [s * 0.1, 0.72, 0], [s * 0.42, 0.86, 0], 0.075, 0.045, 7);
      for (let i = 0; i < 7; i++) {
        const u = i / 6;
        const a = 1.05 - u * 2.2;
        const from: V2 = [s * (0.46 - u * 0.3), 0.86 - u * 0.14];
        const l = 0.3 - Math.abs(u - 0.35) * 0.08;
        blade(from, [from[0] + s * Math.cos(a) * l * (1 - u * 0.45), from[1] + Math.sin(a) * l], 0.085);
      }
      blade([0, 0.3], [s * 0.3, 0.12], 0.09);
      blade([0, 0.26], [s * 0.2, -0.02], 0.09);
      k.limb(t, [s * 0.08, 0.38, 0], [s * 0.36, 0.3, 0], 0.035, 0.03, 6);
      for (const e of [-0.5, 0, 0.5]) blade([s * 0.36, 0.3], [s * (0.36 + Math.cos(e) * 0.09), 0.3 + Math.sin(e) * 0.09], 0.03);
      // neck, head and beak
      k.limb(t, [s * 0.05, 0.8, 0], [s * 0.17, 0.98, 0], 0.07, 0.045, 7);
      k.limb(t, [s * 0.17, 0.98, 0], [s * 0.22, 1.08, 0], 0.045, 0.05, 7);
      k.ball(t, [s * 0.235, 1.11, 0], 0.06, 8);
      blade([s * 0.27, 1.12], [s * 0.38, 1.08], 0.04);
    }
    const bar = (hw: number, v: number) => { k.limb(t, [-hw, v, 0], [hw, v, 0], 0.028, 0.028, 6); for (const s of [-1, 1]) k.ball(t, [s * hw, v, 0], 0.045, 6); };
    k.limb(t, [0, 0.8, 0], [0, 1.72, 0], 0.03, 0.03, 6);
    k.ball(t, [0, 1.73, 0], 0.045, 6);
    bar(0.3, 1.25);
    if (double) bar(0.19, 1.5);
  }, h);
}

/** saint of sheet copper on the point of a Heidenturm: Laurence with the gridiron to the south, Stephen with the palm to the north; "Roof st Stephen Vienna", Commons */
function vane(k: DomKit, y: number, gridiron: boolean) {
  k.at(0, y, 0, -Math.PI / 2, () => {
    const robe: V2[] = [[-0.16, 0], [0.16, 0], [0.2, 0.35], [0.19, 0.75], [0.25, 0.98], [0.23, 1.22], [0.13, 1.32], [0.06, 1.35], [0.105, 1.43], [0.1, 1.55], [0.05, 1.63], [-0.05, 1.63], [-0.1, 1.55], [-0.105, 1.43], [-0.06, 1.35], [-0.13, 1.32], [-0.23, 1.22], [-0.25, 0.98], [-0.19, 0.75], [-0.2, 0.35]];
    k.slab(COPPER, robe, -0.05, 0.05, true);
    for (const x of [-0.11, 0, 0.11]) k.limb('sheet:#5f8a78', [x, 0.04, 0.05], [x * 0.7, 1.05, 0.05], 0.018, 0.012, 5);
    if (gridiron) {
      for (let i = 0; i < 5; i++) k.box(COPPER, 0.24 + i * 0.07, 0.262 + i * 0.07, 0.42, 1.12, -0.012, 0.012);
      for (const v of [0.42, 0.76, 1.1]) k.box(COPPER, 0.2, 0.545, v, v + 0.024, -0.012, 0.012);
    } else {
      k.limb(COPPER, [0.2, 0.95, 0], [0.36, 1.3, 0], 0.02, 0.018, 5);
      k.slab(COPPER, [[0.33, 1.24], [0.42, 1.3], [0.56, 1.52], [0.45, 1.46], [0.35, 1.36]], -0.015, 0.015, true);
    }
  });
}

/**
 * Unfinished north tower: `tiers` are its surveyed outlines with their tops, `face` the four sides as [turn, wall distance, half width].
 * "Stephansdom Nordturm 01" and "St. Stephen's Cathedral north tower - Vienna", Commons.
 */
export function northTower(k: DomKit, tiers: Array<{ p: V2[]; y0: number; y1: number }>, corners: (p: V2[]) => Array<[number, number, number]>, axis: V2) {
  for (const { p, y0, y1 } of tiers) {
    if (y0 < 1) {
      // ground storey: plain ashlar with a set-off at 5.8 m, thin ribs above it, panels over the cornice; the porch brings its own front
      k.edges(p, true, (l) => {
        k.quad(l < 0.9 ? TRIM : WALL, [-l / 2, y0, 0], [l / 2, y0, 0], [l / 2, 11, 0], [-l / 2, 11, 0], l < 0.9 ? 0.9 : 1);
        k.blind(-l / 2, l / 2, 11, y1, 0, Math.max(1, Math.round(l / 0.9)));
      });
      for (const [y, h, o] of [[1.2, 0.3, 0.14], [5.8, 0.35, 0.2], [11, 0.4, 0.24], [y1, 0.45, 0.25]]) k.course(p, y, h, o);
      for (const [x, z, turn] of corners(p)) if (z > -33) k.at(x, 0, z, turn, () => k.pinnacle(TRIM, 0, 10, 0.05, 6, 0.55, 0, 5, 0.4));
      k.deck(DEEP, p, y1);
      continue;
    }
    const n = Math.max(1, Math.round((y1 - y0) / 7));
    for (let i = 0; i < n; i++) {
      const [a, b] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
      const m = a + (b - a) * 0.42;
      k.edges(p, true, (l, e) => {
        // the middle of each side has its own front with a window
        const [q, s] = [p[p.length - 1 - e], p[(2 * p.length - 2 - e) % p.length]];
        if (l < 6 && Math.hypot((q[0] + s[0]) / 2 - axis[0], (q[1] + s[1]) / 2 - axis[1]) < (y0 < 20 ? 7.05 : 6)) return;
        if (l < 0.9) return k.quad(TRIM, [-l / 2, a, 0], [l / 2, a, 0], [l / 2, b, 0], [-l / 2, b, 0], 0.88);
        k.quad(WALL, [-l / 2, a, 0], [l / 2, a, 0], [l / 2, m, 0], [-l / 2, m, 0]);
        k.blind(-l / 2, l / 2, m, b, 0, Math.max(1, Math.round(l / 0.9)));
      });
      k.edges(p, true, (l) => {
        if (l > 1.2 && b < 42) {
          const hw = Math.min(0.55, l * 0.32);
          k.at(0, b - 0.9, 0.12, 0, () => k.again(`north gable ${hw.toFixed(4)} ${b - 0.9 > 16 ? 1 : 0}`, () => k.gable(0, 0, 0, hw, 1.9, { fill: 'blind', thick: 0.14, step: 0.42, cope: 0.13, finial: 0.6, back: false })));
        }
      });
      k.course(p, b, 0.45, 0.25);
      k.course(p, m, 0.22, 0.12);
      for (const [x, z, turn] of corners(p)) {
        k.at(x, 0, z, turn, () => {
          k.again(`corner ${a} ${b}`, () => {
            k.pinnacle(TRIM, 0, m - 1, 0.05, (b - m) * 1.15, 0.5, 0, 4, 0.5);
            if (b < 42) k.pinnacle(TRIM, 0, b - 0.4, -0.55, (b - a) * 0.72, 0.62, 0, 4, 0.5);
          });
        });
      }
    }
    k.deck(DEEP, p, y1);
  }
  const top = 43.4;
  // window, paired gablets, great gable and the opening of the bell chamber on each side
  for (const [turn, low, d, off, hw, up] of [[Math.PI / 2, 6.45, 5.35, 0.2, 2.45, 2.05], [Math.PI, 6.15, 5.25, 0, 3.8, 3.2], [-Math.PI / 2, 6.65, 5.65, -0.75, 2.25, 1.9]])
    k.at(axis[0], 0, axis[1], turn, () => {
      const z = d + 0.05;
      k.pierced(WALL, off - hw - 0.45, off + hw + 0.45, 13.6, 29, low + 0.05, [{ x: off, y: 16, w: 2.6, h: 8.6, top: 'gothic', lights: 3, splay: 0.6, deep: 1 }]);
      k.at(off, 0, 0, 0, () => {
        k.leafCornice(4.8, 27, low + 0.05, 0.55);
        k.deck(DEEP, box2(2.4, 0, low), 27.1);
        for (const s of [-1, 1]) k.at(s * 1.2, 27.2, low + 0.1, 0, () => k.again('north small wimperg', () => k.wimperg(0, 0, 0, 1.14, { rail: 1.2, spring: 2.2, eave: 2.5, h: 5.2, lights: 2, kind: 'one', finial: 1.4 })));
        k.at(0, 30.4, z + 0.35, 0, () => k.again('north great wimperg', () => k.wimperg(0, 0, 0, 2.35, { rail: 1, spring: 2.6, eave: 0, h: 8.4, lights: 3, kind: 'three', finial: 2.4, arch: 1 })));
        k.pierced(WALL, -up, up, 29, top, z - 0.1, [{ x: 0, y: 34, w: 2, h: 8.6, top: 'flat', lights: 2, pane: 'louvre', splay: 0.2, hood: false }]);
        for (const s of [-1, 1]) k.at(s * 2.5, 27, z + 0.4, 0, () => k.again('north side pin', () => k.pinnacle(TRIM, 0, 0, 0, 9, 0.5, 0, 5, 0.6)));
      });
    });
  // ragged heads of the buttresses and the stair turrets
  for (const [x, z, turn] of corners(tiers[tiers.length - 1].p)) k.at(x, 0, z, turn, () => k.again('north ragged pin', () => k.pinnacle(DEEP, 0, top - 2.4, -0.5, 3.6, 0.8, 0, 1, 0.85)));
  const plug = (x: number, z: number, r: number, n: number, y: number) => {
    k.at(x, 0, z, 0, () => {
      k.lathe(WALL, [[r, 0.2], ...[21.4, 29, 36.4, 41].flatMap((c): V2[] => [[r, c - 0.3], [r + 0.16, c - 0.1], [r + 0.16, c], [r, c + 0.25]]), [r, y - 0.3], [r + 0.2, y - 0.2], [r + 0.2, y]], 0, 0, n, [1, 1], Math.PI / n);
      k.lathe(COPPER, [[r + 0.2, y], [0, y + 0.5]], 0, 0, n, [1, 1], Math.PI / n);
    });
  };
  plug(17.4, -20, 1.75, 8, 46.2);
  plug(35, -18.4, 1.5, 8, 46.2);
  // belfry of the Pummerin
  k.at(axis[0], 0, axis[1], 0, () => {
    const r = 4.55;
    k.ring(8, 0, (i) => {
      const hw = (r * OCT) / 2;
      const open = i % 2 === 0;
      k.again(`north belfry ${open ? 1 : 0}`, () => {
        k.pierced(WALL, -hw, hw, top - 0.2, 55.4, r, [{ x: 0, y: top + 1.4, w: open ? 1.9 : 1.6, h: open ? 5.6 : 5, top: 'gothic', lights: 1, pane: open ? 'louvre' : 'dark', splay: 0.2, deep: open ? 0.8 : 0.25, hood: false }]);
        for (const s of [-1, 1]) k.box(TRIM, s * hw - 0.28, s * hw + 0.28, top, 54.8, r - 0.3, r + 0.12);
        archFrieze(k, TRIM, hw * 2 - 0.6, 54.2, r, 0.6, true);
      });
    });
    const ring = ngon(8, r);
    k.course(ring, 54.7, 0.5, 0.35);
    k.lathe(DARK, [[r / Math.cos(Math.PI / 8), 54.9], [5.75, 55.15], [5.8, 55.35]], 0, 0, 8, [1, 1], Math.PI / 8);
    // bell of sheets with upright seams, a rib on every edge; "St. Stephen's Cathedral Tower roof - Vienna", Commons
    const bell: V2[] = [[5.8, 55.35], [5.4, 55.58], [5.1, 55.9], [4.9, 56.4], [4.75, 57.1], [4.6, 57.8], [4.35, 58.5], [4, 59.15], [3.5, 59.75], [2.85, 60.3], [2.15, 60.85], [1.55, 61.4], [1.1, 61.95], [0.78, 62.5], [0.6, 62.9], [0.52, 63.15]];
    const out = (i: number): V3 => { const [[r0, y0], [r1, y1]] = [bell[Math.max(0, i - 1)], bell[Math.min(bell.length - 1, i + 1)]]; return [0, r0 - r1, (y1 - y0) / EIGHTH]; };
    k.ring(8, 0, () => k.again('north bell face', () => {
      let v = 0;
      for (let i = 1; i < bell.length; i++) {
        const [[r0, y0], [r1, y1]] = [bell[i - 1], bell[i]];
        const [z0, z1, a, b] = [r0 * EIGHTH, r1 * EIGHTH, (r0 * EIGHTH * OCT) / 2, (r1 * EIGHTH * OCT) / 2];
        const w = v + Math.hypot(z1 - z0, y1 - y0);
        const [n0, n1] = [out(i - 1), out(i)];
        const uv = (x: number, at: number): V2 => [x + SEAM / 2, at];
        k.tri(CAP, [-a, y0, z0], [a, y0, z0], [b, y1, z1], 1, [uv(-a, v), uv(a, v), uv(b, w)], [n0, n0, n1]);
        k.tri(CAP, [-a, y0, z0], [b, y1, z1], [-b, y1, z1], 1, [uv(-a, v), uv(b, w), uv(-b, w)], [n0, n1, n1]);
        v = w;
      }
    }));
    k.ring(8, 0, () => k.again('north bell rib', () => {
      for (let i = 1; i < bell.length; i++) k.limb(CAP, [0, bell[i - 1][1], bell[i - 1][0]], [0, bell[i][1], bell[i][0]], 0.05, 0.05, 5);
    }), Math.PI / 8);
    k.lathe(COPPER, [[0.52, 63.1], [0.74, 63.22], [0.74, 63.4], [0.5, 63.55], [0.4, 64.3], [0.58, 64.45], [0.58, 64.6], [0.28, 64.8], [0.24, 65.2]], 0, 0, 8);
    k.ball(COPPER, [0, 65.55, 0], 0.44, 14);
    k.lathe(COPPER, [[0.14, 65.9], [0.07, 66.3]], 0, 0, 8);
    eagle(k, '#8a7f55', 0, 66.1, 0, 1.3, false);
    // railing of the platform
    for (const o of [6.6]) k.ring(8, 0, () => k.again('north rail', () => {
      const w = (o * OCT) / 2;
      for (const y of [44, 44.5]) k.box('#6d7472', -w, w, y, y + 0.05, o, o + 0.05);
      for (let q = -2; q <= 2; q++) k.box('#6d7472', q * w * 0.5 - 0.03, q * w * 0.5 + 0.03, top, 44.5, o, o + 0.05);
    }));
  });
}

/** Romanesque Heidenturm with its Gothic helm; "Stephansdom Heidentürme 01", Commons */
export function heathenTower(k: DomKit, height: number, south: boolean) {
  const r = 4;
  const hw = (r * OCT) / 2;
  const S = [19.5, 23.6, 28, 32.4, 36.8, 40.9];
  /** foot of the gables */
  const G = 42.6;
  k.ring(8, 0, () => k.again('heathen side', () => {
    for (let i = 0; i + 1 < S.length; i++) {
      const [a, b] = [S[i], S[i + 1]];
      const o = { x: 0, y: a + 0.95, w: 1.3, h: 2.4, top: i % 2 ? ('gothic' as const) : ('round' as const) };
      k.pierced(WALL, -hw, hw, a, b, r, [{ ...o, fill: null, splay: 0.3, deep: 0.35, lights: 1, hood: false }]);
      // two small arches on a column within the opening
      // Looking along the wall, the returns are all that hide the sky
      // beside the louvres. Use the same ring for the cut and the returns.
      const pair = (close: boolean) => {
        const ring = (p: V2[]) => close ? p : p.filter((_, j) => j < 2 || (j - 2) % 3 === 0);
        const lights = [-0.33, 0.33].map(x => ring(outline({ x, y: o.y, w: 0.5, h: 1.65, top: 'round' })));
        k.sheet(WALL, ring(outline(o)), lights, r - 0.35, 0.92);
        for (const p of lights) p.forEach((c, j) => {
          const d = p[(j + 1) % p.length];
          k.quad(TRIM, [...c, r - 0.62], [...c, r - 0.35], [...d, r - 0.35], [...d, r - 0.62], 0.7);
        });
        // Only the rectangular strip behind the lights shows at a distance.
        k.pane({ ...o, top: close ? o.top : 'flat', lights: 2, pane: 'louvre' }, r - 0.62);
      };
      k.either(() => pair(true), () => pair(false));
      k.solidLathe(TRIM, [[0.13, a + 0.95], [0.13, a + 1.05], [0.075, a + 1.13], [0.075, a + 1.98], [0.15, a + 2.18], [0.15, a + 2.28]], 0, r - 0.38, 10);
      k.box(TRIM, -0.85, 0.85, a + 0.83, a + 0.95, r - 0.4, r + 0.08);
      archFrieze(k, TRIM, hw * 2, b - 0.32, r, 0.66);
      for (let q = -6; q <= 6; q++) k.box(TRIM, q * 0.21 - 0.05, q * 0.21 + 0.05, b - 0.28, b - 0.17, r, r + 0.14);
      for (const s of [-1, 1]) k.box(WALL, s * hw - 0.34, s * hw + 0.34, a, b, r - 0.3, r + 0.14);
    }
    // plain storey under an arched frieze
    k.quad(WALL, [-hw, S[5], r - 0.02], [hw, S[5], r - 0.02], [hw, G, r - 0.02], [-hw, G, r - 0.02]);
    archFrieze(k, TRIM, hw * 2, G - 0.2, r - 0.02, 0.62);
    // gable at the foot of the helm, its slopes stepped, with a small round window
    k.gable(0, G, r + 0.1, hw * 0.98, 4.2, { fill: 'none', step: 0.7, finial: 1.1, thick: 0.4 });
    const eye = outline({ x: 0, y: G + 0.8, w: 0.5, h: 1.05, top: 'round' });
    k.sheet(WALL, [[-hw, G], [hw, G], [0, G + 4.2]], [eye], r - 0.05);
    k.box(HOLE, -0.3, 0.3, G + 0.7, G + 1.9, r - 0.16, r - 0.13);
    eye.forEach((c, j) => { const d = eye[(j + 1) % eye.length]; k.quad(TRIM, [...c, r - 0.13], [...c, r - 0.05], [...d, r - 0.05], [...d, r - 0.13], 0.75); });
    for (const s of [-1, 1]) {
      const stairs: V2[] = [];
      for (let q = 0; q < 5; q++) stairs.push([s * (1.22 - q * 0.235), G + 0.4 + q * 0.6], [s * (1.22 - q * 0.235), G + 1 + q * 0.6]);
      k.bars(TRIM, [{ p: stairs, w: 0.13, d: 0.11 }], 0, 0, r - 0.05);
    }
  }));
  k.lathe(HOLE, [[3.3, S[0]], [3.3, G]], 0, 0, 8, [1, 1], Math.PI / 8);
  for (const y of S.slice(1)) k.course(ngon(8, r), y, 0.35, 0.28);
  k.course(ngon(8, r), G, 0.3, 0.24);
  const c = 1 / Math.cos(Math.PI / 8);
  const PALE = 'block:#c6c2ba';
  k.lathe(PALE, [[r * c, G], [3.6 * c, 44.9], [2.05 * c, 52.9]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.ring(8, 0, () => {
    for (let q = 0; q < 6; q++) k.bud(TRIM, 0, 45.4 + q * 1.25, 3.36 - q * 0.222, 0.4);
  });
  k.ring(8, 0, () => k.again('heathen edge', () => {
    for (let q = 0; q < 9; q++) k.bud(TRIM, 0, 45.2 + q * 0.86, 3.7 - q * 0.19, 0.41);
    k.pinnacle(TRIM, 0, 53.6, 2.7, 4.6, 0.42, 0, 4, 0.36);
  }), Math.PI / 8);
  // corbelled gallery
  k.lathe(TRIM, [[2.02 * c, 52.4], [2.15 * c, 52.9], [2.15 * c, 53.2]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.lathe(DARK, [[2 * c, 53], [2.4 * c, 53.9]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.ring(8, 0, () => k.again('heathen gallery', () => {
    const w = 1.03;
    // curved brackets with cusped arches between them
    for (const x of [-1, -0.34, 0.34]) k.at(x, 0, 0, -HALF, () => k.slab(TRIM, [[2, 52.75], [2.12, 52.7], [2.24, 52.85], [2.28, 53.1], [2.4, 53.2], [2.52, 53.42], [2.54, 53.9], [2, 53.9]], -0.08, 0.08, true));
    const small = new Tracery(0.07);
    for (const x of [-0.67, 0, 0.67]) small.light(x, 0.3, 53.32, 1);
    k.bars(TRIM, small.bars, 0, 0, 2.42);
    k.parapet(-w, w, 54, 1.25, 2.5, TRIM, 1);
  }));
  k.lathe(TRIM, [[2.4 * c, 53.85], [2.68 * c, 53.95], [2.68 * c, 54.12], [1.5, 54.15]], 0, 0, 8, [1, 1], Math.PI / 8);
  const top = height - 2.3;
  k.lathe(PALE, [[1.72 * c, 54.1], [0.34, top - 1.1]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.ring(8, 0, () => {
    for (let q = 0; q < 8; q++) {
      const u = (q + 0.5) / 8.4;
      k.bud(TRIM, 0, 54.1 + (top - 55.2) * u, 1.74 - 1.4 * u, 0.4);
    }
  }, Math.PI / 8);
  // plate, wreath of leaves, knob, ball and saint
  k.lathe(TRIM, [[0.34, top - 1.15], [0.62, top - 0.95], [0.62, top - 0.85], [0.3, top - 0.75], [0.2, top + 0.45], [0.36, top + 0.6], [0.36, top + 0.75], [0.1, top + 0.9]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.ring(8, 0, (i) => k.bud(TRIM, 0, top - 0.25 + (i % 2) * 0.12, 0.2, 0.52));
  k.ball(COPPER, [0, top + 1.05, 0], 0.17, 10);
  vane(k, top + 1.15, south);
}

/** buttress of the choir and nave: steps back twice, gabled head, pinnacle through the parapet; frame at the wall, +z outward */
export function buttress(k: DomKit, w: number, depth: number, o: { y0?: number; head: number; pin: number; saint?: number; thin?: boolean; blind?: boolean; /** a pinnacle nearer the front: foot, z, height, width */ extra?: [number, number, number, number]; /** x0, x1, y0, y1 on the front where something hangs */ free?: [number, number, number, number] }) {
  const r = w / 2;
  const y0 = o.y0 ?? 0.2;
  const steps: V2[] = [[depth, y0], [depth, o.head * 0.38], [depth * 0.86, o.head * 0.42], [depth * 0.86, o.head * 0.68], [depth * 0.72, o.head * 0.73], [depth * 0.72, o.head]];
  const low = o.y0 === undefined;
  if (low) {
    k.plinth([[-r, 0], [-r, depth], [r, depth], [r, 0]], 1.15, 0.16);
    const up = steps[1][1] - 0.18;
    k.masonry(-r, r, 1.35, up, depth, { ends: [true, true], skip: o.free ? [o.free] : [] });
    for (const s of [-1, 1]) k.at(s * r, 0, depth / 2, s * HALF, () => k.masonry(-depth / 2, depth / 2, 1.35, up, 0, { ends: [s > 0, s < 0] }));
  } else k.box(WALL, -r - 0.12, r + 0.12, y0, y0 + 1.3, 0, depth + 0.14);
  k.again(`buttress ${JSON.stringify([w, depth, o.y0, o.head, o.pin, o.saint, o.blind])}`, () => k.shaft(w, depth, o, () => {
  for (let i = 0; i + 1 < steps.length; i++) {
    const [[d0, a], [d1, b]] = [steps[i], steps[i + 1]];
    const t = d0 === d1 ? WALL : TRIM;
    k.quad(t, [-r, a, d0], [r, a, d0], [r, b, d1], [-r, b, d1]);
    for (const s of [-1, 1]) {
      const q: V3[] = [[s * r, a, 0], [s * r, a, d0], [s * r, b, d1], [s * r, b, 0]];
      s < 0 ? k.quad(WALL, q[0], q[1], q[2], q[3]) : k.quad(WALL, q[1], q[0], q[3], q[2]);
    }
    if (d0 !== d1) k.box(TRIM, -r - 0.1, r + 0.1, a - 0.18, a + 0.05, 0, d0 + 0.14);
    else if (o.blind && i > 0) {
      const c = Math.min(r * 0.72, 0.62);
      k.blind(-r, r, a + 0.4, b - c * 2.3, d0 + 0.03, 2);
      k.quad(TRIM, [-r, b - c * 2.3, d0 + 0.03], [r, b - c * 2.3, d0 + 0.03], [r, b, d0 + 0.03], [-r, b, d0 + 0.03]);
      k.bars(TRIM, new Tracery(0.1).foiled(0, b - c * 1.1, c, 4, 0, 0.8).bars, 0, 0, d0 + 0.03);
    }
  }
  const d = depth * 0.72;
  const g = r * 2.2;
  k.gable(0, o.head, d + 0.08, r * 1.08, g, { fill: 'none', step: 0.5, finial: 1.1, thick: 0.35, back: false });
  k.sheet(WALL, [[-r, o.head], [r, o.head], [0, o.head + g]], [], d);
  k.quad(DEEP, [r, o.head, d], [r, o.head, 0], [0, o.head + g, 0], [0, o.head + g, d]);
  k.quad(DEEP, [-r, o.head, 0], [-r, o.head, d], [0, o.head + g, d], [0, o.head + g, 0]);
  if (o.saint) k.saint(0, o.saint, depth * (o.saint > o.head * 0.7 ? 0.72 : 0.86), 2.1);
  k.pinnacle(TRIM, 0, o.head + g * 0.4, d * 0.32, o.pin - o.head - g * 0.4, Math.min(1.05, w * 0.72), 0, 6, 0.5);
  if (o.extra) k.pinnacle(TRIM, 0, o.extra[0], o.extra[1], o.extra[2], o.extra[3], 0, 6, 0.4);
  }));
}
