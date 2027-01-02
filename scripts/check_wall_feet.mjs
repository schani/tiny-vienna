// node scripts/check_wall_feet.mjs [report.tsv]
// Replay a previous survey with WIEN_PLAN, CANAL_PLAN and ROADS_PLAN (JSON paths).
// The TSV is a candidate list, including deliberate drops at unguarded
// banks, stair heads, ramp entrances, outside map edges and under buildings.
// Run with PYTHON set to the interpreter with Shapely and numpy. A new
// spatial cluster or a failed sidewalk control fails the check. Pass
// --views report.json directory to inspect the first 40 in Three.js.
// --review old.json review.tsv repeats the old ranked camera samples after a repair.
// Compare the ground under the walker with the first surface the eye can see
// at the foot of the wall. Local datum before draping: the same ground lift
// applies to both street and river rim. No vertical wall counts as a floor.
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { build, stop } from 'esbuild';
import earcut from 'earcut';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const rd = json(process.env.ROADS_PLAN ?? 'public/data/roads-detail.json'), city = json('public/data/innere-stadt.json');
const ss = json('public/data/streetscape.json');
const src = await build({ stdin: { resolveDir: process.cwd(), contents: `
  export { LEVEL,toWorld,TOP } from './src/geometry/terrace';
  export { dryBank } from './src/geometry/landmarks/stadtpark-teich/ground';
  export { copingRing,flat2,flat3,waterAt } from './src/geometry/landmarks/water/plan';
  export { triangles } from './src/geometry/landmarks/water/floor';
  export { vaultBed,ground,levels,mend,unwanted } from './src/geometry/landmarks/wienfluss/ground';
  export { stairwell } from './src/geometry/stairwell';` }, bundle:true, write:false, format:'esm' });
await stop();
const { copingRing,flat2,flat3,waterAt,LEVEL,toWorld,TOP,dryBank,triangles,vaultBed,ground,levels,mend,unwanted,stairwell } =
  await import('data:text/javascript;base64,' + Buffer.from(src.outputFiles[0].contents).toString('base64'));

