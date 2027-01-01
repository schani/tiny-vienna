import * as THREE from 'three';
import { mark } from '../../render/shading';
import type { Pt2 } from '../../types';
import type { StatueRecord } from '../statues';
import { basinWall, spouts, POOL } from '../landmarks/wienfluss/ground';
import { axis as riverAxis, edge as riverEdge } from '../landmarks/wienfluss/plan.json';
import pond from '../landmarks/stadtpark-teich/plan.json';
import { liftOf } from '../landmarks/water/height';
import { waterAt } from '../landmarks/water/plan';
import basins from './basins.json';
import { FOUNTAINS, type Jet } from './fountainWater';
import { rathausPools } from './pools';
import { levelOf } from '../terrain';
import { softNoise } from './noise';
import { buildSheets, SLOTS, type Sheet } from './water';

/** Running water: streams as ribbons that face the viewer and carry their pattern along, drops, and foam with rings where they land. */

const G = 9.81;
/** across a ribbon */
const STEPS = 32;
const KIND = { STREAM: 0, FOAM: 1, DROP: 2 } as const;

const inside = (o: Pt2[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++)
    if (o[i][1] > z !== o[j][1] > z && x < ((o[j][0] - o[i][0]) * (z - o[i][1])) / (o[j][1] - o[i][1]) + o[i][0]) c = !c;
  return c;
};

interface Basin {
  y: number;
  ring: Pt2[];
}
const basinsOf = (id: string): Basin[] =>
  ((basins as Record<string, number[][]>)[id] ?? []).map(([y, ...o]) => ({ y, ring: Array.from({ length: o.length / 2 }, (_, i): Pt2 => [o[i * 2], o[i * 2 + 1]]) }));

/** seconds until a jet has fallen to height `y` */
const fall = (j: Jet, y: number): number => {
  const a = -(j.a?.[1] ?? -G), v = j.v[1];
  return (v + Math.sqrt(Math.max(0, v * v + 2 * a * (j.from[1] - y)))) / a;
};
const pointAt = (j: Jet, t: number): [number, number, number] => {
  const a = j.a ?? [0, -G, 0];
  return [0, 1, 2].map((k) => j.from[k] + j.v[k] * t + 0.5 * a[k] * t * t) as [number, number, number];
};

/** where a jet meets the first water below it */
function landing(j: Jet, pools: Basin[]): { t: number; wet: boolean } {
  if (j.to !== undefined) return { t: fall(j, j.to), wet: false };
  for (const b of [...pools].sort((p, q) => q.y - p.y)) {
    if (b.y > j.from[1] - 0.02) continue;
    const t = fall(j, b.y);
    const [x, , z] = pointAt(j, t);
    if (inside(b.ring, x, z)) return { t, wet: true };
  }
  return { t: fall(j, 0.05), wet: false };
}

export interface Fountains {
  group: THREE.Group;
  /** statues with water, and whether each is hidden just now */
  update: (dt: number, view: { x: number; z: number; zoom: number }, hidden: (r: StatueRecord) => boolean) => void;
  setRunning: (on: boolean) => void;
  setWind: (wind: number) => void;
}

