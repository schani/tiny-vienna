import { DOORS, hall } from './hall';
import { DEEP, type Glazed, GLOOM, type StoneKit, TRIM, type V2, type V3, WALL } from './kit';
import { Tracery } from '../../heroes/domTracery';

/**
 * Nave with its bent axis, the chapel beside the tower, the choir of 1330–1367 and the low buildings on the north side. Plan, eaves and ridges from the city's
 * roof model; bays of the south wall measured in "Wien-Stiegenkirche-2" (Commons).
 */
const TILE = 'tile:#8a5946';
const SHEET = 'sheet:#8b9693';
const LEAD = '#7f8a88';
const S0: V2 = [10.2, -754.4], S1: V2 = [39.3, -749.7];
const N0: V2 = [32.1, -760.5], N1: V2 = [11.8, -763.9];
const NAVE: [V3, V3] = [[11.3, 29.35, -758.85], [44.77, 29.35, -753.8]];
const CHOIR: [V3, V3] = [[44.6, 36, -752.46], [66.89, 36, -747.77]];
const [LOW, HIGH] = [20.25, 24.45];

const eaves = (k: StoneKit, path: V2[], y: number, closed = false) => {
  k.mould(TRIM, path, [[0, y - 0.55], [0.08, y - 0.48], [0.08, y - 0.4], [0.26, y - 0.2], [0.34, y - 0.14], [0.34, y - 0.04], [0, y]], closed);
  k.mould(LEAD, path, [[0.3, y - 0.05], [0.42, y - 0.04], [0.5, y + 0.05], [0.48, y + 0.13], [0.3, y + 0.1]], closed);
};

export function nave(k: StoneKit) {
  k.front(S0, S1, (len) => {
    const at = [4.95, 9.05, 13.05, 16.95, 20.15];
    const foot = [10.75, 6.6, 8.9, 8.9, 6.6];
    const wins = at.map((x, i): Glazed => ({ x, y: foot[i], w: i === 4 ? 0.7 : 1.45, h: 17.35 - foot[i] - (i === 4 ? 0.5 : 0), top: 'gothic', lights: i === 4 ? 1 : 3, head: 'three', splay: i === 4 ? 0.4 : 0.82, deep: 0.85, hood: false, apron: [0, 4.1, 1.8, 1.8, 0][i] }));
    k.pierced(WALL, 0, len, -1.6, 19.75, 0, wins);
    k.box(TRIM, 2.75, 7.1, 10.55, 10.75, 0, 0.16);
    // blind window low in the first bay
    k.wall(WALL, 3.6, 5.6, 6.1, 8.75, 0.01, [{ x: 4.6, y: 6.3, w: 1.15, h: 2.3, fill: WALL, deep: 0.12 }]);
    k.surround(TRIM, { x: 4.6, y: 6.3, w: 1.15, h: 2.3 }, 0.12, 0, 0.05, true);
    // canopies carved on the piers between the windows
    for (const x of [1.35, 7.0, 11.05, 15.0, 18.7]) canopy(k, x, 16.75, 2.65, x < 2 ? 0.95 : 0.5);
    for (const x of [7.0, 11.05, 15.0, 18.7]) for (const s of [-1, 1]) k.rod(x + s * 0.24, x === 15 ? 7.2 : -1.6, 16.7, 0.02, 0.05);
    // sloping plinth
    for (const [a, b] of [[0, 13.6], [16.4, len]]) k.mould(TRIM, [[a, 0], [b, 0]], [[0.16, -1.6], [0.16, 0.75], [0.1, 0.95], [0, 1.1]]);
    sidePortal(k, 15.0);
    k.lathe(LEAD, [[0.07, -1.6], [0.07, 19.8]], 20.95, 0.16, 8);
    for (const y of [2, 6, 10, 14, 18]) k.lathe(LEAD, [[0.1, y], [0.1, y + 0.08]], 20.95, 0.16, 8);
  });
  eaves(k, [[S0[0] - 0.1, S0[1] - 0.02], S0, S1], LOW + 0.05);
  k.front(N0, N1, (len) => {
    const at = [len - 4.95, len - 9.0, len - 13.0, len - 17];
    k.pierced(WALL, 0, len, -1.6, 19.75, 0, at.map((x): Glazed => ({ x, y: 10.9, w: 1.45, h: 6.4, top: 'gothic', lights: 3, head: 'three', splay: 0.8, deep: 0.85, hood: false })));
    for (const x of [len - 2.6, len - 7, len - 11, len - 15]) buttress(k, x, 0.95, 0.42, -1.6, 15.9, 17.2);
  });
  eaves(k, [N0, N1], LOW + 0.05);
  // wider bay toward the choir under the drawn-down roof
  const wide: V2[] = [[45.8, -761.3], [41.3, -762.2], [32.4, -762.6]];
  k.front(wide[0], wide[1], (len) => k.pierced(WALL, 0, len, -1.6, 15.6, 0, [{ x: 2.2, y: 8.2, w: 0.95, h: 5.6, top: 'gothic', lights: 2, head: 'one', splay: 0.35, deep: 0.55, hood: false }]));
  k.front(wide[1], wide[2], (len) => k.pierced(WALL, 0, len, -1.6, 15.8, 0, [2.4, 6.4].map((x): Glazed => ({ x, y: 8.2, w: 0.95, h: 5.6, top: 'gothic', lights: 2, head: 'one', splay: 0.35, deep: 0.55, hood: false }))));
  k.front([32.4, -762.6], N0, (len) => k.sheet(WALL, [[0, -1.6], [len, -1.6], [len, 20.2], [0, 16.3]], [], 0));
  eaves(k, wide, 16.35);
  roofs(k);
  annexes(k);
}

