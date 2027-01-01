// node scripts/check_ceilings.mjs [--facets] [--covers] [--shops] [--fronts] [--interiors] [--routes] [--district] [walk name ...]
// Upward orthographic rays. Rasterise only the XZ footprints of triangles
// onto sampled walking positions, keeping the first visible face from below.
import { execFileSync } from 'node:child_process';
import { readFile, rm } from 'node:fs/promises';
import { stop } from 'esbuild';
import { soffitAngles } from './soffit_angles.mjs';
const facets = process.argv.includes('--facets');
import { openModels } from './walk_models.mjs';
import { landmarkWalks } from './walks.mjs';

const root = process.cwd(), walks = await landmarkWalks(root);
const { tmp, load, raw, city } = await openModels(root);
const errors = [];
function survey(name, group, samples, strict = true, defer = false) {
  const bins = new Map();
  for (const point of samples) {
    const key = Math.floor(point.x) * 65536 + Math.floor(point.z);
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(point);
  }
  group.updateMatrixWorld(true);
  group.traverseVisible(mesh => {
    if (!mesh.isMesh) return;
    const { index, attributes: { position: p, uv } } = mesh.geometry;
    const mat = mesh.material, map = mat.map?.image;
    const transform = mesh.matrixWorld.clone(), world = mesh.matrixWorld.clone();
    const a = mesh.position.clone(), b = a.clone(), c = a.clone();
    for (let k = 0; k < (mesh.isInstancedMesh ? mesh.count : 1); ++k) {
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt(k, transform);
        world.multiplyMatrices(mesh.matrixWorld, transform);
      }
      const n = index?.count ?? p.count;
      for (let i = 0; i + 2 < n; i += 3) {
        const ia = index ? index.getX(i) : i, ib = index ? index.getX(i+1) : i+1, ic = index ? index.getX(i+2) : i+2;
        a.fromBufferAttribute(p,ia).applyMatrix4(world);
        b.fromBufferAttribute(p,ib).applyMatrix4(world).sub(a);
        c.fromBufferAttribute(p,ic).applyMatrix4(world).sub(a);
        let patch;
        const det = b.x*c.z - b.z*c.x;
        if (Math.abs(det) < 1e-9) continue;
        const front = det > 0 ? mat.side !== 1 : mat.side !== 0;
        const x1 = Math.floor(a.x + Math.max(0,b.x,c.x)), z1 = Math.floor(a.z + Math.max(0,b.z,c.z));
        for (let x = Math.floor(a.x + Math.min(0,b.x,c.x)); x <= x1; x++)
          for (let z = Math.floor(a.z + Math.min(0,b.z,c.z)); z <= z1; z++) {
            const cell = bins.get(x*65536 + z);
            if (!cell) continue;
            for (const q of cell) {
              const dx = q.x-a.x, dz = q.z-a.z;
              const u = (dx*c.z - dz*c.x)/det, v = (dz*b.x - dx*b.z)/det;
              if (u < -1e-6 || v < -1e-6 || u+v > 1.000001) continue;
              const y = a.y + b.y*u + c.y*v;
              if (y < q.eye || y > q.top) continue;
              if (!front) { q.back = Math.min(q.back ?? Infinity,y); continue; }
              if (q.hit <= y) continue;
              if (facets) {
                if (!patch) {
                  const face = b.clone().cross(c).normalize(), n = mesh.geometry.attributes.normal;
                  const normals = [ia,ib,ic].map(i=>n ? a.clone().fromBufferAttribute(n,i).transformDirection(world) : face);
                  patch = { pts: [a.clone(),b.clone().add(a),c.clone().add(a)],face,normals };
                }
                q.patch=patch;
              }
              q.hit = y;
              q.ratio = 1;
              if (uv && map?.width > 1 && map.height > 1) {
                // Singular values of the map from an orthonormal triangle
                // basis to texels. Edge length ratios alone miss shear.
                const du = j => (uv.getX(j)-uv.getX(ia))*map.width*mat.map.repeat.x;
                const dv = j => (uv.getY(j)-uv.getY(ia))*map.height*mat.map.repeat.y;
                const len = b.length(), along = b.dot(c)/len, across = Math.sqrt(Math.max(0,c.lengthSq()-along*along));
                const r = du(ib)/len, s = dv(ib)/len, t = (du(ic)-r*along)/across, w = (dv(ic)-s*along)/across;
                const h = (r*r+s*s+t*t+w*w)/(2*Math.abs(r*w-s*t));
                q.ratio = Number.isFinite(h) ? h + Math.sqrt(Math.max(0,h*h-1)) : Infinity;
              }
            }
          }
      }
    }
  });
  if (defer) return;
  if (facets) {
    const bad = soffitAngles(samples);
    if (bad.length) {
      console.log('Facets', name, bad.length, 'worst', Math.max(...bad.map(f=>f.bend)).toFixed(2), 'degrees at', bad[0].mid.toArray());
      errors.push([name, 'faceted soffit']);
    }
  }
  const holes = samples.filter(q=>q.hit == null), reversed = samples.filter(q=>q.back < (q.hit ?? Infinity) - .005);
  const stretched = samples.filter(q=>q.ratio > 4);
  console.log(name, samples.length, 'rays;', holes.length, 'open;', reversed.length, 'back;', stretched.length, 'stretched');
  if (strict) for (const bad of [holes,reversed,stretched]) if (bad.length) errors.push([name,bad[0]]);
}

