import * as THREE from 'three';
import { free } from './free';
import { bays, stones, slabOutline, wallInset } from '../geometry/heroes/domMemorials';
import { AXIS } from '../geometry/heroes/domRoof';
import { lackner } from '../geometry/heroes/domLackner';

/** The base colour is in the mesh. This linear map adds only the slopes
 * and local albedo left after smoothing to the scale of the triangles. */
export class DomMarble {
  readonly map = { value: null as THREE.CompressedTexture | null };
  readonly amount = { value: 0 };
  private worker?: Worker;
  readonly bay = { value: -1 };
  private loading = -1;
  private pending?: { bay: number; texture: THREE.CompressedTexture };
  private failed = new Set<number>();

  preview?: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;

  settled(eye: THREE.Vector3) {
    const target = nearestBay(eye, this.loading >= 0 ? this.loading : this.bay.value);
    return target < 0 || this.failed.has(target) || (this.bay.value === target && this.amount.value === 1)
      || eye.x < -46;
  }

  dropPreview() {
    this.preview?.geometry.dispose();
    this.preview?.material.dispose();
    this.preview = undefined;
  }

  near(renderer: THREE.WebGLRenderer, eye: THREE.Vector3, shell?: THREE.Matrix4) {
    const active = this.bay.value;
    const target = nearestBay(eye, this.loading >= 0 ? this.loading : active);
    if (target === -1) {
      if (active !== -1 || this.worker || this.pending) this.dispose();
      return;
    }
    if (this.loading !== target && this.loading !== -1) this.cancel();
    // Decode into CPU memory while the old map is visible. A texture is
    // uploaded only once bound. Never bind both maps in the same frame.
    if (this.pending) {
      if (this.amount.value > 0) {
        this.amount.value = Math.max(0, this.amount.value - .1);
        return;
      }
      this.dropPreview();
      this.map.value?.dispose();
      this.map.value = this.pending.texture;
      this.bay.value = this.pending.bay;
      this.pending = undefined;
      this.loading = -1;
    }
    if (this.map.value) {
      this.amount.value = Math.min(1, this.amount.value + .075);
      if (shell && !this.preview && this.bay.value !== 3) this.preview = this.onShell(shell);
    }
    if (this.bay.value === target || this.worker || this.failed.has(target)) return;
    const gl = renderer.getContext(), astc = gl.getExtension('WEBGL_compressed_texture_astc');
    if (!astc && !gl.getExtension('EXT_texture_compression_bptc')) {
      this.failed.add(target);
      return;
    }
    this.loading = target;
    const worker = this.worker = new Worker(new URL('./scans.worker.ts', import.meta.url), { type: 'module' });
    const fail = () => {
      if (worker !== this.worker) return;
      this.failed.add(target);
      this.cancel();
    };
    worker.onerror = fail;
    worker.onmessage = ({ data }: MessageEvent<{ levels?: Uint8Array[] }>) => {
      if (worker !== this.worker) return;
      if (!data.levels) return fail();
      worker.terminate();
      this.worker = undefined;
      const [w,h] = bays[target].sheet;
      const levels = data.levels.map((data,i) => ({ data, width: Math.max(1,w>>i), height: Math.max(1,h>>i) }));
      const texture = new THREE.CompressedTexture(levels,w,h,astc ? THREE.RGBA_ASTC_6x6_Format : THREE.RGBA_BPTC_Format);
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
      texture.onUpdate = () => {
        for (const m of levels) free(m.data);
        texture.mipmaps = levels.map(({ width, height }) => ({ data: new Uint8Array(0), width, height })) as unknown as ImageData[];
      };
      this.pending = { bay: target, texture };
    };
    worker.postMessage({ id: target, base: new URL('data/surfaces/',document.baseURI).href,
      file: '../' + bays[target].file, format: astc ? 31 : 6 });
  }

