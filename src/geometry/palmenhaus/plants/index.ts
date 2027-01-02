import {atlas} from './atlas';
import * as T from 'three';
import { butterflies } from '../butterflies';
import { Batch, random, pi, V } from './kit';
import { foliage, type Site } from './foliage';
import { feeding, nursery } from './case';
import wing from './butterfly.json';
import restaurant from './brasserie.json';

export const seats: never[] = [];
export const posts: never[] = [];
export function free(x: number, z: number) {
  const [a, , b] = wing.case;
  if (Math.abs(x - a) < 1.31 && Math.abs(z - b) < 0.49) return false;
  return !wing.fruit.some(([u, , v]) => (u - x) ** 2 + (v - z) ** 2 < 0.13);
}
const flights = new WeakMap<T.Group, (seconds: number, night: number) => void>();
export function update(group: T.Group, seconds: number, night: number) {
  flights.get(group)?.(seconds, night);
}
export function dispose(group: T.Group) {
  flights.delete(group);
  const mats = new Set<T.MeshStandardMaterial>();
  group.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      if (obj instanceof T.InstancedMesh) obj.dispose();
      obj.geometry.dispose();
      mats.add(obj.material);
    }
  });
  for (const mat of mats) {
    mat.map?.dispose();
    mat.dispose();
  }
  group.clear();
}

export async function build(ctx: { checkpoint: () => Promise<void> }) {
  const root = new T.Group(),
    b = new Batch();
  const [x, y, z] = wing.case;
  nursery(b, x, y-.115, z);
  await ctx.checkpoint();
  const stands = wing.fruit.map(([x, y, z]) => feeding(b, x, y-.115, z));
  await ctx.checkpoint();
  const cloud = await butterflies(stands);
  root.add(cloud.group);
  flights.set(root, cloud.update);
  await foliage(b, garden());
  await atlas(b,-55,2.62,-5.19,pi);
  for (const m of b.meshes()) {
    root.add(m);
    await ctx.checkpoint();
  }
  const dining = new Batch();
  await foliage(dining, restaurant.plants as Site[]);
  for (const m of dining.meshes()) {
    root.add(m);
    await ctx.checkpoint();
  }
  return root;
}
export function garden(){
 const sites:Site[]=[],R=random(10731);
 for(const [x,z] of wing.artificialTrunksXZ){
 for(let i=0;i<9;i++){
 const yaw=i*2*pi/9,dx=Math.sin(yaw),dz=Math.cos(yaw);
 const opening=(dz<0&&Math.abs(dx)<.75)||(dx*(x+52.5)<0&&Math.abs(dz)<.75);
 const radius=1.414;
 sites.push({kind:'pothos',x:x+radius*dx,z:z+radius*dz,yaw,y:1.12,h:opening?2.15:4.17+1.27*R()});
 if(!opening){
 sites.push({kind:'vine',x:x+1.21*dx,z:z+1.21*dz,yaw,y:6.33,h:2.4+R()*2.1});
 sites.push({kind:'schefflera',x:x+1.18*dx,z:z+1.18*dz,yaw,y:6.34,h:.74+R()});
 }
 sites.push({kind:'moss',x:x+1.35*dx,z:z+1.35*dz,yaw,y:.97,h:.073,r:.29});
 if(i%2===0)sites.push({kind:i%4?'fern':'orchid',x:x+1.36*dx,z:z+1.36*dz,yaw,y:1.31,h:.57+R()*.32});
 }}
 // Clumps rooted in the upper lip of the rocks, away from the treads.
 for(let i=0;i<18;i++){
 const x=-54.34+R()*3.65;
 sites.push({kind:i%3===0?'vine':'pothos',x,y:i%3===0?3.37:1.51,z:-7.6,h:1.18+R()*.62});
 }
 for(const [x,z] of [[-62,-3.61],[-44,-3.8],[-38.84,-3.38],[-66.9,-6.3]])
 sites.push({kind:'banana',x,y:.882,z,h:3.51+R()*.49});
 for(const [x,z] of [[-61.6,-4.72],[-63,-3.1],[-42,-4.68],[-39,-2.42],[-63.2,-1.8],[-43.9,-8.5]])
 sites.push({kind:'fern',x,y:.882,z,h:.53+R()*.16});
 for(const [i,[x,z]] of wing.trees.entries()){
 if(i===1)continue; // stairs
 sites.push({kind:i%2?'palm':'ficus',x:x+(i===0?.71:i===5?-.6:0),y:.882,z:z>1.2?.98:z,h:z>.3?3.95+R()*.5:4.8+R()*1.48,r:z>.3?1.15:Math.min(1.97,2.39-z,z+9.48)});
 }
 for(const [x,z] of [[-57.4,-4.9],[-47.4,-4.72],[-57.8,-2.55],[-49,-2.21],[-53.8,-5.23],[-51.4,-5.1]]){
 sites.push({kind:'fan',x,y:.809,z,h:1.28+R()*.54});
 sites.push({kind:'hibiscus',x:x+.24,y:.809,z,h:1.1+R()*.38});
 }
 // The ledge above the falls and the two banks seen from under the bridge.
 for(let j=0;j<19;j++){
 const x=-53.08+1.16*R(),z=-4.01+R()*.32;
 sites.push({kind:j%5?'moss':'orchid',x,y:2.676,z,h:j%5?.047:.46,r:.16});
 }
 for(let j=0;j<45;j++){
 const x=-55.84+R()*6.54;
 sites.push({kind:j%5?'moss':'vine',x,y:3.12+R()*.17,z:-7.22,h:j%5?.091:1.81,r:.27});
 }
 for(const x of [-53.84,-51.27,-48.73,-56.47]){
 sites.push({kind:'fern',x,y:.838,z:-5.18,h:.78});
 sites.push({kind:'schefflera',x:x+.25,y:.838,z:-5.06,h:1.27});
 sites.push({kind:'orchid',x:x+.19,y:.9,z:-5.35,h:.76});
 sites.push({kind:'lantana',x:x+.35,y:.9,z:-5.29,h:.72});
 }
 const path=new T.CatmullRomCurve3(wing.loop.slice(0,-1).map(([x,z])=>new V(x,0,z)),true).getPoints(180);
 const [left,back,right,front]=wing.bounds;
 for(let i=0;i<1900;i++){
 const x=left+R()*(right-left),z=back+R()*(front-back);
 if(z< -7.51&&x> -62.33&&x< -42.83||x< -64.6&&z> -4.68&&z< -1.12||!free(x,z))continue;
 if(wing.fruit.some(([a,,b])=>(x-a)**2+(z-b)**2<.26))continue;
 let wet=false;
 const poly=wing.waterPolygon;
 for(let i=0;i<poly.length;i++){
 const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length];
 if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))wet=!wet;
 }
 if(wet)continue;
 const h=.28+R()**2*1.86;
 if(x-left<h*.42||right-x<h*.42||z-back<h*.42||front-z<h*.42)continue;
 if(path.some(p=>(x-p.x)**2+(z-p.z)**2<(1.01+.37*h)**2))continue;
 if(sites.some(p=>(x-p.x)**2+(z-p.z)**2<(.22+.17*h)**2))continue;
 const kind=(['lantana','schefflera','hibiscus','orchid','schefflera','fan'] as const)[i%6];
 sites.push({kind,x,y:.882,z,h:kind==='orchid'?Math.min(.64,h):h,yaw:R()*pi*2});
 }
 return sites;
}
