import { opticalDepth } from './extinction';
import * as THREE from 'three';
import { release } from './compact';
import { edgeDepth } from '../outline';
import { groundHeight } from '../geometry/terrain';
import { breath } from './breath';
import { G } from './shading';
import { WINDOW_ROOMS } from './windowRooms';
import type { Season } from './sky';
import { GLASS, STONE, TILES } from './votivkirche';
import type { TreeRecord } from '../types';
import type { Front, Paved } from './beyondNear';

/**
 * What lies beyond the edge of the map, for somebody on foot who looks out of a street there: plain houses, ground, water and trees, coarse
 * (public/data/beyond.bin, made by scripts/build_beyond.py from the city's survey). Houses and ground of the first sixty metres show the
 * materials of the city (beyondNear.ts) and trees there are the city's own; what lies further off is one mesh with a small shader of its own
 * that needs no picture: storeys and windows are worked out from the size of each wall.
 * It is fetched when somebody walks for the first time and the city stands. Without the file all goes on as if there were nothing.
 */

export interface BeyondLights { sun: THREE.DirectionalLight; sky: THREE.HemisphereLight; direction: THREE.Vector3 }
/** what the city lends: a material by the name of its mesh or picture, its trees, notice that its large pictures hang here as well, and its light for more lamps */
export interface Loans { surface: (name: string) => THREE.MeshStandardMaterial | undefined; trees: { more: (t: TreeRecord[]) => void; outside: (yes: boolean) => void }; hung: (picture: THREE.Texture, places: Array<{ x: number; z: number; reach: number }>) => void; lamps: (at: Array<{ x: number; y: number; z: number }>) => void }
/** a house on the map: it throws its shadow over the edge */
export interface Neighbour { outer: Array<[number, number]>; top: number }

const UNIT = 0.05, MID = [0, -350] as const, STREET = 0.2;
/** kinds of surfaces; the first three as in the file: there 16 more for fronts in the materials of the city, 32 for those over a lower house, 64 times the period, 256 for a front that has lost its ornament, 512 for one seldom seen */
const NEW = 1, PLAIN = 2, ROOF = 3, GROUND = 4, WATER = 7, CROWN = 8;
/** road, paving, grass, water */
const FLOOR = ['#72716f', '#8f8d88', '#6f7a4c', '#5b665c'];

