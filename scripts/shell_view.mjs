/**
 * First-hit rays on a square pinhole camera. Bin rays by projected
 * triangle and interpolate inverse depth in screen space. No culling.
 * xyz and indices are flat arrays. The eye must be clear of the object.
 * Mask from the bottom left: 0 exterior, 1 front, 2 back, 3 through.
 * A through region may be intentional (arms, spokes, open arches).
 */
export function shellView(xyz, indices, eye, target, { size = 160, fov = 50 } = {}) {
  const norm = ([x, y, z]) => {
    const d = Math.hypot(x, y, z);
    if (!d) throw Error('Invalid shell camera');
    return [x / d, y / d, z / d];
  };
  const [fx, fy, fz] = norm(target.map((t, i) => t - eye[i]));
  const [rx, , rz] = fx || fz ? norm([-fz, 0, fx]) : [1, 0, 0];
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const focal = size / (2 * Math.tan(fov * Math.PI / 360)), center = (size - 1) / 2;
  const p = new Float64Array(xyz.length);
  for (let i = 0; i < xyz.length; i += 3) {
    const x = xyz[i] - eye[0], y = xyz[i + 1] - eye[1], z = xyz[i + 2] - eye[2];
    const depth = x * fx + y * fy + z * fz;
    if (depth <= 0) continue;
    p[i] = center + focal * (x * rx + z * rz) / depth;
    p[i + 1] = center + focal * (x * ux + y * uy + z * uz) / depth;
    p[i + 2] = 1 / depth;
  }
  const mask = new Uint8Array(size * size), depth = new Float64Array(mask.length);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
    if (!p[a + 2] || !p[b + 2] || !p[c + 2]) continue;
    const ax = p[a], ay = p[a + 1], bx = p[b], by = p[b + 1], cx = p[c], cy = p[c + 1];
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), x1 = Math.min(size - 1, Math.floor(Math.max(ax, bx, cx)));
    if (x0 > x1) continue;
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))), y1 = Math.min(size - 1, Math.floor(Math.max(ay, by, cy)));
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (y0 > y1 || Math.abs(area) < 1e-10) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const u = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / area;
      const v = ((y - ay) * (bx - ax) - (x - ax) * (by - ay)) / area;
      if (u < -1e-9 || v < -1e-9 || u + v > 1 + 1e-9) continue;
      const d = p[a + 2] * (1 - u - v) + p[b + 2] * u + p[c + 2] * v;
      const k = y * size + x;
      if (d > depth[k] + 1e-10 || (area > 0 && Math.abs(d - depth[k]) <= 1e-10)) {
        depth[k] = d;
        mask[k] = area > 0 ? 1 : 2;
      }
    }
  }

  const queue = new Uint32Array(mask.length);
  let pixels = 0, back = 0, holes = 0, largest = 0;
  for (let k = 0; k < mask.length; k++) {
    if (mask[k] === 1 || mask[k] === 2) {
      pixels++;
      if (mask[k] === 2) back++;
    } else if (!mask[k]) {
      let open = false, n = 0;
      const visit = i => { if (!mask[i]) { mask[i] = 4; queue[n++] = i; } };
      visit(k);
      for (let j = 0; j < n; j++) {
        const i = queue[j], x = i % size;
        if (!x || x === size - 1 || i < size || i >= mask.length - size) open = true;
        if (x) visit(i - 1);
        if (x + 1 < size) visit(i + 1);
        if (i >= size) visit(i - size);
        if (i + size < mask.length) visit(i + size);
      }
      if (!open) {
        for (let j = 0; j < n; j++) mask[queue[j]] = 3;
        holes += n;
        largest = Math.max(largest, n);
      }
    }
  }
  for (let i = 0; i < mask.length; i++) if (mask[i] === 4) mask[i] = 0;
  return { pixels, back, holes, largest, mask };
}
