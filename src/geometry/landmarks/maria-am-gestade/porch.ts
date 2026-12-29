import { DEEP, type StoneKit, TRIM, type V2, type V3 } from './kit';
import { ACROSS, LETTERS, PALETTE, PICTURES } from './mosaics';
import { Tracery } from '../../heroes/domTracery';

/**
 * Porch of the west door, about 1410, with the statues and mosaics of 1897–1903: splayed walls, a star vault and a canopy of stone on half a hexagon, two of whose corners
 * hang in the air. Heights from "Maria am Gestade Wien 2010 Westportal 1" (Commons), the parts from "Wien, Maria am Gestade (12. Jhdt.)" by liakada-web (Flickr).
 * x from the middle of the door, z out to the west.
 */
/** sill of the door, eight steps above the platform inside the fence */
export const FLOOR = 1.8;
const BACK = -0.95;
const [LEDGE, SPRING] = [6.32, 6.95];
const MOSS = ['#8a8a58', '#77784a', '#6b6848', '#98916c'];
/** end pier and corner by the door, on the right side */
const [PIER, NOOK]: V2[] = [[1.5, 0.35], [0.8, BACK]];

export function porch(k: StoneKit) {
  for (const s of [-1, 1]) {
    const m = ([x, z]: V2): V2 => [s * x, z];
    if (s > 0) k.front(NOOK, PIER, (len) => side(k, len));
    else k.front(m(PIER), m(NOOK), (len) => side(k, len));
    k.at(s * 1.6, 0, 0.36, 0, () => pier(k, s));
    // shaft in the corner, it carries ribs of the vault
    k.rod(s * 0.79, FLOOR, LEDGE + 0.2, BACK + 0.03, 0.05);
    k.lathe(TRIM, [[0.11, FLOOR], [0.11, FLOOR + 0.16], [0.05, FLOOR + 0.3]], s * 0.79, BACK + 0.03, 8);
  }
  back(k);
  vault(k);
  canopy(k);
}

/** pointed openwork canopy over a saint: three gablets with buttons hanging between them, small windows above, a parapet of buds */
export function hat(k: StoneKit, w: number, y: number, h: number) {
  const r = w / 2;
  k.lathe(DEEP, [[r * 0.5, y + 0.02], [r * 0.95, y + 0.1]], 0, 0, 6, [1, 1], Math.PI / 6);
  k.lathe(TRIM, [[r * 0.95, y + 0.06], [r * 0.95, y + h]], 0, 0, 6, [1, 1], Math.PI / 6);
  k.deck(TRIM, Array.from({ length: 6 }, (_, i): V2 => { const a = ((i + 0.5) * Math.PI) / 3; return [Math.sin(a) * r, Math.cos(a) * r]; }), y + h);
  for (const t of [-1, 0, 1]) k.at(0, 0, 0, (t * Math.PI) / 3, () => {
    const z = r * 0.95 * Math.cos(Math.PI / 6) + 0.015;
    const hw = r * 0.48;
    k.bars(TRIM, new Tracery(0.028).light(0, hw * 0.9, y + 0.02, 1).bars, 0, 0, z);
    k.bars(TRIM, [{ p: [[-hw, y + 0.04], [0, y + 0.3], [hw, y + 0.04]], w: 0.034, d: 0.05 }], 0, 0, z);
    k.finial(TRIM, 0, y + 0.27, z + 0.02, 0.15);
    k.fine(() => {
      k.bars(TRIM, new Tracery(0.02).light(-hw * 0.5, hw * 0.4, y + h * 0.72, 1).light(hw * 0.5, hw * 0.4, y + h * 0.72, 1).foils(0, y + h * 0.88, 0.04, 4, 0, 1).bars, 0, 0, z);
      for (const e of [-0.6, 0, 0.6]) k.bud(TRIM, e * hw, y + h, z, 0.07);
    });
  });
  for (const t of [-1.5, -0.5, 0.5, 1.5]) k.at(0, 0, 0, (t * Math.PI) / 3, () => {
    k.limb(TRIM, [0, y - 0.05, r * 0.98], [0, y + h * 0.95, r * 0.98], 0.022, 0.018, 5);
    k.fine(() => k.ball(TRIM, [0, y - 0.06, r * 0.98], [0.032, 0.03, 0.032], 6));
    k.lathe(TRIM, [[0.03, y + h * 0.95], [0.004, y + h + 0.1]], 0, r * 0.98, 4);
  });
}

