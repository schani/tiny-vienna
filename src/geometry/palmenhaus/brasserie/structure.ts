import type {Context} from '../types';
import {Kit} from './kit';
import {loft,stair} from './plan';

// Operator's Mezzanin photo: timber deck at the glazed end with a glass guard.
// The side and run are inferred. The original stair was screened beside the
// kitchen (nextroom, id 2000). The rear wall, mullions and shell belong to exterior.
export function mezzanine(k:Kit){
  const {left:a,right:b,start,end,count}=stair;
  const walnut=0x915a38,steel=0x68645a;
  const right=15.78,front=4.97;
  k.box('oak',0x765340,(a+right)/2,loft-.117,(end+front)/2,right-a,.19,front-end,.014);
  for(let i=0;i<32;i++){
    const w=(right-a)/32;
    k.box('oak',walnut,a+(i+.5)*w,loft-.011,(end+front)/2,w-.001,.022,front-end,.002);
  }
  for(const x of [a+.06,right-.06])for(const z of [end+.06,front-.06])
    k.box('metal',steel,x,(loft-.21)/2,z,.112,loft-.21,.112,.005);
  const rise=loft/count,run=(end-start)/count;
  for(let i=0;i<count;i++){
    k.box('oak',walnut,(a+b)/2,(i+.5)*rise,start+(i+.5)*run,b-a,rise,run,.006);
    k.box('metal',steel,(a+b)/2,(i+1)*rise-.009,start+i*run+.012,b-a,.018,.025,.003);
  }
  for(const x of [a,b]){
    k.rod('metal',steel,x,.06,start,x,loft-.068,end,.066);
    k.rod('metal',steel,x,1.01,start,x,loft+1.01,end,.023);
    for(let i=0;i<=count;i++)k.rod('metal',steel,x,i*rise,start+i*run,x,i*rise+1.01,start+i*run,.009);
  }
  k.box('glass',0xc4d4cb,a,loft+.498,(end+front)/2,.018,.996,front-end);
  k.box('glass',0xc4d4cb,(b+right)/2,loft+.498,end,right-b,.996,.018);
  k.rod('metal',steel,a,loft+1.01,end,a,loft+1.01,front,.023);
  k.rod('metal',steel,b,loft+1.01,end,right,loft+1.01,end,.023);
  for(let i=0;i<=4;i++)for(const [x,z] of [[a,end+(front-end)*i/4],[b+(right-b)*i/4,end]])
    k.rod('metal',steel,x,loft,z,x,loft+1.01,z,.014);
}

const stone=0xe5d7c1,plaster=0xf4ead8;
function arcade(k:Kit,x:number,z:number,r:number,y:number){
  for(let j=0;j<28;j++){
    const a=Math.PI*j/28,b=Math.PI*(j+1)/28;
    k.rod('stone',stone,x+r*Math.cos(a),y+r*Math.sin(a),z,x+r*Math.cos(b),y+r*Math.sin(b),z,.117);
    k.rod('stone',plaster,x+(r-.105)*Math.cos(a),y+(r-.105)*Math.sin(a),z,x+(r-.105)*Math.cos(b),y+(r-.105)*Math.sin(b),z,.042);
  }
}
export async function architecture(k:Kit,ctx:Context){
  const piers=[-9.4,-5.65,-1.88,1.88,5.65,9.4];
  for(const [j,x] of piers.entries()){
    // Interior return and engaged column on the existing pier back at z=4.95.
    k.box('stone',plaster,x,2.98,4.886,.82,5.96,.128,.014);
    k.cyl('stone',stone,x,2.1,4.842,.199,3.61,.84,20);
    for(const [y,r,h] of [[.165,.269,.33],[.394,.238,.13],[.484,.228,.059],[3.79,.202,.061],[3.855,.229,.047]])
      k.cyl('stone',stone,x,y,4.84,r,h,1,24);
    k.cyl('stone',stone,x,3.985,4.84,.204,.23,1.56,16);
    for(let i=0;i<9;i++){
      const a=Math.PI*i/8,c=Math.cos(a),s=Math.sin(a);
      k.rod('stone',0xcabea6,x+.205*c,3.895,4.84-.205*s,x+.319*c,4.1,4.84-.319*s,.042);
    }
    k.box('stone',stone,x,4.153,4.779,.733,.131,.481,.016);
    k.box('stone',plaster,x,4.315,4.788,.666,.201,.385,.01);
    if(j){
      const p=piers[j-1],m=(x+p)/2;
      arcade(k,m,4.76,(x-p)/2,4.36);
      const bottom=[0,2.84,2.2,3.1,2.65,3.48][j];
      k.box('glass',0xffe1ad,m,(6.26+bottom)/2,4.912,x-p-.85,6.26-bottom,.01);
      k.rod('metal',0xbb9a6e,p+.418,bottom,4.912,x-.418,bottom,4.912,.021);
    }
    await ctx.checkpoint();
  }
  k.box('stone',stone,0,6.291,4.81,19.64,.204,.29,.017);
  for(let j=-3;j<=3;j++){
    const x=4.425*j;
    arcade(k,x,-9.29,2.21,5.54);
    for(const side of [-1,1]){
      const u=x+side*2.16;
      k.box('stone',plaster,u,4.14,-9.348,.101,2.8,.176);
      k.box('stone',stone,u,5.49,-9.289,.16,.154,.261,.01);
    }
    await ctx.checkpoint();
  }
}