/** little spire on two corbelled gablets, carved flat against a pier */
function canopy(k: StoneKit, x: number, y: number, h: number, w: number) {
  k.at(x, y, 0, 0, () => {
    const n = w > 0.7 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const c = (i - (n - 1) / 2) * 0.46;
      k.blind(c - 0.2, c + 0.2, 0.3, h * 0.55, 0.16, 1);
      for (const s of [-1, 1]) k.box(TRIM, c + s * 0.2 - 0.04, c + s * 0.2 + 0.04, 0.05, h * 0.55, 0, 0.2);
      k.gable(c, h * 0.5, 0.2, 0.2, 0.5, { fill: 'none', cope: 0.05, thick: 0.18, step: 0.16, finial: 0.32, back: false });
      k.pinnacle(TRIM, c, h * 0.5, 0.08, h * 0.62, 0.2, 0, 5, 0.3);
    }
    k.lathe(TRIM, [[0.02, -0.5], [0.09, -0.35], [0.08, -0.22], [0.2, -0.04], [w * 0.42, 0.06], [w * 0.42, 0.16], [0, 0.2]], 0, 0.02, 8, [1, 0.6], Math.PI / 8);
  });
}

/** porch of the south portal between two piers: an arch under an ogee with flowers, a vault, angels in the hollow of the arch */
function sidePortal(k: StoneKit, x: number) {
  k.at(x, 0, 0, 0, () => {
    const o = { x: 0, y: 0.15, w: 2.0, h: 5.9, top: 'gothic' as const, fill: null, deep: 0.5 };
    const z = 1.05;
    for (const s of [-1, 1]) {
      k.box(TRIM, s * 1.42 - 0.22, s * 1.42 + 0.22, -1.6, 6.2, 0, z);
      k.lathe(TRIM, [[0.3, -1.6], [0.3, 0.9], [0.24, 1.05], [0.24, 4], [0.32, 4.15], [0.32, 4.35], [0.22, 4.45]], s * 1.42, z, 8, [1, 1], Math.PI / 8);
      k.pinnacle(TRIM, s * 1.42, 4.4, z, 4.4, 0.36, 0, 7, 0.4);
    }
    k.wall(TRIM, 0, 0, 0, 0, z, [o], [[-1.42, -1.6], [1.42, -1.6], [1.42, 6.2], [0.9, 6.75], [0, 7.6], [-0.9, 6.75], [-1.42, 6.2]]);
    k.surround(TRIM, o, 0.1, z, z + 0.07);
    k.ogee(0, 4.32, z + 0.02, 1.12, 3.95, 1.5, TRIM, 0.13);
    const t = new Tracery(0.06);
    for (let i = 0; i < 9; i++) { const a = (i / 8) * 2 - 1; const u = a * 0.86; t.foiled(u, 4.32 + Math.sqrt(Math.max(0, 4 - (Math.abs(u) + 1) ** 2)) - 0.16, 0.13, 3, Math.PI / 2, 0.8); }
    k.bars(TRIM, t.bars, 0, 0, z - 0.2);
    // roof of slabs, the hollow behind the arch and the inner door
    k.roof(DEEP, [[-1.6, 6.3, z], [1.6, 6.3, z], [1.6, 7.3, 0], [-1.6, 7.3, 0]]);
    for (const s of [-1, 1]) k.quad(DEEP, [s * 1, -1, z - 0.4], [s * 1, -1, 0.02], [s * 1, 6, 0.02], [s * 1, 6, z - 0.4], 0.8);
    const d = { x: 0, y: 0.15, w: 1.5, h: 3.5, top: 'gothic' as const, fill: null, deep: 0.4 };
    k.sheet(DEEP, [[-1, -1.6], [1, -1.6], [1, 6.2], [-1, 6.2]], [], 0.03, 0.85);
    k.surround(TRIM, d, 0.12, 0.03, 0.12);
    leaves(k, d.w, d.h, d.y, 0.05);
    k.box(TRIM, -1.2, 1.2, -1.6, 0.15, 0, z + 0.35);
    // the street lies lower here than before the hall
    for (let i = 0; i < 5; i++) k.box(TRIM, -1.55 - i * 0.04, 1.55 + i * 0.04, -1.9, -0.01 - i * 0.18, z, z + 0.7 + i * 0.32, 0.9 + 0.1 * k.rnd());
  });
}