export function buildFountains(statues: StatueRecord[]): Fountains {
  const group = new THREE.Group();
  group.name = 'fountains';
  // from west to east, so that the ones in view lie close together in the index
  const wet = statues.filter((r) => FOUNTAINS[r.id]).sort((a, b) => a.x - b.x);
  if (wet.length >= SLOTS) throw new Error('more fountains than slots');

  const from: number[] = [], speed: number[] = [], pull: number[] = [], look: number[] = [], self: number[] = [], corner: number[] = [], index: number[] = [];
  let parts: Array<Array<() => void>> = [];
  /** first index of each fountain, and the end */
  const starts = [0];
  let seed = 0;
  /** one ribbon or square; `set`: kind, radius, where it breaks, white */
  const add = (p: number[], v: number[], life: number, a: number[], set: [number, number, number, number], slot: number) => {
    const s = (seed = (seed + 0.61803) % 1);
    parts[set[0] === KIND.FOAM ? 0 : set[0] === KIND.STREAM ? 1 : 2].push(() => {
      const base = from.length / 3, steps = set[0] === KIND.STREAM ? STEPS : 1;
      for (let i = 0; i <= steps; i++)
        for (const q of [-1, 1]) {
          from.push(...p);
          speed.push(...v, life);
          pull.push(...a, s);
          look.push(...set);
          self.push(slot);
          corner.push(q, steps === 1 ? i * 2 - 1 : i / steps);
          if (i < steps && q > 0) index.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2, base + i * 2 + 3, base + i * 2 + 2);
        }
    });
  };

  const sheets: Sheet[] = [];
  let odd = 0.37;
  const rnd = () => (odd = (odd * 9301 + 0.49297) % 1);
  // Radius, in metres. Fine mist follows the smallest streams, with an
  // occasional heavier bead. A short exposure stretches these along velocity.
  const bead = () => 0.00065 + 0.0026 * rnd() ** 1.7;
  wet.forEach((r, slot) => {
    const f = FOUNTAINS[r.id];
    parts = [[], [], []];
    const pools = basinsOf(r.id);
    const turn = THREE.MathUtils.degToRad(180 - r.facing), scale = r.scale ?? 1, ground = r.y ?? 0.2;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const spin = ([x, y, z]: number[], k = scale) => [(x * cos + z * sin) * k, y * k, (-x * sin + z * cos) * k];
    const place = (p: number[]) => { const [x, y, z] = spin(p); return [r.x + x, ground + y, r.z + z]; };
    const low = Math.min(...pools.map((b) => b.y));
    if (f.water.length)
      pools.forEach((b, i) => {
        const [shallow, deep] = (typeof f.water[0] === 'string' ? f.water : f.water[Math.min(i, f.water.length - 1)]) as [string, string];
        const ring = b.ring.map(([x, z]): Pt2 => { const p = place([x, 0, z]); return [p[0], p[2]]; });
        const island = b.y === low && f.island ? place([f.island[0], 0, f.island[1]]) : null;
        sheets.push({ ring, y: ground + b.y * scale, shallow, deep, lively: f.lively ?? 1, slot, islands: island ? [[island[0], island[2], f.island![2] * scale]] : [] });
      });
    const splashes: number[][] = [];
    for (const j of f.jets ?? []) {
      const { t, wet: inWater } = landing(j, pools);
      const radius = (j.r ?? 0.01) * scale, a = j.a ?? [0, -G, 0], breaks = j.breaks ?? 0.6, white = j.white ?? 0.35;
      // Flight continues over the crest to the receiving water. Narrow
      // spouts stay coherent longer than the aerated vertical sprays.
      const rising = j.v[1] > 3;
      add(place(j.from), spin(j.v), t, spin(a), [KIND.STREAM, radius, rising ? Math.min(0.29, breaks) : breaks, white], slot);
      const pace = Math.hypot(...j.v);
      for (let k = 0; k < (j.spray ?? 8); k++) {
        const wide = 0.05 + pace * 0.045;
        const v = j.v.map((c, i) => c * (i === 1 ? 1 - rnd() * 0.06 : 1) + (rnd() - 0.5) * 2 * wide * (i === 1 ? 0.4 : 1));
        add(place(j.from), spin(v), fall({ ...j, v: v as [number, number, number] }, pointAt(j, t)[1]), spin(a), [KIND.DROP, bead() * scale, rising ? 0.22 : breaks * 0.8, 0.8], slot);
      }
      if (!inWater) continue;
      const p = pointAt(j, t);
      if (splashes.some((q) => Math.hypot(q[0] - p[0], q[2] - p[2]) < 0.16)) continue;
      splashes.push(p);
      const force = Math.abs(j.v[1] + a[1] * t) * Math.sqrt(radius / 0.01);
      const at = place(p);
      at[1] += 0.012;
      add(at, [0, 0, 0], 1, [0, 0, 0], [KIND.FOAM, Math.min(j.rings ?? 1.15, Math.max(0.34, 0.24 + force * 0.09)), 0, Math.min(1, 0.2 + force * 0.09) * Math.min(1, (radius / 0.01) ** 2)], slot);
      const n = Math.round(THREE.MathUtils.clamp(force * 2.6, 5, 22));
      for (let k = 0; k < n; k++) {
        const b = rnd() * 6.283, out = (0.15 + 0.6 * rnd()) * (0.4 + force * 0.09), up = (0.5 + rnd()) * (0.55 + force * 0.13);
        add(at, [Math.sin(b) * out, up, Math.cos(b) * out], (2 * up) / G, [0, -G, 0], [KIND.DROP, bead(), -1, 0.9], slot);
      }
    }
    parts.flat().forEach((write) => write());
    starts.push(index.length);
  });

  // The six jets on the Stadtpark pond share the live ribbons, falling
  // drops, foam and winter shutoff of the stone fountains. The measured
  // throw and peak fix the launch velocity and time of flight.
  const axis = pond.axis as Pt2[], lift = liftOf(axis, pond.edge as Pt2[][], 0.2);
  const level = waterAt({ axis, level: pond.level });
  const at = (x: number, z: number) => {
    const y = level(x, z);
    return [x, y + lift(x, y, z) + 0.018, z];
  };
  parts = [[], [], []];
  const spray = (x: number, z: number, direction: number, high: number, far: number) => {
    const slot = wet.length;
    const start = at(x, z);
    for (let k = 0; k < 5; k++) {
      const angle = direction + (rnd() - 0.5) * 0.23;
      const up = Math.sqrt(2 * G * high * (0.82 + 0.24 * rnd())), time = 2 * up / G;
      const speed = far * (0.82 + 0.33 * rnd()) / time;
      const vx = Math.cos(angle) * speed, vz = Math.sin(angle) * speed;
      add(start, [vx, up, vz], time, [0, -G, 0], [KIND.STREAM, 0.012, 0.42, 0.76], slot);
      for (let j = 0; j < 36; j++) {
        const v = up * (0.93 + 0.11 * rnd());
        add(start, [vx + 0.46 * (rnd() - 0.5), v, vz + 0.46 * (rnd() - 0.5)], 2 * v / G,
          [0, -G, 0], [KIND.DROP, bead(), 0.28, 0.84], slot);
      }
      if (k % 2 === 0) add(at(x + vx * time, z + vz * time), [0, 0, 0], 1, [0, 0, 0], [KIND.FOAM, 0.84, 0, 0.7], slot);
    }
  };
  for (let k = 0; k < 4; k++) spray(741, 152, 0.7 + k * Math.PI / 2, 1.9, 3.4);
  spray(757.4, 121, Math.atan2(0.9, -0.45), 2.6, 9.5);
  spray(757.4, 121, Math.atan2(0.9, -0.45), 2.1, 7.5);
  parts.flat().forEach((write) => write());

  const pondEnd = index.length;
  // The three threads on the Wien portal used to be solid quads. The
  // outlet sits just outside the lime crust. Account for the same ground
  // correction as the masonry at both ends of each short fall.
  const riverLift = liftOf(riverAxis as Pt2[], riverEdge as Pt2[][]);
  parts = [[], [], []];
  for (const s of spouts) {
    const [[x, z], [u, v]] = basinWall(s);
    const origin = [x + u * 0.26, -2.21, z + v * 0.26];
    origin[1] += riverLift(origin[0], origin[1], origin[2]);
    const a = x + u * 0.52, b = z + v * 0.52, y = POOL + riverLift(a, POOL, b);
    const t = Math.sqrt(2 * (origin[1] - y) / G), out = 0.26 / t;
    add(origin, [u * out, 0, v * out], t, [0, -G, 0], [KIND.STREAM, 0.024, 0.54, 0.4], wet.length);
    add([a, y + 0.012, b], [0, 0, 0], 1, [0, 0, 0], [KIND.FOAM, 0.32, 0, 0.68], wet.length);
    for (let k = 0; k < 18; k++) {
      add(origin, [u * out + 0.24 * (rnd() - 0.5), 0, v * out + 0.24 * (rnd() - 0.5)], t,
        [0, -G, 0], [KIND.DROP, bead(), 0.44, 0.86], wet.length);
    }
  }
  parts.flat().forEach(write => write());
  const portalEnd = index.length;

  // Share the pond's always-open slot. Both sprays use the actual height of
  // the nozzle above the water for the downward half of the flight.
  const fans = rathausPools.map(({ x, z, ring, y, id }) => {
    const start = index.length, level = levelOf(ring) + y;
    const north = id === 4002343498;
    parts = [[], [], []];
    for (let i = 0; i < 23; i++) {
      const central = i < 5;
      const angle = i * 2.4, high = (central ? north ? 4.9 : 3.8 : north ? 1.35 : 2.6) * (0.84 + 0.22 * rnd());
      const up = Math.sqrt(2 * G * high), flight = (v: number) => (v + Math.sqrt(v * v + 1.8 * G)) / G;
      const far = (central ? 1.65 : north ? 2.6 : 3.8) * (0.93 + rnd() * 0.14);
      const vx = Math.sin(angle) * far / flight(up), vz = Math.cos(angle) * far / flight(up);
      const source = [x, level + 0.9, z];
      add(source, [vx, up, vz], flight(up), [0, -G, 0], [KIND.STREAM, central ? 0.021 : 0.009, 0.24, 0.52], wet.length);
      for (let j = 0; j < (central ? 140 : 72); j++) {
        const v = up * (0.84 + rnd() * 0.2);
        add(source, [vx + (rnd() - 0.5) * 0.73, v, vz + (rnd() - 0.5) * 0.73], flight(v),
          [0, -G, 0], [KIND.DROP, bead(), 0.16 + 0.12 * rnd(), 0.86], wet.length);
      }
      add([x + vx * flight(up), level + 0.012, z + vz * flight(up)], [0, 0, 0], 1,
        [0, 0, 0], [KIND.FOAM, 0.61, 0, 0.74], wet.length);
    }
    parts.flat().forEach(write => write());
    return { x, z, start, end: index.length };
  });

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(from, 3));
  g.setAttribute('aSpeed', new THREE.Float32BufferAttribute(speed, 4));
  g.setAttribute('aPull', new THREE.Float32BufferAttribute(pull, 4));
  g.setAttribute('aLook', new THREE.Float32BufferAttribute(look, 4));
  g.setAttribute('aSlot', new THREE.Float32BufferAttribute(self, 1));
  g.setAttribute('aCorner', new THREE.Float32BufferAttribute(corner, 2));
  g.setIndex(index);

  const clock = { value: 0 }, pixel = { value: 0.01 }, gust = { value: 0.4 };
  const resolution = { value: 1 };
  const uHidden = { value: new Float32Array(SLOTS) };
  const running = new THREE.Mesh(g, streamMaterial({ uClock: clock, uPixel: pixel, uResolution: resolution, uGust: gust, uHidden, uNoise: { value: softNoise() } }));
  running.name = 'streams';
  running.frustumCulled = false;
  running.receiveShadow = true;
  running.renderOrder = 3;
  const still = buildSheets(sheets, 48, { uFlow: clock, uGust: gust, uHidden });
  still.mesh.name = 'basins';
  group.add(still.mesh, running);

  return {
    group,
    update: (dt, { x, z, zoom }, hidden) => {
      if (!group.visible) return;
      clock.value = (clock.value + dt) % 3600;
      resolution.value = Math.max(1, window.innerHeight * Math.min(2, window.devicePixelRatio));
      pixel.value = 660 / zoom / resolution.value;
      wet.forEach((r, i) => (uHidden.value[i] = hidden(r) ? 1 : 0));
      const reach = 700 / zoom + 10;
      let first = Infinity, end = 0;
      wet.forEach((r, i) => {
        if (uHidden.value[i] || Math.hypot(r.x - x, r.z - z) > reach) return;
        first = Math.min(first, starts[i]);
        end = starts[i + 1];
      });
      if (Math.hypot(x - 750, z - 137) < reach + 26) {
        first = Math.min(first, starts[wet.length]);
        end = pondEnd;
      }
      if (Math.hypot(x - 663, z - 348) < reach + 6) {
        first = Math.min(first, pondEnd);
        end = portalEnd;
      }
      for (const fan of fans) {
        if (Math.hypot(x - fan.x, z - fan.z) > reach + 6) continue;
        first = Math.min(first, fan.start);
        end = fan.end;
      }
      running.visible = zoom > 1.5 && end > first;
      if (running.visible) g.setDrawRange(first, end - first);
    },
    setRunning: (on) => void (group.visible = on),
    setWind: (wind) => void (gust.value = Math.min(1.2, wind)),
  };
}

