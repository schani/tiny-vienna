import * as THREE from 'three';
import { typeRun, typeSheet, TYPE_GLSL } from './inscription';
import { separateInk, SHEET, type Print } from './prints';

const names: Print[] = ['jubilee', 'concert', 'museum', 'holbein'];
export const posterId = (name: Print) => names.indexOf(name);
const width = 1024;
export const uType = { value: null as THREE.Texture | null };
export const uPoster = { value: null as THREE.DataTexture | null };

// A small index shared by all copies. Y picks a line (two when the boxes
// overlap), X picks its glyphs. Keep both outlines where italics overhang.
export async function posterType() {
  if (uPoster.value) return;
  const sheet = await typeSheet();
  if (uPoster.value) return;
  uPoster.value = posterLayout();
  uType.value = sheet;
}

export function posterLayout() {
  const ctx = document.createElement('canvas').getContext('2d')!;
  const rows = names.map(() => new Float32Array(width * 4));
  const glyphs: number[] = [];
  function insert(row: Float32Array, from: number, to: number, id: number) {
    for (let i = Math.max(0, Math.floor(from)); i < Math.min(width, Math.ceil(to)); i++) {
      let k = i * 4;
      while (row[k] && k < i * 4 + 4) k++;
      if (k === i * 4 + 4) throw Error('Crowded type in poster');
      row[k] = id;
    }
  }
  names.forEach((name, design) => {
    const [w, h, draw] = SHEET[name];
    separateInk.set(ctx, (text, x, y, font, color, max, align) => {
      const px = Number(font.match(/([\d.]+)px/)![1]);
      const face = font.includes('italic') ? 'italic' : font.includes('Garamond') ? 'old' : 'sans';
      const { span, chars, advance, em } = typeRun(text, face);
      const sy = px / em,
        sx = Math.min(sy, (max ?? w - x) / span);
      let pen = x - (align === 'center' ? 0.5 : align === 'right' ? 1 : 0) * span * sx;
      const line = new Float32Array(width * 4);
      const rgb = new THREE.Color(color).toArray();
      let top = h,
        bottom = 0;
      for (const c of chars) {
        if (c) {
          const [u, v, gw, gh, left, low] = c;
          const x0 = pen + left * sx,
            y0 = y - low * sy;
          if (x0 + (gw - 5) * sx < 0 || x0 + 5 * sx > w || y0 < 0 || y0 - gh * sy > h) throw Error('Type outside ' + name + ': ' + text);
          const index = glyphs.length / 12 + 1;
          glyphs.push(x0, y0, 1 / sx, -1 / sy, u, v, gw, gh, ...rgb, c[7]);
          insert(line, ((x0 + 3 * sx) * width) / w, ((x0 + (gw - 3) * sx) * width) / w, index);
          top = Math.min(top, y0 - (gh - 3) * sy);
          bottom = Math.max(bottom, y0 - 3 * sy);
        }
        pen += advance(c) * sx;
      }
      insert(rows[design], top, bottom, rows.length);
      rows.push(line);
    });
    draw(ctx, w, h);
  });
  separateInk.delete(ctx);
  const data = new Float32Array((rows.length + Math.ceil(glyphs.length / (width * 4))) * width * 4);
  rows.forEach((row, i) => data.set(row, i * width * 4));
  data.set(glyphs, rows.length * width * 4);
  // Offsets are in RGBA texels, with zero reserved for empty space.
  for (let i = names.length * width * 4; i < rows.length * width * 4; i++) if (data[i]) data[i] = rows.length * width + (data[i] - 1) * 3;
  const table = new THREE.DataTexture(data, width, data.length / (width * 4), THREE.RGBAFormat, THREE.FloatType);
  table.needsUpdate = true;
  return table;
}

export const POSTER_GLSL = /* glsl */ `
${TYPE_GLSL}
uniform highp sampler2D uPoster;
vec4 posterEntry(int k){return texelFetch(uPoster,ivec2(k%1024,k/1024),0);}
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
      float coverage=printCoverage(glyph.xy+at,vec3(glyph.xy,ink.a),pixel);
      paper=mix(paper,ink.rgb,coverage);
    }
  }
  return paper;
}
`;
