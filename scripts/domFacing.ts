// Thin sheets, open metalwork and leaves can legitimately show either face.
const TWO_SIDED = new Set(['cloth', 'shell cloth', 'shell stained', 'shell glass', 'shell brass', 'shell iron', 'grille', 'wreath', 'flowers']);

// A section can start inside solid furniture or pass through a cut scan.
// Keep the measured limits per kind, so a new back elsewhere cannot be
// cancelled by a smaller number on another object. No allowance on vaults,
// the arcades, reveals or shafts.
const EXISTING: Record<string, number> = {
  'shell marble': 8, altar: 161, pulpit: 10, 'high altar': 94, stalls: 44,
  tomb: 55, pew: 2, baldachin: 19, 'organ foot': 48, confessional: 2, scan: 1,
};

/** A closed cast has each oriented edge paired with its reverse. Weld
 * identical positions across cluster boundaries and hard normal seams. */
export function checkClosedCast(name: string, pos: Float32Array, index: Uint32Array) {
  const ids = new Map<string, number>(), vertex = new Uint32Array(pos.length / 3);
  for (let i = 0; i < vertex.length; i++) {
    const key = pos.subarray(3 * i, 3 * i + 3).join(',');
    if (!ids.has(key)) ids.set(key, ids.size);
    vertex[i] = ids.get(key)!;
  }
  const edges = new Map<number, number>();
  for (let i = 0; i < index.length; i += 3) for (let j = 0; j < 3; j++) {
    const a = vertex[index[i + j]], b = vertex[index[i + (j + 1) % 3]];
    if (a === b) continue;
    const key = Math.min(a, b) * ids.size + Math.max(a, b);
    const balance = (edges.get(key) ?? 0) + (a < b ? 1 : -1);
    if (balance) edges.set(key, balance);
    else edges.delete(key);
  }
  if (edges.size) throw new Error(`${name}: ${edges.size} unpaired or reversed edges`);
}

/** Look out from vertical sections down the nave, aisles and crossing, and up
 * and down from above head height. A depth buffer keeps only the first surface
 * along each ray. Assign each triangle once, even when seen from several cuts. */
