import * as THREE from 'three';
import { setShapes } from '../render/detail';
import { mark } from '../render/shading';
import { CLOSE } from './kit';

/** Blades, clover and daisies that stand on a lawn for those who walk past; from afar the lawn's own picture is enough. */

export type Sprout = 'grass' | 'tall' | 'clover' | 'daisy';
/** foot of a tuft, height as the app is to add the ground to it, size */
export interface Tuft { x: number; y: number; z: number; kind: Sprout; size: number }

const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
type P = [number, number, number];

class Leafage {
  readonly pos: number[] = [];
  readonly nor: number[] = [];
  readonly col: number[] = [];
  private readonly c = new THREE.Color();
  tri(a: P, b: P, c: P, low: string, high: string, light = 1) {
    this.pos.push(...a, ...b, ...c);
    // lit like the lawn they stand on
    for (const [i, t] of [low, low, high].entries()) {
      this.nor.push(0, 1, 0);
      this.c.set(t).multiplyScalar(i < 2 ? light * 0.86 : light);
      this.col.push(this.c.r, this.c.g, this.c.b);
    }
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    for (const [name, list] of [['position', this.pos], ['normal', this.nor], ['color', this.col]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    return g;
  }
}
const GREENS = ['#7f9559', '#8b9f62', '#74894f', '#98a76a', '#6c8149'], DRY = '#aaa57a', FOOT = '#5f7245';

/** `n` blades within `r` metres, up to `h` high */
function blades(o: Leafage, R: () => number, n: number, r: number, h: number, wide: number) {
  for (let i = 0; i < n; i++) {
    const [a, q, turn] = [i * 2.4 + R(), Math.sqrt(R()) * r, R() * 6.28];
    const [x, z, up] = [Math.cos(a) * q, Math.sin(a) * q, h * (0.45 + 0.55 * R())];
    const [u, v, lean] = [Math.cos(turn) * wide, Math.sin(turn) * wide, up * (0.25 + 0.75 * R())];
    o.tri([x - u, -0.015, z - v], [x + u, -0.015, z + v], [x - v * (lean / wide), up, z + u * (lean / wide)], FOOT, R() < 0.08 ? DRY : GREENS[i % GREENS.length], 0.9 + 0.2 * R());
  }
}
function clover(o: Leafage, R: () => number, n: number, big: number) {
  for (let i = 0; i < n; i++) {
    const [a, q, y] = [i * 2.4 + R(), Math.sqrt((i + 0.5) / n) * 0.2, 0.025 + 0.035 * R()];
    const [x, z, turn, r] = [Math.cos(a) * q, Math.sin(a) * q, R() * 6.28, big * (0.011 + 0.006 * R())];
    const green = ['#6d8a50', '#7a965a', '#648048'][i % 3];
    for (let k = 0; k < 3; k++) {
      const w = turn + k * 2.094;
      const to = (d: number, s: number): P => [x + Math.cos(w + s) * d, y + (d > r ? 0.004 : 0), z + Math.sin(w + s) * d];
      o.tri(to(0.001, 0), to(r * 1.8, 0.48), to(r * 1.8, -0.48), green, green, 0.95 + 0.2 * R());
    }
    // the heads stand a little higher
    if (i % 7 === 3) head(o, x + 0.02, y + 0.035, z, 0.011 * big, '#e9e4dc', '#d9cfc8');
  }
}
function head(o: Leafage, x: number, y: number, z: number, r: number, white: string, heart: string) {
  const rim = (k: number): P => [x + Math.cos(k * 1.0472) * r, y, z + Math.sin(k * 1.0472) * r];
  for (let k = 0; k < 6; k++) o.tri(rim(k), rim(k + 1), [x, y + r * 0.7, z], white, heart, 1);
  o.tri([x - 0.0015, 0, z], [x + 0.0015, 0, z], [x, y, z], FOOT, FOOT);
}
function shape(kind: Sprout, level: 0 | 1): THREE.BufferGeometry {
  const o = new Leafage(), R = random(kind.length * 911 + 7), n = level ? 0.3 : 1, wide = level ? 2.2 : 1;
  if (kind === 'grass') blades(o, R, Math.round(44 * n), 0.3, 0.085, 0.0048 * wide);
  else if (kind === 'tall') blades(o, R, Math.round(30 * n), 0.15, 0.26, 0.0055 * wide);
  else if (kind === 'clover') clover(o, R, Math.round(22 * n), wide * 0.8 + 0.2);
  else for (let i = 0; i < (level ? 2 : 4); i++) {
    const [a, q] = [i * 1.9, 0.05 + 0.13 * R()];
    head(o, Math.cos(a) * q, 0.05 + 0.03 * R(), Math.sin(a) * q, 0.012, '#f1efe8', '#d9b43a');
  }
  return o.geometry();
}
let green: THREE.MeshStandardMaterial | undefined;

/** One draw call for each kind. */
export function turf(tufts: Tuft[]): THREE.InstancedMesh[] {
  if (!green) {
    green = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
    mark(green, 'G_CLEAN', 'G_NO_SNOW', 'G_SPRIG');
  }
  const mat = green;
  return (['grass', 'tall', 'clover', 'daisy'] as const).flatMap((kind) => {
    const some = tufts.filter((t) => t.kind === kind);
    if (!some.length) return [];
    const [near, mid] = [shape(kind, 0), shape(kind, 1)];
    const mesh = new THREE.InstancedMesh(near, mat, some.length);
    const [m, turn, up, c] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(0, 1, 0), new THREE.Color()];
    some.forEach(({ x, y, z, size }, i) => {
      const k = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453, t = k - Math.floor(k);
      mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), turn.setFromAxisAngle(up, t * 6.28), new THREE.Vector3(size, size * (0.8 + 0.5 * ((t * 7) % 1)), size)));
      const l = 0.88 + 0.24 * ((t * 13) % 1);
      mesh.setColorAt(i, c.setRGB(l * (0.96 + 0.12 * ((t * 29) % 1)), l, l * 0.96));
    });
    // no building's
    near.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(some.length), 1));
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.name = `turf-${kind}`;
    setShapes(mesh, near, mid, CLOSE, mid);
    return [mesh];
  });
}
