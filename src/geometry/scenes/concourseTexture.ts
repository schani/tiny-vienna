import * as THREE from 'three';
import { need } from '../../need';
import type { Concourse } from './concourseLayout';

const W=3840, H=3648, indexBytes=960*880*2;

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
  const [map,bytes]=await Promise.all([
    colour(path+'.ktx2',gl),
    need(path+'.depth',async r=>{
      if(!r.body) throw Error('Missing hall depth');
      const raw=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      if(raw.byteLength<=indexBytes+128*1536 || (raw.byteLength-indexBytes)%1536 ||
         raw.byteLength+W*H>16*1024*1024) throw Error('Invalid hall depth table');
      return new Uint8Array(raw);
    })
  ]);
  const index=new THREE.DataTexture(bytes.subarray(0,indexBytes),960,880,THREE.RGFormat);
  const tiles=new THREE.DataTexture(bytes.subarray(indexBytes),1536,(bytes.length-indexBytes)/1536,THREE.RedFormat);
  map.colorSpace=THREE.SRGBColorSpace;
  for(const texture of [map,tiles]) texture.magFilter=texture.minFilter=THREE.LinearFilter;
  for(const texture of [map,tiles,index]) {
    texture.generateMipmaps=false;
    texture.needsUpdate=true;
  }
  return {map,index,tiles};
}
