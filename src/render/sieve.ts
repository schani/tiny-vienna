import * as THREE from 'three';
import type { Horizon } from './horizon';
import { RUN, WIDE, type Picked, type Runs } from './runs';

/** so many runs between two others are drawn along: one more draw costs as much */
const GAP = 1;
const clip = new THREE.Matrix4(), back = new THREE.Matrix4(), spot = new THREE.Vector3();

/** Finds for one view what of each shape shows. */
export class Sieve {
  private look = 0;
  private nextLook = 0;
  private readonly viewCache: Array<{ look: number; behindKey: string; clip: Float64Array }> = [];
  private behind: Horizon | null = null;
  private readonly eye = new THREE.Vector3();
  /** per-mesh cached horizon visibility for each run (0 untested, 1 shown, 2 hidden), keyed by Horizon.key */
  private readonly horizonCache = new WeakMap<THREE.Object3D, { key: string; state: Uint8Array }>();
  /** of the picture, their fronts inside; and as a shape sees them, with |n| cached */
  private readonly world = new Float64Array(24);
  private readonly worldAbs = new Float64Array(18);
  private readonly own = new Float64Array(24);
  private readonly ownAbs = new Float64Array(18);

  /** to be called whenever the camera may have changed */
  behold(camera: THREE.Camera, behind: Horizon | null = null): void {
    this.behind = behind;
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    const m = clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
    const behindKey = behind?.key ?? '';
    let slot: { look: number; behindKey: string; clip: Float64Array } | undefined;
    for (let i = 0; i < this.viewCache.length; i++) {
      const c = this.viewCache[i];
      if (c.behindKey !== behindKey) continue;
      let same = true;
      for (let j = 0; j < 16; j++) if (c.clip[j] !== m[j]) { same = false; break; }
      if (same) { slot = c; break; }
    }
    if (slot) {
      this.look = slot.look;
    } else {
      this.look = ++this.nextLook;
      if (this.viewCache.length < 4) {
        const arr = new Float64Array(16);
        for (let j = 0; j < 16; j++) arr[j] = m[j];
        this.viewCache.push({ look: this.look, behindKey, clip: arr });
      } else {
        const reuse = this.viewCache.shift()!;
        reuse.look = this.look;
        reuse.behindKey = behindKey;
        for (let j = 0; j < 16; j++) reuse.clip[j] = m[j];
        this.viewCache.push(reuse);
      }
    }
    const W = this.world, A = this.worldAbs;
    for (let i = 0; i < 6; i++) {
      const r = i >> 1, s = i & 1 ? -1 : 1, o = i * 4, a = i * 3;
      const x = m[3] + s * m[r], y = m[7] + s * m[4 + r], z = m[11] + s * m[8 + r], w = m[15] + s * m[12 + r];
      W[o] = x; W[o + 1] = y; W[o + 2] = z; W[o + 3] = w;
      A[a] = Math.abs(x); A[a + 1] = Math.abs(y); A[a + 2] = Math.abs(z);
    }
  }