/** oak door of two leaves with upright boards and long iron straps */
export function leaves(k: StoneKit, w: number, h: number, y: number, z: number) {
  const spring = y + h - (w / 2) * Math.sqrt(3);
  const o: V2[] = [[-w / 2, y], [w / 2, y], ...Array.from({ length: 13 }, (_, i): V2 => { const u = i / 12, a = (Math.PI / 3) * (u < 0.5 ? u * 2 : 2 - u * 2), x = -w / 2 + w * Math.cos(a); return [u < 0.5 ? x : -x, spring + w * Math.sin(a)]; })];
  k.sheet('#54402f', o, [], z);
  k.fine(() => {
    const n = Math.round(w / 0.16);
    const top = (x: number) => spring + Math.sqrt(Math.max(0, w * w - (Math.abs(x) + w / 2) ** 2));
    for (let i = 1; i < n; i++) { const x = -w / 2 + (i * w) / n; k.box('#33261b', x - 0.008, x + 0.008, y, top(x) - 0.02, z, z + 0.006); }
    for (const s of [-1, 1]) for (const v of [0.45, h * 0.52]) {
      k.limb('#24211e', [s * (w / 2 - 0.02), y + v, z + 0.02], [s * 0.1, y + v, z + 0.02], 0.03, 0.02, 5);
      for (const e of [-1, 1]) k.rib('#24211e', [[s * w * 0.3, y + v, z + 0.02], [s * w * 0.24, y + v + e * 0.1, z + 0.02], [s * w * 0.31, y + v + e * 0.17, z + 0.02]], 0.014, 4);
    }
    k.box('#24211e', -0.012, 0.012, y, y + h - 0.05, z, z + 0.02);
    k.limb('#24211e', [0.1, y + 1.1, z + 0.02], [0.1, y + 1.1, z + 0.12], 0.02, 0.02, 6);
  });
}

/** buttress with a sloping top, x its middle; d deep, from y0 to y1 at its edge and up to y2 at the wall */
function buttress(k: StoneKit, x: number, w: number, d: number, y0: number, y1: number, y2: number, steps: number[] = []) {
  const [l, r] = [x - w / 2, x + w / 2];
  let z = d + steps.length * 0.16;
  let y = y0;
  for (const v of [...steps, y1]) {
    const last = v === y1;
    k.quad(WALL, [l, y, z], [r, y, z], [r, v, z], [l, v, z]);
    k.quad(WALL, [r, y, z], [r, y, 0], [r, v, 0], [r, v, z], 0.97);
    k.quad(WALL, [l, y, 0], [l, y, z], [l, v, z], [l, v, 0], 0.97);
    if (!last) k.at(0, 0, 0, 0, () => { k.quad(TRIM, [l, v, z], [r, v, z], [r, v + 0.3, z - 0.16], [l, v + 0.3, z - 0.16]); k.box(TRIM, l - 0.05, r + 0.05, v - 0.1, v, 0, z + 0.07); });
    if (!last) z -= 0.16;
    y = v;
  }
  // weathering of two slabs with a drip
  k.box(TRIM, l - 0.07, r + 0.07, y1 - 0.12, y1, 0, d + 0.1);
  k.quad(TRIM, [l - 0.05, y1, d + 0.08], [r + 0.05, y1, d + 0.08], [r + 0.05, y2, 0], [l - 0.05, y2, 0]);
  for (const s of [-1, 1]) { const e = x + s * (w / 2 + 0.05); const p: [V3, V3, V3] = [[e, y1, d + 0.08], [e, y1, 0], [e, y2, 0]]; s > 0 ? k.tri(WALL, ...p) : k.tri(WALL, p[1], p[0], p[2]); }
}

