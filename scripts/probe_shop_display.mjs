// Camera convention matches check_shop_fragments.py. NODE_PATH supplies
// playwright-core. Output is top-down square-root colour and axial depth,
// zero outside the display. Render the production material, including the
// signed half-float depth tag and the actual atlas colour conversion.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [slug, folder] = process.argv.slice(2);
const room = JSON.parse(readFileSync('src/geometry/interiors.json')).find((r) => r.slug === slug);
const dir = 'public/data/interiors/' + slug + '/display/';
const stock = JSON.parse(gunzipSync(readFileSync(dir + 'goods.gz')));
const light = gunzipSync(readFileSync(dir + 'light.gz')).toString('base64');
execFileSync(process.env.BASISU || 'basisu', [
  '-unpack',
  '-no_ktx',
  '-max_threads',
  '2',
  '-format_only',
  '31',
  '-output_path',
  folder + '/',
  dir + 'paper.ktx2',
]);
const png = readdirSync(folder).find(
  (name) => name.includes('paper') && name.includes('_rgb_ASTC') && !/_level_[1-9]/.test(name) && name.endsWith('.png'),
);
const url = 'data:image/png;base64,' + readFileSync(folder + '/' + png).toString('base64');
const code = await build({
  bundle: true,
  write: false,
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import * as T from 'three';
import {makeDisplay} from './src/render/shopDisplay';
window.start=async ({room,stock,url,light})=>{
 const bitmap=await createImageBitmap(await (await fetch(url)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 const c=document.createElement('canvas');
 c.width=1920;c.height=1200;
 const ctx=c.getContext('2d');ctx.drawImage(bitmap,0,0);
 const texture=new T.DataArrayTexture(new Uint8Array(ctx.getImageData(0,0,c.width,c.height).data.buffer),c.width,c.height,1);
 texture.generateMipmaps=true;
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
 texture.needsUpdate=true;
 const display=makeDisplay(stock,texture,0,Uint8Array.from(atob(light),c=>c.charCodeAt(0)),room.w,room.sill,room.top);
 const renderer=new T.WebGLRenderer();
 const w=900,h=480;
 const target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType});
 renderer.setRenderTarget(target);
 const scene=new T.Scene();
 scene.add(display.group);
 const camera=new T.PerspectiveCamera(360/Math.PI*Math.atan(240/450),w/h,.01,60);
 const data=new Uint16Array(w*h*4), image=new Uint8ClampedArray(data.length);
 window.frame=({eye,lamp,distance,oblique})=>{
   display.lamp.value=lamp;
   const side=oblique??Math.abs(eye)>1;
   camera.position.set(eye,1.68,distance??(side?1.5:.65));
   camera.lookAt(side?0:eye,1.68,0);
   renderer.render(scene,camera);
   renderer.readRenderTargetPixels(target,0,0,w,h,data);
   const f=T.DataUtils.fromHalfFloat;
   let visible=0;
   image.fill(0);
   for(let i=0;i<w*h;i++){
     const z=-f(data[4*i+3]);
     if(!(z>0))continue;
     visible++;
     const q=4*((h-1-Math.floor(i/w))*w+i%w);
     for(let c=0;c<3;c++)image[q+c]=255*Math.sqrt(Math.max(0,f(data[4*i+c])));
     image[q+3]=255*Math.sqrt(z/room.d);
   }
   let str='';
   for(let k=0;k<image.length;k+=16384)str+=String.fromCharCode(...image.subarray(k,k+16384));
   return {visible,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,pixels:btoa(str)};
 };
};
`,
  },
});
const browser = await createRequire(import.meta.url)('playwright-core').chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text());
  });
  await page.addScriptTag({ content: code.outputFiles[0].text });
  await page.evaluate((args) => window.start(args), { room, stock, url, light });
  const offset = Math.min(0.75, room.w * 0.25);
  const views = process.argv.includes('--aperture')
    ? [-1.5, 0, 1.5].map(eye => ({eye, distance:1.5, oblique:eye!==0, name:eye||'0.0'}))
    : process.argv.includes('--motion')
    ? [1.4, 3, 6].flatMap((distance) =>
        [-2, -1, 0, 1, 2].map((j) => ({ distance, eye: (j * 0.25 * distance) / 450, oblique: false, name: 'pan-' + distance + '-' + j })),
      )
    : process.argv.includes('--switch')
      ? [{ eye: 0, distance: 11.5, oblique: false, name: 'switch' }]
      : process.argv.includes('--series')
        ? [0.65, 2, 8].flatMap((distance) =>
            [-1, 0, 1].map((side) => ({ eye: distance * side, distance, oblique: side !== 0, name: distance + '-' + side })),
          )
        : [0, offset, -offset, -1.5, 1.5].map((eye) => ({ eye, name: eye || '0.0' }));
  for (const lamp of [0, 1])
    for (const v of views) {
      const { visible, triangles, calls, pixels } = await page.evaluate((o) => window.frame(o), { ...v, lamp });
      console.log(slug, v.name, lamp, triangles, calls, visible);
      if (!visible || triangles > 20000) throw Error('Missing or oversized display');
      writeFileSync(folder + '/' + slug + '-' + (lamp ? 'lamp' : 'day') + '-' + v.name + '.rgba', Buffer.from(pixels, 'base64'));
    }
} finally {
  await browser.close();
}
