import * as THREE from 'three';

// Eight shared layers of ranges and sixteen layers of compressed radiance.
// A slot's id stays zero until both lights and its distance field are uploaded.
export let interiorRevision = 0;
export function refreshInterior() {
  interiorRevision++;
}
export const interiorUniforms = {
  iLight: { value: new THREE.DataArrayTexture(null, 1, 1, 1) },
  iDepth: { value: new THREE.DataArrayTexture(null, 1, 1, 1) },
  iRoom: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
  iBounds: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
  iSize: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
  iCount: { value: 0 },
};

export const INTERIOR = /* glsl */ `
uniform highp sampler2DArray iLight, iDepth;
uniform vec4 iRoom[8], iSize[8], iBounds[8];
uniform int iCount;
flat varying float vInterior;
const vec2 iTile=vec2(384.,240.);
const float iX[5]=float[5](-1.5,-.5,0.,.5,1.5);
const float iY[5]=float[5](-1.65,-.39,0.,.39,1.65);
vec2 iCell(vec2 a){
  vec2 k=abs(a), inner=vec2(.5,.39), outer=vec2(1.5,1.65);
  return clamp(2.+sign(a)*min(k/inner,1.+(k-inner)/(outer-inner)),0.,3.99999);
}
vec2 iK(ivec2 ij){return vec2(iX[ij.x],iY[ij.y]);}
ivec2 iPixel(vec2 q,ivec2 ij){
  return ivec2(iTile*(vec2(ij)+clamp(q,vec2(.00001),vec2(.99999))));
}
float iRead(ivec2 pixel,int slot,float D){
  float z=texelFetch(iDepth,ivec3(pixel,slot),0).r;
  return D*z*z;
}
float iGuide(vec3 point,int slot,float scale){
  ivec3 p=ivec3(clamp(point*48.,vec3(0.),vec3(47.)));
  ivec2 tile=ivec2(p.z%40,p.z/40);
  return texelFetch(iDepth,ivec3(tile*48+p.xy+ivec2(0,1200),slot),0).r*scale;
}
// All source views look through the same point at z=0. Their projected
// positions diverge by a-k as z grows. A single clear sightline proves air.
float iGap(float z,float D,int slot,vec2 uv,vec2 a,ivec2 base,vec2 f){
  float farthest=0.;
  for(int n=0;n<4;n++){
    ivec2 o=ivec2(n&1,n>>1),ij=base+o;
    vec2 q=uv+(a-iK(ij))*(z/(D+z));
    if(any(lessThan(q,vec2(0)))||any(greaterThanEqual(q,vec2(1))))continue;
    vec2 t=1.-abs(vec2(o)-f);
    float fade=smoothstep(0.,.05,min(t.x,t.y));
    farthest=max(farthest,fade*iRead(iPixel(q,ij),slot,D));
  }
  return farthest-z;
}
vec3 iTrace(int slot,vec2 uv,vec2 slope,float night,float lod,out float hit){
  vec4 size=iSize[slot];
  float D=size.z;
  vec2 centre=vec2(.5,size.w);
  vec2 r=slope/size.xy,a=D*r-(uv-centre);
  vec2 cell=iCell(a),f=fract(cell);
  ivec2 base=ivec2(cell);
  vec4 bounds=iBounds[slot];
  vec2 end=mix(uv-bounds.xy,bounds.zw-uv,step(vec2(0),r))/max(abs(r),vec2(1e-6));
  float limit=min(D,min(end.x,end.y));
  float axial=inversesqrt(1.+dot(slope,slope));
  float lo=0.,hi=0.;
  for(int n=0;n<88;n++){
    float gap=iGuide(vec3(uv+r*hi,hi/D),slot,max(D,max(size.x,size.y)));
    if((gap<.05&&iGap(hi,D,slot,uv,a,base,f)<=0.)||hi>=limit)break;
    lo=hi;
    hi=min(limit,hi+max(max(.022,gap*.98)*axial,limit/88.));
  }
  for(int n=0;n<6;n++){
    float mid=.5*(lo+hi);
    if(iGap(mid,D,slot,uv,a,base,f)>0.)lo=mid;else hi=mid;
  }
  hit=.5*(lo+hi);
  vec4 sum=vec4(0.);
  for(int n=0;n<29;n++){
    // A weak ray at a silhouette must not suppress the wider search.
    if(n==4&&sum.a>.035)break;
    ivec2 o=ivec2(n&1,n>>1);
    ivec2 ij=n<4?base+o:ivec2((n-4)%5,(n-4)/5);
    vec2 diff=a-iK(ij),q=uv+diff*(hit/(D+hit));
    if(any(lessThan(q,vec2(0)))||any(greaterThanEqual(q,vec2(1))))continue;
    float z=iRead(iPixel(q,ij),slot,D);
    if(z<=0. || (n>=4 && abs(z-hit)>.14))continue;
    vec2 t=1.-abs(vec2(o)-f);
    float weight=n<4?t.x*t.y:1./(1.+dot(diff,diff));
    float error=(z-hit)/(.022+.007*hit);
    float quality=1./(1.+error*error);
    weight*=quality*quality;
    // Avoid foreground colours bleeding across the silhouette.
    vec2 grid=q*iTile-.5;
    ivec2 low=ivec2(floor(grid));
    float delta=0.;
    for(int k=0;k<4;k++){
      ivec2 p=clamp(low+ivec2(k&1,k>>1),ivec2(0),ivec2(iTile)-1);
      delta=max(delta,abs(iRead(ivec2(iTile)*ij+p,slot,D)-hit));
    }
    if(delta>.09){ weight*=.28; q=(floor(q*iTile)+.5)/iTile; }
    vec2 margin=vec2(.5*exp2(lod))/iTile;
    vec2 st=(vec2(ij)+clamp(vec2(q.x,1.-q.y),margin,1.-margin))*.2;
    vec3 light=textureLod(iLight,vec3(st,float(slot*2)),lod).rgb;
    if(night>.001)light=mix(light,textureLod(iLight,vec3(st,float(slot*2+1)),lod).rgb,night);
    sum+=vec4(light,1.)*weight;
  }
  vec3 c=sum.rgb/max(sum.a,1e-12);
  return c*c;
}
`;
