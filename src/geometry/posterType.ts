import * as THREE from 'three';
import { typeSheet, TYPE_GLSL } from './inscription';
import type { Print } from './prints';
export { posterLayout } from './posterLayout';

const names: Print[] = ['jubilee', 'concert', 'museum', 'holbein'];
export const posterId = (name: Print) => names.indexOf(name);
export const uType = { value: null as THREE.Texture | null };
export const uPoster = { value: null as THREE.DataTexture | null };

// A small index shared by all copies. Y picks a line (two when the boxes
// overlap), X picks its glyphs. Keep both outlines where italics overhang.
export async function posterType() {
  if (uPoster.value) return;
  const [sheet, { posterLayout }] = await Promise.all([typeSheet(), import('./posterLayout')]);
  if (uPoster.value) return;
  uPoster.value = posterLayout();
  uType.value = sheet;
}

export const POSTER_GLSL = /* glsl */ `
${TYPE_GLSL}
uniform highp sampler2D uPoster;
vec4 posterEntry(int k){return texelFetch(uPoster,ivec2(k%1024,k/1024),0);}
float displayInk(vec2 at,vec2 pos,float pixel,int header) {
  vec3 band=posterEntry(header+int(at.y/6.)).xyz;
  vec2 coord=pos+at;
  if(pixel>=1.25)return typeArea(coord,vec3(pos,band.z),pixel);
  float d=(depthType(coord/vec2(textureSize(uType,0)))-.5)*6.;
  if(abs(d)<1.3) {
    int winding=0;
    float dd=1.;
    for(int k=0;k<int(band.y);k++){
      vec4 edge=posterEntry(int(band.x)+k);
      vec2 e=edge.zw-edge.xy,p=at-edge.xy;
      vec2 v=p-e*clamp(dot(p,e)/dot(e,e),0.,1.);
      dd=min(dd,dot(v,v));
      if((edge.y>at.y)!=(edge.w>at.y)) {
        float cross2=e.x*p.y-e.y*p.x;
        if((cross2>0.)==(e.y>0.))winding+=e.y>0.?1:-1;
      }
    }
    d=(winding==0?-1.:1.)*sqrt(dd);
  }
  float ink=clamp(.5+d/max(.001,pixel),0.,1.);
  if(pixel<.45)return ink;
  return mix(ink,typeArea(coord,vec3(pos,band.z),pixel),smoothstep(.45,1.25,pixel));
}
vec3 setPoster(int id, vec3 paper,vec2 uv,vec2 dx,vec2 dy){
  vec2 p=vec2(uv.x,1.-uv.y)*vec2(300.,420.);
  vec4 lines=texelFetch(uPoster,ivec2(clamp(int(p.y),0,419),id),0);
  for(int i=0;i<4;i++){
    if(lines[i]==0.)break;
    vec4 ids=texelFetch(uPoster,ivec2(clamp(int(uv.x*1024.),0,1023),int(lines[i])),0);
    for(int j=0;j<4;j++){
      int k=int(ids[j]);
      if(k==0)break;
      vec4 loc=posterEntry(k),glyph=posterEntry(k+1);
      vec2 at=(p-loc.xy)*loc.zw;
      if(any(lessThan(at,vec2(0.)))||any(greaterThan(at,glyph.zw)))continue;
      vec4 ink=posterEntry(k+2);
      vec2 scale=vec2(300.,-420.)*loc.zw;
      float pixel=max(length(dx*scale),length(dy*scale));
      float coverage=displayInk(at,glyph.xy,pixel,int(ink.a));
      paper=mix(paper,ink.rgb,coverage);
    }
  }
  return paper;
}
`;
