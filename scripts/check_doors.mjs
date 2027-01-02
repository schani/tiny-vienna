// node scripts/check_doors.mjs OUT [house | hero | landmark ...]
// Full city peak RSS measured at 2.08 GB. Reserve at least 2200 MB.
// Ground openings, projected from 4 m away. Broad selection deliberately includes
// French windows, arcades and shop glazing. Flags are inspection cues, not proof.
// Probe the builders before packing, so small details and colours survive.
import { rmSync, readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { stop } from 'esbuild';
import { openModels } from './walk_models.mjs';
import { inspectDoor, sheets } from './door_views.mjs';

const [out, ...filter] = process.argv.slice(2);
if (!out) throw Error('provide a directory for the contact sheets');
mkdirSync(out, { recursive: true });
globalThis.Path2D = class {};
const root = process.cwd(), read = path => readFileSync(path, 'utf8'), json = path => JSON.parse(read(path));
const wanted = name => !filter.length || filter.some(f => name.includes(f));
let name, count = 0;
const inputs = { clockwise:0, folded:0, crossed:0, zero:0 };
const faults = new Map(), rows = [], doors = new WeakMap();
const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
// Source modules are named in esbuild's section comments. Preserve those
// names in the report, since the temporary bundles are deleted at exit.
let bundle, sections;
function caller(line) {
  const where = line.match(/file:\/\/([^()]+\.mjs):(\d+):\d+/);
  if (!where) return line.trim();
  const [,file,number] = where;
  if (file !== bundle) {
    bundle = file;
    sections = [];
    read(file).split('\n').forEach((text,i)=>{
      if (text.startsWith('// src/')) sections.push({start:i+1,file:text.slice(3)});
    });
  }
  const module = sections.findLast(o=>o.start<=Number(number));
  return line.trim().replace(where[0],module?.file ?? name);
}
function outline(o, canvas = false) {
  count++;
  const n = o.length;
  let area = 0, folded = false, crossed = false;
  for (let i=0; i<n; i++) {
    const a=o[i], b=o[(i+1)%n], s=cross(o[0],a,b);
    area+=s;
    if (s < -1e-8) folded=true;
    for (let j=i+2;j<n;j++) {
      const c=o[j], d=o[(j+1)%n];
      if (cross(a,b,c)*cross(a,b,d)<-1e-12 && cross(c,d,a)*cross(c,d,b)<-1e-12) crossed=true;
    }
  }
  // Canvas fills accept either winding. Part.prism fans from vertex zero.
  const bad = crossed ? 'crossing' : Math.abs(area)<1e-8 ? 'zero' : canvas ? '' : area<0 ? 'clockwise' : folded ? 'folded fan' : '';
  if (!bad) return;
  inputs[bad==='folded fan'?'folded':bad==='crossing'?'crossed':bad]++;
  const id = [name,bad,caller(new Error().stack.split('\n')[3])].join(' ');
  if (!faults.has(id)) faults.set(id,{id,n:0,example:o});
  faults.get(id).n++;
}
function note(p, w, z, angle = 0) {
  if (w.lo > 0.65 || w.hi < 1.55 || w.w < 0.42 || w.w > 7) return;
  if (!doors.has(p)) doors.set(p,[]);
  doors.get(p).push({...w,z,angle});
}
function move(q,p,x,y,z,c,s,k) {
  if (!doors.has(p)) return;
  if (!doors.has(q)) doors.set(q,[]);
  for (const d of doors.get(p)) doors.get(q).push({...d,x:x+c*d.x+s*d.z,z:z-s*d.x+c*d.z,angle:d.angle+Math.atan2(s,c),lo:y+k*d.lo,hi:y+k*d.hi,w:k*d.w});
}
let panes = 0;
function inspect(p) {
  for (let i = 0; i < p.tint.length; i++) {
    if (!p.tint[i].startsWith('vestibule#')) continue;
    if (p.rooms?.[i]?.length !== 6 || !p.rooms[i].every(Number.isFinite)) throw Error(name+' invalid reflected lamp direction');
    panes++;
  }
  if (!doors.has(p)) return;
  const seen=new Set();
  for (const d of doors.get(p)) {
    const key=[d.x,d.z,d.w,d.angle].map(v=>v.toFixed(2)).join();
    if (seen.has(key) || d.lo>0.65 || d.hi<1.55) continue;
    seen.add(key);
    rows.push(inspectDoor(name,d,p));
  }
}
// Churches have their own kit and place the whole building in a parent group.
function churchOpening(kit,e,w,z) {
  const [x,y] = [w.x,w.y];
  const lo = e[13]+e[5]*y;
  note(kit,{x:e[12]+e[0]*x+e[8]*z,w:w.w*Math.hypot(e[0],e[2]),lo,hi:lo+e[5]*w.h},e[14]+e[2]*x+e[10]*z,Math.atan2(e[8],e[10]));
}
function church(kit,root) {
  if(!doors.has(kit)) return;
  const {x,z}=root.position, a=root.rotation.y;
  const p={pos:[],tint:[]};
  move(p,kit,x,0,z,Math.cos(a),Math.sin(a),1);
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh) return;
    const {position:v,color:c}=o.geometry.attributes, m=o.matrixWorld.elements;
    for(let i=0;i<v.count;i+=3) {
      if(Math.min(v.getY(i),v.getY(i+1),v.getY(i+2))>6) continue;
      for(let k=i;k<i+3;k++) {
        const u=v.getX(k), y=v.getY(k), t=v.getZ(k);
        for(let j=0;j<3;j++) p.pos.push(m[j]*u+m[j+4]*y+m[j+8]*t+m[j+12]);
      }
      const rgb=[0,1,2].map(j=>Math.round(255*Math.min(1,c?.getComponent(i,j)??0.5)**0.4545).toString(16).padStart(2,'0'));
      p.tint.push('#'+rgb.join(''));
    }
  });
  inspect(p);
}
let batch;
function pane(F,l,r,lo,hi,o,kind) {
  const [x,,z]=F.p((l+r)/2,lo,o);
  batch.open.push({x,z,lo,hi,w:r-l,angle:Math.atan2(F.nx,F.nz),as:kind});
}
function flush() {
  if (!batch) return;
  for (const d of batch.open) rows.push(inspectDoor(batch.name,d,batch));
  batch=null;
}
Object.assign(globalThis,{audit:{church,churchOpening,outline,note,move,inspect,pane,label(id){name=id;},
  start(id) { flush(); batch={name:id,pos:[],tint:[],open:[]}; },
  quad(a,b,c,d,m,glass) { if (!batch) return; batch.pos.push(...a,...b,...c,...a,...c,...d); const col=(glass?'shop#':'#')+m.getHexString(); batch.tint.push(col,col); }
}});
// Insert hooks only in the offline bundle. Stop before the expensive roof and
// upper storey work on ordinary houses, after the real bay allocation inputs.
const probe={name:'entrances',setup(build) {
  build.onLoad({filter:/\/(iconicKit|churchKit|viennaChurches|facadeSheets|buildings|shopfronts|ringOrnament|sonder\/kit)\.ts$/},({path})=>{
    let src=read(path);
    const hook=(re,code)=>{if (!re.test(src)) throw Error('missing probe '+re); src=src.replace(re,'$&\n'+code);};
    if (path.endsWith('/iconicKit.ts')) {
      hook(/  volume\(ring: .*\{/, "audit.outline(ring,true); for(const h of holes) audit.outline(h,true);");
      hook(/  prism\(m: Mat, .*\{/, 'audit.outline(o);');
      hook(/  wall\(m: Mat, .*\{/, 'for(const w of wins) audit.note(this,w,z);');
      hook(/  shop\(kind: .*\{/, 'if(o.door) audit.note(this,{x:(x0+x1)/2,w:x1-x0,lo:y0,hi:y1,as:"shop"},z);');
      hook(/const n = Math.sin\(ry\) \* s;/,'audit.move(this,p,x,y,z,c,n,s);');
      hook(/export function meshes\(.*\{/, 'audit.inspect(p);');
    } else if (path.endsWith('/churchKit.ts')) hook(/  wall\(t: Tint, .*\{/,'for(const w of holes) audit.churchOpening(this,this.frame(),w,z);');
    else if (path.endsWith('/viennaChurches.ts')) hook(/    group.add\(root\);/, 'audit.church(kit,root);');
    else if (path.endsWith('/ringOrnament.ts')) hook(/export function shape\(.*\{/, 'audit.outline(outline,true);');
    else if (path.endsWith('/sonder/kit.ts')) hook(/const q = a > 0 \? o : \[...o\].reverse\(\);/,'audit.outline(q);');
    else if (path.endsWith('/facadeSheets.ts')) hook(/  shape\(points: .*\{/,'audit.outline(points,true);');
    else if (path.endsWith('/buildings.ts')) {
      hook(/    const plan = roofs\?\.models.*;/, 'audit.label(plan ? "front/"+b.id : "house");');
      hook(/const gfTop = plan\?\.shop .*;/,`
        if(plan) audit.front(b.id,drawFront(plan,outer,toRing,facade?.kind,frontPieces));
        if(yMin<1 && streetEdges.size) collectShopJobs(b,idx,outer,streetEdges,toRing,archetype,gfTop,bHash,baseCol,facade && !!facade.arch);
        continue;`);
      src=src.replace(/  const group = new THREE.Group\(\);\n[^]*?return \{ group, emissiveMaterials, kitMaterials, chimneyTops, lights \};/, '  return shopJobs;');
    } else {
      hook(/  quad\(p0: Vec3, .*\{/, 'audit.quad(p0,p1,p2,p3,c,this.pane);');
      hook(/for \(const job of jobs\) \{/, 'audit.start(audit.ids[job.bIdx]);');
      hook(/const pane = \(F: Frame, .*=> \{/, 'if(door) audit.pane(F,s0,s1,y0,y1,o,"glass");');
      hook(/const spring = arched \? h - hw : 2.45;/,'audit.pane(F,mid-hw,mid+hw,0,spring,0.03,job.archetype);');
    }
    return {contents:src,loader:'ts'};
  });
}};
const {raw,load,city,tmp}=await openModels(root,[probe]);
const lm='src/geometry/landmarks/', files=readdirSync(lm).filter(f=>f.endsWith('.json'));
const skip = new Set([...Object.values(json('src/geometry/replaced.json')).flat(),...files.flatMap(f=>json(lm+f).replaces??[])]);
const heroes=read('src/geometry/heroes.ts').match(/const PLACES[^]*?\n};/)[0];
const keys=[...files.map(f=>f.slice(0,-5)),...[...heroes.matchAll(/^ {2}'?([^':]+)'?: \[/gm)].map(m=>m[1]).filter(k=>!k.startsWith('stephansdom'))];
if (wanted('house')) {
  name='house';
  const M=await load('houses',`export { buildBuildings } from './buildings'; export { buildShopfronts } from './shopfronts'; export { FRONTS } from './fronts'; export { PIECES } from './fronts/pieces'; export { recordsOf,openRoofs } from './houseWorks';`);
  const bin=readFileSync('public/data/roofs.bin'), roofs=M.openRoofs(bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length),[]);
  const {buildings}=M.recordsOf(city.data,city.roads.context,json('public/data/context-meta.json'),roofs);
  audit.ids=buildings.map(b=>b.id);
  audit.front=(id,p)=>{ name='front/'+id; inspect(p); name='house'; };
  const jobs=M.buildBuildings(buildings,b=>skip.has(b.id),json('public/data/shops.json'),roofs,json('public/data/facades.json'),{fronts:M.FRONTS,pieces:M.PIECES,brought:new Set([...M.FRONTS.values()].flatMap(p=>p.parts??[]))});
  for(let i=0;i<jobs.length;i+=64) { M.buildShopfronts(jobs.slice(i,i+64),[]); flush(); }
}
for (name of keys.filter(wanted)) { await raw(name); console.log(name,rows.length,count); }
writeFileSync(out+'/outlines.json',JSON.stringify([...faults.values()],null,1));
console.log('Vestibule glass triangles',panes);
console.log('Input outlines',inputs);
console.log(count,'outlines', [...faults.values()].reduce((s,v)=>s+v.n,0),'flagged');
sheets(rows,out);
rmSync(tmp,{recursive:true,force:true});
stop();
process.exit(0);
