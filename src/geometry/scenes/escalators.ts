import * as THREE from 'three';
import { Kit } from '../kit';
import type { approach } from '../stairwell';
import { groundHeight } from '../terrain';

// A chain of interlocking aluminium steps. The combs mask each end of
// the chain, where a step flattens out and disappears into the landing.
export function escalators() {
  const tread = new Kit();
  tread.box(1,1,1,'#656a6c',0,-.5,0);
  tread.box(.994,.035,.034,'#cfab47',0,.018,.48);
  for (const side of [-1,1]) tread.box(.014,.035,.96,'#cfab47',side*.49,.018,-.018);
  for (let i=1;i<41;i++) tread.box(.012,.035,.96,'#969c9e',(i+.5)/42-.5,.018,-.018);
  const shape = tread.shape();
  const material = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.48, metalness:.26});
  const matrix = new THREE.Matrix4();
  const group = new THREE.Group();
  const chains: ((x:number,z:number,time:number)=>void)[] = [];
  function add(p: ReturnType<typeof approach>, level: number) {
    const {top,lanes} = p;
    const moving = lanes.filter(l=>l.moving);
    if (!moving.length) return;
    const run = top.length/top.steps, rise = top.drop/top.steps;
    const mesh = new THREE.InstancedMesh(shape,material,moving.length*(top.steps+1));
    const [x,z]=top.point(0);
    mesh.position.set(x,level,z);
    mesh.rotation.y=top.r;
    mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled=false;
    group.add(mesh);
    chains.push((px,pz,time)=>{
      mesh.visible=Math.hypot(px-x,pz-z)<55;
      if (!mesh.visible) return;
      let n=0;
      for (const lane of moving) {
        // In the survey the first of a pair descends. Single escalators
        // and the two other lanes of the Graben bank go up.
        const direction = moving.length>1 && lane===moving[0] ? 1 : -1;
        const t=direction*time*.48/Math.hypot(run,rise);
        const phase=t-Math.floor(t);
        for (let i=-1;i<top.steps;i++) {
          const a=Math.max(0,(i+phase)*run), b=Math.min(top.length,(i+1+phase)*run);
          if (b<=a) continue;
          const mid=(a+b)/2;
          const [u,v]=top.point(mid,lane.mid);
          const y=groundHeight(u,v)-Math.min(top.drop,Math.max(0,(i+.5+phase)*rise));
          matrix.makeScale(lane.width-.225,rise+.045,b-a);
          matrix.setPosition(lane.mid,y,mid);
          mesh.setMatrixAt(n++,matrix);
        }
      }
      mesh.count=n;
      mesh.instanceMatrix.needsUpdate=true;
    });
  }
  let time=0;
  return {group,add,update(x:number,z:number,dt:number) {
    time+=dt;
    for (const draw of chains) draw(x,z,time);
  }};
}
