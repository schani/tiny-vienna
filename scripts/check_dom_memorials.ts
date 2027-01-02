// node scripts/bake_dom_shape.mjs check_dom_memorials.ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Matrix4, Ray, Vector3 } from 'three';
import { OutKit } from '../src/geometry/dom/outKit';
import { casts, bays, stones, wallInset, chapelCover } from '../src/geometry/heroes/domMemorials';
import { westFront, WEST } from '../src/geometry/heroes/domWest';
import { AXIS } from '../src/geometry/heroes/domRoof';
import { nearestBay } from '../src/render/domMarble';
import { carving } from './dom_casts';
import { gethsemane } from './dom_lackner';
import { lackner } from '../src/geometry/heroes/domLackner';

const k = new OutKit();
casts.add(k);
westFront(k);
const pieces = k.taken('front').pieces;
// Measure actual stone behind the six sculptures. A dark panel on
// the wall and a backup solid cutting through a recess both fail.
const pockets = [[-5.25,7.46,.23],[-3.37,7.71,.19],[3.42,7.74,.16],[4.98,7.49,.18],[-4.69,4.81,.24],[4.69,4.81,.24]];
const probes = pockets.map(([x,y]) => new Ray(new Vector3(WEST-3,y,AXIS+x), new Vector3(1,0,0)));
const depth = probes.map(() => Infinity);
const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3();
for (const piece of pieces) for (const m of piece.places) for (const {pos} of piece.parts) {
  for (let j=0;j<pos.length;j+=9) {
    a.fromArray(pos,j).applyMatrix4(m);
    b.fromArray(pos,j+3).applyMatrix4(m);
    c.fromArray(pos,j+6).applyMatrix4(m);
    if (Math.min(a.x,b.x,c.x)>WEST-1.45 || Math.min(a.y,b.y,c.y)>8 || Math.max(a.y,b.y,c.y)<4.4) continue;
    for (const [i,ray] of probes.entries()) if (ray.intersectTriangle(a,b,c,false,hit))
      depth[i] = Math.min(depth[i],hit.x-WEST+1.75);
  }
}
for (const [i,d] of depth.entries()) assert.ok(Math.abs(d-pockets[i][2])<.003, 'porch recess '+i+' depth '+d);
// The folded copper extends past each stone. Check the projected edges,
// including the thickness of the turned lips, where neighbouring roofs meet.
const covers = stones.filter(s=>s.bay===2 && s.id!==180).map(stone=>{
  const kit = new OutKit();
  kit.at(stone.x,stone.y,0,0,()=>chapelCover(kit,stone));
  const edges: number[][] = [];
  for (const part of kit.taken('front').pieces[0].parts) {
    const p = part.pos;
    if (stone.id===78) {
      let front=0, lip=-Infinity, chase=-Infinity;
      for (let j=0;j<p.length;j+=3) {
        front=Math.max(front,p[j+2]);
        if (p[j+2]>.5) lip=Math.max(lip,p[j+1]);
        if (p[j+2]<.03) chase=Math.max(chase,p[j+1]);
      }
      assert.ok(front>.5 && lip-chase>.14, 'bell hood must flare above the crown');
    }
    for (let i=0;i<p.length;i+=9) for (let j=0;j<9;j+=3) {
      const a=i+j, b=i+(j+3)%9;
      edges.push([p[a],p[a+1],p[b],p[b+1]]);
    }
  }
  assert.ok(edges.length);
  return { id: stone.id, edges };
});
for (const a of covers) for (const b of covers) if (a.id<b.id) {
  for (const [x,y,X,Y] of a.edges) for (const [u,v,U,V] of b.edges) {
    const det = (X-x)*(V-v)-(Y-y)*(U-u);
    if (Math.abs(det)<1e-10) continue;
    const s = ((u-x)*(V-v)-(v-y)*(U-u))/det;
    if (s<0 || s>1) continue;
    const t = ((u-x)*(Y-y)-(v-y)*(X-x))/det;
    assert.ok(t<0 || t>1,'crossing covers '+a.id+' and '+b.id);
  }
}
const root = process.env.ROOT!;
const credits = readFileSync(join(root,'src/geometry/heroes/domMemorials.md'),'utf8');
const attribution = JSON.parse(readFileSync(join(root,'public/data/dom-marble.credits.json'),'utf8'));
for (const stone of stones) {
  const {sheet} = bays[stone.bay];
  const { id,x,y,w,h,tile:[u,v,a,b],text:[l,t,r,d] } = stone;
  assert.ok(stone.file && credits.includes('File:'+stone.file),'missing source for '+id);
  const source = attribution.additionalCredits[id] ?? attribution;
  assert.ok(source.author && source.license && source.licenseUrl && attribution.sources[id]?.endsWith('File:'+stone.file));
  assert.ok(u>=0 && v>=0 && a+u<=sheet[0] && b+v<=sheet[1]);
  for (const other of stones) if (stone!==other) {
    const [i,j,m,n] = other.tile;
    assert.ok(stone.bay!==other.bay || i+m<=u || j+n<=v || i>=u+a || j>=v+b,'overlapping tiles');
    assert.ok(Math.abs(x-other.x)>(w+other.w)/2 || Math.abs(y-other.y)>(h+other.h)/2,'overlapping stones');
  }
  const cast = carving(stone);
  // D65 CIELAB b* from linear sRGB. Open shade in a source photograph
  // must not turn neutral stone blue when the city lights it a second time.
  const { col } = cast.parts[0];
  const f = (v:number) => v>216/24389 ? Math.cbrt(v) : (24389/27*v+16)/116;
  const yellowness = new Float32Array(col.length/3);
  const redness = new Float32Array(col.length/3);
  for (let i=0;i<col.length;i+=3) {
    const r=col[i], g=col[i+1], b=col[i+2];
    yellowness[i/3]=200*(f(.2126729*r+.7151522*g+.072175*b)-f((.0193339*r+.119192*g+.9503041*b)/1.08883));
    redness[i/3]=500*(f((.4124564*r+.3575761*g+.1804375*b)/.95047)-f(.2126729*r+.7151522*g+.072175*b));
  }
  const median = yellowness.sort()[Math.floor(yellowness.length/2)];
  const red = redness.sort()[Math.floor(redness.length/2)];
  console.log(id,'median a*, b*',red.toFixed(2),median.toFixed(2));
  // Even against the adjacent ashlar the two ledgers measure above +8 a*.
  if (id===166 || id===180) assert.ok(red>=8 && red<=15,'lost red marble colour on '+id);
  assert.ok(median>=0,'blue cast on '+id);
  const inv = cast.places[0].clone().invert();
  const centre = new Vector3(WEST+wallInset(stone),y,AXIS+x).applyMatrix4(inv);
  assert.ok(centre.length()<1e-5);
  const {pos,nor} = cast.parts[0];
  assert.ok(nor.every(Number.isFinite) && pos.every(Number.isFinite));
  assert.ok(pos.length>9*10000);
  // Weld coincident vertices across the carved face and its rounded
  // return, including the back embedded in the wall.
  const edges = new Map<string,number>();
  for (const part of cast.parts) {
    const p = part.pos;
    for (let i=0;i<p.length;i+=9) {
      const points = [0,3,6].map(j=>[0,1,2].map(k=>Math.round(p[i+j+k]*8192)));
      for (let j=0;j<3;j++) {
        const a=points[j], b=points[(j+1)%3];
        const x=a.join(','), y=b.join(',');
        const key=x<y ? x+'/'+y : y+'/'+x;
        const sign=x<y ? 1 : -1;
        const previous=edges.get(key);
        assert.ok(x!==y && (previous===undefined || previous===-sign),'bad edge in '+id+' '+key);
        edges.set(key,previous===undefined ? sign : 0);
      }
    }
  }
  for (const [key,count] of edges) assert.equal(count,0,'open edge in '+id+' '+key);
  // Check again after the same rounding as clusters/give.ts. A folded
  // triangle would sample a second, reversed copy of a letter.
  for (let i=0; i<pos.length; i+=9) {
    const coord = (j: number) => Math.round(pos[i+j]*8192);
    const twice = (coord(3)-coord(0))*(coord(7)-coord(1)) - (coord(4)-coord(1))*(coord(6)-coord(0));
    assert.ok(twice>0, 'folded face in '+id);
  }
  let blocked=0;
  // Reject frames crossing the lettering, including corners that cut
  // the prism while all three vertices lie outside. Work in stone axes.
  const bounds = [[2,1,-.04],[0,1,(.5-l)*w],[0,-1,(r-.5)*w],[1,1,(d-.5)*h],[1,-1,(.5-t)*h]];
  function test(pos: Float32Array, m: Matrix4) {
    for (let j=0;j<pos.length;j+=9) {
      let polygon=[0,3,6].map(o=>new Vector3().fromArray(pos,j+o).applyMatrix4(m));
      for (const [axis,s,limit] of bounds) {
        const side = (p:Vector3)=>s*p.getComponent(axis)+limit;
        if (polygon.every(p=>side(p)<=0)) { polygon=[]; break; }
        if (polygon.every(p=>side(p)>0)) continue;
        const clipped: Vector3[]=[];
        for (let i=0;i<polygon.length;i++) {
          const a=polygon[i], b=polygon[(i+1)%polygon.length], da=side(a), db=side(b);
          if(da>0)clipped.push(a);
          if((da>0)!==(db>0))clipped.push(a.clone().lerp(b,da/(da-db)));
        }
        polygon=clipped;
      }
      if(polygon.length) blocked++;
    }
  }
  for (const p of pieces) for (const place of p.places) {
    const m=inv.clone().multiply(place);
    for (const part of p.parts) test(part.pos,m);
  }
  console.log(id,cast.parts.reduce((s,p)=>s+p.pos.length/9,0),'triangles,',blocked,'in front of inscription');
  assert.equal(blocked,0);
}
for (const [i,{file,sheet}] of bays.entries()) {
  const bytes = readFileSync(join(root,'public/data',file));
  if (i > 0) assert.ok(bytes.length<=4_000_000, file+" exceeds four MB");
  assert.equal(bytes.readUInt32LE(20),sheet[0]);
  assert.equal(bytes.readUInt32LE(24),sheet[1]);
  let gpu = 0;
  for (let j=0; j<bytes.readUInt32LE(40); j++)
    gpu+=Math.ceil(Math.max(1,sheet[0]>>j)/4)*Math.ceil(Math.max(1,sheet[1]>>j)/4)*16;
  assert.ok(gpu<12e6);
  console.log(file,bytes.length,'bytes on disk,',gpu,'bytes in BC7');
  if (i===3) {
    const {x,y,z}=lackner;
    assert.equal(nearestBay(new Vector3(x,y,z+3),-1),3);
    assert.equal(nearestBay(new Vector3(x,y,z-1),3),-1);
    assert.equal(nearestBay(new Vector3(x,y,z+28),-1),-1);
    assert.equal(nearestBay(new Vector3(x,y,z+28),3),3);
    assert.equal(nearestBay(new Vector3(x,y,z+33),3),-1);
    const panel=gethsemane();
    const count=panel.parts.reduce((n,p)=>n+p.pos.length/9,0);
    assert.ok(count>100000 && count<260000);
    for (const part of panel.parts) {
      assert.ok(part.pos.every(Number.isFinite) && part.nor.every(Number.isFinite));
      assert.ok(part.pos.length===part.col.length);
      // Test closed surfaces after quantisation. The back of the figures can
      // contain coincident vertices even if all input indices are distinct.
      const open = new Map<string,number>();
      const p = part.pos;
      const corner = (i:number) => [0,1,2].map(j=>Math.round(p[i+j]*10000));
      for (let i=0;i<p.length;i+=9) {
        const a=corner(i), b=corner(i+3), c=corner(i+6);
        const u=b.map((x,j)=>x-a[j]), v=c.map((x,j)=>x-a[j]);
        assert.ok(u.some((x,j)=>x*v[(j+1)%3]!==v[j]*u[(j+1)%3]),'collapsed relief triangle');
        for (const [s,t] of [[a,b],[b,c],[c,a]]) {
          const id=s+'|'+t;
          assert.ok(!open.has(id),'duplicate relief edge');
          open.set(id,1);
        }
      }
      for (const id of open.keys()) assert.ok(open.has(id.split('|').reverse().join('|')),'open relief edge');
    }
    continue;
  }
  const home = stones.find(stone=>stone.bay===i)!;
  const eye = new Vector3(WEST-1,home.y,AXIS+home.x);
  assert.equal(nearestBay(eye,-1),i);
  eye.x=WEST-25;
  assert.equal(nearestBay(eye,-1),i);
  eye.x=WEST-33;
  assert.equal(nearestBay(eye,i),-1);
  eye.x=WEST+1;
  assert.equal(nearestBay(eye,i),-1);
}