/** socket: blind arches with hanging cusps under a moulded plate, on a plain eight-sided shaft */
export function socket(k: StoneKit, r: number, top: number, foot: number) {
  k.lathe(TRIM, [[r * 0.86, foot], [r * 0.86, foot + 0.3], [r * 0.66, foot + 0.46], [r * 0.64, top - 0.52], [r * 0.8, top - 0.5], [r * 0.8, top - 0.1], [r * 0.98, top - 0.06], [r * 0.98, top - 0.02], [r * 0.9, top], [0, top]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.ring(8, r * 0.8 * Math.cos(Math.PI / 8) + 0.01, (i) => {
    if (i > 2 && i < 6) return;
    const w = r * 0.8 * Math.sin(Math.PI / 8);
    k.bars(TRIM, new Tracery(0.024).light(0, w * 0.92, top - 0.4, 1.1).bars, 0, 0, 0);
    k.bars(TRIM, [{ p: [[-w, top - 0.42], [0, top - 0.17], [w, top - 0.42]], w: 0.024, d: 0.035 }], 0, 0, 0);
    k.fine(() => { k.finial(TRIM, 0, top - 0.2, 0.01, 0.1); k.ball(TRIM, [w, top - 0.55, 0], [0.024, 0.03, 0.024], 5); });
  });
}

/** one splayed wall: three sockets and hollows for saints, their canopies in one frieze, the mosaic over the ledge */
function side(k: StoneKit, len: number) {
  k.quad(TRIM, [0, FLOOR - 1.9, 0], [len, FLOOR - 1.9, 0], [len, LEDGE, 0], [0, LEDGE, 0]);
  const n = 3;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * len) / n;
    k.sheet(DEEP, [[x - 0.19, 4.2], [x + 0.19, 4.2], [x + 0.19, 5.75], [x - 0.19, 5.75]], [], 0.01);
    for (const e of [-1, 1]) k.rod(x + e * 0.225, FLOOR - 0.4, 5.75, 0.0, 0.028);
    k.at(x, 0, 0.13, 0, () => { socket(k, 0.27, 4.23, FLOOR - 0.75); hat(k, 0.5, 5.62, 0.56); });
  }
  k.mould(TRIM, [[0, 0], [len, 0]], [[0, LEDGE - 0.16], [0.03, LEDGE - 0.14], [0.05, LEDGE - 0.06], [0.1, LEDGE - 0.02], [0.1, LEDGE + 0.02], [0, LEDGE + 0.1]]);
}

/** pier at the outer end: a saint before it, two canopies one over the other between thin shafts */
function pier(k: StoneKit, s: number) {
  k.box(TRIM, -0.2, 0.2, FLOOR - 1.9, 7.5, -0.6, 0.02);
  k.at(0, 0, 0.12, 0, () => {
    socket(k, 0.33, 4.25, FLOOR - 1.6);
    hat(k, 0.46, 5.74, 0.42);
    hat(k, 0.38, 6.62, 0.58);
    for (const a of [-1.5, -0.5, 0.5, 1.5]) k.at(0, 0, 0, (a * Math.PI) / 3, () => k.limb(TRIM, [0, 6.1, 0.17], [0, 6.7, 0.17], 0.02, 0.02, 5));
    k.lathe(TRIM, [[0.11, 6.1], [0.11, 6.7]], 0, 0, 6);
    k.lathe(TRIM, [[0.13, 7.15], [0.13, 7.45]], 0, 0, 6, [1, 1], Math.PI / 6);
  });
  k.pinnacle(TRIM, 0.08 * -s, 7.3, 0.12, 1.12, 0.17, 0, 7, 0.2);
  // small beast looking away from the porch
  k.gargoyle(s * 0.16, 7.36, 0.12, (s * Math.PI) / 2, 0.42);
}

