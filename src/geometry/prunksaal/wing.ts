import { type Opening, outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { BROWN, DEEP, GOLD, GREY, type HallKit, LIME, PALE, ROSE, WALNUT, WALNUT_DARK, WALNUT_LIGHT, Way, WHITE } from './kit';
import { BEAM, BULGES, CASES, COLUMN, END, FRONT, FOOT, GALLERY, NICHES, ORDER, OUTER, PIER, swell, section, UPPER, VAULT, vault, WALL } from './plan';
import { acanthus, bracket, capital, cartouche, cavity, frame, highCase, lowCase, notched, pier, pillar, post, rail, rosette, shell, shelves, swing, turned } from './pieces';

/** One wing of the State Hall, drawn quarter by quarter: x outward along the hall, z outward to the windows. */

/** reddish mouldings, pale frieze, reddish cornice: the entablature that ties everything together. Profile from the wall outward. */
export function entablature(k: HallKit, path: V2[], closed = false) {
  const { top, frieze: f, cornice: c, crown: y } = ORDER;
const m = (t: Tint, p: V2[]) => k.mould(t, path, p, closed), dark: Tint = 'red:#6b4d3b', pale: Tint = 'red:#99795f';
  /** steps of a height, each standing out over the one below, with a groove under its edge */
  const steps = (y0: number, list: Array<[Tint, number, number]>) => { let h = y0; for (const [t, d, out] of list) { m(t, [[out - 0.05, h], [out - 0.022, h + 0.004], [out - 0.022, h + 0.016], [out, h + 0.02], [out, h + d - 0.012], [out - 0.006, h + d - 0.002], [out - 0.05, h + d]]); h += d; } };
  m(ROSE, [[-0.02, top], [0, top], [0, top + 0.12], [-0.02, top + 0.12]]);
  steps(top + 0.12, [[ROSE, 0.12, 0.03], [dark, 0.03, 0.045], [ROSE, 0.08, 0.07], [pale, f - top - 0.35, 0.1]]);
  m(GREY, [[-0.05, f - 0.005], [0.012, f], [0.012, c], [-0.05, c + 0.005]]);
  steps(c, [[dark, 0.05, 0.05], [ROSE, 0.07, 0.09], [pale, 0.05, 0.14], [dark, 0.09, 0.17], [ROSE, 0.07, 0.22], [pale, 0.15, 0.36], [dark, 0.05, 0.4], [ROSE, 0.1, 0.44], [pale, 0.07, 0.49], [dark, 0.1, 0.46], [ROSE, 0.12, 0.52]]);
  m(ROSE, [[0.5, y - 0.075], [0.545, y - 0.07], [0.56, y - 0.03], [0.55, y], [-0.3, y + 0.001]]);
}
/** gilt sprays of palm and laurel round a mask, in a field w by h */
function spray(k: HallKit, w: number, h: number) {
  k.at(0, h * 0.18, 0.02, 0, () => shell(k, GOLD, h * 0.2, 0.05, 7));
  k.ball(GOLD, [0, h * 0.2, 0.05], [h * 0.1, h * 0.12, 0.05], 10);
  for (const s of [-1, 1]) {
    for (const [y0, x1, y1, n, size] of [[-0.38, 0.46, -0.06, 9, 0.2], [-0.3, 0.42, 0.36, 8, 0.17]] as number[][]) {
      const line = swing([[s * 0.02 * w, y0 * h, 0.01], [s * x1 * 0.5 * w, (y0 * 0.75 + y1 * 0.25) * h, 0.035], [s * x1 * w, y1 * h, 0.01]], 10);
      k.tube(GOLD, line, 0.011, 7);
      for (let i = 1; i <= n; i++) { const p = line[Math.round((i / n) * (line.length - 1))], q = line[Math.max(0, Math.round((i / n) * (line.length - 1)) - 2)], a = Math.atan2(p[1] - q[1], p[0] - q[0]) - Math.PI / 2; for (const e of i === n ? [0] : [-0.75, 0.75]) turned(k, p[0], p[1], p[2], a + e, () => acanthus(k, GOLD, size * h * 0.42, size * h, 0.03, 0.5)); }
    }
  }
}
/** Bulging wall with a door to the spiral stair, a bust in an oval niche, and over the gallery another door under a relief */
function bulge(k: HallKit, plan: V2[], leaves: boolean) {
  const way = new Way(plan), l = way.long, m = way.map();
  k.bent(m, 0.09, () => {
    const door: Opening = { x: 0, y: 0, w: 0.94, h: 2.55, top: 'seg' }, eye: Opening = { x: 0, y: 3.62, w: 1.02, h: 1.36, top: 'oval' }, up: Opening = { x: 0, y: GALLERY.floor, w: 1.0, h: 2.9, top: 'seg' };
    const O = (o: Opening, d = 0.24) => ({ ...o, fill: null, deep: d });
    k.wall(PALE, -l / 2, l / 2, 0, GALLERY.soffit, 0, [O(door), O(eye)]);
    k.wall(ROSE, -l / 2, l / 2, GALLERY.soffit, ORDER.top, 0, [O(up)]);
    // plinth and door frame of brown marble with a lintel that swings with the wall
    for (const s of [-1, 1]) k.at(0, 0, 0, 0, () => { const p: V2[] = s < 0 ? [[-l / 2, 0], [-0.47 - 0.28, 0]] : [[0.47 + 0.28, 0], [l / 2, 0]]; k.mould(BROWN, p, [[0, 0], [0.06, 0], [0.06, 0.52], [0.04, 0.58], [0.015, FOOT], [0, FOOT]]); });
    for (const [b, o] of [[0.25, 0.07], [0.2, 0.09], [0.1, 0.075]]) k.surround(BROWN, door, b, -0.02, o);
    for (const s of [-1, 1]) k.box(BROWN, s * 0.47, s * 0.8, 0, FOOT + 0.04, -0.05, 0.13);
    k.box(BROWN, -0.68, 0.68, 2.72, 3.02, -0.05, 0.07);
    k.mould(BROWN, [[-0.72, -0.02], [-0.72, 0.07], [0.72, 0.07], [0.72, -0.02]], [[0, 2.98], [0.02, 3.0], [0.03, 3.05], [0.09, 3.07], [0.1, 3.12], [0.16, 3.14], [0.2, 3.2], [0.21, 3.25], [0, 3.27]]);
    // bust niche
    k.surround(BROWN, eye, 0.13, -0.03, 0.05);
    k.surround(DEEP, eye, 0.045, -0.03, 0.075);
    k.surround(BROWN, { ...eye, w: eye.w + 0.26, y: eye.y - 0.13, h: eye.h + 0.26 }, 0.025, -0.02, 0.07);
    // open to the dark well of the stair, whose steps one sees go past behind the bust
    k.at(0, 0, -0.24, 0, () => {
      const [y0, y1, d, w] = [3.3, 5.7, -1.25, 0.72];
      k.quad(LIME, [-w, y0, d], [w, y0, d], [w, y1, d], [-w, y1, d]);
      k.quad(LIME, [-w, y0, 0], [-w, y0, d], [-w, y1, d], [-w, y1, 0]); k.quad(LIME, [w, y0, d], [w, y0, 0], [w, y1, 0], [w, y1, d]);
      k.quad(LIME, [-w, y1, d], [w, y1, d], [w, y1, 0], [-w, y1, 0]); k.quad(LIME, [-w, y0, 0], [w, y0, 0], [w, y0, d], [-w, y0, d]);
      for (let i = 0; i < 9; i++) k.box(GREY, -w, -0.3 + 0.02 * i, y0 + 0.2 + i * 0.19, y0 + 0.245 + i * 0.19, d + 0.05 * i, d + 0.34 + 0.05 * i);
      k.box(GREY, -0.3, -0.2, y0, y1, d + 0.3, d + 0.4);
    });
    frameOf(k, notched(l - 0.44, 3.42, 5.24, 0.2));
    k.at(0, eye.y + eye.h + 0.02, 0.07, 0, () => { shell(k, GOLD, 0.1, 0.04, 7); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) turned(k, s * (0.1 + i * 0.1), -0.02 - i * i * 0.02, 0, -s * (1.3 + i * 0.12), () => acanthus(k, GOLD, 0.08, 0.15, 0.03, 0.5)); });
    k.at(0, eye.y + 0.2, 0.0, 0, () => { k.lathe(WHITE, [[0.06, -0.12], [0.2, -0.05], [0.34, 0.03], [0.36, 0.07], [0.33, 0.09], [0, 0.09]], 0, 0, 24, [1, 0.55]); k.at(0, -0.02, 0.16, Math.PI, () => k.at(0, 0, 0, Math.PI, () => { for (let i = -3; i <= 3; i++) turned(k, i * 0.045, 0.0, 0.0, Math.PI - i * 0.22, () => acanthus(k, GOLD, 0.07, 0.17, 0.03, 0.5)); })); });
    // brown cornice under the gallery
    k.mould(DEEP, [[-l / 2, 0], [l / 2, 0]], [[0, 5.3], [0.03, 5.32], [0.05, 5.4], [0.11, 5.44], [0.12, 5.52], [0.2, 5.56], [0.22, 5.66], [0.28, 5.72], [0.28, 5.8], [0, 5.8]]);
    // above: door in yellow marble, relief, rounded cornice
    k.surround('marble:#c9a878', up, 0.12, -0.02, 0.045);
    k.surround('marble:#b98f60', { ...up, w: up.w + 0.24, h: up.h + 0.12 }, 0.06, -0.02, 0.07);
    k.box('marble:#c8bca4', -0.62, 0.62, 9.56, 10.42, -0.02, 0.012);
    k.box(ROSE, -0.66, 0.66, 9.52, 9.56, -0.02, 0.03); k.box(ROSE, -0.66, 0.66, 10.42, 10.46, -0.02, 0.03);
    for (const s of [-1, 1]) k.box(ROSE, s * 0.62, s * 0.66, 9.52, 10.46, -0.02, 0.03);
    k.at(0, 9.99, 0.012, 0, () => spray(k, 1.2, 0.82));
    if (leaves) for (const s of [-1, 1]) k.at(s * 0.235, 0, -0.12, 0, () => {
      k.box(WALNUT, -0.23, 0.23, 0.02, 2.35, -0.03, 0.015);
      for (const [a, b] of [[0.14, 0.72], [0.82, 1.5], [1.6, 2.2]]) k.at(0, 0, 0.015, 0, () => frame(k, 0.32, a, b, WALNUT_LIGHT, 0.022));
    });
    // the well of the stair behind both doors: plastered, the stair going up round it
    for (const [o, y1] of [[door, 2.7], [up, 9.2]] as Array<[Opening, number]>) {
      const y0 = o.y;
      k.at(0, 0, -0.24, 0, () => {
        k.quad(LIME, [-0.6, y0, -1.25], [0.6, y0, -1.25], [0.6, y1, -1.25], [-0.6, y1, -1.25]);
        k.quad(LIME, [-0.6, y0, 0], [-0.6, y0, -1.25], [-0.6, y1, -1.25], [-0.6, y1, 0]);
        k.quad(LIME, [0.6, y0, -1.25], [0.6, y0, 0], [0.6, y1, 0], [0.6, y1, -1.25]);
        k.quad(LIME, [-0.6, y1, -1.25], [0.6, y1, -1.25], [0.6, y1, 0], [-0.6, y1, 0]);
        k.quad('marble:#8d8271', [-0.6, y0 + 0.001, 0.24], [0.6, y0 + 0.001, 0.24], [0.6, y0 + 0.001, -1.25], [-0.6, y0 + 0.001, -1.25]);
        for (let i = 0; i < 9; i++) k.box('marble:#a59b88', 0.02 - i * 0.02, 0.6, y0 + i * 0.185, y0 + (i + 1) * 0.185, -0.35 - i * 0.1 - 0.12, -0.35 - i * 0.1);
        k.lathe(LIME, [[0.13, y0], [0.13, y1]], -0.12, -0.75, 20);
      });
    }
  });
}
const frameOf = (k: HallKit, o: V2[], t: Tint = 'marble:#c6bca9') => k.rib(t, [...o, o[0]], (u, v, out) => [u, v, out], 0.05, 0.028);

