import { note } from '../render/recipes';
import * as THREE from 'three';
import { Corners } from './growing';
import { mark } from '../render/shading';
import type { Pt2 } from '../types';
import { crossing } from './roadRepairs';
import { instanced, Kit, type Xf } from './kit';

/** What a city in use leaves on its streets: dirt in the gutters, tyre marks, oil, pigeon droppings, litter and weeds in the joints. */

export interface Verge {
  /** Edge and grass side, in order along the path. */
  corners: [Pt2, Pt2, Pt2, Pt2];
  y: number;
  wear: number;
  gravel: boolean;
}

export interface GrimeSite {
  verges?: Verge[];
  /** [ax, az, bx, bz, height of the road, height of the pavement]; the road lies to the right */
  kerbs: number[][];
  /** Centre of each carriageway cover and the normal to its street. */
  covers?: [number, number, number, number][];
  repairFits?: (a: Pt2, b: Pt2, half: number) => boolean;
  /** middle lines and widths of the streets cars use */
  roads: Array<{ pts: Pt2[]; width: number }>;
  houses: Pt2[][];
  trees: Pt2[];
  bins: Pt2[];
  benches: Pt2[];
  /** the surface at a point; `driven`: by cars, `soft`: lawns and beds */
  at: (x: number, z: number) => { y: number; driven: boolean; asphalt?: boolean; parking: boolean; soft: boolean } | null;
}

const enum Mark { Gutter, Foot, Tyres, Oil, Droppings, Sod, Gravel, Seal, Trench }
/** metres across the strips */
const WIDTH = { [Mark.Gutter]: 0.9, [Mark.Foot]: 0.75, [Mark.Tyres]: 2.5 };