/** wall with the door: an arch of four hanging cusps, over it two sunk panels for the Saints John */
function back(k: StoneKit) {
  const w = 0.75;
  const foot = 4.85;
  const arc = (r: number, h: number, n = 16): V2[] => Array.from({ length: n + 1 }, (_, i): V2 => { const u = -1 + (2 * i) / n; return [u * r, foot + h * (1 - Math.abs(u) ** 1.75) ** 0.62]; });
  const outer = arc(w, 0.76);
  k.sheet(TRIM, [[-0.8, foot], [0.8, foot], [0.8, LEDGE], [-0.8, LEDGE]], [[...outer].reverse()], BACK);
  for (const s of [-1, 1]) k.box(TRIM, s > 0 ? w : -0.8, s > 0 ? 0.8 : -w, FLOOR, foot, BACK - 0.34, BACK);
  for (let i = 0; i + 1 < outer.length; i++) { const [[a, b], [c, d]] = [outer[i], outer[i + 1]]; k.quad(TRIM, [c, d, BACK - 0.34], [a, b, BACK - 0.34], [a, b, BACK], [c, d, BACK], 0.8); }
  for (const [r, h, d, z] of [[w + 0.02, 0.79, 0.055, 0.08], [w - 0.05, 0.7, 0.04, 0.03]]) k.bars(TRIM, [{ p: arc(r, h), w: d, d: z }], 0, 0, BACK);
  // the cusps: a scalloped edge under the arch; the four angels in them are sculptures
  const nodes: V2[] = [[-w, 4.8], [-0.4, 5.1], [0, 5.44], [0.4, 5.1], [w, 4.8]];
  const lobe: V2[] = [];
  for (let i = 0; i < 4; i++) {
    const [[a, b], [c, d]] = [nodes[i], nodes[i + 1]];
    const l = Math.hypot(c - a, d - b);
    for (let j = 0; j < 7; j++) { const u = j / 7; const f = Math.sin(u * Math.PI) * 0.3 * l; lobe.push([a + (c - a) * u - ((d - b) / l) * f, b + (d - b) * u + ((c - a) / l) * f]); }
  }
  lobe.push(nodes[4]);
  k.bars(TRIM, [{ p: lobe, w: 0.06, d: 0.13 }], 0, 0, BACK - 0.12);
  k.bars(TRIM, [{ p: lobe.map(([x, y]): V2 => [x, y + 0.03]), w: 0.03, d: 0.17 }], 0, 0, BACK - 0.12);
  for (const [x, y] of [nodes[1], nodes[3]]) k.fine(() => k.ring(5, 0.02, () => k.bud(TRIM, 0, y - 0.05, 0.02, 0.09)));
  for (const s of [-1, 1]) for (const [x, r] of [[0.72, 0.035], [0.79, 0.045]]) k.rod(s * x, FLOOR, foot, BACK + 0.01, r);
  // sunk panels
  for (const s of [-1, 1]) for (const [d, z] of [[0.0, 0.05], [0.06, 0.03]]) {
    const [a, b] = [0.03 + d, 0.74 - d];
    k.box(TRIM, Math.min(s * a, s * (a + 0.03)), Math.max(s * a, s * (a + 0.03)), 5.62, 6.14 - d, BACK, BACK + z);
    k.box(TRIM, Math.min(s * b, s * (b - 0.03)), Math.max(s * b, s * (b - 0.03)), 5.4, 6.14 - d, BACK, BACK + z);
    k.box(TRIM, Math.min(s * a, s * b), Math.max(s * a, s * b), 6.11 - d, 6.14 - d, BACK, BACK + z);
  }
  k.mould(TRIM, [[-0.8, BACK], [0.8, BACK]], [[0, LEDGE - 0.16], [0.03, LEDGE - 0.14], [0.05, LEDGE - 0.06], [0.1, LEDGE - 0.02], [0.1, LEDGE + 0.02], [0, LEDGE + 0.1]]);
  k.at(0, 0, BACK - 0.34, 0, () => door(k, w));
}

