import * as THREE from 'three';
import { RUN, WIDE, type Picked, type Runs } from './runs';

/** so many runs between two others are drawn along: one more draw costs as much */
const GAP = 1;
/** tells whether a box, by its middle and half its size, is hidden */
export interface Cover { hides(x: number, y: number, z: number, hx: number, hy: number, hz: number): boolean }

const clip = new THREE.Matrix4(), back = new THREE.Matrix4(), spot = new THREE.Vector3();

/** Finds for one view what of each shape shows. */
export class Sieve {
  private look = 0;
  private behind: Cover | null = null;
  private readonly eye = new THREE.Vector3();
  /** of the picture, their fronts inside; and as a shape sees them */
  private readonly planes = Array.from({ length: 6 }, () => new THREE.Vector4());
  private readonly own = new Float64Array(24);

  /** to be called whenever the camera may have changed */
  behold(camera: THREE.Camera, behind: Cover | null): void {
    this.look++;
    this.behind = behind;
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    const m = clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
    this.planes.forEach((p, i) => {
      const r = i >> 1, s = i & 1 ? -1 : 1;
      p.set(m[3] + s * m[r], m[7] + s * m[4 + r], m[11] + s * m[8 + r], m[15] + s * m[12 + r]);
    });
  }

  /** `faced`: only the fronts of its triangles are drawn */
  pick(runs: Runs, place: THREE.Matrix4, faced: boolean): Picked {
    const { all, first, many, from, count } = runs;
    const picked = (runs.picked ??= { look: 0, faced, counts: new Int32Array(8), offsets: new Int32Array(8), n: 0, corners: 0 });
    if (picked.look === this.look && picked.faced === faced) return picked;
    Object.assign(picked, { look: this.look, faced });
    const e = place.elements, P = this.own;
    this.planes.forEach(({ x, y, z, w }, i) => {
      for (let k = 0; k < 4; k++) P[i * 4 + k] = x * e[k * 4] + y * e[k * 4 + 1] + z * e[k * 4 + 2] + (k === 3 ? w : 0);
    });
    const { x: ex, y: ey, z: ez } = spot.copy(this.eye).applyMatrix4(back.copy(place).invert());
    const { behind } = this;
    let { counts, offsets } = picked, n = 0, corners = 0, last = -9;
    runs: for (let r = 0, o = first * WIDE; r < many; r++, o += WIDE) {
      const hx = (all[o + 3] - all[o]) / 2, hy = (all[o + 4] - all[o + 1]) / 2, hz = (all[o + 5] - all[o + 2]) / 2;
      const cx = all[o] + hx, cy = all[o + 1] + hy, cz = all[o + 2] + hz;
      for (let i = 0; i < 24; i += 4) {
        const a = P[i], b = P[i + 1], c = P[i + 2];
        if (a * cx + b * cy + c * cz + P[i + 3] + Math.abs(a) * hx + Math.abs(b) * hy + Math.abs(c) * hz < 0) continue runs;
      }
      const open = all[o + 9];
      if (faced && open < 1) {
        const a = all[o + 6], b = all[o + 7], c = all[o + 8], dx = cx - ex, dy = cy - ey, dz = cz - ez;
        // from every corner of the box the eye lies behind every triangle
        const behind = a * dx + b * dy + c * dz - Math.abs(a) * hx - Math.abs(b) * hy - Math.abs(c) * hz;
        if (behind > 0 && behind > open * (Math.sqrt(dx * dx + dy * dy + dz * dz) + Math.sqrt(hx * hx + hy * hy + hz * hz))) continue;
      }
      if (behind) {
        const x = e[0] * cx + e[4] * cy + e[8] * cz + e[12], y = e[1] * cx + e[5] * cy + e[9] * cz + e[13], z = e[2] * cx + e[6] * cy + e[10] * cz + e[14];
        const wx = Math.abs(e[0]) * hx + Math.abs(e[4]) * hy + Math.abs(e[8]) * hz, wy = Math.abs(e[1]) * hx + Math.abs(e[5]) * hy + Math.abs(e[9]) * hz, wz = Math.abs(e[2]) * hx + Math.abs(e[6]) * hy + Math.abs(e[10]) * hz;
        if (behind.hides(x, y, z, wx, wy, wz)) continue;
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
    Object.assign(picked, { n, corners });
    return picked;
  }
}
