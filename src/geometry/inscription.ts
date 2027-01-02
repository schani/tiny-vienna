import * as THREE from 'three';
import atlas from './inscription.json';
import { note } from '../render/recipes';
import { need } from '../need';

export type Hand = 'roman' | 'old' | 'italic' | 'textura' | 'fraktur' | 'sans' | 'enamel' | 'cast';
export interface Glyph {
  x: number;
  y: number;
  w: number;
  h: number;
  u: number;
  v: number;
  size: number;
  mip: number;
}

const cells: Record<string, number[]> = atlas.cells;
export function typeRun(text: string, face: Hand) {
  const symbols = face === 'enamel' ? text.match(/st|ti|./gu) ?? [] : Array.from(text.replaceAll('•', '·'));
  const chars = symbols.map((c) =>
    /\s/.test(c) ? null : (cells[face + c] ?? cells['old' + c] ?? cells['old?']),
  );
  const spacing = face === 'enamel' || face === 'cast' ? 0 : 1;
  const advance = (c: number[] | null) => (c ? c[6] + spacing : atlas.em * (face === 'enamel' ? .16 : .28));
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
      draw({ x: (cursor + left + w / 2) * size, y: (low + h / 2 - (top + bottom) / 2) * size, w, h, u, v, size, mip: c[7] });
    }
    cursor += advance(c);
  }
}

let loading: Promise<THREE.Texture> | undefined;
/** Shared by three.js and the hall renderer. Do not premultiply: even texels
 * with zero coverage carry distances to stems and their continuations. */
export function typeSheet() {
  return (loading ??= need(new URL('data/inscription.webp', document.baseURI).href, async (r) => {
    const bitmap = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new THREE.Texture(bitmap);
    t.flipY = false;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    // Anisotropy can resample the distances across neighbouring glyphs
    // even with explicit gradients. Use only bounded glyph-local filters.
    t.anisotropy = 1;
    t.onUpdate = () => bitmap.close();
    t.addEventListener('dispose', () => bitmap.close());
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
// cell.xy is the origin in the main sheet, cell.z the packed base of
// its own 4x, 8x, 16x and 32x area averages, surrounded by empty guards.
float typeLevel(vec2 coord,vec3 cell,int level) {
  vec2 dim=vec2(${atlas.width}.,${atlas.height}.);
  if(level<2)return textureLod(uType,coord/dim,float(level)).a;
  int base=int(cell.z+.5);
  vec2 origin=vec2(base%${atlas.width},base/${atlas.width});
  vec2 p=origin+(coord-cell.xy)*exp2(-float(level));
  return textureLod(uType,p/dim,0.)[level-2];
}
float typeArea(vec2 coord,vec3 cell,float pixel){
  float lod=clamp(log2(max(pixel,1.)),0.,5.);
  int level=min(int(lod),4);
  return mix(typeLevel(coord,cell,level),typeLevel(coord,cell,level+1),lod-float(level))
          *(1.-smoothstep(32.,70.,pixel));
}
float typeDistance(vec3 d) {return (max(min(d.r,d.g),min(max(d.r,d.g),d.b))-.5)*6.;}
vec3 cutLetter(vec2 coord, vec3 cell, vec2 dx, vec2 dy, float radius) {
  vec2 dim = vec2(${atlas.width}., ${atlas.height}.);
  vec2 uv = coord / dim;
  float pixel = max(length(dx),length(dy));
  vec3 d = textureLod(uType,uv,0.).rgb;
  float sd = typeDistance(d);
  float area = typeArea(coord,cell,pixel);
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
      'attribute vec3 aChisel; attribute vec3 aCell; varying vec4 vType; varying float vRadius; flat varying vec3 vCell;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvType = vec4(uv,aChisel.xy); vRadius=aChisel.z; vCell=aCell;');
    shader.fragmentShader =
      TYPE_GLSL +
      '\nvarying vec4 vType; varying float vRadius; flat varying vec3 vCell;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        vec3 glyph = cutLetter(vType.xy,vCell,dFdx(vType.xy),dFdy(vType.xy),vRadius);
        vec3 worldType = cameraPosition - vViewPosition * mat3(viewMatrix);
        vec2 chipAt = vec2(dot(worldType.xz,vec2(.87,.58)),worldType.y);
        vec4 gritType = texture2D(gGrain,chipAt*3.17);
        float weatherType = smoothstep(.73,.98,gritType.g) * max(0., -vType.z);
        if (vType.z > 1.5) {
          // A short downward wash of oxide from the raised metal, inside
          // the distance field's guard band. Fade it below pixel scale.
          float px = length(fwidth(vType.xy));
          vec2 uv = (vType.xy+vec2(0.,1.6+gritType.g))/vec2(textureSize(uType,0));
          float stain = smoothstep(.12,.62,depthType(uv))*(1.-smoothstep(.65,1.8,px));
          diffuseColor.rgb = mix(vec3(.105,.061,.03),diffuseColor.rgb,glyph.x);
          glyph.x += (1.-glyph.x)*stain*(.28+.35*gritType.b);
        }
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