function streamMaterial(u: Record<string, THREE.IUniform>): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.16, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  mark(mat, 'G_CLEAN', 'G_NO_SNOW', 'G_GHOST');
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec4 aSpeed, aPull, aLook;
attribute vec2 aCorner;
attribute float aSlot;
uniform vec3 gAir;
uniform float uClock, uPixel, uResolution, uGust, uHidden[ ${SLOTS} ];
varying vec4 vRun, vLook;
varying vec3 vAcross;
vec3 sRight, sNormal;`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `vec3 toEye = vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] );
vec3 toRight = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] );
vec3 spot = position;
float seed = aPull.w, life = aSpeed.w, size = aLook.y, fade = 1.0;
sRight = toRight;
float pixel = projectionMatrix[ 2 ][ 3 ] < 0.0
  ? 2.0 * max( 0.01, dot( cameraPosition - spot, toEye ) ) / ( projectionMatrix[ 1 ][ 1 ] * uResolution )
  : uPixel;
vRun = vec4( aCorner, 0.0, 0.0 );
vec3 pull = aPull.xyz;
pull.xz += gAir.xy * ( aLook.x < 0.5 ? 0.075 : 0.32 );
if ( aLook.x < 0.5 ) {
  // a stream: what left the spout at one moment stays together
  float t = aCorner.y * life, left = uClock - t;
  vec3 v = aSpeed.xyz + pull * t;
  float quick = length( v ), first = length( aSpeed.xyz );
  spot += aSpeed.xyz * t + 0.5 * pull * t * t;
  float sway = t * ( 0.018 + 0.02 * uGust ) * ( 1.0 + 0.12 * first );
  spot += sway * vec3( sin( left * 11.0 + seed * 40.0 ) + 0.6 * sin( left * 23.0 + seed * 9.0 ), 0.0, cos( left * 9.3 + seed * 21.0 ) );
  // Conservation of volume in the clear core, then a widening plume.
  float broken = smoothstep( aLook.z * 0.7, aLook.z + 0.28, aCorner.y );
  size *= clamp( sqrt( ( first + 0.5 ) / ( quick + 0.5 ) ), 0.57, 1.6 ) * ( 1.0 + 1.9 * broken );
  float thin = max( size, pixel * 0.82 );
  fade = min( 1.0, size / thin );
  size = thin * 1.7;
  vec3 side = cross( v / max( quick, 1e-3 ), toEye );
  sRight = length( side ) > 0.05 ? normalize( side ) : toRight;
  spot += sRight * aCorner.x * size;
  vRun = vec4( aCorner.x * 1.7, aCorner.y, left, seed );
} else if ( aLook.x < 1.5 ) {
  spot += size * vec3( aCorner.x, 0.0, aCorner.y );
  vRun = vec4( aCorner, uClock, seed );
} else {
  float turn = uClock / life + seed * 17.0, age = fract( turn ), t = age * life;
  vec3 v = aSpeed.xyz + pull * t;
  spot += aSpeed.xyz * t + 0.5 * pull * t * t;
  fade = smoothstep( aLook.z - 0.12, aLook.z + 0.12, age ) * ( 1.0 - smoothstep( 0.94, 1.0, age ) );
  float thin = max( size, pixel * 0.94 );
  fade *= min( 1.0, size / thin * 1.65 );
  vec2 way = vec2( dot( v, toRight ), dot( v, vec3( viewMatrix[ 0 ][ 1 ], viewMatrix[ 1 ][ 1 ], viewMatrix[ 2 ][ 1 ] ) ) );
  float quick = length( way );
  vec2 along = quick > 0.01 ? way / quick : vec2( 0.0, 1.0 );
  // the eye sees fast drops as short strokes
  vec2 c = along * aCorner.y * ( thin + quick * ( 0.0016 + 0.0028 * seed ) ) + vec2( along.y, - along.x ) * aCorner.x * thin;
  spot += toRight * c.x + vec3( viewMatrix[ 0 ][ 1 ], viewMatrix[ 1 ][ 1 ], viewMatrix[ 2 ][ 1 ] ) * c.y;
}
if ( uHidden[ int( aSlot ) ] > 0.5 ) spot = vec3( 0.0, - 1e4, 0.0 );
vLook = vec4( aLook.x, aLook.z, aLook.w, fade );
vAcross = ( viewMatrix * vec4( sRight, 0.0 ) ).xyz;
vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );`
      )
      .replace('#include <begin_vertex>', 'vec3 transformed = spot;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec4 vRun, vLook;
varying vec3 vAcross;
uniform sampler2D uNoise;
vec3 sBend;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float white = vLook.z;
  if ( vLook.x < 0.5 ) {
    float s = vRun.y, left = vRun.z, seed = vRun.w;
    // the pattern lies along the moment each part left the spout, so it falls with the water
    vec4 fine = texture2D( uNoise, vec2( left * 1.9 + seed, seed * 7.0 + vRun.x * 0.05 ) );
    vec4 broad = texture2D( uNoise, vec2( left * 0.83 + seed * 3.0, seed * 5.0 + vRun.x * 0.02 ) );
    float torn = smoothstep( vLook.y * 0.62, vLook.y + 0.24, s );
    float across = vRun.x - ( broad.g - 0.5 ) * ( 0.33 + 1.3 * torn );
    float edge = max( 0.21, 0.89 + ( fine.r - 0.5 ) * ( 0.51 + 2.3 * torn ) );
    float soft = max( 0.13, fwidth( vRun.x ) * 0.79 );
    float body = 1.0 - smoothstep( edge - soft, edge + soft * 0.36, abs( across ) );
    float round_ = clamp( across / edge, -1.0, 1.0 );
    float glint = smoothstep( 0.51, 0.77, fine.r + 0.13 * round_ );
    // Ropes separate into individual lobes moving with the water. Keep
    // a little backlit haze between them where the spray is densest.
    float ropes = smoothstep( 0.44, 0.66, fine.g * 0.6 + broad.r * 0.4 + 0.085 * sin( 11.0 * across + broad.b * 8.0 ) );
    float clearCore = 0.085 + 0.19 * white + 0.34 * round_ * round_ + 0.21 * glint;
    float spray = ( 0.06 + 0.43 * ropes ) * ( 0.56 + white ) * ( 1.0 - smoothstep( 0.43, 0.96, s ) );
    diffuseColor.a = body * vLook.w * mix( clearCore, spray, torn ) * ( 1.0 - smoothstep( 0.94, 1.0, s ) );
    diffuseColor.rgb = mix( vec3( 0.28, 0.39, 0.41 ), vec3( 0.88, 0.93, 0.95 ), max( glint, torn ) );
    float tilt = clamp( round_ + ( fine.b - 0.5 ) * 1.6, - 0.95, 0.95 );
    sBend = vAcross * tilt + vec3( 0.0, ( fine.a - 0.5 ) * 0.9, sqrt( 1.0 - tilt * tilt ) );
  } else if ( vLook.x < 1.5 ) {
    float r = length( vRun.xy );
    if ( r > 1.0 ) discard;
    vec2 way = vRun.xy / max( r, 1e-3 );
    // bubbles well up in the middle, drift outwards and burst
    float churn = 0.0;
    for ( int i = 0; i < 2; i ++ ) {
      float turn = vRun.z * 0.45 + vRun.w + float( i ) * 0.5, age = fract( turn );
      vec2 at = vRun.xy * ( 1.0 - 0.45 * age ) + vec2( floor( turn ) * 0.37, vRun.w * 5.0 );
      churn += ( texture2D( uNoise, at * 0.9 ).r * 0.45 + texture2D( uNoise, at * 2.3 + 0.4 ).g * 0.55 ) * ( 1.0 - abs( age * 2.0 - 1.0 ) );
    }
    float foam = smoothstep( 0.42, 0.95, churn + 0.36 * exp( - r * r * 16.0 ) - r * 0.45 ) * ( 1.0 - smoothstep( 0.28, 0.86, r ) ) * white;
    // rings run outwards and fade
    float wave = 0.0;
    for ( int i = 0; i < 3; i ++ ) {
      float turn = vRun.z * 0.62 + vRun.w + float( i ) / 3.0, age = fract( turn );
      float off = ( r - 0.08 - age * 0.86 ) / 0.045;
      wave += off * exp( - off * off ) * ( 1.0 - age ) * ( 1.0 - age );
    }
    wave *= 2.0 * ( 1.0 - smoothstep( 0.8, 1.0, r ) );
    vec3 up = ( viewMatrix * vec4( normalize( vec3( - way.x * wave * 0.6, 1.0, - way.y * wave * 0.6 ) ), 0.0 ) ).xyz;
    float crest = max( 0.0, wave ), dip = max( 0.0, - wave );
    diffuseColor.rgb = mix( mix( vec3( 0.04, 0.06, 0.06 ), vec3( 0.75, 0.83, 0.83 ), step( 0.0, wave ) ), vec3( 0.93 ), foam / max( 1e-3, foam + 0.2 * ( crest + dip ) ) );
    diffuseColor.a = clamp( foam * 0.8 + crest * 0.3 + dip * 0.18, 0.0, 0.85 ) * vLook.w;
    sBend = up;
  } else {
    float r = length( vRun.xy );
    if ( r > 1.0 ) discard;
    diffuseColor.rgb = vec3( 0.93, 0.96, 0.97 );
    diffuseColor.a = ( 1.0 - smoothstep( 0.45, 1.0, r ) ) * vLook.w * vLook.z;
    sBend = vec3( vRun.xy * 0.75, sqrt( 1.0 - min( 0.56, r * r * 0.56 ) ) );
  }
  if ( diffuseColor.a < 0.004 ) discard;
}`
      )
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize( sBend );')
      // light also comes through the water from behind
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * ( gHorizon + gZenith ) * gSkyPower * 0.1;
#if NUM_DIR_LIGHTS > 0
  float back = max( 0.0, -dot( normalize( vViewPosition ), directionalLights[ 0 ].direction ) );
  totalEmissiveRadiance += 0.17 * pow( back, 4.0 ) * directionalLights[ 0 ].color * diffuseColor.rgb;
#endif`);
  };
  mat.customProgramCacheKey = () => 'tiny-wien-streams-v2';
  return mat;
}
