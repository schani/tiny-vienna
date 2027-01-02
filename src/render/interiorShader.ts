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
  iLateral: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) },
  iFloor: { value: new Float32Array(8) },
  iMode: { value: new Float32Array(12) }, // day only, lamp only, or both
  iPrint: { value: 0 },
  iSlats: { value: 0 },
  iCards: { value: new Float32Array(288) },
  iDetail: { value: 0 },
  iNear: { value: new THREE.Vector4() },
  iCount: { value: 0 },
};

export const INTERIOR = /* glsl */ `
uniform highp sampler2DArray iLight, iDepth;
uniform vec4 iRoom[8], iSize[8], iBounds[8];
uniform int iCount;
uniform vec2 iProjection[8];
uniform vec3 iLateral[8];
uniform float iFloor[8], iMode[12], iDetail;
uniform vec4 iNear;
flat varying float vInterior;
const vec2 iAtlas=vec2(1920.,1200.);
// Optional two extra pinholes at walking height. The central 15
// pictures retain all their texels. The highest and lowest camera
// strips give half their height to the side views.
bool iSides,iFrontal;
// Panes can crop or magnify the room in XY. Axial distance stays in metres.
const float iSideD=1.5;
vec2 iSideRay,iFrontRay;
float iSideWeight;
ivec2 iSide;
vec4 iRect(ivec2 ij){
  int k=ij.y*5+ij.x;
  if(k==12)return vec4(270,168,1350,840);
  if(iSides){
    // Narrow openings can also need a view behind hanging lights.
    // For this layout, pack both high-angle rows into the right strip.
    if(iFrontal){
      if(ij.y==5&&ij.x==2)return vec4(0,168,270,420);
      if(ij.y==0||ij.y==4)return vec4(ij.y==4?1752:1620,168+84*ij.x,132,84);
    }
    if(ij.y==5)return vec4(1620*ij.x,588,270,420);
    if(ij.y==0||ij.y==4)return vec4(ij.y==4?1620:0,168+84*ij.x,270,84);
    k-=k>12?6:5;
    return vec4((k%7)*270,(k/7)*1008,270,168);
  }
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
  // The four neighbouring views can all miss a shelf lip narrower
  // than one coarse texel. A centre depth within one march step
  // resolves the crossing without pulling an occluder onto the ray.
  if(z<2.6){
    vec2 q=uv+a*(z/(D+z));
    if(all(greaterThanEqual(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){
      float d=iRead(iPixel(q,ivec2(2)),slot,D);
      if(d>0.&&abs(d-z)<.072)return d-z;
    }
  }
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
  if(iSideWeight>0.){
    vec2 q=uv+iSideRay*(z/(iSideD+z));
    if(all(greaterThanEqual(q,vec2(0.)))&&all(lessThan(q,vec2(1.))))
      farthest=max(farthest,iRead(iPixel(q,iSide),slot,D)*min(1.,iSideWeight*10.));
  }
  if(iFrontal){
    vec2 q=uv+iFrontRay*(z/(iSideD+z));
    if(all(greaterThanEqual(q,vec2(0.)))&&all(lessThan(q,vec2(1.))))
      farthest=max(farthest,iRead(iPixel(q,ivec2(2,5)),slot,D));
  }
  // When both eyes see a hanging fitting in front of this point,
  // follow its epipolar line past the silhouette. Continue only if
  // the other sample sees clear space beyond the point on this ray.
  if(iFrontal&&farthest<z-.055){
    for(int j=0;j<2;j++){
      vec2 delta=j==0?iSideRay:iFrontRay;
      ivec2 cam=j==0?iSide:ivec2(2,5);
      vec2 q=uv+delta*(z/(iSideD+z));
      if(any(lessThan(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))continue;
      float extent=length(delta*vec2(270.,420.));
      if(extent<1.5)continue;
      for(int k=0;k<6;k++){
        float advance=1.5*exp2(float(k));
        vec2 next=q+delta*(advance/extent);
        if(any(lessThan(next,vec2(0.)))||any(greaterThanEqual(next,vec2(1.))))break;
        float d=iRead(iPixel(next,cam),slot,D);
        if(d>z+.035&&extent*(d/(iSideD+d)-z/(iSideD+z))>advance-.75)return d-z;
      }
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
vec3 iTraceLayer(int slot,int view,vec2 uv,vec2 slope,float night,float lod,out float hit){
  float extent=iLateral[view].x;
  iSides=extent>0.;
  iFrontal=iLateral[view].z>0.;
  vec4 size=iSize[view];
  float D=size.z;
  vec2 centre=vec2(.5,size.w);
  vec2 r=slope/size.xy,a=D*r-(uv-centre);
  // Choose the camera by the ray through this pixel. Even directly
  // in front of a pane, its left and right edges need different views.
  vec2 side=iSideD*r-(uv-vec2(.5,iLateral[view].y));
  iFrontRay=side;
  iSide=ivec2(slope.x>0.?1:0,5);
  iSideRay=side-vec2(slope.x>0.?extent:-extent,0.)/size.xy;
  iSideWeight=iSides?smoothstep(.018,.25,abs(slope.x)):0.;
  vec2 cell=iCell(a),f=fract(cell);
  ivec2 base=ivec2(cell);
  vec4 bounds=iBounds[view];
  vec2 end=mix(uv-bounds.xy,bounds.zw-uv,step(vec2(0),r))/max(abs(r),vec2(1e-6));
  float limit=min(D,min(end.x,end.y));
  float axial=inversesqrt(1.+dot(slope,slope));
  float lo=0.,hi=0.;
  for(int n=0;n<88;n++){
    float gap=iGuide(vec3(uv+r*hi,hi/D),slot,max(D,max(size.x,size.y)));
    float ahead=gap<.05?iGap(hi,D,slot,uv,a,base,f):D;
    if(ahead<=0.||hi>=limit)break;
    lo=hi;
    // A thin sign may leave the projected pixel before the next step.
    // Land on the sampled depth first, retaining a submillimetre floor.
    float stride=max(max(.022,gap*.98)*axial,limit/88.);
    hi=min(limit,hi+min(max(.0005,ahead),stride));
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
  if(iSideWeight>0.){
    vec2 q=uv+iSideRay*(hit/(iSideD+hit));
    if(all(greaterThanEqual(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){
      float z=iRead(iPixel(q,iSide),slot,D);
      vec4 rect=iRect(iSide);
      vec2 st=(rect.xy+clamp(vec2(q.x,1.-q.y)*rect.zw,vec2(.5),rect.zw-.5))/iAtlas;
      float match=1.-smoothstep(.01,.46,length(iSideRay*size.xy));
      float error=(z-hit)/(.025+.007*hit);
      float reliability=1./(1.+error*error);
      vec3 c=iColour(st,slot,0.,night);
      float takeover=match*match;
      float cover=1.-smoothstep(.02,.11,abs(z-hit));
      float w=iSideWeight*(.85*reliability*reliability+.6*cover);
      sum=mix(sum+vec4(c,1.)*w,vec4(c,1.),takeover);
      hit=mix(hit,z,takeover);
    }
  }
  if(iFrontal){
    vec2 q=uv+iFrontRay*(hit/(iSideD+hit));
    if(all(greaterThanEqual(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){
      vec4 rect=iRect(ivec2(2,5));
      vec2 st=(rect.xy+clamp(vec2(q.x,1.-q.y)*rect.zw,vec2(.5),rect.zw-.5))/iAtlas;
      float z=iRead(iPixel(q,ivec2(2,5)),slot,D);
      float match=1.-smoothstep(.015,.74,length(iFrontRay*size.xy));
      float confidence=1.-smoothstep(.015,.115,abs(z-hit));
      float edge=smoothstep(.22,.44,abs(uv.x-.5));
      float takeover=match*match*max(edge,1.-smoothstep(.01,.25,sum.a));
      float w=confidence*confidence*(.22+.78*edge);
      vec3 c=iColour(st,slot,0.,night);
      sum=mix(sum+vec4(c,1.)*w,vec4(c,1.),takeover);
      hit=mix(hit,z,takeover);
    }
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
vec3 iTrace(int slot,vec2 uv,vec2 slope,float night,float lod,out float hit){
  return iTraceLayer(slot,slot,uv,slope,night,lod,hit);
}
// Twelve 960 x 800 crops stacked two across and six high in four
// consecutive layers. Depth and colour run from the bottom row up.
bool iFine;
vec2 iFilm;
vec3 iAddress(int k,vec2 q){
  if(!iFine)return vec3((vec2(k%4,k/4)+q)*iFilm,iNear.y);
  vec2 p=(vec2(k%2,k/2)+q)*iFilm;
  float layer=floor(p.y/1200.);
  p.y-=layer*1200.;
  return vec3(p,iNear.y+layer);
}
float iCloseDepth(int k,vec2 point,float z,vec4 room,out vec2 q){
  vec2 centre=vec2(float(k)*room.x/11.,1.70);
  vec2 at=centre+(point-centre)*(.62/(.62+z));
  q=.5+(at-centre)/(iFine?vec2(1.152,.96):vec2(1.8,1.5));
  // The lowest 64 rows continue the view to 72 cm below eye level.
  // The two images have identical pinholes but different pixel densities.
  if(iFine)q.y=.08+q.y*(q.y<0. ? .32 : .92);
  if(any(lessThan(q,vec2(.001)))||any(greaterThan(q,vec2(.999)))||
     at.x<0.||at.x>room.x||at.y<room.w||at.y>room.w+room.y)return -1.;
  vec3 sampleAt=iAddress(k,q);
  return iRead(ivec2(sampleAt.xy),int(sampleAt.z),room.z);
}
// Two cameras see different contours of a globe or a curved rail.
// Keep both depths so the march can land on either surface.
vec2 iCloseRange(int k,vec2 point,float z,vec4 room){
  vec2 q;
  float a=iCloseDepth(k,point,z,room,q);
  float b=iCloseDepth(k+1,point,z,room,q);
  return vec2(min(a,b),max(a,b));
}
// Use the far depth to cross empty space between a foreground silhouette
// and the wall. At the crossing itself one view can already see the wall.
// Allow the near view to establish contact within one depth bin at the
// back of a 7 m room (squared 8-bit depth).
float iContact(vec2 depths,float z){
  return depths.x>0.&&abs(depths.x-z)<.055 ? depths.x : depths.y;
}
vec4 iClose(int slot,vec2 uv,vec2 slope,vec4 room,float night,float distance,out float hit){
  vec2 origin=uv*room.xy+vec2(0.,room.w);
  iFine=iDetail==vInterior;
  // Towards either edge select cameras which still see the ray.
  float shift=.62*slope.x;
  if(iFine)shift=clamp(shift,-.405,.405);
  float cam=clamp((origin.x-shift)*11./room.x,0.,10.99999);
  iFilm=iFine?vec2(960.,800.):vec2(480.,400.);
  int k=int(cam);
  // When the camera step exceeds the guarded crop width, neighbouring
  // frusta first overlap just behind the glass. Start one march step in
  // so the opening between them is not mistaken for a surface at z=0.
  float f=fract(cam),lo=0.,hi=iFine&&room.x>12.64 ? .014 : 0.;
  float beyond=0.,before=0.;
  for(int n=0;n<60;n++){
    vec2 depths=iCloseRange(k,origin+slope*hi,hi,room);
    before=iContact(depths,hi);
    if(before<=hi||hi>=room.z)break;
    beyond=before;
    lo=hi;
    // Step from one measured depth to the next, bounding the advance
    // across missing samples as the projected footprint grows.
    // Keep short steps across the front trim of shallow displays.
    float stepDepth=hi+(hi<.24 ? .014+.106*hi : .022+.152*hi);
    if(depths.x>hi+.0002)stepDepth=min(stepDepth,depths.x);
    hi=min(room.z,stepDepth);
  }
  for(int n=0;n<5;n++){
    float t=.5*(lo+hi);
    float d=iContact(iCloseRange(k,origin+slope*t,t,room),t);
    if(d>t){lo=t;beyond=d;}else{hi=t;before=d;}
  }
  hit=.5*(lo+hi);

  // At a silhouette the sign can flip across empty space. Reproject
  // the last visible background depth instead of stretching the edge.
  if(iFine&&hit-before>.011+.005*hit){
    float rear=clamp(beyond,hit,room.z);
    float bestScore=1.e5;
    vec3 best=vec3(0.);
    for(int j=0;j<12;j++){
      int v=(f>.5?k+1:k)+((j+1)/2)*(j%2==0?-1:1);
      if(v<0||v>11)continue;
      vec2 q;
      float d=iCloseDepth(v,origin+slope*rear,rear,room,q);
      if(d<hit-.008)continue;
      vec3 sampleAt=iAddress(v,q);
      float diff=abs(d-rear);
      if(diff>=bestScore)continue;
      // Reject foreground contamination in the bilinear footprint.
      // If no cleaner view exists, sample the background texel alone.
      ivec2 low=ivec2(clamp(sampleAt.xy-.5,vec2(0.),iAtlas-2.));
      float closest=room.z;
      for(int m=0;m<4;m++)
        closest=min(closest,iRead(low+ivec2(m&1,m>>1),int(sampleAt.z),room.z));
      // A wide baseline magnifies a single range bin into several pixels
      // on the wall behind a stool. Centre the reprojected ray in the
      // local depth interval, excluding taps outside this surface.
      if(closest>=rear-.065&&diff<.06&&abs(float(v)-cam)>1.){
        float lowZ=d,highZ=d;
        vec2 base=vec2(float(v)*room.x/11.,1.7)-origin+slope*.62;
        vec2 scale=base*.62/((.62+rear)*(.62+rear))*iFilm/vec2(1.152,.96);
        scale.y*=q.y<.08?.32:.92;
        float radius=clamp(min(q.x,1.-q.x)*iFilm.x-1.,0.,6.);
        for(int ix=-1;ix<=1;ix+=2){
          ivec2 px=ivec2(sampleAt.xy+vec2(float(ix)*radius,0.));
          float dz=iRead(px,int(sampleAt.z),room.z);
          if(abs(dz-rear)<.05){lowZ=min(lowZ,dz);highZ=max(highZ,dz);}
        }
        vec2 margin=max(vec2(0.),min(q,1.-q)*iFilm-.5);
        sampleAt.xy+=clamp(scale*(.5*(lowZ+highZ)-rear),-margin,margin);
      }
      float cost=diff+(closest<rear-.065?.3:0.);
      if(closest<rear-.065)sampleAt.xy=floor(sampleAt.xy)+.5;
      if(cost<bestScore){
        bestScore=cost;
        best=iColour(clamp(sampleAt.xy,vec2(.5),iAtlas-.5)/iAtlas,int(sampleAt.z),0.,night);
        if(cost<.016+.010*rear)break;
      }
    }
    if(bestScore<1.e4){hit=rear;return vec4(best*best,1.);}
    // The whole horizontal row may be occluded. Try other heights
    // in the main set, then let iWindow trace its normal fallback.
    vec2 a=room.z*slope/room.xy-(uv-vec2(.5,iSize[slot].w));
    for(int j=0;j<5;j++){
      ivec2 ij=ivec2(2,2+((j+1)/2)*(j%2==0?-1:1));
      vec2 q=uv+(a-iK(ij))*(rear/(room.z+rear));
      if(any(lessThan(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))continue;
      float d=iRead(iPixel(q,ij),slot,room.z);
      if(d<rear-.09)continue;
      vec4 rect=iRect(ij);
      vec2 st=rect.xy+clamp(rect.zw*vec2(q.x,1.-q.y),vec2(.5),rect.zw-.5);
      best=iColour(st/iAtlas,slot,0.,night);
      hit=rear;
      return vec4(best*best,1.);
    }
    return vec4(0.);
  }

  vec4 sum=vec4(0.);
  float closeUp=1.-smoothstep(.95,1.2,distance);
  float aligned=1.-smoothstep(.035,.11,abs(origin.y-.62*slope.y-1.70));
  float recovery=closeUp*(iFine ? 1. : iNear.w)*aligned;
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
    vec3 sampleAt=iAddress(v,q);
    float visibility=1./(1.+e*e);
    if(!iFine && distance<1.2 && j>=0 && j<=1){
      // Bilinear colour already integrates four texels. Integrate the
      // visibility of the same footprint, never interpolate the two depths.
      vec2 grid=q*iFilm-.5,part=fract(grid);
      float coverage=0.;
      for(int b=0;b<4;b++){
        vec2 offset=vec2(b&1,b>>1);
        vec2 pixel=vec2(v%4,v/4)*iFilm+clamp(floor(grid)+offset,vec2(0.),iFilm-1.);
        float err=(iRead(ivec2(pixel),int(iNear.y),room.z)-hit)/(.017+.006*hit);
        vec2 area=1.-abs(offset-part);
        coverage+=area.x*area.y/(1.+err*err);
      }
      visibility=mix(visibility,coverage,closeUp);
    }
    // Prefer a consistent silhouette over a blend with the distant shelf.
    if(iFine)visibility*=mix(.12,1.,smoothstep(.08,.55,visibility));
    w*=visibility;
    // Coverage is integrated over a texel, but the stored depth belongs
    // to its centre ray. Near a lamp the background texel can therefore
    // contain part of the bright globe. Move the colour footprint away
    // from that foreground fringe, staying in this camera and layer.
    if(iFine){
      vec2 pad=min(min(q,1.-q)*iFilm,min(sampleAt.xy,iAtlas-sampleAt.xy));
      if(min(pad.x,pad.y)>2.1){
        ivec2 p=ivec2(sampleAt.xy);
        int layer=int(sampleAt.z);
        ivec2 x=ivec2(2,0),y=x.yx;
        vec4 probes=vec4(iRead(p-x,layer,room.z),iRead(p+x,layer,room.z),
                         iRead(p-y,layer,room.z),iRead(p+y,layer,room.z));
        vec4 front=step(probes,vec4(d-.42));
        sampleAt.xy+=1.55*(front.xz-front.yw);
      }
    }
    vec2 st=iFine?sampleAt.xy:(vec2(v%4,v/4)+vec2(q.x,1.-q.y))*iFilm;
    vec3 light=iColour(clamp(st,vec2(.5),iAtlas-.5)/iAtlas,int(sampleAt.z),0.,night);
    if(recovery>0.){
      // At silhouettes the ray can fall between two quantized depths.
      // Prefer the shortest baseline among equally plausible views.
      float score=visibility/(1.+.25*abs(float(j)-f));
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
// Tiny price cards occupy a fraction of a pixel in the reprojected depth
// image. Intersect their original printed planes at the walking eye instead.
uniform vec4 iCards[72];
uniform float iPrint, iSlats;
// Four 94-row strips in the close depth bank, guarded by unused rows
// 1200 and 1295. The city depth lookup uses only integer texelFetch.
float iSignSample(ivec2 p){
  return texelFetch(iDepth,ivec3(p.x,1201+p.y%94,int(iNear.y)+p.y/94),0).r;
}
// Each monochrome print keeps its actual plane, including yaw and pitch.
// Replace the entire printed face, so the low-frequency ink in the distant
// views cannot double up with these letters during reprojection.
vec3 iSignsAt(vec3 c,vec2 origin,vec2 slope,float hit,float night){
  vec3 ray=vec3(slope,1.),at=vec3(origin,0.);
  vec2 px=abs(dFdx(origin))+abs(dFdy(origin))+hit*(abs(dFdx(slope))+abs(dFdy(slope)));
  for(int i=0;i<12;i++){
    if(float(i)>=-iPrint)break;
    int k=i*6;
    vec4 mid=iCards[k],r=iCards[k+1],u=iCards[k+2];
    vec3 n=cross(r.xyz,u.xyz);
    float facing=dot(n,ray);
    if(abs(facing)<.03)continue;
    float z=dot(n,mid.xyz-at)/facing;
    if(z<0.||abs(hit-z)>.052+.024*z)continue;
    vec3 delta=at+ray*z-mid.xyz;
    vec2 uv=vec2(dot(delta,r.xyz)/r.w,dot(delta,u.xyz)/u.w)+.5;
    if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))continue;
    vec4 rect=iCards[k+3];
    bool vertical=mod(rect.w,2.)>.5;
    if(vertical)uv=vec2(1.-uv.y,1.-uv.x);
    vec2 p=vec2(mid.w,rect.x)+uv*rect.yz-.5;
    ivec2 a=ivec2(floor(p));
    vec2 f=fract(p);
    float sd=mix(mix(iSignSample(a),iSignSample(a+ivec2(1,0)),f.x),
                 mix(iSignSample(a+ivec2(0,1)),iSignSample(a+ivec2(1)),f.x),f.y);
    vec2 scale=(vertical?rect.zy:rect.yz)/vec2(r.w,u.w);
    vec2 dx=px*abs(r.xy-n.xy*dot(ray,r.xyz)/facing);
    vec2 dy=px*abs(u.xy-n.xy*dot(ray,u.xyz)/facing);
    float footprint=max(length(dx)*scale.x,length(dy)*scale.y);
    float ink=clamp(.5+(sd*255.-128.)/(24.*max(.85,footprint)),0.,1.);
    vec4 paper=iCards[k+4],type=iCards[k+5];
    vec3 light=mix(vec3(abs(paper.w)),vec3(1.1,.97,.78)*type.w,night);
    if(paper.w<0.)return mix(c,type.rgb*light,ink);
    vec3 printColour=mix(paper.rgb,type.rgb,ink);
    // Double gold rule in original page coordinates. Integrate its area
    // over a pixel so the hairline fades instead of flickering.
    float rules=floor(rect.w*.5);
    if(rules>0.){
      vec2 edge=min(uv,1.-uv)*rect.yz;
      float unit=min(rect.y,rect.z)/4096.;
      float margin=mod(rules,1024.)*unit;
      float width=floor(rules/1024.)*unit;
      float d=min(edge.x,edge.y), fpx=max(.01,footprint);
      vec2 lo=vec2(margin,margin*1.78);
      vec2 hi=lo+width*vec2(1.,.31);
      vec2 cover=max(vec2(0.),min(vec2(d+.5*fpx),hi)-max(vec2(d-.5*fpx),lo));
      printColour=mix(printColour,vec3(.64,.365,.094),clamp((cover.x+cover.y)/fpx,0.,1.));
    }
    return printColour*light;
  }
  return c;
}
vec3 iPrintAt(vec3 c,vec2 origin,vec2 slope,float hit){
  vec2 xy=origin+slope*hit;
  ivec2 cell=ivec2(floor((xy+vec2(1.,0.))*vec2(64.,32.)));
  if(cell.x<0||cell.x>=256||cell.y<0||cell.y>=96)return c;
  int index=int(255.*texelFetch(iDepth,ivec3(cell+ivec2(0,1200),int(iNear.y)),0).r+.5)-1;
  if(index<0||index>=24)return c;
  vec4 mid=iCards[index*3],right=iCards[index*3+1],up=iCards[index*3+2];
  vec3 n=cross(right.xyz,up.xyz), ray=vec3(slope,1.),offset=mid.xyz-vec3(origin,0.);
  float z=dot(n,offset)/dot(n,ray);
  if(abs(hit-z)>.052)return c;
  vec3 d=ray*z-offset;
  vec2 q=vec2(dot(d,right.xyz)/right.w,dot(d,up.xyz)/up.w)+.5;
  if(any(lessThan(q,vec2(.005)))||any(greaterThan(q,vec2(.995))))return c;
  vec2 p=q*vec2(192.,96.)-.5;
  ivec3 a=ivec3(ivec2(floor(p))+ivec2(256+192*int(mid.w),1200),int(iNear.y));
  vec2 f=fract(p);
  float ink=mix(mix(texelFetch(iDepth,a,0).r,texelFetch(iDepth,a+ivec3(1,0,0),0).r,f.x),
                mix(texelFetch(iDepth,a+ivec3(0,1,0),0).r,texelFetch(iDepth,a+ivec3(1,1,0),0).r,f.x),f.y);
  vec3 paper=mix(c,vec3(1.,.78,.84)*max(.6,c.r),.72);
  return mix(paper,vec3(.09,.024,.038),ink);
}
// Aim a warm pool from each upper corner of the display at the blades.
// The hanging card and the garland stand between the lamps and the blind.
// Project their outlines along each light ray, widening the penumbra with
// the separation from the blind. Coordinates follow feldapotheke/room.ts.
float iDisplaySpot(vec2 p,bool right,float side){
  float centre=right?1.255:-1.77;
  float w=right?2.26:1.23;
  vec2 lamp=vec2(centre+side*.33*w,2.659);
  vec2 target=vec2(centre+side*.135*w,1.53);
  vec2 q=(p-target)/vec2(.335*w,.746);
  float beam=exp(-1.36*dot(q,q));
  vec2 card=mix(lamp,p,(.538-.266)/(.7115-.266));
  vec2 edge=abs(card-vec2(centre+(right?.384:.091),1.717))-vec2(.384,.532);
  beam*=mix(.50,1.,smoothstep(-.055,.055,max(edge.x,edge.y)));
  if(right){
    vec2 branch=mix(lamp,p,(.406-.266)/(.7115-.266));
    float t=clamp((2.502-branch.y)/1.47,0.,1.);
    float x=.564+.189*sin(4.61*t)+.051*sin(11.*t);
    float shadow=length(branch-vec2(x,2.502-1.47*t));
    beam*=mix(.42,1.,smoothstep(.041,.136,shadow));
  }
  return beam;
}
// The gaps in the pharmacy blinds are only 3 mm wide. In a depth capture a ray
// in the gap can borrow a different slat from every neighbouring camera.
// Project the rounded section of each upright onto the ray's x intercept.
// The bake still includes their shadows and reflected light (indirectOnly).
vec3 iSlatsAt(vec3 colour,vec2 origin,vec2 slope,float night,float pixel,inout float hit){
  if(hit<.7115)return colour;
  vec2 p=origin+.723*slope;
  bool right=p.x>0.;
  float first=right?.155:-2.355;
  float index=clamp(floor((p.x-first)/.051+.5),0.,right?43.:23.);
  // In the seasonal photograph the right blind is almost shut.
  float halfWidth=right?.024:.0145;
  float x=p.x-(first+.051*index);
  // Support of a box inset by the 4 mm corner radius, plus the round.
  float span=halfWidth-.004+.0075*abs(slope.x)+.004*length(vec2(1.,slope.x));
  if(abs(x)>span+pixel*.5||p.y<.504-pixel||p.y>2.64+pixel)return colour;
  float side=sign(slope.x);
  float front=x-.0115*slope.x;
  float z=.7115+clamp((-side*front-halfWidth)/max(abs(slope.x),.0001),0.,.023);
  float y=origin.y+slope.y*z;
  // Integrate the periodic silhouette across a pixel. A subpixel gap
  // contributes its actual width even when the sample misses its centre.
  vec2 ends=x+.0255+vec2(-.5,.5)*pixel;
  float radius=min(span,.0255);
  vec2 integral=floor(ends/.051)*(2.*radius)+clamp(mod(ends,.051)-.0255+radius,0.,2.*radius);
  float coverage=clamp((integral.y-integral.x)/pixel,0.,1.)*clamp(.5+min(y-.504,2.64-y)/pixel,0.,1.);
  coverage*=smoothstep(-.006,.006,hit-z);
  vec2 surface=vec2(p.x,y);
  float pool=iDisplaySpot(surface,right,-1.)+iDisplaySpot(surface,right,1.);
  float height=smoothstep(.504,2.64,y);
  vec3 ambient=mix(vec3(.30,.28,.242),vec3(.066,.046,.031),night)*(.85+.25*height);
  vec3 warm=vec3(1.,.735,.435)*mix(1.06,.42,night);
  vec3 wood=ambient+warm*pool;
  if(mod(index,4.)==0.)wood*=right?vec3(.993,.985,.97):vec3(.96,.89,.76);
  float edge=smoothstep(halfWidth-.004-pixel*.5,halfWidth+pixel*.5,abs(front));
  wood*=1.-.26*edge-.1*(1.-smoothstep(.504,.84,y));
  hit=mix(hit,z,coverage);
  return mix(colour,wood,coverage);
}
// Glass stays transparent in the display pass. Intersect both sides of
// the horizontal sheets here, after the first opaque surface is known.
// The two card vectors per sheet carry centre, paper tile and extent.
vec3 iShelf(vec3 c,int full,int view,vec2 pos,vec2 slope,float hit,float night){
  if(abs(slope.y)<.0002)return c;
  vec3 size=iSize[view].xyz;
  vec2 origin=(pos-vec2(.5,0.))*size.xy+vec2(0.,iRoom[view].z);
  for(int k=0;k<4;k++){
    vec4 sheet=iCards[2*k];
    vec2 span=iCards[2*k+1].xy;
    if(span.x<=0.)break;
    float depth=(sheet.y-origin.y)/slope.y;
    if(depth<=0.||depth>hit+.004)continue;
    vec2 at=vec2(origin.x+slope.x*depth,depth);
    vec2 uv=(at-sheet.xz)/span+.5;
    if(any(greaterThan(abs(uv-.5),vec2(.5))))continue;
    vec2 tile=vec2(mod(sheet.w,4.),floor(sheet.w/4.));
    vec2 st=(tile*vec2(480.,400.)+4.+uv*vec2(472.,392.))/iAtlas;
    float contact=textureLod(iLight,vec3(st,2.*(iNear.y+1.)),0.).r;
    // Approximate a short reflected ray with the complete room's
    // central pinhole. Above and below the sheet see opposite shelves.
    vec2 reflected=vec2(at.x,sheet.y)+vec2(slope.x,-slope.y)*.33;
    vec2 q=(reflected-vec2(0.,1.68))*(size.z/(size.z+depth+.33));
    q=(q+vec2(0.,1.68-iRoom[view].z))/size.xy+vec2(.5,0.);
    vec2 image=(vec2(270.,168.)+clamp(vec2(q.x,1.-q.y),.001,.999)*vec2(1350.,840.))/iAtlas;
    vec3 glint=iColour(image,full,0.,night);
    float incidence=abs(slope.y)*inversesqrt(1.+dot(slope,slope));
    float fresnel=.052+.25*pow(1.-incidence,5.);
    c=mix(c*vec3(.89,.991,.941),glint*glint,fresnel)*(1.-.33*contact);
  }
  return c;
}
// The guide occupies 48 of 80 tiles. The unused tail holds a sparse
// binary volume of the emissive surfaces, shared by all camera layers.
int iLampByte(int slot,int k){
  return int(texelFetch(iDepth,ivec3(384+k%1536,1248+k/1536,slot),0).r*255.+.5);
}
float iLampCell(int slot,ivec3 v){
  if(any(lessThan(v,ivec3(0)))||any(greaterThanEqual(v,ivec3(256,128,256))))return 0.;
  ivec3 cell=v>>3;
  int index=cell.x+32*cell.y+512*cell.z;
  int page=iLampByte(slot,index)+256*iLampByte(slot,index+16384);
  if(page==0)return 0.;
  int row=32768+(page-1)*64+(v.y&7)+8*(v.z&7);
  return float((iLampByte(slot,row)>>(v.x&7))&1);
}
// Tetrahedral interpolation widens support by one voxel. The mask
// only locates a luminaire. Its outline comes from the colour capture.
float iLampWeight(int slot,vec3 p){
  vec3 at=p*vec3(256.,128.,256.)-.5;
  ivec3 v=ivec3(floor(at));
  vec3 f=fract(at);
  vec3 high=step(f.yzx,f), low=1.-high;
  ivec3 first=ivec3(high*low.zxy), last=ivec3(low*high.zxy);
  float a=max(max(f.x,f.y),f.z), d=min(min(f.x,f.y),f.z);
  float b=f.x+f.y+f.z-a-d;
  float m=(1.-a)*iLampCell(slot,v)+(a-b)*iLampCell(slot,v+first)
         +(b-d)*iLampCell(slot,v+ivec3(1)-last)+d*iLampCell(slot,v+ivec3(1));
  return smoothstep(.01,.42,m);
}
vec3 iPaneRadiance(vec3 c,int slot,vec2 pos,vec2 slope,float hit,float night){
  float day=.34;
  const vec3 luma=vec3(.2126,.7152,.0722);
  float y=dot(c,luma);
  if(night<1.&&y>.52){
    vec4 bounds=iBounds[slot];
    vec3 size=iSize[slot].xyz;
    vec2 q=pos+slope*hit/size.xy;
    float lamp=iLampWeight(slot,vec3((q-bounds.xy)/(bounds.zw-bounds.xy),hit/size.z));
    if(lamp>0.){
      // Reproject into the central pinhole for a filtered estimate of
      // nearby wall brightness. A pale vault needs a higher threshold.
      vec2 centre=vec2(.5,iSize[slot].w);
      vec2 uv=centre+(q-centre)*(size.z/(size.z+hit));
      vec2 st=vec2(270.,168.)+vec2(1350.,840.)*vec2(uv.x,1.-uv.y);
      vec3 mean=iColour(clamp(st,vec2(278.,176.),vec2(1612.,1000.))/iAtlas,slot,4.,night);
      float edge=.52+.18*smoothstep(.38,.8,dot(mean*mean,luma));
      day+=1.15*lamp*smoothstep(edge,.92,y);
    }
  }
  c*=mix(day,1.08,night);
  vec3 bright=max(vec3(0.),c-.76);
  return c+bright/(1.+bright*4.)-bright;
}
vec3 iWindow(int slot,vec2 pos,vec2 slope,float night,float lod,float distance,out float hit){
  iSides=iLateral[slot].x>0.;
  iFrontal=iLateral[slot].z>0.;
  float fade=iNear.x==vInterior&&iNear.w>=0.?iNear.z*(1.-smoothstep(1.55,2.35,distance)):0.;
  // A pinhole near the eye has one continuous layer along a reveal.
  // The closer displaced views can alternate between the jamb and the
  // room behind it. Hand the edge back to the aligned view as a whole.
  if(iSides&&fade>0.){
    vec2 delta=iSideD*slope-(pos-vec2(.5,iLateral[slot].y))*iSize[slot].xy;
    float base=abs(delta.x)-iLateral[slot].x;
    if(iFrontal&&abs(delta.x)<abs(base))base=delta.x;
    float aligned=1.-smoothstep(.015,.31,length(vec2(base,delta.y)));
    fade*=1.-aligned*smoothstep(.22,.37,abs(pos.x-.5));
  }
  if(fade>0.&&iDetail==vInterior){
    // Feather across the combined field. Rounding to a single camera
    // here cuts dark vertical stripes through wide windows.
    float eye=(1.7-iRoom[slot].z)*iSize[slot].y/iRoom[slot].w;
    float y=pos.y*iSize[slot].y-eye;
    vec2 margin=vec2(.686-abs(.62*slope.x),min(.48-y,.72+y));
    fade*=smoothstep(.005,.125,min(margin.x,margin.y));
  }
  vec3 colour=vec3(0.);
  float z=0.;
  if(fade>0.){
    // Work relative to the rescaled 1.70 m eye. Move both the aperture
    // and the ray's origin by the same amount in the close camera frame.
    float sill=1.70-(1.70-iRoom[slot].z)*iSize[slot].y/iRoom[slot].w;
    vec4 local=iClose(slot,pos,slope,vec4(iSize[slot].xyz,sill),night,distance,z);
    // Beyond a metre, prefer the central capture for distant surfaces and
    // for rays departing vertically from the close cameras' common eye.
    float dy=abs(pos.y*iSize[slot].y+sill-.62*slope.y-1.70);
    float angle=dy/(.62+z);
    float detail=(1.-smoothstep(.08,.49,angle))*(1.-smoothstep(.85,2.4,z));
    fade*=local.a*mix(1.,detail,smoothstep(1.,1.8,distance));
    colour=local.rgb;
    if(iFine&&iPrint>0.)colour=iPrintAt(colour,pos*iSize[slot].xy+vec2(0.,sill),slope,z);
  }
  hit=z;
  if(fade<1.){
    vec3 farColour=iTrace(slot,pos,slope,night,lod,hit);
    hit=mix(hit,z,fade);
    colour=mix(farColour,colour,fade);
  }
  // Board visibility is independent of the 62 cm camera footprint.
  // In particular the high panels lie outside that footprint at eye height.
  if(iPrint<0.&&iDetail==vInterior&&distance<4.5){
    float sill=1.70-(1.70-iRoom[slot].z)*iSize[slot].y/iRoom[slot].w;
    float mode=iMode[int(iNear.y)];
    vec3 ink=iSignsAt(colour,pos*iSize[slot].xy+vec2(0.,sill),slope,hit,mode==2.?night:mode);
    colour=mix(colour,ink,iNear.z*(1.-smoothstep(3.35,4.5,distance)));
  }
  return colour;
}
`;
