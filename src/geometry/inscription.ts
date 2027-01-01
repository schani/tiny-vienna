import * as THREE from 'three';
import atlas from './inscription.json';
import { note } from '../render/recipes';
import { need } from '../need';

export type Hand = 'roman' | 'old' | 'italic' | 'textura' | 'fraktur' | 'sans';
export interface Glyph {
  x: number;
  y: number;
  w: number;
  h: number;
  u: number;
  v: number;
  size: number;
}

const cells: Record<string, number[]> = atlas.cells;
export function typeRun(text: string, face: Hand) {
  const chars = Array.from(text.replaceAll('•', '·'), (c) =>
    /\s/.test(c) ? null : (cells[face + c] ?? cells['old' + c] ?? cells['old?']),
  );
  const advance = (c: number[] | null) => (c ? c[6] + 1 : atlas.em * 0.28);
  const span = chars.reduce((n, c) => n + advance(c), 0);
  return { chars, advance, span, em: atlas.em };
}

/** Optical centre of a line. Dimensions in the same units as the surface. */
export function compose(text: string, face: Hand, width: number, height: number, draw: (g: Glyph) => void) {
  const { chars, advance, span } = typeRun(text, face);
  let top = 0,
    bottom = 0;
  for (const c of chars)
    if (c) {
      top = Math.max(top, c[5] + c[3] - 5);
      bottom = Math.min(bottom, c[5] + 5);
    }
  const size = Math.min(height / atlas.em, width / span);
  let cursor = -span / 2;
  for (const c of chars) {
    if (c) {
      const [u, v, w, h, left, low] = c;
      draw({ x: (cursor + left + w / 2) * size, y: (low + h / 2 - (top + bottom) / 2) * size, w, h, u, v, size });
    }
    cursor += advance(c);
  }
}

let loading: Promise<THREE.Texture> | undefined;
/** Shared by three.js and the hall renderer. Do not premultiply: even texels
 * with zero coverage carry distances to stems and their continuations. */
export function typeSheet() {
  return (loading ??= need(new URL('data/inscription.png', document.baseURI).href, async (r) => {
    const bitmap = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new THREE.Texture(bitmap);
    t.flipY = false;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }));
}

// The alpha channel integrates area, including the hairlines. Blend into
// its pyramid before a pixel spans a stem. Never mip signed distances.
export const TYPE_GLSL = /* glsl */ `
uniform sampler2D uType;
// The third channel carries the Euclidean distance, including beyond
// corners. The derivative of the median would jump at colour changes.
// A centred stencil rounds off the bottom of the cut and its terminals.
float depthType(vec2 p) { return textureLod(uType,p,0.).b; }
// The poster shader selects glyphs in nonuniform control flow. Use the
// explicit UV footprint there, independently of neighbouring fragments.
float printCoverage(vec2 coord,vec2 dx,vec2 dy,float weight){
  vec2 dim=vec2(${atlas.width}.,${atlas.height}.);
  vec2 uv=coord/dim;
  float pixel=max(length(dx),length(dy));
  vec3 d=textureLod(uType,uv,0.).rgb;
  float sd=(max(min(d.r,d.g),min(max(d.r,d.g),d.b))-.5)*6.;
  float area=textureGrad(uType,uv,dx/dim,dy/dim).a;
  return mix(clamp(.5+(sd+weight)/max(pixel,.001),0.,1.),area,smoothstep(.45,1.25,pixel));
}
vec3 cutLetter(vec2 coord, vec2 dx, vec2 dy, float radius) {
  vec2 dim = vec2(${atlas.width}., ${atlas.height}.);
  vec2 uv = coord / dim;
  float pixel = max(length(dx),length(dy));
  vec3 d = textureLod(uType,uv,0.).rgb;
  float sd = (max(min(d.r,d.g), min(max(d.r,d.g),d.b)) - .5) * 6.;
  float area = textureGrad(uType,uv,dx/dim,dy/dim).a;
  float close = 1. - smoothstep(.45,1.25,pixel);
  float outline = clamp(.5 + sd / max(.001, length(vec2(dFdx(sd),dFdy(sd)))),0.,1.);
  vec2 normal = vec2(0.);
  if (close > .0 && sd > -pixel) {
    vec2 stepUV = vec2(max(.65,radius)) / dim;
    vec2 grad = vec2(depthType(uv+vec2(stepUV.x,0))-depthType(uv-vec2(stepUV.x,0)),
                     depthType(uv+vec2(0,stepUV.y))-depthType(uv-vec2(0,stepUV.y))) * (3./max(.65,radius));
    vec2 slope = vec2(dot(dx,grad),dot(dy,grad));
    float bevel = 1.-smoothstep(.3,1.65,abs(d.b-.5)*6.);
    normal = slope * (close*bevel/max(length(slope),pixel*.5+.0001));
  }
  return vec3(mix(area,outline,close),normal);
}`;

export function engraved(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (shader) => {
    const uniform = (shader.uniforms.uType = { value: null as THREE.Texture | null });
    typeSheet()
      .then((t) => (uniform.value = t))
      .catch(console.warn);
    shader.vertexShader =
      'attribute vec3 aChisel; varying vec4 vType; varying float vRadius;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvType = vec4(uv,aChisel.xy); vRadius=aChisel.z;');
    shader.fragmentShader =
      TYPE_GLSL +
      '\nvarying vec4 vType; varying float vRadius;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        vec3 glyph = cutLetter(vType.xy,dFdx(vType.xy),dFdy(vType.xy),vRadius);
        vec3 worldType = cameraPosition - vViewPosition * mat3(viewMatrix);
        vec2 chipAt = vec2(dot(worldType.xz,vec2(.87,.58)),worldType.y);
        vec4 gritType = texture2D(gGrain,chipAt*3.17);
        float weatherType = smoothstep(.73,.98,gritType.g) * max(0., -vType.z);
        diffuseColor.a *= glyph.x * (1.-.26*weatherType);
        diffuseColor.rgb *= 1. + .17*(gritType.g-.5) - (.22+.23*gritType.r) * max(0.,-vType.z) * glyph.x;
        if (diffuseColor.a < .001) discard;`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
        vec3 slopeType = vec3(glyph.yz+.08*(gritType.ba-.5),0.);
        normal = normalize(normal - vType.z * .78 * (slopeType - normal * dot(normal,slopeType)));`,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\nmetalnessFactor = .66 * vType.w; roughnessFactor = mix(.78,.36,vType.w);',
        );
  };
  m.customProgramCacheKey = () => 'engraved';
  note(m, 'engraved');
  return m;
}