export function chapel(k: StoneKit) {
  const path: V2[] = [[30.3, -750.9], [31.7, -747.9], [38.6, -744.8]];
  const top = 15.1;
  k.edges(path, false, (len, i) => {
    const wins: Glazed[] = (i ? [-1.6, 1.75] : [0]).map((x) => ({ x, y: 7.5, w: 1.0, h: 6.7, top: 'gothic', lights: 2, head: 'one', splay: 0.42, deep: 0.62, hood: false }));
    k.pierced(WALL, -len / 2, len / 2, -1.6, top, 0, wins);
    k.box(TRIM, -len / 2, len / 2, 7.2, 7.4, 0, 0.12);
    // lines of the older openings under the windows
    for (const w of wins) for (const s of [-1, 0, 1]) k.rod(w.x + s * 0.5, 1.1, 7.2, 0, 0.035);
    k.mould(TRIM, [[-len / 2, 0], [len / 2, 0]], [[0.14, -1.6], [0.14, 0.8], [0.08, 1], [0, 1.1]]);
  });
  eaves(k, path, top + 0.4);
  const [a, b, c]: V3[] = [[29.9, top + 0.45, -751.3], [31.45, top + 0.45, -747.6], [38.5, top + 0.45, -744.5]];
  const [d, e]: V3[] = [[39.2, 21.0, -749.9], [30.6, 21.0, -751.2]];
  k.roof(TILE, [a, b, e]);
  k.roof(TILE, [b, c, d, e]);
  k.ridge('#a5553b', b, e, 0.1);
}

function roofs(k: StoneKit) {
  const [[ax, ay, az], [bx, by, bz]] = NAVE;
  const y = LOW + 0.12;
  k.roof(TILE, [[10.6, y, -754], [39.4, y, -749.3], [44.3, y + 2.2, -748.6], [bx, by, bz], [ax, ay, az]]);
  k.roof(TILE, [[12.1, y, -764.25], [32.2, y, -760.9], [32.35, 16.45, -762.95], [41.2, 16.45, -762.55], [45.75, 16.45, -761.6], [bx, by, bz], [ax, ay, az]]);
  k.ridge('#9a513a', [ax + 0.3, ay + 0.03, az], [bx, by + 0.03, bz], 0.13);
  // dormers with little hipped roofs, hatches and snow hooks
  dormer(k, [25.4, -752.6], 21.4, 0.157, 1.1, 1.55, true);
  for (const t of [0.2, 0.42]) hatch(k, NAVE, t, 0.3, 1);
  for (const t of [0.22, 0.62, 0.8]) hatch(k, NAVE, t, 0.62, -1);
  // back of the west gable
  k.at(ax - 0.05, 0, az, Math.PI / 2 + 0.167, () => k.tri(WALL, [-3.75, 20.2, 0], [3.75, 20.2, 0], [0, 29.5, 0]));
}

/** frame on a roof slope of a ridge a→b; t along it, u down it, side 1 south, -1 north */
function hatch(k: StoneKit, [a, b]: [V3, V3], t: number, u: number, side: number) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const [dx, dz] = [(b[0] - a[0]) / l, (b[2] - a[2]) / l];
  const [x, z, y] = [a[0] + dx * l * t - dz * side * u * 4.6, a[2] + dz * l * t + dx * side * u * 4.6, a[1] - u * 9.1];
  k.at(x, y, z, Math.atan2(-dz, dx) + (side < 0 ? Math.PI : 0), () => {
    k.box(LEAD, -0.32, 0.32, 0, 0.62, -0.35, 0.06);
    k.quad('glass:#46545c', [-0.24, 0.1, 0.07], [0.24, 0.1, 0.07], [0.24, 0.52, 0.07], [-0.24, 0.52, 0.07]);
    k.quad(SHEET, [-0.38, 0.6, 0.14], [0.38, 0.6, 0.14], [0.38, 0.72, -0.5], [-0.38, 0.72, -0.5]);
  });
}

function dormer(k: StoneKit, [x, z]: V2, y: number, turn: number, w: number, h: number, hip: boolean) {
  k.at(x, y, z, -turn * 0.98, () => {
    k.wall('#8b9693', -w / 2, w / 2, 0, h, 0, [{ x: 0, y: 0.2, w: w * 0.74, h: h - 0.32, deep: 0.08, bars: [2, 2], bar: '#dcd8cc' }]);
    for (const s of [-1, 1]) { const q: V3[] = [[s * w / 2, 0, 0], [s * w / 2, h, -0.9], [s * w / 2, h, 0]]; s > 0 ? k.tri('#8b9693', q[0], q[1], q[2]) : k.tri('#8b9693', q[0], q[2], q[1]); }
    const e = w / 2 + 0.14;
    const top = h + 0.75;
    if (hip) k.tri(TILE, [-e, h, 0.16], [e, h, 0.16], [0, top, -0.5]);
    k.quad(TILE, [e, h, 0.16], [e, h, -1], [0, top, -1.5], [0, top, -0.5]);
    k.quad(TILE, [-e, h, -1], [-e, h, 0.16], [0, top, -0.5], [0, top, -1.5]);
  });
}

