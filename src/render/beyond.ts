import * as THREE from 'three';
import { G } from './shading';
import type { Season } from './sky';

/**
 * What lies beyond the edge of the map, for somebody on foot who looks out of a street there: plain houses, ground, water and trees, coarse
 * (public/data/beyond.bin, made by scripts/build_beyond.py from the city's survey). One mesh in one draw call, with a small shader of its own
 * that needs no picture: storeys and windows are worked out from the size of each wall.
 * It is fetched when somebody walks for the first time and the city stands. Without the file all goes on as if there were nothing.
 */

export interface BeyondLights { sun: THREE.DirectionalLight; sky: THREE.HemisphereLight; direction: THREE.Vector3 }
/** a house on the map: it throws its shadow over the edge */
export interface Neighbour { outer: Array<[number, number]>; top: number }

const UNIT = 0.05, MID = [0, -350] as const, STREET = 0.2;
/** kinds of surfaces; the first three as in the file, there 16 more with a cornice */
const OLD = 0, PLAIN = 2, ROOF = 3, GROUND = 4, WATER = 7, CROWN = 8, TRIM = 9;
/** road, paving, grass, water */
const FLOOR = ['#72716f', '#8f8d88', '#6f7a4c', '#5b665c'];

class Mesh {
  readonly at: number[] = [];
  readonly face: number[] = [];
  readonly paint: number[] = [];
  /** along the front, over its foot, length of the front, height of its eaves; for a tree: -1 to 1 across and up, half its width and height */
  readonly on: number[] = [];
  /** kind and a number of its own */
  readonly kind: number[] = [];
  readonly index: number[] = [];

  corner(x: number, y: number, z: number, n: ArrayLike<number>, c: ArrayLike<number>, kind: number, seed = 0, u = 0, v = 0, long = 0, high = 0): number {
    this.at.push(x, y, z);
    this.face.push(n[0], n[1], n[2]);
    this.paint.push(c[0], c[1], c[2]);
    this.on.push(u, v, long, high);
    this.kind.push(kind, seed);
    return this.at.length / 3 - 1;
  }
  quad(a: number, b: number, c: number, d: number): void {
    this.index.push(a, b, c, a, c, d);
  }
}

