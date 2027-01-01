import * as T from 'three';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Interior, Surface } from '../types';

// A shared capture per line family. The actual station name, glass, metal
// fittings, validators and first bay stay as geometry in the street model.
export function room(): Interior {
  const kind = process.env.HALL ?? 'oper';
  const oper = kind === 'oper', dom = kind === 'dom', orange = kind === 'u3';
  const enamel = oper ? '#a29982' : dom ? '#bb3832' : orange ? '#e26b24' : '#99518a';
  const room: Interior = { slug: kind, shop: { name: kind, building: 'passage' }, size: [12,3.18,10],
    aperture: { x0: 2.8, x1: 9.2, y0: 0, y1: 2.84 }, things: [], lamps: [] };
  function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,map?:string,lit=0) {
    const color = new T.Color(c).toArray() as Surface['color'];
    room.things.push({ geometry: new T.BoxGeometry(w,h,d).translate(x,y,z),
      surface: { color, map, roughness: .53, glow: lit ? [lit,lit*.97,lit*.91] : undefined } });
  }
  for (let i=0;i<12;i++) {
    box(i+.5,-.059,-5,.995,.115,10,i%3 ? '#938f88' : '#9d9993');
    box(i+.5,3.13,-5,.993,.1,10,oper ? '#eee4cb' : '#737572');
    box(i+.5,1.55,-9.98,.994,3.1,.1,dom?'#797472':'#d4d0c7');
  }
  for (const x of [.05,11.95]) box(x,1.59,-5,.1,3.18,10,'#878686');
  const panel = (x:number,y:number,z:number,w:number,h:number,file:string) =>
    box(x,y,z,w,h,.036,'#ffffff',file);
  for (let j=0;j<4;j++) {
    const x=1.35+3*j;
    box(x,3,-5,.22,.14,9.86,'#454744');
    box(x,2.918,-5,.164,.024,9.77,'#fff9ea',undefined,5);
    for (const z of [-2.5,-7.5]) room.lamps.push({kind:'strip',at:[x,2.865,z],r:.085,to:[0,0,2.2],color:[1,.96,.89],lm:980});
  }
  for (const x of (dom ? [3.1,8.9] : oper ? [1.1,9.2] : orange ? [3.75,10] : [1.3,6.9])) {
    for (const z of [-3.6,-8.1]) {
      if (oper) room.things.push({geometry:new T.CylinderGeometry(.34,.34,3.1,32).translate(x,1.55,z),surface:{color:[.43,.32,.25],roughness:.35,metal:.25}});
      else box(x,1.55,z,.61,3.1,.72,dom?'#92918c':'#aaa9a1');
      box(x,.12,z,.71,.24,.76,'#555a5b');
      box(x,2.5,z,.69,.13,.74,enamel);
    }
  }
  box(6,2.4,-9.87,11.8,.18,.08,enamel);
  // Framed posters assembled from the original four quadrants of the
  // Stephansplatz souvenir shop's artwork.
  for(const [j,x] of [2.1,9.4].entries()) {
    box(x,1.58,-9.82,2.16,1.75,.08,'#353533');
    for(let k=0;k<4;k++) panel(x+(k%2-.5)*1.02,1.58+(.5-Math.floor(k/2))*.82,-9.75,1.02,.82,
      'interiors/world-of-souvenirs/poster'+(j+1)+'-'+k+'.png');
  }
  if (oper || dom) {
    const x = oper ? 4.9 : 7.35;
    box(x,1.17,-8.5,3.8,2.34,.2,'#332f2b');
    for (let i=0;i<5;i++) {
      const y=.53+i*.32;
      box(x,y,-8.21,3.7,.05,.49,'#c7945b');
      for(let j=0;j<16;j++) box(x-1.65+.22*j,y+.12,-8.04,.18,.2,.15,['#cc8f37','#ab3e34','#fee3b0','#7c975c'][(i+j*3)%4]);
    }
    box(x,2.35,-8.12,3.76,.17,.33,'#fff4d1',undefined,2);
    room.lamps.push({kind:'strip',at:[x,2.16,-7.89],r:.05,to:[1.73,0,0],color:[1,.78,.47],lm:550});
  }
  const signX = orange ? 5.85 : dom ? 6.1 : oper ? 5.52 : 4.7;
  box(signX,2.54,-4.4,2.53,.49,.18,'#15181a');
  panel(signX,2.54,-4.29,2.48,.46,process.env.SIGN!);
  for (const x of [signX-1,signX+1]) box(x,2.9,-4.4,.035,.36,.035,'#686967');

  // Same posed Rocketbox cast and painted clothes as shopFolk.ts.
  const buf = gunzipSync(readFileSync('public/data/people/shopfolk.bin'));
  let off=0;
  for (let k=0;off<buf.length;k++) {
    const n=buf.readUInt32LE(off), count=buf.readUInt32LE(off+4); off+=8;
    const pos=[],nor=[],uv=[];
    for(let j=0;j<n;j++,off+=16) {
      for(let i=0;i<3;i++) {
        pos.push(buf.readInt16LE(off+2*i)/12000);
        nor.push(buf.readInt16LE(off+6+2*i)/32767);
      }
      uv.push(buf.readUInt16LE(off+12)/65535,buf.readUInt16LE(off+14)/65535);
    }
    const idx=new Uint16Array(buf.buffer,buf.byteOffset+off,count); off+=2*count;
    if(k<6)continue;
    const g = new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)).setAttribute('normal',new T.Float32BufferAttribute(nor,3))
      .setAttribute('uv',new T.Float32BufferAttribute(uv,2)).setIndex(new T.BufferAttribute(idx,1));
    const x=[4.47,7.21,5.86,8.05][k-6]+(dom?.31:orange?-.44:0);
    g.computeBoundingBox();
    g.rotateY(k*1.77+(oper?1:0)).translate(x,-g.boundingBox!.min.y,-[6.2,5.3,7.3,3.2][k-6]);
    room.things.push({geometry:g,surface:{color:[.92,.92,.92],roughness:.8,map:'public/data/people/shopfolk.webp'}});
  }
  return room;
}
