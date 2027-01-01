import type { Pt2 } from '../../../types';
import { offset, Part, type V3 } from '../../heroes/iconicKit';
import { dist, outward } from '../schottenstift/kit';
import { digits } from './digits';
import { DOWN, inside, opening, type Stair } from './form';
import { slats } from './hall';
import { ROOF } from './plan';

/** Flat roofs over stops and stairs: polished metal edge in two steps, slatted soffit, strip lights, slim pillars. */
const SOFFIT = 2.98;
export function canopy(p: Part, ring: Pt2[], o: { deep?: number; lamps?: number; top?: number; slim?: boolean } = {}) {
  const [deep, y1] = [o.deep ?? 0.5, o.top ?? 3.4];
  // the small exits have a thin sheet of olive metal, slightly folded at its edge
  if (o.slim) p.run(ring, [[-deep, SOFFIT], [0, SOFFIT], [0.02, SOFFIT + 0.05], [0.02, y1 - 0.02], [-0.02, y1], [-0.12, y1], [-0.12, y1 - 0.07]], ['#8b8e76', '#7a7d62', '#7a7d62', '#85886c', '#7f8267', '#6b6d58'], true);
  else p.curve(() => p.run(offset(ring, -deep, true), [[0, SOFFIT], [0, SOFFIT + 0.13], [deep, SOFFIT + 0.13]], ['metal#80756a', '#8d8a83'], true));
  if (!o.slim) p.curve(() => p.run(ring, [[0, SOFFIT + 0.13], [0.01, y1 - 0.03], [-0.03, y1], [-0.16, y1], [-0.16, y1 - 0.07]], ['metal#a9a196', 'metal#b4ada3', 'metal#aaa49a', '#77756f'], true));
  // joints of the edge plates
  if (!o.slim) p.detail(0.02, () => ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; const n = Math.floor(dist(a, b) / 2.4); if (n > 0) p.on(a, b, (q, l) => { for (let k = 1; k <= n; k++) { const x = (l * k) / (n + 1); q.flat('#5f5a53', x - 0.01, x + 0.01, SOFFIT + 0.14, y1 - 0.02, 0.012); } }); }));
  p.volume(offset(ring, -0.15, true), y1 - 0.3, y1 - 0.07, 'seam#6f7d78', null);
  slats(p, [offset(ring, -deep + 0.01, true)], 1, SOFFIT + 0.01, 0.16, 0.125, ['#b9b5aa', '#b2aea3', '#beb9ae'], '#55524b');
  // light strips follow the edge
  const line = offset(ring, -(o.lamps ?? 1.35), true);
  line.forEach((a, i) => { const b = line[(i + 1) % line.length]; if (dist(a, b) < 2) return; p.on(a, b, (q, l) => { const n = Math.max(1, Math.round(l / 1.65)); q.box('#a5a298', 0, l, SOFFIT - 0.05, SOFFIT + 0.01, -0.12, 0.12, true); for (let k = 0; k < n; k++) q.box('lamp#fffdf2', (l * k) / n + 0.05, (l * (k + 1)) / n - 0.05, SOFFIT - 0.1, SOFFIT - 0.05, -0.05, 0.05, true); }); });
}
const pillar = (p: Part, x: number, z: number, turn: number) => { const q = new Part(); q.box('#6d6a64', -0.24, 0.24, 0.3, SOFFIT + 0.02, -0.14, 0.14, true); q.box('#55524d', -0.255, 0.255, 0.3, 0.42, -0.155, 0.155, true); p.add(q, x, 0, z, turn); };