/** floor of the gallery with its moulded edge, panelled underneath, and the rail on it, along `edge` from the end of the hall inward; `back` is where the wall is */
function gallery(k: HallKit, edge: V2[], back: V2[], cuts: Array<{ at: number; plain?: boolean }>) {
  const { floor: y, soffit: u } = GALLERY, way = new Way(edge);
  k.mould(WALNUT, edge, [[-0.03, u], [0.02, u], [0.025, u + 0.05], [0.05, u + 0.07], [0.055, u + 0.14], [0.085, u + 0.16], [0.10, u + 0.22], [0.15, u + 0.25], [0.155, u + 0.32], [0.12, u + 0.35], [0.05, u + 0.36], [-0.12, u + 0.36]]);
  const plan = [...edge, ...[...back].reverse()];
  k.deck(WALNUT_DARK, plan, y);
  k.at(0, 0, 0, 0, () => k.roof(WALNUT, plan.map(([x, z]): V3 => [x, -u, z])), [1, -1, 1]);
  k.at(0, y + 0.02, 0, 0, () => cuts.forEach((c, i) => {
    const q = way.go(c.at), a = Math.atan2(q.nx, q.nz);
    k.at(q.x - q.nx * 0.03, 0, q.z - q.nz * 0.03, a, () => post(k, 0.24, 0.11));
    const n = cuts[i + 1];
    if (!n) return;
    const l = n.at - c.at - 0.24;
    if (l > 0.15) k.bent(([x, h, z]) => { const p = way.go((c.at + n.at) / 2 + x); return [p.x + p.nx * (z - 0.03), h, p.z + p.nz * (z - 0.03)]; }, 0.12, () => rail(k, l, n.plain));
  }));
}
/** sunk fields in the ceiling under the gallery */
function soffit(k: HallKit, x0: number, x1: number, z0: number, z1: number) {
  k.at(0, GALLERY.soffit, 0, 0, () => k.bent(([x, y, z]) => [x, -z, y], 9, () => {
    const n = Math.max(1, Math.round((x1 - x0) / 1.8));
    for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n; k.at((a + b) / 2, 0, 0, 0, () => { frame(k, b - a - 0.22, z0 + 0.12, z1 - 0.12, WALNUT_LIGHT, 0.035); k.box(WALNUT, -(b - a) / 2 + 0.24, (b - a) / 2 - 0.24, z0 + 0.25, z1 - 0.25, -0.03, 0.012); const h = (b - a) / 2 - 0.36, c = (z0 + z1) / 2, d = (z1 - z0) / 2 - 0.36, L: V2[] = [[-h, c], [0, c + d], [h, c], [0, c - d]]; if (d > 0.08) { k.slab(WALNUT_DARK, L.map(([u, v]): V2 => [u * 1.05, c + (v - c) * 1.1]).reverse(), 0, 0.024); k.slab(WALNUT_LIGHT, L.map(([u, v]): V2 => [u * 0.93, c + (v - c) * 0.88]).reverse(), 0, 0.032); } }); }
  }));
}
/** lamp under the gallery: a short black tube, its mouth glowing, turned to the books */
export function spot(k: HallKit, x: number, z: number, to: V3) {
  const y = GALLERY.soffit;
  k.limb('iron:#1d1b1a', [x, y, z], [x, y - 0.09, z], 0.012, 0.012, 8);
  const d: V3 = [to[0] - x, to[1] - y, to[2] - z], l = Math.hypot(...d), u: V3 = [d[0] / l, d[1] / l, d[2] / l], a: V3 = [x - u[0] * 0.05, y - 0.13 - u[1] * 0.05, z - u[2] * 0.05], b: V3 = [x + u[0] * 0.1, y - 0.13 + u[1] * 0.1, z + u[2] * 0.1];
  k.limb('iron:#1d1b1a', a, b, 0.055, 0.06, 16);
  k.limb('lamp:#ffd9a0', [b[0] - u[0] * 0.004, b[1] - u[1] * 0.004, b[2] - u[2] * 0.004], [b[0] + u[0] * 0.003, b[1] + u[1] * 0.003, b[2] + u[2] * 0.003], 0.05, 0.05, 16);
  k.light([b[0] + u[0] * 0.03, b[1] + u[1] * 0.03, b[2] + u[2] * 0.03], [1, 0.80, 0.56], 5, to, 0.62);
}
/** panes in an iron or wooden frame; the frame is dark against the light */
export function panes(k: HallKit, o: Opening, z: number, nx: number, ny: number, t: Tint = 'wood:#8d8272') {
  k.sheet('glass:#f3f1ea', outline(o), [], z);
  k.surround(t, { ...o, w: o.w - 0.12, h: o.h - 0.06, y: o.y + 0.06 }, 0.07, z - 0.05, z + 0.05);
  k.box(t, o.x - o.w / 2, o.x + o.w / 2, o.y, o.y + 0.08, z - 0.05, z + 0.05);
  const top = (x: number) => { const p = outline(o).filter(([, y]) => y > o.y + 0.01).sort((a, b) => a[0] - b[0]); for (let i = 0; i + 1 < p.length; i++) if (x >= p[i][0] && x <= p[i + 1][0]) { const f = (x - p[i][0]) / (p[i + 1][0] - p[i][0] || 1); return p[i][1] + (p[i + 1][1] - p[i][1]) * f; } return o.y + o.h; };
  for (let i = 1; i < nx; i++) { const x = o.x - o.w / 2 + (i * o.w) / nx, w = nx % 2 === 0 && i === nx / 2 ? 0.055 : 0.016; k.box(t, x - w, x + w, o.y, top(x), z - 0.03, z + 0.035); }
  const spring = o.top === 'round' ? o.y + o.h - o.w / 2 : o.y + o.h;
  for (let j = 1; j * (o.h / ny) < spring - o.y - 0.1; j++) { const y = o.y + (j * o.h) / ny, w = j === Math.round(ny * 0.55) ? 0.05 : 0.015; k.box(t, o.x - o.w / 2, o.x + o.w / 2, y - w, y + w, z - 0.03, z + 0.034); }
  if (o.top === 'round') { k.box(t, o.x - o.w / 2, o.x + o.w / 2, spring - 0.05, spring + 0.05, z - 0.04, z + 0.04); for (const r of [0.33, 0.66]) k.arc(t, o.x, spring, (o.w / 2) * r - 0.014, (o.w / 2) * r + 0.014, z - 0.03, z + 0.034, 0, Math.PI, 24); for (let i = 1; i < 6; i++) { const a = (i / 6) * Math.PI; k.limb(t, [o.x + Math.cos(a) * o.w * 0.165, spring + Math.sin(a) * o.w * 0.165, z], [o.x + Math.cos(a) * o.w * 0.49, spring + Math.sin(a) * o.w * 0.49, z], 0.014, 0.014, 6); } }
}

