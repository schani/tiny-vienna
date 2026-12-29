import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { leaf as blade, mask } from '../../heroes/ringOrnament';

/** Sparing versions of ornament that comes back hundreds of times along 450 metres of front. All of it faces +z. */

/** rolled-up band round (x, y); s = 1 opens to the right */
export function curl(p: Part, m: Mat, x: number, y: number, z: number, r: number, s: 1 | -1, d: number, turns = 1.35) {
  const n = r > 0.17 ? 12 : 8;
  const at = (i: number, k: number): Pt2 => {
    const a = Math.PI / 2 - s * (i / n) * turns * 2 * Math.PI;
    const q = r * (1 - (i / n) * 0.8) * k;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  };
  p.detail(Math.min(0.16, r), () => p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [a, b, c, e] = [at(i, 1), at(i + 1, 1), at(i + 1, 0.6), at(i, 0.6)];
      if (s > 0) {
        p.quad(m, [...a, z + d], [...e, z + d * 0.8], [...c, z + d * 0.8], [...b, z + d]);
        p.quad(m, [...a, z], [...a, z + d], [...b, z + d], [...b, z], 0.92);
      } else {
        p.quad(m, [...a, z + d], [...b, z + d], [...c, z + d * 0.8], [...e, z + d * 0.8]);
        p.quad(m, [...a, z + d], [...a, z], [...b, z], [...b, z + d], 0.92);
      }
    }
    for (let i = 0; i < 7; i++) {
      const [u, v] = [(i / 7) * 2 * Math.PI, ((i + 1) / 7) * 2 * Math.PI];
      p.tri(m, [x, y, z + d * 1.15], [x + Math.cos(u) * r * 0.9, y + Math.sin(u) * r * 0.9, z + d * 0.25], [x + Math.cos(v) * r * 0.9, y + Math.sin(v) * r * 0.9, z + d * 0.25], 0.9);
    }
  }));
}

/** raised bead */
export function bead(p: Part, m: Mat, x: number, y: number, z: number, rx: number, ry = rx, d = rx) {
  p.detail(Math.min(0.16, rx * 2), () => p.curve(() => {
    for (let i = 0; i < 6; i++) {
      const at = (k: number, f: number, h: number): V3 => [x + Math.cos((k / 6) * 2 * Math.PI) * rx * f, y + Math.sin((k / 6) * 2 * Math.PI) * ry * f, z + d * h];
      p.quad(m, at(i, 1, 0), at(i + 1, 1, 0), at(i + 1, 0.6, 0.75), at(i, 0.6, 0.75));
      p.tri(m, [x, y, z + d], at(i, 0.6, 0.75), at(i + 1, 0.6, 0.75));
    }
  }));
}

/** running scrolls between x0 and x1 */
export function surf(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number) {
  const h = y1 - y0;
  const n = Math.max(1, Math.round((x1 - x0) / (h * 1.35)));
  const w = (x1 - x0) / n;
  p.detail(0.1, () => {
    for (let i = 0; i < n; i++) {
      const [x, y, r] = [x0 + (i + 0.62) * w, y0 + h * 0.54, h * 0.36];
      const line: Pt2[] = [[x0 + (i + 0.02) * w, y0 + h * 0.08], [x0 + (i + 0.2) * w, y0 + h * 0.3]];
      for (let k = 0; k < 9; k++) { const [a, q] = [Math.PI * (0.95 - k * 0.2), r * (1 - Math.max(0, k - 3) * 0.12)]; line.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
      for (let k = 0; k + 1 < line.length; k++) {
        const [a, b] = [line[k], line[k + 1]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const [u, v] = [(-(b[1] - a[1]) / l) * h * 0.075, ((b[0] - a[0]) / l) * h * 0.075];
        p.quad(m, [a[0] - u, a[1] - v, z + d], [b[0] - u, b[1] - v, z + d], [b[0] + u, b[1] + v, z + d], [a[0] + u, a[1] + v, z + d]);
      }
      p.quad(m, [line[0][0], y0, z + d * 0.4], [line[0][0] + w, y0, z + d * 0.4], [line[0][0] + w * 0.9, y0 + h * 0.22, z + d * 0.4], [line[1][0], y0 + h * 0.3, z + d * 0.4], 0.95);
    }
  });
}

/** flat round plate */
export function plate(p: Part, m: Mat, x: number, y: number, r: number, z: number, n = 14) {
  for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI]; p.tri(m, [x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z]); }
}

