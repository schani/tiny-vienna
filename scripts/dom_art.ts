/** node scripts/bake_dom_shape.mjs dom_art.ts
 * Read the actual triangle fans shipped with the church. Texels per millimetre
 * are independent of distance. Report the nearest walkable 10 cm cell to each
 * fan centre on its visible side, including the height of the eye. */
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { Plan } from '../src/geometry/dom/plan';
import { SHEET } from '../src/geometry/dom/sheet';
import { cuts } from '../src/render/domDetail';

const { pictures: p, solids } = JSON.parse(readFileSync(process.argv[2] ?? 'public/data/dom/scene.json','utf8'));
const plan = new Plan(solids);
const groups = new Map<string, { name: string; at: Vector3[]; normal: Vector3; pixelArea: number; area: number }>();
const vector = (i: number) => new Vector3().fromArray(p,i);
for (let i=0; i<p.length; i+=30) {
  const u = p[i+6], v = p[i+7];
  if (u > 1 && u < 2) continue; // printed matter
  let name: string, sx: number, sy: number;
  if (u >= 3) {
    name = u < 3.44 ? 'poetsch' : u < 3.74 ? 'januar' : v < .25 ? 'angels' : 'nepomuk';
    sx = 1600; sy = 1024;
  } else if (u >= 2) {
    name = u < 2.5 ? 'Ender' : v < .5 ? 'Savoy' : u < 2.75 ? 'Valentine L' : 'Valentine R';
    sx = 1024; sy = 1232;
  } else {
    const item = Object.entries(SHEET).find(([, [l,b,r,t]]) => u >= l-.0001 && u <= r+.0001 && v >= b-.0001 && v <= t+.0001);
    if (!item) throw new Error('Unknown picture at '+i);
    const [l,b,r,t] = item[1];
    name = item[0];
    const cut = cuts.find(c => c[0] === name);
    sx = cut ? cut[4]/(r-l) : 2048;
    sy = cut ? cut[5]/(t-b) : 4668;
  }
  const a = vector(i), b = vector(i+10), c = vector(i+20);
  const key = [name,...a.toArray()].join('/');
  if (!groups.has(key)) groups.set(key, {name, at:[], normal:vector(i+3), area:0, pixelArea:0});
  const g = groups.get(key)!;
  g.at.push(a,b,c);
  g.area += b.clone().sub(a).cross(c.clone().sub(a)).length();
  g.pixelArea += sx*sy*Math.abs((p[i+16]-u)*(p[i+27]-v)-(p[i+26]-u)*(p[i+17]-v));
}
const rows = [];
for (const g of groups.values()) {
  if (!g.area || !g.pixelArea) continue;
  const lo = new Vector3(Infinity,Infinity,Infinity), hi = lo.clone().negate();
  for (const v of g.at) { lo.min(v); hi.max(v); }
  const centre = lo.lerp(hi,.5), point = new Vector3();
  // The west chapels are behind a grille, outside the nave walk grid.
  const reach = centre.x < -20 ? 160 : 80;
  let nearest = Infinity;
  for (let x = Math.floor(centre.x*10)-reach; x<=centre.x*10+reach; x++)
    for (let z = Math.floor(centre.z*10)-reach; z<=centre.z*10+reach; z++) {
      point.set((x+.5)/10,0,(z+.5)/10);
      if (!plan.free(point,point)) continue;
      point.y = plan.floor(point)+1.68;
      point.sub(centre);
      if (point.dot(g.normal) > 0) nearest = Math.min(nearest,point.lengthSq());
    }
  rows.push({name:g.name, density:Math.sqrt(g.pixelArea/g.area)/1000, centre, distance:Math.sqrt(nearest)});
}
console.log('tex/mm,eye_m,x,y,z,subject');
for (const r of rows.sort((a,b)=>a.density-b.density))
  console.log([r.density.toFixed(3),r.distance.toFixed(2),...r.centre.toArray().map(n=>n.toFixed(2)),r.name].join(','));
