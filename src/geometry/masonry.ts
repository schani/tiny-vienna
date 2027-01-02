import type * as THREE from 'three';
import { note } from '../render/recipes';

// The map holds the area-filtered colour for distant views. At arm's
// length interpolate the rock's displacement, not the vein itself.
// Integrate each exponential profile over one pixel in phase space.
const marble = /* glsl */ `
vec4 rock = texture(map, vMapUv);
vec3 coarse = rock.a * vec3(.956,1.,.956);
float blend = smoothstep(.32,.98,256.*max(fwidth(vMapUv.x),fwidth(vMapUv.y)));
vec2 ax = dFdx(vMapUv), ay = dFdy(vMapUv);
float warp = dot(rock.rg, vec2(256., 1.) * (2.55 / 257.));
vec3 phase = vMapUv.x * vec3(5.,3.,11.) + warp * vec3(1.4,-1.9,2.3);
vec3 hw = max(.5*fwidth(phase),vec3(.0001));
if (blend < 1.) {
  vec4 curl = textureGrad(gGrain, vMapUv*6.1, ax*6.1, ay*6.1)-.5;
  vec4 speck = textureGrad(gGrain, vMapUv*17.3, ax*17.3, ay*17.3)-.5;
  // Sample the branch path at the vein itself. Noise across the
  // stone only modulates pigmentation, so no contour can double back.
  float centre = floor(phase.x+.5);
  float along = fract(vMapUv.y*4.+centre*.37);
  float fork = along*(.21+.035*curl.r)+.009*speck.r;
  float width = clamp(1.+curl.r*1.7+speck.r*.65,.42,1.8);
  vec3 x = fract(phase+.5)-.5, lo = x-hw, hi = x+hw;
  float k = 34.56 / width;
  vec3 veins = (sign(hi)*(1.-exp(-k*abs(hi))) - sign(lo)*(1.-exp(-k*abs(lo)))) / (2.*k*hw);
  float split = x.x + fork;
  float branch = exp(-abs(split)*k*1.8)*(1.-smoothstep(.15,.76,along))*smoothstep(0.,.035,along);
  float stone = rock.b + .055*speck.g + dot(veins, vec3(-.2,.12,-.1)) * (.92 + speck.r) - .115*branch;
  vec3 fine = sRGBTransferEOTF(vec4(clamp(stone,0.,1.)*vec3(250./255.,1.,250./255.),1.)).rgb;
  coarse = mix(fine, coarse, blend);
}
diffuseColor.rgb *= coarse;
`;

// Left edges in repeat units. Use exactly the same cut stones for
// the worker's filtered texture and for the close shader.
export const ashlarCuts = Array.from({ length: 8 }, (_, r) => [0, 1, 2, 3].map(i => {
  const k = Math.sin((r + 3) * 12.9898 + i * 78.233) * 43758.5453;
  return (i + .5 * (r % 2) + .34 * (k - Math.floor(k))) / 4;
}));