/** laurel ring with uneven leaves */
export function laurel(p: Part, m: Mat, x: number, y: number, z: number, r: number, t: number, n = Math.max(12, Math.round((r * 6.3) / (t * 2.6)))) {
  const cut = (i: number, k: number): V3 => {
    const a = (i / n) * 2 * Math.PI;
    const q = t * (i % 2 ? 1.12 : 0.85);
    const [o, h] = [[-1, 0], [-0.55, 0.8], [0.55, 0.8], [1, 0]][k];
    return [x + Math.cos(a) * (r + o * q), y + Math.sin(a) * (r + o * q), z + h * q];
  };
  p.detail(Math.min(0.16, t * 2), () => {
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) p.quad(m, cut(i, k), cut(i, k + 1), cut((i + 1) % n, k + 1), cut((i + 1) % n, k), 0.92 + 0.12 * ((i + k) % 2));
  });
}

/** two curled tendrils beside an upright palmette */
export function spray(p: Part, m: Mat, x: number, y: number, w: number, h: number, z: number) {
  p.detail(0.12, () => {
    for (let i = -2; i <= 2; i++) blade(p, m, [x + i * h * 0.05, y - h * 0.4], [x + i * h * 0.27, y + h * (0.5 - Math.abs(i) * 0.14)], 0.42, z, 0.06, i * 0.1, true);
    for (const s of [-1, 1] as const) {
      const o: Pt2[] = [[0.1, -0.36], [0.24, -0.42], [0.4, -0.1], [0.36, 0.26], [0.24, 0.3], [0.17, 0.12], [0.24, 0]];
      for (let k = 0; k + 1 < o.length; k++) {
        const [a, b] = [o[k], o[k + 1]].map(([u, v]): Pt2 => [x + s * u * w, y + v * h]);
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const t = h * 0.055 * (1 - k * 0.06);
        const [u, v] = [(-(b[1] - a[1]) / l) * t, ((b[0] - a[0]) / l) * t];
        const [e, f, c]: V3[] = [[a[0] - u, a[1] - v, z], [b[0] - u, b[1] - v, z], [(b[0]), b[1], z + 0.05]];
        const g: V3 = [a[0], a[1], z + 0.05];
        p.quad(m, e, f, c, g, 0.94);
        p.quad(m, g, c, [b[0] + u, b[1] + v, z], [a[0] + u, a[1] + v, z], 1.03);
      }
      blade(p, m, [x + s * w * 0.4, y - h * 0.1], [x + s * w * 0.52, y - h * 0.42], 0.4, z, 0.05, 0, true);
      blade(p, m, [x + s * w * 0.4, y + h * 0.05], [x + s * w * 0.54, y + h * 0.36], 0.4, z, 0.05, 0, true);
    }
  });
}

/** balustrade of turned posts, thinner drawn than the kit's: half round in front, flat behind */
export function rail(p: Part, m: Mat, x0: number, x1: number, y0: number, h: number, z: number, step = 0.36, d = 0.26, near = false) {
  const n = Math.max(2, Math.round((x1 - x0) / step));
  p.box(m, x0, x1, y0, y0 + h * 0.15, z - d / 2, z + d / 2, true);
  p.box(m, x0, x1, y0 + h * 0.83, y0 + h, z - d / 2 - 0.05, z + d / 2 + 0.05, true);
  const [a, b, r] = [y0 + h * 0.15, y0 + h * 0.83, Math.min(0.17, step * 0.38)];
  const shape: Pt2[] = near
    ? [[0.8, 0], [0.8, 0.07], [0.5, 0.11], [1, 0.34], [0.72, 0.6], [0.42, 0.86], [0.75, 0.92], [0.75, 1]]
    : [[0.62, 0], [1, 0.32], [0.44, 0.85], [0.78, 1]];
  const seg = near ? 6 : 3;
  p.detail(0.16, () => {
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      p.curve(() => {
        const at = (k: number, j: number): V3 => { const t = (k / seg - 0.5) * Math.PI * 1.1; return [x + Math.sin(t) * r * shape[j][0], a + (b - a) * shape[j][1], z + Math.cos(t) * r * shape[j][0]]; };
        for (let j = 0; j + 1 < shape.length; j++) for (let k = 0; k < seg; k++) p.quad(m, at(k, j), at(k + 1, j), at(k + 1, j + 1), at(k, j + 1));
      });
      p.quad(m, [x + r * 0.7, a, z], [x - r * 0.7, a, z], [x - r * 0.7, b, z], [x + r * 0.7, b, z], 0.8);
    }
  });
}

