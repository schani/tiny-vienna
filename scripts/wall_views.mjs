// Diagnostic eye-height render of the same survey geometry as the ray test.
// node scripts/check_wall_feet.mjs --views places.json output-folder
// Warm grey = paving, dark red = bare base, violet = no floor, cyan = water.
// Solid vertical returns are included to show which gaps are occluded.
import * as T from 'three';
import { mkdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function views(places,out,cells,verticals) {
  mkdirSync(out,{recursive:true});
  const w=360,h=250;
  for(const [index,{view:[x,z,nx,nz,d,height]}] of places.slice(0,40).entries()){
    const pixels=Buffer.alloc(w*h*3), depth=new Float32Array(w*h);
    for(let k=0;k<w*h;k++)pixels.set([74,37,80],3*k);
    const camera=new T.PerspectiveCamera(72,w/h,.02,20);
    camera.position.set(x+nx*d,height+1.64,z+nz*d);
    camera.lookAt(x,height,z);
    camera.updateMatrixWorld();
    const mat=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const project=p=>new T.Vector4(...p,1).applyMatrix4(mat);
    function draw(points,color){
      const q=points.map(project), clipped=[];
      q.forEach((a,i)=>{
        const b=q[(i+1)%3];
        if(a.w>=.025)clipped.push(a);
        if((a.w>=.025)!==(b.w>=.025))clipped.push(a.clone().lerp(b,(.025-a.w)/(b.w-a.w)));
      });
      for(const p of clipped)p.set((1+p.x/p.w)*w/2,(1-p.y/p.w)*h/2,1/p.w,1);
      for(let i=2;i<clipped.length;i++){
        const [a,b,c]=[clipped[0],clipped[i-1],clipped[i]];
        const u=b.x-a.x,v=b.y-a.y,s=c.x-a.x,t=c.y-a.y,det=u*t-v*s;
        if(Math.abs(det)<1e-8)continue;
        for(let j=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)));j<=Math.min(h-1,Math.max(a.y,b.y,c.y));j++)
          for(let k=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)));k<=Math.min(w-1,Math.max(a.x,b.x,c.x));k++){
            const l=((k-a.x)*t-(j-a.y)*s)/det,m=((j-a.y)*u-(k-a.x)*v)/det;
            if(l<0||m<0||l+m>1)continue;
            const pos=j*w+k,iz=a.z+(b.z-a.z)*l+(c.z-a.z)*m;
            if(iz<=depth[pos])continue;
            depth[pos]=iz;
            for(let ch=0;ch<3;ch++)pixels[pos*3+ch]=color[ch]*Math.min(1,.56+iz*.69);
          }
      }
    }
    const faces=new Set();
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)
      for(const f of cells.get((Math.floor(x/4)+a)*100003+Math.floor(z/4)+b)??[])faces.add(f);
    for(const f of faces){
      const det=f.a*f.d-f.b*f.c;
      const vertex=(u,v)=>[f.x+u,f.h+u*f.sx+v*f.sz,f.z+v];
      const tint={street:[185,177,162],base:[174,52,45],water:[53,135,159],wall:[223,209,169],tread:[172,169,168],cap:[152,167,126]}[f.layer]??(f.h<-.2?[86,104,116]:[145,151,150]);
      draw([vertex(0,0),vertex(f.d/det,-f.c/det),vertex(-f.b/det,f.a/det)],tint);
    }
    for(const [[a,b],[c,e],low,high,type] of verticals){
      if(Math.min(a,c)>x+7||Math.max(a,c)<x-7||Math.min(b,e)>z+7||Math.max(b,e)<z-7)continue;
      const p=[a,low,b],q=[c,low,e],r=[c,high,e],s=[a,high,b];
      const color=type==='house'?[158,133,102]:type==='kerb'?[106,100,89]:[150,145,124];
      draw([p,q,r],color);draw([p,r,s],color);
    }
    writeFileSync(join(out,String(index+1).padStart(2,'0')+'.ppm'),Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),pixels]));
  }
}
