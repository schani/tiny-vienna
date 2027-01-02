import * as THREE from 'three';
import { sheet, stones } from '../geometry/heroes/domMemorials';
import { AXIS } from '../geometry/heroes/domRoof';

/** The base colour is in the mesh. This linear map adds only the slopes
 * and local albedo left after smoothing to the scale of the triangles. */
export class DomMarble {
  readonly map = { value: null as THREE.CompressedTexture | null };
  readonly amount = { value: 0 };
  private worker?: Worker;
  private tried = false;

  near(renderer: THREE.WebGLRenderer, eye: THREE.Vector3) {
    const distance = Math.hypot(eye.x + 32, eye.y - 2.6, eye.z - AXIS - 9.5);
    if (distance > 19 || eye.x > -30) {
      if (this.tried) this.dispose();
      return;
    }
    if (this.map.value) this.amount.value = Math.min(1, this.amount.value + .06);
    if (this.tried || distance > 15 || eye.x > -31.9) return;
    this.tried = true;
    const gl = renderer.getContext(), astc = gl.getExtension('WEBGL_compressed_texture_astc');
    if (!astc && !gl.getExtension('EXT_texture_compression_bptc')) return;
    const worker = this.worker = new Worker(new URL('./scans.worker.ts', import.meta.url), { type: 'module' });
    const done = () => { worker.terminate(); if (this.worker === worker) this.worker = undefined; };
    worker.onerror = done;
    worker.onmessage = ({ data }: MessageEvent<{ levels?: Uint8Array[] }>) => {
      if (worker !== this.worker) return;
      done();
      if (!data.levels) return;
      const [w,h] = sheet;
      const levels = data.levels.map((data,i) => ({ data, width: Math.max(1,w>>i), height: Math.max(1,h>>i) }));
      const t = this.map.value = new THREE.CompressedTexture(levels,w,h,astc ? THREE.RGBA_ASTC_6x6_Format : THREE.RGBA_BPTC_Format);
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.anisotropy = 4;
      t.needsUpdate = true;
    };
    worker.postMessage({ id: 0, base: new URL('data/surfaces/',document.baseURI).href, file: '../dom-marble.ktx2', format: astc ? 31 : 6 });
  }

  dispose() {
    this.worker?.terminate();
    this.worker = undefined;
    this.map.value?.dispose();
    this.map.value = null;
    this.amount.value = 0;
    this.tried = false;
  }
}

export const MARBLE = /* glsl */ `
uniform sampler2D uMarble;
uniform float uCarving;
// Each axis is piecewise affine. Use the corresponding derivative so
// the change in density does not affect the slope or mip selection.
float registerCut(float x, vec2 photo, vec2 tile, out float rate) {
  if (x < photo.x) { rate = tile.x/photo.x; return x * rate; }
  if (x > photo.y) { rate = (1.-tile.y)/(1.-photo.y); return 1. + (x-1.)*rate; }
  rate = (tile.y-tile.x)/(photo.y-photo.x);
  return tile.x + (x-photo.x)*rate;
}
vec4 engraving(vec3 point, vec3 dx, vec3 dy) {
  ${stones.map(({x,y,w,h,field,print,tile:[a,b,c,d]}) => `{
    vec2 xy = point.zy - vec2(${x+AXIS},${y});
    vec2 size = vec2(${w},${h});
    if (all(lessThanEqual(abs(xy),size*.5+.001))) {
      vec2 f = xy * vec2(1.,-1.) / size + .5, uv, rate;
      uv.x = registerCut(f.x,vec2(${field[0]},${field[2]}),vec2(${print[0]},${print[2]}),rate.x);
      uv.y = registerCut(f.y,vec2(${field[1]},${field[3]}),vec2(${print[1]},${print[3]}),rate.y);
      vec2 scale = rate * vec2(${c},-${d}) / (size * vec2(${sheet}));
      uv = (vec2(${a},${b}) + vec2(${c},${d}) * uv) / vec2(${sheet});
      vec4 trace = textureGrad(uMarble,uv,dx.zy*scale,dy.zy*scale);
      return vec4((trace.rgb * 255. - 128.) / vec3(165.,165.,415.),trace.a);
    }
  }`).join('\n')}
  return vec4(0.);
}`;