export class Mesh {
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

const CONIFERS = new Set(['pinus', 'taxus', 'picea', 'abies', 'cedrus', 'thuja', 'chamaecyparis', 'platycladus', 'cupressocyparis', 'calocedrus', 'sequoiadendron']);
const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** the meshes out of the file: houses with ground, and simple crowns; `tops`: x, z and height of places that throw shadows */
export function unpack(buf: ArrayBuffer): { mesh: Mesh; crowns: Mesh; tops: number[]; fronts: Front[]; paved: Paved; grown: TreeRecord[] } {
  const count = new Uint32Array(buf, 0, 16);
  const [nWalls, nFronts, nCorners, nRoofs, nPoints, nFloors, nBanks, nTrees, nLaid, nPaved, nKerbs, nBars, nWords, nClose] = count;
  const bytes = new Uint8Array(buf), genera = new TextDecoder().decode(bytes.subarray(64, 64 + nWords)).split(' ');
  let at = 64 + Math.ceil(nWords / 4) * 4;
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
  const mesh = new Mesh(), crowns = new Mesh(), tops: number[] = [], near = new Map<number, Front>();

  const [ax, bx, az, bz, a0, b0, a1, b1] = lines(nWalls), frontOf = column(nWalls), along = lengths(nWalls);
  const long = lengths(nFronts), low = lengths(nFronts), eaves = lengths(nFronts), style = column(nFronts), tints = [0, 1, 2].map(() => column(nFronts)), seeds = column(nFronts), floors_ = column(nFronts);
  // The lens spreads a window frame over several pixels this far out.
  // Keep a front whole, including its returns. The disc covers the entire
  // segment even when it runs across a bend in the district border.
  const detailed = new Uint8Array(nFronts);
  for (let i = 0; i < nWalls; i++) {
    const f = frontOf[i];
    if (detailed[f] || !(style[f] & 48)) continue;
    const r = Math.hypot(bx[i] - ax[i], bz[i] - az[i]) / 2;
    if (edgeDepth((ax[i] + bx[i]) / 2, (az[i] + bz[i]) / 2) + r > -60) detailed[f] = 1;
  }
  for (let i = 0; i < nWalls; i++) {
    const f = frontOf[i], dx = bx[i] - ax[i], dz = bz[i] - az[i], l = Math.hypot(dx, dz) || 1, n = [dz / l, 0, -dx / l];
    // file and picture have the same colours, light is counted without gamma in the shader
    const c = tints.map((t) => t[f]), kind = style[f] & 15, seed = seeds[f];
    for (let d = 0; d <= l; d += 1.5) tops.push(ax[i] + (dx * d) / l, az[i] + (dz * d) / l, a1[i] + ((b1[i] - a1[i]) * d) / l);
    if (detailed[f]) {
      const known = near.get(f);
      if (known) known.x.push(bx[i]), known.z.push(bz[i]), known.top.push(b1[i]);
      else near.set(f, { x: [ax[i], bx[i]], z: [az[i], bz[i]], top: [a1[i], b1[i]], low: low[f], eaves: eaves[f], modern: kind === NEW, blank: kind === PLAIN, over: !!(style[f] & 32), period: (style[f] >> 6) & 3, stripped: !!(style[f] & 256), seldom: !!(style[f] & 512), storeys: floors_[f], paint: c, seed });
      continue;
    }
    const put = (x: number, y: number, z: number, u: number) => mesh.corner(x, y, z, n, c, kind, seed, u, y - low[f], long[f], eaves[f] - low[f]);
    // seen from outside a front runs from the right to the left
    const [p, q, r, s] = [put(ax[i], a0[i], az[i], along[i]), put(bx[i], b0[i], bz[i], along[i] + l), put(bx[i], b1[i], bz[i], along[i] + l), put(ax[i], a1[i], az[i], along[i])];
    mesh.quad(p, s, r, q);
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

  // simple trees turn to whoever looks
  const tx = lengths(nTrees, MID[0]), tz = lengths(nTrees, MID[1]), ty = lengths(nTrees), high = lengths(nTrees), wide = lengths(nTrees), genus = column(nTrees), leaves = rgb('#5f6b3c'), grown: TreeRecord[] = [];
  for (let i = 0; i < nTrees; i++) {
    if (genus[i] && edgeDepth(tx[i], tz[i]) + wide[i] / 2 > -60) {
      const s = genera[genus[i] - 1];
      grown.push({ x: tx[i], z: tz[i], h: high[i], r: wide[i] / 2, conifer: CONIFERS.has(s), s, col: '#6f8a4a', off: ty[i] - STREET - groundHeight(tx[i], tz[i]) });
      continue;
    }
    const seed = (i * 37) % 251, half = high[i] / 2 + 0.2;
    const [a, b, d, e] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => crowns.corner(tx[i], ty[i] + half - 0.2, tz[i], [0, 1, 0], leaves, CROWN, seed, u, v, wide[i] / 2 + 0.4, half));
    crowns.quad(a, b, d, e);
  }

  const cm = (n: number) => Float32Array.from(column(n), (v) => v / 100);
  const paved: Paved = { x: lengths(nLaid, MID[0]), z: lengths(nLaid, MID[1]), y: cm(nLaid), faces: corners(nPaved * 3), kind: column(nPaved), kerbs: [], close: nClose, bars: [] };
  for (const [list, n, places] of [[paved.kerbs, nKerbs, 2], [paved.bars, nBars, 4]] as const) {
    for (let k = 0; k < places; k++) list.push(lengths(n, MID[0]), lengths(n, MID[1]));
    for (let k = 0; k < places; k++) list.push(cm(n));
  }
  joinRoads(mesh, paved, floor[0]);
  return { mesh, crowns, tops, fronts: [...near.values()], paved, grown };
}

/** The surveyed bank and the clipped road do not always end together.
 * At open road ends facing the city, tuck a short strip under the paving
 * so one cannot see sky through the joint (Johannesgasse in particular). */
function joinRoads(mesh: Mesh, { x, y, z, faces, kind }: Paved, asphalt: number[]) {
  const ends = new Map<number, number>();
  for (let i = 0; i < faces.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = faces[i + j], b = faces[i + (j + 1) % 3];
      if (!ends.delete(b * x.length + a)) ends.set(a * x.length + b, kind[i / 3]);
    }
  }
  for (const [key, surface] of ends) {
    if (surface !== 0) continue;
    const a = Math.floor(key / x.length), b = key % x.length;
    const dx = x[b] - x[a], dz = z[b] - z[a], length = Math.hypot(dx, dz);
    if (length < 0.02) continue;
    const mx = (x[a] + x[b]) / 2, mz = (z[a] + z[b]) / 2, d = edgeDepth(mx, mz);
    if (d < -4 || d > 2) continue;
    const u = -dz / length, v = dx / length;
    if (edgeDepth(mx + u, mz + v) < d + 0.7) continue;
    const put = (i: number, t: number) => mesh.corner(x[i] + t * u, y[i] - t * 0.08, z[i] + t * v, [0, 1, 0], asphalt, GROUND);
    mesh.quad(put(a, 0), put(a, 5), put(b, 5), put(b, 0));
  }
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
${WINDOW_ROOMS}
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
    vec2 id, roomXY=vec2(0.), roomSize=vec2(1.);
    if ( y > first ) {
      float s = clamp( floor( ( y - first ) / h ), 0.0, n_ - 1.0 ), v = y - first - ( s + 0.5 ) * h + 0.08;
      id = vec2( col + seed * 3.1, s + 1.0 );
      vec2 half_ = old ? vec2( min( 0.56, w * 0.27 ), min( 1.06, h * 0.3 ) * ( s == n_ - 1.0 && n_ > 2.0 ? 0.84 : 1.0 ) ) : vec2( w * ( 0.26 + 0.12 * r1 ), h * 0.25 );
      vec2 p = vec2( x, v );
      roomSize = 2.*half_;
      roomXY = p/roomSize+.5;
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
    float some = hash( id );
    vec3 frames = mix( vec3( 0.62, 0.6, 0.55 ), vec3( 0.16, 0.12, 0.09 ), step( 0.68, hash( vec2( seed, 9.2 ) ) ) );
    vec3 pane = vec3(.035,.04,.045);
    if (glass>0. && id.y>.5) {
      vec3 eye = normalize(cameraPosition-vAt);
      vec2 slope = -vec2(dot(eye,vec3(n.z,0.,-n.x)),eye.y)/max(.12,dot(eye,n));
      vec2 key = vec2(col+floor(seed*191.),id.y);
      pane = wRoom(roomXY,roomSize,slope,key,0.,max(dot_.x,dot_.y),glow);
    }
    pane = mix( pane, frames, frame );
    paint = mix( paint, pane, glass );
    gloss = glass * ( 1.0 - frame );
    paint *= 1.0 - 0.62 * dark;
    // dust and rain
    paint *= 0.93 + 0.14 * noise( vOn.xy * vec2( 0.9, 0.16 ) + seed ) - 0.05 * smoothstep( 2.0, 0.0, y );
    if (id.y<.5) glow = .5 * step(.45,some) * mix(vec3(1.,.62,.3),vec3(1.,.8,.55),some) * uWindows;
    glow *= gloss;
    seen = 0.3 + 0.3 * smoothstep( 0.0, vOn.w, y );
  } else if ( kind == ${PLAIN} ) {
    paint *= 0.88 + 0.2 * noise( vAt.xz * 0.4 + vAt.y * 0.3 );
    seen = 0.45;
  } else if ( kind == ${ROOF} ) {
    paint *= 0.86 + 0.24 * noise( vAt.xz * 0.7 );
    seen = 0.92;
  } else if ( kind == ${CROWN} ) {
    // the crown begins a quarter of the height above the ground
    vec2 q = vec2( vOn.x, ( vOn.y - 0.25 ) / 0.75 ), at = q * vOn.zw * vec2( 1.0, 0.75 );
    // boughs reach out by different lengths, clumps of leaves hang on them, and between those one sees the sky
    float r = length( q ), boughs = noise( at * 0.42 + seed * 1.7 ), fine = mix( noise( at * 7.0 ), 0.5, smoothstep( 90.0, 220.0, vFar ) );
    float leaf = noise( at * 1.1 + seed ) * 0.5 + noise( at * 2.9 + seed ) * 0.32 + fine * 0.18;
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
        if ( r > 0.5 + 0.55 * boughs + 0.5 * ( leaf - 0.45 ) || leaf < 0.27 + 0.2 * r * boughs ) discard;
        paint = mix( paint * ( 0.75 + 0.5 * hue ), mix( vec3( 0.36, 0.2, 0.05 ), vec3( 0.3, 0.13, 0.05 ), hue ), uAutumn );
        // clumps of leaves with dark gaps between
        paint *= 0.35 + 1.2 * leaf;
      }
      // round, each clump by itself as well
      n = normalize( side * q.x + vec3( 0.0, q.y + 0.25 + 1.4 * ( leaf - 0.5 ), 0.0 ) + back * sqrt( max( 0.0, 1.0 - dot( q, q ) ) ) );
      seen = 0.42 + 0.3 * q.y;
      lit *= 0.8;
    }
  } else if ( kind == ${STONE} || kind == ${GLASS} ) {
    // light sandstone in blocks, some of them browner; soot stays where no rain comes
    if ( ! gl_FrontFacing ) n = - n;
    vec2 block = vec2( vOn.x / 0.95 + 0.5 * mod( floor( vOn.y / 0.45 ), 2.0 ), vOn.y / 0.45 );
    float fine = smoothstep( 260.0, 90.0, vFar ), one = hash( floor( block ) + seed );
    paint *= 0.82 + 0.2 * noise( vAt.xz * 0.6 + vAt.y * vec2( 0.21, 0.13 ) ) + 0.16 * noise( vAt.xy * 0.23 + vAt.z * 0.2 );
    paint *= mix( vec3( 1.0 ), mix( vec3( 0.8, 0.74, 0.66 ), vec3( 1.06 ), one ), 0.75 * fine );
    paint *= ( 1.0 - 0.3 * smoothstep( 0.1, - 0.7, n.y ) ) * ( 0.92 + 0.13 * smoothstep( 15.0, 55.0, vOn.y ) );
    seen = vOn.z * ( 0.75 + 0.25 * smoothstep( 0.0, 25.0, vOn.y ) );
    if ( kind == ${GLASS} ) {
      paint = vec3( 0.03, 0.032, 0.036 ) * ( 0.7 + 0.8 * one );
      gloss = 0.35;
    }
  } else if ( kind == ${TILES} ) {
    // the glazed tiles lie in a net of lozenges, in each a small cross
    vec2 q = vec2( vOn.x / 3.1, vOn.y / 4.2 ), d = abs( fract( vec2( q.x + q.y, q.x - q.y ) ) - 0.5 );
    float wide = max( 0.02, fwidth( q.x ) + fwidth( q.y ) ), line = smoothstep( 0.4 - wide, 0.4 + wide, max( d.x, d.y ) );
    float inner = smoothstep( 0.2 + wide, 0.2 - wide, max( d.x, d.y ) ) * smoothstep( 0.06 - wide, 0.06 + wide, min( d.x, d.y ) );
    float sharp = smoothstep( 0.9, 0.3, wide );
    paint = mix( vec3( 0.27, 0.27, 0.235 ), mix( vec3( 0.42, 0.43, 0.36 ), vec3( 0.075, 0.066, 0.055 ), max( line, inner ) ), sharp );
    paint *= 0.85 + 0.25 * noise( vAt.xz * 0.5 + vAt.y );
    seen = 0.92;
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
  e += vec3( 1.0, 0.76, 0.5 ) * gLampOn * ( 0.2 + 0.75 * smoothstep( 0.35, 0.75, noise( vAt.xz * 0.055 ) ) ) * exp( - up / 7.0 ) * ( kind == ${ROOF} ? 0.05 : kind == ${CROWN} ? 0.35 : 1.0 );
  vec3 c = paint * 0.31831 * ( uSun * to + e );
  if ( gloss > 0.0 ) {
    // what stands or lies behind: sky over roofs
    vec3 d = reflect( normalize( vAt - cameraPosition ), n );
    float edge = 0.05 + 0.6 * pow( 1.0 - abs( dot( normalize( vAt - cameraPosition ), n ) ), 4.0 );
    c += gloss * edge * mix( vec3( 0.12 ), mix( gHorizon, gZenith, smoothstep( 0.0, 0.7, d.y ) ), smoothstep( 0.02, 0.2, d.y ) * 0.9 + 0.1 ) * gSkyPower;
  }
  c += glow;
  float air = 1.0 - exp( - ${opticalDepth('fogDensity', 'vFar')} );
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
  private readonly parts: Array<{ geometry: THREE.BufferGeometry; next: Float32Array }>;
  private part = 0;
  private readonly sun = new THREE.Vector3(0, -1, 0);
  private at = -1;

  constructor(geometries: THREE.BufferGeometry[], tops: number[]) {
    let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < tops.length; i += 3) [x0, z0, x1, z1] = [Math.min(x0, tops[i]), Math.min(z0, tops[i + 1]), Math.max(x1, tops[i]), Math.max(z1, tops[i + 1])];
    [this.x0, this.z0] = [x0, z0];
    this.w = Math.ceil((x1 - x0) / CELL) + 1;
    this.tops = new Float32Array(this.w * (Math.ceil((z1 - z0) / CELL) + 1)).fill(-99);
    for (let i = 0; i < tops.length; i += 3) {
      const k = Math.floor((tops[i + 1] - z0) / CELL) * this.w + Math.floor((tops[i] - x0) / CELL);
      this.tops[k] = Math.max(this.tops[k], tops[i + 2]);
    }
    this.parts = geometries.map((geometry) => ({ geometry, next: new Float32Array(geometry.getAttribute('position').count) }));
  }

  /** How high the shadows reach at each corner, some corners in each frame; anew when the sun has moved on. */
  step(sun: THREE.Vector3): void {
    if (this.at < 0) {
      if (this.sun.dot(sun) > 0.9997) return;
      this.sun.copy(sun);
      this.at = this.part = 0;
    }
    const { geometry, next } = this.parts[this.part], p = geometry.getAttribute('position').array, normal = geometry.getAttribute('normal'), n = normal.array, each = normal.itemSize, { tops, w, x0, z0, sun: { x, y, z } } = this;
    const flat = Math.hypot(x, z) || 1e-3, fall = y / flat, [dx, dz] = [x / flat, z / flat], rows = tops.length / w;
    const end = Math.min(next.length, this.at + AT_ONCE);
    for (let i = this.at; i < end; i++) {
      // from a wall one starts before it
      const [u, v] = [(p[i * 3] + (n[i * each] / 127) * 3.2 - x0) / CELL, (p[i * 3 + 2] + (n[i * each + 2] / 127) * 3.2 - z0) / CELL];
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
    const a = geometry.getAttribute('aShade') as THREE.BufferAttribute;
    (a.array as Float32Array).set(next);
    a.needsUpdate = true;
    this.at = ++this.part < this.parts.length ? 0 : -1;
  }
}

