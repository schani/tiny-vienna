import { writeFileSync } from 'node:fs';
import { png, project } from './project_model.mjs';

const W = 96, H = 128, N = 10;
const cache = new WeakMap();
// A street-facing part can include a whole palace. Bin only the first storey.
function nearby(p, x, z) {
  const cell = v => Math.floor(v / 12);
  let bins = cache.get(p);
  const a = p.pos;
  if (!bins) {
    cache.set(p, bins = new Map());
    for (let i = 0; i < a.length; i += 9) {
      if (Math.min(a[i+1],a[i+4],a[i+7]) > 6) continue;
      for (let u=cell(Math.min(a[i],a[i+3],a[i+6])); u<=cell(Math.max(a[i],a[i+3],a[i+6])); u++)
        for (let v=cell(Math.min(a[i+2],a[i+5],a[i+8])); v<=cell(Math.max(a[i+2],a[i+5],a[i+8])); v++) {
          const k = u*10000+v;
          if (!bins.has(k)) bins.set(k, []);
          bins.get(k).push(i);
        }
    }
  }
  const pos=[], tint=[];
  for (let u=cell(x-7);u<=cell(x+7);u++) for(let v=cell(z-7);v<=cell(z+7);v++) {
    for (const i of bins.get(u*10000+v)??[]) {
      if (Math.abs(a[i]-x)>9 && Math.abs(a[i+3]-x)>9 && Math.abs(a[i+6]-x)>9) continue;
      for (let j=i;j<i+9;j++) pos.push(a[j]);
      tint.push(p.tint[i/9]);
    }
  }
  return {pos,tint,n:tint.length,own:0,both:[]};
}

// Horizontal tread across the centre of the opening. A vertical door face
// extending to ground height is not itself a threshold.
function hasTread(pos, d) {
  const c=Math.cos(d.angle), s=Math.sin(d.angle);
  for (let i=0;i<pos.length;i+=9) {
    if (pos[i+1]<-0.1 || pos[i+1]>0.38 || Math.abs(pos[i+1]-pos[i+4])>0.04 || Math.abs(pos[i+1]-pos[i+7])>0.04) continue;
    let left=Infinity, right=-Infinity, far=Infinity, near=-Infinity;
    for (let j=i;j<i+9;j+=3) {
      const dx=pos[j]-d.x, dz=pos[j+2]-d.z, u=c*dx-s*dz, v=s*dx+c*dz;
      left=Math.min(left,u); right=Math.max(right,u); far=Math.min(far,v); near=Math.max(near,v);
    }
    if (left<0.1 && right>-0.1 && right-left>0.25*d.w && far<0.45 && near>-0.5 && near-far>0.08) return true;
  }
  return false;
}

export function inspectDoor(name,d,p) {
  const {x,z,angle,w,lo,hi}=d, m=nearby(p,x,z), eye=1.95;
  const {id,front,f}=project(m,[x+4*Math.sin(angle),eye,z+4*Math.cos(angle)],[x,eye,z],W,H,59);
  const rgb=Buffer.alloc(W*H*3,183), colors=new Map(), levels=new Set();
  let samples=0, empty=0, grip=false, dark=0, glass=d.as==='glass'||d.as==='shop';
  for (let k=0;k<id.length;k++) {
    const i=id[k], u=((k%W)+0.5-W/2)*4/f, y=eye+(H/2-(k/W|0)-0.5)*4/f;
    const center=Math.abs(u)<0.44*w && y>0.35 && y<Math.min(2.1,hi-0.1);
    if (center) samples++;
    if (i<0) { if(center) empty++; continue; }
    const mat=m.tint[i], col=parseInt(mat.split('#').pop(),16), depth=1/front[k];
    const light=Math.min(1,4/depth)*(0.68+0.32*Math.min(1,Math.abs(front[k]-front[k-1]||0)<0.0001?1:0.4));
    for(let j=0;j<3;j++) rgb[3*k+j]=((col>>(16-8*j))&255)*light;
    if (!center) continue;
    if (((col>>16)&255)<52 && ((col>>8)&255)<52 && (col&255)<52) dark++;
    colors.set(mat,(colors.get(mat)??0)+1);
    levels.add(Math.round(depth*100));
    if (/glass|warm|sky|shop|clear|dom|vestibule/.test(mat)) glass=true;
    if(y>0.8 && y<1.55 && (mat.startsWith('metal') || Math.abs(front[k]-front[k-1])>0.002)) grip=true;
  }
  // Several levels of a sunken field can all use the same wood. At four
  // metres a narrow bevel can fall between samples. Check depth span too.
  const relief = levels.size >= 3 || (levels.size === 2 && Math.max(...levels)-Math.min(...levels) >= 3);
  const flags=[], flat=samples && Math.max(0,...colors.values())>0.96*samples && !relief;
  if (empty>samples*0.85) flags.push('no backing');
  if (!glass && dark>0.7*samples && levels.size<6) flags.push('dark backing');
  if (flat && !glass) flags.push('plain');
  if (!relief && !glass) flags.push('no relief');
  if (!grip) flags.push('no pull detected');
  if (!hasTread(m.pos,d)) flags.push('no sill detected');
  if (lo>0.32) flags.push('raised');
  if (lo< -0.15) flags.push('extended below grade');
  if (w<0.7 || hi-Math.max(0,lo)<1.9) flags.push('small');
  return {name,x,z,angle,w,lo,hi,kind:d.as??'opening',flags,score:(flat&&!glass?20:0)+(flags.includes('dark backing')?15:0)+(empty>samples*0.85?10:0)+flags.length,rgb};
}

export function sheets(rows,out) {
  rows.sort((a,b)=>b.score-a.score);
  for (let i=0;i<rows.length;i+=N*N) {
    const sheet=Buffer.alloc(W*H*3*N*N);
    rows.slice(i,i+N*N).forEach((r,j)=>{
      r.sheet=i/(N*N); r.row=1+Math.floor(j/N); r.column=1+j%N;
      for(let y=0;y<H;y++) r.rgb.copy(sheet,((r.row-1)*H*N+y*N+r.column-1)*W*3,y*W*3,(y+1)*W*3);
      delete r.rgb;
    });
    writeFileSync(out+'/'+i/(N*N)+'.png',png(W*N,H*N,sheet));
  }
  writeFileSync(out+'/doors.json',JSON.stringify(rows));
  const counts={};
  for(const r of rows) for(const f of r.flags) counts[f]=(counts[f]??0)+1;
  console.log(rows.length,counts);
}