const bin = (p: Part, x: number, z: number) => { p.lathe('#8d8f8e', [[0.21, 0.32], [0.23, 0.42], [0.23, 1.0], [0.19, 1.12], [0, 1.15]], x, z, 14); p.lathe('#e2711d', [[0.236, 0.72], [0.236, 0.92]], x, z, 14); };
const bench = (p: Part, x: number, z: number, turn: number) => { const q = new Part(); for (const s of [-0.8, 0.8]) { q.box('#55585a', s - 0.03, s + 0.03, 0.32, 0.74, -0.2, 0.2, true); q.box('#55585a', s - 0.03, s + 0.03, 0.74, 1.16, -0.24, -0.2, true); } for (let k = 0; k < 4; k++) q.box('#a4734a', -1.1, 1.1, 0.74, 0.775, -0.2 + k * 0.11, -0.11 + k * 0.11, true); for (const y of [0.88, 1.03]) q.box('#a4734a', -1.1, 1.1, y, y + 0.09, -0.2, -0.175, true); p.add(q, x, 0, z, turn); };
/** newspaper box: sloping lid, red stripe */
const papers = (p: Part, x: number, z: number, turn: number) => { const q = new Part(); for (const [k, m] of [[-0.26, '#c9c7c0'], [0.26, '#8d8b86']] as Array<[number, string]>) { const o = (y: number, d: number): V3[] => [[k - 0.22, y, d], [k + 0.22, y, d]]; const [a, b] = o(0.33, 0.2), [c, d] = o(1.25, 0.28); q.quad(m, a, b, d, c); q.box(m, k - 0.22, k + 0.22, 0.33, 1.25, -0.22, 0.2, true); q.quad('#c8202a', [k - 0.22, 0.75, 0.247], [k - 0.02, 0.6, 0.234], [k + 0.22, 1.0, 0.268], [k + 0.1, 1.15, 0.281]); q.quad('#3a3a3a', [k - 0.17, 1.0, 0.268], [k + 0.0, 1.0, 0.268], [k + 0.0, 1.2, 0.285], [k - 0.17, 1.2, 0.285]); q.box('#63605d', k - 0.2, k + 0.2, 0.80, 1.2, 0.23, 0.285, true);
    q.flat('#f1eee6', k - 0.19, k + 0.19, 0.81, 1.19, 0.287);
    q.flat('#b81e28', k - 0.18, k + 0.18, 1.085, 1.18, 0.289);
    q.text('#fff9ed', k < 0 ? 'HEUTE' : 'OESTERREICH', k, 1.107, k < 0 ? 0.057 : 0.034, 0.291, 0);
    q.text('#272527', 'WIEN', k, 0.984, 0.059, 0.291, 0);
    q.text('#272527', 'STADT UND LAND', k, 0.906, 0.025, 0.291, 0);
    q.text('#272527', 'SPORT   KULTUR', k, 0.855, 0.023, 0.291, 0);
    q.quad(m, c, d, [k + 0.22, 1.36, -0.22], [k - 0.22, 1.36, -0.22]); q.box(m, k - 0.22, k + 0.22, 1.25, 1.355, -0.22, -0.2, true); } p.add(q, x, 0, z, turn); };
/** round enamel stop sign on a pillar's side */
const stop = (p: Part, x: number, z: number, turn: number) => { const q = new Part(); q.limb('#55585a', [0, 0.32, 0], [0, 2.7, 0], 0.035, 0.035, 8); for (const s of [0, Math.PI]) { const f = new Part(); f.arc('#c3202b', 0, 2.35, 0.27, 0.34, 0, 0.045, 0, Math.PI * 2, 28); f.arc('#f2f0e8', 0, 2.35, 0, 0.27, 0, 0.042, 0, Math.PI * 2, 28); f.text('#20304f', 'HALTESTELLE', 0, 2.3, 0.07, 0.044, 0, 5.4); digits(f, '#20304f', '43  44', 0, 2.16, 0.09, 0.044); f.box('#4b4e50', -0.26, 0.26, 1.15, 1.95, 0, 0.04); f.flat('#efeee6', -0.22, 0.22, 1.2, 1.9, 0.043); f.flat('#cd2330', -0.22, 0.22, 1.786, 1.9, 0.045);
    f.text('#faf7f0', 'SCHOTTENTOR', 0, 1.825, 0.038, 0.047, 0);
    ['43  NEUWALDEGG', '44  MAROLTINGERGASSE', 'LINIE 43   SONNTAG', '05   20 40', '06   00 20 40', '07   00 20 38 53', '08   08 23 38 53', '09   08 23 38 53'].forEach((line, i) =>
      f.text(i === 2 ? '#b6202a' : '#272c32', line, 0, 1.72 - i * 0.066, 0.026, 0.046, 0, 5.8));
    q.add(f, 0, 0, 0, s); } p.add(q, x, 0, z, turn); };