const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** the mesh out of the file; `tops`: x, z and height of places that throw shadows */
export function unpack(buf: ArrayBuffer): { mesh: Mesh; tops: number[] } {
  const count = new Uint32Array(buf, 0, 8);
  const [nWalls, nFronts, nCorners, nRoofs, nPoints, nFloors, nBanks, nTrees] = count;
  let at = 32;
  const bytes = new Uint8Array(buf);
  const pair = (n: number, i: number) => bytes[at + i] | (bytes[at + n + i] << 8);
  /** each is the difference to the one before, its sign in the lowest bit */
  const column = (n: number): Int16Array => {
    const c = new Int16Array(n);
    for (let i = 0, last = 0; i < n; i++) {
      const v = pair(n, i);
      c[i] = last += v & 1 ? -((v + 1) >> 1) : v >> 1;
    }
    at += 2 * n;
    return c;
  };
  /** each is the next that is new, or was there so many before */
  const corners = (n: number): Uint16Array => {
    const c = new Uint16Array(n);
    for (let i = 0, next = 0; i < n; i++) {
      c[i] = next - pair(n, i);
      if (c[i] === next) next++;
    }
    at += 2 * n;
    return c;
  };
  const lengths = (n: number, o = 0) => Float32Array.from(column(n), (v) => v * UNIT + o);
  const lines = (n: number) => [lengths(n, MID[0]), lengths(n, MID[0]), lengths(n, MID[1]), lengths(n, MID[1]), lengths(n), lengths(n), lengths(n), lengths(n)];
  const mesh = new Mesh(), tops: number[] = [];

  const [ax, bx, az, bz, a0, b0, a1, b1] = lines(nWalls), frontOf = column(nWalls), along = lengths(nWalls);
  const long = lengths(nFronts), low = lengths(nFronts), eaves = lengths(nFronts), style = column(nFronts), tints = [0, 1, 2].map(() => column(nFronts)), seeds = column(nFronts);
  for (let i = 0; i < nWalls; i++) {
    const f = frontOf[i], dx = bx[i] - ax[i], dz = bz[i] - az[i], l = Math.hypot(dx, dz) || 1, n = [dz / l, 0, -dx / l];
    // file and picture have the same colours, light is counted without gamma in the shader
    const c = tints.map((t) => t[f]), kind = style[f] & 15, seed = seeds[f];
    const put = (x: number, y: number, z: number, u: number) => mesh.corner(x, y, z, n, c, kind, seed, u, y - low[f], long[f], eaves[f] - low[f]);
    // seen from outside a front runs from the right to the left
    const [p, q, r, s] = [put(ax[i], a0[i], az[i], along[i]), put(bx[i], b0[i], bz[i], along[i] + l), put(bx[i], b1[i], bz[i], along[i] + l), put(ax[i], a1[i], az[i], along[i])];
    mesh.quad(p, s, r, q);
    for (let d = 0; d <= l; d += 1.5) tops.push(ax[i] + (dx * d) / l, az[i] + (dz * d) / l, a1[i] + ((b1[i] - a1[i]) * d) / l);
    if (style[f] < 16) continue;
    // main cornice
    const strip = (rows: number[][], from: (k: 0 | 1) => number) => {
      const light = c.map((v) => Math.min(255, v * 1.03 + 3));
      for (let k = 0; k + 1 < rows.length; k++) {
        const [[d, y], [e, w]] = [rows[k], rows[k + 1]], t = Math.hypot(e - d, w - y) || 1;
        const m = [(n[0] * (w - y)) / t, -(e - d) / t, (n[2] * (w - y)) / t];
        const [o, v] = [d * 0.9, e * 0.9];
        const place = (end: 0 | 1, out: number, up: number, by: number) => {
          const [x, z, s] = end ? [bx[i], bz[i], 1] : [ax[i], az[i], -1];
          return mesh.corner(x + n[0] * out + (dx / l) * by * s, from(end) + up, z + n[2] * out + (dz / l) * by * s, m, light, TRIM, seed);
        };
        mesh.quad(place(0, d, y, o), place(0, e, w, v), place(1, e, w, v), place(1, d, y, o));
      }
    };
    const deep = kind === OLD ? 0.62 : 0.3;
    if (l > 1.2) strip([[0, -deep * 1.3], [deep, -deep * 0.5], [deep, 0.06]], (k) => (k ? b1[i] : a1[i]));
  }

  // roofs and ground
  const cx = lengths(nCorners, MID[0]), cz = lengths(nCorners, MID[1]), cy = lengths(nCorners), roofs = corners(nRoofs * 3), covers = [0, 1, 2].map(() => column(nRoofs));
  const flat = (x: Float32Array, y: Float32Array, z: Float32Array, [a, b, c]: Uint16Array, tint: number[], kind: number) => {
    const [ux, uy, uz, vx, vy, vz] = [x[b] - x[a], y[b] - y[a], z[b] - z[a], x[c] - x[a], y[c] - y[a], z[c] - z[a]];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n) || 1;
    mesh.index.push(...[a, b, c].map((i) => mesh.corner(x[i], y[i], z[i], n.map((v) => v / l), tint, kind)));
  };
  for (let i = 0; i < nRoofs; i++) {
    const t = roofs.subarray(i * 3, i * 3 + 3);
    flat(cx, cy, cz, t, covers.map((c) => c[i]), ROOF);
    // the shadow of a roof is that of its corners and its middle
    const mid = [cx, cz, cy].map((c) => (c[t[0]] + c[t[1]] + c[t[2]]) / 3);
    tops.push(...mid);
    for (const k of t) tops.push(cx[k], cz[k], cy[k]);
  }
  const px = lengths(nPoints, MID[0]), pz = lengths(nPoints, MID[1]), py = lengths(nPoints), floors = corners(nFloors * 3), kinds = column(nFloors), floor = FLOOR.map(rgb);
  // corners of the ground are shared: it is all but level
  const shared = new Map<number, number>();
  for (let i = 0; i < nFloors * 3; i++) {
    const p = floors[i], k = kinds[Math.floor(i / 3)], key = p * 4 + k;
    let c = shared.get(key);
    if (c === undefined) shared.set(key, (c = mesh.corner(px[p], py[p], pz[p], [0, 1, 0], floor[k], GROUND + k)));
    mesh.index.push(c);
  }
  const bank = lines(nBanks), stone = rgb('#a29c8f');
  for (let i = 0; i < nBanks; i++) {
    const [x0, x1, z0, z1, y0, y1, h0, h1] = bank.map((b) => b[i]), l = Math.hypot(x1 - x0, z1 - z0) || 1, n = [(z1 - z0) / l, 0, (x0 - x1) / l];
    const put = (x: number, y: number, z: number) => mesh.corner(x, y, z, n, stone, PLAIN);
    mesh.quad(put(x0, y0, z0), put(x0, h0, z0), put(x1, h1, z1), put(x1, y1, z1));
  }

  // trees turn to whoever looks
  const tx = lengths(nTrees, MID[0]), tz = lengths(nTrees, MID[1]), ty = lengths(nTrees), high = lengths(nTrees), wide = lengths(nTrees), leaves = rgb('#5f6b3c');
  for (let i = 0; i < nTrees; i++) {
    const seed = (i * 37) % 251, half = high[i] / 2 + 0.2;
    const [a, b, d, e] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => mesh.corner(tx[i], ty[i] + half - 0.2, tz[i], [0, 1, 0], leaves, CROWN, seed, u, v, wide[i] / 2 + 0.4, half));
    mesh.quad(a, b, d, e);
  }
  return { mesh, tops };
}

