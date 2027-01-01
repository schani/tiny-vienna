/**
 * Recover the opening, not the individual triangle, from the original
 * room-atlas coordinates. This also works on the fans above arched windows
 * and after clipping and repeated placement of a façade part. Work in the
 * builder, never by rounding a world position in a fragment shader.
 *
 * The same two floats carry a street column, a floor, a size class, and
 * continuous coordinates on the glass. Leave a whole unit between windows.
 */
export function windowAddresses() {
  // The first full-width triangle is the reliable measurement. At the top
  // of a fan a 0.1 mm position error can move the inferred sill by cm.
  let previous = -1,
    source: ArrayLike<number> | undefined,
    tile: number[] | undefined;
  let lastX = Infinity,
    lastY = Infinity,
    lastZ = Infinity,
    a = 0,
    b = 0;
  return function windowAddress(pos: ArrayLike<number>, start: number, uv: number[], put: (x: number, y: number) => void) {
    const u = uv[0] * 8,
      v = (uv[1] - 1) * (272 / 128);
    const x = (u - Math.floor(u) - 0.02) / 0.96,
      y = (v - Math.floor(v) - 0.02) / 0.96;
    const du = ((uv[2] - uv[0]) * 8) / 0.96,
      dv = ((uv[3] - uv[1]) * 272) / 128 / 0.96;
    const eu = ((uv[4] - uv[0]) * 8) / 0.96,
      ev = ((uv[5] - uv[1]) * 272) / 128 / 0.96;
    const det = du * ev - dv * eu;
    if (Math.abs(det) < 1e-9) return false;
    const basis = (i: number) => {
      const a = pos[start + i],
        b = pos[start + i + 3] - a,
        c = pos[start + i + 6] - a;
      return [(b * ev - c * dv) / det, (c * du - b * eu) / det];
    };
    const [ax, bx] = basis(0),
      [ay, by] = basis(1),
      [az, bz] = basis(2);
    const width = Math.sqrt(ax * ax + az * az);
    if (width < 0.001 || by < 0.001) return false;
    const cx = pos[start] + (0.5 - x) * ax - y * bx,
      cz = pos[start + 2] + (0.5 - x) * az - y * bz;
    const sill = pos[start + 1] + (0.5 - x) * ay - y * by;
    // A bent or vertically stretched front changes the local basis at
    // the spring line. Follow the shared vertex into the adjoining fan.
    let joined = Math.abs(cx - lastX) <= 0.125 && Math.abs(cz - lastZ) <= 0.125 && Math.abs(sill - lastY) <= 0.125;
    if (!joined && pos === source && tile) {
      for (let i = 0; i < 3 && !joined; i++)
        for (let j = 0; j < 3; j++) {
          const p = start + 3 * i,
            q = previous + 3 * j;
          if (
            pos[p] === pos[q] &&
            pos[p + 1] === pos[q + 1] &&
            pos[p + 2] === pos[q + 2] &&
            Math.abs(uv[2 * i] - tile[2 * j]) < 1e-6 &&
            Math.abs(uv[2 * i + 1] - tile[2 * j + 1]) < 1e-6
          ) {
            joined = true;
            break;
          }
        }
    }
    previous = start;
    source = pos;
    tile = uv;
    if (!joined) {
      lastX = cx;
      lastY = sill;
      lastZ = cz;
      const along = (cx * ax + cz * az) / width;
      const column = Math.round(along * 2);
      const band = Math.round(sill * 2);
      const w = Math.max(0, Math.min(7, Math.round(width / 0.25) - 2));
      const h = Math.max(0, Math.min(7, Math.round(by / 0.4) - 2));
      a = 2 * (column * 8 + w);
      b = 2 * (band * 8 + h);
    }
    put(a + x, b + y);
    put(a + x + du, b + y + dv);
    put(a + x + eu, b + y + ev);
    return true;
  };
}