// The walking polygons include open plazas, stair landings and street
// extensions at entrances. Report these separately from known covered rays.
function inside(ring, x, z) {
  let odd = false;
  for (let i=0, j=ring.length-1; i<ring.length; j=i++) {
    const [u,v] = ring[i], [a,b] = ring[j];
    if ((v>z)!==(b>z) && x < u + (a-u)*(z-v)/(b-v)) odd = !odd;
  }
  return odd;
}
function positions({open,piers,y,raised=[]}) {
  const samples = [];
  for (const ring of [...open,...raised]) {
    const xs=ring.map(q=>q[0]), zs=ring.map(q=>q[1]);
    const mx=Math.max(...xs), mz=Math.max(...zs);
    for (let x=Math.min(...xs)+.23; x<mx; x+=.5)
      for (let z=Math.min(...zs)+.23; z<mz; z+=.5) {
        if (!inside(ring,x,z) || piers.some(p=>inside(p,x,z))) continue;
        samples.push({x,z,eye:y+1.6,top:y+24});
      }
  }
  return samples;
}
async function opera() {
  const m = await load('opera-vault', `export {operaVault} from './heroes/operaDetail';
    export {Mesh, Group, MeshBasicMaterial} from 'three';`);
  for (const [name,w,l,h,r] of [['Staatsoper arcade',4.6,28.05/7,4.12,1.76],['Staatsoper drive',4.7,5.1,4.32,1.98]]) {
    const group = new m.Group(), samples = [];
    for (const g of m.operaVault(w,l,h,r)) group.add(new m.Mesh(g,new m.MeshBasicMaterial()));
    for (let x=.01-w/2; x<w/2; x+=.065) for (let z=.01-l/2; z<l/2; z+=.065)
      samples.push({x,z,eye:1.84,top:6.8});
    survey(name,group,samples);
    const heights = samples.map(q=>q.hit);
    if (Math.max(...heights)-Math.min(...heights)<1.5) throw Error(name+' lost its vault');
  }
}

// Inspect the actual faces before backs() can hide reversed polygons.
async function porches() {
  const m = await load('porches', `export {wing} from './landmarks/burgtheater/wings';
    export {meshes} from './heroes/iconicKit';
    export {Kit} from './heroes/churchKit';
    export {buildMichaelerkirche} from './heroes/churchMichael';
    export {Group,MeshBasicMaterial} from 'three';`);
  const hall = new m.Group(), panels = [];
  hall.add(...m.meshes(m.wing(),{buildings:[]}));
  // Both wings come from this hall, mirrored around the theatre axis.
  for (let x=63.01;x<67.48;x+=.09) for (let z=-3.02;z<11.41;z+=.09)
    panels.push({x,z,eye:1.84,top:7.01});
  survey('Burgtheater carriage hall',hall,panels);
  if (panels.filter(q=>q.hit<6.96).length < panels.length * .15)
    throw Error('Burgtheater lost its coffers');
  const k = new m.Kit(), porch = new m.Group(), steps = [];
  m.buildMichaelerkirche(k);
  const stone = new m.MeshBasicMaterial();
  porch.add(...k.meshes(new Proxy({},{get:()=>stone})));
  for (let x=-3.1;x<3.1;x+=.08) for (let z=33.8;z<36.57;z+=.08)
    steps.push({x,z,eye:2.12,top:4.101});
  survey('Michaelerkirche portico',porch,steps);
}

// The two ramps, the restaurant and the quay are different storeys. Test
// below the steel skin, so an upward-facing walking surface cannot pass.
// Work from the surveyed deck and pier outlines, independent of the visual
// mesh. Never mistake an exposed staircase for a gap in the bridge.
async function rivers() {
  const m = await load('river-spans', `
    export {Part,meshes} from './heroes/iconicKit';
    export {Group} from 'three';
    export {flat2,deckAt} from './landmarks/water/plan';
    export {bridges as donaukanal,ROADS as canal} from './landmarks/donaukanal/bridges';
    export {frame} from './landmarks/water/deck';
    export {edges} from './landmarks/water/bridge';
    export {bridges as wienfluss,ROADS as river} from './landmarks/wienfluss/bridges';`);
  for (const key of ['wienfluss','donaukanal']) {
    const plan = JSON.parse(await readFile('src/geometry/landmarks/'+key+'/plan.json','utf8'));
    const concrete = new m.Part(), iron = new m.Part(), group = new m.Group();
    m[key](concrete,iron,plan);
    for (const p of [concrete,iron]) group.add(...m.meshes(p,{buildings:[]}));
    for (const d of plan.decks) {
      if (d.id === '5567693') continue; // Schiffstation, tested separately
      const frame = m.frame(concrete,d), [c,s] = d.u, points = [];
      const piers = d.piers.map(m.flat2);
      const road = m.canal[d.id] ?? m.river[d.id]?.[0];
      const [lo,hi] = m.edges(frame,0);
      const at = (u,v,h=frame.y(u,v)) => {
        // Rounded cutwaters extend beyond the mapped rectangular pier.
        if (road?.arch && road.pier && [lo+.95,hi-.95].some(z =>
          Math.hypot(u,v-z) < road.pier.foot/2)) return;
        const x=d.o[0]+u*c-v*s, z=d.o[1]+u*s+v*c;
        if (piers.some(p=>inside(p,x,z))) return;
        points.push({x,z,eye:d.id==='5574434' ? -7.5 : h-5.6,top:h+.4});
      };
      if (d.id === '5566767') {
        // The timber deck has deliberate open drainage joints.
        for (let i=0;i<135;i++) for (let v=-1.2;v<1.3;v+=.24) at(-20.3+(i+.5)*40.6/135,v);
      } else if (d.id === '5717448') {
        for (let u=-4.9;u<4;u+=.4) for (let v=-17-1.675*u;v<44.9-1.73*u;v+=.4) at(u,v,-5.5);
      } else {
        const spans=road?.supports ?? (d.id==='5574434' ? [-15.2,15.2] : []);
        for (let v=lo+.24;v<hi-.2;v+=.42) for (let u=spans[0]+.25;u<spans.at(-1)-.2;u+=.42)
          at(u+v*(road?.skew??0),v,m.river[d.id]?.[1] ? .1 : undefined);
      }
      if (!points.length) throw Error('Missing bridge span '+d.id);
      survey(key+'/'+d.id,group,points);
    }
  }
}