  // Use the same folded outline and texture as the permanent wall while
  // its cluster meshes arrive. No texture or colour image of its own.
  private onShell(place: THREE.Matrix4) {
    const positions: number[] = [], colours: number[] = [];
    for (const stone of stones) if (stone.bay === this.bay.value) {
      const outline = slabOutline(stone).map(([x,y])=>new THREE.Vector2(x,y));
      const tint = new THREE.Color(stone.tint);
      for (const index of THREE.ShapeUtils.triangulateShape(outline,[]).flat()) {
        const p = outline[index];
        positions.push(-32+wallInset(stone)-.113,stone.y+p.y,AXIS+stone.x+p.x);
        colours.push(tint.r,tint.g,tint.b);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
    g.computeVertexNormals();
    const material = new THREE.MeshLambertMaterial({ vertexColors: true,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,{ uMarble: this.map, uMarbleBay: this.bay, uCarving: this.amount });
      shader.vertexShader = 'varying vec3 vCarving;\n' + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vCarving = position;');
      shader.fragmentShader = 'varying vec3 vCarving;\n' + MARBLE + '\n' + shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        vec4 cut = engraving(vCarving,dFdx(vCarving),dFdy(vCarving)) * uCarving;
        diffuseColor.rgb *= (1. + cut.z) * (1. + cut.z) * (1. - .48 * cut.w);
      `);
    };
    const mesh = new THREE.Mesh(g,material);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(place);
    mesh.updateMatrixWorld(true);
    return mesh;
  }

  private cancel() {
    this.worker?.terminate();
    this.worker = undefined;
    this.pending?.texture.dispose();
    this.pending = undefined;
    this.loading = -1;
  }

  dispose() {
    this.dropPreview();
    this.cancel();
    this.map.value?.dispose();
    this.map.value = null;
    this.amount.value = 0;
    this.bay.value = -1;
    this.failed.clear();
  }
}

/** Distance to the nearest carving centre. Keep the current bay across
 * small head movements at a boundary. Do not stream from inside the nave. */
export function nearestBay(eye: THREE.Vector3, current: number) {
  if (eye.z >= lackner.z && eye.x > 36.4) {
    const d = Math.hypot(eye.x-lackner.x,eye.y-lackner.y,eye.z-lackner.z);
    return d <= (current===3 ? 32 : 27) ? 3 : -1;
  }
  if (eye.x > -31.9) return -1;
  let best = Infinity, bay = -1;
  for (const stone of stones) {
    const distance = Math.hypot(eye.x+32, eye.y-stone.y, eye.z-AXIS-stone.x);
    const keep = stone.bay === current;
    if (distance > (keep ? 32 : 27)) continue;
    const score = distance - (keep ? .45 : 0);
    if (score < best) { best = score; bay = stone.bay; }
  }
  return bay;
}

export const MARBLE = /* glsl */ `
uniform sampler2D uMarble;
uniform float uCarving;
uniform int uMarbleBay;
// Each axis is piecewise affine. Use the corresponding derivative so
// the change in density does not affect the slope or mip selection.
float registerCut(float x, vec2 photo, vec2 tile, out float rate) {
  if (x < photo.x) { rate = tile.x/photo.x; return x * rate; }
  if (x > photo.y) { rate = (1.-tile.y)/(1.-photo.y); return 1. + (x-1.)*rate; }
  rate = (tile.y-tile.x)/(photo.y-photo.x);
  return tile.x + (x-photo.x)*rate;
}
vec4 engraving(vec3 point, vec3 dx, vec3 dy) {
  if (uMarbleBay == 3) {
    // Depth suppresses projection across undercuts, tree branches and the back of the heads.
    vec3 p = point - vec3(${lackner.x}, ${lackner.y}, ${lackner.z});
    vec2 rate = vec2(1.,-1.) / (vec2(384.,420.) * .0051);
    vec2 uv = p.xy * rate + .5;
    if (any(greaterThan(abs(uv-.5),vec2(.5)))) return vec4(0.);
    vec4 tex = textureGrad(uMarble,uv,dx.xy*rate,dy.xy*rate);
    float visible = 1. - smoothstep(.009,.024,abs(tex.a * .51 - p.z));
    return vec4((tex.rgb * 255. - 128.) / vec3(165.,165.,415.),0.) * visible;
  }
  ${stones.map(({bay,x,y,w,h,field,print,tile:[a,b,c,d]}) => `if (uMarbleBay == ${bay}) {
    vec2 xy = point.zy - vec2(${x+AXIS},${y});
    vec2 size = vec2(${w},${h});
    if (all(lessThanEqual(abs(xy),size*.5+.001))) {
      vec2 f = xy * vec2(1.,-1.) / size + .5, uv, rate;
      uv.x = registerCut(f.x,vec2(${field[0]},${field[2]}),vec2(${print[0]},${print[2]}),rate.x);
      uv.y = registerCut(f.y,vec2(${field[1]},${field[3]}),vec2(${print[1]},${print[3]}),rate.y);
      vec2 scale = rate * vec2(${c},-${d}) / (size * vec2(${bays[bay].sheet}));
      uv = (vec2(${a},${b}) + vec2(${c},${d}) * uv) / vec2(${bays[bay].sheet});
      vec4 trace = textureGrad(uMarble,uv,dx.zy*scale,dy.zy*scale);
      return vec4((trace.rgb * 255. - 128.) / vec3(165.,165.,415.),trace.a);
    }
  }`).join('\n')}
  return vec4(0.);
}`;
