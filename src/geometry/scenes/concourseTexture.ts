import * as THREE from 'three';
import { need } from '../../need';
import type { Concourse } from './concourseLayout';

const W=3840, H=3648, indexBytes=960*880*2;

// Rebuild the 4x4 tile dictionary from the lossless WebP depth sheet in 128-row
// strips (1.9 MB scratch), running in parallel with the slower KTX2 transcode.
async function unpackDepth(blob: Blob) {
  const bitmap = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  try {
    if (bitmap.width !== W || bitmap.height !== H) throw Error('Invalid hall depth image');
    const stripH = 128;
    const canvas = typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(W, stripH)
      : Object.assign(document.createElement('canvas'), { width: W, height: stripH });
    const ctx = canvas.getContext('2d', { willReadFrequently: true }) as
      OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;
    if (!ctx) throw Error('Missing 2D context for hall depth');
    ctx.drawImage(bitmap, 0, 0, 1536, 128, 0, 0, 1536, 128);
    const sdfRgba = ctx.getImageData(0, 0, 1536, 128).data;
    const sdf = new Uint8Array(128 * 1536);
    for (let i = 0; i < sdf.length; i++) sdf[i] = sdfRgba[i << 2];

    const size = 1 << 17, mask = size - 1;
    const slots = new Int32Array(size).fill(-1);
    const k0 = new Uint32Array(65536), k1 = new Uint32Array(65536);
    const k2 = new Uint32Array(65536), k3 = new Uint32Array(65536);
    const indices = new Uint8Array(indexBytes);
    let count = 0;
    for (let sy = 128; sy < H; sy += stripH) {
      if (sy > 128 && (((sy - 128) / stripH) & 7) === 0) await new Promise((r) => setTimeout(r, 0));
      const rows = Math.min(stripH, H - sy);
      ctx.drawImage(bitmap, 0, sy, W, rows, 0, 0, W, rows);
      const rgba = ctx.getImageData(0, 0, W, rows).data;
      const tRows = rows >> 2;
      const baseTy = (sy - 128) >> 2;
      for (let ly = 0; ly < tRows; ly++) {
        const y0 = (ly << 2) * W, y1 = y0 + W, y2 = y1 + W, y3 = y2 + W;
        const outRow = (baseTy + ly) * 960;
        for (let tx = 0; tx < 960; tx++) {
          const x = tx << 2;
          const o0 = (y0 + x) << 2, o1 = (y1 + x) << 2, o2 = (y2 + x) << 2, o3 = (y3 + x) << 2;
          const a = (rgba[o0] | (rgba[o0 + 4] << 8) | (rgba[o0 + 8] << 16) | (rgba[o0 + 12] << 24)) >>> 0;
          const b = (rgba[o1] | (rgba[o1 + 4] << 8) | (rgba[o1 + 8] << 16) | (rgba[o1 + 12] << 24)) >>> 0;
          const c = (rgba[o2] | (rgba[o2 + 4] << 8) | (rgba[o2 + 8] << 16) | (rgba[o2 + 12] << 24)) >>> 0;
          const d = (rgba[o3] | (rgba[o3 + 4] << 8) | (rgba[o3 + 8] << 16) | (rgba[o3 + 12] << 24)) >>> 0;
          const h = (Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca77) ^ Math.imul(c, 0xc2b2ae3d) ^ Math.imul(d, 0x27d4eb2f)) >>> 0;
          let slot = (h ^ (h >>> 16)) & mask;
          let id: number;
          for (;;) {
            const cur = slots[slot];
            if (cur === -1) {
              if (count >= 65536) throw Error('Too many distinct hall depth tiles');
              id = count++;
              slots[slot] = id;
              k0[id] = a; k1[id] = b; k2[id] = c; k3[id] = d;
              break;
            }
            if (k0[cur] === a && k1[cur] === b && k2[cur] === c && k3[cur] === d) { id = cur; break; }
            slot = (slot + 1) & mask;
          }
          const out = (outRow + tx) << 1;
          indices[out] = id & 255;
          indices[out + 1] = id >>> 8;
        }
      }
    }
    const dictRows = Math.ceil((count * 16) / 1536);
    const masks = new Uint8Array((128 + dictRows) * 1536);
    masks.set(sdf, 0);
    const view = new DataView(masks.buffer, 128 * 1536);
    for (let i = 0; i < count; i++) {
      const off = i << 4;
      view.setUint32(off, k0[i], true);
      view.setUint32(off + 4, k1[i], true);
      view.setUint32(off + 8, k2[i], true);
      view.setUint32(off + 12, k3[i], true);
    }
    if (indexBytes + masks.byteLength + W * H > 16 * 1024 * 1024) throw Error('Invalid hall depth table');
    return { indices, masks };
  } finally {
    bitmap.close();
  }
}