/** what is on one side of a wing between the oval's pier and the end wall. `nos`: numbers of the cases below and above, from the oval outward */
export function side(k: HallKit, nos: { low: string[]; high: string[]; jamb: string[] }) {
  // cases of both storeys
  CASES.forEach(({ x0, x1 }, i) => {
    const m = (x0 + x1) / 2, w = Math.round((x1 - x0) * 1e4) / 1e4;
    k.at(m, 0, FRONT, Math.PI, () => k.one('case', () => lowCase(k, w, GALLERY.soffit, nos.low[i])));
    k.at(m, 0, UPPER, Math.PI, () => k.one('high case', () => highCase(k, w - 0.1, GALLERY.floor, ORDER.crown - 0.02, nos.high[i])));
    for (const [x, a, b] of [[x0, FRONT, i ? WALL : OUTER], [x1, FRONT, i === 1 ? OUTER : WALL]] as number[][]) {
      const s = x === x0 ? 1 : -1;
      // beside the tall window cases stand in the cheeks
      if ((i === 1 && s < 0) || (i === 2 && s > 0)) continue;
      k.quad(WALNUT, ...(s > 0 ? [[x, 0, a], [x, 0, b], [x, GALLERY.soffit, b], [x, GALLERY.soffit, a]] : [[x, 0, b], [x, 0, a], [x, GALLERY.soffit, a], [x, GALLERY.soffit, b]]) as [V3, V3, V3, V3]);
    }
    for (const x of [x0 + 0.1, x1 - 0.1]) k.at(x, GALLERY.soffit, FRONT, Math.PI, () => k.one('bracket', () => bracket(k, 1.12, 1.35)));
    spot(k, m, FRONT - 0.72, [m, 3.4, FRONT + 0.05]);
  });
  // a narrow flat-headed case between the first one and the pier
  k.at((PIER.x + CASES[0].x0) / 2 + 0.05, 0, FRONT + 0.12, Math.PI, () => lowCase(k, CASES[0].x0 - PIER.x - 0.1, GALLERY.soffit, nos.low[3], false));
  k.at((PIER.x + CASES[0].x0) / 2 + 0.05, 0, UPPER + 0.25, Math.PI, () => k.wall(PALE, -(CASES[0].x0 - PIER.x) / 2, (CASES[0].x0 - PIER.x) / 2, GALLERY.floor, ORDER.top, 0));

  BULGES.forEach((p, i) => bulge(k, p, i === 2));
  // recesses between the bulges and the cases
  for (const [x0, x1] of [[22.05, 24.3], [35.1, 37.2]]) {
    const m = (x0 + x1) / 2, w = x1 - x0;
    k.at(m, 0, WALL, Math.PI, () => {
      const arch: Opening = { x: 0, y: 0, w: 1.3, h: 4.9, top: 'round', fill: null, deep: 0.3 };
      k.wall(PALE, -w / 2, w / 2, 0, GALLERY.soffit, 0, [arch]);
      k.sheet(BROWN, outline(arch), [], -0.3);
      for (const [b, o] of [[0.2, 0.05], [0.09, 0.075]]) k.surround(DEEP, arch, b, -0.02, o);
      k.mould(BROWN, [[-w / 2, 0], [-0.86, 0]], [[0, 0], [0.05, 0], [0.05, 0.56], [0, FOOT]]);
      k.mould(BROWN, [[0.86, 0], [w / 2, 0]], [[0, 0], [0.05, 0], [0.05, 0.56], [0, FOOT]]);
      k.wall(ROSE, -w / 2, w / 2, GALLERY.floor, ORDER.top, 0);
      k.box('plaster:#a9b09a', -w * 0.28, w * 0.28, GALLERY.floor + 0.4, ORDER.top - 0.35, -0.02, 0.01);
      for (const s of [-1, 1]) k.box('marble:#c9c1ae', s * (w / 2 - 0.02), s * (w / 2 - 0.3), GALLERY.floor, ORDER.top, -0.02, 0.03);
      k.at(0, 0, 0.012, 0, () => frame(k, w * 0.56, GALLERY.floor + 0.4, ORDER.top - 0.35, 'plaster:#c9c2a8', 0.05));
    });
  }
  // entablature: end wall, corner, recess; then recess, bulge, beam; then beam, bulge, the niche of the first window
  entablature(k, [[END, 0], ...BULGES[2], [35.05, WALL]]);
  entablature(k, [[24.35, WALL], ...BULGES[0], [COLUMN.x + BEAM, 0]]);
  entablature(k, [[COLUMN.x - BEAM, 0], ...BULGES[1], [18.15, OUTER], [NICHES[0].x - NICHES[0].half, OUTER], [NICHES[0].x - NICHES[0].half, UPPER + 0.4]]);
  niches(k, nos.jamb);
  galleries(k);
}
/** plaster with painted scrolls and lattice, see `painted` in look.ts */
const CHEEK: Tint = 'fresco:#fffffe';
/** the two windows with their deep reveals, the lower one with a seat, small cases in the cheeks */
function niches(k: HallKit, nos: string[]) {
  const O = OUTER;
  NICHES.forEach((n, i) => {
    const [a, b] = [n.x - n.half, i ? n.x + n.half : 18.15], w = b - a, m = (a + b) / 2, x0 = i ? 27.9 : a, x1 = i ? 31.5 : b;
    const low: Opening = { x: 0, ...n.low, fill: null, deep: 0.35 }, high: Opening = { x: 0, ...n.high, fill: null, deep: 0.35 };
    const tall = i ? 17.0 : ORDER.top;
    k.at(n.x, 0, O, Math.PI, () => {
      const f = i ? 0 : m - n.x;
      k.wall(CHEEK, -w / 2 - f, w / 2 - f, 0, GALLERY.soffit, 0, [low]);
      if (!i) k.wall(CHEEK, -w / 2 - f, w / 2 - f, GALLERY.floor, tall, 0, [high]);
      else k.wall(CHEEK, 0, 0, 0, 0, 0, [high], [[-w / 2, GALLERY.floor], [w / 2, GALLERY.floor], ...outline({ x: 0, y: GALLERY.floor, w, h: 16.45 - GALLERY.floor, top: 'round' }).slice(2)]);
      for (const [o, nx, ny] of [[low, i ? 6 : 4, i ? 8 : 7], [high, i ? 6 : 4, i ? 11 : 7]] as Array<[Opening, number, number]>) { panes(k, o, -0.33, nx, ny); k.box(WHITE, -o.w / 2 - 0.06, o.w / 2 + 0.06, o.y - 0.06, o.y, -0.3, 0.05); }
      // folding shutters stand open against the reveal
      for (const s of [-1, 1]) k.box(WALNUT, s * (n.low.w / 2 + 0.03), s * (n.low.w / 2 + 0.24), n.low.y, n.low.y + n.low.h - 0.1, 0.0, 0.04);
      k.box(WALNUT, -n.low.w / 2 - 0.2, n.low.w / 2 + 0.2, 0, 0.5, 0.0, 0.42); k.box(WALNUT_LIGHT, -n.low.w / 2 - 0.24, n.low.w / 2 + 0.24, 0.5, 0.54, 0, 0.46);
    });
    // the lower niche closes in a flat arch of rose marble
    if (i) k.at(n.x, 0, O - 0.95 - 0.32, Math.PI, () => {
      const o: Opening = { x: 0, y: 4.5, w: x1 - x0 - 0.6, h: 0.98, top: 'seg', fill: null, deep: 0.32 };
      k.wall(PALE, -(x1 - x0) / 2, (x1 - x0) / 2, 4.5, GALLERY.soffit, 0, [o]);
      k.surround(ROSE, o, 0.26, 0, 0.03);
    });
    // cheeks
    if (!i) {
      k.quad(CHEEK, [a, GALLERY.floor, O], [a, GALLERY.floor, FRONT], [a, tall, FRONT], [a, tall, O]);
      // beside the case one sees its other face
      k.quad(ROSE, [a - 0.03, GALLERY.floor, FRONT], [a - 0.03, GALLERY.floor, WALL], [a - 0.03, tall, WALL], [a - 0.03, tall, FRONT]);
      k.quad(ROSE, [a - 0.03, GALLERY.floor, FRONT], [a - 0.03, tall, FRONT], [a, tall, FRONT], [a, GALLERY.floor, FRONT]);
      k.quad(PALE, [b, 0, WALL - 0.02], [b, 0, O], [b, tall, O], [b, tall, WALL - 0.02]);
      k.roof(CHEEK, [[a, VAULT.y + 0.02, WALL - 0.4], [b, VAULT.y + 0.02, WALL - 0.4], [b, VAULT.y + 0.02, O], [a, VAULT.y + 0.02, O]].map((p) => p as V3));
      k.at(0, 0, 0, 0, () => k.roof(CHEEK, [[a, -VAULT.y, WALL - 0.4], [b, -VAULT.y, WALL - 0.4], [b, -VAULT.y, O], [a, -VAULT.y, O]] as V3[]), [1, -1, 1]);
    } else {
      for (const [x, c, s, no] of [[x0, a, 1, nos[0]], [x1, b, -1, nos[1]]] as Array<[number, number, number, string]>) {
        // the cheek runs back flat, with a case in it, and swings to the narrower window at the end
        const zc = O - 0.95, curve = Array.from({ length: 13 }, (_, j): V2 => { const e = (j / 12) * (Math.PI / 2); return [x + (c - x) * (1 - Math.cos(e)) * 1, zc + (O - zc) * Math.sin(e)]; });
        // frame of rose marble before the painted cheek; above it goes over into the arch
        k.box(ROSE, x, x + s * 0.3, 0, 4.55, zc - 0.32, zc);
        const xi = n.x - s * n.half; // where the arch over it stands
        k.box(ROSE, x, x + s * 0.03, GALLERY.floor, 13.4, UPPER + 0.03, 6.94);
        for (const [y0, y1] of [[6.5, 8.3], [8.5, 12.7]]) k.at(x + s * 0.03, 0, 6.63, (s * Math.PI) / 2, () => frame(k, 0.42, y0, y1, 'red:#99795f', 0.03));
        k.box(ROSE, x - s * 0.02, xi + s * 0.05, GALLERY.floor, 14.9, 6.93, 7.36);
        k.box(DEEP, x + s * 0.05, x + s * 0.2, GALLERY.floor + 0.5, 14.9, 6.88, 6.95);
        k.box(BROWN, x - s * 0.02, xi + s * 0.09, GALLERY.floor, GALLERY.floor + 0.5, 6.9, 7.38);
        k.quad(CHEEK, ...(s < 0 ? [[xi, GALLERY.floor, 7.3], [xi, GALLERY.floor, O], [xi, 14.9, O], [xi, 14.9, 7.3]] : [[xi, GALLERY.floor, O], [xi, GALLERY.floor, 7.3], [xi, 14.9, 7.3], [xi, 14.9, O]]) as [V3, V3, V3, V3]);
        for (let j = 0; j < 12; j++) { const [p, q] = s < 0 ? [curve[j], curve[j + 1]] : [curve[j + 1], curve[j]]; for (const [y0, y1, t] of [[0, GALLERY.soffit, CHEEK]] as Array<[number, number, Tint]>) k.smooth(() => k.quad(t, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]])); }
        k.at(x, 0, (FRONT + zc) / 2, s > 0 ? Math.PI / 2 : -Math.PI / 2, () => {
          const W = zc - FRONT;
          lowCase(k, W, GALLERY.soffit, no, false);
        });
      }
    }
  });
}
/** the way round at half height: straight before the cases, bowed out before the recesses, narrow at the end wall */
function galleries(k: HallKit) {
  const e = GALLERY.edge;
  const bow = (x0: number, x1: number, z0: number, z1: number, out: number): V2[] => Array.from({ length: 19 }, (_, i): V2 => { const u = i / 18; return [x0 + (x1 - x0) * u, z0 + (z1 - z0) * u - out * Math.sin(Math.PI * u) ** 0.8]; });
  // edges run toward -x, the hall on their right
  const outer: V2[] = [[END + 0.02, 3.18], [38.2, 3.2], ...swing([[38.2, 3.2, 0], [37.6, 3.42, 0], [37.0, 4.05, 0], [36.4, 4.36, 0], [35.6, e, 0]], 6).slice(1).map(([x, z]): V2 => [x, z]), [24.35, e], [24.2, e + 0.02], ...bow(24.2, 21.95, e + 0.02, 4.62, 0.42).slice(1), [20.62, 4.72]];
  const at = (x: number) => { const w = new Way(outer); let a = 0, b = w.long; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (w.go(m).x > x) a = m; else b = m; } return a; };
  k.one('gallery', () => gallery(k, outer, [[END + 0.02, 5.3], [37.2, WALL], [35.1, WALL], [35.1, OUTER], [24.3, OUTER], [24.3, WALL], [22.05, WALL], [20.62, 5.1]],
    [{ at: 0.14 }, { at: at(36.1) }, { at: at(35.1) }, { at: at(33.3) }, { at: at(31.4) }, { at: at(27.95), plain: true }, { at: at(26.1) }, { at: at(24.25) }, { at: at(22.0) }, { at: at(20.74), plain: true }]));
  const inner: V2[] = [[19.58, 4.72], [18.3, 4.62], ...bow(18.3, 16.6, 4.62, e, 0.18).slice(1), [12.2, e], ...swing([[12.2, e, 0], [11.4, 4.1, 0], [10.9, 3.62, 0], [10.2, 3.4, 0], [9.2, 3.42, 0], [8.5, 3.7, 0]], 6).slice(1).map(([x, z]): V2 => [x, z])];
  const w2 = new Way(inner), at2 = (x: number) => { let a = 0, b = w2.long; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (w2.go(m).x > x) a = m; else b = m; } return a; };
  k.one('gallery', () => gallery(k, inner, [[19.58, 5.1], [18.15, WALL], [18.15, OUTER], [16.45, OUTER], [16.45, WALL], [8.5, WALL]],
    [{ at: 0.14 }, { at: at2(18.3), plain: true }, { at: at2(16.5), plain: true }, { at: at2(14.6) }, { at: at2(12.6) }, { at: at2(11.0) }, { at: at2(9.6) }, { at: w2.long - 0.14 }]));
  for (const [x0, x1] of [[12.75, 16.45], [16.5, 18.1], [22.1, 24.3], [24.4, 27.9], [28.0, 31.4], [31.6, 35.1], [35.2, 36.9]]) soffit(k, x0, x1, e + 0.12, FRONT - 0.03);
}

