import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { roofAt } from '../../heroes/palaceKit';
import { KHM_ROOF, NHM_ROOF } from './roofs';
import { hash, ZINC, ZINC_DARK, type Style } from './parts';
import { COURTS, RING } from './shell';

/** Roofs behind the balustrades: slopes from the city's model, skylights, solar panels, vents and walkways counted on its orthophoto. */

type Box = [number, number, number, number];

/** plane sheet lying on the roof with a grid of bars; [right from, to, towards the entrance from, to] */
function sheet(p: Part, faces: V3[][], [u0, u1, v0, v1]: Box, lift: number, m: Mat, bar: Mat, cu: number, cv: number, frame = 0.1) {
  const y = (u: number, v: number) => roofAt(faces, Math.min(u1 - 0.02, Math.max(u0 + 0.02, u)), Math.min(v1 - 0.02, Math.max(v0 + 0.02, v)));
  const [a, b, c, d] = [y(u0, v1), y(u1, v1), y(u1, v0), y(u0, v0)];
  if (Math.min(a, b, c, d) < 20) return;
  const at = (s: number, t: number, h = 0): V3 => [u0 + (u1 - u0) * s, a * (1 - s) * (1 - t) + b * s * (1 - t) + c * s * t + d * (1 - s) * t + lift + h, v1 + (v0 - v1) * t];
  p.quad(m, at(0, 0), at(1, 0), at(1, 1), at(0, 1));
  const edge: Array<[number, number, number, number]> = [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]];
  for (const [s0, t0, s1, t1] of edge) p.quad(bar, at(s0, t0, -lift - 0.05), at(s1, t1, -lift - 0.05), at(s1, t1), at(s0, t0));
  const [nu, nv] = [Math.max(1, Math.round((u1 - u0) / cu)), Math.max(1, Math.round((v1 - v0) / cv))];
  const [w, l] = [u1 - u0, v1 - v0];
  p.detail(0.12, () => {
    for (let i = 0; i <= nu; i++) { const [s, f] = [i / nu, (i % nu ? frame * 0.5 : frame) / w / 1]; p.quad(bar, at(Math.max(0, s - f), 0, 0.03), at(Math.min(1, s + f), 0, 0.03), at(Math.min(1, s + f), 1, 0.03), at(Math.max(0, s - f), 1, 0.03)); }
    for (let i = 0; i <= nv; i++) { const [t, f] = [i / nv, (i % nv ? frame * 0.5 : frame) / l]; p.quad(bar, at(0, Math.max(0, t - f), 0.025), at(1, Math.max(0, t - f), 0.025), at(1, Math.min(1, t + f), 0.025), at(0, Math.min(1, t + f), 0.025)); }
  });
}

/** low glazed box standing over a ridge */
function vent(p: Part, faces: V3[][], u: number, v: number, w: number, d: number, h: number, m: Mat, cap: Mat) {
  const y = roofAt(faces, u, v);
  if (y < 20) return;
  p.box(m, u - w / 2, u + w / 2, y - 1, y + h, v - d / 2, v + d / 2, true);
  p.box(cap, u - w / 2 - 0.07, u + w / 2 + 0.07, y + h, y + h + 0.1, v - d / 2 - 0.07, v + d / 2 + 0.07, true);
}