const cells = new Map(), cell = x => Math.floor(x/4);
function triangle([x,h,z],[u,b,v],[s,c,t],layer) {
  u-=x; v-=z; s-=x; t-=z;
  const d = u*t-v*s;
  if (Math.abs(d)<1e-8) return;
  const face = { x,z,h,layer, a:t/d, b:-s/d, c:-v/d, d:u/d,
    sx: ((b-h)*t-(c-h)*v)/d, sz: ((c-h)*u-(b-h)*s)/d };
  // Include a metre round the triangle so each ray needs just one lookup.
  for(let i=cell(x+Math.min(0,u,s)-1);i<=cell(x+Math.max(0,u,s)+1);i++)
    for(let j=cell(z+Math.min(0,v,t)-1);j<=cell(z+Math.max(0,v,t)+1);j++){
      const key=i*100003+j;
      if(!cells.has(key)) cells.set(key,[]);
      cells.get(key).push(face);
    }
}
const pairs = r => Array.from({length:r.length/2},(_,i)=>[r[2*i],r[2*i+1]]);
function flat(rings,h,layer) {
  const xy=rings.flat(), verts=pairs(xy).map(([x,z])=>[x,h,z]);
  let n=0;
  const ids=earcut(xy,rings.map(r=>n+=r.length/2).slice(0,-1));
  for(let i=0;i<ids.length;i+=3) triangle(verts[ids[i]],verts[ids[i+1]],verts[ids[i+2]],layer);
}
const lines=[], verticals=[];
const render=process.argv[2]==='--views';
function ring(kind,r,closed=true) {
  for(let i=0;i<r.length-(closed?0:1);i++) lines.push([kind,r[i],r[(i+1)%r.length]]);
}
flat([LEVEL.map(toWorld).flat()],TOP,'Palmenhaus');
for(const rs of rd.features.plate.sheet) flat(rs,-.02,'base');
for(const [,material,h,,...rs] of rd.surfaces) {
  flat(rs,h,'street');
  if(material==='WI') for(const r of rs) ring('lawn',pairs(r));
}
for(let i=0;i<rd.walls.length;i+=7){
  const [x,z,u,v]=rd.walls.slice(i,i+4);
  lines.push(['kerb',[x,z],[u,v]]);
  if(render) verticals.push([[x,z],[u,v],rd.walls[i+4],rd.walls[i+5],'kerb']);
}
for(const b of city.buildings) if(b.minH<1) for(const r of [b.outer,...(b.holes??[])]) ring('house',r);
for(const r of rd.features.ramps) ring('ramp',pairs(r.ring));
ring('excavation',pairs(rd.features.michaelerExcavation));
for(const st of ss.stairwells){
  const {at,len,w}=stairwell(st,ss.pavilions);
  ring('stairs',st.pit ? st.pit.map(p => at(...p)) : [at(0,-w/2),at(len+.78,-w/2),at(len+.78,w/2),at(0,w/2)]);
}
const marks='src/geometry/landmarks/';
for(const key of ['khm','nhm']) for(const r of json(marks+key+'.json').cuts) ring(key,r);
for(const key of ['wienfluss','donaukanal','stadtpark-teich']){
  const wien=key==='wienfluss';
  const p=json(wien && process.env.WIEN_PLAN ? process.env.WIEN_PLAN : (key==='donaukanal' && process.env.CANAL_PLAN) || marks+key+'/plan.json');
  const level=waterAt(p);
  const xz=([x,,z])=>[x,z];
  const add=(rs,layer)=>{
    const t=triangles(rs);
    for(let i=0;i<t.length;i+=3) triangle(t[i],t[i+1],t[i+2],layer);
  };
  if(p.ring) {
    const shore=dryBank(p.ring);
    const wet=p.ring.map(([x,z])=>[x,level(x,z)+.07,z]), dry=shore.map(([x,z])=>[x,.2,z]);
    if(render)for(const [x,z,u,v,h] of p.rim??[])verticals.push([[x,z],[u,v],-1.4,h,'soil']);
    ring('pond',p.ring);
    ring('pond',shore);
    for(let i=0;i<wet.length;i++){
      const j=(i+1)%wet.length;
      triangle(wet[i],wet[j],dry[j],'shore');
      triangle(wet[i],dry[j],dry[i],'shore');
    }
    flat([p.ring.flat(),p.island.flat()],p.level[0],'water');
    for(const r of p.decks) flat([r.flat()],.26,'deck');
    continue;
  }
  if(wien) vaultBed((a,b,c)=>triangle(a,b,c,'vault-bed'));
  if(wien) ground(levels(p),(a,b,c,d)=>{
    triangle(a,b,c,'portal'); triangle(a,c,d,'portal');
  });
  for(const [i,[kind,...rs]] of p.floors.entries()){
    const rings=rs.map(r=>flat3(r).map(([x,y,z])=>[x,wien?mend(x,z,y):y,z]));
    const r=rings[0], avg=k=>r.reduce((a,q)=>a+q[k]/r.length,0);
    if(wien && unwanted(avg(0),avg(2),'f',Math.min(...r.map(q=>q[1])))) continue;
    add(rings,key+'-'+i);
    for(const q of rings) ring('quay',q.map(xz));
  }
  for(const rs of p.cap??[]) {
    const rr=rs.map(flat3);
    add(rr,'cap');
    if(render)for(const r of rr)r.forEach((a,i)=>verticals.push([xz(a),xz(r[(i+1)%r.length]),a[1]-4,a[1],'cap']));
  }
  for(const [h,...q] of p.steps??[]) {
    const r=flat2(q);
    flat([r.flat()],h/100,'tread');
    if(render)r.forEach((a,i)=>verticals.push([a,r[(i+1)%r.length],h/100-.45,h/100,'tread']));
  }
  for(const [kind,,q] of p.walls??[]){
    const r=flat3(q);
    if(wien && unwanted(r[0][0],r[0][2],kind)) continue;
    ring(key,r.map(xz));
    if(render) r.forEach((a,i)=>verticals.push([xz(a),xz(r[(i+1)%r.length]),-15,a[1],'parapet']));
    add([copingRing(r)],'wall');
  }
  for(const q of p.face??[]) {
    const r=flat3(q);
    ring('retaining',r.map(xz),false);
    if(render)for(let i=1;i<r.length;i++){
      const a=r[i-1], b=r[i];
      if(wien && unwanted((a[0]+b[0])/2,(a[2]+b[2])/2,'face'))continue;
      verticals.push([xz(a),xz(b),level(a[0],a[2])-.5,a[1],'retaining']);
    }
  }
  for(const [,,q] of p.rails??[]) ring('rail',flat3(q).map(xz),false);
  for(const rs of p.water){
    const rings=rs.map(r=>flat2(r).map(([x,z])=>[x,level(x,z),z]));
    for(const r of rings) ring('water',r.map(xz));
    add(rings,'water');
  }
}
if(render){
  for(const [height,,...r] of rd.context) if(height) {
    const q=pairs(r);
    q.forEach((a,i)=>verticals.push([a,q[(i+1)%q.length],-.5,height,'house']));
  }
  for(const [k,a,b] of lines) if(k==='house')verticals.push([a,b,-.5,10,k]);
  const {views}=await import('./wall_views.mjs');
  views(json(process.argv[3]),process.argv[4],cells,verticals);
  process.exit(0);
}
// Intersect the ray with each plane and check barycentric coordinates.
// Parameter 1 reaches the intended level, beyond that the ray falls into a gap.
let layer;
function cast(x,z,y,dx,dz,dy){
  let first=Infinity;
  layer='void';
  // A steep drop can carry the ray past the initial grid cell. Visit the
  // rest in metre steps until the nearest hit or below the deepest bed.
  const step=1/Math.hypot(dx,dz);
  for(let start=0; start<first && y+dy*start>=-20; start+=step) {
    const key=cell(x+start*dx)*100003+cell(z+start*dz);
    for(const f of cells.get(key)??[]){
      const X=x-f.x,Z=z-f.z;
      const t=(y-f.h-X*f.sx-Z*f.sz)/(dx*f.sx+dz*f.sz-dy);
      if(!(t>=0 && t<first)) continue;
      const u=X+dx*t,v=Z+dz*t,a=u*f.a+v*f.b,b=u*f.c+v*f.d;
      if(a< -1e-7 || b< -1e-7 || a+b>1.0000001) continue;
      first=t; layer=f.layer;
    }
  }
  return y+dy*first;
}
if(process.argv[2]==='--review'){
  const items=['rank\tx\tz\tedge\tfrom\tbefore\tafter\told_ground_y\tnew_ground_y\tnew_foot_y'];
  for(const [i,{view:[x,z,n,m,d,h,k,u,,,f]}] of json(process.argv[3]).entries()){
    const now=cast(x+n*d,z+m*d,4,0,0,-1);
    const foot=cast(x+n*.055,z+m*.055,4,0,0,-1);
    items.push([i+1,x,z,k,f,u,layer,h,now.toFixed(3),foot.toFixed(3)].join('\t'));
  }
  writeFileSync(process.argv[4],items.join('\n')+'\n');
  process.exit(0);
}
const stats={}, rows=['edge\tx\tz\tfrom\tto\tdrop\toffset\tnx\tnz\th\tfoot\tbelow\twidth\tlength'];
for(const [kind,[x,z],[u,v]] of lines){
  const L=Math.hypot(u-x,v-z), n=Math.ceil(L/.35);
  const s=stats[kind]??={edges:0,rays:0,low:0,void:0};
  s.edges++;
  for(let i=0;i<n;i++) for(const side of [-1,1]){
    const ax=x+(u-x)*(i+.5)/n, az=z+(v-z)*(i+.5)/n, nx=(v-z)*side/L,nz=(x-u)*side/L;
    for(const d of [.2,.5,.8]){
      const px=ax+nx*d,pz=az+nz*d;
      const h=cast(px,pz,4,0,0,-1), from=layer;
      if(!Number.isFinite(h) || ['wall','tread','water','vault-bed'].includes(from)) continue;
      s.rays++;
      const y=cast(px,pz,h+1.64,nx*(.055-d),nz*(.055-d),-1.64);
      if(y>=h-.150001) continue;
      if(Number.isFinite(y)) s.low++; else s.void++;
      const hit=layer, foot=cast(ax+nx*.055,az+nz*.055,4,0,0,-1), below=layer;
      let width=0;
      for(let r=.055;r<d;r+=.05){
        if(cast(ax+nx*r,az+nz*r,4,0,0,-1)>=h-.150001) break;
        width=r+.025;
      }
      rows.push([kind,ax.toFixed(3),az.toFixed(3),from,hit,(h-y).toFixed(3),side*d,nx.toFixed(4),nz.toFixed(4),h.toFixed(3),foot.toFixed(3),below,width.toFixed(3),(L/n).toFixed(3)].join('\t'));
    }
  }
}
console.table(stats);
const temp=process.argv[2] ? null : mkdtempSync(join(tmpdir(),'feet-'));
const report=process.argv[2] ?? join(temp,'report.tsv');
writeFileSync(report,rows.join('\n')+'\n');
const local=join(homedir(),'.cache/tw-scratch/venv/bin/python');
const result=spawnSync(process.env.PYTHON ?? (existsSync(local)?local:'python3'),
  ['scripts/wall_places.py',report],{stdio:'inherit',env:{...process.env,OPENBLAS_NUM_THREADS:'1'}});