function annexes(k: StoneKit) {
  // two small buildings against the north wall
  const box = (r: V2[], y: number, wins: Array<[number, number, number, number, number]>, rise: number) => {
    k.edges(r.slice(0, 4), false, (len, i) => k.wall(WALL, -len / 2, len / 2, -1.6, y, 0, wins.filter((w) => w[0] === i).map(([, x, v, w, h]) => ({ x, y: v, w, h, deep: 0.22, bars: [2, 3] as V2, bar: '#cfc8b8' }))));
    k.mould(LEAD, r, [[0, y - 0.12], [0.2, y - 0.08], [0.24, y], [0, y + 0.06]]);
    k.roof(SHEET, [[r[0][0], y + rise, r[0][1]], [r[1][0], y, r[1][1]], [r[2][0], y, r[2][1]], [r[3][0], y + rise, r[3][1]]]);
  };
  box([[20.3, -762.4], [20.7, -765.2], [15.4, -766.1], [15.0, -763.3]], 9.6, [[1, -1.3, 2.4, 0.8, 1.4], [1, 1.3, 2.4, 0.8, 1.4], [1, 0, 6.2, 0.8, 1.6], [0, 0, 6.2, 0.6, 1.4]], 0.7);
  box([[32.4, -762.5], [33.1, -763.7], [20.7, -765.2], [20.4, -762.5]], 3.7, [[1, -4.2, 1.3, 0.9, 1.3], [1, -1.2, 1.3, 0.9, 1.3], [1, 2.4, 1.3, 0.9, 1.3], [1, 5, 1.3, 0.9, 1.3]], 0.45);
  // sacristies and corridor of the monastery round the north and east of the choir
  const r: V2[] = [[67.5, -736.7], [73.8, -742.2], [77.2, -756.3], [47.0, -761.1]];
  k.edges(r, false, (len, i) => {
    const n = Math.max(1, Math.round(len / 3.4));
    // the lane behind the choir lies three metres higher than the yard on the north side
    const rows = i === 2 ? [1.3, 4.2, 7.1] : [4.2, 7.1];
    k.wall('#d9cdb6', -len / 2, len / 2, -1.6, 9.7, 0, Array.from({ length: n }, (_, j) => j).flatMap((j) => rows.map((y) => ({ x: -len / 2 + ((j + 0.5) * len) / n, y, w: 1.05, h: 1.7, deep: 0.24, bars: [2, 3] as V2, bar: '#e6e2d6' }))));
    for (let j = 0; j < n; j++) for (const y of rows) k.box(TRIM, -len / 2 + ((j + 0.5) * len) / n - 0.65, -len / 2 + ((j + 0.5) * len) / n + 0.65, y - 0.12, y, 0, 0.1);
    k.box(TRIM, -len / 2, len / 2, 6.3, 6.5, 0, 0.08);
  });
  k.mould(LEAD, r, [[0, 9.6], [0.25, 9.68], [0.28, 9.78], [0, 9.84]]);
  k.roof(SHEET, [[47, 9.8, -761.1], [77.2, 9.8, -756.3], [73.8, 9.8, -742.2], [67.5, 9.8, -736.7], [65.9, 10.2, -741], [70.8, 10.2, -744.2], [71.6, 10.2, -749.7], [68.5, 10.2, -754], [46.4, 10.2, -758.8]]);
}

/** corners of the choir without its buttresses, the outside on the right */
const P: V2[] = [[43.8, -745.85], [66.0, -741.25], [70.55, -744.1], [71.55, -749.6], [68.4, -754.1], [45.6, -758.95]];

/** the choir is rendered, not bare stone */
const COAT = '#dfd2ba';
/** glass in small six-sided panes: grey from outside */
const HEX = 'glass:#6d777c';

/** window of four lights: two foils and a wheel of seven over them */
function wheel(k: StoneKit, x: number, y: number, w: number, h: number) {
  const z = -0.75;
  const c = w / 2;
  const spring = y + h - c * Math.sqrt(3);
  const right = Array.from({ length: 13 }, (_, i): V2 => { const a = (i / 12) * (Math.PI / 3); return [x - c + w * Math.cos(a), spring + w * Math.sin(a)]; });
  k.sheet(HEX, [[x - c, y], [x + c, y], ...right, ...right.slice(0, -1).reverse().map(([u, v]): V2 => [2 * x - u, v])], [], z);
  const t = new Tracery(0.12);
  const r = c * 0.575;
  const m = c * 0.97;
  t.ring(0, m, r, 1).foiled(0, m, r * 0.315, 4, Math.PI / 4, 0.62);
  for (let i = 0; i < 6; i++) { const q = Math.PI / 6 + (i * Math.PI) / 3; t.foiled(Math.cos(q) * r * 0.645, m + Math.sin(q) * r * 0.645, r * 0.315, 4, q, 0.62); }
  const l = c / 4;
  const foot = -0.36 * c;
  for (const s of [-1, 1]) {
    t.foiled(s * c * 0.5, 0.235 * c, 0.29 * c, 4, 0, 0.8).arch(s * c * 0.5, c * 0.5, foot + 0.28 * c, 0.9);
    for (const e of [-1, 1]) t.light(s * c * 0.5 + e * l, l, foot, 0.85);
  }
  t.arch(0, c, 0, 1);
  for (const u of [-0.5, 0, 0.5]) t.line([[u * c, y - spring], [u * c, foot + (u ? 0 : 0.28 * c)]], u ? 0.85 : 1.15);
  k.bars(TRIM, t.bars, x, spring, z);
  k.fine(() => {
    for (let v = y + 0.72; v < spring + foot; v += 0.72) k.box('#2f3133', x - c, x + c, v - 0.018, v + 0.018, z, z + 0.05);
    // the lead between the panes catches the light
    for (let v = y + 0.09; v < spring + foot; v += 0.18) k.box('#596166', x - c, x + c, v, v + 0.012, z, z + 0.004);
  });
}