export class Beyond {
  /** to be drawn among what moves, which on foot comes after the houses and the sky */
  readonly group = new THREE.Group();
  private asked = false;
  private shades: Shades | null = null;
  private lit: THREE.MeshStandardMaterial[] = [];
  private readonly uniforms = {
    ...G,
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) as typeof THREE.UniformsLib.fog,
    uSun: { value: new THREE.Color() }, uTowards: { value: new THREE.Vector3() }, uSky: { value: new THREE.Color() }, uEarth: { value: new THREE.Color() },
    uWindows: { value: 0 }, uNight: { value: 0 }, uWinter: { value: 0 }, uAutumn: { value: 0 },
  };

  /** `near`: the houses along the edge; `compile`: has the program made before it is drawn with */
  constructor(private readonly lights: BeyondLights, private readonly near: () => Neighbour[], private readonly compile: (part: THREE.Object3D) => Promise<unknown>, private readonly loans: Loans, private readonly onReady?: () => void) {
    this.group.visible = false;
  }

  /** In every frame; `on`: somebody walks, and all that belongs to the city is there. */
  update(on: boolean, now: { night: number; windows: number }, season: Season): void {
    this.group.visible = on && !!this.shades;
    this.loans.trees.outside(this.group.visible);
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
    for (const m of this.lit) m.emissiveIntensity = now.windows;
    this.shades.step(direction);
  }

  private async fetch(): Promise<void> {
    const res = await fetch('./data/beyond.bin', { priority: 'low' });
    // a server that knows no such file may send a page instead
    if (!res.ok || res.headers.get('content-type')?.includes('text/html')) throw new Error(String(res.status));
    const { mesh, crowns, tops, fronts, paved, grown } = unpack(await res.arrayBuffer()), { surface, trees, hung } = this.loans;
    const [{ buildFronts, buildPaving, lampsOver }, { votivkirche }] = await Promise.all([import('./beyondNear'), import('./votivkirche')]);
    votivkirche(mesh, tops);
    await breath();
    const houses = buildFronts(fronts, surface);
    await breath();
    const pavedMeshes = buildPaving(paved, surface);
    await breath();
    this.group.add(...houses.meshes, ...pavedMeshes);
    // their windows are seen from as close as those of the city
    const places = fronts.map(({ x, z }) => ({ x: x[0], z: z[0], reach: 25 }));
    for (const m of houses.lit) hung(m.map!, places);
    await breath();
    for (const { outer, top } of this.near())
      outer.forEach(([x, z], i) => {
        const [bx, bz] = outer[(i + 1) % outer.length], n = Math.ceil(Math.hypot(bx - x, bz - z) / 2);
        for (let k = 0; k < n; k++) tops.push(x + ((bx - x) * k) / n, z + ((bz - z) * k) / n, top);
      });
    const material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: this.uniforms, fog: true, toneMapped: false, side: THREE.DoubleSide });
    const bodies = splitMesh(mesh, 320, false).map((g) => {
      const m = new THREE.Mesh(g, material);
      Object.assign(m, { castShadow: true, frustumCulled: true, matrixAutoUpdate: false, matrixWorldAutoUpdate: false });
      return m;
    });
    await breath();
    const heads = splitMesh(crowns, 320, true).map((g) => {
      const m = new THREE.Mesh(g, material);
      Object.assign(m, { castShadow: false, frustumCulled: true, matrixAutoUpdate: false, matrixWorldAutoUpdate: false });
      return m;
    });
    await breath();
    const shades = new Shades([...bodies, ...heads, ...houses.meshes].map((m) => m.geometry), tops);
    this.group.add(...bodies, ...heads);
    await this.compile(this.group);
    trees.more(grown);
    this.loans.lamps(lampsOver(paved));
    this.lit = houses.lit;
    this.shades = shades;
    this.onReady?.();
  }
}

