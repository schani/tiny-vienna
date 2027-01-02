import * as THREE from 'three';
import { free } from './free';
import { SHEET, type Sheet } from '../geometry/dom/sheet';
import { slabLayout, SLAB_UV } from './slabs';
import { typeSheet } from '../geometry/inscription';
import { need } from '../need';

// Pixel rectangles on the two detail sheets, measured down from the top.
// A vertex still carries its place in the small sheet so it can be drawn immediately.
const choir = [960, 1920], aisles = [2400, 2688];
export const cuts: [Sheet, number[], number, number, number, number][] = [
  ['stephanus', choir, 16, 8, 928, 1536], ['kroenung', choir, 16, 1560, 512, 336],
  ['katharina', aisles, 8, 8, 588, 1020], ['karl', aisles, 612, 8, 660, 1160],
  ['geburt', aisles, 1288, 8, 644, 1200], ['maria', aisles, 1952, 8, 272, 384],
  ['putten', aisles, 8, 1044, 392, 544], ['josef', aisles, 420, 1232, 896, 1320],
  ['frauen', aisles, 1336, 1232, 1032, 1440],
];

export const DETAIL_UV = /* glsl */ `
vec3 detailUv(vec2 uv) {
  // scene.json rounds to four decimal places
  ${cuts.map(([name, size, x, y, w, h]) => {
    const [l, b, r, t] = SHEET[name];
    return `if (all(greaterThanEqual(uv, vec2(${l}, ${b}) - 0.0001)) && all(lessThanEqual(uv, vec2(${r}, ${t}) + 0.0001))) {
      vec2 p = (uv - vec2(${l}, ${b})) / vec2(${r-l}, ${t-b});
      return vec3((vec2(${x}, ${y+h}) + p * vec2(${w}, ${-h})) / vec2(${size}), ${size === choir ? '1.0' : '2.0'});
    }`;
  }).join('\n')}
  ${SLAB_UV}
  return vec3(0.0);
}`;

/** The picture pass has its own texture units, independent of the lighting pass.
 * Keep a single decode in flight, and release the transcoder after each arrival. */
export class DomDetail {
  private readonly textures: THREE.Texture[] = [];
  private readonly started = new Set<number>();
  private readonly blend = new Float32Array(5);
  private worker?: Worker;
  private gone = false;