export function roofs(p: Part, s: Style) {
  const khm = s.key === 'khm';
  const list = (khm ? KHM_ROOF : NHM_ROOF).map((f) => f.map(([u, v, y]): V3 => {
    // the city's outline runs along the cornice; the slopes end behind the balustrade
    const [a, b] = [Math.max(-84.1, Math.min(84.1, u)), Math.max(-54.4, Math.min(14.2, v))];
    const inner = Math.abs(a) > 14.5 && Math.abs(a) < 70.1;
    return [a, inner ? Math.max(-50.2, Math.min(10.35, b)) : b, y];
  }));
  p.volume(offset(RING, -0.4, true), 26.4, 26.59, s.roof, null, COURTS);
  p.faces(list, (f, slope) => (slope < 0.02 && Math.max(...f.map((q) => q[2])) - Math.min(...f.map((q) => q[2])) < 0.02 ? s.roof : s.roof), 26.55, '#c9bfa9');
  const glass = 'sky#c3d3d2';
  const solar = 'sky#1f2a38';
  /** skylight over both slopes of a ridge at v */
  const both = (u0: number, u1: number, v: number, half: number) => {
    sheet(p, list, [u0, u1, v + 0.25, v + half], 0.3, glass, ZINC, 1.05, 1.6);
    sheet(p, list, [u0, u1, v - half, v - 0.25], 0.3, glass, ZINC, 1.05, 1.6);
    const y = roofAt(list, (u0 + u1) / 2, v) + 0.34;
    p.box(ZINC, u0, u1, y - 0.3, y + 0.05, v - 0.28, v + 0.28, true);
  };
  const across = (u: number, v0: number, v1: number, half: number) => {
    sheet(p, list, [u + 0.25, u + half, v0, v1], 0.3, glass, ZINC, 1.6, 1.05);
    sheet(p, list, [u - half, u - 0.25, v0, v1], 0.3, glass, ZINC, 1.6, 1.05);
    const y = roofAt(list, u, (v0 + v1) / 2) + 0.34;
    p.box(ZINC, u - 0.28, u + 0.28, y - 0.3, y + 0.05, v0, v1, true);
  };
  if (khm) {
    for (const [a, b] of [[-66, -61], [-55.5, -37.5], [-31, -19], [18, 30], [36, 54], [60, 65]]) both(a, b, -2.75, 4.6);
    for (const [a, b] of [[-66, -55], [-49, -37], [-31, -19], [18, 30], [36, 48], [54, 65]]) both(a, b, -36.75, 4.6);
    across(-72.2, -26, -14, 4.6);
    across(71.5, -26, -14, 4.6);
    for (let i = 0; i < 21; i++) sheet(p, list, [-67 + i * 2.42, -65.9 + i * 2.42, 5.4, 7.2], 0.12, 'sky#75858a', ZINC_DARK, 2, 2, 0.06);
    for (const u of [35.4, 37.7, 40, 42.3, 44.6, 46.9, 54, 56.3, 58.6, 60.9, 63.2, 65.5]) sheet(p, list, [u, u + 1.1, -46.9, -45.2], 0.12, 'sky#75858a', ZINC_DARK, 2, 2, 0.06);
    // glazed frames on the corner blocks
    for (const [u, v] of [[-78, 8], [77.5, 7.5], [77, -49]] as Pt2[]) {
      const y = roofAt(list, u, v);
      p.box(ZINC, u - 2.1, u + 2.1, y - 0.6, y + 0.45, v - 2.1, v + 2.1, true);
      p.box('sky#9fb4bb', u - 1.85, u + 1.85, y + 0.45, y + 0.5, v - 1.85, v + 1.85, true);
      for (let i = -1; i < 2; i++) p.box(ZINC, u - 1.9, u + 1.9, y + 0.5, y + 0.55, v + i * 0.9 - 0.04, v + i * 0.9 + 0.04, true);
    }
    // blue glass pyramid beside the rear left corner
    const y = roofAt(list, -74.5, -38.5) + 0.2;
    p.box(ZINC_DARK, -76.3, -72.7, y - 1.4, y, -40.3, -36.7, true);
    p.lathe('sky#5f86a4', [[2.4, y], [0, y + 1.9]], -74.5, -38.5, 4, Math.PI / 4, Math.PI * 2.25);
    // cooling units in the channel behind the dome, white cabinets beside them
    for (const u of [-8.5, -5.5, -2.5, 0.5, 3.4]) p.plant(u, -34, roofAt(list, u, -34), 2.6, 2.2, 0, 2, 2, 1.4);
    for (let i = 0; i < 4; i++) p.box('#e3e4e0', 4.4 + i * 2, 6 + i * 2, 32, 33.9, -40.8, -37, true);
    for (let i = 0; i < 6; i++) p.plant(4.2, -19 - i * 2, roofAt(list, 4.2, -19 - i * 2) - 0.2, 1.8, 1.8, 0, 1, 1, 1.5);
  } else {
    for (const [u0, u1, v0, v1] of [
      [-68, -61, -1, 3], [-60.5, -49, -1, 3], [-48, -40.5, -1, 3], [-38, -23, -1, 3], [30, 54.5, -1, 3], [55.5, 67, -1, 3], [-66, -46, -46, -41], [-44.5, -22, -46, -41], [18.5, 44, -46, -41], [46, 66.5, -46, -41],
      [-47, -24.5, -35.8, -34], [26.5, 32, -35.8, -34], [36, 59.5, -35.8, -34], [-79, -75, -39, -34], [-79, -75, -28, -14.5], [-79, -75, -8, -1], [74.5, 78.5, -40, -34], [74.5, 78.5, -27, -13.5], [74.5, 78.5, -8.3, -1.8], [-69.6, -68.2, -31, -9], [67.2, 68.8, -30, -11.5],
    ] as Box[]) sheet(p, list, [u0, u1, v0, v1], 0.16, solar, '#5d6b78', 1.05, 1.75, 0.045);
    // raised walkways along the ridges and the glass strip over the halls towards the courts
    for (const [u0, u1, v] of [[-70, -15.5, -3.1], [15.5, 70, -3.1], [-70, -15.5, -36.9], [15.5, 70, -36.9]]) {
      const y = roofAt(list, (u0 + u1) / 2, v);
      p.box('#e6e5dd', u0, u1, y - 0.4, y + 0.42, v - 0.62, v + 0.62, true);
      p.box(ZINC, u0 - 0.05, u1 + 0.05, y + 0.42, y + 0.5, v - 0.72, v + 0.72, true);
    }
    for (const u of [-72.1, 72.1]) { const y = roofAt(list, u, -20); p.box('#e6e5dd', u - 0.62, u + 0.62, y - 0.4, y + 0.42, -34, -6, true); }
    for (const [a, b] of [[-63, -16.5], [16.5, 63]]) for (let i = 0; i < 6; i++) sheet(p, list, [a + (i * (b - a)) / 6 + 0.4, a + ((i + 1) * (b - a)) / 6 - 0.4, -8.2, -5.6], 0.2, glass, ZINC, 1.05, 1.3);
    // chimney with scrolls behind the dome
    const y = roofAt(list, 0, -34);
    p.box('#cfc5ae', -1.5, 1.5, y - 1, y + 2.2, -34.6, -33.4, true);
    p.box(ZINC, -1.7, 1.7, y + 2.2, y + 2.4, -34.8, -33.2, true);
    for (const k of [-1, 1]) p.box('#cfc5ae', k * 1.95 - 0.4, k * 1.95 + 0.4, y - 1, y + 0.9, -34.4, -33.6, true);
  }
  // small vents and flues, uneven like on the photo
  for (let i = 0; i < 46; i++) {
    const u = (hash(i, 3) - 0.5) * 150;
    const v = i % 2 ? -7.6 + hash(i, 5) * 1.2 : -33.6 + hash(i, 7) * 1.4;
    if (Math.abs(u) < 17) continue;
    vent(p, list, u, v, 0.4 + hash(i, 9) * 0.5, 0.4 + hash(i, 11) * 0.4, 0.5 + hash(i, 13) * 0.6, hash(i, 15) > 0.4 ? '#d8d2c2' : ZINC, ZINC_DARK);
  }
}