/** beam with its two columns, pilasters against the bulging walls, the wall over it closing the vault */
export function columns(k: HallKit) {
  for (const s of [-1, 1]) {
    k.at(COLUMN.x, 0, s * COLUMN.z, 0, () => k.one('column', () => pillar(k, 'marble:#c9c3b8', ORDER, COLUMN.r)));
    k.at(COLUMN.x, 0, s * 5.02, 0, () => k.one('pier', () => pier(k, 'marble:#c4bbab', ORDER, 0.52, 0.42)));
  }
  const b = BEAM, y = ORDER.top;
  k.at(0, 0, 0, 0, () => k.roof(ROSE, [[COLUMN.x - b, -y, -5.3], [COLUMN.x + b, -y, -5.3], [COLUMN.x + b, -y, 5.3], [COLUMN.x - b, -y, 5.3]] as V3[]), [1, -1, 1]);
  k.at(COLUMN.x, y, 0, 0, () => k.bent(([x, v, z]) => [z === 0 ? x : x, -z, v], 9, () => { for (const c of [-3.75, 0, 3.75]) k.at(0, 0, 0, 0, () => k.rib(GREY, [[-0.42, c - (c ? 0.62 : 1.55)], [0.42, c - (c ? 0.62 : 1.55)], [0.42, c + (c ? 0.62 : 1.55)], [-0.42, c + (c ? 0.62 : 1.55)], [-0.42, c - (c ? 0.62 : 1.55)]], (u, v, o) => [u, v, o], 0.09, 0.03)); }));
}
/** end wall: two piers, two half ones, the door between them with a balcony over it, a round relief, cases to both sides */
export function end(k: HallKit, nos: { low: [string, string]; high: [string, string] }) {
  const X = END, back = X + 0.62;
  for (const s of [-1, 1]) {
    k.at(X + 0.36, 0, s * 2.5, 0, () => k.one('pier', () => pier(k, 'marble:#c4bbab', ORDER, 0.36, 0.61)));
    k.at(X + 0.36, 0, s * 5.32, 0, () => k.one('pier', () => pier(k, 'marble:#c4bbab', ORDER, 0.36, 0.42)));
  }
  k.at(0, 0, 0, 0, () => k.roof(ROSE, [[X, -ORDER.top, -5.4], [back + 0.1, -ORDER.top, -5.4], [back + 0.1, -ORDER.top, 5.4], [X, -ORDER.top, 5.4]] as V3[]), [1, -1, 1]);
  k.at(back, 0, 0, -Math.PI / 2, () => {
    // looking at the wall from the hall, z of the hall to the left
    for (const s of [-1, 1]) {
      const m = s * 4.02, w = 1.9, no = s < 0 ? 0 : 1;
      k.at(m, 0, 0.12, 0, () => lowCase(k, w, GALLERY.soffit, nos.low[no], false));
      k.at(m, 0, 0, 0, () => {
        const o: Opening = { x: 0, y: GALLERY.floor, w: w - 0.24, h: 4.5, fill: null, deep: 0.02 };
        k.wall(WALNUT, -w / 2, w / 2, GALLERY.floor, ORDER.top, 0, [o]);
        cavity(k, o.w, o.y, o.y + o.h, 0.36);
        shelves(k, -o.w / 2, o.w / 2, o.y + 0.1, [0.42, 0.4, 0.38, 0.36, 0.35, 0.34, 0.33, 0.32, 0.31, 0.3, 0.29, 0.28], -0.03, 0.3, () => 99, false);
        k.at(0, 10.98, 0.02, 0, () => cartouche(k, nos.high[no], 0.5, 0.28, 0));
      });
    }
    // the bay of the door
    const o: Opening = { x: 0, y: 0, w: 2.7, h: 4.72, fill: null, deep: 0.5 };
    k.wall(PALE, -2.0, 2.0, 0, ORDER.top, 0, [o]);
    for (const [b, d] of [[0.42, 0.1], [0.34, 0.16], [0.2, 0.13], [0.08, 0.17]]) k.surround(DEEP, o, b, -0.02, d);
    for (const s of [-1, 1]) k.box(BROWN, s * 1.33, s * 1.82, 0, FOOT, -0.02, 0.2);
    // swelling frieze with gilt sprays
    const wide = (y: number) => 1.42 + 0.34 * ((y - 5.1) / 0.75 - 0.5) ** 2 * 4 * ((y - 5.1) / 0.75 > 0.5 ? 1 : 0.4);
    k.net('marble:#c4bba8', 24, 10, (i, j) => { const y = 5.12 + (j / 10) * 0.76; return [((i / 24) * 2 - 1) * wide(y), y, 0.06 + 0.1 * Math.sin((j / 10) * Math.PI)]; });
    k.at(0, 5.5, 0.17, 0, () => spray(k, 2.1, 0.62));
    k.mould(DEEP, [[-1.62, 0], [-1.62, 0.16], [1.62, 0.16], [1.62, 0]], [[0, 5.86], [0.04, 5.88], [0.05, 5.98], [0.14, 6.02], [0.16, 6.14], [0.3, 6.2], [0.33, 6.34], [0.4, 6.42], [0.42, 6.62], [0.38, 6.69], [-0.1, 6.7]]);
    k.deck(DEEP, [[-1.9, 0.5], [1.9, 0.5], [1.9, 0], [-1.9, 0]], 6.7);
    // balcony
    k.at(0, 6.7, 0.42, 0, () => {
      k.box(WALNUT, -1.96, 1.96, 0, 0.07, -0.07, 0.07);
      for (const s of [-1, 1]) k.at(s * 1.88, 0, 0, 0, () => k.box(WALNUT, -0.1, 0.1, 0.05, 0.6, -0.075, 0.075));
      k.mould(WALNUT, [[-1.98, -0.08], [-1.98, 0.08], [1.98, 0.08], [1.98, -0.08]], [[0, 0.52], [0.03, 0.54], [0.03, 0.6], [0.05, 0.62], [0.05, 0.66], [-0.05, 0.67]]);
      for (let i = 0; i < 12; i++) k.at(-1.65 + i * 0.3, 0.07, 0, 0, () => k.again('prunk:end-baluster', () => { k.lathe(WALNUT_LIGHT, [[0.05, 0], [0.05, 0.03], [0.03, 0.06], [0.062, 0.14], [0.05, 0.22], [0.028, 0.32], [0.05, 0.4], [0.06, 0.46]], 0, 0, 12, [1, 0.8]); for (const s of [0, Math.PI]) k.at(0, 0.02, 0, s, () => { acanthus(k, GOLD, 0.1, 0.2, 0.05, 0.5); k.at(0, 0.38, 0.03, 0, () => acanthus(k, GOLD, 0.09, -0.12, 0.02, 0.4)); }); }));
    });
    // round relief on a gilt trellis
k.box('marble:#a99a86', -1.42, 1.42, 7.55, 10.75, -0.02, 0.005);
    const G = 0.17, free = (x: number, y: number) => Math.abs(x) < 1.41 && y > 7.56 && y < 10.74 && Math.hypot(x, y - 9.15) > 1.2;
    for (let i = -8; i <= 8; i++) for (let j = -10; j <= 10; j++) {
      if ((i + j) % 2) continue;
      const x = i * G, y = 9.15 + j * G;
      if (free(x, y)) k.at(x, y, 0.012, 0, () => rosette(k, GOLD, 0.036, 4, 0.012));
      for (const e of [-1, 1]) if (free(x, y) || free(x + e * G, y + G)) { const p: V2[] = []; for (let u = 0; u <= 8; u++) if (free(x + (e * G * u) / 8, y + (G * u) / 8)) p.push([x + (e * G * u) / 8, y + (G * u) / 8]); if (p.length > 1) k.limb(GOLD, [...p[0], 0.012], [...p[p.length - 1], 0.012], 0.008, 0.008, 6); }
    }
    k.at(0, 0, 0.02, 0, () => frame(k, 2.86, 7.55, 10.75, GOLD, 0.07));
    k.slab(CHEEK, Array.from({ length: 64 }, (_, i): V2 => [Math.cos((i / 64) * Math.PI * 2) * 1.07, 9.15 + Math.sin((i / 64) * Math.PI * 2) * 1.07]), 0, 0.05);
    for (const [a, b, d, t] of [[1.08, 1.24, 0.11, DEEP], [1.05, 1.1, 0.13, BROWN]] as Array<[number, number, number, Tint]>) k.arc(t, 0, 9.15, a, b, 0, d, 0, Math.PI * 2, 64);
    k.at(0, 10.3, 0.12, 0, () => { shell(k, GOLD, 0.24, 0.1); for (const s of [-1, 1]) turned(k, s * 0.12, -0.02, 0, -s * 1.2, () => acanthus(k, GOLD, 0.14, 0.26, 0.05, 0.7)); });
  });
}
/** Barrel vault with splayed arches at both ends of each part, the walls that close it, the vaults of the two tall windows that cut into it. */
export function ceiling(k: HallKit, t: Tint = 'fresco:#ffffff') {
  const { a, b, y } = VAULT, N = 64;
  const strip = (x0: number, x1: number, n: number) => k.net(t, n, N, (i, j) => { const x = x0 + ((x1 - x0) * i) / n, [A, B] = section(x), e = (j / N) * Math.PI; return [x, y + Math.sin(e) * B, -Math.cos(e) * A]; }, false);
  const S = section(19.42), w = NICHES[1], r = w.half, yw = 14.9;
  strip(9.3, 10.75, 4); strip(10.75, 10.95, 2); strip(10.95, 18.85, 13); strip(18.85, 19.42, 3); strip(20.78, 21.35, 3); strip(21.35, w.x - r - 0.3, 12); strip(w.x + r + 0.3, 38.08, 12); strip(38.08, END + 0.05, 3);
  // over the tall windows the vault opens; where the small vault meets it, both have the same height
  const z0 = (x: number) => { const h = yw + Math.sqrt(Math.max(0, r * r - (x - w.x) ** 2)); return a * Math.sqrt(Math.max(0, 1 - ((h - y) / b) ** 2)); };
  const x0 = w.x - r - 0.3, x1 = w.x + r + 0.3, n = 28;
  k.net(t, n, 40, (i, j) => { const x = x0 + ((x1 - x0) * i) / n, zz = Math.abs(x - w.x) < r ? z0(x) : a * Math.sqrt(1 - ((yw - y) / b) ** 2), e = Math.acos(Math.min(1, zz / a)), q = e + ((Math.PI - 2 * e) * j) / 40; return [x, y + Math.sin(q) * b, -Math.cos(q) * a]; }, false);
  for (const s of [-1, 1]) {
    for (const [t_, f0, f1, d] of [[ROSE, 0, 0.42, 0.05], [CHEEK, 0.42, 1, 0]] as Array<[Tint, number, number, number]>) k.net(t_, 28, 6, (i, j) => { const e = (i / 28) * Math.PI, R = r - d, x = w.x - Math.cos(e) * R, h = yw + Math.sin(e) * R, zz = z0(w.x - Math.cos(e) * r), z = f1 === 1 ? zz + 0.42 + ((OUTER + 0.02 - zz - 0.42) * j) / 6 : zz + (0.42 * j) / 6; return [x, h, s * z]; }, s < 0);
    // its edge: a dark moulding that lies on the vault
    k.net(DEEP, 28, 1, (i, j) => { const e = (i / 28) * Math.PI, R = r - 0.052 + 0.13 * j, x = w.x - Math.cos(e) * R, h = yw + Math.sin(e) * R; return [x, h, s * (a * Math.sqrt(Math.max(0, 1 - ((h - y) / b) ** 2)) - 0.025)]; }, s > 0);
    k.net(ROSE, 28, 1, (i, j) => { const e = (i / 28) * Math.PI, R = r - 0.05 * (1 - j), zz = z0(w.x - Math.cos(e) * r) + 0.42; return [w.x - Math.cos(e) * R, yw + Math.sin(e) * R, s * zz]; }, s < 0);
    // below the springing the edge of the vault comes down beside the window
    for (const [p, q] of [[x0, w.x - r], [w.x + r, x1]]) k.net(t, 2, 6, (i, j) => { const h = y + ((yw - y) * j) / 6; return [p + ((q - p) * i) / 2, h, s * a * Math.sqrt(1 - ((h - y) / b) ** 2)]; }, s > 0);
  }
  const lune = (x: number, f: number) => k.at(x, 0, 0, f > 0 ? Math.PI / 2 : -Math.PI / 2, () => k.sheet(t, Array.from({ length: N + 1 }, (_, i): V2 => { const e = (i / N) * Math.PI; return [Math.cos(e) * S[0], y + Math.sin(e) * S[1]]; }), [], 0));
  lune(20.78, 1); lune(19.42, -1);
  // end wall: a wide barred window in it
  k.at(END + 0.05, 0, 0, -Math.PI / 2, () => {
    const half: V2[] = [[2.62, 14.06], [2.56, 14.6], [2.44, 15.2], [2.24, 15.75], [2.1, 16.02], [1.86, 16.06], [1.86, 16.3]];
    for (let i = 1; i <= 12; i++) { const e = (i / 12) * (Math.PI / 2); half.push([1.86 * Math.cos(e), 16.3 + 1.34 * Math.sin(e)]); }
    const hole: V2[] = [...half, ...half.slice(0, -1).reverse().map(([u, v]): V2 => [-u, v])], wide = (h: number) => { for (let i = 1; i < half.length; i++) if (h <= half[i][1]) { const [p, q] = [half[i - 1], half[i]]; return p[0] + ((q[0] - p[0]) * (h - p[1])) / (q[1] - p[1] || 1); } return 0; };
    k.sheet(t, Array.from({ length: N + 1 }, (_, i): V2 => { const e = (i / N) * Math.PI; return [Math.cos(e) * S[0], y + Math.sin(e) * S[1]]; }), [hole], 0);
    hole.forEach((p, i) => { const q = hole[(i + 1) % hole.length]; k.quad('plaster:#b9b3a4', [p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], -0.62], [p[0], p[1], -0.62]); k.quad('plaster:#b9b3a4', [q[0], q[1], 0], [p[0], p[1], 0], [p[0], p[1], -0.62], [q[0], q[1], -0.62]); });
    // behind the bars a brick wall, washed yellow
    k.sheet('plaster:#b3a67f', hole, [], -0.6);
    for (let i = -8; i <= 8; i++) { const u = i * 0.31, top = i ? 14.06 + (() => { let v = 0; while (v < 3.58 && wide(14.06 + v) > Math.abs(u)) v += 0.02; return v; })() : 17.64; k.box('iron:#26221f', u - 0.014, u + 0.014, 14.06, top, -0.32, -0.292); }
    for (let j = 0; j < 12; j++) { const h = 14.2 + j * 0.31, w_ = wide(h); if (w_ > 0.1) k.box('iron:#26221f', -w_, w_, h - 0.014, h + 0.014, -0.3, -0.272); }
  });
  for (const x of [COLUMN.x]) k.deck(ROSE, [[x - BEAM, 7], [x + BEAM, 7], [x + BEAM, -7], [x - BEAM, -7]], y + 0.03);
}
void capital; void WALNUT_DARK;

export interface Numbers { side: Record<'-1' | '1', { low: string[]; high: string[]; jamb: string[] }>; end: { low: [string, string]; high: [string, string] } }
/** a wing: `s` -1 the one of war, by the entrance, 1 the one of peace */
export function wing(k: HallKit, s: number, no: Numbers) {
  k.at(0, 0, 0, 0, () => {
    for (const z of [-1, 1] as const) k.at(0, 0, 0, 0, () => side(k, no.side[`${z}`]), [1, 1, z]);
    columns(k);
    end(k, no.end);
    ceiling(k);
  }, [s, 1, 1]);
}