/** two leaves plated with iron: crossing bands, a flower in each field */
function door(k: StoneKit, w: number) {
  const top = 5.75;
  k.sheet('#302b27', [[-w, FLOOR], [w, FLOOR], [w, top], [-w, top]], [], 0);
  k.box('#1b1816', -0.014, 0.014, FLOOR, top, 0, 0.025);
  for (const s of [-1, 1]) for (const x of [0.03, w - 0.05]) k.box('#3b3530', Math.min(s * x, s * (x + 0.04)), Math.max(s * x, s * (x + 0.04)), FLOOR, top, 0, 0.018);
  k.fine(() => {
    const [cw, ch] = [0.31, 0.36];
    for (const s of [-1, 1]) for (let r = 0; r < 11; r++) for (let c = 0; c < 2; c++) {
      const [x, y] = [s * (0.085 + (c + 0.5) * cw), FLOOR + 0.05 + (r + 0.5) * ch];
      if (y + ch / 2 > top) continue;
      k.bars('#4a433c', new Tracery(0.022).line([[x - cw / 2, y - ch / 2], [x + cw / 2, y + ch / 2]], 1).line([[x + cw / 2, y - ch / 2], [x - cw / 2, y + ch / 2]], 1).bars, 0, 0, 0.003);
      // knobs where the bands cross, lilies in the fields
      k.ball('#5a5148', [x, y, 0.012], [0.026, 0.026, 0.018], 6);
      for (const [dx, dy] of [[0, ch * 0.32], [cw * 0.32, 0], [0, -ch * 0.32], [-cw * 0.32, 0]]) for (const t of [-1, 0, 1]) k.ball('#453e37', [x + dx + t * 0.022, y + dy + (t ? -0.006 : 0.014), 0.006], [0.012, 0.024, 0.008], 5);
    }
    for (const s of [-1, 1]) {
      k.lathe('#1d1b19', [[0.045, FLOOR + 1.02], [0.045, FLOOR + 1.03]], s * 0.1, 0.03, 8);
      k.limb('#1d1b19', [s * 0.1, FLOOR + 1.02, 0.01], [s * 0.1, FLOOR + 1.02, 0.08], 0.018, 0.018, 6);
      k.rib('#1d1b19', Array.from({ length: 9 }, (_, i): V3 => { const a = (i * Math.PI) / 4; return [s * 0.1 + Math.sin(a) * 0.055, FLOOR + 0.965 + Math.cos(a) * 0.055, 0.085]; }), 0.009, 5);
    }
  });
}

/** plan of the vault: three walls with mosaics, three open arches, seen from the middle going round from the left pier */
const PLAN: V2[] = [[-PIER[0], PIER[1]], [-NOOK[0], NOOK[1]], NOOK, PIER, [0.83, 1.42], [-0.83, 1.42]];
const BOSS: V3 = [0, 7.78, 0.3];
const FRONT = 0.72;

/** line of the arch over one side: u from 0 to 1, height over the springing */
const lift = (i: number, u: number, len: number): number => {
  const v = Math.abs(2 * u - 1);
  if (i === 5 || i === 4 || i === 3) return SPRING + (i === 4 ? FRONT * 0.82 : FRONT * 0.72) * (1 - v ** 2.2) ** 0.72;
  // equilateral pointed arch on the ledge
  return LEDGE + Math.sqrt(Math.max(0, len ** 2 - ((v * len) / 2 + len / 2) ** 2));
};