const PAINT = /* glsl */ `
float kind = floor( vColor.r * 8.0 + 0.5 );
vec3 dirt = vec3( 0.036, 0.031, 0.024 );
float thick = 0.0, polish = 0.0;
float px = max( length( dFdx( vUv ) ), length( dFdy( vUv ) ) );
if ( kind < 1.5 ) {
  // dust and mud gather against the kerb and the house walls
  float wide = kind < 0.5 ? ${WIDTH[Mark.Gutter].toFixed(2)} : ${WIDTH[Mark.Foot].toFixed(2)};
  vec2 at = vec2( vUv.x, vUv.y * wide );
  vec4 broad = texture( gGrain, at * 0.13 + vColor.g ), mid = texture( gGrain, at * 0.9 );
  float reach = 0.1 + 0.5 * smoothstep( 0.35, 0.7, broad.r );
  thick = ( 0.75 * exp( - at.y / reach * 1.6 ) + 0.35 * exp( - at.y * 14.0 ) ) * ( 0.45 + 0.9 * mid.r ) * ( kind < 0.5 ? 1.0 : 0.75 ) * smoothstep( wide, wide * 0.6, at.y );
  // cigarette ends, scraps and bits of leaves
  if ( px < 0.03 ) {
    for ( int k = 0; k < 2; k ++ ) {
      vec2 p = at * ( k == 0 ? 9.0 : 14.0 ) + float( k ) * 0.37, cell = floor( p );
      float h = gHash( cell + vColor.g * 91.0 ), turn = gHash( cell + 5.0 ) * 6.3;
      vec2 q = fract( p ) - 0.5 + 0.35 * ( vec2( gHash( cell + 17.0 ), gHash( cell + 29.0 ) ) - 0.5 );
      q = mat2( cos( turn ), sin( turn ), - sin( turn ), cos( turn ) ) * q;
      float bit = k == 0 ? smoothstep( 0.0, - 0.04, max( abs( q.x ) - 0.3, abs( q.y ) - 0.05 ) ) : smoothstep( 0.0, - 0.08, length( q * vec2( 1.0, 1.9 ) ) - 0.3 );
      bit *= step( 1.0 - 0.5 * exp( - at.y * 5.0 ), h ) * ( 1.0 - smoothstep( 0.012, 0.03, px ) );
      vec3 of = k == 0 ? ( q.x > 0.08 ? vec3( 0.55, 0.3, 0.12 ) : vec3( 0.72, 0.7, 0.64 ) ) : mix( vec3( 0.17, 0.09, 0.035 ), vec3( 0.32, 0.23, 0.08 ), gHash( cell + 3.0 ) );
      dirt = mix( dirt, of, bit );
      thick = max( thick, bit );
    }
  }
} else if ( kind < 2.5 ) {
  // rubber in the wheel tracks, oil dripping between them
  float x = ( vUv.y - 0.5 ) * ${WIDTH[Mark.Tyres].toFixed(2)};
  vec4 broad = texture( gGrain, vec2( vUv.x * 0.017, vColor.g ) ), mid = texture( gGrain, vec2( vUv.x * 0.11, x * 0.8 ) ), fine = texture( gGrain, vec2( vUv.x * 0.3, x * 2.7 ) );
  float offset = ( abs( x + 0.12 * ( broad.g - 0.5 ) ) - 0.76 ) / 0.2;
  float wheel = exp( -offset * offset );
  // Traffic scatters near junctions. The blue channel also carries
  // distance from the ends of each asphalt lane.
  float fade = vColor.b > 0.5 ? smoothstep( 0.55, 1.0, vColor.b ) : 1.0;
  float wear = smoothstep( 0.32, 0.67, mid.g * 0.7 + broad.g * 0.3 );
  polish = wheel * wear * fade;
  thick = polish * ( 0.10 + 0.12 * fine.r );
  float oil = exp( - x * x * 14.0 ) * 0.15 * smoothstep( 0.4, 0.75, mid.r * 0.6 + broad.r * 0.4 ) * ( 0.4 + fine.r );
  dirt = mix( vec3( 0.075, 0.073, 0.070 ), vec3( 0.022, 0.021, 0.021 ), oil / max( 0.001, thick + oil ) );
  thick += oil;
} else if ( kind < 3.5 ) {
  vec2 q = vUv;
  float edge = length( q ) + 0.9 * ( texture( gGrain, q * 0.19 + vColor.g ).r - 0.5 );
  thick = 0.62 * smoothstep( 0.8, 0.35, edge ) * ( 0.6 + 0.8 * texture( gGrain, q * 0.5 + vColor.g ).r );
  dirt = vec3( 0.016, 0.014, 0.013 );
} else if ( kind < 4.5 ) {
  // droppings: dots, each with a grey heart
  vec2 p = ( vUv + 1.0 ) * 7.0, cell = floor( p );
  float h = gHash( cell + vColor.g * 53.0 );
  float r = length( fract( p ) - 0.5 + 0.4 * ( vec2( gHash( cell + 7.0 ), gHash( cell + 11.0 ) ) - 0.5 ) ) + 0.12 * ( texture( gGrain, vUv * 0.7 ).g - 0.5 );
  float size = 0.12 + 0.2 * fract( h * 17.0 );
  thick = smoothstep( size, size - 0.08, r ) * step( 0.55 + 0.42 * length( vUv ), h ) * 0.85;
  dirt = mix( vec3( 0.28, 0.27, 0.22 ), vec3( 0.72, 0.71, 0.66 ), smoothstep( 0.02, 0.09, r ) );
} else if ( kind > 6.5 ) {
  // Metres across the cut and along it (0..1 along tyre strips). Integrate the finite
  // seal across a pixel, especially when seen nearly along the ground.
  vec2 q = vUv;
  vec4 chip = texture( gGrain, q * vec2( 0.43, 0.29 ) + vColor.g );
  float edge, width, fade = 1.0, branch = 0.0;
  if ( kind < 7.5 ) {
    vec2 bend = texture( gGrain, vec2( q.x * 0.095, vColor.g ) ).rg;
    // Wheel-track fatigue follows the lane. Forks open and die away
    // along the run of a crack. The blue channel marks these strips.
    bool track = vColor.b > 0.5;
    float trail = 0.5 - abs( q.x - 0.5 );
    vec2 k = texture( gGrain, vec2( q.x * 0.78, vColor.g * 5.3 ) ).rg;
    edge = q.y + ( track ? 0.35 : 0.1 ) * ( bend.x - 0.5 ) + 0.046 * ( chip.r - 0.5 ) + 0.019 * ( k.x - 0.5 );
    width = ( 0.003 + 0.005 * vColor.g ) * ( 0.35 + 1.3 * chip.r );
    fade = smoothstep( 0.16, 0.49, chip.r + 0.4 * ( bend.x - 0.5 ) );
    if ( track ) fade *= smoothstep( 0.0, 0.12, trail );
    // Two finer fissures separate from the main break, rejoin it
    // and die independently. Integrate each side at its own footprint.
    vec2 fork = edge + ( bend.yx - 0.5 ) * ( track ? 0.23 : 0.09 ) + ( k.yx - 0.5 ) * 0.053;
    vec2 px = max( vec2( 0.0015 ), 0.62 * fwidth( fork ) );
    vec2 lines = smoothstep( -px, px, fork + 0.56 * width ) - smoothstep( -px, px, fork - 0.56 * width );
    lines *= smoothstep( vec2( 0.34 ), vec2( 0.59 ), chip.gr );
    branch = max( lines.x, lines.y ) * ( track ? smoothstep( 0.025, 0.22, trail ) : 1.0 );
  } else {
    // Rounded saw-cut return behind the cover, open towards the kerb.
    // The seal abrades unevenly where the old asphalt has fretted away.
    float radius = 0.045 + 0.085 * vColor.g;
    vec2 d = vec2( 0.045 - q.x, abs( q.y ) - 0.425 - 0.09 * vColor.g ) + radius;
    edge = length( max( d, 0.0 ) ) + min( max( d.x, d.y ), 0.0 ) - radius;
    vec2 wear = texture( gGrain, q * 0.088 + 3.17 * vColor.g ).rg;
    edge += 0.049 * ( wear.r - 0.5 ) + 0.023 * ( chip.r - 0.5 );
    width = 0.004 + 0.016 * smoothstep( 0.24, 0.74, wear.g + 0.65 * ( chip.g - 0.5 ) );
    fade = 0.18 + 0.76 * smoothstep( 0.29, 0.62, wear.r + 0.55 * ( chip.g - 0.5 ) );
  }
  float span = max( 0.002, 0.6 * fwidth( edge ) );
  float seal = smoothstep( -span, span, edge + width ) - smoothstep( -span, span, edge - width );
  float inside = kind > 7.5 ? 1.0 - smoothstep( -span, span, edge ) : 0.0;
  thick = ( 0.68 * max( fade * seal, branch ) + 0.09 * inside ) * ( 0.83 + 0.34 * chip.g );
  dirt = vec3( 0.014, 0.013, 0.012 );
  polish = 0.7 * fade * seal;
} else {
  // Short turf gives way to packed earth. Use world coordinates across joints.
  vec2 at = ( cameraPosition + ( -vViewPosition ) * mat3( viewMatrix ) ).xz;
  vec4 clump = texture( gGrain, at * 0.56 ), grit = texture( gGrain, at * 3.8 );
  float edge = vUv.y + 0.45 * ( clump.r - 0.5 ) + 0.32 * ( grit.g - 0.5 );
  float worn = ( 1.0 - smoothstep( 0.02, 0.63 + 0.37 * vColor.g, edge ) );
  dirt = mix( vec3( 0.055, 0.033, 0.019 ), vec3( 0.235, 0.176, 0.105 ), grit.r );
  thick = worn * ( 0.3 + 0.47 * clump.g + 0.23 * vColor.g );
  if ( kind > 5.5 ) {
    // Gravel kicked outwards, with small pockets of green between the grains.
    vec2 p = at * 25.0, cell = floor( p );
    float h = gHash( cell );
    vec2 q = fract( p ) - 0.27 - 0.46 * vec2( gHash( cell + 2.0 ), gHash( cell + 9.0 ) );
    float pebble = step( 0.38 + 0.6 * edge, h ) * ( 1.0 - smoothstep( 0.11, 0.24, length( q * vec2( 1.0, 1.4 ) ) ) );
    pebble *= 1.0 - smoothstep( 0.012, 0.04, length( fwidth( at ) ) );
    dirt = mix( dirt, vec3( 0.37, 0.32, 0.26 ) * ( 0.6 + grit.b ), pebble );
    thick = max( thick, pebble );
  }
}
diffuseColor = vec4( dirt, clamp( thick, 0.0, 0.92 ) );
`;