export function winding(parts: number[][], labels: string[], all: boolean) {
  const origin = [-32, -1, -34], extent = [106, 31, 70], scale = 32;
  const start = [0];
  for (const p of parts) start.push(start[start.length - 1] + p.length / 9);
  const seen = new Uint8Array(start[start.length - 1] + 1);
  const scan = new Uint16Array(seen.length);
  labels.forEach((label, i) => {
    if (label.includes('/=')) scan.fill(i + 1, start[i] + 1, start[i + 1] + 1);
  });
  const hits = new Uint16Array(seen.length);
  const cuts = [[-5, 26, 51], [4], [-10.5, 0.8, 12.1]];
  for (let w = 0; w < 3; w++) {
    const u = (w + 1) % 3, v = (w + 2) % 3, width = extent[u] * scale, height = extent[v] * scale;
    const ends = cuts[w].map(at => ({
      at, depth: new Float32Array(2 * width * height).fill(Infinity), face: new Int32Array(2 * width * height),
      sliced: new Set<number>(), skipped: new Map<number, number>(),
    }));
    parts.forEach((p, i) => {
      for (let t = 0; t < p.length; t += 9) {
        if (w === 1 && scan[start[i] + 1]) {
          const a = p[t + 1], b = p[t + 4], c = p[t + 7];
          for (const { at, sliced } of ends) if (Math.min(a, b, c) < at && at < Math.max(a, b, c)) sliced.add(i);
        }
        const x = (p[t + u] - origin[u]) * scale, y = (p[t + v] - origin[v]) * scale;
        const a = (p[t + u + 3] - p[t + u]) * scale, b = (p[t + v + 3] - p[t + v]) * scale;
        const c = (p[t + u + 6] - p[t + u]) * scale, d = (p[t + v + 6] - p[t + v]) * scale;
        const det = a * d - b * c;
        if (Math.abs(det) < 1e-6) continue;
        const l = Math.max(0, Math.ceil(x + Math.min(0, a, c))), r = Math.min(width - 1, x + Math.max(0, a, c));
        const lo = Math.max(0, Math.ceil(y + Math.min(0, b, d))), hi = Math.min(height - 1, y + Math.max(0, b, d));
        for (let j = lo; j <= hi; j++) for (let k = l; k <= r; k++) {
          const s = ((k - x) * d - (j - y) * c) / det, h = ((j - y) * a - (k - x) * b) / det;
          if (s < 0 || h < 0 || s + h > 1) continue;
          const z = p[t + w] * (1 - s - h) + p[t + w + 3] * s + p[t + w + 6] * h;
          for (const { at, depth, face } of ends) {
            // The planes extend outside the sloping roof and behind the
            // walls. Only launch rays within the three aisles.
            const x = w === 0 ? at : w === 1 ? origin[0] + j / scale : origin[0] + k / scale;
            const y = w === 0 ? origin[1] + k / scale : w === 1 ? at : origin[1] + j / scale;
            const side = Math.abs((w === 0 ? origin[2] + j / scale : w === 1 ? origin[2] + k / scale : at) - 0.8);
            if (y < 1 || y > 14 || x < -30 || x > 70 || side > 15.5) continue;
            if (x < -18 && (side > 4 || y > 5) || x > 61 && side > 4) continue;
            const dist = z - at, q = k + (j + (dist < 0 ? height : 0)) * width;
            if (Math.abs(dist) >= depth[q]) continue;
            depth[q] = Math.abs(dist);
            face[q] = (dist * det > 0 ? -1 : 1) * (1 + start[i] + t / 9);
          }
        }
      }
    });
    for (const { face, depth, sliced, skipped } of ends) for (let q = 0; q < face.length; q++) {
      const f = face[q];
      if (f && depth[q] > 0.2) {
        // A section can start inside a statue (e.g. the high altar at 4 m).
        // Both rays then leave the same scan through its inner faces. Keep
        // testing a lone back face and all rays arriving from outside.
        if (w === 1 && f < 0 && scan[-f] && sliced.has(scan[-f] - 1)) {
          const opposite = face[q < width * height ? q + width * height : q - width * height];
          if (opposite < 0 && scan[-opposite] === scan[-f]) {
            const i = scan[-f] - 1;
            skipped.set(i, (skipped.get(i) ?? 0) + 1);
            continue;
          }
        }
        seen[Math.abs(f)] |= f < 0 ? 2 : 1;
        if (f < 0 && hits[-f] < 16) hits[-f]++;
      }
    }
    for (const { at, skipped } of ends) for (const [i, n] of skipped) console.log(`section ${labels[i]} y=${at}: skipped ${n} interior hits`);
  }
  const counts = new Map<string, { front: number; back: number; both: number; broad: number }>();
  parts.forEach((p, i) => {
    const key = labels[i].includes('/=') ? 'scan' : labels[i].split(/[#/]/)[0];
    const n = counts.get(key) ?? { front: 0, back: 0, both: 0, broad: 0 };
    for (let t = 0; t < p.length; t += 9) {
      const face = start[i] + t / 9 + 1;
      if (seen[face] === 1) n.front++;
      if (seen[face] === 3) n.both++;
      if (seen[face] !== 2) continue;
      n.back++;
      // Count even a single hit on structural arches and vaults. For
      // fine carving, report every hit but test patches of at least
      // 16 samples (roughly a hand across) to discount thin seams.
      if (hits[face] >= 16 || key === 'arcade' || key === 'shell plaster') n.broad++;
    }
    counts.set(key, n);
  });
  let bad = 0;
  for (const [key, n] of counts) {
    if (all) console.log(`${key}  ${n.front} front, ${n.both} both, ${n.back} back, ${n.broad} broad`);
    if (TWO_SIDED.has(key)) continue;
    const extra = n.broad - (EXISTING[key] ?? 0);
    if (extra > 0) {
      console.error(`${key}: ${extra} new exposed back faces`);
      bad += extra;
    }
  }
  console.log(`${bad} unexpected back faces`);
  return bad;
}