  private type?: THREE.Texture;
  private layout?: THREE.DataTexture;
  private shown = 0;

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly library = false) {
    // One eighth-size coverage of each sheet while the full image
    // streams, in the same linear-light colours. See check_picture_colour.
    this.image(5, library ? 'prunksaal-preview' : 'dom-preview');
    if (!library) void typeSheet().then(t => {
      if (this.gone) return;
      this.type = t;
      this.layout = slabLayout();
      renderer.initTexture(t);
      renderer.initTexture(this.layout);
      renderer.resetState();
    }).catch(console.warn);
  }

  near({ x, y, z }: THREE.Vector3): void {
    if (this.layout) this.shown = Math.min(1, this.shown + .06);
    for (const i of this.started) if (this.textures[i]) this.blend[i] = Math.min(1, this.blend[i] + 0.06);
    if (this.library) {
      if (y > 6 && x > -50) this.image(0, 'prunksaal/print');
      return;
    }
    if ((Math.abs(x + 21) < 10 && Math.abs(z) < 12) || (Math.abs(x - 28) < 10 && Math.abs(z) < 10) ||
        Math.hypot(x - 2.6, z + 1.95) < 9 || Math.hypot(x - 50.6, z - 14.2) < 9) this.image(0, 'dom-print');
    // without these two a painting is a bare brown board, and the altars are seen from one end of the church to the other
    this.image(4, 'dom-icons');
    this.image(3, 'dom-chapel');
    if (this.worker) return;
    const i = x > 45 && Math.abs(z) < 13 && !this.started.has(1) ? 1 :
      ((x > -24 && x < 44) || x > 48) && !this.started.has(2) ? 2 : 0;
    if (!i) return;
    this.started.add(i);
    const gl = this.renderer.getContext();
    const astc = gl.getExtension('WEBGL_compressed_texture_astc');
    if (!astc && !gl.getExtension('EXT_texture_compression_bptc')) return;
    const worker = this.worker = new Worker(new URL('./scans.worker.ts', import.meta.url), { type: 'module' });
    const done = () => { worker.terminate(); this.worker = undefined; };
    worker.onerror = done;
    worker.onmessage = ({ data }: MessageEvent<{ levels?: Uint8Array[] }>) => {
      done();
      if (this.gone || !data.levels) return;
      const [w, h] = i === 1 ? choir : aisles;
      const levels = data.levels.map((data, l) => ({ data, width: Math.max(1, w >> l), height: Math.max(1, h >> l) }));
      const tex = new THREE.CompressedTexture(levels, w, h, astc ? THREE.RGBA_ASTC_6x6_Format : THREE.RGBA_BPTC_Format);
      tex.onUpdate = () => {
        for (const m of levels) free(m.data);
        tex.mipmaps = levels.map(({ width, height }) => ({ data: new Uint8Array(0), width, height })) as unknown as ImageData[];
      };
      this.put(i, tex);
    };
    worker.postMessage({ id: i, base: new URL('data/surfaces/', document.baseURI).href, file: i === 1 ? '../dom-choir.ktx2' : '../dom-aisles.ktx2', format: astc ? 31 : 6 });
  }

  private image(i: number, file: string) {
    if (this.started.has(i)) return;
    this.started.add(i);
    void need(new URL(`data/${file}.webp`, document.baseURI).href, async r =>
      createImageBitmap(await r.blob(), { imageOrientation: 'flipY' })).then(bitmap => {
        if (!this.gone) this.put(i, new THREE.Texture(bitmap));
        bitmap.close();
      }).catch(console.warn);
  }

  private put(i: number, t: THREE.Texture) {
    t.flipY = false;
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    t.needsUpdate = true;
    this.renderer.initTexture(t);
    this.renderer.resetState();
    this.textures[i] = t;
  }

  bind(gl: WebGL2RenderingContext, p: { of(name: string): WebGLUniformLocation | null }) {
    gl.uniform4fv(p.of('uDetail'), this.blend, 0, 4);
    gl.uniform1f(p.of('uIconBlend'), this.blend[4]);
    for (let i = 0; i < this.blend.length; i++) {
      const t = this.textures[i];
      if (!t) continue;
      gl.activeTexture(gl.TEXTURE1 + i);
      gl.bindTexture(gl.TEXTURE_2D, (this.renderer.properties.get(t) as { __webglTexture: WebGLTexture }).__webglTexture);
      gl.uniform1i(p.of(['uPrint', 'uChoir', 'uAisles', 'uChapel', 'uIcon'][i]), i + 1);
    }
    const preview = this.textures[5];
    gl.uniform1f(p.of('uPreviewReady'), preview ? 1 : 0);
    if (preview) {
      gl.activeTexture(gl.TEXTURE8);
      gl.bindTexture(gl.TEXTURE_2D, (this.renderer.properties.get(preview) as { __webglTexture: WebGLTexture }).__webglTexture);
      gl.uniform1i(p.of('uPreview'), 8);
    }
    gl.uniform1f(p.of('uSlabs'), this.library ? -1 : this.shown);
    if (this.type && this.layout) {
      for (const [i,t] of [this.type,this.layout].entries()) {
        gl.activeTexture(gl.TEXTURE6 + i);
        gl.bindTexture(gl.TEXTURE_2D, (this.renderer.properties.get(t) as { __webglTexture: WebGLTexture }).__webglTexture);
        gl.uniform1i(p.of(i ? 'uLayout' : 'uType'), 6 + i);
      }
    }
    gl.activeTexture(gl.TEXTURE0);
  }

  dispose(): void {
    this.gone = true;
    this.layout?.dispose();
    this.worker?.terminate();
    this.textures.forEach(t => t.dispose());
  }
}