class Strips {
  private readonly corners = new Corners();
  private corner(x: number, y: number, z: number, u: number, v: number, kind: Mark, seed: number, surface: number) {
    this.corners.add(x, y, z, 0, 1, 0, u, v, kind / 8, seed, surface);
  }
  /** a, b along the strip, c, d opposite b and a */
  quad(a: Pt2, b: Pt2, c: Pt2, d: Pt2, y: number, [u0, v0, u1, v1]: [number, number, number, number], kind: Mark, seed: number, asphalt = false, start = 1, end = 1) {
    const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) >= 0;
    const A = [a, u0, v0] as const, B = [b, u1, v0] as const, C = [c, u1, v1] as const, D = [d, u0, v1] as const;
    for (const [[x, z], u, v] of up ? [A, B, C, A, C, D] : [A, C, B, A, D, C]) this.corner(x, y, z, u, v, kind, seed, asphalt ? (u === u0 ? start : end) : 0);
  }
  mesh(mat: THREE.Material): THREE.Mesh {
    const m = new THREE.Mesh(this.corners.geometry(false), mat);
    m.name = 'grime';
    m.receiveShadow = true;
    m.userData.fine = 0.17;
    return m;
  }
}

const TAU = Math.PI * 2;

/** things people drop */
function litterKinds(chance: () => number): Record<string, Kit> {
  const crumpled = (r: number) => {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const k = 0.7 + 0.45 * Math.abs(Math.sin(p.getX(i) * 170 + p.getY(i) * 230 + p.getZ(i) * 310));
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g;
  };
  const lying = Math.PI / 2;
  const sheet = (w: number, d: number, color: string) => {
    const g = new THREE.PlaneGeometry(w, d, 4, 3).rotateX(-Math.PI / 2);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) p.setY(i, 0.012 + 0.014 * Math.sin(p.getX(i) * 31 + p.getZ(i) * 17));
    g.computeVertexNormals();
    return new Kit().add(g, color);
  };
  const leaves = new Kit();
  for (let i = 0; i < 16; i++) {
    const [a, r] = [chance() * TAU, 0.07 + 0.42 * chance()];
    leaves.add(new THREE.CircleGeometry(0.035 + 0.02 * chance(), 5).rotateX(-Math.PI / 2).scale(1, 1, 0.62), ['#8a6a35', '#a5803b', '#6e4f2a', '#7d7a3c'][i % 4], Math.cos(a) * r, 0.008 + 0.012 * chance(), Math.sin(a) * r * 0.5, 0.25 * chance(), a, 0.2 * chance());
  }
  return {
    cup: new Kit().cyl(0.043, 0.03, 0.12, '#e8e2d5', 0, 0.042, 0, 0, lying).cyl(0.041, 0.036, 0.055, '#8a6244', 0.004, 0.0425, 0, 0, lying).cyl(0.046, 0.046, 0.012, '#f3f1ec', -0.064, 0.043, 0, 0, lying),
    redCan: new Kit().cyl(0.032, 0.032, 0.115, '#b8322b', 0, 0.032, 0, 0, lying).cyl(0.027, 0.032, 0.008, '#c4c8ca', -0.061, 0.032, 0, 0, lying),
    can: new Kit().cyl(0.032, 0.032, 0.115, '#c7cbcd', 0, 0.03, 0, 0, lying, 0.86).cyl(0.0325, 0.0325, 0.06, '#2f6a9c', 0, 0.03, 0, 0, lying, 0.86),
    bottle: new Kit().turn([[0.034, 0], [0.034, 0.15], [0.014, 0.2], [0.013, 0.245], [0.001, 0.246]], '#48603a'),
    paper: new Kit().add(crumpled(0.055), '#e4e1d8', 0, 0.035, 0),
    napkin: sheet(0.16, 0.16, '#ece9e2'),
    newspaper: sheet(0.4, 0.3, '#cfcbc0').add(new THREE.PlaneGeometry(0.16, 0.2).rotateX(-Math.PI / 2), '#8d8a83', 0.09, 0.03, 0.02),
    bag: new Kit().pad(0.17, 0.07, 0.26, 0.03, '#b28a5c', 0, 0.035, 0).pad(0.15, 0.02, 0.07, 0.008, '#a27c50', 0, 0.03, 0.15),
    pizza: new Kit().pad(0.33, 0.04, 0.33, 0.006, '#c4a274', 0, 0.022, 0).box(0.28, 0.002, 0.28, '#b8443a', 0, 0.043, 0),
    leaves,
  };
}

