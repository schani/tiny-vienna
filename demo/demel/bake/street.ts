// Build the street opposite the glass from the same survey and facade plans
// as the city. Render off-line so the viewer never downloads that geometry.
import { readFileSync, writeFileSync } from 'node:fs';
import { drawFront, layLines } from '../../../src/geometry/fronts/build';
import { fronts } from '../../../src/geometry/fronts/streets/kohlmarkt';
import type { Pt2 } from '../../../src/types';
const city = JSON.parse(readFileSync('public/data/innere-stadt.json', 'utf8'));
const laid = (house: string) => {
  const o: Pt2[] = city.buildings.find((b: any) => b.id === house).outer;
  const n = o.length,
    reverse = o.reduce((a, p, i) => a + p[0] * o[(i + 1) % n][1] - p[1] * o[(i + 1) % n][0], 0) < 0;
  return [reverse ? [...o].reverse() : o, (e: number) => (reverse ? (2 * n - 2 - e) % n : e)] as const;
};
const demel = fronts.find((p) => p.house === 'r1535350')!;
const line = layLines(demel, ...laid(demel.house))[1];
const u = (line.b[0] - line.a[0]) / line.length,
  v = (line.b[1] - line.a[1]) / line.length;
const base = (x: number, z: number) => [
  (x - line.a[0]) * u + (z - line.a[1]) * v - 5.8,
  (z - line.a[1]) * u - (x - line.a[0]) * v,
];
const w = 3584,
  h = 1536,
  depth = new Float32Array(w * h).fill(500);
const image = Buffer.alloc(w * h * 3),
  lights = Buffer.alloc(w * h * 3);
function paint(i: number, color: number[], exposure: number, night: number[]) {
  for (let k = 0; k < 3; k++) {
    image[i * 3 + k] = Math.min(255, Math.max(0, color[k] * exposure));
    lights[i * 3 + k] = Math.min(255, Math.max(0, night[k]));
  }
}
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const height = 25 - (36 * y) / h;
    paint(
      y * w + x,
      height < 0 ? [86, 81, 77] : [178, 207, 245],
      0.97 + 0.03 * Math.sin(x * 0.013 + y * 0.002),
      [12, 15, 24],
    );
  }
for (const p of fronts) {
  const [ring, toRing] = laid(p.house);
  const lines = layLines(p, ring, toRing);
  console.log(
    p.house,
    lines.map((l) => base(...l.a).map((x) => x.toFixed(1))),
  );
  if (!lines.some((l) => base(...l.a)[1] > 3)) continue;
  const part = drawFront(p, ring, toRing);
  // The generic ground floors under upper-storey plans are outside drawFront.
  if (p.shop > 0)
    for (const l of lines)
      part.on(l.a, l.b, (q) => {
        q.box('#342923', 0, l.length, 0, p.shop, -0.65, -0.45);
        const n = Math.ceil(l.length / 3.4);
        for (let i = 0; i < n; i++) {
          const a = (l.length * i) / n,
            b = (l.length * (i + 1)) / n;
          q.box('#a49784', a, a + 0.29, 0, p.shop, -0.47, 0.12);
          q.box('shop#2e373e', a + 0.32, b - 0.04, 0.32, p.shop - 0.97, -0.46, -0.42);
          q.box('#211c19', a, b, p.shop - 0.97, p.shop - 0.26, -0.42, 0.04);
          for (let j = 1; j <= 8; j++)
            q.box(
              '#cca75b',
              a + ((b - a) * j) / 10,
              a + ((b - a) * j) / 10 + 0.15,
              p.shop - 0.73,
              p.shop - 0.53,
              0.05,
              0.09,
            );
        }
      });
  const pos = part.pos,
    light = part.light;
  for (let i = 0; i < part.tint.length; i++) {
    const project = (j: number) => {
      const [a, z] = base(pos[j], pos[j + 2]);
      return [(((a * 13) / z + 42) * w) / 84, ((25 - ((pos[j + 1] - 1.68) * 13) / z - 1.68) * h) / 36, z];
    };
    const [a, b, c] = [0, 3, 6].map((j) => project(9 * i + j));
    if (Math.min(a[2], b[2], c[2]) < 1) continue;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))),
      x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))),
      y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const e = b.map((s, j) => s - a[j]),
      f = c.map((s, j) => s - a[j]);
    const det = e[0] * f[1] - e[1] * f[0];
    if (Math.abs(det) < 0.00001) continue;
    const m = part.tint[i],
      rgb = parseInt(m.split('#')[1], 16);
    const isGlass = /sky|glass|warm|shop/.test(m) || rgb === 0x33424a;
    const color = [rgb >> 16, (rgb >> 8) & 255, rgb & 255],
      shine =
        0.72 + 0.36 * Math.min(1, Math.abs(det) / (1 + Math.abs(det) + Math.abs(e[2] * f[0] - e[0] * f[2]) * 65));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const s = ((x - a[0]) * f[1] - (y - a[1]) * f[0]) / det,
          t = (e[0] * (y - a[1]) - e[1] * (x - a[0])) / det;
        if (s < 0 || t < 0 || s + t > 1) continue;
        const k = y * w + x,
          z = a[2] + s * e[2] + t * f[2];
        if (z > depth[k]) continue;
        depth[k] = z;
        const on = isGlass && (y > 850 || Math.sin(Math.floor(x / 138) * 45 + Math.floor(y / 176) * 91) > 0.51);
        paint(
          k,
          color,
          light[i] * shine * (y > 793 ? 0.68 : 1.05),
          on ? [246, 186, 109] : color.map((v) => v * 0.085),
        );
      }
  }
}
writeFileSync(process.argv[2] + '/street.rgb', image);
writeFileSync(process.argv[2] + '/lamps.rgb', lights);
process.exit(0);
