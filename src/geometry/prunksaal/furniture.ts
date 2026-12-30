import type { Tint, V2, V3 } from '../heroes/churchKit';
import { GOLD, type HallKit, WALNUT, WALNUT_DARK, WALNUT_LIGHT } from './kit';
import { acanthus, blade, spiral, swing } from './pieces';
import { BOARD, CASE, COLUMN, DESKS, GLOBE, ladderAt, ROPES, WINDOW_CASE } from './plan';

/**
 * What stands about in the hall, after "State Hall of the Austrian National Library, 2019 (01), (02), (05)", "Prunksaal Hofbibliothek Wien 2009 PD 20091008 051" and
 * "… stitched 8", "ÖNB 31", "Globes in the State Hall … 046" and "Globus im Prunksaal", Commons: cases with books and letters, globes behind ropes, ladders on wheels, chairs.
 */
const RED: Tint = 'wood:#5a2c1d', BLACK: Tint = 'iron:#15130f', PAPER: Tint = 'plaster:#e9e0c8', ROPE: Tint = 'cloth:#7d1f1c', BRASS: Tint = 'brass:#b08a45', CANE: Tint = 'wood:#a9793f', CHAIR: Tint = 'wood:#3f2416';
const TAU = Math.PI * 2;
/** numbers that stay the same from bake to bake, whatever else is drawn */
const dice = (seed: number) => { let s = seed * 7919 + 13; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

/** a leaf of writing, w by h, lying in x and z on y = 0, its head toward -z: lines of words, a red capital, a coat of arms or a drawn border now and then */
function leafOf(k: HallKit, w: number, h: number, seed: number) {
  const r = dice(seed), ink: Tint = 'iron:#2a211a', on = (x: number, z: number): V3 => [x, 0.0009, z], bar = (t: Tint, x0: number, x1: number, z0: number, z1: number) => k.quad(t, on(x0, z1), on(x1, z1), on(x1, z0), on(x0, z0));
  const tone = ['plaster:#e9e0c8', 'plaster:#e2d5b6', 'plaster:#efe9d8'][Math.floor(r() * 3)];
  k.box(tone, -w / 2, w / 2, 0, 0.0008, -h / 2, h / 2);
  const m = w * 0.12, X0 = -w / 2 + m, X1 = w / 2 - m, step = 0.0085, top = -h / 2 + h * 0.13, end = h / 2 - h * 0.14, cap = r() < 0.6 ? 0.034 : 0, plate = r() < 0.35 ? h * (0.22 + r() * 0.16) : 0;
  if (plate) { bar('plaster:#c9b48a', X0, X1, top, top + plate); for (let i = 0; i < 26; i++) { const x = X0 + r() * (X1 - X0) * 0.86, z = top + r() * plate * 0.8; bar(['iron:#4a3a2c', 'cloth:#8f3a2a', 'cloth:#39506b', 'cloth:#6d6a35'][Math.floor(r() * 4)], x, x + 0.004 + r() * 0.02, z, z + 0.003 + r() * plate * 0.18); } }
  let first = true;
  for (let z = top + (plate ? plate + 0.012 : 0); z < end; z += step) {
    let x = X0 + (cap && z < top + (plate ? plate + 0.012 : 0) + cap ? cap + 0.004 : 0);
    if (cap && first) bar('cloth:#96281f', X0, X0 + cap * 0.85, z, z + cap * 0.9);
    first = false;
    const stop = r() < 0.12 ? X0 + (X1 - X0) * (0.3 + r() * 0.5) : X1;
    while (x < stop - 0.004) { const l = Math.min(stop - x, 0.006 + r() * 0.019); bar(ink, x, x + l, z, z + 0.0032); x += l + 0.0035; }
  }
}
/** an open book lying on y = 0, pages w wide and h high, rising to both sides of its fold */
function openBook(k: HallKit, w: number, h: number, seed: number, cover: Tint) {
  const T = 0.034;
  k.box(cover, -w - 0.012, w + 0.012, 0, 0.006, -h / 2 - 0.008, h / 2 + 0.008);
  const lift = (u: number) => 0.006 + T * (0.32 + 0.9 * Math.sqrt(Math.min(1, u * 5)) * (1 - 0.42 * u) - 0.2 * u);
  for (const s of [-1, 1]) {
    const n = 14, y = (i: number) => lift(i / n), x = (i: number) => (s * w * i) / n;
    k.net(PAPER, n, 1, (i, j) => [x(i), y(i), j ? -h / 2 : h / 2], s < 0);
    for (const e of [-1, 1]) k.net('plaster:#d3c6a4', n, 1, (i, j) => [x(i), j ? y(i) : 0.006, (e * h) / 2], s * e < 0);
    k.net('plaster:#d3c6a4', 1, 1, (i, j) => [s * w, j ? y(n) : 0.006, i ? -h / 2 : h / 2], s < 0);
    k.bent(([a, b, c]) => { const u = Math.max(0, Math.min(1, Math.abs(a) / w)); return [a, b + lift(u) - 0.0004, c]; }, 0.02, () => k.at((s * w) / 2, 0, 0, 0, () => leafOf(k, w * 0.94, h * 0.97, seed + s + 1)));
  }
}
/** walnut desk with a sloping lid of glass, l long: a panelled chest on a wide foot, carved consoles at its corners, light under the frame. Front toward +z. */
export function desk(k: HallKit, l: number, seed: number) {
  const L = l / 2, r = dice(seed), y0 = 0.72, D = 0.36;
  const P = (o: number): V2[] => [[-L - o, D + o], [L + o, D + o], [L + o, -D - o], [-L - o, -D - o]];
  k.mould(WALNUT, P(-0.09), [[0.045, 0], [0.045, 0.07], [0.03, 0.085], [0.02, 0.1], [0, 0.105], [0, 0.63], [0.012, 0.64], [0.02, 0.655]], true);
  k.mould(WALNUT, P(0), [[-0.07, 0.655], [0.0, 0.665], [0.02, 0.68], [0.024, 0.695], [0.012, 0.71], [0, y0], [-0.05, y0]], true);
  k.box(WALNUT_DARK, -L + 0.09, L - 0.09, 0.0, 0.1, -D + 0.09, D - 0.09);
  // fields
  const n = Math.max(2, Math.round(l / 0.75));
  for (const s of [0, 1]) k.at(0, 0, 0, s * Math.PI, () => { for (let i = 0; i < n; i++) { const w = (l - 0.36) / n, x = -((n - 1) * w) / 2 + i * w; k.at(x, 0, D - 0.09, 0, () => { const q: V2[] = [[w / 2 - 0.05, 0.17], [w / 2 - 0.05, 0.57], [-w / 2 + 0.05, 0.57], [-w / 2 + 0.05, 0.17], [w / 2 - 0.05, 0.17]]; k.rib(WALNUT_LIGHT, q, (u, v, o) => [u, v, o], 0.03, 0.011); k.box(WALNUT, -w / 2 + 0.1, w / 2 - 0.1, 0.22, 0.52, -0.01, 0.006); }); } });
  for (const s of [-1, 1]) k.at(s * (L - 0.09), 0, 0, (s * Math.PI) / 2, () => k.rib(WALNUT_LIGHT, [[0.2, 0.17], [0.2, 0.57], [-0.2, 0.57], [-0.2, 0.17], [0.2, 0.17]], (u, v, o) => [u, v, o], 0.03, 0.011));
  // consoles: a long S with a scroll above and a paw below
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.at(sx * (L - 0.1), 0, sz * (D - 0.1), sx * sz > 0 ? (sx * Math.PI) / 4 + (sz < 0 ? Math.PI : 0) : (sx * Math.PI) / 4 + (sz < 0 ? Math.PI : 0) + 0, () => {
    const line = swing([[0, 0.08, 0.05], [0, 0.16, 0.035], [0, 0.32, 0.02], [0, 0.48, 0.05], [0, 0.58, 0.1], [0, 0.65, 0.085]], 6);
    k.net(WALNUT, 6, line.length - 1, (i, j) => { const a = (i / 6 - 0.5) * Math.PI * 1.1, [, y, z] = line[j], w = 0.034 + 0.012 * Math.cos(j * 0.3); return [Math.sin(a) * w, y, z + 0.022 * Math.cos(a)]; });
    for (const s of [-1, 1]) k.at(s * 0.03, 0.6, 0.075, Math.PI / 2, () => k.tube(WALNUT_LIGHT, spiral(0, 0, 0.045, 1.6, 0, 1, 20), 0.007, 7));
    k.at(0, 0.5, 0.075, 0, () => acanthus(k, WALNUT, 0.07, 0.13, 0.03, 0.8));
    k.ball(WALNUT, [0, 0.04, 0.06], [0.04, 0.045, 0.05], 12);
  });
  // box: low in front, high behind, a frame of three panes on the slope
  const f = 0.115, b = 0.275, B = D - 0.025, slope = Math.atan2(b - f, 2 * B), top = (z: number) => y0 + f + ((B - z) / (2 * B)) * (b - f), t = 0.022, W = L - 0.025;
  const side = (z: number, h: number, e: number) => { const [a, c] = e > 0 ? [z - t, z] : [z, z + t]; k.box(WALNUT, -W, W, y0, y0 + h - 0.004, a, c); };
  side(B, f, 1); side(-B, b, -1);
  for (const s of [-1, 1]) for (const e of [0, 1]) { const x = s * (W - e * t), q: V3[] = [[x, y0, B], [x, y0, -B], [x, top(-B) - 0.004, -B], [x, top(B) - 0.004, B]]; if ((s > 0) === (e === 0)) k.quad(WALNUT, q[0], q[1], q[2], q[3]); else k.quad(WALNUT, q[3], q[2], q[1], q[0]); }
  k.box('cloth:#c9c2b0', -W + t, W - t, y0 - 0.002, y0 + 0.012, -B + t, B - t);
  k.bent(([x, y, z]) => [x, top(z * Math.cos(slope)) + y * Math.cos(slope), z * Math.cos(slope) - y * Math.sin(slope) * 0], 9, () => {
    const Z = B / Math.cos(slope) + 0.008, m = Math.max(2, Math.round(l / 0.7));
    k.box(WALNUT_LIGHT, -W - 0.01, W + 0.01, -0.012, 0.014, Z - 0.062, Z); k.box(WALNUT_LIGHT, -W - 0.01, W + 0.01, -0.012, 0.014, -Z, -Z + 0.075);
    for (let i = 0; i <= m; i++) { const x = -W + 0.02 + ((2 * W - 0.04) * i) / m; k.box(WALNUT_LIGHT, x - (i % m ? 0.021 : 0.03), x + (i % m ? 0.021 : 0.03), -0.012, 0.0135, -Z + 0.07, Z - 0.06); }
    for (let i = 0; i < m; i++) k.box(BRASS, -W + ((i + 0.5) * 2 * W) / m - 0.02, -W + ((i + 0.5) * 2 * W) / m + 0.02, 0.012, 0.018, -Z - 0.004, -Z + 0.028);
  });
  k.box('lamp:#ffe2b8', -W + 0.05, W - 0.05, top(-B) - 0.032, top(-B) - 0.024, -B + 0.03, -B + 0.042);
  // what lies in it
  const m = Math.max(2, Math.round(l / 0.55));
  for (let i = 0; i < m; i++) { const x = -W + ((i + 0.5) * 2 * W) / m; k.at(x, y0 + 0.013, 0.03, (r() - 0.5) * 0.12, () => { if (r() < 0.45) openBook(k, 0.15 + r() * 0.05, 0.26 + r() * 0.08, seed * 31 + i, r() < 0.5 ? 'leather:#5b2f1c' : 'leather:#7b1f1a'); else leafOf(k, 0.24 + r() * 0.08, 0.32 + r() * 0.08, seed * 57 + i); }); k.at(x + (r() - 0.5) * 0.1, y0 + 0.013, B - 0.075, 0, () => leafOf(k, 0.13, 0.055, seed * 91 + i)); }
}
/** tall case: a dark block, four edges of glass, a book on a cradle under a small lamp */
export function vitrine(k: HallKit, w: number, d: number, seed: number) {
  const y0 = 0.86, y1 = 1.92, e = 0.009;
  k.box('iron:#24221f', -w / 2, w / 2, 0.03, y0, -d / 2, d / 2); k.box(BLACK, -w / 2 + 0.03, w / 2 - 0.03, 0, 0.03, -d / 2 + 0.03, d / 2 - 0.03);
  k.box('cloth:#b9b1a0', -w / 2 + 0.02, w / 2 - 0.02, y0, y0 + 0.012, -d / 2 + 0.02, d / 2 - 0.02);
  for (const x of [-1, 1]) { for (const z of [-1, 1]) k.box(BLACK, (x * w) / 2 - e, (x * w) / 2 + e, y0, y1, (z * d) / 2 - e, (z * d) / 2 + e); for (const y of [y0 + e, y1]) k.box(BLACK, (x * w) / 2 - e, (x * w) / 2 + e, y - e, y + e, -d / 2, d / 2); }
  for (const z of [-1, 1]) for (const y of [y0 + e, y1]) k.box(BLACK, -w / 2, w / 2, y - e, y + e, (z * d) / 2 - e, (z * d) / 2 + e);
  k.box(BLACK, -w / 2, w / 2, y1, y1 + 0.03, -d / 2, d / 2);
  k.at(0, y0 + 0.1, 0.02, 0, () => k.bent(([x, y, z]) => [x, y * 0.94 - z * 0.34, z * 0.94 + y * 0.34], 9, () => { k.box('plaster:#8f8a80', -0.2, 0.2, -0.012, 0, -0.2, 0.2); openBook(k, 0.19, 0.33, seed, 'leather:#6a2318'); }));
  for (const s of [-1, 1]) k.box('plaster:#8f8a80', s * 0.17 - 0.008, s * 0.17 + 0.008, y0 + 0.01, y0 + 0.1, -0.12, 0.12);
  k.limb('lamp:#ffe2b8', [0, y1 - 0.02, 0], [0, y1 - 0.012, 0], 0.03, 0.03, 16);
}
/** frame of black tubes with a printed sheet hung in it and two lamps on long arms */
export function board(k: HallKit, w: number, seed: number, tone: Tint = 'plaster:#d9d6cc') {
  const h = 2.35, r = dice(seed);
  for (const s of [-1, 1]) { k.box(BLACK, (s * w) / 2 - 0.015, (s * w) / 2 + 0.015, 0, h, -0.015, 0.015); k.box(BLACK, (s * w) / 2 - 0.015, (s * w) / 2 + 0.015, 0, 0.03, -0.34, 0.34); k.box(BLACK, (s * w) / 2 - 0.012, (s * w) / 2 + 0.012, h - 0.35, h - 0.325, 0, 0.62); k.limb(BLACK, [(s * w) / 2, h - 0.34, 0.62], [(s * w) / 2, h - 0.42, 0.66], 0.03, 0.036, 14); }
  for (const y of [0.42, h - 0.015]) k.box(BLACK, -w / 2, w / 2, y - 0.012, y + 0.012, -0.012, 0.012);
  k.box(tone, -w / 2 + 0.07, w / 2 - 0.07, 0.86, h - 0.12, -0.006, 0.006);
  const ink: Tint = 'iron:#2a2a2a';
  for (const f of [0, 1]) k.at(0, 0, 0, f * Math.PI, () => {
    for (let c = 0; c < 2; c++) for (let i = 0; i < 24; i++) { let x = -w / 2 + 0.13 + c * (w / 2 - 0.1); const stop = x + w / 2 - 0.17; const y = h - 0.42 - i * 0.026; while (x < stop - 0.01) { const l = Math.min(stop - x, 0.015 + r() * 0.05); k.quad(ink, [x, y, 0.0066], [x + l, y, 0.0066], [x + l, y + 0.011, 0.0066], [x, y + 0.011, 0.0066]); x += l + 0.01; } }
    let x = -w / 2 + 0.13; for (let i = 0; i < 4; i++) { const l = 0.05 + r() * 0.12; k.quad(ink, [x, h - 0.3, 0.0066], [x + l, h - 0.3, 0.0066], [x + l, h - 0.255, 0.0066], [x, h - 0.255, 0.0066]); x += l + 0.03; if (x > w / 2 - 0.3) break; }
  });
}
/** posts with a rope of red cord between them, through these places */
export function ropes(k: HallKit, p: V2[]) {
  for (const [x, z] of p) { k.lathe(BLACK, [[0.165, 0], [0.165, 0.012], [0.155, 0.022], [0.05, 0.034], [0.022, 0.05], [0.0195, 0.06], [0.0195, 0.95], [0.03, 0.955], [0.03, 0.985], [0.018, 1.0], [0, 1.002]], x, z, 24); }
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), sag = 0.12 * l, n = Math.round(l * 14), at = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, 0.94 - 4 * sag * u * (1 - u), a[1] + (b[1] - a[1]) * u];
    const d: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    // two strands laid round each other
    for (const s of [0, Math.PI]) k.tube(ROPE, Array.from({ length: n * 3 + 1 }, (_, j): V3 => { const u = j / (n * 3), q = at(u), w = u * l * 52 + s; return [q[0] - d[1] * Math.cos(w) * 0.006, q[1] + Math.sin(w) * 0.006, q[2] + d[0] * Math.cos(w) * 0.006]; }), 0.0085, 7);
    for (const [q, e] of [[a, 1], [b, -1]] as Array<[V2, number]>) k.limb(BRASS, [q[0] + d[0] * e * 0.02, 0.945, q[1] + d[1] * e * 0.02], [q[0] + d[0] * e * 0.075, 0.925, q[1] + d[1] * e * 0.075], 0.012, 0.012, 10);
  }
}
/** white card on a post, tilted to whoever reads it from +z */
export function card(k: HallKit, seed: number) {
  k.box(BLACK, -0.12, 0.12, 0, 0.012, -0.12, 0.12); k.box(BLACK, -0.013, 0.013, 0, 0.98, -0.013, 0.013);
  k.at(0, 1.0, 0, 0, () => k.bent(([x, y, z]) => [x, y * 0.72 - z * 0.69, z * 0.72 + y * 0.69], 9, () => { k.box(BLACK, -0.12, 0.12, -0.012, 0, -0.085, 0.085); leafOf(k, 0.235, 0.165, seed); }));
}
/** chair with a seat and back of cane, legs in a slow S */
export function chair(k: HallKit) {
  const h = 0.45, w = 0.25, d = 0.22, T = CHAIR;
  for (const s of [-1, 1]) {
    // front legs swing out at the knee and end in a curl
    const f: V3[] = swing([[s * (w - 0.02), h - 0.02, d - 0.02], [s * (w + 0.012), h - 0.1, d + 0.012], [s * (w - 0.005), h - 0.24, d - 0.004], [s * (w - 0.022), 0.07, d - 0.018], [s * (w - 0.002), 0.012, d + 0.006]], 5);
    f.forEach((p, i) => { if (i + 1 < f.length) { const q = f[i + 1], r = (y: number) => 0.0125 + 0.017 * Math.max(0, (y - 0.12) / h) ** 1.4 + (y < 0.05 ? 0.004 : 0); k.limb(T, p, q, r(p[1]), r(q[1]), 9); } });
    k.ball(T, [s * (w + 0.002), 0.014, d + 0.01], [0.018, 0.014, 0.018], 9);
    const b: V3[] = swing([[s * (w - 0.045), 0, -d - 0.05], [s * (w - 0.035), 0.2, -d + 0.005], [s * (w - 0.03), h, -d + 0.01]], 5);
    b.forEach((p, i) => { if (i + 1 < b.length) k.limb(T, p, b[i + 1], 0.0135 + p[1] * 0.014, 0.0135 + b[i + 1][1] * 0.014, 9); });
  }
  // seat rail with a dip and a small shell in front
  const rail = (a: V2, b: V2, dip: number) => { const n = 14, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const e of [1, -1]) k.net(T, n, 3, (i, j) => { const u = i / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y = h - (j / 3) * (0.052 + dip * (Math.cos((u - 0.5) * 9) * 0.5 - 0.1)); return [x + nx * e * 0.011, y, z + nz * e * 0.011]; }, e > 0); };
  rail([w - 0.02, d], [-w + 0.02, d], 0.03); rail([-w + 0.03, -d + 0.01], [w - 0.03, -d + 0.01], 0.01); rail([-w, d - 0.02], [-w + 0.03, -d + 0.02], 0.02); rail([w - 0.03, -d + 0.02], [w, d - 0.02], 0.02);
  const seat: V2[] = [[-w - 0.004, d + 0.012], [w + 0.004, d + 0.012], [w - 0.02, -d], [-w + 0.02, -d]];
  k.mould(T, seat, [[-0.03, h], [0.004, h], [0.01, h + 0.008], [0.008, h + 0.018], [-0.004, h + 0.024], [-0.042, h + 0.024], [-0.044, h + 0.016]], true);
  const cane = (u0: number, u1: number, v0: number, v1: number, at: (u: number, v: number, o: number) => V3) => {
    const step = 0.0125, half = 0.0021;
    for (let u = u0 + step / 2; u < u1; u += step) for (const e of [1, -1]) k.net(CANE, 1, 4, (i, j) => at(u + (i - 0.5) * 2 * half, v0 + ((v1 - v0) * j) / 4, 0.0006 * e), e < 0);
    for (let v = v0 + step / 2; v < v1; v += step) for (const e of [1, -1]) k.net(CANE, 1, 1, (i, j) => at(u0 + (u1 - u0) * i, v + (j - 0.5) * 2 * half, 0.0009 * e), e < 0);
    for (const s of [1, -1]) for (let q = u0 - (v1 - v0); q < u1; q += step * 1.5) { const p: V2[] = []; for (const [a, b] of [[Math.max(u0, q), 0], [Math.min(u1, q + v1 - v0), 0]]) { p.push([a, v0 + (a - q)]); void b; } if (p[1][0] - p[0][0] < 0.01) continue; const c = (u: number) => (s > 0 ? u : u0 + u1 - u); k.limb(CANE, at(c(p[0][0]), p[0][1], 0.0012), at(c(p[1][0]), p[1][1], 0.0012), 0.0011, 0.0011, 4); }
  };
  cane(-w + 0.055, w - 0.055, -d + 0.045, d - 0.035, (u, v, o) => [u, h + 0.017 + o, -v]);
  // back: leans, a curved frame round the cane
  const back = (u: number, v: number, o: number): V3 => [u, h + 0.06 + v, -d - v * 0.2 + 0.02 * Math.cos(u * 7) - 0.02 + o], H = 0.4, B = w - 0.03;
  const loop: V3[] = [[0, H + 0.03, 0], [B * 0.45, H + 0.012, 0], [B * 0.86, H - 0.01, 0], [B + 0.004, H - 0.07, 0], [B - 0.014, H * 0.5, 0], [B - 0.02, 0.05, 0], [B - 0.06, 0.012, 0], [B * 0.4, 0.022, 0], [0, 0.012, 0]];
  const round = swing(loop, 5), all: V2[] = [...round, ...[...round].reverse().map(([x, y]): V3 => [-x, y, 0])].map(([x, y]) => [x, y]); all.push(all[0]);
  k.rib(T, all.filter((p, i) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-5), (u, v, o) => back(u, v, o), 0.036, 0.015);
  cane(-B + 0.03, B - 0.03, 0.03, H - 0.012, back);
  for (const s of [-1, 1]) k.limb(T, [s * (w - 0.055), h, -d + 0.004], back(s * (B - 0.035), 0.03, 0), 0.017, 0.015, 9);
}
/** library ladder on wheels, its platform y up: steps with brass edges, handrails to both sides, a stiff frame behind */
export function ladder(k: HallKit, y = 3.3) {
  const n = Math.round(y / 0.235), run = y * 0.34, a = 0.4, b = 0.27, w = (v: number) => a + ((b - a) * v) / y, z = (v: number) => run * (1 - v / y) + 0.2, back = (v: number) => -0.28 - (1 - v / y) * run * 0.62, T = RED;
  const beam = (p: V3, q: V3, hw: number, hd: number, t: Tint = T) => { // a board between two places, hw by hd thick, its broad side along z
    const d = [0, 1, 2].map((i) => q[i] - p[i]) as V3, l = Math.hypot(...d), u: V3 = [1, 0, 0], v: V3 = [0, -d[2] / l, d[1] / l], at = (e: V3, s: number, r: number): V3 => [e[0] + u[0] * s * hw, e[1] + v[1] * r * hd, e[2] + v[2] * r * hd];
    for (const [s0, r0, s1, r1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) k.quad(t, at(p, s0, r0), at(p, s1, r1), at(q, s1, r1), at(q, s0, r0));
  };
  for (const s of [-1, 1]) {
    beam([s * w(0.1), 0.1, z(0.1)], [s * w(y), y, z(y)], 0.016, 0.048);
    beam([s * w(0.1), 0.1, back(0.1)], [s * w(y), y + 0.95, back(y)], 0.02, 0.028);
    // handrail, its posts, a brace
    const up = 0.86; beam([s * (w(0.5) + 0.03), 0.6 + up * 0.72, z(0.6) + 0.1], [s * (w(y) + 0.02), y + 0.93, z(y) + 0.02], 0.017, 0.021);
    for (const v of [0.55, y * 0.52, y]) k.limb(T, [s * (w(v) + 0.022), v, z(v)], [s * (w(v) + 0.024), v + (v > y - 0.1 ? 0.93 : up * 0.86), z(v) + (v > y - 0.1 ? 0.02 : 0.06)], 0.014, 0.014, 10);
    beam([s * (w(y) + 0.005), y + 0.93, back(y)], [s * (w(y) + 0.005), y + 0.94, z(y) + 0.03], 0.016, 0.02);
    for (const [v0, v1] of [[0.35, y * 0.5], [y * 0.5, y - 0.1]]) { k.limb(T, [s * w(v0), v0, back(v0)], [s * w(v1), v1, z(v1) - 0.03], 0.011, 0.011, 8); k.limb(T, [s * w(v0), v0, z(v0) - 0.03], [s * w(v1), v1, back(v1)], 0.011, 0.011, 8); }
    k.limb(T, [s * w(0.14), 0.14, z(0.14)], [s * w(0.14), 0.14, back(0.14)], 0.019, 0.019, 10);
    for (const q of [z(0.1), back(0.1)]) { k.at(s * w(0.1), 0.055, q, Math.PI / 2, () => k.arc(BLACK, 0, 0, 0, 0.055, -0.016, 0.016, 0, TAU, 28)); k.box('iron:#4b443c', s * w(0.1) - 0.026, s * w(0.1) + 0.026, 0.05, 0.125, q - 0.014, q + 0.014); }
  }
  for (let i = 1; i <= n; i++) { const v = (y * i) / n, last = i === n; k.box(T, -w(v), w(v), v - 0.028, v, last ? back(y) : z(v) - 0.14, z(v) + 0.045); k.box(BRASS, -w(v) + 0.02, w(v) - 0.02, v - 0.014, v + 0.0025, z(v) + 0.03, z(v) + 0.048); }
  for (const v of [0.5, y * 0.5, y - 0.12, y + 0.5, y + 0.93]) k.limb(T, [-w(Math.min(v, y)), v, back(Math.min(v, y))], [w(Math.min(v, y)), v, back(Math.min(v, y))], 0.014, 0.014, 10);
}
/** Globe of Vincenzo Coronelli, 1693, 110 cm across, 185 high: brass meridian, an eight-sided horizon on four twisted bars, a six-sided foot in red and gold on lion's paws. `map`: where it is on the sheet. */
export function globe(k: HallKit, map: [number, number, number, number], spin: number) {
  const R = 0.55, C = 1.17, PAINTED: Tint = 'paint:#ffffff', LAC: Tint = 'red:#6d1a14';
  // the ball, its axis tilted as the pole stands over Vienna
  const tilt = 0.72, on = (a: number, b: number): V3 => { const x = Math.cos(b) * Math.sin(a), y = Math.sin(b), z = Math.cos(b) * Math.cos(a); return [x, C + (y * Math.cos(tilt) - z * Math.sin(tilt)) * 1, z * Math.cos(tilt) + y * Math.sin(tilt)].map((q, i) => (i === 1 ? C + (q - C) * R : q * R)) as V3; };
  const nx = 48, ny = 24, uv = (i: number, j: number): V2 => [map[0] + (((i / nx + 0) % 1.0001) * (map[2] - map[0])), map[1] + (j / ny) * (map[3] - map[1])];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const p = (q: number, r: number) => on((q / nx) * TAU + spin, (r / ny - 0.5) * Math.PI), dir = (v: V3): V3 => [v[0] / R, (v[1] - C) / R, v[2] / R];
    const [a, b, c, d] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
    if (j) k.tri(PAINTED, a, b, c, 1, [uv(i, j), uv(i + 1, j), uv(i + 1, j + 1)], [dir(a), dir(b), dir(c)]);
    if (j < ny - 1) k.tri(PAINTED, a, c, d, 1, [uv(i, j), uv(i + 1, j + 1), uv(i, j + 1)], [dir(a), dir(c), dir(d)]);
  }
  // meridian of brass in the plane of the axis
  k.at(0, C, 0, Math.PI / 2, () => { k.arc('brass:#a98a48', 0, 0, R + 0.014, R + 0.074, -0.0085, 0.0085, 0, TAU, 96); for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, l = i % 6 ? 0.012 : 0.026; for (const s of [-1, 1]) k.quad('iron:#3c3020', ...((s > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0]).map((q): V3 => { const r = R + 0.02 + (q === 1 || q === 2 ? l : 0), e = a + (q > 1 ? 0.0022 : -0.0022); return [Math.cos(e) * r, Math.sin(e) * r, s * 0.0088]; }) as [V3, V3, V3, V3])); } });
  const pole = on(0, Math.PI / 2), far = [pole[0], C + (pole[1] - C) * 1.13, pole[2] * 1.13] as V3; k.limb('brass:#a98a48', pole, far, 0.012, 0.009, 14);
  k.at(far[0], far[1] + 0.012, far[2], 0, () => { k.lathe('brass:#a98a48', [[0.066, 0], [0.094, 0], [0.094, 0.006], [0.066, 0.006], [0.066, 0]], 0, 0, 40); });
  // horizon
  const O = (r: number): V2[] => Array.from({ length: 8 }, (_, i): V2 => { const a = ((i + 0.5) / 8) * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; }), hole = 0.578, H = 0.735;
  for (const up of [1, -1]) k.at(0, C + (up > 0 ? 0.016 : -0.022), 0, 0, () => { const N = 96; for (let i = 0; i < N; i++) { const q = (e: number, r: 0 | 1): V3 => { const a = (e / N) * TAU, s = TAU / 8, f = ((a % s) + s) % s - s / 2, out = (H * Math.cos(s / 2)) / Math.cos(f); return [Math.sin(a) * (r ? out : hole), 0, Math.cos(a) * (r ? out : hole)]; }; const [a, b, c, d] = [q(i, 1), q(i + 1, 1), q(i + 1, 0), q(i, 0)]; if (up > 0) k.quad(WALNUT, a, b, c, d); else k.quad(WALNUT_DARK, d, c, b, a); } });
  k.at(0, C, 0, 0, () => { const N = 96; k.net(WALNUT_DARK, N, 1, (i, j) => { const a = (i / N) * TAU; return [Math.sin(a) * hole, j ? 0.016 : -0.022, Math.cos(a) * hole]; }, true); });
  k.mould(GOLD, O(H), [[-0.012, C - 0.022], [0.0, C - 0.022], [0.006, C - 0.012], [0.0, C - 0.006], [0.012, C + 0.002], [0.014, C + 0.01], [0.004, C + 0.016], [-0.012, C + 0.0165]], true);
  // twisted bars from the horizon down to the knob, with curls of iron above
  const foot = 0.62;
  for (let i = 0; i < 4; i++) k.at(0, 0, 0, ((i + 0.5) / 4) * TAU, () => {
    const bar = swing([[0, C - 0.03, 0.655], [0, C - 0.2, 0.665], [0, C - 0.42, 0.55], [0, C - 0.56, 0.33], [0, foot + 0.02, 0.14], [0, foot + 0.035, 0.05]], 14), n = bar.length;
    for (const s of [0, Math.PI]) k.tube(BRASS, bar.map(([, y, z], j): V3 => { const [p, q] = [bar[Math.max(0, j - 1)], bar[Math.min(n - 1, j + 1)]], l = Math.hypot(q[1] - p[1], q[2] - p[2]), w = j * 0.95 + s; return [Math.cos(w) * 0.008, y + (Math.sin(w) * 0.008 * (q[2] - p[2])) / l, z - (Math.sin(w) * 0.008 * (q[1] - p[1])) / l]; }), 0.0095, 8);
    for (const s of [-1, 1]) for (const [y, r] of [[C - 0.075, 0.034], [C - 0.14, 0.026]]) k.at(s * 0.052, y, 0.662, 0, () => k.tube('iron:#6d6250', spiral(0, 0, r, 1.5, s > 0 ? Math.PI : 0, s, 22), 0.0045, 7));
  });
  // knob and foot
  k.lathe(GOLD, [[0.045, foot - 0.1], [0.075, foot - 0.085], [0.062, foot - 0.06], [0.082, foot - 0.03], [0.09, foot], [0.07, foot + 0.035], [0.05, foot + 0.05], [0, foot + 0.052]], 0, 0, 32);
  k.ring(10, 0.07, () => k.at(0, foot - 0.055, 0, 0, () => acanthus(k, GOLD, 0.045, 0.085, 0.02, 0.6)));
  const hex = (r: number, y: number, i: number): V3 => { const a = (i / 6) * TAU; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, S6 = (r: number): V2[] => Array.from({ length: 6 }, (_, i): V2 => { const p = hex(r, 0, i); return [p[0], p[2]]; });
  const prof = (y: number) => { const u = Math.min(1, (y - 0.15) / 0.34); return 0.1 + 0.2 * (1 - u) ** 2.1; };
  k.mould(GOLD, S6(0.1), [[0, 0.49], [0.025, 0.495], [0.03, 0.51], [0.02, 0.525], [-0.05, 0.53]], true);
  k.mould(GOLD, S6(0.3), [[0.05, 0.085], [0.055, 0.1], [0.045, 0.112]], true); k.mould(LAC, S6(0.3), [[0.045, 0.112], [0.045, 0.128], [0.02, 0.135]], true); k.mould(GOLD, S6(0.3), [[0.02, 0.135], [0.018, 0.148], [-0.02, 0.152]], true);
  k.mould(LAC, S6(0.3), [[-0.1, 0.075], [0.035, 0.075], [0.05, 0.085]], true);
  for (let i = 0; i < 6; i++) k.at(0, 0, 0, ((i + 0.5) / 6) * TAU, () => {
    const c = Math.cos(Math.PI / 6), t = Math.tan(Math.PI / 6), face = (u: number, y: number, o: number): V3 => { const r = prof(y) * c, d = ((prof(y + 0.004) - prof(y - 0.004)) * c) / 0.008, l = Math.hypot(1, d); return [u * r * t, y - (d * o) / l, r + o / l]; };
    k.net(LAC, 4, 16, (p, q) => face((p / 4) * 2 - 1, 0.15 + (0.34 * q) / 16, 0));
    for (const s of [-1, 1]) k.rib(GOLD, Array.from({ length: 13 }, (_, q): V2 => [s, 0.15 + (0.34 * q) / 12]), face, 0.14, 0.008);
    // mask of leaves on every other side, bunches of fruit on the others
    if (i % 2) { for (const [r, h, y, f] of [[0, 0.2, 0.24, 1], [-0.7, 0.13, 0.25, 0.8], [0.7, 0.13, 0.25, 0.8]]) { const p = face(r * 0.35, y, 0.012); k.at(p[0], p[1], p[2], r * 0.5, () => acanthus(k, GOLD, 0.12 * f, h, 0.05, 1)); } const p = face(0, 0.31, 0.03); k.ball(GOLD, p, [0.028, 0.034, 0.026], 14); for (const s of [-1, 1]) k.ball(GOLD, [p[0] + s * 0.012, p[1] + 0.006, p[2] + 0.02], 0.006, 8); }
    const r = dice(i * 7 + 3); for (let q = 0; q < 26; q++) { const u = (q / 25) * 2 - 1, p = face(u * 0.92, 0.175 + 0.035 * Math.cos(u * 1.4) + (r() - 0.5) * 0.03, 0.016 + r() * 0.012); if (q % 3) k.ball(GOLD, p, 0.009 + r() * 0.008, 8); else k.at(p[0], p[1], p[2], 0, () => blade(k, GOLD, swing([[0, 0, 0], [(r() - 0.5) * 0.03, 0.02, 0.012], [(r() - 0.5) * 0.07, 0.05, 0.016]], 4), 0.026)); }
  });
  for (let i = 0; i < 6; i++) { const p = hex(0.325, 0, i); k.at(p[0], 0, p[2], (i / 6) * TAU, () => { k.ball(GOLD, [0, 0.045, 0], [0.036, 0.042, 0.042], 14); for (const s of [-1, 0, 1]) { k.ball(GOLD, [s * 0.021, 0.026, 0.038 - Math.abs(s) * 0.008], [0.0135, 0.022, 0.028], 10); k.ball(GOLD, [s * 0.022, 0.01, 0.063 - Math.abs(s) * 0.008], [0.006, 0.008, 0.009], 7); } k.limb(GOLD, [0, 0.06, -0.01], [0, 0.09, -0.04], 0.03, 0.036, 12); }); }
}

