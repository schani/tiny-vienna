import * as THREE from 'three';
import { instancedM, Kit, type P3 } from './kit';
import type { Print } from './prints';

// Cabinet-local coordinates in metres. +Z faces the customer. The tiny
// details behind glass share moulds and the existing printed sign sheet.
export function operDisplay(group:THREE.Group, cafe:boolean, display:Kit, letters:Kit, x:number, y:number, z:number, yaw:number) {
  const k=new Kit();
  const brass='#d4ac68', ivory='#f4e3bd', dark='#312530';
  function card(name:Print,u:number,h:number) {
    k.box(.164,.065,.008,brass,u,h,.101);
    letters.print(name,.157,.058,x+u*Math.cos(yaw)+.117*Math.sin(yaw),y+h,z-u*Math.sin(yaw)+.117*Math.cos(yaw),yaw);
  }
  const levels=cafe?[.53,1.01,1.5]:[.52,1.32];
  // All the berries and cream rosettes use one sphere, all the case
  // flutes one moulding. Keep the window's irradiance per instance.
  const frame = new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z);
  const copies = (g: THREE.BufferGeometry, name: string) => {
    const transforms: THREE.Matrix4[] = [], paints: THREE.Color[] = [];
    const {normal} = g.attributes;
    const shade = new THREE.BufferAttribute(new Float32Array(normal.count*3),3);
    for (let i=0;i<normal.count;i++) {
      const v=.63+.43*normal.getY(i)+.27*normal.getZ(i)+.19*normal.getX(i);
      shade.setXYZ(i,v,v*.95,v*.84);
    }
    g.setAttribute('color',shade);
    return {
      place(w:number,h:number,d:number,c:string,u:number,v:number,t:number) {
        transforms.push(new THREE.Matrix4().makeScale(w,h,d).setPosition(u,v,t).premultiply(frame));
        const next=levels.find(q=>q>v+.04) ?? 2.04;
        paints.push(new THREE.Color(c).multiplyScalar(1.93-.79*Math.max(0,next-v)));
      },
      finish() {
        const mesh=instancedM(group,g,new THREE.MeshBasicMaterial({vertexColors:true}),transforms,false,name);
        if (mesh) paints.forEach((color,i)=>mesh.setColorAt(i,color));
      },
    };
  };
  const detail=copies(cafe ? new THREE.SphereGeometry(1,8,6) : new Kit().pad(1,1,1,.4,ivory).shape(),
    cafe?'oper-fruit':'oper-ribs');
  const fruit=(r:number,c:string,u:number,h:number,t:number,sy=1)=>detail.place(r,r*sy,r,c,u,h,t);
  // Keep the cake and its topping in the same tier. The coarse
  // shelf must never show just the garnish while the sponge streams.
  const layers=copies(cafe ? new THREE.CylinderGeometry(1,1,1,18) : new Kit().pad(1,1,1,.09,ivory).shape(),
    cafe?'oper-layers':'oper-cases');
  const disk=(rt:number,rb:number,h:number,c:string,u:number,v:number,t:number)=>
    layers.place((rt+rb)/2,h,(rt+rb)/2,c,u,v,t);
  levels.forEach((base,row)=>{
    const top=levels[row+1] ?? 2.04;
    k.box(4.33,.036,.54,cafe?'#bd8963':'#92634b',0,base-.018,-.17);
    k.box(4.32,.014,.012,brass,0,base-.012,.102);
    k.box(4.29,.015,.066,'#fff3c6',0,top-.05,.052);
    k.box(4.29,top-base-.04,.016,cafe?'#aa6744':'#c2a080',0,(top+base-.04)/2,-.433);
    if (cafe) cakes(row,base);
    else luggage(row,base);
  });

  function cakes(row:number,base:number) {
    // Raised tortes alternate with low trays, staggered on the three tiers.
    const names=['apricot','berry','roll','apple'] as const;
    for (let i=0;i<10;i++) {
      const u=(i-4.5)*.414, n=i+row*10, kind=(i+row*3)%8;
      const centre=-.154+.022*Math.sin(n*2);
      const lift=kind%2===0 ? .05+.035*(n%3) : .018;
      if (lift>.02) {
        disk(.074,.102,.012,brass,u,base+.006,centre);
        disk(.026,.039,lift-.01,ivory,u,base+lift/2+.005,centre);
      } else disk(.114,.11,lift,ivory,u,base+lift/2,centre);
      disk(.159,.132,.014,ivory,u,base+lift+.007,centre);
      disk(.16,.159,.004,brass,u,base+lift+.014,centre);
      const b=base+lift+.016;
      if (kind%2===0) {
        const sponge=['#61301e','#d39b51','#8f422a','#d8ad70'][kind/2];
        const icing=['#40201a','#fff0cb','#ebabb1','#6d3322'][kind/2];
        const r=.119+.006*(n%4), layers=2+n%2;
        for(let j=0;j<layers;j++) {
          disk(r,r,.042,sponge,u,b+.021+j*.052,centre);
          disk(r+.001,r,.01,j%2?'#a42432':ivory,u,b+.047+j*.052,centre);
        }
        const h=b+layers*.052;
        disk(r+.003,r+.004,.016,icing,u,h+.008,centre);
        if (kind===6 || kind===2) {
          for (let q=0;q<5;q++) {
            const angle=q*1.257+n;
            fruit(.018,q%2?'#b52737':'#513246',u+.027*Math.cos(angle),h+.03,centre+.027*Math.sin(angle));
          }
        } else for (let q=-1;q<=1;q++) {
          k.box(.05,.04,.005,kind===4?'#faf0cf':'#713320',u+.028*q,h+.031,centre,q*.63,.34,-.25);
        }
        for(let j=0;j<9+n%4;j++) {
          const a=2*Math.PI*j/(9+n%4)+n;
          const px=u+.76*r*Math.cos(a),pz=centre+.76*r*Math.sin(a);
          fruit(.017,ivory,px,h+.023,pz,.82);
          fruit(.011,kind===6?'#4b3147':'#bd293c',px,h+.041,pz);
        }
        continue;
      }
      const which=(kind-1)/2;
      card(names[which],u,base-.007);
      for(let j=0;j<3;j++) {
        const a=n+j*2*Math.PI/3, px=u+.082*Math.cos(a),pz=centre+.082*Math.sin(a);
        if (which===1) {
          disk(.054,.041,.063,'#785040',px,b+.032,pz);
          fruit(.055,'#c68944',px,b+.067,pz,.71);
          for (let q=0;q<5;q++) fruit(.008,'#43304b',px+.029*Math.cos(a+q*1.257),b+.098,pz+.029*Math.sin(a+q*1.257));
        } else if (which===2) {
          disk(.06,.055,.044,'#bb682d',px,b+.022,pz);
          const spiral:P3[]=[];
          for(let q=0;q<=26;q++){
            const t=a+q*.56, r=.002*q;
            spiral.push([px+r*Math.cos(t),b+.045+.00026*(26-q),pz+r*Math.sin(t)]);
          }
          k.tube(spiral,.018,'#eda753',false,30);
        } else {
          fruit(.064,which?'#a85526':'#d88a39',px,b+.041,pz,.65);
          disk(.065,.065,.012,'#ffca7d',px,b+.04,pz);
          fruit(.046,which?'#e8ae62':'#fff1dc',px,b+.075,pz,.25);
          fruit(.009,which?'#d89129':'#a42f17',px,b+.043,pz+.062);
        }
      }
    }
  }

  function luggage(row:number,base:number) {
    const finishes=['#274354','#ac4631','#d1b49b','#393144','#718775','#b48c46','#205666','#a87263'];
    for(let i=0;i<8;i++) {
      const n=i+row*8, u=(i-3.5)*.519;
      const size=row ? 0 : i%2 ? 1 : 2;
      const w=[.40,.45,.48][size],h=[.55,.69,.75][size]-.095,d=[.20,.28,.32][size];
      const v=-.176, face=v+d/2, cy=base+.051+h/2;
      const paint=finishes[(i*3+row*2)%8], trim=n%3 ? '#c3bbb0' : brass;
      // Split shells with a zip track around the middle and paired wheels.
      layers.place(w,h,d,paint,u,cy,v);
      layers.place(w+.003,h+.003,.023,dark,u,cy,v);
      for(const s of [-1,1]) {
        const px=u+s*(w/2-.052);
        for(const t of [-1,1]) {
          const pz=v+t*(d/2-.042);
          k.box(.042,.03,.039,dark,px,base+.044,pz);
          k.cyl(.021,.021,.032,'#29262a',px,base+.021,pz,Math.PI/2);
        }
        k.box(.019,.035,.031,trim,u+s*.068,cy+h/2+.015,v);
      }
      k.pad(.155,.024,.035,.009,dark,u,cy+h/2+.031,v);
      const ribCount=4+n%5;
      for(let j=0;j<ribCount;j++) {
        const offset=(j/(ribCount-1)-.5)*.69;
        if (n%3===1) detail.place(w*.79,.017,.018,paint,u,cy+offset*h,face);
        else detail.place(.019,h*(.69+.065*Math.cos(j+n)),.019,paint,u+offset*w,cy-.02,face);
      }
      k.pad(.089,.042,.014,.006,trim,u,cy+h*.32,face+.012);
      k.box(.065,.009,.006,dark,u,cy+h*.32,face+.021);
      if (!row || i===1 || i===6) card((['cabin','mediumCase','largeCase'] as const)[size],u,base-.006);
    }
  }

  // Bake the warm strip falloff into the cabinet vertices so the wares
  // remain lit when the outdoor lamps are switched off. No new samplers.
  const g=k.shape(), {position,normal,color}=g.attributes;
  for(let i=0;i<position.count;i++) {
    const h=position.getY(i);
    const next=levels.find(t=>t>h+.04) ?? 2.04;
    const power=(1.93-.79*Math.max(0,next-h))*(.63+.43*normal.getY(i)+.27*normal.getZ(i)+.19*normal.getX(i));
    color.setXYZ(i,color.getX(i)*power,color.getY(i)*power*.95,color.getZ(i)*power*.84);
  }
  display.add(g,null,x,y,z,0,yaw);
  detail.finish();
  layers.finish();
}
