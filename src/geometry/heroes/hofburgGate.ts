import { leaf, scroll, shell, type Strand } from './hofburgOrnament';

type P2 = [number, number];
type P3 = [number, number, number];

/** half of a frame moulding, from the wall over a shoulder to the crown */
const shoulder = (y: number, x: number, h: number, crown: number): P2[] => [
  [2.85, y], [2.6, y + 0.03], [2.32, y + 0.16], [x + 0.52, y + 0.4], [x + 0.4, h - 0.12], [x + 0.36, h], [x + 0.18, h + 0.01], [x, h],
  ...Array.from({ length: 9 }, (_, i): P2 => [Math.cos(((i + 1) / 9) * (Math.PI / 2)) * x, h + Math.sin(((i + 1) / 9) * (Math.PI / 2)) * (crown - h)]),
];
const outer = shoulder(6.75, 1.55, 7.6, 8.4);
const inner = shoulder(6.36, 1.28, 7.22, 8.03);
const sill = (x: number) => 5.65 - 0.65 * (x / 2.85) ** 2;

/** Overthrow of the Michaelertor between x -2.85 and 2.85: rinceaux in a shouldered frame, after gate-detail.jpg. */
export function overthrow(z: number): Strand[] {
  const out: Strand[] = [];
  const line = (pts: P2[], w: number, d = 0) => out.push({ pts: pts.map(([x, y]): P3 => [x, y, z + d]), r: pts.map(() => w), n: 6 });
  const whole = (half: P2[]): P2[] => [...half.slice(0, -1).map(([x, y]): P2 => [-x, y]), ...half.slice().reverse()];
  line(whole(outer), 0.075);
  line(whole(inner), 0.055);
  const along = (up: number) => Array.from({ length: 21 }, (_, i): P2 => [-2.85 + i * 0.285, sill(-2.85 + i * 0.285) + up]);
  line(along(0), 0.075);
  line(along(0.4), 0.045);
  for (const s of [-1, 1]) line([[s * 2.85, 5], [s * 2.85, 6.8]], 0.07);

  // rosettes of the lower frieze
  for (let i = -7; i <= 7; i++) {
    if (!i) continue;
    const [x, y] = [i * 0.37, sill(i * 0.37) + 0.2];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * 2 * Math.PI + 0.3;
      out.push(leaf([[x, y, z], [x + Math.cos(a) * 0.07, y + Math.sin(a) * 0.07, z + 0.02], [x + Math.cos(a) * 0.13, y + Math.sin(a) * 0.13, z]], 0.035));
    }
    line(Array.from({ length: 5 }, (_, k): P2 => [x + 0.185, y - 0.17 + k * 0.085]), 0.012);
  }
  for (const s of [-1, 1]) {
    const at = (x: number, y: number, d = 0): P3 => [s * x, y, z + d];
    /** scroll about (x, y) that grows out of (u, v), with two leaves */
    const curl = (x: number, y: number, r: number, u: number, v: number, turn: number, w = r * 0.13) => {
      const a = Math.atan2(v - y, u - x) + turn * 0.9;
      const lead = at((u + x + Math.cos(a) * r) / 2 - turn * (v - y) * 0.12, (v + y + Math.sin(a) * r) / 2 + turn * (u - x) * 0.12);
      out.push(scroll(s * x, y, z, r, s > 0 ? a : Math.PI - a, s * turn * 1.6, w, [at(u, v), lead]));
      for (const e of [1.6, 3.4]) {
        const b = a + turn * e;
        const p = (q: number, t: number): P3 => at(x + Math.cos(b + turn * t) * q, y + Math.sin(b + turn * t) * q, 0.02);
        out.push(leaf([p(r, 0), p(r * 1.22, 0.25), p(r * 1.45, 0.25)], r * 0.14));
      }
      out.push(leaf([at(x - 0.07 * r, y - 0.3 * r, 0.01), at(x, y, 0.05), at(x + 0.07 * r, y + 0.3 * r, 0.01)], r * 0.17));
    };
    // field
    curl(0.27, 7.5, 0.18, 0, 7.05, -1);
    curl(0.75, 7.1, 0.29, 0, 6.6, 1);
    curl(0.27, 6.82, 0.19, 0.02, 6.35, -1);
    curl(0.82, 6.44, 0.29, 0.1, 6.12, 1);
    curl(0.34, 6.36, 0.17, 0.62, 6.1, 1);
    curl(1.36, 6.86, 0.23, 1.02, 6.3, -1);
    curl(1.5, 6.2, 0.3, 0.95, 6.02, -1);
    curl(2.05, 6.02, 0.25, 1.6, 5.75, 1);
    curl(2.54, 5.72, 0.22, 2.1, 5.62, -1);
    curl(1.95, 6.44, 0.13, 1.72, 6.32, 1);
    curl(2.46, 6.2, 0.16, 2.24, 5.86, 1);
    curl(0.78, 7.58, 0.13, 1.05, 7.3, 1);
    curl(1.14, 7.22, 0.1, 1.05, 6.95, -1);
    // interlace between the two mouldings
    for (let i = 1; i < outer.length - 1; i += 3) {
      const [[a, b], [c, d]] = [outer[i], inner[i]];
      const [m, n] = [(a + c) / 2, (b + d) / 2];
      const [u, v] = [(a - c) * 0.42, (b - d) * 0.42];
      for (const e of [-1, 1]) {
        out.push({ pts: [at(m - v * e * 1.5 - u, n + u * e * 1.5 - v), at(m, n, 0.02), at(m + v * e * 1.5 + u, n - u * e * 1.5 + v)], r: [0.016, 0.026, 0.016], n: 5 });
        out.push(scroll(s * (m + v * e * 1.3), n - u * e * 1.3, z, 0.1, e > 0 ? 0 : Math.PI, s, 0.016));
      }
    }
    // foliage on the frame
    curl(0.27, 8.72, 0.2, 0.05, 8.42, -1);
    curl(0.7, 8.56, 0.17, 0.4, 8.42, -1);
    curl(0.42, 9.08, 0.16, 0.2, 8.8, -1);
    curl(0.14, 9.32, 0.12, 0, 9.0, -1);
    curl(1.04, 8.36, 0.12, 0.85, 8.3, -1);
    curl(1.58, 7.88, 0.2, 1.3, 8.05, 1);
    curl(1.92, 7.86, 0.15, 1.75, 7.6, -1);
    curl(2.2, 7.4, 0.21, 2.02, 7.1, -1);
    curl(2.6, 7.16, 0.19, 2.4, 6.9, -1);
    curl(2.5, 7.58, 0.11, 2.4, 7.3, -1);
    for (const [x, y, l, lean] of [[0.6, 8.8, 0.32, 0.12], [0.36, 9.28, 0.3, 0.1], [1.5, 8.08, 0.3, 0.05], [1.95, 8.02, 0.34, 0.1], [2.62, 7.68, 0.32, 0.06], [0.1, 9.45, 0.3, 0.12]])
      for (const e of [-1, 0, 1]) out.push(leaf([at(x, y), at(x + (lean + e * 0.16) * l, y + l * 0.55, 0.03), at(x + (lean + e * 0.45) * l, y + l * (e ? 0.8 : 1))], 0.035));
  }
  // crest and the mask on the sill
  out.push(...shell(0, 8.6, z + 0.04, 0.24, 7), leaf([[0, 9.35, z], [0, 9.75, z + 0.03], [0, 10.05, z]], 0.06), ...shell(0, 5.72, z + 0.08, 0.26, 5));
  for (const s of [-1, 1]) out.push(scroll(s * 0.13, 5.6, z + 0.08, 0.12, s > 0 ? Math.PI : 0, -s * 1.3, 0.035));
  return out;
}