async function courts() {
  const { group } = await raw('melkerhof');
  const { Raycaster,Vector3 } = await load('through-courts',"export { Raycaster,Vector3 } from 'three'");
  const l=Math.hypot(-28.83,-55.86), a=-28.83/l, b=-55.86/l;
  const at=(g,d)=>[-449.64+a*g+b*d,-690.6+b*g-a*d];
  group.updateMatrixWorld(true);
  const points=[];
  for (const [g,start,end] of [[14.9,.42,9.23],[47.9,.42,14.41],[14.9,22.43,31.54]]) {
    for (let d=start+.2;d<end-.2;d+=.17) for (let i=-1;i<1.01;i+=.16) {
      const [x,z]=at(g+i,d);
      points.push({x,z,eye:1.87,top:4.1});
    }
    // A dark false door or a generated window wall can hide under a
    // perfectly intact vault. Look across both thresholds from the yard.
    for (const offset of [-.8,0,.8]) {
      const d=start>1 ? start-2 : start+.9;
      const [x,z]=at(g+offset,d);
      const ray=new Raycaster(new Vector3(x,1.87,z),new Vector3(b,0,-a),0,end-d+2);
      if (ray.intersectObject(group,true).length) throw Error('Blind Melkerhof passage at '+g+', '+start);
    }
  }
  survey('Melkerhof',group,points);
}

async function landing() {
  const m = await load('schiffstation', `
    export {station,ROOF,WEST,EAST,lining} from './landmarks/donaukanal/station';
    export {DECK,FLOOR} from './landmarks/donaukanal/afloat';
    export {Part} from './heroes/iconicKit';
    export {Mesh,BufferGeometry,BufferAttribute,MeshBasicMaterial} from 'three';`);
  const part = new m.Part();
  const lamps = m.station(part,-6.2);
  if (lamps.length !== 7 || lamps.some(l => !Number.isFinite(l.y) || l.y < -6.4 || l.y > -6.23))
    throw Error('Schiffstation uplights are missing or above the quay');
  // Isolate the cladding. V-shaped legs span the camera plane on the
  // quay, so an eye inside a steel tube would see its backface first.
  const panels = [], pos = part.pos;
  part.tint.forEach((mat,i) => {
    if (mat === m.lining) panels.push(...pos.subarray(i*9,i*9+9));
  });
  part.free();
  const g = new m.BufferGeometry().setAttribute('position',new m.BufferAttribute(new Float32Array(panels),3));
  const skin = new m.Mesh(g,new m.MeshBasicMaterial());
  for (const [name,ring,y] of [['quay',m.DECK,-6.2],['west ramp',m.WEST,m.FLOOR],
    ['east ramp',m.EAST,m.FLOOR],['restaurant',m.ROOF,m.FLOOR]]) {
    const points = positions({open:[ring],piers:[],y});
    if (!points.length) throw Error('Missing '+name+' plan');
    for (const p of points) p.top = y<0 ? m.FLOOR-1.24 : 4.3;
    survey('Schiffstation '+name,skin,points);
  }
}

async function below() {
  const bridge = await load('span', "export {world,low} from './landmarks/hohe-bruecke/plan'");
  const street = [];
  for (let u=-4; u<=4; u+=.15) for (let v=-7; v<=7; v+=.15) {
    const [x,z] = bridge.world(u,v);
    street.push({x,z,eye:bridge.low(u,v)+1.7,top:.6});
  }
  survey('Hohe Brücke',(await raw('hohe-bruecke')).group,street);
  // Check both walls under the arch in the bridge's own coordinates.
  // The blind arches stand behind the five curved marble piers. A single
  // olive sheet once looked almost identical in the vertical coverage test.
  const v=await load('bridge-niches',`
    export { Part } from './heroes/iconicKit';
    export { vault } from './landmarks/hohe-bruecke/vault';
    export { NF,SF,HALF,SPRING } from './landmarks/hohe-bruecke/plan';
    export { Mesh, MeshBasicMaterial, Raycaster, Vector3, BufferAttribute, BufferGeometry } from 'three';`);
  const p=new v.Part();
  v.vault(p,bridge.low(0,0)+.12);
  // Bound the blue deficit of the crown paint. The old sunlit rail
  // paint was 29 sRGB steps yellower here, before any scene lighting.
  const positions=p.pos;
  const steel=p.tint.filter((_,i)=>positions[i*9+1]>v.SPRING+3 && Math.abs(positions[i*9])<1.8);
  const yellow=m=>{
    const rgb=parseInt(m.split('#').at(-1),16);
    return Math.max(rgb>>16,(rgb>>8)&255)-(rgb&255);
  };
  if (!steel.length || steel.some(m=>yellow(m)>15)) throw Error('Check the sheltered steel against Tiefer Graben 08');
  const wall=new v.Mesh(new v.BufferGeometry().setAttribute('position',new v.BufferAttribute(p.pos,3)),new v.MeshBasicMaterial());
  const narrow=(v.SF-v.NF-4*1.9)/5;
  for (const side of [-1,1]) {
    let z=v.NF;
    for (let i=0;i<9;i++) {
      const width=i%2 ? 1.9 : narrow;
      const ray=new v.Raycaster(new v.Vector3(0,v.SPRING+.52,z+width/2),new v.Vector3(side,0,0));
      const x=ray.intersectObject(wall)[0]?.distance;
      if (!(x>v.HALF-.7 && x<v.HALF && (i%2 ? x>v.HALF-.16 : x<v.HALF-.3)))
        throw Error('Missing bridge niche or pier '+side+'/'+i);
      z+=width;
    }
  }
  p.free();
  const station = await load('pit', `export {level} from './landmarks/schottentor/level';
    export {clear,PLATFORM} from './landmarks/schottentor/form';`);
  const hall = [];
  for (let x=-659; x<-571; x+=.42) for (let z=-917; z<-840; z+=.42) {
    if (!station.clear(x,z,.4)) continue;
    const q=station.level(x,z,station.PLATFORM);
    if (q?.kind==='hall') hall.push({x,z,eye:q.y+1.6,top:0});
  }
  if (!hall.length) throw Error('No station hall');
  survey('Schottentor',(await raw('schottentor')).group,hall);
}