/** roof over the stop between pit and Ringstrasse */
export function shelter(p: Part, stairs: Stair[]) {
  canopy(p, ROOF, { lamps: 1.5 });
  const free = (x: number, z: number, m: number) => stairs.every((s) => !inside(DOWN(s, m).map(([a, b]): Pt2 => [a, b]), x, z) || !inside(offset(opening(s), m, true), x, z));
  const row = offset(ROOF, -2.25, true);
  const len = row.map((a, i) => dist(a, row[(i + 1) % row.length]));
  const all = len.reduce((a, b) => a + b, 0);
  const n = Math.round(all / 5.4);
  const at = (t: number): [number, number, number] => { let i = 0; while (t > len[i] && i < row.length - 1) t -= len[i++]; const [a, b] = [row[i], row[(i + 1) % row.length]]; const f = t / (len[i] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(a[1] - b[1], b[0] - a[0])]; };
  for (let k = 0; k < n; k++) {
    const [x, z, r] = at((k + 0.5) * (all / n));
    if (!free(x, z, 0.45) || Math.hypot(x + 581.5, z + 875.3) < 2.2) continue;
    pillar(p, x, z, r);
    const [u, w, t] = at((k + 0.68) * (all / n));
    if (!free(u, w, 0.5) || Math.hypot(u + 581.5, w + 875.3) < 2.4) continue;
    if (k % 4 === 0) bench(p, u, w, t); else if (k % 4 === 1) bin(p, u, w); else if (k % 4 === 2) stop(p, u, w, t + Math.PI / 2);
  }
  papers(p, -627.0, -848.9, -2.4);
  // lift between street and hall, its engine room above the roof
  const t = Math.atan2(0.5634, 0.8262);
  const q = new Part();
  q.box('#a9a69c', -1.35, 1.35, SOFFIT + 0.3, 4.32, -1.3, 1.3, true); q.box('#8d8f8c', -1.42, 1.42, 4.32, 4.4, -1.37, 1.37, true);
  q.box('#8f918f', -1.2, 1.2, 0.3, SOFFIT + 0.02, -1.15, 1.15, true);
  for (const s of [0, 1]) { const f = new Part(); f.box('metal#b3b2ac', -0.62, 0.62, 0.32, 2.5, 0, 0.05); f.flat('sky#3d4a50', -0.46, -0.03, 0.55, 2.35, 0.054); f.flat('sky#3d4a50', 0.03, 0.46, 0.55, 2.35, 0.054); f.flat('#1f2021', -0.008, 0.008, 0.34, 2.48, 0.055); f.box('#2a63a8', 0.72, 1.1, 1.7, 2.08, 0, 0.03); f.text('#f4f4f0', 'U', 0.91, 1.78, 0.22, 0.032, 0); q.add(f, 0, 0, s ? -1.15 : 1.15, s * Math.PI); }
  p.add(q, -581.5, 0, -875.35, t);
}

/** long roof of the stop on the other side of the Ringstrasse; trees grow up through gaps at its edge */
export function platform(p: Part) {
  const [o, u, v]: Pt2[] = [[-570.05, -852.95], [-0.8262, 0.5634], [0.5634, 0.8262]];
  const to = (a: number, b: number): Pt2 => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b];
  const [L, W] = [42.6, 6.7];
  const notch = (list: number[], b: number, deep: number) => list.flatMap((c): Pt2[] => [to(c - 0.75, b), to(c - 0.75, deep), to(c + 0.75, deep), to(c + 0.75, b)]);
  const ring = [to(0, 0), ...notch([13.7, 20.0, 26.3], 0, 0.75), to(L, 0), to(L, W)];
  // the far side is walked backwards
  const far = [35.6, 28.1, 20.5, 13.9].flatMap((c): Pt2[] => [to(c + 0.75, W), to(c + 0.75, W - 1.35), to(c - 0.75, W - 1.35), to(c - 0.75, W)]);
  const r = [...ring, ...far, to(0, W)];
  canopy(p, outward(r), { deep: 0.32, lamps: 1.75, top: 3.28 });
  const turn = Math.atan2(-u[1], u[0]);
  for (let a = 11.2; a < L; a += 6.1) for (const b of [1.6, W - 2.1]) { const [x, z] = to(a, b); pillar(p, x, z, turn); }
  for (const a of [14.2, 20.3, 38.7]) { const [x, z] = to(a, 3.2); bench(p, x, z, turn + Math.PI); }
  for (const a of [17.4, 35.6]) { const [x, z] = to(a, 1.4); bin(p, x, z); const [c, d] = to(a + 3.2, 0.9); stop(p, c, d, turn + Math.PI / 2); }
}
