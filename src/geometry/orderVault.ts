import { Part, type V3 } from './heroes/iconicKit';

// At a groin the two barrels share a diagonal. Generate both from the
// same section so the plaster meets exactly, even in an oblong bay.
export function orderVault(p: Part, r: number, spring: number, rise: number, length: number, bays: number) {
  const radius = (r * r + rise * rise) / (2 * rise);
  const angle = Math.asin(r / radius), stone = '#e2dccc';
  const half = (length - 0.88) / (2 * bays);
  for (let i = 0; i < bays; i++) {
    const centre = -0.44 - (2 * i + 1) * half;
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const point = (j: number, edge: number): V3 => {
        const a = angle * j / 16, t = radius * Math.sin(a) / r;
        return [x * r * (edge === 1 ? 1 : t), spring + rise - radius * (1 - Math.cos(a)), centre + z * half * (edge === 2 ? 1 : t)];
      };
      for (const edge of [1, 2]) p.curve(() => {
        for (let j = 0; j < 16; j++) {
          const a = point(j, 0), b = point(j, edge), c = point(j + 1, edge), d = point(j + 1, 0);
          const flip = (x === z) === (edge === 2);
          if (flip) p.tri(stone, a, c, b, 0.71);
          else p.tri(stone, a, b, c, 0.71);
          if (j < 15) {
            if (flip) p.tri(stone, a, d, c, 0.71);
            else p.tri(stone, a, c, d, 0.71);
          }
          if (edge === 1) {
            const foot = (v: V3): V3 => [v[0], spring, v[2]];
            if (x === z) p.quad(stone, b, foot(b), foot(c), c, 0.75);
            else p.quad(stone, c, foot(c), foot(b), b, 0.75);
          }
        }
      });
    }
  }
}

// Staggered rows of worn setts. The existing continuous hall floor is
// the joint bed between the bevels, also beneath the oblique thresholds.
export function orderSetts(p: Part, r: number, length: number, margin = 0.32) {
  const colors = ['#9f9588', '#958e83', '#aaa092', '#8d877f', '#9a948b'];
  const rows = Math.round((length - 2 * margin) / 0.215), w = 2 * r / 12;
  for (let j = 0; j < rows; j++) {
    const d = (length - 2 * margin) / rows, z = -margin - j * d;
    for (let i = 0; i < 12 + j % 2; i++) {
      const a = Math.max(-r, -r + (i - (j % 2) * 0.5) * w);
      const b = Math.min(r, -r + (i + 1 - (j % 2) * 0.5) * w);
      const n = Math.sin(i * 173.8 + j * 746.1 + length) * 3412.8;
      const m = colors[Math.floor((n - Math.floor(n)) * colors.length)];
      const corners = (f: number, y: number): V3[] => [[a + f, y, z - f], [b - f, y, z - f], [b - f, y, z - d + f], [a + f, y, z - d + f]];
      const top = corners(0.011, 0.239 + Math.sin(n) * 0.002), base = corners(0.002, 0.229);
      p.quad(m, top[0], top[1], top[2], top[3]);
      for (let k = 0; k < 4; k++) {
        const next = (k + 1) % 4;
        p.quad(m, base[k], base[next], top[next], top[k], 0.79);
      }
    }
  }
}

// Dressing continuous with the mitred sides at the bend on Stephansplatz.
// Damp and splashes darken the bottom courses. The worn strip follows the
// hand and hip height of a walker squeezing round each corner.
export function orderWall(p: Part, at: (t: number, y: number) => V3, length: number, spring: number, seed: number) {
  const n = Math.ceil(length / 0.71);
  const heights = [0.21, 0.33, 0.65, 0.72, 1.01, 1.36, spring];
  const light = [0.59, 0.8, 0.91, 0.8, 0.87, 0.82];
  const samples = (i: number, j: number): V3 => {
    const t = i / n, y = heights[j];
    const point = at(t, y);
    if (j === 0 || j === heights.length - 1 || !i || i === n) return point;
    const a = at(0, y), b = at(1, y);
    const d = (0.007 * Math.sin(2.1 * i + seed + j * 1.7) + (j === 2 ? 0.019 : 0)) / length;
    return [point[0] - (b[2] - a[2]) * d, y + 0.009 * Math.sin(seed + i * 1.19), point[2] + (b[0] - a[0]) * d];
  };
  for (let j = 0; j < heights.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const corner = i === 0 || i === n - 1;
      const m = j < 2 ? 'limestone#aba18e' : j === 2 ? 'limestone#bfb29e' : 'plaster#e2dbce';
      const brightness = light[j] + (j === 4 && corner ? 0.055 : 0) + 0.016 * Math.sin(i + seed);
      p.quad(m, samples(i, j), samples(i + 1, j), samples(i + 1, j + 1), samples(i, j + 1), brightness);
    }
  }
}

export function orderReveal(p: Part, r: number, spring: number, rise: number, projection: number) {
  const radius = (r * r + rise * rise) / (2 * rise);
  const start = Math.acos(Math.min(1, r / radius));
  const stone = 'limestone#cfc2aa';
  p.arc(stone, 0, spring + rise - radius, radius - 0.049, radius + 0.106, -0.28, projection, start, Math.PI - start, 34, true);
  for (const side of [-1, 1]) {
    const x = side * (r + 0.026);
    p.box(stone, x - 0.086, x + 0.086, 0.21, spring + 0.023, -0.28, projection, true);
    p.box('limestone#b9af9d', x - 0.145, x + 0.145, 0.22, 0.53, -0.28, projection + 0.044, true);
    p.box(stone, x - 0.113, x + 0.113, spring - 0.091, spring + 0.024, -0.28, projection + 0.029, true);
    for (let j = 0; j < 3; j++) {
      const u = x + 0.047 * (j - 1), y = spring - 0.09;
      p.tri('stain#958675', [u - 0.012, y, projection], [u, y - 0.21 - 0.11 * Math.sin(x + j), projection], [u + 0.012, y, projection]);
    }
  }
}