/** where each globe is on the sheet of pictures: earth above, sky below */
const EARTH: [number, number, number, number] = [0, 0.5, 1, 1], SKY: [number, number, number, number] = [0, 0, 1, 0.5];
export function furniture(k: HallKit) {
  for (const e of [-1, 1]) for (const s of [-1, 1]) {
    const n = (e > 0 ? 20 : 0) + (s > 0 ? 10 : 0), front = s > 0 ? Math.PI : 0, l = ladderAt(e, s);
    DESKS.forEach(([x, z, w], i) => k.at(e * x, 0, s * z, front, () => k.one('desk', () => desk(k, w, n + i + 1))));
    k.at(e * CASE.x, 0, s * CASE.z, front, () => k.one('case', () => vitrine(k, 0.8, 0.6, n + 7)));
    k.at(e * BOARD.x, 0, s * BOARD.z, (e * Math.PI) / 2, () => k.one('board', () => board(k, 0.95, n + 8, s > 0 ? 'plaster:#6f8f8a' : 'plaster:#d9d6cc')));
    k.at(e * l.x, 0, s * l.z, (-e * Math.PI) / 2, () => k.one('ladder', () => ladder(k, l.high)));
    for (const o of [-1, 1]) for (const d of [-0.34, 0.34]) k.at(e * (COLUMN.x + o * 1.04), 0, s * (COLUMN.z + d), (e * o * Math.PI) / 2, () => k.one('chair', () => chair(k)));
    k.at(e * GLOBE.x, 0, s * GLOBE.z, 0, () => {
      k.one('globe', () => globe(k, e * s > 0 ? EARTH : SKY, e * s > 0 ? (e > 0 ? 2.2 : -0.9) : e > 0 ? 1.0 : 4.0));
      k.one('rope', () => ropes(k, ROPES.map(([x, z]) => [e * x, s * z])));
    });
    k.at(e * 5.75, 0, s * 2.9, front, () => k.one('card', () => card(k, n + 9)));
  }
  for (const s of [-1, 1]) k.at(0, 0, s * WINDOW_CASE, s > 0 ? Math.PI : 0, () => k.one('case', () => vitrine(k, 0.95, 0.65, 40 + s)));
}
