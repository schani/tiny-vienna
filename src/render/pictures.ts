import * as THREE from 'three';
import { free } from './free';

/**
 * From above, the graphics card reads only the smaller copies of the large pictures on walls and roofs, and the pictures themselves
 * would take up half a gigabyte: the page holds a sixteenth of each, and the whole one while a view is close enough to tell.
 */

/** sides of the small picture as a share of the large one: it is what the graphics card would make of it two steps down */
const DOWN = 4;
/** pixels below which it is not worth it */
const LARGE = 512 * 512;
/** width of a pixel in the view, in metres, that tells the two apart if nobody has measured how the picture lies on its walls */
const UNKNOWN = 0.1;

/** metres along a wall for the whole width of a picture, by material */
const spans = new WeakMap<THREE.Material, number>();
/** Notes how large the picture of a mesh lies on it; before its corners go. */
export function gauge(mesh: THREE.Mesh): void {
  const { position, uv } = mesh.geometry.attributes, { index } = mesh.geometry, materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const maps = materials.filter((m) => (m as THREE.MeshStandardMaterial).map);
  if (!maps.length || !position || !uv) return;
  let scale = mesh.matrixWorld.getMaxScaleOnAxis();
  if ((mesh as THREE.InstancedMesh).isInstancedMesh) scale *= new THREE.Matrix4().fromArray((mesh as THREE.InstancedMesh).instanceMatrix.array).getMaxScaleOnAxis();
  const count = (index?.count ?? position.count) / 3, step = Math.max(1, Math.floor(count / 150));
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], found: Array<[span: number, area: number]> = [];
  let all = 0;
  for (let t = 0; t < count; t += step) {
    const [i, j, k] = [0, 1, 2].map((n) => (index ? index.getX(t * 3 + n) : t * 3 + n));
    a.fromBufferAttribute(position, i);
    const area = b.fromBufferAttribute(position, j).sub(a).cross(c.fromBufferAttribute(position, k).sub(a)).length() * scale * scale;
    const [u, v] = [uv.getX(i), uv.getY(i)], on = Math.abs((uv.getX(j) - u) * (uv.getY(k) - v) - (uv.getX(k) - u) * (uv.getY(j) - v));
    // one spot of the picture for all of it: a plain colour
    if (!(area > 1e-6) || on < area * 1e-6) continue;
    found.push([Math.sqrt(area / on), area]);
    all += area;
  }
  found.sort((x, y) => x[0] - y[0]);
  let sum = 0;
  const most = found.find(([, area]) => (sum += area) >= all * 0.9);
  if (most) for (const m of maps) spans.set(m, Math.max(spans.get(m) ?? 0, most[0]));
}
/** Metres that the picture of a material covers on its walls, the root of width by height; undefined if nobody knows. */
export function spanOf(m: THREE.Material, t: THREE.Texture): number | undefined {
  const span = spans.get(m);
  return span && span / Math.sqrt(Math.abs(t.repeat.x * t.repeat.y));
}

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r);
let coded: Uint8Array | null = null;
/** The small picture, or null for one that has to stay as it is. */
export const shrunk = (t: THREE.Texture, data: Uint8Array | Uint8ClampedArray, w: number, h: number): ReturnType<typeof shrink> | null =>
  w * h < LARGE || Math.min(w, h) < 64 || data.length !== w * h * 4 || !t.generateMipmaps || t.minFilter !== THREE.LinearMipmapLinearFilter || t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType ? null : shrink(data, w, h, t.colorSpace === THREE.SRGBColorSpace);
/** `curved`: its colours are sRGB */
export function shrink(data: Uint8Array | Uint8ClampedArray, w: number, h: number, curved: boolean): { data: Uint8Array; width: number; height: number } {
  const [width, height] = [w, h].map((n) => Math.floor(n / DOWN)), out = new Uint8Array(width * height * 4);
  coded ??= Uint8Array.from({ length: 4097 }, (_, i) => Math.round(255 * new THREE.Color(i / 4096, 0, 0).convertLinearToSRGB().r));
  for (let y = 0; y < height; y++) {
    const y0 = Math.floor((y * h) / height), y1 = Math.floor(((y + 1) * h) / height);
    for (let x = 0; x < width; x++) {
      const x0 = Math.floor((x * w) / width), x1 = Math.floor(((x + 1) * w) / width), n = (x1 - x0) * (y1 - y0);
      let r = 0, g = 0, b = 0, a = 0;
      for (let v = y0; v < y1; v++)
        for (let o = (v * w + x0) * 4, end = (v * w + x1) * 4; o < end; o += 4) {
          if (curved) (r += LINEAR[data[o]]), (g += LINEAR[data[o + 1]]), (b += LINEAR[data[o + 2]]);
          else (r += data[o]), (g += data[o + 1]), (b += data[o + 2]);
          a += data[o + 3];
        }
      const o = (y * width + x) * 4;
      if (curved) (out[o] = coded[Math.round((r / n) * 4096)]), (out[o + 1] = coded[Math.round((g / n) * 4096)]), (out[o + 2] = coded[Math.round((b / n) * 4096)]);
      else (out[o] = r / n + 0.5), (out[o + 1] = g / n + 0.5), (out[o + 2] = b / n + 0.5);
      out[o + 3] = a / n + 0.5;
    }
  }
  return { data: out, width, height };
}

/** A large picture on the page. */
export interface Picture {
  mark: string;
  size: { width: number; height: number };
  /** all that show it, each laid out in its own way */
  textures: THREE.Texture[];
  /** pixels of the view narrower than so many metres show more than the small picture has */
  below: number;
  state: 'small' | 'coming' | 'large' | 'lost';
  /** it can be fetched; `blob`: from there, not from the browser's storage */
  kept: boolean;
  blob: Blob | null;
  last: number;
}
export const album = new Map<string, Picture>();
export const enter = (mark: string, size: Picture['size'], first: THREE.Texture): Picture => {
  const p: Picture = { mark, size, textures: [first], below: 0, state: 'small', kept: false, blob: null, last: 0 };
  album.set(mark, p);
  return p;
};
/** `span`: see `spanOf` */
export const hung = (p: Picture, span: number | undefined): void => void (p.below = Math.max(p.below, span ? (1.5 * DOWN * span) / Math.sqrt(p.size.width * p.size.height) : UNKNOWN));

/** Another size of a picture takes its place, between two frames. */
export function exchange(renderer: THREE.WebGLRenderer, p: Picture, data: Uint8Array, small: boolean): void {
  const [width, height] = [p.size.width, p.size.height].map((n) => (small ? Math.floor(n / DOWN) : n));
  const source = new THREE.Source({ data, width, height }), [first, ...more] = p.textures;
  for (const t of p.textures) {
    t.dispose();
    t.source = source;
  }
  first.needsUpdate = true;
  first.onUpdate = () => {
    free(data);
    (source.data as { data: unknown }).data = null;
  };
  renderer.initTexture(first);
  // these find it on the graphics card
  for (const t of more) {
    t.version++;
    renderer.initTexture(t);
  }
}