// Keep OSM way IDs. A covered way can be split into several line strings,
// and a tag alone cannot distinguish a walkable passage from a locked yard.
async function routes() {
  const outline = JSON.parse(await readFile('src/outline.json','utf8'));
  const ways = JSON.parse(execFileSync('python3', ['-I','-c',`
import json, math, xml.etree.ElementTree as ET
nodes,ways={},[]
for _,e in ET.iterparse('scripts/raw_osm_wide.xml'):
 if e.tag not in ('node','way'): continue
 i=e.get('id')
 if e.tag=='node':
  nodes[i]=[round((float(e.get('lon'))-16.37)*111195*math.cos(math.radians(48.2061)),2),round((48.2061-float(e.get('lat')))*111195,2)]
 else:
  t={a.get('k'):a.get('v') for a in e.findall('tag')}
  if t.get('tunnel')=='building_passage' or t.get('covered')=='yes' and 'highway' in t:
   if t.get('foot')!='no' and t.get('access') not in ('private','no') and t.get('area')!='yes' and not t.get('layer','0').startswith('-'):
    ways.append([i,t,[nodes[n.get('ref')] for n in e.findall('nd') if n.get('ref') in nodes]])
 e.clear()
print(json.dumps(ways))
`], {encoding:'utf8'}));
  let count = 0;
  for (const [id,tags,line] of ways) {
    if (!line.some(([x,z]) => inside(outline,x,z))) continue;
    const plans = new Set();
    for (let j=1;j<line.length;j++) {
      const [a,b] = line[j-1], [u,v] = line[j];
      const n = Math.ceil(Math.hypot(u-a,v-b)*2);
      for (let i=0;i<n;i++) {
        const x=a+(u-a)*(i+.5)/n, z=b+(v-b)*(i+.5)/n;
        for (const [name,plan] of Object.entries(walks))
          if (plan.open.some(r=>inside(r,x,z))) plans.add(name);
      }
    }
    count++;
    console.log(id,tags.name ?? '',tags.highway ?? '',tags.tunnel ?? 'covered',line[0],line.at(-1),[...plans].join(', '));
  }
  console.log(count,'mapped covered ways inside the outline, including service and transit alignments');
}