// Share the shop renderer's Basis transcoder. A hall is only requested
// on approach, so release the worker's WASM heap after this single level.
async function colour(url:string,gl:WebGL2RenderingContext) {
  const astc=gl.getExtension('WEBGL_compressed_texture_astc');
  const bc=gl.getExtension('EXT_texture_compression_bptc');
  const format=astc?31:bc?6:13;
  const source=await need(url,r=>r.arrayBuffer());
  const worker=new Worker(new URL('../../render/scans.worker.ts',import.meta.url),{type:'module'});
  try {
    const data=await new Promise<Uint8Array<ArrayBuffer>>((resolve,reject)=>{
      worker.onerror=e=>reject(Error(e.message));
      worker.onmessage=({data})=>data.levels?resolve(data.levels[0]):reject(Error(data.error));
      const base=new URL('data/surfaces/',document.baseURI).href;
      worker.postMessage({id:1,base,format,source},[source]);
    });
    if(astc||bc) {
      const compressed=astc?THREE.RGBA_ASTC_6x6_Format:THREE.RGBA_BPTC_Format;
      return new THREE.CompressedTexture([{data,width:W,height:H}],W,H,compressed);
    }
    // Software WebGL or older GPUs without either format. Average colour
    // only, leaving the full resolution sign and depth data intact.
    const small=new Uint8Array(W*H);
    for(let y=0;y<H;y+=2) for(let x=0;x<W;x+=2) {
      const a=4*(y*W+x), b=a+4*W, dst=y*W+2*x;
      for(let c=0;c<3;c++) small[dst+c]=(data[a+c]+data[a+4+c]+data[b+c]+data[b+4+c]+2)>>2;
      small[dst+3]=255;
    }
    return new THREE.DataTexture(small,W/2,H/2);
  } finally { worker.terminate(); }
}

export async function hallTextures(key:Concourse,gl:WebGL2RenderingContext) {
  const path='./data/ubahn/'+key;
  const [map,{indices,masks}]=await Promise.all([
    colour(path+'.ktx2',gl),
    need(path+'.depth.webp',async r=>{
      const blob=await r.blob();
      if(blob.size<12) throw Error('Incomplete hall depth');
      const head=new DataView(await blob.slice(0,12).arrayBuffer());
      if(head.getUint32(0)!==0x52494646 || head.getUint32(8)!==0x57454250 || head.getUint32(4,true)+8!==blob.size)
        throw Error('Incomplete hall depth');
      return blob;
    }).then(unpackDepth)
  ]);
  const index=new THREE.DataTexture(indices,960,880,THREE.RGFormat);
  const tiles=new THREE.DataTexture(masks,1536,masks.length/1536,THREE.RedFormat);
  map.colorSpace=THREE.SRGBColorSpace;
  for(const texture of [map,tiles]) texture.magFilter=texture.minFilter=THREE.LinearFilter;
  for(const texture of [map,tiles,index]) {
    texture.generateMipmaps=false;
    texture.needsUpdate=true;
  }
  return {map,index,tiles};
}
