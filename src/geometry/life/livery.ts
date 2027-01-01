import * as THREE from 'three';

/** Vector replay of the same paint operations that make the distant atlas.
 * Each panel occupies a row. The header locates the lower left in atlas
 * pixels. Records contain bounds in metres, linear ink and material, radius
 * and the horizontal inset of each top corner for sloping cab windows.
 */
export class Livery {
  private readonly rows: number[][] = [];
  private readonly sizes: [number, number][] = [];
  private row: number[] = [];
  dx = 0;
  dy = 0;

  begin(index: number, x: number, y: number, ppm: number, w: number, h: number) {
    this.sizes[index - 1] = [w, h];
    this.row = this.rows[index - 1] = [x, y, ppm, 0];
  }

  rect(x: number, y: number, w: number, h: number, color: string, stuff: string, r = 0, left = 0, right = 0) {
    const ink = new THREE.Color(color);
    this.row.push(x + this.dx, y + this.dy, w, h, ink.r, ink.g, ink.b, parseInt(stuff.slice(3, 5), 16) / 255, r, left, right, 0);
    this.row[3]++;
  }

  texture() {
    if (!this.rows.length) return null;
    // Two cells per texel, at most eight visible operations apiece.
    // Expand each cell one atlas pixel for edge filtering. An opaque
    // rectangle covering the whole cell hides every earlier operation.
    const first = 1 + 16 * 12 / 2;
    const width = Math.max(...this.rows.map(row => row.length)) + first * 4;
    const data = new Float32Array(width * this.rows.length);
    this.rows.forEach((row, i) => {
      const [w, h] = this.sizes[i];
      const pad = 1 / row[2];
      const base = i * width;
      data.set(row.slice(0, 4), base);
      data.set([16 / w, 12 / h], base + 4);
      data.set(row.slice(4), base + (first + 1) * 4);
      for (let cell = 0; cell < 16 * 12; cell++) {
        const a = (cell % 16) * w / 16 - pad, b = Math.floor(cell / 16) * h / 12 - pad;
        const c = a + w / 16 + 2 * pad, d = b + h / 12 + 2 * pad;
        let n = 0;
        for (let k = row[3]; k > 0; k--) {
          const offset = 4 + (k - 1) * 12;
          const [x, y, dx, dy] = row.slice(offset, offset + 4);
          if (a > x + dx || b > y + dy || c < x || d < y) continue;
          if (n >= 8 || k > 63) throw Error('Overfull tram paint cell');
          data[base + 8 + cell * 2 + (n >> 2)] += k << (6 * (n % 4));
          n++;
          const [r, left, right] = row.slice(offset + 8, offset + 11);
          if (a >= x + r + left && c <= x + dx - r - right && b >= y + r && d <= y + dy - r) break;
        }
      }
    });
    const texture = new THREE.DataTexture(data, width / 4, this.rows.length, THREE.RGBAFormat, THREE.FloatType);
    texture.needsUpdate = true;
    return texture;
  }
}

export const LIVERY = /* glsl */ `
uniform highp sampler2D uLivery;
uniform vec2 uRideSize;
void rLivery( int row, vec2 uv, inout vec3 ink, inout vec2 kind ) {
  vec2 at = uv * uRideSize;
  vec2 span = fwidth( at );
  float pixel = max( span.x, span.y );
  if ( row < 0 || pixel >= 0.85 ) return;
  vec4 start = texelFetch( uLivery, ivec2( 0, row ), 0 );
  vec2 p = ( at - start.xy ) / start.z;
  float aa = max( 0.000001, pixel / start.z );
  ivec2 cell = clamp( ivec2( p * texelFetch( uLivery, ivec2( 1, row ), 0 ).xy ), ivec2( 0 ), ivec2( 15, 11 ) );
  vec4 list = texelFetch( uLivery, ivec2( 2 + 8 * cell.y + cell.x / 2, row ), 0 );
  ivec2 ids = ivec2( ( cell.x & 1 ) == 0 ? list.xy : list.zw );
  // Front to back: almost always only the first opaque ink needs decoding.
  vec4 result = vec4( 0.0 );
  float left = 1.0;
  for ( int n = 0; n < 8; n++ ) {
    int k = ( ids[n >> 2] >> ( 6 * ( n & 3 ) ) ) & 63;
    if ( k == 0 ) break;
    int i = 98 + 3 * ( k - 1 );
    vec4 box = texelFetch( uLivery, ivec2( i, row ), 0 );
    vec2 q = p - box.xy;
    if ( q.y < -aa || q.y > box.w + aa || q.x < -aa || q.x > box.z + aa ) continue;
    vec3 shape = texelFetch( uLivery, ivec2( i + 2, row ), 0 ).xyz;
    vec2 inset = shape.yz * clamp( q.y / box.w, 0.0, 1.0 );
    vec2 d = max( vec2( inset.x, 0.0 ) - q, q - box.zw + vec2( inset.y, 0.0 ) ) + shape.x;
    float sd = length( max( d, 0.0 ) ) + min( max( d.x, d.y ), 0.0 ) - shape.x;
    float coverage = clamp( 0.5 - sd / aa, 0.0, 1.0 );
    result += left * coverage * texelFetch( uLivery, ivec2( i + 1, row ), 0 );
    left *= 1.0 - coverage;
    if ( left < 0.001 ) break;
  }
  float nearInk = 1.0 - smoothstep( 0.25, 0.85, pixel );
  ink = mix( ink, result.rgb + left * ink, nearInk );
  kind = mix( kind, vec2( 0.0, result.a ) + left * kind, nearInk );
}
`;
