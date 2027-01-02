// Reconstruct closed cross-sections of the drawn piers and columns.
// Welding tolerance covers the precision of float32 city coordinates.
// Never join the ends of an open line to make it a solid.
function contours(lines, x, z) {
  const vertices = new Map();
  const weld = (x, z) => {
    const a = Math.round(x * 1000),
      b = Math.round(z * 1000);
    for (let i = a - 1; i <= a + 1; i++)
      for (let j = b - 1; j <= b + 1; j++) {
        const v = vertices.get(i * 1e7 + j);
        if (v && ((i === a && j === b) || Math.hypot(v.x - x, v.z - z) < 0.001)) return v;
      }
    const v = { x, z, links: new Set(), seen: new Set() };
    vertices.set(a * 1e7 + b, v);
    return v;
  };
  for (const [a, b, c, d] of lines) {
    const u = weld(a, b),
      v = weld(c, d);
    if (u === v) continue;
    u.links.add(v);
    v.links.add(u);
  }
  for (const u of vertices.values()) {
    const angle = (v) => Math.atan2(v.z - u.z, v.x - u.x);
    u.arcs = [...u.links].sort((a, b) => angle(a) - angle(b));
  }
  let best,
    area = Infinity;
  for (const start of vertices.values())
    for (const next of start.arcs) {
      let u = start,
        v = next,
        inside = false,
        size = 0;
      const path = [];
      while (!u.seen.has(v)) {
        u.seen.add(v);
        path.push(u);
        if (v.z > z !== u.z > z && x < u.x + ((z - u.z) * (v.x - u.x)) / (v.z - u.z)) inside = !inside;
        size += (u.x - x) * (v.z - z) - (v.x - x) * (u.z - z);
        const i = v.arcs.indexOf(u);
        [u, v] = [v, v.arcs[(i + v.arcs.length - 1) % v.arcs.length]];
      }
      if (inside && size > 0 && size < area && u === start && v === next) {
        best = path;
        area = size;
      }
    }
  if (!best) return;
  const ring = best.filter((u, i) => {
    const a = best[(i + best.length - 1) % best.length],
      b = best[(i + 1) % best.length];
    return Math.abs((u.x - a.x) * (b.z - a.z) - (u.z - a.z) * (b.x - a.x)) > 0.0003 * Math.hypot(b.x - a.x, b.z - a.z);
  });
  return (ring.length >= 3 ? ring : best).map((v) => [+v.x.toFixed(3), +v.z.toFixed(3)]);
}

export function sections(examples, raw) {
  if (!examples.length) return { shapes: [], open: [] };
  const slices = examples.map(() => ({ lines: [] }));
  for (const l of raw.trim().split('\n')) {
    const [k, ...s] = l.split(' ').map(Number);
    if (s.length === 1) slices[k].y = s[0];
    else slices[k].lines.push(s);
  }
  const shapes = [],
    open = [];
  for (const [i, [name, x, z]] of examples.entries()) {
    const { lines, y } = slices[i];
    const ring = contours(lines, x, z) ?? boundary(lines, x, z);
    if (!ring || ring.length < 3) {
      open.push([name, x, z]);
      continue;
    }
    const floor = +(y - 1.68).toFixed(2);
    if (
      !shapes.some(
        ([y, p]) => Math.abs(y - floor) < 0.65 && p.length === ring.length && p.every(([u, v], k) => u === ring[k][0] && v === ring[k][1]),
      )
    )
      shapes.push([floor, ring]);
  }
  return { shapes, open };
}

// Where reveals overlap, the ends of two segments need not be welded.
// Confirm enclosure in all directions. Keep the visible part only,
// never bridge a gap out to another model.
function boundary(lines, x, z) {
  const ring = [];
  for (let i = 0; i < 64; i++) {
    const a = (i * Math.PI) / 32,
      dx = Math.cos(a),
      dz = Math.sin(a);
    let distance = Infinity;
    for (const [u, v, p, q] of lines) {
      const det = (p - u) * dz - (q - v) * dx;
      if (Math.abs(det) < 1e-10) continue;
      const t = ((x - u) * dz - (z - v) * dx) / det;
      if (t < 0 || t > 1) continue;
      const r = (u + (p - u) * t - x) * dx + (v + (q - v) * t - z) * dz;
      if (r > 0 && r < distance) distance = r;
    }
    if (distance > 7) return;
    ring.push([+(x + dx * distance).toFixed(3), +(z + dz * distance).toFixed(3)]);
  }
  return ring.filter(([u, v], i) => {
    const [a, b] = ring[(i + 63) % 64],
      [c, d] = ring[(i + 1) % 64];
    return Math.abs((u - a) * (d - b) - (v - b) * (c - a)) > 0.001 * Math.hypot(c - a, d - b);
  });
}
