import * as THREE from 'three';

// Eight shared layers of ranges and sixteen layers of compressed radiance.
// Show each slot as soon as its depth and the current light are available.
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
  iProjection: { value: Array.from({ length: 8 }, () => new THREE.Vector2()) },
  iFloor: { value: new Float32Array(8) },
  iMode: { value: new Float32Array(9) }, // day only, lamp only, or both
  iNear: { value: new THREE.Vector4() },
  iCount: { value: 0 },
};

export const INTERIOR = /* glsl */ `
uniform highp sampler2DArray iLight, iDepth;
uniform vec4 iRoom[8], iSize[8], iBounds[8];
uniform int iCount;
uniform vec2 iProjection[8];
uniform float iFloor[8], iMode[9];
uniform vec4 iNear;
flat varying float vInterior;
const vec2 iAtlas=vec2(1920.,1200.);
vec4 iRect(ivec2 ij){
  int k=ij.y*5+ij.x;
  if(k==12)return vec4(270,168,1350,840);
  if(k>12)k--;
  ivec2 o=k<14?ivec2(k%7,6*(k/7)):ivec2(6*((k-14)/5),1+(k-14)%5);
  return vec4(vec2(o)*vec2(270.,168.),270,168);
}
const float iX[5]=float[5](-1.5,-.5,0.,.5,1.5);
const float iY[5]=float[5](-1.65,-.39,0.,.39,1.65);
vec2 iCell(vec2 a){
  vec2 k=abs(a), inner=vec2(.5,.39), outer=vec2(1.5,1.65);
  return clamp(2.+sign(a)*min(k/inner,1.+(k-inner)/(outer-inner)),0.,3.99999);
}
vec2 iK(ivec2 ij){return vec2(iX[ij.x],iY[ij.y]);}
ivec2 iPixel(vec2 q,ivec2 ij){
  vec4 rect=iRect(ij);
  return ivec2(rect.xy+rect.zw*clamp(q,vec2(.00001),vec2(.99999)));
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
  // The shadow of a thin foreground object in all four neighbours can
  // resemble a hit. Seek another clear ray before accepting that shadow.
  if(farthest<z-.045){
    for(int k=0;k<9;k++){
      ivec2 ij=ivec2(2*(k%3),2*(k/3));
      vec2 q=uv+(a-iK(ij))*(z/(D+z));
      if(any(lessThan(q,vec2(0)))||any(greaterThanEqual(q,vec2(1))))continue;
      farthest=max(farthest,iRead(iPixel(q,ij),slot,D));
      if(farthest>z)break;
    }
  }
  return farthest-z;
}
vec3 iColour(vec2 st,int slot,float lod,float night){
  float mode=iMode[slot];
  float layer=float(slot*2);
  if(mode==1.)return textureLod(iLight,vec3(st,layer+1.),lod).rgb;
  vec3 c=textureLod(iLight,vec3(st,layer),lod).rgb;
  if(mode==2.&&night>.001)c=mix(c,textureLod(iLight,vec3(st,layer+1.),lod).rgb,night);
  return c;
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
  for(int n=0;n<30;n++){
    // A weak ray at a silhouette must not suppress the wider search.
    if(n==5&&sum.a>.035)break;
    ivec2 o=ivec2(n&1,n>>1);
    ivec2 ij=n<4?base+o:n==4?ivec2(2):ivec2((n-5)%5,(n-5)/5);
    bool fine=all(equal(ij,ivec2(2)));
    if(fine && n!=4)continue;
    vec2 diff=a-iK(ij),q=uv+diff*(hit/(D+hit));
    if(any(lessThan(q,vec2(0)))||any(greaterThanEqual(q,vec2(1))))continue;
    float z=iRead(iPixel(q,ij),slot,D);
    if(z<=0.)continue;
    vec2 t=1.-abs(vec2(o)-f);
    float weight=fine?8./(1.+.12*dot(diff,diff)):n<4?t.x*t.y:1./(1.+dot(diff,diff));
    float error=(z-hit)/(.022+.007*hit);
    // A view seeing only a nearer occluder must not tint the wall behind it.
    if(n>=5 && z>hit) error*=.4;
    if(z<hit-.085)weight*=.00002;
    float quality=1./(1.+error*error);
    weight*=quality*quality;
    // Avoid foreground colours bleeding across the silhouette.
    vec4 rect=iRect(ij);
    vec2 tile=rect.zw;
    vec2 grid=q*tile-.5;
    ivec2 low=ivec2(floor(grid));
    float delta=0.;
    for(int k=0;k<4;k++){
      ivec2 p=clamp(low+ivec2(k&1,k>>1),ivec2(0),ivec2(tile)-1);
      delta=max(delta,abs(iRead(ivec2(rect.xy)+p,slot,D)-hit));
    }
    if(delta>.09){ weight*=fine?.025:.28; q=(floor(q*tile)+.5)/tile; }
    float l=fine?lod:max(0.,lod-2.32);
    vec2 margin=vec2(.5*exp2(ceil(l)))/tile;
    vec2 st=(rect.xy+tile*clamp(vec2(q.x,1.-q.y),margin,1.-margin))/iAtlas;
    vec3 light=iColour(st,slot,l,night);
    sum+=vec4(light,1.)*weight;
  }
  // A grazing ray can leave every pinhole's field. Clamp to the rim
  // of the nearest camera rather than introduce a black texel.
  if(sum.a<1e-22){
    ivec2 ij=ivec2(round(cell));
    vec4 rect=iRect(ij);
    vec2 q=uv+(a-iK(ij))*(hit/(D+hit));
    vec2 st=(rect.xy+clamp(vec2(q.x,1.-q.y)*rect.zw,vec2(.5),rect.zw-.5))/iAtlas;
    vec3 nearColour=iColour(st,slot,0.,night);
    return nearColour*nearColour;
  }
  vec3 c=sum.rgb/sum.a;
  return c*c;
}
// Twelve short-baseline pinholes share a single additional layer for the
// nearest window. Their image planes are cropped about each pinhole.
const vec2 iFilm=vec2(480.,400.);
float iCloseDepth(int k,vec2 point,float z,vec4 room,out vec2 q){
  vec2 centre=vec2(float(k)*room.x/11.,1.70);
  vec2 at=centre+(point-centre)*(.62/(.62+z));
  q=.5+(at-centre)/vec2(1.8,1.5);
  if(any(lessThan(q,vec2(.001)))||any(greaterThan(q,vec2(.999)))||
     at.x<0.||at.x>room.x||at.y<room.w||at.y>room.w+room.y)return -1.;
  ivec2 tile=ivec2(k%4,k/4);
  return iRead(ivec2((vec2(tile)+q)*iFilm),int(iNear.y),room.z);
}
float iCloseGap(int k,vec2 point,float z,vec4 room,float f){
  vec2 q;
  float a=iCloseDepth(k,point,z,room,q);
  float b=iCloseDepth(k+1,point,z,room,q);
  return max(a*smoothstep(0.,.05,1.-f),b*smoothstep(0.,.05,f))-z;
}
vec4 iClose(vec2 uv,vec2 slope,vec4 room,float night,float distance,out float hit){
  vec2 origin=uv*room.xy+vec2(0.,room.w);
  float cam=clamp((origin.x-.62*slope.x)*11./room.x,0.,10.99999);
  int k=int(cam);
  float f=fract(cam),lo=0.,hi=0.;
  for(int n=0;n<60;n++){
    if(iCloseGap(k,origin+slope*hi,hi,room,f)<=0.||hi>=room.z)break;
    lo=hi;
    hi=min(room.z,hi+.014+.106*hi);
  }
  for(int n=0;n<6;n++){
    float t=.5*(lo+hi);
    if(iCloseGap(k,origin+slope*t,t,room,f)>0.)lo=t;else hi=t;
  }
  hit=.5*(lo+hi);
  vec4 sum=vec4(0.);
  float closeUp=1.-smoothstep(.95,1.2,distance);
  float aligned=1.-smoothstep(.035,.11,abs(origin.y-.62*slope.y-1.70));
  float recovery=closeUp*iNear.w*aligned;
  float confidence=-1.;
  vec3 nearest=vec3(0.);
  for(int j=-1;j<=2;j++){
    int v=k+j;
    if(v<0||v>11)continue;
    vec2 q;
    float d=iCloseDepth(v,origin+slope*hit,hit,room,q);
    if(d<0.)continue;
    float e=(d-hit)/(.017+.006*hit);
    float w=max(0.,1.-abs(float(j)-f))+.035;
    vec2 tile=vec2(v%4,v/4);
    float visibility=1./(1.+e*e);
    if(distance<1.2 && j>=0 && j<=1){
      // Bilinear colour already integrates four texels. Integrate the
      // visibility of the same footprint, never interpolate the two depths.
      vec2 grid=q*iFilm-.5,part=fract(grid);
      float coverage=0.;
      for(int b=0;b<4;b++){
        vec2 offset=vec2(b&1,b>>1);
        vec2 pixel=tile*iFilm+clamp(floor(grid)+offset,vec2(0.),iFilm-1.);
        float err=(iRead(ivec2(pixel),int(iNear.y),room.z)-hit)/(.017+.006*hit);
        vec2 area=1.-abs(offset-part);
        coverage+=area.x*area.y/(1.+err*err);
      }
      visibility=mix(visibility,coverage,closeUp);
    }
    w*=visibility;
    vec2 st=(tile+vec2(q.x,1.-q.y))*iFilm/iAtlas;
    vec3 light=iColour(st,int(iNear.y),0.,night);
    if(recovery>0.){
      // At silhouettes the ray can fall between two quantized depths.
      // Prefer the shortest baseline among equally plausible views.
      float score=visibility-(.012+.22*closeUp)*abs(float(j)-f);
      if(score>confidence){confidence=score;nearest=light;}
      w*=mix(1.,smoothstep(.08,.63,visibility),recovery);
    }
    sum+=vec4(light,1.)*w;
  }
  vec3 c=sum.rgb/max(sum.a,1e-6);
  float alpha=smoothstep(.003,.045,sum.a);
  if(recovery>0. && confidence>-.5){
    // A distant capture here would draw a second, displaced outline.
    float repair=recovery*(1.-smoothstep(.05,.35,sum.a));
    c=mix(c,nearest,repair);
    alpha=mix(alpha,1.,recovery);
  }
  return vec4(c*c,alpha);
}
vec3 iWindow(int slot,vec2 pos,vec2 slope,float night,float lod,float distance,out float hit){
  float fade=iNear.x==vInterior?iNear.z*(1.-smoothstep(3.1,3.9,distance)):0.;
  vec3 colour=vec3(0.);
  float z=0.;
  if(fade>0.){
    // Work relative to the rescaled 1.70 m eye. Move both the aperture
    // and the ray's origin by the same amount in the close camera frame.
    float sill=1.70-(1.70-iRoom[slot].z)*iSize[slot].y/iRoom[slot].w;
    vec4 local=iClose(pos,slope,vec4(iSize[slot].xyz,sill),night,distance,z);
    // Beyond a metre, prefer the central capture for distant surfaces and
    // for rays departing vertically from the close cameras' common eye.
    float dy=abs(pos.y*iSize[slot].y+sill-.62*slope.y-1.70);
    float angle=dy/(.62+z);
    float detail=(1.-smoothstep(.08,.49,angle))*(1.-smoothstep(.85,2.4,z));
    fade*=local.a*mix(1.,detail,smoothstep(1.,1.8,distance));
    colour=local.rgb;
  }
  hit=z;
  if(fade==1.)return colour;
  vec3 farColour=iTrace(slot,pos,slope,night,lod,hit);
  hit=mix(hit,z,fade);
  return mix(farColour,colour,fade);
}
`;