if(temp)rmSync(temp,{recursive:true});
if(result.error)throw result.error;
if(result.status!==0)process.exitCode=1;
// The reported viewpoint is farther back than the standard probes. Its
// whole sidewalk used to be below the eye probes, including their origins.
const atStreet=cast(1076.2,-358,4,0,0,-1);
const atWall=cast(1076.2,-358,atStreet+1.64,-1.05,0,-1.64);
console.log('Wien at (1076.2, -358): street',atStreet,'foot',atWall,layer);
if (!Number.isFinite(atStreet) || atWall<atStreet-.15) process.exitCode=1;

// Fixed control points, independent of floor numbering. Centres of the
// largest discs in the surveyed strips between sidewalk and parapet, from
// mend_wien.py (Wien multi-purpose map and LiDAR). For each choose the
// nearest approach from a street, never the bed on the other side.
const controls = [
  [944.487, -142.337], [936.905, -60.181], [978.097, -144.098], [1082.365, -409.241],
  [879.157, 59.933], [1048.27, -402.432], [1047.26, -394.367], [1045.272, -378.918],
  [1029.265, -319.29], [1018.256, -295.286], [1012.298, -282.371], [966.351, -187.293],
  [951.361, -156.29], [1104.252, -585.343], [1100.394, -553.077], [1067.066, -552.992],
  [1066.342, -549.367], [1099.114, -535.649], [1066.264, -541.806], [1065.349, -535.402],
  [1098.135, -528.614], [1063.274, -518.396], [1061.288, -502.909], [1060.3, -495.371],
  [1059.28, -487.362], [1058.28, -479.91], [1057.253, -471.902], [1056.259, -464.431],
  [1052.226, -432.433], [1050.547, -416.626], [1049.211, -409.567], [1103.645, -584.122],
  [957.061, -167.802], [945.894, -144.823], [861.209, 32.236], [854.698, 46.341],
];
let failed=0;
for(const [x,z] of controls) {
  let approach;
  for(const d of [.2,.5,.8]) {
    for(let k=0;k<32;k++){
      const u=d*Math.cos(k*Math.PI/16),v=d*Math.sin(k*Math.PI/16);
      const h=cast(x+u,z+v,4,0,0,-1);
      if(layer==='street'){ approach=[u,v,h]; break; }
    }
    if(approach) break;
  }
  const [u,v,h]=approach??[0,0,.2];
  const y=cast(x+u,z+v,h+1.64,-u,-v,-1.64);
  if(y<h-.15) {
    console.log('sunken pavement',x,z,'street',h.toFixed(2),'hit',y.toFixed(2),layer);
    failed++;
  }
}
console.log(controls.length,'Wien pavement controls,',failed,'sunken');
if(failed) process.exitCode=1;