/** small blocks in a row, three visible faces and the soffit */
export function teeth(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, step: number, w: number) {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  p.detail(Math.min(w, y1 - y0, 0.16), () => {
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      const [a, b] = [x - w / 2, x + w / 2];
      p.flat(m, a, b, y0, y1, z1);
      p.quad(m, [b, y0, z1], [b, y0, z0], [b, y1, z0], [b, y1, z1], 0.9);
      p.quad(m, [a, y0, z0], [a, y0, z1], [a, y1, z1], [a, y1, z0], 0.9);
      p.quad(m, [a, y0, z0], [b, y0, z0], [b, y0, z1], [a, y0, z1], 0.85);
    }
  });
}

/** surface of revolution with exactly `seg` sides, shaded round; the kit's own turns finer than repeated shafts need */
export function spin(p: Part, m: Mat, profile: Pt2[], x: number, z: number, seg: number, half = 0) {
  const [a0, a1] = half ? [-half, half] : [0, 2 * Math.PI];
  const at = (k: number, [r, y]: Pt2): V3 => { const a = a0 + ((a1 - a0) * k) / seg; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
  p.curve(() => { for (let j = 0; j + 1 < profile.length; j++) for (let k = 0; k < seg; k++) p.quad(m, at(k, profile[j]), at(k + 1, profile[j]), at(k + 1, profile[j + 1]), at(k, profile[j + 1])); });
}

const heads = new Map<string, Part>();
/** head with full hair, h high, modelled once and put down again */
export function head(p: Part, m: Mat, x: number, y: number, z: number, h: number, beard = false) {
  const k = `${m}${beard}`;
  let q = heads.get(k);
  if (!q) heads.set(k, (q = new Part())) && q.curve(() => mask(q!, m, 0, 0, 0, 0.36, beard));
  p.add(q, x, y, z, 0, h / 0.36);
}

/** garland between two points */
export function drape(p: Part, m: Mat, x0: number, x1: number, y: number, z: number, drop: number, r: number, n = 8) {
  if (x1 < x0) [x0, x1] = [x1, x0];
  const at = (i: number, k: number): V3 => {
    const t = i / n;
    const q = r * (0.35 + 0.65 * Math.sin(Math.PI * t)) * (i % 2 ? 1.15 : 0.88);
    const a = (k / 3) * Math.PI;
    return [x0 + (x1 - x0) * t, y - drop * 4 * t * (1 - t) - Math.cos(a) * q, z + Math.sin(a) * q];
  };
  p.detail(Math.min(0.16, r * 2), () => { for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) p.quad(m, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), 0.9 + 0.14 * ((i + k) % 2)); });
}

/** moulding bent round an arch: [radius, height over the wall][] from the inner edge outwards */
export function bow(p: Part, m: Mat, x: number, y: number, profile: Pt2[], z = 0, n = 12, a0 = 0, a1 = Math.PI) {
  const at = (i: number, [r, h]: Pt2): V3 => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + h]; };
  p.curve(() => { for (let k = 0; k + 1 < profile.length; k++) for (let i = 0; i < n; i++) p.quad(m, at(i, profile[k]), at(i, profile[k + 1]), at(i + 1, profile[k + 1]), at(i + 1, profile[k])); });
}

/** keystone bracket: rolled front, both cheeks and a small slab on top */
export function bracket(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, d: number, w: number) {
  const h = y1 - y0;
  const o: Pt2[] = [[0.42, 0], [0.55, 0.12], [0.5, 0.32], [0.55, 0.55], [0.85, 0.78], [0.95, 0.92]].map(([a, b]): Pt2 => [z + a * d, y0 + b * h]);
  const half = (y: number) => (w / 2) * (0.82 + (0.18 * (y - y0)) / h);
  p.curve(() => { for (let i = 0; i + 1 < o.length; i++) { const [[c, u], [e, v]] = [o[i], o[i + 1]]; p.quad(m, [x - half(u), u, c], [x + half(u), u, c], [x + half(v), v, e], [x - half(v), v, e]); } });
  for (const s of [-1, 1]) for (let i = 0; i + 1 < o.length; i++) {
    const [[c, u], [e, v]] = [o[i], o[i + 1]];
    const f: V3[] = [[x + s * half(u), u, c], [x + s * half(u), u, z], [x + s * half(v), v, z], [x + s * half(v), v, e]];
    if (s > 0) p.quad(m, f[0], f[1], f[2], f[3], 0.92); else p.quad(m, f[1], f[0], f[3], f[2], 0.92);
  }
  p.quad(m, [x - half(y0), y0, z], [x + half(y0), y0, z], [x + half(y0), y0, o[0][0]], [x - half(y0), y0, o[0][0]], 0.8);
  p.box(m, x - w * 0.6, x + w * 0.6, y1 - 0.08 * h, y1 + 0.03, z, z + d + 0.05);
}
