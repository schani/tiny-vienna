import type * as T from 'three';
import type {Context} from '../types';
import {menus} from './menu';
import {Kit} from './kit';
import {room,chair,table} from './dining';
import {counter} from './bar';
import {tables,seats} from './plan';
export {free, posts, seats} from './plan';

export async function build(ctx:Context){
  const k=new Kit();
  // Mortar continues under the reveal around each stone and across the threshold.
  k.box('stone',0x938775,0,-.031,-2.355,31.7,.052,14.89);
  for(let i=-19;i<=19;i++){
    for(let j=0;j<18;j++)k.tile(i*31.7/39,-9.8+(j+.5)*14.89/18);
    await ctx.checkpoint();
  }
  k.box('leather',0x453c31,0,.005,4.395,2.73,.01,1.19,.004);
  room(k);await ctx.checkpoint();
  for(const p of seats){chair(k,p);await ctx.checkpoint();}
  for(const t of tables){table(k,t);await ctx.checkpoint();}
  await counter(k,ctx.checkpoint);await ctx.checkpoint();
  for(const z of [-.31,3.45]){
    // Suspension wires are tied across the room at the springing level.
    k.rod('metal',0x534335,-15.85,7.22,z,15.85,7.22,z,.018);
    for(let i=-4;i<=4;i++){
    if(!i)continue;
    const x=i*3.75;
    const top=7.22;
    k.cyl('metal',0x574e42,x,(top+3.27)/2,z,.009,top-3.27);
    k.cyl('metal',0xb4ada3,x,3.21,z,.11,.175,.84,24);
    k.cyl('metal',0xb4ada3,x,3.01,z,.264,.238,.42,24);
    k.cyl('light',0xffe0ac,x,2.89,z,.242,.015,1,24);
  }
  }
  menus(k.group);
  return k.finish();
}
export function update(group:T.Group,_seconds:number,night:number){group.userData.dusk.value=night;}
export function dispose(group:T.Group){
  const mats=new Set<T.Material>();
  group.traverse(o=>{
    if('isInstancedMesh' in o)(o as T.InstancedMesh).dispose();
    if('isMesh' in o){
      const m=o as T.Mesh;
      m.geometry.dispose();
      for(const a of Array.isArray(m.material)?m.material:[m.material])mats.add(a);
    }
  });
  mats.forEach(m=>{if('map' in m)(m.map as T.Texture|null)?.dispose();m.dispose();});
  group.clear();
}