/** blades of grass, with a dandelion now and then */
function weed(chance: () => number, flower: boolean): Kit {
  const k = new Kit();
  for (let i = 0; i < 11; i++) {
    const [a, h, lean] = [chance() * TAU, 0.07 + 0.13 * chance(), 0.3 + 0.7 * chance()];
    const blade = new THREE.BufferGeometry();
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const [bx, bz] = [c * 0.03, s * 0.03];
    const w = 0.011;
    const at = [bx - s * w, 0, bz + c * w, bx + s * w, 0, bz - c * w, bx + c * h * lean, h, bz + s * h * lean];
    blade.setAttribute('position', new THREE.Float32BufferAttribute([...at, at[3], at[4], at[5], at[0], at[1], at[2], at[6], at[7], at[8]], 3));
    blade.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(6).fill([0, 1, 0]).flat(), 3));
    k.add(blade, ['#6d8440', '#7f944a', '#5c7238', '#8a9350'][i % 4]);
  }
  if (flower) for (const [x, z, h] of [[0.02, 0.01, 0.17], [-0.04, 0.03, 0.12]]) k.bar([x, 0, z], [x * 1.4, h, z * 1.4], 0.006, '#8a9a58').sphere(0.016, '#e6bd2c', x * 1.4, h, z * 1.4, 0.5);
  return k;
}

