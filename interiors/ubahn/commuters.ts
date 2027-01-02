import * as T from 'three';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { concourseLayout } from '../../src/geometry/scenes/concourseLayout';
import type { Interior, Surface } from '../types';

const cast = {
  oper: ['Business_Female_02', 'Male_Adult_04'],
  dom: ['Male_Adult_07', 'Business_Female_04'],
  u3: ['Female_Adult_14', 'Male_Adult_03'],
  u2: ['Business_Male_01', 'Female_Adult_01', 'Male_Adult_12', 'Business_Female_01', 'Female_Adult_07', 'Male_Adult_08'],
  karlsplatz: ['Female_Adult_03'],
  museumsquartier: [],
  volkstheater: ['Male_Adult_16'],
  stubentor: ['Male_Adult_05'],
  rathaus: ['Male_Adult_10', 'Male_Adult_01', 'Male_Adult_17'],
};
type Person = {
  name: string; first:number; kind:string; hair:boolean; lods:number[][];
  joints:{elbow:number; wrist:number; shoulder:number[]};
};
export function commuters(room:Interior, kind:keyof typeof cast) {
  // Same local indices, two adjacent skin layers and separate cutout hair
  // as citizens.ts. The tracer reads conventional bottom-up UVs.
  const root='public/data/people/', data=readFileSync(root+'people.bin');
  const start=4+data.readUInt32LE(0);
  const {people,corners}:{people:Person[];corners:number}=JSON.parse(data.toString('utf8',4,start));
  const names=Object.values(cast).flat();
  if(new Set(names).size!==names.length || cast[kind].length!==concourseLayout[kind].passengers.length)
    throw Error('Repeated or missing station passenger in '+kind);
  cast[kind].forEach((name,k)=>{
    const p=people.find(person=>person.name===name)!;
    const [first,count]=p.lods[0];
    const rows=new Uint16Array(data.buffer,data.byteOffset+start+16*corners+first*2,count);
    const n=Math.max(...rows)+1;
    const pos:number[]=[], uv:number[]=[], layer:number[]=[];
    const [x,depth,yaw,step]=concourseLayout[kind].passengers[k];
    const z=-depth;
    const bag=k===0 && ['oper','u3','museumsquartier','volkstheater'].includes(kind);
    const phone=k===1 && ['oper','dom','rathaus','u2'].includes(kind);
    const {elbow,shoulder}=p.joints;
    const hip=p.kind==='man'?.915:.865;
    const hand=new T.Vector3();
    let fingers=Infinity;
    for(let i=0;i<n;i++) {
      const at=start+16*(p.first+i), flags=data.readUInt32LE(at+12);
      const part=flags&15, weight=Math.min(1,((flags>>4)&4095)/1300);
      const l=(flags>>16)&3;
      const v=new T.Vector3(...[0,2,4].map(j=>data.readInt16LE(at+j)/16000));
      const fingertip=part===4&&v.y<fingers;
      if(fingertip) fingers=v.y;
      const swing=(y:number,angle:number)=>{
        const pivot=part>=3?shoulder[2]:0;
        v.y-=y; v.z-=pivot;
        v.applyAxisAngle(axis,angle*weight);
        v.y+=y; v.z+=pivot;
      };
      if(step || phone || bag) {
        if(part===1||part===2) swing(hip,part===1?step:-step);
        if(part===3||part===4) {
          if(bag&&part===4) v.x+=.24*weight*Math.max(0,shoulder[1]-v.y);
          if(phone&&part===4) swing(elbow,-1.88*T.MathUtils.smoothstep(elbow-v.y,0,.05));
          swing(shoulder[1],part===3?-step:step);
        }
      }
      if(fingertip) hand.copy(v);
      pos.push(...v.toArray());
      layer.push(l);
      const u=data.readUInt16LE(at+8)/65535;
      uv.push(l===2?u:(u+l)*.5,1-data.readUInt16LE(at+10)/65535);
    }
    const hair=root+name+'-hair.webp';
    // The offline tracer has RGB maps. Cut the fringe at the same opacity
    // as the street shader, at triangle centres, before exporting.
    const strands=process.argv[2]+'/'+name+'-strands.png';
    if(p.hair) execFileSync('magick',[hair,'-alpha','off',strands]);
    const alpha=p.hair?execFileSync('magick',[hair,'-alpha','extract','-depth','8','gray:-']):null;
    const sets:number[][]=[[],[]];
    for(let j=0;j<count;j+=3) {
      const a=rows[j],b=rows[j+1],c=rows[j+2], strand=layer[a]===2;
      if(strand) {
        const mean=(i:number)=>(uv[a*2+i]+uv[b*2+i]+uv[c*2+i])/3;
        if(!alpha||alpha[Math.round(511*(1-mean(1)))*512+Math.round(511*mean(0))]<107)continue;
      }
      sets[+strand].push(a,b,c);
    }
    const verts=new T.Float32BufferAttribute(pos,3);
    const base=new T.Box3().setFromBufferAttribute(verts).min.y;
    function place(geometry:T.BufferGeometry,map?:string,color='#fafafa'){
      // The third tread of the Minoritenplatz flight has a surveyed
      // local rise of .492 m before the hall section transform.
      const rise=kind==='u3' && k===0?.492*3.75/3.08:0;
      geometry.rotateY(yaw).translate(x,rise-base,z);
      room.things.push({geometry,surface:{color:new T.Color(color).toArray() as Surface['color'],roughness:.78,ior:1.19,map}});
    }
    sets.forEach((indices,j)=>{
      if(!indices.length)return;
      const g=new T.BufferGeometry().setAttribute('position',verts.clone())
        .setAttribute('uv',new T.Float32BufferAttribute(uv,2)).setIndex(indices);
      g.computeVertexNormals();
      place(g,j?strands:root+name+'.webp');
    });
    if(bag) {
      const {x,y,z}=hand;
      place(new T.BoxGeometry(.11,.29,.39).translate(x,y-.19,z),undefined,'#593e30');
      place(new T.TorusGeometry(.071,.009,6,16).rotateY(Math.PI/2).translate(x,y-.02,z),undefined,'#362923');
    }
    if(phone) {
      place(new T.BoxGeometry(.076,.146,.011).rotateX(-.5).translate(hand.x+.026,hand.y+.038,hand.z-.015),undefined,'#252827');
    }
  });
}
const axis=new T.Vector3(1,0,0);