const VERTEX = /* glsl */ `
in vec3 aPaint;
in vec4 aOn;
in vec2 aKind;
in float aShade;
out vec3 vPaint, vN, vAt;
out vec4 vOn;
out float vFar, vShade;
flat out vec2 vKind;
void main() {
  vec3 p = position, n = normal;
  if ( aKind.x == ${CROWN}.0 ) {
    vec3 right = normalize( vec3( viewMatrix[ 0 ][ 0 ], 0.0, viewMatrix[ 2 ][ 0 ] ) );
    p += right * aOn.x * aOn.z + vec3( 0.0, aOn.y * aOn.w, 0.0 );
    n = right;
  }
  vPaint = pow( aPaint, vec3( 2.2 ) );
  vN = n;
  vAt = p;
  vOn = aOn;
  vKind = aKind;
  vShade = aShade;
  vec4 far = viewMatrix * vec4( p, 1.0 );
  vFar = - far.z;
  gl_Position = projectionMatrix * far;
}`;

const FRAGMENT = /* glsl */ `
layout( location = 0 ) out highp vec4 outColor;
layout( location = 1 ) out highp vec4 outNormal;
in vec3 vPaint, vN, vAt;
in vec4 vOn;
in float vFar, vShade;
flat in vec2 vKind;
uniform vec3 uSun, uTowards, uSky, uEarth, fogColor, gHorizon, gZenith;
uniform float uWindows, uNight, uWinter, uAutumn, gSnow, gWet, gLampOn, gSkyPower, gTime, fogDensity;

float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float noise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( hash( i ), hash( i + vec2( 1, 0 ) ), f.x ), mix( hash( i + vec2( 0, 1 ) ), hash( i + vec2( 1, 1 ) ), f.x ), f.y );
}
/** how much of a dot \`w\` wide lies within \`half_\` of the middle */
float within( float p, float half_, float w ) { return clamp( ( half_ - abs( p ) ) / w + 0.5, 0.0, 1.0 ) * min( 1.0, 2.0 * half_ / w ); }
float field( vec2 p, vec2 half_, vec2 w ) { return within( p.x, half_.x, w.x ) * within( p.y, half_.y, w.y ); }

void main() {
  int kind = int( vKind.x + 0.5 );
  float seed = vKind.y;
  vec3 paint = vPaint, n = normalize( vN ), glow = vec3( 0.0 );
  float seen = 1.0, gloss = 0.0, lit = smoothstep( - 0.35, 0.35, vAt.y - vShade );
  if ( kind <= 1 ) {
    // a front: storeys by its height, axes by its length
    bool old = kind == 0;
    float r0 = hash( vec2( seed, 1.7 ) ), r1 = hash( vec2( seed, 5.1 ) );
    float first = old ? 4.3 : 3.7, top = max( vOn.w - ( old ? 1.0 : 0.5 ), first + 2.4 );
    float n_ = max( 1.0, floor( ( top - first ) / ( old ? 3.9 : 3.05 ) + 0.5 ) ), h = ( top - first ) / n_;
    float m_ = max( 1.0, floor( vOn.z / ( old ? 2.55 + 0.6 * r0 : 2.2 + 1.3 * r0 ) + 0.4 ) ), w = vOn.z / m_;
    vec2 dot_ = max( vec2( fwidth( vOn.x ), fwidth( vOn.y ) ), 0.004 );
    float col = clamp( floor( vOn.x / w ), 0.0, m_ - 1.0 ), x = vOn.x - ( col + 0.5 ) * w, y = vOn.y;
    float glass = 0.0, frame = 0.0, dark = 0.0, light = 0.0, pale = 0.0;
    vec2 id;
    if ( y > first ) {
      float s = clamp( floor( ( y - first ) / h ), 0.0, n_ - 1.0 ), v = y - first - ( s + 0.5 ) * h + 0.08;
      id = vec2( col + seed * 3.1, s + 1.0 );
      vec2 half_ = old ? vec2( min( 0.56, w * 0.27 ), min( 1.06, h * 0.3 ) * ( s == n_ - 1.0 && n_ > 2.0 ? 0.84 : 1.0 ) ) : vec2( w * ( 0.26 + 0.12 * r1 ), h * 0.25 );
      vec2 p = vec2( x, v );
      glass = field( p, half_, dot_ );
      if ( old ) {
        // surround, sill and a straight hood with the shade it throws
        light = field( p, half_ + 0.17, dot_ ) - glass;
        light = max( light, field( p + vec2( 0.0, half_.y + 0.24 ), vec2( half_.x + 0.26, 0.08 ), dot_ ) );
        if ( s < n_ - 1.0 && r1 > 0.3 ) {
          light = max( light, field( p - vec2( 0.0, half_.y + 0.44 ), vec2( half_.x + 0.32, 0.1 ), dot_ ) );
          dark = field( p - vec2( 0.0, half_.y + 0.27 ), vec2( half_.x + 0.3, 0.07 ), dot_ );
        }
        dark = max( dark, field( p + vec2( 0.0, half_.y + 0.37 ), vec2( half_.x + 0.24, 0.05 ), dot_ ) * 0.7 );
        frame = max( within( x, 0.045, dot_.x ), within( v - half_.y * 0.38, 0.045, dot_.y ) );
      } else frame = within( x - half_.x * ( r0 - 0.5 ), 0.04, dot_.x );
      frame = max( frame, 1.0 - field( p, half_ - 0.07, dot_ ) ) * glass;
      // the reveal keeps the upper edge in the shade
      dark = max( dark, glass * within( v - half_.y + 0.09, 0.09, dot_.y ) * 0.8 );
      // a course between the storeys
      if ( old && ( s == 0.0 || r0 > 0.45 && s < 2.0 ) ) {
        light = max( light, within( v + h * 0.5 - 0.2, 0.12, dot_.y ) );
        dark = max( dark, within( v + h * 0.5 - 0.04, 0.05, dot_.y ) );
      }
    } else {
      // shops and doors under arches or straight beams, joints in the stone between
      id = vec2( col + seed * 3.1, 0.0 );
      vec2 p = vec2( x, y - 1.75 ), half_ = vec2( min( w * 0.36, 1.6 ), 1.55 );
      glass = field( p, half_, dot_ );
      frame = max( within( x, 0.04, dot_.x ), within( y - 2.55, 0.05, dot_.y ) );
      frame = max( frame, 1.0 - field( p, half_ - 0.08, dot_ ) ) * glass;
      dark = max( glass * within( y - 3.2, 0.12, dot_.y ) * 0.8, old ? ( 1.0 - glass ) * within( mod( y, 0.46 ) - 0.23, 0.02, dot_.y ) * 0.5 : 0.0 );
      paint *= 0.93;
    }
    paint = mix( paint, min( paint * 1.13 + 0.015, 1.0 ), light );
    float some = hash( id ), other = hash( id + 17.3 );
    vec3 frames = mix( vec3( 0.62, 0.6, 0.55 ), vec3( 0.16, 0.12, 0.09 ), step( 0.68, hash( vec2( seed, 9.2 ) ) ) );
    // curtains in a good part of them, and the sky on all
    vec3 pane = mix( vec3( 0.035, 0.04, 0.045 ), vec3( 0.36, 0.35, 0.32 ), step( 0.55, some ) * ( 0.35 + 0.5 * other ) * step( 0.5, id.y ) );
    pane = mix( pane, frames, frame );
    paint = mix( paint, pane, glass );
    gloss = glass * ( 1.0 - frame );
    paint *= 1.0 - 0.62 * dark;
    // dust and rain
    paint *= 0.93 + 0.14 * noise( vOn.xy * vec2( 0.9, 0.16 ) + seed ) - 0.05 * smoothstep( 2.0, 0.0, y );
    float on = id.y < 0.5 ? step( 0.45, some ) : step( 0.62 + 0.2 * uNight, other );
    glow = gloss * on * mix( vec3( 1.0, 0.62, 0.3 ), vec3( 1.0, 0.8, 0.55 ), some ) * uWindows * ( id.y < 0.5 ? 0.5 : 0.24 + 0.22 * some );
    seen = 0.3 + 0.3 * smoothstep( 0.0, vOn.w, y );
  } else if ( kind == ${PLAIN} ) {
    paint *= 0.88 + 0.2 * noise( vAt.xz * 0.4 + vAt.y * 0.3 );
    seen = 0.45;
  } else if ( kind == ${TRIM} ) {
    seen = n.y < - 0.2 ? 0.24 : 0.5;
  } else if ( kind == ${ROOF} ) {
    paint *= 0.86 + 0.24 * noise( vAt.xz * 0.7 );
    seen = 0.92;
  } else if ( kind == ${CROWN} ) {
    // the crown begins a quarter of the height above the ground
    vec2 q = vec2( vOn.x, ( vOn.y - 0.25 ) / 0.75 ), at = q * vOn.zw * vec2( 1.0, 0.75 );
    float leaf = noise( at * 1.1 + seed ) * 0.55 + noise( at * 3.1 + seed ) * 0.3 + noise( at * 8.0 ) * 0.15, r = length( q );
    bool wood = abs( at.x + 0.12 * sin( vOn.y * 5.0 + seed ) ) < 0.17 - 0.1 * vOn.y && vOn.y < 0.1;
    vec3 side = n, back = vec3( - side.z, 0.0, side.x );
    if ( wood ) {
      paint = vec3( 0.1, 0.085, 0.068 );
      n = normalize( back + side * at.x * 4.0 );
      seen = 0.3;
      lit *= 0.4;
    } else {
      float hue = hash( vec2( seed, 3.0 ) );
      if ( uWinter > 0.5 ) {
        // bare: only the twigs, denser towards the middle
        float twigs = noise( vec2( atan( q.x, q.y + 1.0 ) * 26.0 + seed, length( at ) * 0.9 ) ) * 0.6 + noise( at * 9.0 ) * 0.4;
        if ( twigs < 0.5 + 0.22 * r || r > 0.96 ) discard;
        paint = vec3( 0.09, 0.075, 0.062 );
      } else {
        if ( r > 0.72 + 0.42 * ( leaf - 0.2 ) ) discard;
        paint = mix( paint * ( 0.75 + 0.5 * hue ), mix( vec3( 0.36, 0.2, 0.05 ), vec3( 0.3, 0.13, 0.05 ), hue ), uAutumn );
        // clumps of leaves with dark gaps between
        paint *= 0.45 + 1.0 * leaf;
      }
      // round
      n = normalize( side * q.x + vec3( 0.0, q.y + 0.25, 0.0 ) + back * sqrt( max( 0.0, 1.0 - dot( q, q ) ) ) );
      seen = 0.42 + 0.3 * q.y;
      lit *= 0.8;
    }
  } else {
    float grain = noise( vAt.xz * 0.35 ) * 0.6 + noise( vAt.xz * 2.7 ) * 0.4;
    paint *= 0.86 + 0.28 * grain;
    seen = 0.6;
    if ( kind == ${WATER} ) {
      n = normalize( vec3( noise( vAt.xz * 0.8 + gTime * 0.4 ) - 0.5, 9.0, noise( vAt.zx * 0.7 - gTime * 0.3 ) - 0.5 ) );
      seen = 0.9;
      gloss = 0.7;
    } else {
      if ( kind == ${GROUND + 2} ) paint = mix( paint, vec3( 0.2, 0.17, 0.1 ), 0.3 * uAutumn + 0.25 * uWinter );
      paint *= 1.0 - 0.35 * gWet;
    }
  }
  if ( gSnow > 0.0 && kind != ${WATER} ) {
    float patch_ = noise( vAt.xz * 0.6 ) * 0.6 + noise( vAt.xz * 2.3 ) * 0.4;
    float cover = smoothstep( 0.45, 0.8, n.y ) * ( kind == ${GROUND} ? 0.25 + 0.4 * smoothstep( 0.45, 0.62, patch_ ) : 0.95 );
    if ( kind == ${CROWN} ) cover *= 0.4;
    paint = mix( paint, vec3( 0.88, 0.92, 1.0 ), cover * gSnow );
  }
  // light as in shading.ts: the sun, the part of the sky that is seen, what the street throws back, and its lamps
  float to = max( 0.0, dot( n, uTowards ) ) * lit;
  vec3 e = uSky * seen * ( 0.72 + 0.28 * n.y ) + uSky * uEarth * 0.28 + uSun * 0.085;
  // the lamps stand at the height of the first floor: little of them comes up to cornices and roofs
  float up = kind == ${CROWN} ? ( vOn.y + 1.0 ) * vOn.w : max( 0.0, vOn.y );
  e += vec3( 1.0, 0.72, 0.44 ) * gLampOn * 0.9 * exp( - up / 7.0 ) * ( kind == ${ROOF} || kind == ${TRIM} ? 0.05 : kind == ${CROWN} ? 0.35 : 1.0 );
  vec3 c = paint * 0.31831 * ( uSun * to + e );
  if ( gloss > 0.0 ) {
    // what stands or lies behind: sky over roofs
    vec3 d = reflect( normalize( vAt - cameraPosition ), n );
    float edge = 0.05 + 0.6 * pow( 1.0 - abs( dot( normalize( vAt - cameraPosition ), n ) ), 4.0 );
    c += gloss * edge * mix( vec3( 0.12 ), mix( gHorizon, gZenith, smoothstep( 0.0, 0.7, d.y ) ), smoothstep( 0.02, 0.2, d.y ) * 0.9 + 0.1 ) * gSkyPower;
  }
  c += glow;
  float air = 1.0 - exp( - fogDensity * fogDensity * vFar * vFar );
  c = mix( c, fogColor, air );
  outColor = vec4( c, 1.0 );
  outNormal = vec4( normalize( ( viewMatrix * vec4( n, 0.0 ) ).xyz ) * ( kind == ${CROWN} ? 0.39 : 0.5 ) + 0.5, 1.0 );
}`;

