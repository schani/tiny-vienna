// Compress only the nearly neutral upper end of the baked stone palette.
// The lower courses are exposed to splash. Ease out above the lower third,
// including on tall pedestals with a separate figure in the same assembly.
export function stoneScale(r: number, g: number, b: number, fraction: number) {
  const low = Math.min(r, g, b);
  if (low < 165) return 1;
  const neutral = Math.min(1, Math.max(0, (45 - (Math.max(r, g, b) - low)) / 23));
  const foot = Math.min(1, Math.max(0, (0.56 - fraction) / 0.25));
  return 1 - (0.12 + 0.25 * foot) * Math.min(1, (low - 165) / 70) * neutral;
}

// Mean normal change along the incident edges measures the signed bend.
// Rain intercepted by an upward-facing facet can also wash the edge below.
// Repurpose the padding byte of the packed normals. No GPU buffer or texture
// is allocated. Ignore long diagonals across flat panels and coarse LODs.
export function weatherEdges(p: Int16Array, n: Int8Array, ix: Uint16Array | Uint32Array, scale: number) {
  const sum = new Float32Array(p.length / 4);
  // In an oriented fan the next face visits each edge in reverse.
  // Count one outgoing sample per face in the spare byte before encoding.
  for (let i = 3; i < n.length; i += 4) n[i] = 0;
  const max2 = (0.18 / scale) ** 2;
  for (let i = 0; i < ix.length; i += 3) {
    let a = ix[i + 2] * 4;
    for (let j = i; j < i + 3; j++) {
      const b = ix[j] * 4;
      const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2];
      const d2 = x * x + y * y + z * z;
      if (d2 > 0 && d2 < max2 && n[a + 3] < 127) {
        const inv = 1 / Math.sqrt(d2);
        const bend = ((n[b] - n[a]) * x + (n[b + 1] - n[a + 1]) * y + (n[b + 2] - n[a + 2]) * z) * inv;
        const rain = y > 0 && n[b + 1] > 0 ? y * inv * (7 - (p[b + 3] & 7)) * n[b + 1] * (0.52 / 6) : 0;
        sum[a / 4] += bend + rain;
        n[a + 3]++;
      }
      a = b;
    }
  }
  for (let i = 0; i < sum.length; i++)
    n[4 * i + 3] = Math.max(-127, Math.min(127, 3 * sum[i] / (n[4 * i + 3] || 1)));
}
