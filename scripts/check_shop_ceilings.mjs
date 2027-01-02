// Exercise the production signed distance field with a software GLES 3
// context. Four ceilings, six lamp families and 64 window dimensions.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const s = readFileSync('src/geometry/shopRooms.ts','utf8');
const part = (a,b) => {
  const i=s.indexOf(a), j=s.indexOf(b,i);
  if (i<0 || j<0) throw Error('Missing room shader section '+a);
  return s.slice(i,j);
};
const shader = `#version 300 es
precision highp float;
precision highp int;
out vec4 result;
${part('int sGoods','vec3 sTint')}
void main() {
  int row=int(gl_FragCoord.y), sampleNo=row/24;
  int code = ((row%6)<<16) | (((row/6)%4)<<19);
  float width = 2.2 + .72*float(sampleNo%16);
  vec4 vShop=vec4(.15,width,(float(sampleNo)+.5)/64.,floor(width*100.));
  vec2 size=vec2(width,2.45+.25*float(sampleNo/16));
  bool empty=true;
  ${part('  sGoods = code &','\n}')}
  ${part('  sSeed = abs(vShop.z);', '  vec3 into =')}
  vec2 uv=(vec2(int(gl_FragCoord.x)%16,int(gl_FragCoord.x)/16)+.5)/16.;
  vec3 p=vec3(uv.x*sBox.x,1.65,uv.y*sBox.z);
  vec3 lamp=sLampAt(p);
  bool outside=any(lessThan(lamp.xz,vec2(0.))) || any(greaterThan(lamp.xz,sBox.xz));
  bool buried=sCeiling(lamp)<-.002;
  bool hole=sCeiling(p)<=0. || sCeiling(vec3(p.x,sBox.y+.01,p.z))>0.;
  result=vec4(outside,buried,hole,true);
}`;
const dir=mkdtempSync(join(tmpdir(),'shop-soffits-'));
try {
  const exe=join(dir,'probe');
  execFileSync('cc',['scripts/room_probe.c','-o',exe,'-lEGL','-lGLESv2']);
  const pixels=execFileSync(exe,['256','1536'],{input:shader,maxBuffer:2**21,
    env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'1'}});
  const bad=[0,0,0], kinds=new Set();
  for (let i=0;i<pixels.length;i+=4) {
    if (!pixels[i+3]) throw Error('No fragment');
    for (let c=0;c<3;c++) if (pixels[i+c]) {
      bad[c]++;
      const row=Math.floor(i/1024);
      kinds.add(Math.floor(row/6)%4+'/'+(row%6));
    }
  }
  if (pixels.length!==256*1536*4) throw Error('Incomplete ceiling survey');
  console.log(pixels.length/4,'shop samples. Outside, buried, open:',bad,'affected ceiling/lamp pairs:',[...kinds]);
  if (kinds.size) process.exitCode=1;
} finally { rmSync(dir,{recursive:true,force:true}); }
