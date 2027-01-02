// Surveyed rises and returns, and wet versus dry marble on the packed
// walking meshes. See fountain-profiles.md for the photo stations.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { mesh } from '../sculpture/switch.mjs';
await MeshoptDecoder.ready;
const read = name => readFileSync(new URL('../public/data/' + name, import.meta.url));
const records = JSON.parse(read('statues.json'));
function vertices(id) {
  const l = records.find(r => r.id === id).lods[0];
  const { p, rgb } = mesh(l, read('statues/' + id + '.bin'));
  return Array.from({length: l.n}, (_, i) => ({
    x: p[4*i]*l.s+l.c[0], y: p[4*i+1]*l.s+l.c[1], z: p[4*i+2]*l.s+l.c[2], light: rgb[4*i+1],
  }));
}
function median(a) {
  assert(a.length, 'empty marble sample');
  return a.sort((a,b)=>a-b)[a.length>>1];
}
for (const id of ['josefsbrunnen', 'leopoldsbrunnen']) {
  const face = [], lip = [], seam = [], water = [], lime = [];
  const points = vertices(id).map(({x,y,z,light}) => {
    const a = Math.atan2(x,z)*4/Math.PI;
    const rot = (a-Math.round(a))*Math.PI/4;
    const end = .5 - Math.abs(Math.tan(rot))/(2*Math.tan(Math.PI/8));
    const r = Math.hypot(x,z)*Math.cos(rot);
    if (r > 2.49 && r < 2.8) {
      if (Math.abs(y-1.035)<.005) {
        if (end>.26) face.push(light);
        if (Math.abs(end-.184)<.002) seam.push(light);
      }
      if (Math.abs(y-1.355)<.005) lip.push(light);
    } else if (Math.abs(r-2.402)<.01) {
      if (Math.abs(y-1.46)<.004) lime.push(light);
      if (Math.abs(y-1.39)<.004) water.push(light);
    }
    return {r,y,end,bay:(Math.round(a)+8)%8};
  });
  for (let i=0;i<8;i++) {
    const side = points.filter(v=>v.bay===i && v.r>2.49);
    const radius = (h,strip=false) => median(side.filter(v=>Math.abs(v.y-h)<.006 && (strip?v.end<.09:v.end>.24)).map(v=>v.r));
    const wall = radius(1.035), neck = radius(1.386);
    assert(wall-neck>.065 && radius(1.451)-neck>.087 && radius(.731)-radius(.842)>.08, id+' mouldings');
    for (const y of [.637,1.035,1.451]) assert(radius(y,true)-radius(y)>.048, id+' return '+i);
  }
  console.log(id, 'face lip seam water lime', ...[face,lip,seam,water,lime].map(median));
  assert(median(face)>median(lip)+25 && median(face)>median(seam)+35 && median(lime)>median(water)+10,id);
}
const donner = vertices('donnerbrunnen');
for (const sign of [-1,1]) {
  const arc = donner.filter(v=>sign*v.z>4.8 && Math.abs(v.x)<1.9);
  const depth = y => Math.max(...arc.filter(v=>Math.abs(v.y-y)<.006).map(v=>sign*v.z));
  assert(depth(1.25)>6.115 && depth(1.25)-depth(1.359)>.115, 'Donner roll and neck');
  for (let i=0;i<4;i++) {
    const r = 4.04-.36*i;
    const rim = arc.filter(v=>Math.abs(v.y-.16*(i+1))<.006 && Math.abs(Math.hypot(v.x,sign*v.z-3.4)-r)<.01);
    assert(rim.length>=6,'Donner circular tread '+i);
  }
}