// Use the saved walking axes as an independent contract. A removed front
// must leave a hole in this test even if its plan no longer declares a way.
async function vestibules() {
  const {drawFront,STREETS,Group,Mesh,MeshBasicMaterial,BufferGeometry,BufferAttribute,normals} =
    await load('fronts', `import './fronts/pieces'; export {normals} from './heroes/iconicKit'; export {drawFront} from './fronts/build';
      export {STREETS} from './fronts/streets';
      export {Group,Mesh,MeshBasicMaterial,BufferGeometry,BufferAttribute} from 'three';`);
  const fronts = new Group(), stone = new MeshBasicMaterial();
  const facades = JSON.parse(await readFile('public/data/facades.json','utf8'));
  const axes = JSON.parse(await readFile('src/geometry/life/vestibules.json','utf8'));
  for (const {fronts:plans} of Object.values(STREETS)) for (const plan of plans) {
    if (!plan.open) continue;
    const house = city.all.find(b=>b.id === plan.house);
    if (!house) continue;
    const o = house.outer, n = o.length;
    const near = axes.filter(([x,z])=>o.some(([a,b],i)=>{
      const dx=o[(i+1)%n][0]-a, dz=o[(i+1)%n][1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      return Math.hypot(x-a-t*dx,z-b-t*dz)<4;
    }));
    if (!near.length) continue;
    const back = o.reduce((sum,[x,z],i)=>sum+x*o[(i+1)%n][1]-z*o[(i+1)%n][0],0)<0;
    const p = drawFront(plan,back ? [...o].reverse() : o,e=>back ? (2*n-2-e)%n : e,facades[plan.house]?.kind);
    // Keep the passage, release the upper floors and the other façades.
    const pos = p.pos, kept=[], nor=facets ? normals(p) : null, keptNor=[];
    for (let i=0;i<pos.length;i+=9) {
      if (Math.min(pos[i+1],pos[i+4],pos[i+7])>10 || Math.max(pos[i+1],pos[i+4],pos[i+7])<1.64) continue;
      if (near.some(([x,z,u,v,w])=>Math.min(pos[i],pos[i+3],pos[i+6])<=Math.max(x,u)+w &&
          Math.max(pos[i],pos[i+3],pos[i+6])>=Math.min(x,u)-w &&
          Math.min(pos[i+2],pos[i+5],pos[i+8])<=Math.max(z,v)+w &&
          Math.max(pos[i+2],pos[i+5],pos[i+8])>=Math.min(z,v)-w)) {
        kept.push(...pos.subarray(i,i+9));
        if(nor) keptNor.push(...nor.subarray(i,i+9));
      }
    }
    const g = new BufferGeometry().setAttribute('position',new BufferAttribute(new Float32Array(kept),3));
    if (nor) g.setAttribute('normal',new BufferAttribute(new Float32Array(keptNor),3));
    fronts.add(new Mesh(g,stone));
    p.free();
  }
  // Include the double-height Ringstrassen-Galerien entrance.
  const points = [];
  for (const [x,z,u,v,w] of axes) {
    const length = Math.hypot(u-x,v-z), dx = (u-x)/length, dz = (v-z)/length;
    for (let t=.35; t<length-.35; t+=.16) for (let side=.4-w/2; side<w/2-.39; side+=.15)
      points.push({x:x+dx*t-dz*side,z:z+dz*t+dx*side,eye:1.64,top:10});
  }
  if (!points.length) throw Error('No vaulted entrances');
  survey(axes.length+' vaulted street entrances',fronts,points);
}

// Stream transformed triangles out of the modelling kits. Keeping the
// carpenter's full carved surfaces in a second scene costs several GB.
// All packed shop windows come from these full offline models. Diglas has
// three apertures cut from the same room. Test its ceiling just once.
async function bakedShops() {
  const registry = JSON.parse(await readFile('src/geometry/interiors.json','utf8'));
  const slugs = [...new Set(registry.map(r => r.slug.replace(/^diglas-.+$/, 'diglas')))];
  const m = await load('baked-ceilings',`
    export { Box3, DoubleSide, Group, InstancedMesh, Matrix4, MeshBasicMaterial } from 'three';
    ${slugs.map((slug,i)=>`export { room as make${i} } from '../../interiors/${slug}/room';`).join('\n')}`);
  for (const [i,slug] of slugs.entries()) {
    const room=m['make'+i]();
    // The offline path tracer flips a back-facing normal toward the
    // ray (interiors/engine). Curved shells can be lit on either side.
    const [w,h,d]=room.size, group=new m.Group(), material=new m.MeshBasicMaterial({side:m.DoubleSide});
    const points=[];
    for (let x=-w/2+.12; x<w/2-.1; x+=.21) for (let z=-d+.13; z<-.1; z+=.21)
      points.push({x,z,eye:1.64,top:h+.2});
    // Skip displays below the ceiling. From some sample positions the
    // eye would otherwise start inside a shelf or a stock cupboard.
    for (const {geometry,places=[new m.Matrix4()]} of room.things) {
      geometry.computeBoundingBox();
      const box=new m.Box3();
      const above=places.filter(p=>{
        box.copy(geometry.boundingBox).applyMatrix4(p);
        return box.max.y>=h-.1 && box.min.y>1.65;
      });
      if (!above.length) continue;
      const mesh=new m.InstancedMesh(geometry,material,above.length);
      above.forEach((p,j)=>mesh.setMatrixAt(j,p));
      group.add(mesh);
    }
    if (!points.length || !room.lamps.length) throw Error('Missing dimensions or lights '+slug);
    survey('Shop '+slug,group,points);
  }
}

// Measure each end profile against triangles from other pieces. Test each
// generator of a boss skirt separately, so one good side cannot hide a gap.
// Collect the profiles first and index them by metre to stream the shell.
function vaultJoints(m) {
  const bins = new Map(), ends = [], crowns = new Map();
  const vec = p => new m.Vector3(...p);
  const k = new m.InKit();
  let id = 0, owner = 0;
  function cells(a,b,c,visit) {
    for (let x=Math.floor(Math.min(a.x,b.x,c.x)-.01);x<=Math.max(a.x,b.x,c.x)+.01;x++)
      for (let z=Math.floor(Math.min(a.z,b.z,c.z)-.01);z<=Math.max(a.z,b.z,c.z)+.01;z++)
        visit(x*65536+z);
  }
  k.tri = () => {};
  k.joint = (kind,profiles,shoulders) => {
    if (!kind || (k.which && k.which!=='near')) return;
    ++id;
    if (kind==='rim') crowns.set(id,{sides:profiles.length, ribs:new Set()});
    for (const [i,profile] of profiles.entries()) {
      // When a foot dies inside its pier the cut itself is hidden. Test
      // the actual arrises of that last segment as they enter the stone.
      const path=[];
      for (const [j,p] of profile.entries()) {
        path.push(vec(k.place(p)));
        if (shoulders) path.push(vec(k.place(shoulders[i][j])),vec(k.place(p)));
      }
      const end={id,kind,path,dist:Infinity};
      ends.push(end);
      const box=new m.Box3().setFromPoints(path).expandByScalar(.01);
      end.box=box;
      cells(box.min,box.max,box.max,key=>{
        if (!bins.has(key)) bins.set(key,[]);
        bins.get(key).push(end);
      });
    }
  };
  m.shell(k);
  const surface = new m.InKit();
  const tri = new m.Triangle(), ray = new m.Ray(), hit = new m.Vector3(), box = new m.Box3();
  id=0;
  surface.joint = kind => { owner=kind && (!surface.which || surface.which==='near') ? ++id : 0; };
  surface.tri = (t,a,b,c) => {
    if (surface.which && surface.which!=='near') return;
    tri.a.fromArray(surface.place(a));
    tri.b.fromArray(surface.place(b));
    tri.c.fromArray(surface.place(c));
    if (tri.getArea()<1e-12) return;
    box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
    cells(tri.a,tri.b,tri.c,key=>{
      const near=bins.get(key);
      if (!near) return;
      for (const e of near) {
        const crown = e.kind==='rib' && crowns.get(owner);
        if (owner===e.id || (!crown && e.dist===0) || !box.intersectsBox(e.box)) continue;
        if (crown && crown.ribs.has(e.id)) continue;
        let distance=Infinity;
        for (const [i,p] of e.path.entries()) {
          distance=Math.min(distance,tri.closestPointToPoint(p,hit).distanceTo(p));
          if (!i) continue;
          const q=e.path[i-1];
          ray.origin.copy(q);
          ray.direction.subVectors(p,q).normalize();
          if (ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit) && hit.distanceTo(q)<=p.distanceTo(q)) {
            distance=0;
            break;
          }
        }
        e.dist=Math.min(e.dist,distance);
        if (crown && distance<=.01) crown.ribs.add(e.id);
      }
    });
  };
  m.shell(surface);
  // A broken diagonal can still touch the plaster. Count the ribs that
  // actually enter the two round reveals and the octagonal tower hatch.
  const joins=[...crowns.values()].filter(c=>c.sides===8 || c.sides===40).map(c=>c.ribs.size).sort((a,b)=>a-b);
  console.log('Stephansdom ribs meeting the three rings',joins);
  if (joins.join()!=='6,6,8') errors.push('Detached ribs at Stephansdom openings');
  for (const kind of ['rib','rim']) {
    const part=ends.filter(e=>e.kind===kind), bad=part.filter(e=>!(e.dist<=.01));
    if (!part.length || bad.length) {
      errors.push(kind+' contact failed '+bad.length+'/'+part.length);
      console.error(kind,bad.slice(0,8).map(e=>[e.id,e.path[0].toArray(),e.dist]));
    }
    console.log('Stephansdom',kind,part.length,'samples,',bad.length,'over 1 cm');
  }
}

