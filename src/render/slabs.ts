import * as THREE from 'three';
import { compose, TYPE_GLSL } from '../geometry/inscription';
import { SHEET, type Sheet } from '../geometry/dom/sheet';
import slabs from '../geometry/dom/slabs.json';

// Six inscriptions recorded by Tschischka, reset to fit these panels.
// Lookup by line and horizontal position, then evaluate continuous coordinates
// within that letter. One table for all six, independent of the viewing scale.
const COLUMNS = 512;
const rows = slabs.map((_, i) => slabs.slice(0, i).reduce((n, s) => n + s.lines.length, 0));
const size = (id: number) => (id === 4 ? [420, 260] : [300, 440]);

export function slabLayout() {
  const count = slabs.reduce((n, s) => n + s.lines.length, 0);
  const data = new Float32Array(COLUMNS * count * 8);
  slabs.forEach(({ lines }, id) => {
    const [w, h] = size(id),
      pitch = (h - 50) / lines.length;
    lines.forEach((line, i) => {
      compose(line, 'old', w - 44, pitch * 0.8, (g) => {
        const left = w * 0.5 + g.x - g.w * g.size * 0.5;
        const bottom = h - 25 - (i + 0.5) * pitch + g.y - g.h * g.size * 0.5;
        const start = Math.round(((left + 4 * g.size) * COLUMNS) / w);
        const end = Math.round(((left + (g.w - 4) * g.size) * COLUMNS) / w);
        for (let x = start; x < end; x++) {
          const k = ((rows[id] + i) * COLUMNS + x) * 8;
          data.set([left, bottom, 1 / g.size, g.mip, g.u, g.v, g.w, g.h], k);
        }
      });
    });
  });
  const t = new THREE.DataTexture(data, 2 * COLUMNS, count, THREE.RGBAFormat, THREE.FloatType);
  t.needsUpdate = true;
  return t;
}

export const SLAB_UV = slabs
  .map((_, id) => {
    const [l, b, r, t] = SHEET[('slab' + id) as Sheet];
    return `if(all(greaterThanEqual(uv,vec2(${l},${b})-.0001)) && all(lessThanEqual(uv,vec2(${r},${t})+.0001)))
    return vec3((uv-vec2(${l},${b}))/vec2(${r - l},${t - b})*vec2(${size(id)}),-${id + 1}.);`;
  })
  .join('\n');

const linear = (c: number[]) =>
  new THREE.Color()
    .fromArray(c.map((x) => x / 255))
    .convertSRGBToLinear()
    .toArray()
    .join(',');
export const SLAB_GLSL = /* glsl */ `
${TYPE_GLSL}
uniform highp sampler2D uLayout;
uniform float uSlabs;
vec3 inscription(vec3 place, inout vec3 n) {
  int id = int(-place.z-.5);
  vec3 paper, ink;
  vec4 shape;
  ${slabs
    .map(
      ({ lines, stone, ink }, i) => `
  ${i ? 'else ' : ''}if(id==${i}){
    paper=vec3(${linear(stone)});
    ink=vec3(${linear(ink)});
    shape=vec4(${size(i)},${lines.length},${rows[i]});
  }`,
    )
    .join('\n')}
  if (uSlabs <= .0) return paper;
  float row=floor((shape.y-25.-place.y)*shape.z/(shape.y-50.));
  ivec2 cell=ivec2(2*int(clamp(place.x/shape.x,0.,.999)*${COLUMNS}.),shape.w+clamp(row,0.,shape.z-1.));
  vec4 loc=texelFetch(uLayout,cell,0);
  vec4 glyph=texelFetch(uLayout,cell+ivec2(1,0),0);
  vec2 delta=(place.xy-loc.xy)*loc.z;
  vec2 dx=dFdx(place.xy),dy=dFdy(place.xy);
  vec3 type=cutLetter(glyph.xy+delta,vec3(glyph.xy,loc.w),dx*loc.z,dy*loc.z,.09*loc.z);
  if(row<0. || row>=shape.z || loc.z==0. || any(lessThan(delta,vec2(0.))) || any(greaterThan(delta,glyph.zw))) type=vec3(0.);
  vec2 slope=normalize(vec2(1.e-6)+dx*type.y+dy*type.z)*length(type.yz);
  n=normalize(n+.7*type.x*(cross(vec3(0,1,0),n)*slope.x+vec3(0,slope.y,0)));
  return mix(paper,ink,type.x*uSlabs);
}`;
