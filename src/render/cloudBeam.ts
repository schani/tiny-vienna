// CPU counterpart of CLOUD_RAY in cumulus.ts. Five rays through the same
// downloaded volume avoid synchronising the GPU with the street renderer.
// Only 4% of the 384 × 128 × 384 field has water. Trim empty ends of each
// 128-byte span during upload. The smaller, periodic fine noise stays dense.
import type { Vector2, Vector3 } from 'three';

const fract = (x: number) => x - Math.floor(x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const fade = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
function hash(x: number, y: number) {
  const a = fract(x * .1031), b = fract(y * .1031);
  const s = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33);
  return fract((a + s + b + s) * (a + s));
}
function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), u = fade(x - i);
  return mix(mix(hash(i,j), hash(i+1,j), u), mix(hash(i,j+1), hash(i+1,j+1), u), fade(y-j));
}
function cirrus(d: Vector3, wind: Vector2) {
  const wx = -(.93 * wind.x - .37 * wind.y) * .005, wy = -(.37 * wind.x + .93 * wind.y) * .016;
  let x = (.93 * d.x - .37 * d.z) * 1.48 / (.12 + d.y), y = (.37 * d.x + .93 * d.z) * 4.8 / (.12 + d.y);
  const a = noise(.68*x + wx, .68*y + wy), b = .38 * noise(1.43*x, 1.43*y);
  x += 1.12*a + b;
  y += 1.47*a + b;
  let f = noise(x,y);
  x *= .62;
  f += .47 * noise(x*3.15 + wx, y*3.15 + wy) + .26 * noise(x*7.8,y*7.8) + .15 * noise(x*16,y*16) + .085 * noise(x*32,y*32);
  return smooth(clamp((f - 1.038) / .712)) * smooth(clamp((d.y - .012) / .228));
}

export class CloudBeam {
  private readonly first = new Uint8Array(384 * 128 * 3);
  private readonly offset = new Uint32Array(this.first.length + 1);
  private readonly slabs: Uint8Array[] = [];
  fine!: Uint8Array;

  // One layer at a time, with a common offset for each group of 16.
  pack(data: Uint8Array, z: number) {
    const start = z * 384, end = start + 384;
    for (let row = start; row < end; row++) {
      let i = row * 128, j = i + 128;
      while (i < j && !data[i]) i++;
      while (j > i && !data[j-1]) j--;
      this.first[row] = i - row * 128;
      this.offset[row+1] = this.offset[row] + j - i;
    }
    if (z % 16 !== 15) return;
    const base = end - 16 * 384;
    const slab = new Uint8Array(this.offset[end] - this.offset[base]);
    for (let row = base; row < end; row++) {
      const n = this.offset[row+1] - this.offset[row];
      if (n) {
        const from = row * 128 + this.first[row];
        slab.set(data.subarray(from, from+n), this.offset[row] - this.offset[base]);
      }
    }
    this.slabs.push(slab);
  }

  private cell(x: number, y: number, z: number) {
    const row = z * 384 + y * 3 + (x >> 7);
    const i = (x & 127) - this.first[row], at = this.offset[row] + i;
    if (i < 0 || at >= this.offset[row+1]) return 0;
    const slab = z >> 4;
    return this.slabs[slab][at - this.offset[slab * 16 * 384]];
  }

  private sample(x: number, y: number, z: number, n: number) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    const u = x-i, v = y-j, w = z-k, a = (i%n+n)%n, b = (a+1)%n;
    let sum = 0;
    for (let dz = 0; dz < 2; dz++) {
      const r = ((k+dz)%n+n)%n;
      for (let dy = 0; dy < 2; dy++) {
        const weight = (dy ? v : 1-v) * (dz ? w : 1-w);
        if (n === 384) {
          const h = Math.max(0, Math.min(127,j+dy));
          sum += weight * mix(this.cell(a,h,r), this.cell(b,h,r), u);
        } else {
          const row = (r*n + (j+dy)%n)*n;
          sum += weight * mix(this.fine[row+a], this.fine[row+b], u);
        }
      }
    }
    return sum / 255;
  }

  // The GPU skips empty space via the gaps volume. At five rays per
  // tenth of a second we can simply integrate the entire column.
  ray(d: Vector3, ox: number, oz: number, eye: number) {
    const up = Math.max(.004,d.y), end = Math.min((4040-eye)/up,34000);
    let tau = 0;
    for (let t = (344-eye)/up; t < end && tau < 12;) {
      const step = Math.min(end-t, 4 + .0024*t, 64), mid = t + step*.5;
      const x = ox + mid*d.x, y = eye + mid*d.y, z = oz + mid*d.z;
      const rho = this.sample(x/32-.5,y/32-.5,z/32-.5,384);
      if (rho >= .0001) tau += step * .072 * clamp(1.4*rho - .84*this.sample(x/6.4-.5,y/6.4-.5,z/6.4-.5,96));
      t += step;
    }
    return Math.exp(-tau);
  }

  follow(sun: Vector3, origin: Vector2, wind: Vector2, eye: number, scale: number, out: Vector3) {
    const { x, y } = origin, dx = 160 * scale, high = 1 - .85 * cirrus(sun, wind);
    out.set(high * this.ray(sun,x,y,eye),
      high * (this.ray(sun,x+dx,y,eye) - this.ray(sun,x-dx,y,eye)) / 320,
      high * (this.ray(sun,x,y+dx,eye) - this.ray(sun,x,y-dx,eye)) / 320);
  }
}