/** buttress of the choir: three stages, on top a small gable with a knob */
function gabled(k: StoneKit, x: number) {
  const [w, y0] = [1.18, -1.6];
  const [l, r] = [x - w / 2, x + w / 2];
  const T = COAT;
  const stages: V2[] = [[7.8, 2.5], [14.2, 2.28], [19.2, 2.05], [22.2, 1.75]];
  let y = y0;
  stages.forEach(([v, z], i) => {
    const next = stages[i + 1]?.[1] ?? 1.05;
    k.quad(T, [l, y, z], [r, y, z], [r, v, z], [l, v, z]);
    k.quad(T, [r, y, z], [r, y, 0], [r, v, 0], [r, v, z], 0.97);
    k.quad(T, [l, y, 0], [l, y, z], [l, v, z], [l, v, 0], 0.97);
    // slab with a drip, sloping back to the next stage
    k.box(TRIM, l - 0.07, r + 0.07, v - 0.07, v + 0.02, 0, z + 0.1);
    k.quad(TRIM, [l - 0.07, v + 0.02, z + 0.1], [r + 0.07, v + 0.02, z + 0.1], [r + 0.02, v + 0.02 + (z + 0.1 - next) * 0.9, next], [l - 0.02, v + 0.02 + (z + 0.1 - next) * 0.9, next]);
    for (const s of [-1, 1]) { const e = x + s * (w / 2 + 0.05); const p: [V3, V3, V3] = [[e, v, z + 0.09], [e, v, next], [e, v + (z + 0.1 - next) * 0.9, next]]; s > 0 ? k.tri(T, ...p) : k.tri(T, p[1], p[0], p[2]); }
    y = v;
  });
  const [z, top, apex] = [1.05, 23.2, 24.62];
  k.slab(T, [[l, y], [r, y], [r, top], [x, apex], [l, top]], 0, z);
  for (const s of [-1, 1]) {
    const [n, m] = [0.13 * s, 0.07];
    k.slab(TRIM, [[x + s * (w / 2 + 0.12), top - 0.16], [x + s * (w / 2 + 0.12) + n * 0.2, top - 0.05], [x + n * 0.1, apex + 0.16], [x, apex]], 0, z + m, true);
  }
  k.lathe(TRIM, [[0.13, apex - 0.05], [0.09, apex + 0.2], [0.16, apex + 0.26], [0.16, apex + 0.32], [0.08, apex + 0.36], [0.15, apex + 0.46], [0.13, apex + 0.58], [0, apex + 0.63]], x, z - 0.1, 8);
}

