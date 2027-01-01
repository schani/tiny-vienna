import type { Result, Welded } from './weld';
import { free } from './free';

// Uniform steps in linear light lose most of their precision in dark paint.
// Encode the square root and undo this before interpolation. The last byte
// of the normal holds the upper building bits and marks this encoding.
export const painted = new WeakSet<Welded>();
const paint = Uint8Array.from({ length: 65536 }, (_, i) => Math.round(255 * Math.sqrt(i / 65535)));
export function packPaint(w: Welded, layout: Result['layout']): void {
  const rgb = layout.find(p => p.name === 'color');
  const nor = layout.find(p => p.name === 'normal');
  if (!rgb || !nor || rgb.stride !== 4 || rgb.size !== 3 || rgb.offset || !rgb.normalized || nor.stride !== 4 || nor.size !== 4 || nor.offset) return;
  const source = w.arrays[rgb.at], normal = w.arrays[nor.at];
  if (!(source instanceof Uint16Array && normal instanceof Int8Array) || source.length < 1024 || normal.length !== source.length) return;
  if (layout.some(p => (p !== nor && p.at === nor.at) || (p !== rgb && p.at === rgb.at && (p.name !== 'aBld' || p.offset !== 3)))) return;
  const to = new Uint8Array(source.length);
  for (let i = 0; i < source.length; i += 4) {
    const id = source[i + 3];
    if (id >= 32768) return;
    to[i] = paint[source[i]];
    to[i + 1] = paint[source[i + 1]];
    to[i + 2] = paint[source[i + 2]];
    to[i + 3] = id;
  }
  for (let i = 3; i < source.length; i += 4) normal[i] = -1 - (source[i] >> 8);
  w.arrays[rgb.at] = to;
  painted.add(w);
  free(source);
}

export function paintShader(vertex: string): string {
  const source = vertex.replace('attribute float aBld;', `attribute float aBld;
#ifndef USE_INSTANCING
  #define aBld ( aBld + max( 0.0, -1.0 - aStreetPaintBits ) * 256.0 )
#endif
`);
  return `#ifndef USE_INSTANCING
attribute float aStreetPaintBits;
#endif
` + source.replace(/void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/, start => `
${start}
#ifndef USE_INSTANCING
  #if defined( USE_COLOR ) && !defined( USE_COLOR_ALPHA )
    vec3 streetColor = aStreetPaintBits < 0.0 ? color * color : color;
    #define color streetColor
  #endif
#endif
`);
}