export function buildGrime(site: GrimeSite): THREE.Group {
  let s = 77;
  const chance = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const group = new THREE.Group();
  group.name = 'grime';
  const strips = new Strips();
  const things: Record<string, Xf[]> = {};
  const drop = (kind: string, x: number, z: number, y: number, scale = 1) => (things[kind] ??= []).push([x, y, z, chance() * TAU, scale]);
  const LITTER = ['cup', 'paper', 'napkin', 'redCan', 'can', 'napkin', 'paper', 'bag', 'newspaper', 'cup'];
  const litter = () => LITTER[Math.floor(chance() * LITTER.length)];
  const patch = (x: number, z: number, y: number, r: number, kind: Mark) => strips.quad([x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r], y, [-1, -1, 1, 1], kind, chance());

  for (const { corners, y, wear, gravel } of site.verges ?? []) {
    strips.quad(...corners, y, [0, 0, 1, 1], gravel ? Mark.Gravel : Mark.Sod, wear);
  }

  // gutters
  let run = 0;
  for (const [ax, az, bx, bz, lo, hi] of site.kerbs) {
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 0.05) continue;
    const [dx, dz] = [(bx - ax) / L, (bz - az) / L];
    const [ox, oz] = [dz, -dx];
    const w = WIDTH[Mark.Gutter];
    const road = site.at((ax + bx) / 2 + ox * 0.4, (az + bz) / 2 + oz * 0.4);
    if (road && !road.soft && Math.abs(road.y - lo) < 0.03) strips.quad([ax, az], [bx, bz], [bx + ox * w, bz + oz * w], [ax + ox * w, az + oz * w], lo + 0.006, [run, 0, run + L, 1], Mark.Gutter, 0.31);
    run += L;
    for (let t = chance() * 13; t < L; t += 5 + chance() * 17) {
      const off = 0.08 + chance() * chance() * 0.6;
      const [x, z] = [ax + dx * t + ox * off, az + dz * t + oz * off];
      const here = site.at(x, z);
      if (!here || here.soft) continue;
      const roll = chance();
      if (roll < 0.36) drop('leaves', x, z, here.y, 0.6 + chance() * 0.8);
      else if (roll < 0.62) drop(litter(), x, z, here.y);
      else if (hi - lo > 0.05) drop(chance() < 0.2 ? 'dandelion' : 'weed', ax + dx * t + ox * 0.02, az + dz * t + oz * 0.02, lo, 0.6 + chance() * 0.7);
    }
  }

  // foot of the houses
  for (const ring of site.houses) {
    const area = ring.reduce((sum, [x, z], i) => sum + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0);
    const out = area > 0 ? 1 : -1;
    ring.forEach(([ax, az], i) => {
      const [bx, bz] = ring[(i + 1) % ring.length];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 0.8) return;
      const [dx, dz] = [(bx - ax) / L, (bz - az) / L];
      const [ox, oz] = [dz * out, -dx * out];
      const w = WIDTH[Mark.Foot];
      const n = Math.ceil(L / 12);
      for (let k = 0; k < n; k++) {
        const [t0, t1] = [(L * k) / n, (L * (k + 1)) / n];
        const m = (t0 + t1) / 2;
        const here = site.at(ax + dx * m + ox * 0.35, az + dz * m + oz * 0.35);
        if (!here || here.soft) continue;
        strips.quad([ax + dx * t0, az + dz * t0], [ax + dx * t1, az + dz * t1], [ax + dx * t1 + ox * w, az + dz * t1 + oz * w], [ax + dx * t0 + ox * w, az + dz * t0 + oz * w], here.y + 0.006, [t0, 0, t1, 1], Mark.Foot, chance());
      }
      for (let t = chance() * 20; t < L; t += 6 + chance() * 26) {
        const [x, z] = [ax + dx * t + ox * 0.05, az + dz * t + oz * 0.05];
        const here = site.at(x + ox * 0.1, z + oz * 0.1);
        if (!here || here.soft) continue;
        const roll = chance();
        if (roll < 0.62) drop(roll < 0.1 ? 'dandelion' : 'weed', x, z, here.y, 0.6 + chance() * 0.9);
        else if (roll < 0.76) drop('leaves', x + ox * 0.15, z + oz * 0.15, here.y, 0.5 + chance() * 0.6);
        else if (roll < 0.86) drop(chance() < 0.4 ? 'bottle' : litter(), x + ox * 0.12, z + oz * 0.12, here.y);
        else if (roll > 0.93) patch(x + ox * 0.3, z + oz * 0.3, here.y + 0.007, 0.4 + chance() * 0.3, Mark.Droppings);
      }
    });
  }

  // Transverse joint seals run between actual kerbs. The short ones
  // spread out from a cover, the wider cuts connect it to a house.
  const seal = (x: number, z: number, dx: number, dz: number, seed: number, cover: boolean) => {
    const hit = crossing(site.kerbs, site.at, x, z, dx, dz);
    if (!hit) return;
    const trench = cover && seed > 0.62;
    const toward = hit.left < hit.right ? -1 : 1;
    const a = cover ? (trench ? -0.58 : 0.31) : -hit.left + 0.16;
    const b = (cover ? Math.min(hit.left, hit.right) : hit.right) - 0.16;
    const half = trench ? 0.59 : 0.13;
    const corner = (at: number, w: number): Pt2 => {
      const p = hit.point(cover ? at * toward : at);
      return [p[0] - w * dz, p[1] + w * dx];
    };
    if (b <= a || !site.repairFits?.(corner(a, 0), corner(b, 0), half)) return;
    strips.quad(corner(a, -half), corner(b, -half), corner(b, half), corner(a, half),
      hit.y + 0.002, [0, -half, b - a, half], trench ? Mark.Trench : Mark.Seal, seed);
  };
  const roll = (x: number, z: number) => {
    const t = Math.sin(12.9898 * x + 78.233 * z) * 43758.5453;
    return t - Math.floor(t);
  };
  for (const [x, z, dx, dz] of site.covers ?? []) {
    const seed = roll(x, z);
    if (seed > 0.24) seal(x, z, dx, dz, seed, true);
  }
  // A separate deterministic sequence keeps all litter and tyre marks in place.
  for (const { pts } of site.roads) {
    if (pts.length < 2) continue;
    let at = 4 + 19 * roll(...pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1], [u, v] = pts[i];
      const length = Math.hypot(u - x, v - z);
      while (at < length) {
        const ax = x + at * (u - x) / length, az = z + at * (v - z) / length;
        const seed = roll(ax, az), angle = Math.atan2(v - z, u - x) + 0.16 * (seed - 0.5);
        seal(ax, az, -Math.sin(angle), Math.cos(angle), seed, false);
        at += 6 + 15 * roll(az, ax);
      }
      at -= length;
    }
  }

  // tyre marks in every lane, oil where cars wait
  for (const { pts, width } of site.roads) {
    const lanes = width < 5.2 ? [0] : [-width / 4, width / 4];
    for (const lane of lanes) {
      const seed = chance();
      let u = chance() * 500;
      const path = pts.map((p, i): Pt2 => {
        const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [p[0] - ((b[1] - a[1]) / L) * lane, p[1] + ((b[0] - a[0]) / L) * lane];
      });
      let length = 0;
      for (let i = 1; i < path.length; i++) length += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      const fade = (distance: number) => 0.55 + 0.45 * Math.min(1, distance / 4, (length - distance) / 4);
      let walked = 0;
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b] = [path[i], path[i + 1]];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.1) { walked += L; continue; }
        const [dx, dz] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        const half = WIDTH[Mark.Tyres] / 2;
        const n = Math.ceil(L / 5);
        for (let k = 0; k < n; k++) {
          const at = (t: number, side: number): Pt2 => [a[0] + dx * L * t - dz * half * side, a[1] + dz * L * t + dx * half * side];
          const [t0, t1] = [k / n, (k + 1) / n];
          const [x, z] = at((t0 + t1) / 2, 0);
          const here = site.at(x, z);
          if (here?.driven) strips.quad(at(t0, -1), at(t1, -1), at(t1, 1), at(t0, 1), here.y + 0.002, [u + L * t0, 0, u + L * t1, 1], Mark.Tyres, seed, here.asphalt, fade(walked + L * t0), fade(walked + L * t1));
          // Fatigue starts under a tyre, never on an arbitrary texture
          // grid. Use the same offset and direction as the strip above.
          if (here?.driven && here.asphalt && L / n > 1.4) {
            const wear = roll(x, z);
            if (wear < 0.46) {
              const wheel = (wear < 0.23 ? -0.76 : 0.76) / half, side = 0.32 / half;
              if (site.repairFits?.(at(t0, wheel), at(t1, wheel), 0.32)) {
                strips.quad(at(t0, wheel - side), at(t1, wheel - side), at(t1, wheel + side), at(t0, wheel + side),
                  here.y + 0.003, [0, -0.32, 1, 0.32], Mark.Seal, roll(z, x), true);
              }
            }
          }
          if (here?.driven && chance() < 0.16) patch(x + (chance() - 0.5) * 0.6, z + (chance() - 0.5) * 0.6, here.y + 0.007, 0.2 + chance() * 0.45, Mark.Oil);
        }
        u += L;
        walked += L;
      }
      if (width < 5.2) continue;
      // cars park along the kerb
      for (const p of path) {
        const [x, z] = [p[0] + (chance() - 0.5) * 9, p[1] + (chance() - 0.5) * 9];
        const here = site.at(x, z);
        if (here?.parking) patch(x, z, here.y + 0.007, 0.25 + chance() * 0.4, Mark.Oil);
      }
    }
  }

  // where pigeons sit, and where people do
  for (const [x, z] of site.trees) {
    const here = site.at(x + 1.1, z);
    if (!here) continue;
    if (!here.soft && chance() < 0.45) patch(x + (chance() - 0.5) * 3, z + (chance() - 0.5) * 3, here.y + 0.009, 0.6 + chance() * 0.7, Mark.Droppings);
    if (!here.soft && chance() < 0.6) drop('leaves', x + (chance() - 0.5) * 3, z + (chance() - 0.5) * 3, here.y, 1 + chance());
  }
  for (const [list, often] of [[site.bins, 0.7], [site.benches, 0.45]] as const)
    for (const [x, z] of list)
      for (let k = 0; k < 3; k++) {
        if (chance() > often * (k ? 0.45 : 1)) continue;
        const [a, r] = [chance() * TAU, 0.45 + chance() * 0.7];
        const [px, pz] = [x + Math.cos(a) * r, z + Math.sin(a) * r];
        const here = site.at(px, pz);
        if (here) drop(chance() < 0.12 ? 'pizza' : chance() < 0.15 ? 'bottle' : litter(), px, pz, here.y);
        if (here && !here.soft && chance() < 0.3) patch(px, pz, here.y + 0.007, 0.3 + chance() * 0.3, Mark.Oil);
      }

  const mat = dirty(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  group.add(strips.mesh(mat));

  const matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  mark(matte, 'G_CLEAN');
  const kinds = { ...litterKinds(chance), weed: weed(chance, false), dandelion: weed(chance, true) } as Record<string, Kit>;
  for (const [name, at] of Object.entries(things)) instanced(group, kinds[name], matte, at, false, `litter-${name}`);
  return group;
}

/** Makes a plain material show the marks of gutters, tyres and pigeons. */
export function dirty(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  mat.defines = { ...mat.defines, USE_UV: '' };
  mark(mat, 'G_CLEAN');
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>', PAINT)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= 1.0 - 0.09 * polish;');
  };
  note(mat, 'dirty');
  return mat;
}