function vault(k: StoneKit) {
  for (let i = 0; i < 6; i++) {
    const [a, b] = [PLAN[i], PLAN[(i + 1) % 6]];
    const wall = i < 3;
    // the arches of the canopy are drawn elsewhere; order the sides as lift() wants them
    const kind = wall ? i : i === 4 ? 4 : 3;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const at = (u: number, v: number): V3 => {
      const y = lift(kind, u, len);
      const w = Math.sin((v * Math.PI) / 2) ** 0.85;
      return [(a[0] + (b[0] - a[0]) * u) * (1 - v) + BOSS[0] * v, y + (BOSS[1] - y) * w, (a[1] + (b[1] - a[1]) * u) * (1 - v) + BOSS[2] * v];
    };
    const [nu, nv] = [12, 6];
    k.smooth(() => {
      for (let r = 0; r < nv; r++) for (let c = 0; c < nu; c++) {
        const p = [at(c / nu, r / nv), at((c + 1) / nu, r / nv), at((c + 1) / nu, (r + 1) / nv), at(c / nu, (r + 1) / nv)];
        // seen from below only
        k.quad(TRIM, p[0], p[1], p[2], p[3], 0.86);
        k.quad(TRIM, p[1], p[0], p[3], p[2], 0.86);
      }
    }, 60);
    // rib from the corner to the middle, and two more to a second boss above the arch
    const low = (p: V3): V3 => [p[0], p[1] - 0.02, p[2]];
    const line = (f: (t: number) => V3): V3[] => Array.from({ length: 9 }, (_, j) => low(f(j / 8)));
    k.rib(TRIM, line((t) => at(0.001, t)), 0.035, 6);
    k.rib(TRIM, line((t) => at(0.5 * t, 0.42 * t)), 0.028, 6);
    k.rib(TRIM, line((t) => at(1 - 0.5 * t, 0.42 * t)), 0.028, 6);
    k.rib(TRIM, line((t) => at(0.5, 0.42 + 0.58 * t)), 0.028, 6);
    const [bx, by, bz] = at(0.5, 0.42);
    k.at(bx, by - 0.05, bz, 0, () => k.fine(() => k.ring(6, 0.03, () => k.bud(TRIM, 0, -0.03, 0, 0.1))));
    if (wall) k.front(a, b, (l) => {
      k.quad(DEEP, [0, LEDGE - 0.2, 0], [l, LEDGE - 0.2, 0], [l, 8.2, 0], [0, 8.2, 0]);
      mosaic(k, l, i);
      const e = Array.from({ length: 17 }, (_, j): V2 => [(j / 16) * l, lift(kind, j / 16, l)]);
      k.bars(TRIM, [{ p: e, w: 0.12, d: 0.07 }, { p: e.map(([x, y]): V2 => [x, y - 0.0]), w: 0.06, d: 0.1 }], 0, 0, 0);
    });
  }
  // middle boss: a small head among leaves
  k.lathe(TRIM, [[0.02, BOSS[1] - 0.16], [0.09, BOSS[1] - 0.13], [0.12, BOSS[1] - 0.06], [0.1, BOSS[1]]], BOSS[0], BOSS[2], 10);
  k.at(...BOSS, 0, () => k.ring(8, 0.06, () => k.bud(TRIM, 0, -0.1, 0.02, 0.12)));
}

/** Annunciation, Pietà and Mary among angels by Albert Neuhauser, 1901: small stones on a ground of gold */
function mosaic(k: StoneKit, len: number, n: number) {
  const step = len / ACROSS;
  const rows = PICTURES[n];
  const y0 = LEDGE + 0.03;
  const inside = (x: number, y: number) => (Math.abs(x - len / 2) + len / 2 + step / 2) ** 2 + (y + step - 0.01) ** 2 < (len - 0.03) ** 2;
  k.fine(() => {
    for (let r = 0; r < rows.length; r++) for (let c = 0; c < ACROSS; c++) {
      const [x, y] = [(c + 0.5) * step, (r + 0.5) * step];
      if (!inside(x, y)) continue;
      const tone = `#${PALETTE[LETTERS.indexOf(rows[r][c])]}` as const;
      const q = step / 2;
      k.quad(tone, [x - q, y0 + y - q, 0.016], [x + q, y0 + y - q, 0.016], [x + q, y0 + y + q, 0.016], [x - q, y0 + y + q, 0.016], 0.93 + 0.14 * k.rnd());
    }
  });
  // what remains of it from far away
  const e = Array.from({ length: 13 }, (_, j): V2 => [(j / 12) * len, lift(0, j / 12, len)]);
  k.sheet('#7d6a50', [[0, y0], [len, y0], ...e.slice(1, -1).reverse()], [], 0.008);
}

