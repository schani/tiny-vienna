/** A periodic half-metre sample of shell limestone. The dark cores measured on
 * the west front are mostly 1–3 mm across. Heights in mm, one mm per texel.
 * Build colour and gradients from the same pits, broken shells and chisel cuts. */
export function limestone(n: number): Uint8Array {
  let seed = 73911;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const h = new Float32Array(n * n), pigment = new Float32Array(n * n);
  const at = (x: number, y: number) => (x & (n - 1)) + (y & (n - 1)) * n;
  for (let i = 0; i < h.length; ++i) h[i] = (rand() - .5) * .34;
  // The bedding contains pockets of broken shell and grit. Scatter groups
  // of grains around a moving centre, leaving dense matrix between them.
  let cx = 0, cy = 0;
  for (let j = 0; j < 13200; j++) {
    const cut = j < 160, shell = !cut && j < 1050;
    if (j % 19 === 0) { cx = rand() * n; cy = rand() * n; }
    const x = cx + 46 * (rand() - .5), y = cy + 17 * (rand() - .5);
    const angle = cut ? .86 + rand() * .16 : (rand() - .5) * (rand() < .8 ? .93 : Math.PI);
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = cut ? 4 + 8 * rand() : shell ? 1.3 + 4 * rand() ** 2 : .75 + 3.7 * rand() ** 3;
    const w = cut ? .8 : r * (.21 + .65 * rand());
    const broken = rand() - .5, bend = rand() - .5;
    const depth = cut ? -.33 : shell ? .45 : -(.35 + .5 * rand()) * Math.min(2, r);
    for (let b = Math.ceil(y - r); b <= y + r; b++) for (let a = Math.ceil(x - r); a <= x + r; a++) {
      const u = ((a - x) * c + (b - y) * s) / r, v = ((b - y) * c - (a - x) * s) / w;
      const t = v + bend * u * u;
      const d = u * u + t * t * (1 + broken * u);
      if (d >= 1) continue;
      const z = shell ? Math.max(0, 1 - Math.abs(d - .48) * 3) * Math.max(0, .65 - v + broken) : 1 - d;
      const i = at(a, b);
      h[i] += depth * z;
      pigment[i] += (shell ? .52 : depth * .64) * z;
    }
  }
  const px = new Uint8Array(n * n * 4);
  const pack = (x: number) => Math.round(127.5 * (1 + Math.max(-1, Math.min(1, x))));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = at(x, y);
    px[i * 4] = pack(h[i] * .85);
    px[i * 4 + 1] = pack((h[at(x + 1, y)] - h[at(x - 1, y)]) * .5);
    px[i * 4 + 2] = pack((h[at(x, y + 1)] - h[at(x, y - 1)]) * .5);
    px[i * 4 + 3] = pack(pigment[i] + .08 + (rand() - .5) * .41);
  }
  return px;
}