async function interiors() {
  const m = await load('ceilings-inside',`
    export { InKit } from './dom/insideKit';
    export { shell } from './dom/shell';
    export { Plan } from './dom/plan';
    export { AXIS } from './heroes/domRoof';
    export { HallKit } from './prunksaal/kit';
    export { dome,arch } from './prunksaal/oval';
    export { columns,ceiling } from './prunksaal/wing';
    export { Rooms } from './prunksaal/ways';
    export { Box3, Ray, Triangle, Vector3, Group, Mesh, MeshBasicMaterial, BufferAttribute, BufferGeometry } from 'three';`);
  const test = (name, boxes, palace, draw) => {
    const points = [];
    const plan = palace ? new m.Rooms() : new m.Plan([]);
    const open = (x,z) => {
      // The west chapels stand behind grilles. Check those vaults too.
      if (!palace && x < -19 && Math.abs(z-m.AXIS)>13) return true;
      // The choir's two outside corners are chamfered, not rectangular.
      return [[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([u,v])=>{
        const p = new m.Vector3(x+u,palace ? 8.9 : .24,z+v);
        return plan.free(p,p)===true;
      });
    };
    for (const [x0,x1,z0,z1,eye,top] of boxes)
      for (let x=x0+.073;x<x1;x+=.22) for (let z=z0+.063;z<z1;z+=.22)
        if (open(x,z)) points.push({x,z,eye,top});
    if (!points.length) throw Error('No ceiling rays for '+name);
    const g = new m.BufferGeometry(), mat = new m.MeshBasicMaterial();
    const mesh = new m.Mesh(g,mat);
    const original = m.InKit.prototype.tri;
    const buf = new Float32Array(9*32000);
    let n=0;
    function flush() {
      if (!n) return;
      g.setAttribute('position',new m.BufferAttribute(buf.subarray(0,n),3));
      survey(name,mesh,points,false,true);
      n=0;
    }
    m.InKit.prototype.tri = function(t,a,b,c) {
      if (this.level && this.level!=='near') return;
      const u=this.place(a),v=this.place(this.flip?c:b),w=this.place(this.flip?b:c);
      if (Math.max(u[1],v[1],w[1])<1.6) return;
      buf.set(u,n); buf.set(v,n+3); buf.set(w,n+6);
      if ((n+=9)===buf.length) flush();
    };
    try { draw(); flush(); } finally { m.InKit.prototype.tri=original; }
    survey(name,new m.Group(),points);
  };
  const z=m.AXIS;
  const nave=[[-17.9,71.8,z-4.7,z+4.7,2,29],[-29,-20.4,z-4.5,z+4.5,2,14]];
  for (const s of [-1,1]) for (const [l,r,a,b] of [[-18,62,7.3,16.1],[22,29,17.5,30],[-29.8,-20,13.5,19.5]])
    nave.push([l,r,z+(s<0?-b:a),z+(s<0?-a:b),2,25]);
  vaultJoints(m);
  test('Stephansdom shell',nave,false,()=>m.shell(new m.InKit()));
  test('Prunksaal wings and oval',[[-37.9,37.9,-4.8,4.8,2,31],[-3,3,-10,10,2,31]],true,()=>{
    const k=new m.HallKit(7); k.only='frame';
    for (const x of [-1,1]) {
      k.at(0,0,0,0,()=>{m.arch(k);m.columns(k);m.ceiling(k)},[x,1,1]);
      for (const z of [-1,1]) k.at(0,0,0,0,()=>m.dome(k),[x,1,z]);
    }
  });
}

async function covers() {
  const m = await load('street-covers',`
    export { Group, Mesh, MeshBasicMaterial, BufferGeometry, BufferAttribute, DoubleSide } from 'three';
    export { gableHut,eaveHut,archHut } from './christmas/markets';
    export { umbrella,shelterRoof,parasolPole,parasolHeight,buildPavilions } from './streetscape';
    export { hash } from './cafeLayout';
    export { Kit } from './kit';
    export { awning } from './fronts/cloth';
    export { Part } from './heroes/iconicKit';
    export { streetKiosk } from './kiosk';
    export { outlying } from './kioskSites';
    export { buildBitzinger } from './heroes/bitzinger';
    export { buildStands,isStand } from './stands';`);
  const mat=new m.MeshBasicMaterial();
  const cloth=new m.MeshBasicMaterial({side:m.DoubleSide});
  const sample=(x0,x1,z0,z1,eye=1.68,top=4,step=.07)=>{
    const points=[];
    for (let x=x0+.013;x<x1;x+=step) for (let z=z0+.017;z<z1;z+=step) points.push({x,z,eye,top});
    return points;
  };
  for (const fine of [true,false]) {
    const lod=fine?'near':'far';
    for (const [name,hut,span,depth] of [['Am Hof',m.gableHut,1.35,1.4],['Freyung',m.eaveHut,1.4,1.5],['Stephansplatz',m.archHut,1.38,1.59]]) {
      // Sample the projection beyond the service counter, clear of the display.
      survey(name+' hut '+lod,new m.Mesh(hut(fine),mat),sample(-span,span,1.13,depth,1.68,4,.035));
    }
    for (const round of [true,false]) {
      const points=sample(-.49,.49,-.49,.49,-.4,1,.022).filter(({x,z})=>!round || Math.hypot(x,z)<.46);
      const canopy=new m.Mesh(m.umbrella(fine,round),cloth);
      // Every undirected edge between the skirt and the roof needs
      // the same two endpoints in both pieces, even on a far model.
      const edge=new Map(), pos=canopy.geometry.attributes.position;
      const key=i=>[pos.getX(i),pos.getY(i),pos.getZ(i)].map(v=>Math.round(v*1e5)).join(',');
      for (let i=0;i<pos.count;i+=3) {
        const skirt=Math.min(...[0,1,2].map(j=>pos.getY(i+j)))<-.14;
        for (let j=0;j<3;j++) {
          const a=i+j,b=i+(j+1)%3;
          if (pos.getY(a)<-.051 || pos.getY(b)<-.051) continue;
          const k=[key(a),key(b)].sort().join('/');
          edge.set(k,(edge.get(k)??0)|(skirt?1:2));
        }
      }
      const hem=[...edge.values()].filter(v=>v&1);
      if (hem.length<8 || hem.some(v=>v!==3)) throw Error('Detached '+lod+' parasol valance');
      // A bare canopy also passes the coverage test. Probe the eight
      // stretcher and rib pairs from below, clear of the central collar.
      for (let i=0;i<8;i++) {
        const angle=i*Math.PI/4, radius=!round && i%2 ? Math.SQRT1_2 : .5;
        for (const [t,top] of [[.2,.28],[.63,.22]]) {
          const q={x:radius*t*Math.cos(angle),z:radius*t*Math.sin(angle),eye:-.4,top};
          survey('parasol hardware',canopy,[q],false,true);
          if (q.hit==null) throw Error('Missing '+lod+' parasol support '+i+' at '+t);
        }
      }
      survey((round?'Round':'Square')+' parasol '+lod,canopy,points);
    }
  }
  for (const shape of ['basket','open','shut']) {
    const p=new m.Part();
    m.awning(p,{shape,d:1.5,m:'#925539',stripe:'#cdbd9d'},-1.5,1.5,3.8,0);
    const g=new m.BufferGeometry().setAttribute('position',new m.BufferAttribute(p.pos,3));
    const points=sample(-1.43,1.43,.13,shape==='shut'?.26:1.46,1.64,4,.047)
      .filter(({x,z})=>shape!=='basket' || x*x+z*z<1.38**2);
    survey('Awning '+shape,new m.Mesh(g,mat),points);
    p.free();
  }
  const {shelters,umbrellas,pavilions,kiosks}=JSON.parse(await readFile('public/data/streetscape.json','utf8'));
  const pole=m.parasolPole().shape();
  pole.computeBoundingBox();
  let count=0, oldGap=0;
  for (const {x,z,w,d,on} of umbrellas) if (!on) {
    const {scale,eave,rise}=m.parasolHeight(w,d,m.hash(x,z));
    const top=eave+.62*rise;
    if (Math.abs(pole.boundingBox.max.y*scale-top)>.01) throw Error('Parasol shaft misses its crown');
    if (top-pole.boundingBox.max.y>.01) oldGap++;
    count++;
  }
  console.log(count,'street parasol shafts,',oldGap,'short at fixed height, 0 now');
  // The old flat glass plate hid a missing intrados from coverage rays.
  // Check the solid canopy alone, including the projected eaves.
  const kit=new m.Kit(), roof=[];
  for (const [x,z,yaw,len,dep,type] of shelters) {
    const l=Math.min(len,12), c=Math.cos(yaw), s=Math.sin(yaw);
    m.shelterRoof(kit,type==='granite',l,dep,x,0,z,yaw);
    for (const p of sample(-dep/2-.1,dep/2+.1,-l/2-.1,l/2+.1,1.68,4,.11))
      roof.push({...p,x:x+c*p.x+s*p.z,z:z-s*p.x+c*p.z});
  }
  if (!roof.length) throw Error('No tram shelters');
  survey(shelters.length+' tram shelters',new m.Mesh(kit.shape(),mat),roof);
  const entrances=new m.Group();
  m.buildPavilions(entrances,{pavilions},new m.MeshBasicMaterial());
  for (const [i,[kind,,flat]] of pavilions.entries()) {
    const poly=[];
    for (let j=0;j<flat.length;j+=2) poly.push([flat[j],flat[j+1]]);
    const xs=poly.map(a=>a[0]), zs=poly.map(a=>a[1]);
    // The ticket kiosk is a closed block beside the stairs. Keep the
    // probes in the stair opening, not inside the steel cabinet.
    const [dx,dz]=poly.map(([x,z],j)=>[x-poly[(j+1)%poly.length][0],z-poly[(j+1)%poly.length][1]])
      .sort((a,b)=>Math.hypot(...b)-Math.hypot(...a))[0];
    const across=(x,z)=>(z*dx-x*dz)*Math.sign(dx)/Math.hypot(dx,dz);
    const lip=Math.max(...poly.map(([x,z])=>across(x,z)));
    const pts=sample(Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),2.14,9,.14)
      .filter(({x,z})=>kind!=='garage' || across(x,z)>lip-2.45)
      .filter(({x,z})=>[[0,0],[.36,0],[-.36,0],[0,.36],[0,-.36]].every(([u,v])=>inside(poly,x+u,z+v)));
    if (!pts.length) throw Error('Empty pavilion '+i);
    survey('Pavilion '+i+' '+kind,entrances,pts);
  }
  const {buildings}=JSON.parse(await readFile('public/data/innere-stadt.json','utf8'));
  // Seven individually modelled outlying kiosks and Bitzinger are not
  // in buildStands. Probe their actual canopies, outside the display cases.
  const partMesh=p=>new m.Mesh(new m.BufferGeometry().setAttribute('position',new m.BufferAttribute(p.pos,3)),mat);
  for (const [x,,,,name] of kiosks) {
    const p=m.streetKiosk(x,name);
    if (!p) continue;
    const [id,ring]=m.outlying[x], inner=ring.map(([u,v])=>[u*.92,v*.92]);
    const xs=ring.map(a=>a[0]), zs=ring.map(a=>a[1]);
    const points=sample(Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),1.68,3,.059)
      .filter(({x,z})=>inside(ring,x,z) && !inside(inner,x,z));
    if (!points.length) throw Error('No kiosk eave '+id);
    survey('Outlying '+id,partMesh(p),points);
    if (points.some(q=>!(q.hit<=2.62))) throw Error('Missing underside '+id);
    p.free();
  }
  const b=buildings.find(b=>b.id==='w202489567');
  const p=m.buildBitzinger(b);
  const [a,c,d]=b.outer;
  const hw=Math.hypot(c[0]-a[0],c[1]-a[1])/2, hd=Math.hypot(c[0]-d[0],c[1]-d[1])/2;
  const cx=b.outer.reduce((r,v)=>r+v[0],0)/4, cz=b.outer.reduce((r,v)=>r+v[1],0)/4;
  const co=(c[0]-a[0])/(2*hw), si=(c[1]-a[1])/(2*hw);
  const eave=sample(-hw-.5,hw+1.3,-hd-.5,hd+.9,1.74,4.2,.07)
    .filter(({x,z})=>Math.abs(x)>hw+.15 || Math.abs(z)>hd+.15)
    .map(({x,z,...q})=>({...q,x:cx+co*x-si*z,z:cz+si*x+co*z}));
  survey('Bitzinger',partMesh(p),eave);
  p.free();
  // Reuse the actual wall kit for door niches and shop windows. The
  // arched head is a set of stone segments all the way back to the sash.
  for (const arch of [false,true]) for (const lo of [0,.86]) {
    const wall=new m.Part(), points=[];
    for (let i=0;i<12;i++) {
      const w=1.1+.2*i,x=5*i,depth=.1+.035*i;
      wall.wall('#c6b69e',x-2,x+2,0,4,[{x,w,lo,hi:3.5,arch}],0,depth);
      points.push(...sample(x-w/2+.012,x+w/2-.012,-depth,-.008,1.7,3.52,.031));
    }
    survey((lo?'Window':'Door')+(arch?' arch':' lintel'),partMesh(wall),points);
    wall.free();
  }
  const sites=buildings.filter(m.isStand);
  if (!sites.length) throw Error('No mapped stand roofs');
  const stands=m.buildStands(sites,null,()=>[]);
  for (const {id,outer} of sites) {
    const xs=outer.map(a=>a[0]), zs=outer.map(a=>a[1]);
    const points=sample(Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),2.42,4,.12)
      .filter(({x,z})=>[[0,0],[.1,0],[-.1,0],[0,.1],[0,-.1]].every(([u,v])=>inside(outer,x+u,z+v)));
    if (!points.length) throw Error('Empty kiosk footprint '+id);
    survey('Stand '+id,stands,points);
  }
}