/** heights on a net of squares, for shadows */
const CELL = 4, FAR = 150, AT_ONCE = 3000;
class Shades {
  private readonly x0: number;
  private readonly z0: number;
  private readonly w: number;
  private readonly tops: Float32Array;
  private readonly next: Float32Array;
  private readonly sun = new THREE.Vector3(0, -1, 0);
  private at = -1;

  constructor(private readonly geometry: THREE.BufferGeometry, tops: number[]) {
    let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < tops.length; i += 3) [x0, z0, x1, z1] = [Math.min(x0, tops[i]), Math.min(z0, tops[i + 1]), Math.max(x1, tops[i]), Math.max(z1, tops[i + 1])];
    [this.x0, this.z0] = [x0, z0];
    this.w = Math.ceil((x1 - x0) / CELL) + 1;
    this.tops = new Float32Array(this.w * (Math.ceil((z1 - z0) / CELL) + 1)).fill(-99);
    for (let i = 0; i < tops.length; i += 3) {
      const k = Math.floor((tops[i + 1] - z0) / CELL) * this.w + Math.floor((tops[i] - x0) / CELL);
      this.tops[k] = Math.max(this.tops[k], tops[i + 2]);
    }
    this.next = new Float32Array(geometry.getAttribute('position').count);
  }

  /** How high the shadows reach at each corner, some corners in each frame; anew when the sun has moved on. */
  step(sun: THREE.Vector3): void {
    if (this.at < 0) {
      if (this.sun.dot(sun) > 0.9997) return;
      this.sun.copy(sun);
      this.at = 0;
    }
    const p = this.geometry.getAttribute('position').array, n = this.geometry.getAttribute('normal').array, { tops, next, w, x0, z0, sun: { x, y, z } } = this;
    const flat = Math.hypot(x, z) || 1e-3, fall = y / flat, [dx, dz] = [x / flat, z / flat], rows = tops.length / w;
    const end = Math.min(next.length, this.at + AT_ONCE);
    for (let i = this.at; i < end; i++) {
      // from a wall one starts before it
      const [u, v] = [(p[i * 3] + (n[i * 3] / 127) * 3.2 - x0) / CELL, (p[i * 3 + 2] + (n[i * 3 + 2] / 127) * 3.2 - z0) / CELL];
      let most = -99;
      for (let t = 3; t < FAR; t += 3) {
        const a = Math.floor(u + (dx * t) / CELL), b = Math.floor(v + (dz * t) / CELL);
        if (a < 0 || b < 0 || a >= w || b >= rows) continue;
        const h = tops[b * w + a] - t * fall;
        if (h > most) most = h;
      }
      next[i] = most;
    }
    this.at = end;
    if (end < next.length) return;
    this.at = -1;
    const a = this.geometry.getAttribute('aShade') as THREE.BufferAttribute;
    (a.array as Float32Array).set(next);
    a.needsUpdate = true;
  }
}