export function choir(k: StoneKit) {
  k.edges(P, false, (len, i) => {
    const side = i === 0 || i === 4;
    // along the choir frames run from its west end on the south and from its east end on the north
    const bays = i === 0 ? [[3.05, 2.5, 4, 8.7], [8.6, 2.5, 4, 8.7], [14.2, 2.5, 4, 8.7], [19.7, 2.5, 4, 8.7]] : i === 4 ? [[3.4, 2.5, 4, 11.4], [9.3, 2.5, 4, 11.4], [15, 2.5, 4, 11.4], [20.5, 2.2, 3, 11.4]] : [[len / 2, 2.1, 3, i === 1 ? 8.7 : 11.4]];
    const wins = bays.map(([x, w, lights, y]): Glazed => ({ x: x - len / 2, y, w, h: 22.4 - y, top: 'gothic', lights, head: 'three', splay: 0.5, deep: 0.75, hood: false, tint: HEX, fill: lights > 3 ? null : undefined }));
    k.pierced(COAT, -len / 2, len / 2, -1.6, HIGH - 0.5, 0, wins);
    for (const o of wins) {
      if (o.fill === null) wheel(k, o.x, o.y, o.w, o.h);
      // sunk field under the sill
      const [a, b] = [o.x - o.w / 2 - 0.5, o.x + o.w / 2 + 0.5];
      k.box(TRIM, a, b, o.y - 0.14, o.y, 0, 0.1);
      for (const x of [a, b - 0.09]) k.box(TRIM, x, x + 0.09, 1.3, o.y - 0.14, 0, 0.05);
    }
    // the plinth stops at the hall before the south portal
    k.mould(TRIM, [[(i ? 0 : 5.45) - len / 2, 0], [len / 2, 0]], [[0.2, -1.6], [0.2, 0.9], [0.12, 1.1], [0, 1.25]]);
    const posts = i === 0 ? [5.75, 11.35, 16.95] : i === 4 ? [6.4, 12.1, 17.8] : [];
    for (const x of posts) gabled(k, x - len / 2);
    // small foiled vents beside the buttresses
    const vents = side ? [0.7, ...posts.flatMap((x) => [x - 1.0, x + 1.0]), len - 1] : [0.95, len - 0.95];
    for (const x of vents) {
      k.at(x - len / 2, 23.35, 0, 0, () => {
        k.bars(TRIM, new Tracery(0.07).ring(0, 0, 0.19, 1).foils(0, 0, 0.16, 4, 0, 0.6).bars, 0, 0, 0);
        k.sheet(DEEP, Array.from({ length: 14 }, (_, j): V2 => [Math.cos((j * Math.PI) / 7) * 0.18, Math.sin((j * Math.PI) / 7) * 0.18]), [], 0.006, 0.4);
      });
    }
    if (side) for (const x of posts.slice(0, 1)) k.lathe('#a9adaa', [[0.07, 0], [0.07, 23.6]], x - len / 2 + 0.75, 0.13, 10);
  });
  // buttresses at the corners of the apse
  const turn = (i: number) => { const f = (a: V2, b: V2) => Math.atan2(a[1] - b[1], b[0] - a[0]); const [u, v] = [f(P[i - 1], P[i]), f(P[i], P[i + 1])]; return (u + (v < u - 1 ? v + 0 : v)) / 2 + (Math.abs(u - v) > Math.PI ? Math.PI : 0); };
  for (const i of [1, 2, 3, 4]) k.at(P[i][0], 0, P[i][1], turn(i), () => gabled(k, 0));
  eaves(k, P, HIGH + 0.05);
  const [a, b] = CHOIR;
  const out = P.map(([x, z], i): V2 => { const c: V2 = [57, -750]; const l = Math.hypot(x - c[0], z - c[1]); return i === 0 || i === 5 ? [x + 0.1, z + (i ? -0.42 : 0.42)] : [x + ((x - c[0]) / l) * 0.45, z + ((z - c[1]) / l) * 0.45]; });
  const e = out.map(([x, z]): V3 => [x, HIGH + 0.12, z]);
  k.roof(TILE, [e[0], e[1], b, a]);
  k.roof(TILE, [e[1], e[2], b]);
  k.roof(TILE, [e[2], e[3], b]);
  k.roof(TILE, [e[3], e[4], b]);
  k.roof(TILE, [e[4], e[5], a, b]);
  k.ridge('#9a513a', [a[0] + 0.4, a[1] + 0.03, a[2]], [b[0], b[1] + 0.03, b[2]], 0.13);
  for (const i of [1, 2, 3, 4]) k.ridge('#9a513a', e[i], b, 0.12);
  k.lathe('gilt:#caa03a', [[0.05, 36], [0.04, 36.9], [0.14, 37], [0.14, 37.14], [0.03, 37.24], [0.02, 38.1]], b[0], b[2], 8);
  for (const t of [0.15, 0.45, 0.75]) { hatch(k, CHOIR, t, 0.35, 1); hatch(k, CHOIR, t + 0.08, 0.68, -1); }
  // west gable of the choir over the roof of the nave
  k.front([45.85, -761.0], [44.0, -748.0], (len) => {
    const c = 8.65;
    k.sheet(COAT, [[0.4, 15], [len, 15], [len, 23.9], [len, 24.6], [c, 36.4], [0.4, 21.5]], [], 0.05);
    k.at(0, 0, 0, 0, () => {
      const rake = (p: V2, q: V2) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); const [n, m] = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; const s = m < 0 ? -1 : 1; k.slab(TRIM, [p, q, [q[0] + n * 0.24 * s, q[1] + m * 0.24 * s], [p[0] + n * 0.24 * s, p[1] + m * 0.24 * s]], -0.45, 0.2, true); };
      rake([0.4, 21.5], [c, 36.4]);
      rake([c, 36.4], [len + 0.1, 24.6]);
    });
    k.lathe(TRIM, [[0.4, 36], [0.24, 37], [0.17, 37.6], [0.28, 37.66], [0.28, 37.74], [0.12, 37.85]], c, -0.1, 8, [1, 1], Math.PI / 8);
    k.finial(TRIM, c, 37.7, -0.1, 1.4);
    k.box(GLOOM, c - 0.22, c + 0.22, 33.5, 34.1, 0, 0.06);
  });
  k.moved(RAISE, () => gate(k));
}