async function district() {
  const byModel = new Map();
  for (const [key, footprint] of Object.entries(walks)) {
    if (key === 'hofburg/michaelertor') continue;
    const model = key === 'terraces/palais-coburg' ? 'east/Palais Coburg' : key.startsWith('hofburg/') ? 'hofburg' : key.replace(/^(steps|supports|terraces)\//,'');
    if (key.startsWith('passages/')) continue; // built with street fronts
    if (!byModel.has(model)) byModel.set(model,[]);
    byModel.get(model).push([key,footprint]);
  }
  const selected = process.argv.slice(2).filter(a=>!a.startsWith('--'));
  for (const [key, plans] of byModel) {
    if (selected.length && !selected.includes(key)) continue;
    const {group} = await raw(key);
    for (const [name, footprint] of plans) survey(name,group,positions(footprint),false);
    group.traverse(o=>o.geometry?.dispose());
    global.gc?.();
  }
}

try {
  // Guard the architectural patina shader at the wall-to-vault transition.
  const shader = await readFile('src/render/shading.ts','utf8');
  const patina = shader.slice(shader.lastIndexOf('void gPatina(')).split('\n}')[0];
  if (!patina.includes('smoothstep( 0.04, 0.35, -n.y )') ||
      !patina.includes('if ( dry < 1.0 ) gExposedPatina(') ||
      /streak|splash|S_RUNS|damp/.test(patina)) throw Error('Rain or ground dirt reaches the underside');
  const M = await load('gates', `export {buildBurgtor} from './heroes/burgtor';
    export {meshes} from './heroes/iconicKit'; export {Group} from 'three';
    export {buildHofburgPassages} from './heroes/hofburgPassages';
    export * from './heroes/hofburgWays';`);
  const gate = new M.Group();
  gate.add(...M.meshes(M.buildBurgtor(), {buildings:[]}));
  const rays = [];
  for (let bay=-2; bay<=2; ++bay) for (const side of [-1.2,0,1.2]) for (let j=1; j<184; ++j) {
    const u=bay*5.45+side, v=j/10;
    rays.push({x:-548.25+.6659*u+.746*v,z:56+.746*u-.6659*v,eye:1.82,top:9.3});
  }
  survey('Burgtor',gate,rays);
  const halls = M.buildHofburgPassages({ buildings: [] }, []);
  const paint = halls.getObjectByName('schweizertor-fresco');
  if (!paint) throw Error('Missing heraldic vault');
  paint.material.map = {image:{width:1920,height:1280},repeat:{x:1,y:1}};
  for (const [name,way] of Object.entries({Schweizertor:M.SCHWEIZERTOR, Hofdurchgang:M.HOFDURCHGANG,
    Bibliothek:M.BIBLIOTHEK, Leopold1:M.LEOPOLD[0], Leopold2:M.LEOPOLD[1], Schauflertor:M.SCHAUFLERTOR})) {
    const len=M.lengthOf(way), dx=(way.b[0]-way.a[0])/len, dz=(way.b[1]-way.a[1])/len;
    const samples=[];
    for (let t=name==='Schweizertor'?.74:.15; t<len-.1; t+=.10) {
      const exit=way===M.SCHAUFLERTOR && t>M.SCHAUFLER.room.from;
      const hall = way === M.SCHWEIZERTOR && t > M.SWISS_HALL.front + 0.35 && t < M.SWISS_HALL.rear - 0.35;
      const x0 = hall ? M.SWISS_HALL.left : exit ? M.SCHAUFLER.exit.x0 : -way.hw;
      const x1 = hall ? M.SWISS_HALL.right : exit ? M.SCHAUFLER.exit.x1 : way.hw;
      for (let u=x0+.32; u<x1-.30; u+=.15) samples.push({
        x:way.a[0]+dx*t-dz*u,z:way.a[1]+dz*t+dx*u,eye:M.FLOOR+1.6,top:way === M.SCHWEIZERTOR ? 6.7 : way.spring+way.hw+.1
      });
    }
    survey(name,halls,samples);
  }
  await opera();
  await porches();
  await landing();
  await below();
  await courts();
  await rivers();
  if (process.argv.includes('--covers')) await covers();
  if (process.argv.includes('--shops')) {
    await bakedShops();
    execFileSync(process.execPath,['scripts/check_shop_ceilings.mjs'],{stdio:'inherit'});
  }
  if (process.argv.includes('--interiors')) await interiors();
  if (process.argv.includes('--fronts')) await vestibules();
  if (process.argv.includes('--routes')) await routes();
  if (process.argv.includes('--district') || process.argv.slice(2).some(a=>!a.startsWith('--'))) await district();
} finally {
  stop();
  await rm(tmp,{recursive:true,force:true});
}
if (errors.length) {console.error(errors);process.exitCode=1;}
process.exit(process.exitCode ?? 0);