export class Beyond {
  /** to be drawn among what moves, which on foot comes after the houses and the sky */
  readonly group = new THREE.Group();
  private asked = false;
  private shades: Shades | null = null;
  private readonly uniforms = {
    ...G,
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) as typeof THREE.UniformsLib.fog,
    uSun: { value: new THREE.Color() }, uTowards: { value: new THREE.Vector3() }, uSky: { value: new THREE.Color() }, uEarth: { value: new THREE.Color() },
    uWindows: { value: 0 }, uNight: { value: 0 }, uWinter: { value: 0 }, uAutumn: { value: 0 },
  };

  /** `near`: the houses along the edge; `compile`: has the program made before it is drawn with */
  constructor(private readonly lights: BeyondLights, private readonly near: () => Neighbour[], private readonly compile: (part: THREE.Object3D) => Promise<unknown>) {
    this.group.visible = false;
  }

  /** In every frame; `on`: somebody walks, and all that belongs to the city is there. */
  update(on: boolean, now: { night: number; windows: number }, season: Season): void {
    this.group.visible = on && !!this.shades;
    if (!on) return;
    if (!this.asked) {
      this.asked = true;
      this.fetch().catch((e) => console.info(`nothing beyond the edge: ${String(e)}`));
    }
    if (!this.shades) return;
    const { sun, sky, direction } = this.lights, u = this.uniforms;
    u.uSun.value.copy(sun.color).multiplyScalar(sun.intensity);
    u.uTowards.value.copy(direction);
    u.uSky.value.copy(sky.color).multiplyScalar(sky.intensity);
    u.uEarth.value.copy(sky.groundColor);
    u.uWindows.value = now.windows;
    u.uNight.value = now.night;
    u.uWinter.value = season === 'winter' ? 1 : 0;
    u.uAutumn.value = season === 'autumn' ? 1 : 0;
    this.shades.step(direction);
  }

  private async fetch(): Promise<void> {
    const res = await fetch('./data/beyond.bin', { priority: 'low' });
    // a server that knows no such file may send a page instead
    if (!res.ok || res.headers.get('content-type')?.includes('text/html')) throw new Error(String(res.status));
    const { mesh, tops } = unpack(await res.arrayBuffer());
    for (const { outer, top } of this.near())
      outer.forEach(([x, z], i) => {
        const [bx, bz] = outer[(i + 1) % outer.length], n = Math.ceil(Math.hypot(bx - x, bz - z) / 2);
        for (let k = 0; k < n; k++) tops.push(x + ((bx - x) * k) / n, z + ((bz - z) * k) / n, top);
      });
    const g = geometryOf(mesh);
    const body = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: this.uniforms, fog: true, toneMapped: false, side: THREE.DoubleSide }));
    body.frustumCulled = false;
    const shades = new Shades(g, tops);
    this.group.add(body);
    await this.compile(this.group);
    this.shades = shades;
  }
}

export function geometryOf(mesh: Mesh): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(mesh.at, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(mesh.face, (v) => Math.round(v * 127)), 3, true));
  g.setAttribute('aPaint', new THREE.BufferAttribute(Uint8Array.from(mesh.paint), 3, true));
  g.setAttribute('aOn', new THREE.Float32BufferAttribute(mesh.on, 4));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(mesh.kind, 2));
  g.setAttribute('aShade', new THREE.BufferAttribute(new Float32Array(mesh.at.length / 3).fill(-99), 1));
  g.setIndex(mesh.index);
  return g;
}