// The brick colour comes from the centre of its cell, never across a
// joint. Count courses downwards as on the original canvas.
const courses = /* glsl */ `
vec2 uv = vec2(vMapUv.x, 1.-vMapUv.y);
vec2 footprint = max(fwidth(uv),vec2(.000001));
vec2 ax = dFdx(uv), ay = dFdy(uv);
vec3 result = texture(map,vMapUv).rgb;
float pixel = max(footprint.x,footprint.y)*masonrySpan;
float detail = 1.-smoothstep(.0018,.005,pixel);
if (detail > 0.) {
  vec2 m = uv*masonrySpan;
  vec4 wear = textureGrad(gGrain,m*1.91,ax*(masonrySpan*1.91),ay*(masonrySpan*1.91))-.5;
  vec4 grit = textureGrad(gGrain,m*4.43,ax*(masonrySpan*4.43),ay*(masonrySpan*4.43))-.5;
  vec4 rain = textureGrad(gGrain,m*vec2(.71,.09),ax*masonrySpan*vec2(.71,.09),ay*masonrySpan*vec2(.71,.09))-.5;
  uv += (.00165*vec2(wear.r,rain.r)+.0007*grit.ba)/masonrySpan;
  #ifdef G_ASHLAR
    vec2 halfJoint = vec2(1.25/512.);
    vec2 q = uv + halfJoint;
    vec4 cuts = masonryCuts[int(floor(fract(q.y)*8.))];
    float u = fract(q.x);
    if (u < cuts.x) u += 1.;
    vec2 bounds = u < cuts.y ? cuts.xy : u < cuts.z ? cuts.yz : u < cuts.w ? cuts.zw : vec2(cuts.w,cuts.x+1.);
    vec2 centre = vec2(.5*(bounds.x+bounds.y), (floor(q.y*8.)+.5)/8.) - halfJoint;
    vec2 edge = vec2(min(u-bounds.x,bounds.y-u), .0625-abs(uv.y-centre.y));
    vec3 mortar = vec3(1.);
  #else
  #ifdef G_SLAB
    vec2 grid = vec2(2.,4.);
    vec2 halfJoint = vec2(1./512.);
    vec2 shift = halfJoint;
    vec3 mortar = sRGBTransferEOTF(vec4(180.,186.,183.,255.)/255.).rgb;
  #elif defined(G_RUB)
    vec2 grid = vec2(8.);
    vec2 halfJoint = vec2(1.5/512.);
    vec2 shift = vec2(.5*mod(floor(uv.y*grid.y),2.)/grid.x,0.);
    vec3 mortar = sRGBTransferEOTF(vec4(194.,186.,178.,255.)/255.).rgb;
  #else
    vec2 grid = vec2(8.,26.);
    vec2 halfJoint = vec2(2.,2.5)/1024.;
    vec2 shift = vec2(.5*mod(floor(uv.y*grid.y),2.)/grid.x,0.);
    vec3 mortar = sRGBTransferEOTF(vec4(210.,207.,202.,255.)/255.).rgb;
  #endif
  vec2 centre = (floor((uv-shift)*grid)+.5)/grid+shift;
  vec2 edge = .5/grid - abs(uv-centre);
  #endif
  vec3 block = textureLod(map,vec2(centre.x,1.-centre.y),0.).rgb;
  float seed = fract(dot(centre,vec2(33.17,71.71)))-.5;
  vec2 d = (edge-halfJoint)*masonrySpan;
  float corner = 1.-smoothstep(.0,.007,max(d.x,d.y));
  float chip = smoothstep(.17,.42,wear.r+.5*grit.r);
  float depth = min(d.x,d.y) - corner*.0019 - chip*.0027 + .0012*grit.g;
  float cover = smoothstep(-pixel*.65,pixel*.65,depth);
  // Wiener_Rathaus_2007_Detail_b.jpg (Commons), left of the figure:
    // about four pixels of recess per hundred of course, with a wider arris.
    #ifdef G_ASHLAR
      float lip = 1.-smoothstep(.0005,.009+pixel,abs(depth-.001));
    #else
      float lip = 1.-smoothstep(.00025,.0027+pixel,abs(depth-.0005));
    #endif
  vec2 side = sign(uv-centre)*vec2(1.,-1.);
  vec2 slope = (d.x < d.y ? vec2(side.x,0.) : vec2(0.,side.y))*lip;
  float fill = smoothstep(.14,.42,-wear.r-.34*rain.r);
  masonrySlope = detail*(slope*(.62-.46*fill) + grit.ba*mix(.42,.08,cover) + vec2(seed,-seed)*.022);
  mortar *= .77+.19*fill+.36*grit.g-.32*max(0.,rain.r)-.1*chip;
  block *= 1.+.067*seed+.1*wear.r+.083*grit.g-.12*max(.0,rain.r);
  result = mix(result,mix(mortar,block,cover)*(.97+.03*cover-.08*lip),detail);
}
diffuseColor.rgb *= result;
`;