/** Splits an indexed Beyond Mesh into spatial grid sectors with tight bounds (billboard crowns padded by their max half-size). */
function splitMesh(mesh: Mesh, cell: number, billboard: boolean): THREE.BufferGeometry[] {
  const { at, face, paint, on, kind, index } = mesh;
  const tris = Math.floor(index.length / 3);
  if (!tris) return [];
  const buckets = new Map<string, number[]>();
  for (let t = 0; t < tris; t++) {
    const a = index[t * 3] * 3, b = index[t * 3 + 1] * 3, c = index[t * 3 + 2] * 3;
    const cx = (at[a] + at[b] + at[c]) / 3;
    const cz = (at[a + 2] + at[b + 2] + at[c + 2]) / 3;
    const key = `${Math.floor(cx / cell)},${Math.floor(cz / cell)}`;
    let list = buckets.get(key);
    if (!list) buckets.set(key, (list = []));
    list.push(t);
  }
  const out: THREE.BufferGeometry[] = [];
  for (const list of buckets.values()) {
    const sub = new Mesh();
    const map = new Map<number, number>();
    let maxR = 0, maxH = 0;
    for (let k = 0; k < list.length; k++) {
      const base = list[k] * 3;
      for (let j = 0; j < 3; j++) {
        const vi = index[base + j];
        let ni = map.get(vi);
        if (ni === undefined) {
          ni = sub.at.length / 3;
          map.set(vi, ni);
          sub.at.push(at[vi * 3], at[vi * 3 + 1], at[vi * 3 + 2]);
          sub.face.push(face[vi * 3], face[vi * 3 + 1], face[vi * 3 + 2]);
          sub.paint.push(paint[vi * 3], paint[vi * 3 + 1], paint[vi * 3 + 2]);
          const o = vi * 4;
          sub.on.push(on[o], on[o + 1], on[o + 2], on[o + 3]);
          if (billboard) {
            if (on[o + 2] > maxR) maxR = on[o + 2];
            if (on[o + 3] > maxH) maxH = on[o + 3];
          }
          sub.kind.push(kind[vi * 2], kind[vi * 2 + 1]);
        }
        sub.index.push(ni);
      }
    }
    const g = geometryOf(sub);
    g.computeBoundingBox();
    if (billboard && g.boundingBox) {
      g.boundingBox.min.x -= maxR; g.boundingBox.max.x += maxR;
      g.boundingBox.min.y -= maxH; g.boundingBox.max.y += maxH;
      g.boundingBox.min.z -= maxR; g.boundingBox.max.z += maxR;
    }
    g.boundingSphere = g.boundingBox!.getBoundingSphere(new THREE.Sphere());
    out.push(g);
  }
  return out;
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
  release(g.getAttribute('aPaint'));
  release(g.getAttribute('aOn'));
  release(g.getAttribute('aKind'));
  if (g.index) release(g.index);
  return g;
}