/** the street before the hall is higher than the yard: floor and doors go up with it, the parapet to where the survey has it */
export const RAISE = (y: number): number => (y < 0.6 ? 1.1 : y < 5 ? 1.1 - ((y - 0.6) / 4.4) * 0.6 : 0.5 - Math.max(0, y - 7.12) * 0.2);

/** two-bayed hall before the south portal of the choir: a balustrade of small pointed openings between pinnacles, behind it a roof of green glazed tiles */
function gate(k: StoneKit) {
  const r: V2[] = [[41.6, -743.4], [48.4, -742.0], [49.1, -745.0]];
  k.edges(r, false, (len, i) => {
    const arches: Glazed[] = i ? [{ x: 0, y: 0.6, w: 1.7, h: 4.7, top: 'gothic', fill: null, splay: 0.3, deep: 0.5 }] : [-1, 1].map((s) => ({ x: s * 1.62, y: 0.6, w: 2.1, h: 5.1, top: 'gothic', fill: null, splay: 0.38, deep: 0.55 }));
    k.pierced(WALL, -len / 2, len / 2, -1.6, 6.9, 0, arches);
    const posts = i ? [len / 2 - 0.2] : [-len / 2 + 0.2, 0, len / 2 - 0.2];
    const ends = i ? [-len / 2 + 0.2, len / 2 - 0.2] : posts;
    for (let j = 0; j + 1 < ends.length; j++) {
      const [a, b] = [ends[j] + 0.14, ends[j + 1] - 0.14];
      const n = Math.round((b - a) / 0.3);
      const t = new Tracery(0.075);
      for (let m = 0; m < n; m++) t.light(a + ((m + 0.5) * (b - a)) / n, (b - a) / n / 2, 7.62, 0.8);
      for (let m = 0; m <= n; m++) t.line([[a + (m * (b - a)) / n, 7.06], [a + (m * (b - a)) / n, 7.62]], 0.9);
      for (const [turn, z] of [[0, -0.06], [Math.PI, -0.2]]) k.at(turn ? a + b : 0, 0, z, turn, () => k.bars(TRIM, t.bars, 0, 0, 0));
      k.box(TRIM, a, b, 7.86, 8.0, -0.24, 0.02);
    }
    for (const x of posts) {
      k.box(TRIM, x - 0.17, x + 0.17, 7.0, 8.1, -0.3, 0.06);
      k.pinnacle(TRIM, x, 8.0, -0.12, 1.9, 0.27, 0, 6, 0.3);
      // carved boss under the cornice
      k.lathe(TRIM, [[0.02, 6.2], [0.1, 6.28], [0.14, 6.45], [0.09, 6.55], [0.2, 6.75]], x, 0.12, 8);
      k.at(x, 6.42, 0.12, 0, () => k.ring(6, 0.1, () => k.bud(TRIM, 0, 0, 0, 0.14)));
    }
    for (const s of i ? [] : [-1, 0, 1]) buttress(k, s * (len / 2 - 0.25), 0.5, 0.5, -1.6, 5.4, 6.2);
    // steps up to the floor of the hall
    for (const o of arches) for (const [y, z] of [[0.4, 0.34], [0.2, 0.68]]) k.box('#a59c8a', o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, -1.6, y, 0, z);
  });
  k.mould(TRIM, r, [[0, 6.7], [0.1, 6.78], [0.2, 6.9], [0.2, 7.0], [0, 7.06]]);
  k.deck(DEEP, [[42.2, -743.7], [48.2, -742.3], [48.8, -744.9], [43.7, -746]], 7.05);
  const GREEN = 'tile:#4d6b52';
  const e: V3[] = [[42.3, 7.12, -743.75], [47.95, 7.12, -742.58], [48.5, 7.12, -744.95], [43.8, 7.12, -745.9]];
  const [c, d]: V3[] = [[44.35, 8.55, -745.62], [47.35, 8.55, -744.98]];
  k.roof(GREEN, [e[0], e[1], d, c]);
  k.roof(GREEN, [e[1], e[2], d]);
  k.roof(GREEN, [e[3], e[0], c]);
  for (const [p, q] of [[e[0], c], [e[1], d], [c, d]]) k.ridge('#456249', p, q, 0.07);
  hall(k);
  // the two doors at the back
  k.front([43.75, -745.8], [48.9, -744.75], () => {
    for (const x of DOORS) k.at(x, 0, 0.03, 0, () => {
      const d = { x: 0, y: 0.6, w: 1.3, h: 3.4, top: 'gothic' as const, fill: null, deep: 0.3 };
      k.surround(TRIM, d, 0.2, 0, 0.14);
      k.surround(TRIM, { ...d, w: 1.72, h: 3.72 }, 0.1, 0, 0.22);
      leaves(k, d.w, d.h, d.y, 0.02);
    });
  });
}