  /** `faced`: only the fronts of its triangles are drawn */
  pick(runs: Runs, place: THREE.Matrix4, faced: boolean, mesh?: THREE.Object3D): Picked {
    const { all, first, many, from, count } = runs;
    const picked = (runs.picked ??= { look: 0, faced, counts: new Int32Array(8), offsets: new Int32Array(8), n: 0, corners: 0 });
    if (picked.look === this.look && picked.faced === faced) return picked;
    picked.look = this.look;
    picked.faced = faced;
    const e = place.elements;
    const identity = e[12] === 0 && e[13] === 0 && e[14] === 0 && e[0] === 1 && e[5] === 1 && e[10] === 1 && e[15] === 1
      && e[1] === 0 && e[2] === 0 && e[3] === 0 && e[4] === 0 && e[6] === 0 && e[7] === 0 && e[8] === 0 && e[9] === 0 && e[11] === 0;
    let P: Float64Array, A: Float64Array, ex: number, ey: number, ez: number;
    if (identity) {
      P = this.world;
      A = this.worldAbs;
      ex = this.eye.x; ey = this.eye.y; ez = this.eye.z;
    } else {
      P = this.own;
      A = this.ownAbs;
      const W = this.world;
      for (let i = 0; i < 6; i++) {
        const o = i * 4, a = i * 3;
        const x = W[o], y = W[o + 1], z = W[o + 2], w = W[o + 3];
        const px = x * e[0] + y * e[1] + z * e[2];
        const py = x * e[4] + y * e[5] + z * e[6];
        const pz = x * e[8] + y * e[9] + z * e[10];
        P[o] = px; P[o + 1] = py; P[o + 2] = pz;
        P[o + 3] = x * e[12] + y * e[13] + z * e[14] + w;
        A[a] = Math.abs(px); A[a + 1] = Math.abs(py); A[a + 2] = Math.abs(pz);
      }
      const s = spot.copy(this.eye).applyMatrix4(back.copy(place).invert());
      ex = s.x; ey = s.y; ez = s.z;
    }
    const behind = this.behind;
    let hState: Uint8Array | null = null;
    if (behind && mesh) {
      let entry = this.horizonCache.get(mesh);
      if (!entry || entry.key !== behind.key || entry.state.length !== many) {
        entry = { key: behind.key, state: entry && entry.state.length === many ? (entry.state.fill(0), entry.state) : new Uint8Array(many) };
        this.horizonCache.set(mesh, entry);
      }
      hState = entry.state;
    }
    const e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10], e12 = e[12], e13 = e[13], e14 = e[14];
    const ae0 = Math.abs(e0), ae1 = Math.abs(e1), ae2 = Math.abs(e2), ae4 = Math.abs(e4), ae5 = Math.abs(e5), ae6 = Math.abs(e6), ae8 = Math.abs(e8), ae9 = Math.abs(e9), ae10 = Math.abs(e10);
    const p0x = P[0], p0y = P[1], p0z = P[2], p0w = P[3], a0x = A[0], a0y = A[1], a0z = A[2];
    const p1x = P[4], p1y = P[5], p1z = P[6], p1w = P[7], a1x = A[3], a1y = A[4], a1z = A[5];
    const p2x = P[8], p2y = P[9], p2z = P[10], p2w = P[11], a2x = A[6], a2y = A[7], a2z = A[8];
    const p3x = P[12], p3y = P[13], p3z = P[14], p3w = P[15], a3x = A[9], a3y = A[10], a3z = A[11];
    const p4x = P[16], p4y = P[17], p4z = P[18], p4w = P[19], a4x = A[12], a4y = A[13], a4z = A[14];
    const p5x = P[20], p5y = P[21], p5z = P[22], p5w = P[23], a5x = A[15], a5y = A[16], a5z = A[17];
    let { counts, offsets } = picked, n = 0, corners = 0, last = -9;
    for (let r = 0, o = first * WIDE; r < many; r++, o += WIDE) {
      if (hState && hState[r] === 2) continue;
      const hx = (all[o + 3] - all[o]) * 0.5, hy = (all[o + 4] - all[o + 1]) * 0.5, hz = (all[o + 5] - all[o + 2]) * 0.5;
      const cx = all[o] + hx, cy = all[o + 1] + hy, cz = all[o + 2] + hz;
      if (p0x * cx + p0y * cy + p0z * cz + p0w + a0x * hx + a0y * hy + a0z * hz < 0) continue;
      if (p1x * cx + p1y * cy + p1z * cz + p1w + a1x * hx + a1y * hy + a1z * hz < 0) continue;
      if (p2x * cx + p2y * cy + p2z * cz + p2w + a2x * hx + a2y * hy + a2z * hz < 0) continue;
      if (p3x * cx + p3y * cy + p3z * cz + p3w + a3x * hx + a3y * hy + a3z * hz < 0) continue;
      if (p4x * cx + p4y * cy + p4z * cz + p4w + a4x * hx + a4y * hy + a4z * hz < 0) continue;
      if (p5x * cx + p5y * cy + p5z * cz + p5w + a5x * hx + a5y * hy + a5z * hz < 0) continue;
      const open = all[o + 9];
      if (faced && open < 1) {
        const a = all[o + 6], b = all[o + 7], c = all[o + 8], dx = cx - ex, dy = cy - ey, dz = cz - ez;
        // from every corner of the box the eye lies behind every triangle
        const behindFace = a * dx + b * dy + c * dz - Math.abs(a) * hx - Math.abs(b) * hy - Math.abs(c) * hz;
        if (behindFace > 0 && behindFace > open * (Math.sqrt(dx * dx + dy * dy + dz * dz) + Math.sqrt(hx * hx + hy * hy + hz * hz))) continue;
      }
      if (behind) {
        let vis = hState ? hState[r] : 0;
        if (vis === 0) {
          let hid: boolean;
          if (identity) {
            hid = behind.hides(all[o], all[o + 2], all[o + 3], all[o + 5], all[o + 4]);
          } else {
            const wcx = e0 * cx + e4 * cy + e8 * cz + e12;
            const wcy = e1 * cx + e5 * cy + e9 * cz + e13;
            const wcz = e2 * cx + e6 * cy + e10 * cz + e14;
            const whx = ae0 * hx + ae4 * hy + ae8 * hz;
            const why = ae1 * hx + ae5 * hy + ae9 * hz;
            const whz = ae2 * hx + ae6 * hy + ae10 * hz;
            hid = behind.hides(wcx - whx, wcz - whz, wcx + whx, wcz + whz, wcy + why);
          }
          vis = hid ? 2 : 1;
          if (hState) hState[r] = vis;
        }
        if (vis === 2) continue;
      }
      const start = r * RUN * 3, end = Math.min(count, start + RUN * 3);
      if (r - last <= GAP + 1) {
        const more = end - (offsets[n - 1] / 2 - from) - counts[n - 1];
        counts[n - 1] += more;
        corners += more;
      } else {
        if (n === counts.length) {
          const wider = (a: Int32Array) => { const b = new Int32Array(a.length * 2); b.set(a); return b; };
          picked.counts = counts = wider(counts);
          picked.offsets = offsets = wider(offsets);
        }
        counts[n] = end - start;
        offsets[n++] = (from + start) * 2;
        corners += end - start;
      }
      last = r;
    }
    picked.n = n;
    picked.corners = corners;
    return picked;
  }
}