export function masonry(m: THREE.MeshStandardMaterial, kind: string): void {
  note(m, 'masonry', kind);
  m.defines = { ...m.defines, ['G_' + kind.toUpperCase()]: '' };
  m.onBeforeCompile = shader => {
    if (kind === 'vermiculated') {
      // Carved channels follow broken contours in a rough field. The
      // circumference is one UV unit. Integral repeats keep the seam closed.
      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', /* glsl */ `
        #include <normal_fragment_maps>
        {
          vec3 pos = cameraPosition - vViewPosition * mat3(viewMatrix);
          vec2 stone = vec2(3.8*vUv.x,vUv.y) + .19*pos.xz;
          vec2 uv = stone * vec2(10./3.8,2.65);
          vec4 rock = texture(gGrain,uv);
          vec2 cut = stone * vec2(23./3.8,6.12) + .11*(rock.rg-.5);
          vec4 tool = textureGrad(gGrain,cut,dFdx(uv)*2.3,dFdy(uv)*2.3);
          float strength = 1.-smoothstep(.004,.022,max(length(dFdx(stone)),length(dFdy(stone))));
          float groove = 1.-smoothstep(.025,.14,abs(tool.r-.48+.38*(rock.g-.5)));
          float depth = .0055*(.39-groove+.44*(tool.g-.5));
          vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition);
          vec3 s=cross(dy,normal), t=cross(normal,dx);
          float det=dot(dx,s);
          vec3 grad=(dFdx(depth)*s+dFdy(depth)*t)/max(1.e-9,abs(det));
          normal=normalize(normal-sign(det)*strength*grad);
          diffuseColor.rgb *= 1.+strength*(.13-.51*groove+.45*(tool.g-.5));
        }
      `);
      return;
    }
    if (kind === 'hewn') {
      // Short parallel chisel cuts on modelled blocks. The grain's mips
      // average the grooves as the projected tool spacing falls below a pixel.
      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', /* glsl */ `
        #include <normal_fragment_maps>
        {
          vec3 at = cameraPosition - vViewPosition * mat3(viewMatrix);
          vec2 plane = vec2(at.x + at.z, at.y);
          vec4 pores = texture(gGrain, plane*2.41) - .5;
          float pit = smoothstep(.23,.38,-pores.g);
          vec2 tool = mat2(.94,.34,-.34,.94)*plane;
          vec4 marks = texture(gGrain, tool*vec2(.63,1.91)+.012*pores.ra) - .5;
          float strength = 1.-smoothstep(.001,.006,fwidth(plane.y));
          float course = vUv.y;
          float wash = .085*smoothstep(.82,.98,course)-.14*(1.-smoothstep(.1,.4,course));
          diffuseColor.rgb *= 1. + strength*(.32*pores.g+.09*marks.g+.14*pores.r-.24*pit+wash);
          vec3 up = mat3(viewMatrix) * vec3(0.,1.,0.);
          normal = normalize(normal + strength*(.14*marks.a+.31*pores.a)*up);
        }
      `);
      return;
    }
    if (kind !== 'marble') {
      const span = kind === 'slab' ? 3 : kind === 'rub' ? 1.6 : kind === 'ashlar' ? 2.2 : 2;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <map_fragment>', `vec2 masonrySlope = vec2(0.); const float masonrySpan = ${span.toFixed(1)};\n#include <map_fragment>`)
        .replace('#include <normal_fragment_maps>', /* glsl */ `
          #include <normal_fragment_maps>
          {
            vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
            vec2 u = dFdx(vMapUv), v = dFdy(vMapUv);
            if (dot(masonrySlope,masonrySlope)>0.) {
              vec3 tu = cross(dy,normal)*u.x + cross(normal,dx)*v.x;
              vec3 tv = cross(dy,normal)*u.y + cross(normal,dx)*v.y;
              float scale = inversesqrt(max(1.e-30,max(dot(tu,tu),dot(tv,tv))));
              normal = normalize(normal + (tu*masonrySlope.x+tv*masonrySlope.y)*scale);
            }
          }
        `);
    }
    if (kind === 'ashlar') {
      shader.uniforms.masonryCuts = { value: ashlarCuts.flat() };
      shader.fragmentShader = 'uniform vec4 masonryCuts[8];\n' + shader.fragmentShader;
    }
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '{\n' + (kind === 'marble' ? marble : courses) + '\n}');
  };
}
