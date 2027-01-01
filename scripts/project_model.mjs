import { deflateSync } from 'node:zlib';
// Shared perspective rasterizer for the door and wall checks. Depth is reciprocal.
const NEAR = 0.1;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
export function png(W, H, rgb) {
  const lines = Buffer.alloc((W * 3 + 1) * H), chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); }, h = Buffer.alloc(13);
  for (let y = 0; y < H; y++) rgb.copy(lines, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
  h.writeUInt32BE(W, 0), h.writeUInt32BE(H, 4), (h[8] = 8), (h[9] = 2);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(lines)), chunk('IEND', Buffer.alloc(0))]);
}
export function project(m, from, to, W, H, fov) {
  const F = unit(sub(to, from)), X = unit(cross(F, [0, 1, 0])), Y = cross(X, F), f = H / 2 / Math.tan((fov * Math.PI) / 360), { n, pos, both } = m;
  const front = new Float32Array(W * H).fill(-1e-9), back = new Float32Array(W * H).fill(-1e-9), id = new Int32Array(W * H).fill(-1);
  // nearness 1/q is linear across the picture
  const P = new Float64Array(12), Q = new Float64Array(9);
  const fill = (a, b, c, i) => {
    const [ax, ay, aw, bx, by, bw, cx, cy, cw] = [P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2]], A = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(A) < 1e-9) return;
    // of the neighbours only what faces the camera, which may well stand in one
    if (A > 0 && i >= m.own) return;
    const into = A < 0 || both[i] ? front : back, mark = into === front;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5, u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / A, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / A, w = 1 - u - v;
      if (u < 0 || v < 0 || w < 0) continue;
      const near = u * aw + v * bw + w * cw, k = y * W + x;
      if (near > into[k]) { into[k] = near; if (mark) id[k] = i; }
    }
  };
  for (let i = 0; i < n; i++) {
    let hid = 0;
    for (let v = 0; v < 3; v++) { const o = i * 9 + v * 3, dx = pos[o] - from[0], dy = pos[o + 1] - from[1], dz = pos[o + 2] - from[2]; (Q[v * 3] = dx * X[0] + dy * X[1] + dz * X[2]), (Q[v * 3 + 1] = dx * Y[0] + dy * Y[1] + dz * Y[2]), (Q[v * 3 + 2] = dx * F[0] + dy * F[1] + dz * F[2]); if (Q[v * 3 + 2] < NEAR) hid++; }
    if (hid === 3) continue;
    let k = 0;
    const put = (x, y, q) => { (P[k] = W / 2 + (x * f) / q), (P[k + 1] = H / 2 - (y * f) / q), (P[k + 2] = 1 / q), (k += 3); };
    for (let v = 0; v < 9; v += 3) {
      const w = (v + 3) % 9, a = Q[v + 2], b = Q[w + 2];
      if (a >= NEAR) put(Q[v], Q[v + 1], a);
      if (hid && a >= NEAR !== b >= NEAR) { const t = (NEAR - a) / (b - a); put(Q[v] + (Q[w] - Q[v]) * t, Q[v + 1] + (Q[w + 1] - Q[v + 1]) * t, NEAR); }
    }
    fill(0, 3, 6, i);
    if (k > 9) fill(0, 6, 9, i);
  }
  return { front, back, id, f, F, X, Y };
}