/** arches on three sides, ogees with flowers on them, the hanging corners, and the roof of stone with its crown */
function canopy(k: StoneKit) {
  const p: V2[] = [[-1.55, 0.42], [-0.83, 1.42], [0.83, 1.42], [1.55, 0.42]];
  for (let i = 0; i < 3; i++) k.front(p[i], p[i + 1], (len) => {
    const wide = i === 1;
    const rise = FRONT * (wide ? 0.82 : 0.72);
    const hw = len / 2;
    const arc: V2[] = Array.from({ length: 21 }, (_, j): V2 => { const u = j / 20; return [u * len, lift(wide ? 4 : 3, u, len)]; });
    const top = SPRING + rise;
    // the wall over the arch, moulded in three steps
    const crest = (u: number) => top + 0.2 + 0.24 * (1 - Math.abs(2 * u - 1)) ** 2;
    k.slab(TRIM, [[0, SPRING], ...arc.slice(1, -1), [len, SPRING], ...Array.from({ length: 13 }, (_, j): V2 => { const u = 1 - j / 12; return [u * len, Math.min(crest(u), SPRING + 0.36 + (0.5 - Math.abs(u - 0.5)) * len * 1.35)]; })], -0.2, 0, true);
    for (const [d, w, z] of [[0.05, 0.05, 0.07], [0.12, 0.035, 0.04]]) k.bars(TRIM, [{ p: arc.map(([x, y]): V2 => [x, y + d]), w, d: z }], 0, 0, 0);
    // ogee hood sweeping up into the stem of a flower
    const og = (s: number): V2[] => Array.from({ length: 11 }, (_, j): V2 => { const u = j / 10; return [hw + s * hw * (1 - u), SPRING + 0.3 + (rise - 0.12) * Math.sin((Math.min(1, u * 1.12) * Math.PI) / 2) ** 0.8 + 0.3 * u ** 5]; });
    for (const s of [-1, 1]) {
      const h = og(s);
      k.bars(TRIM, [{ p: h, w: 0.075, d: 0.15 }], 0, 0, 0);
      for (const j of wide ? [2, 4, 6, 8] : [4, 7]) k.at(h[j][0], h[j][1] + 0.03, 0.1, (s * Math.PI) / 2, () => k.bud(TRIM, 0, 0, 0, 0.13));
    }
    const y = og(1)[10][1];
    k.lathe(TRIM, [[0.09, y - 0.1], [0.055, y + 0.06], [0.05, y + 0.18], [0.095, y + 0.21], [0.095, y + 0.25], [0.04, y + 0.28], [0.04, y + 0.6]], hw, 0.1, 8);
    k.at(hw, 0, 0.1, 0, () => k.ring(4, 0.03, () => { k.bud(TRIM, 0, y + 0.34, 0.02, 0.24); k.bud(TRIM, 0, y + 0.46, 0, 0.15); }));
    k.ball(TRIM, [hw, y + 0.63, 0.1], [0.055, 0.05, 0.055], 7);
  });
  for (const i of [1, 2]) k.at(p[i][0], 0, p[i][1], (i === 1 ? -1 : 1) * 0.42, () => {
    // hanging corner: a square shaft on a moulded bowl with a bunch of leaves
    k.box(TRIM, -0.1, 0.1, 6.95, 7.75, -0.18, 0.1);
    k.lathe(TRIM, [[0.02, 6.5], [0.06, 6.54], [0.075, 6.62], [0.055, 6.68], [0.12, 6.74], [0.12, 6.79], [0.09, 6.82], [0.17, 6.92], [0.17, 6.97], [0.12, 7.03]], 0, -0.03, 8, [1, 1], Math.PI / 8);
    k.at(0, 0, -0.03, 0, () => k.ring(6, 0.045, (n) => k.bud(TRIM, 0, 6.54 + (n % 2) * 0.05, 0.01, 0.09)));
    for (const s of [-1, 1]) k.bars(TRIM, new Tracery(0.02).light(s * 0.05, 0.045, 7.62, 1).bars, 0, 0, 0.1);
    k.pinnacle(TRIM, 0, 7.7, -0.02, 0.72, 0.16, 0, 6, 0.14);
  });
  // roof: a stone cap of six sides, bulging, patched with moss and soot
  const seam: V2[] = [[-1.5, -0.22], ...p.map(([x, z]): V2 => [x * 0.97, z * 0.93]), [1.5, -0.22]];
  const rows: V2[] = [[1, 7.45], [0.97, 7.95], [0.88, 8.4], [0.7, 8.8], [0.46, 9.08], [0.24, 9.28], [0.13, 9.45]];
  const [cx, cz] = [0, 0.12];
  const q = (i: number, j: number): V3 => [cx + (seam[i][0] - cx) * rows[j][0], rows[j][1], cz + (seam[i][1] - cz) * rows[j][0]];
  const on = (i: number, u: number, j: number): V3 => {
    const n = Math.min(rows.length - 2, Math.floor(j));
    const f = j - n;
    return [0, 1, 2].map((c) => (q(i, n)[c] * (1 - u) + q(i + 1, n)[c] * u) * (1 - f) + (q(i, n + 1)[c] * (1 - u) + q(i + 1, n + 1)[c] * u) * f) as V3;
  };
  const soot = (i: number, u: number, j: number) => Math.sin(i * 7.1 + u * 9.3 + j * 2.1) + Math.sin(u * 17.7 - j * 3.9 + i) * 0.7;
  k.smooth(() => {
    for (let i = 0; i + 1 < seam.length; i++) for (let c = 0; c < 18; c++) for (let j = 0; j < 48; j++) {
      const [u0, u1, j0, j1] = [c / 18, (c + 1) / 18, j / 8, (j + 1) / 8];
      const s = soot(i, (u0 + u1) / 2, (j0 + j1) / 2);
      k.quad('#cbbfa6', on(i, u0, j0), on(i, u1, j0), on(i, u1, j1), on(i, u0, j1), 1 - 0.42 * Math.max(0, Math.min(1, (s - 0.2) * 0.9)) + 0.06 * k.rnd());
    }
  }, 40);
  k.fine(() => {
    for (let n = 0; n < 900; n++) {
      const [i, u, j] = [1 + Math.floor(k.rnd() * 3), k.rnd(), 1 + k.rnd() * 4];
      if (soot(i, u, j) < 0.3 + k.rnd() * 1.1 || k.rnd() > 0.5) continue;
      const c = on(i, u, j);
      k.ball(MOSS[Math.floor(k.rnd() * 4)], c, [0.03 + 0.06 * k.rnd(), 0.012 + 0.012 * k.rnd(), 0.03 + 0.06 * k.rnd()], 6);
    }
  });
  for (let i = 1; i < 5; i++) {
    k.rib(TRIM, rows.map((_, j) => q(i, j)), 0.045, 6);
    // buds climb the hips
    for (const j of [2.2, 2.9, 3.6, 4.3]) { const [x, y, z] = on(i, 0, j); k.at(x, y + 0.03, z, Math.atan2(seam[i][0], seam[i][1]), () => k.bud(TRIM, 0, 0, 0.02, 0.17)); }
  }
  // crown: stem, plate, two whorls of leaves and a ball
  k.at(cx, 0, cz, 0, () => {
    k.lathe(TRIM, [[0.24, 9.3], [0.14, 9.5], [0.12, 9.62], [0.25, 9.72], [0.27, 9.78], [0.25, 9.84], [0.12, 9.87], [0.1, 10.45], [0.07, 10.72]], 0, 0, 8, [1, 1], Math.PI / 8);
    k.ring(6, 0.09, () => k.bud(TRIM, 0, 9.42, 0.03, 0.2));
    k.ring(4, 0.05, () => { k.bud(TRIM, 0, 9.98, 0.05, 0.42); k.bud(TRIM, 0, 10.06, 0.02, 0.3); }, Math.PI / 4);
    k.ring(4, 0.05, () => { k.bud(TRIM, 0, 10.22, 0.02, 0.24); k.bud(TRIM, 0, 10.42, 0.02, 0.24); k.bud(TRIM, 0, 10.52, 0.0, 0.2); });
    k.ball(TRIM, [0, 10.8, 0], 0.11, 10);
  });
}
