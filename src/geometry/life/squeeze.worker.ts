/** Unpacks a picture and squeezes it into the blocks graphics cards read (BC1, BC3 where it has gaps), with all smaller versions. */

export interface Ask { url: string; /** width and height of one picture; they lie side by side in the file */ side: number; many: number; gaps: boolean; blocks: boolean }
export interface Answer { url: string; /** [picture][size] */ sizes: Uint8Array[][]; error?: string }

/** half as wide and high; colours by how much of them is there */
function half(a: Uint8ClampedArray, n: number): Uint8ClampedArray {
  const m = n >> 1, o = new Uint8ClampedArray(m * m * 4);
  for (let y = 0; y < m; y++)
    for (let x = 0; x < m; x++) {
      const i = (y * 2 * n + x * 2) * 4, at = [i, i + 4, i + n * 4, i + n * 4 + 4], k = (y * m + x) * 4;
      let r = 0, g = 0, b = 0, w = 0, s = 0;
      for (const p of at) {
        const q = a[p + 3] + 0.5;
        r += a[p] * a[p] * q;
        g += a[p + 1] * a[p + 1] * q;
        b += a[p + 2] * a[p + 2] * q;
        w += q;
        s += a[p + 3];
      }
      o[k] = Math.sqrt(r / w);
      o[k + 1] = Math.sqrt(g / w);
      o[k + 2] = Math.sqrt(b / w);
      o[k + 3] = s / 4;
    }
  return o;
}

const px = new Float32Array(48);
function squeeze(a: Uint8ClampedArray, n: number, gaps: boolean): Uint8Array {
  const w = Math.max(1, (n + 3) >> 2), size = gaps ? 16 : 8, out = new Uint8Array(w * w * size), view = new DataView(out.buffer);
  for (let by = 0; by < w; by++)
    for (let bx = 0; bx < w; bx++) {
      let at = (by * w + bx) * size, mr = 0, mg = 0, mb = 0, lo = 255, hi = 0;
      const where = (k: number) => (Math.min(n - 1, by * 4 + (k >> 2)) * n + Math.min(n - 1, bx * 4 + (k & 3))) * 4;
      for (let k = 0; k < 16; k++) {
        const i = where(k);
        mr += px[k * 3] = a[i];
        mg += px[k * 3 + 1] = a[i + 1];
        mb += px[k * 3 + 2] = a[i + 2];
        lo = Math.min(lo, a[i + 3]);
        hi = Math.max(hi, a[i + 3]);
      }
      if (gaps) {
        out[at] = hi;
        out[at + 1] = lo;
        let bits = 0, have = 0, o = at + 2;
        for (let k = 0; k < 16; k++) {
          const t = hi > lo ? Math.round(((hi - a[where(k) + 3]) / (hi - lo)) * 7) : 0;
          bits |= (t === 0 ? 0 : t === 7 ? 1 : t + 1) << have;
          have += 3;
          while (have >= 8) {
            out[o++] = bits & 255;
            bits >>= 8;
            have -= 8;
          }
        }
        at += 8;
      }
      mr /= 16; mg /= 16; mb /= 16;
      // the way the colours spread
      let xx = 0, xy = 0, xz = 0, yy = 0, yz = 0, zz = 0;
      for (let k = 0; k < 16; k++) {
        const r = px[k * 3] - mr, g = px[k * 3 + 1] - mg, b = px[k * 3 + 2] - mb;
        xx += r * r; xy += r * g; xz += r * b; yy += g * g; yz += g * b; zz += b * b;
      }
      let vx = 1, vy = 1.2, vz = 0.9;
      for (let t = 0; t < 4; t++) {
        const x = vx * xx + vy * xy + vz * xz, y = vx * xy + vy * yy + vz * yz, z = vx * xz + vy * yz + vz * zz, l = Math.hypot(x, y, z) || 1;
        vx = x / l; vy = y / l; vz = z / l;
      }
      let d0 = 1e9, d1 = -1e9;
      for (let k = 0; k < 16; k++) {
        const d = (px[k * 3] - mr) * vx + (px[k * 3 + 1] - mg) * vy + (px[k * 3 + 2] - mb) * vz;
        d0 = Math.min(d0, d); d1 = Math.max(d1, d);
      }
      const inset = (d1 - d0) / 24;
      const pack = (d: number) => {
        const q = (v: number, m: number) => Math.max(0, Math.min(m, Math.round((v / 255) * m)));
        return (q(mr + vx * d, 31) << 11) | (q(mg + vy * d, 63) << 5) | q(mb + vz * d, 31);
      };
      let c0 = pack(d1 - inset), c1 = pack(d0 + inset);
      if (c0 < c1) [c0, c1] = [c1, c0];
      view.setUint16(at, c0, true);
      view.setUint16(at + 2, c1, true);
      if (c0 === c1) continue;
      const un = (c: number) => [((c >> 11) * 255) / 31, (((c >> 5) & 63) * 255) / 63, ((c & 31) * 255) / 31];
      const e0 = un(c0), e1 = un(c1), dx = e1[0] - e0[0], dy = e1[1] - e0[1], dz = e1[2] - e0[2], l = dx * dx + dy * dy + dz * dz;
      let bits = 0;
      for (let k = 15; k >= 0; k--) {
        const t = Math.max(0, Math.min(3, Math.round((((px[k * 3] - e0[0]) * dx + (px[k * 3 + 1] - e0[1]) * dy + (px[k * 3 + 2] - e0[2]) * dz) / l) * 3)));
        bits = (bits << 2) | (t === 0 ? 0 : t === 3 ? 1 : t + 1);
      }
      view.setInt32(at + 4, bits, true);
    }
  return out;
}

self.onmessage = async ({ data: q }: MessageEvent<Ask>) => {
  try {
    const r = await fetch(q.url);
    if (!r.ok) throw new Error(`${r.status} for ${q.url}`);
    const map = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const sizes: Uint8Array[][] = [];
    for (let i = 0; i < q.many; i++) {
      const c = new OffscreenCanvas(q.side, q.side), x = c.getContext('2d', { willReadFrequently: true })!;
      const s = map.height;
      x.drawImage(map, i * s, 0, s, s, 0, 0, q.side, q.side);
      let a = x.getImageData(0, 0, q.side, q.side).data as Uint8ClampedArray;
      const row: Uint8Array[] = [];
      for (let n = q.side; ; n >>= 1) {
        row.push(q.blocks ? squeeze(a, n, q.gaps) : new Uint8Array(a));
        if (n === 1) break;
        a = half(a, n);
      }
      sizes.push(row);
    }
    map.close();
    self.postMessage({ url: q.url, sizes } satisfies Answer, { transfer: sizes.flat().map((s) => s.buffer) });
  } catch (e) {
    self.postMessage({ url: q.url, sizes: [], error: String(e) } satisfies Answer);
  }
};
