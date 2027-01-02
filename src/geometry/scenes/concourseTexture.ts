import * as THREE from 'three';
import { need } from '../../need';
import { free } from '../../render/free';
import { unpackHallDepth } from './concourseDepth';
import type { Concourse } from './concourseLayout';

const W = 3840, H = 3648;

function completeWebp(r: Response): Promise<Blob> {
  return r.blob().then(async (blob) => {
    if (blob.size < 12) throw Error('Incomplete hall depth');
    const head = new DataView(await blob.slice(0, 12).arrayBuffer());
    if (head.getUint32(0) !== 0x52494646 || head.getUint32(8) !== 0x57454250 || head.getUint32(4, true) + 8 !== blob.size)
      throw Error('Incomplete hall depth');
    return blob;
  });
}

// Share one worker for both Basis transcoding and OffscreenCanvas depth
// unpacking, releasing its WASM heap once the single approached hall arrives.
export async function hallTextures(key: Concourse, gl: WebGL2RenderingContext) {
  const path = './data/ubahn/' + key;
  const astc = gl.getExtension('WEBGL_compressed_texture_astc');
  const bc = gl.getExtension('EXT_texture_compression_bptc');
  const format = astc ? 31 : bc ? 6 : 13;
  const base = new URL('data/surfaces/', document.baseURI).href;
  const worker = new Worker(new URL('../../render/scans.worker.ts', import.meta.url), { type: 'module' });
  const pending = new Map<number, { resolve: (m: { levels?: Uint8Array<ArrayBuffer>[]; indices?: Uint8Array<ArrayBuffer>; masks?: Uint8Array<ArrayBuffer> }) => void; reject: (e: Error) => void }>();
  worker.onerror = (e) => {
    for (const p of pending.values()) p.reject(Error(e.message));
    pending.clear();
  };
  worker.onmessage = ({ data }) => {
    const p = pending.get(data.id);
    pending.delete(data.id);
    if (!p) return;
    if (data.error) p.reject(Error(data.error));
    else p.resolve(data);
  };
  const ask = (id: number, msg: object, transfer: Transferable[] = []) =>
    new Promise<{ levels?: Uint8Array<ArrayBuffer>[]; indices?: Uint8Array<ArrayBuffer>; masks?: Uint8Array<ArrayBuffer> }>((resolve, reject) => {
      pending.set(id, { resolve, reject });
      worker.postMessage({ id, ...msg }, transfer);
    });

  try {
    const [colourData, depthData] = await Promise.all([
      need(path + '.ktx2', (r) => r.arrayBuffer()).then((source) =>
        ask(1, { base, format, source }, [source]).then((m) => m.levels![0]),
      ),
      need(path + '.depth.webp', completeWebp).then((hallDepth) =>
        ask(2, { hallDepth }).then(
          (m) => ({ indices: m.indices!, masks: m.masks! }),
          () => unpackHallDepth(hallDepth, 3),
        ),
      ),
    ]);
    let map: THREE.Texture;
    if (astc || bc) {
      const compressed = astc ? THREE.RGBA_ASTC_6x6_Format : THREE.RGBA_BPTC_Format;
      const tex = new THREE.CompressedTexture([{ data: colourData, width: W, height: H }], W, H, compressed);
      tex.onUpdate = () => {
        free(colourData);
        tex.mipmaps = [{ data: new Uint8Array(0), width: W, height: H }] as unknown as ImageData[];
      };
      map = tex;
    } else {
      // Software WebGL or older GPUs without either format. Average colour
      // only, leaving the full resolution sign and depth data intact.
      const small = new Uint8Array(W * H);
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
        const a = 4 * (y * W + x), b = a + 4 * W, dst = y * W + 2 * x;
        for (let c = 0; c < 3; c++) small[dst + c] = (colourData[a + c] + colourData[a + 4 + c] + colourData[b + c] + colourData[b + 4 + c] + 2) >> 2;
        small[dst + 3] = 255;
      }
      free(colourData);
      const tex = new THREE.DataTexture(small, W / 2, H / 2);
      tex.onUpdate = () => {
        free(small);
        (tex.image as { data: unknown }).data = null;
      };
      map = tex;
    }
    const index = new THREE.DataTexture(depthData.indices, 960, 880, THREE.RGFormat);
    const tiles = new THREE.DataTexture(depthData.masks, 1536, depthData.masks.length / 1536, THREE.RedFormat);
    index.onUpdate = () => {
      free(depthData.indices);
      (index.image as { data: unknown }).data = null;
    };
    tiles.onUpdate = () => {
      free(depthData.masks);
      (tiles.image as { data: unknown }).data = null;
    };
    map.colorSpace = THREE.SRGBColorSpace;
    for (const texture of [map, tiles]) texture.magFilter = texture.minFilter = THREE.LinearFilter;
    for (const texture of [map, tiles, index]) {
      texture.generateMipmaps = false;
      texture.needsUpdate = true;
    }
    return { map, index, tiles };
  } finally {
    worker.terminate();
  }
}
