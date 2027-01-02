import * as THREE from 'three';
import type { TreeRecord } from '../types';
import { paintCanopy } from './canopy';
import { free } from './free';
import { request } from './programs';
import { G, GRID_CURVE, GRID_TOP, SUN_MOST } from './shading';
import { cutUp } from './slices';

/**
 * Light that never changes, or only with the sun, stored in 3D grids over the map: how much sky each point sees and from where,
 * light bounced off walls and paving, and lamplight. Rays run over a height map of the finished city.
 * The work is cut into slices so that no frame waits for it.
 */

export interface GridLamp {
  x: number;
  y: number;
  z: number;
  color: THREE.ColorRepresentation;
  power: number;
  reach: number;
  /** shines downwards only */
  down?: boolean;
  /** A solid shade cuts the beam off at the lip. */
  shielded?: boolean;
}

const LAYERS = 16;
/** cells in metres */
const FINE = 2;
const COARSE = 4;

const VERT = /* glsl */ `
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;

const COMMON = /* glsl */ `
precision highp float;
precision highp sampler3D;
in vec2 vUv;
layout( location = 0 ) out vec4 result;
uniform sampler2D tGround, tRoof, tWall;
uniform vec4 uBox;
uniform float uLayer;
vec2 at( vec2 xz ) { return ( xz - uBox.xy ) / uBox.zw; }
// the pictures from above have north on top
vec2 seen( vec2 xz ) { vec2 u = at( xz ); return vec2( u.x, 1.0 - u.y ); }
float top( vec2 xz ) { vec2 g = textureLod( tGround, at( xz ), 0.0 ).rg; return max( g.y, g.x + 0.2 ); }
float street( vec2 xz ) { return textureLod( tGround, at( xz ), 0.0 ).r; }
vec3 cell( vec3 w ) { return vec3( at( w.xz ), pow( clamp( ( w.y - street( w.xz ) ) / ${GRID_TOP.toFixed(1)}, 0.0, 1.0 ), ${(1 / GRID_CURVE).toFixed(4)} ) ); }
vec3 centre() {
  vec2 xz = uBox.xy + vUv * uBox.zw;
  return vec3( xz.x, street( xz ) + ${GRID_TOP.toFixed(1)} * pow( ( uLayer + 0.5 ) / ${LAYERS.toFixed(1)}, ${GRID_CURVE.toFixed(4)} ), xz.y );
}
/**
 * Cells inside a wall take the light just outside it, so none seeps through and none goes dark at the edge. They go straight out, in the middle
 * of all ways that are free: neighbours that went out to different sides would leave streaks on the wall beside a lamp.
 */
vec3 outside( vec3 p ) {
  if ( top( p.xz ) <= p.y + 0.15 ) return p;
  for ( int r = 1; r <= 4; r ++ ) {
    vec2 way = vec2( 0.0 ), one = vec2( 0.0 );
    for ( int a = 0; a < 12; a ++ ) {
      float t = float( a ) * 0.5236;
      vec2 o = vec2( cos( t ), sin( t ) );
      if ( top( p.xz + o * float( r ) * 1.3 ) <= p.y + 0.15 ) { way += o; one = o; }
    }
    if ( one == vec2( 0.0 ) ) continue;
    vec2 q = p.xz + ( dot( way, way ) > 0.04 ? normalize( way ) : one ) * float( r ) * 1.3;
    return vec3( top( q ) <= p.y + 0.15 ? q : p.xz + one * float( r ) * 1.3, p.y ).xzy;
  }
  return vec3( p.x, max( p.y, top( p.xz ) + 0.3 ), p.z );
}`;

const SKY = /* glsl */ `${COMMON}
void main() {
  vec3 p = outside( centre() );
  float whole = 0.0;
  vec3 lean = vec3( 0.0 );
  const int N = 20;
  for ( int a = 0; a < N; a ++ ) {
    float t = ( float( a ) + 0.5 ) * 6.28318 / float( N );
    vec2 d = vec2( cos( t ), sin( t ) );
    float rise = 0.0, s = 1.2;
    for ( int k = 0; k < 13; k ++ ) {
      rise = max( rise, ( top( p.xz + d * s ) - p.y ) / s );
      s *= 1.42;
    }
    float h = atan( rise );
    whole += ( 1.0 - sin( h ) ) * 0.5;
    float side = 0.5 * ( 0.785398 - h * 0.5 - sin( 2.0 * h ) * 0.25 );
    lean += vec3( d.x * side, 0.25 * cos( h ) * cos( h ), d.y * side );
  }
  result = vec4( lean / float( N ) * 2.0 + 0.5, whole / float( N ) * 2.0 );
}`;

/** how much of the light falling on a front its paint, panes and dirt throw back together, beside what the clean paint would */
const FRONT = 0.78;

/**
 * One bounce, gathered over the whole sphere; the former result feeds the next one. What comes from a wall in the sun comes from one side:
 * the upper half of a finished grid holds the way the light comes from, as long as it is one-sided.
 */
const BOUNCE = /* glsl */ `${COMMON}
uniform sampler3D tSky, tBefore;
uniform vec3 uSun;
layout( location = 1 ) out vec4 ways;
uniform bool uFromSun;
/** height of the colours in the former result */
uniform float uPart;
/** this one only feeds the next */
uniform bool uRough;
vec3 former( vec3 c ) { vec3 q = textureLod( tBefore, vec3( c.xy, min( c.z, 1.0 - 0.5 / ${LAYERS.toFixed(1)} ) * uPart ), 0.0 ).rgb; return q * q * ( uFromSun ? ${SUN_MOST.toFixed(2)} : 1.0 ); }
float sunlit( vec3 p ) {
  float s = 1.6;
  for ( int k = 0; k < 13; k ++ ) {
    vec3 q = p + uSun * s;
    if ( top( q.xz ) > q.y ) return 0.0;
    s *= 1.42;
  }
  return 1.0;
}
void main() {
  vec3 p = outside( centre() );
  vec3 sum = vec3( 0.0 ), way = vec3( 0.0 );
  float weight = 0.0;
  // cells deep in a house only serve passages, and what feeds the next bounce is averaged once more: a few rays do
  bool buried = p.y > centre().y + 1.0;
  int N = buried ? 12 : uRough ? 24 : 48;
  for ( int i = 0; i < N; i ++ ) {
    float y = 1.0 - ( 2.0 * float( i ) + 1.0 ) / float( N );
    float t = float( i ) * 2.39996;
    vec3 d = vec3( cos( t ) * sqrt( 1.0 - y * y ), y, sin( t ) * sqrt( 1.0 - y * y ) );
    float s = 0.8, before = p.y - 1.0;
    vec3 last = p;
    for ( int k = 0; k < 14; k ++ ) {
      vec3 q = p + d * s;
      float h = top( q.xz );
      if ( h > q.y ) {
        bool wall = h - before > 2.5 && last.y > before + 0.4;
        vec3 n = wall ? - normalize( vec3( d.x, 0.0, d.z ) + 1e-5 ) : vec3( 0.0, 1.0, 0.0 );
        vec3 hit = wall ? mix( last, q, 0.3 ) : vec3( last.x, h + 0.4, last.z );
        vec3 own = wall ? textureLod( tWall, at( q.xz ), 0.0 ).rgb * ${FRONT} : textureLod( tRoof, seen( q.xz ), 1.0 ).rgb;
        vec4 sky = textureLod( tSky, cell( hit + n ), 0.0 );
        float open = clamp( sky.a * 0.5 + dot( n, sky.rgb - 0.5 ), 0.0, 1.0 );
        vec3 e = former( cell( hit + n ) ) * ( 1.0 - open ) / max( 0.2, 1.0 - sky.a * 0.5 );
        if ( uFromSun ) { float facing = dot( n, uSun ); if ( facing > 0.0 && uSun.y > 0.0 ) e += facing * sunlit( hit + n * 0.6 ); }
        else e += vec3( open );
        e *= own;
        sum += e;
        float l = dot( e, vec3( 0.3, 0.6, 0.1 ) );
        way += d * l;
        weight += l;
        break;
      }
      before = h;
      last = q;
      s *= 1.44;
    }
  }
  // deep in a house the light is that above its roof: a passage gets as much through its gates, but not the colour of the copper or tiles
  if ( buried ) sum = vec3( dot( sum, vec3( 0.3, 0.6, 0.1 ) ) );
  // The upper half stores only direction in RGB. Remember where
  // outside() had to move a cell to the roof, for covered passages.
  ways = vec4( way / max( weight, 1e-4 ) * 0.5 + 0.5, buried ? 1.0 : 0.0 );
  // Carry the canopy in the unused sky-bounce alpha, fading above tree level.
  float canopy = uFromSun || uRough ? 0.0 : ( 1.0 - textureLod( tWall, vUv, 0.0 ).a ) * ( 1.0 - smoothstep( 3.0, 14.0, p.y - street( p.xz ) ) );
  result = vec4( sqrt( min( sum / float( N ) / ( uFromSun ? ${SUN_MOST.toFixed(2)} : 1.0 ), 1.0 ) ), canopy );
}`;

const LAMP_VERT = /* glsl */ `
in vec4 iAt;
in vec4 iColor;
uniform vec4 uBox;
flat out vec4 vAt;
flat out vec4 vColor;
out vec2 vUv;
void main() {
  vAt = iAt;
  vColor = iColor;
  vUv = ( iAt.xz + position.xy * iAt.w - uBox.xy ) / uBox.zw;
  gl_Position = vec4( vUv * 2.0 - 1.0, 0.0, 1.0 );
}`;

const LAMP = /* glsl */ `${COMMON}
flat in vec4 vAt;
flat in vec4 vColor;
uniform bool uDirection;
void main() {
  vec3 here = centre();
  // Trilinear sampling reaches the next layer. Keep both samples dark
  // above the metal lip, including on a wall beside a tall street light.
  if ( vColor.a > 1.5 && ( uLayer + 1.5 ) / ${LAYERS.toFixed(1)} > cell( vec3( here.x, vAt.y - .012, here.z ) ).z ) discard;
  vec3 p = outside( here );
  vec3 to = vAt.xyz - p;
  float d = length( to );
  float reach = vAt.w;
  if ( d > reach ) discard;
  float seen = 1.0;
  for ( int k = 1; k < 7; k ++ ) {
    vec3 q = p + to * float( k ) / 7.5;
    seen = min( seen, smoothstep( -2.2, -0.5, q.y - top( q.xz ) ) );
  }
  if ( seen <= 0.0 ) discard;
  vec3 dir = to / max( d, 0.3 );
  float fade = 1.0 - d / reach;
  float l = seen * fade * fade / ( 1.0 + d * d * 0.09 );
  if ( vColor.a > 1.5 ) l *= smoothstep( 0.0, 0.48, dir.y ) * 1.2;
  else if ( vColor.a > 0.0 ) l *= smoothstep( -0.3, 0.35, dir.y ) * 1.2;
  vec3 c = vColor.rgb * l;
  float grey = dot( c, vec3( 0.333 ) );
  result = uDirection ? vec4( dir * grey, grey ) : vec4( c, 1.0 );
}`;

const PACK = /* glsl */ `${COMMON}
uniform sampler3D tLight;
uniform bool uDirection;
void main() {
  vec3 at3 = vec3( vUv, ( uLayer + 0.5 ) / ${LAYERS.toFixed(1)} );
  vec4 l = textureLod( tLight, at3, 0.0 );
  if ( uDirection ) result = vec4( l.rgb / max( 0.001, l.a ) * 0.5 + 0.5, 1.0 );
  else result = vec4( sqrt( min( l.rgb / 6.0, 1.0 ) ), 1.0 );
}`;

const material = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, vertexShader = VERT) =>
  new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });

export interface LightGrid {
  prepareLamps: () => void;
  /** re-bakes the sun's bounce for a new direction (towards the sun) */
  setSun: (dir: THREE.Vector3) => void;
  setLamps: (lamps: GridLamp[]) => void;
  /** more of the city stands: looks at it again; the lamps have to be set anew */
  renew: () => void;
  /** does a share of the waiting work; `all` finishes it; `share`: the part of the time it may keep the graphics card once there is light to begin with */
  step: (dt: number, all?: boolean, share?: number) => void;
  readonly busy: boolean;
}

export interface GridSource {
  /** min x, min z, width, depth */
  box: THREE.Vector4;
  /** what blocks light */
  solid: THREE.Object3D;
  trees: TreeRecord[];
  /** seen from above for its colour only */
  floor: THREE.Object3D;
  ground: (x: number, z: number) => number;
  walls: Array<{ outer: Array<[number, number]>; color: string }>;
  /** leaves the coarse shapes of the whole city visible */
  coarsen: () => void;
}
/** how much of their drawing's brightness lawns and paths have with the scans, see shading.ts */
const LAID: Record<string, THREE.Color> = { G_LAWN: new THREE.Color(0.18, 0.22, 0.18), G_PATH: new THREE.Color(0.62, 0.59, 0.54), G_SOIL: new THREE.Color(0.7, 0.65, 0.58), G_CONCRETE: new THREE.Color(0.75, 0.75, 0.75) };
/** triangles seen from above in one go */
const SHARE = 6e5;

export function createLightGrid(renderer: THREE.WebGLRenderer, scene: THREE.Scene, src: GridSource): LightGrid {
  const { box } = src;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const stage = new THREE.Scene();
  stage.add(quad);

  /** `kind`: what tells how long it takes */
  type Job = (() => void) & { kind?: string };
  const jobs: Job[] = [];
  /** milliseconds of the graphics card per slice: as an M3 Pro takes them, until this one has been measured */
  const cost: Record<string, number> = { above: 4, sky: 3, bounce: 3, lamp: 3, pack: 0.5 };
  const gl = renderer.getContext() as WebGL2RenderingContext, timer = gl.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  let clocked: { query: WebGLQuery; kind: string } | null = null;
  /** does a slice, and takes its time if none is being taken */
  const work = (job: Job) => {
    if (clocked && gl.getQueryParameter(clocked.query, gl.QUERY_RESULT_AVAILABLE)) {
      const { query, kind } = clocked, ms = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
      if (!gl.getParameter(timer!.GPU_DISJOINT_EXT) && ms > 0) cost[kind] += (THREE.MathUtils.clamp(ms, 0.5, 30) - cost[kind]) * 0.3;
      gl.deleteQuery(query);
      clocked = null;
    }
    if (!timer || clocked || !job.kind || gl.getQuery(timer.TIME_ELAPSED_EXT, gl.CURRENT_QUERY)) return job();
    clocked = { query: gl.createQuery()!, kind: job.kind };
    gl.beginQuery(timer.TIME_ELAPSED_EXT, clocked.query);
    job();
    gl.endQuery(timer.TIME_ELAPSED_EXT);
  };
  const quietly = (draw: () => void) => {
    const { autoClear, shadowMap } = renderer;
    const target = renderer.getRenderTarget();
    const waiting = shadowMap.needsUpdate;
    const clear = renderer.getClearColor(new THREE.Color());
    const alpha = renderer.getClearAlpha();
    shadowMap.needsUpdate = false;
    draw();
    shadowMap.needsUpdate = waiting;
    renderer.setRenderTarget(target);
    renderer.setClearColor(clear, alpha);
    renderer.autoClear = autoClear;
  };

  // --- the city seen from straight above: heights and colours -----------------------------------------------------------
  const w = Math.round(box.z);
  const h = Math.round(box.w);
  const above = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 1, 600);
  above.position.set(box.x + w / 2, 400, box.y + h / 2);
  above.up.set(0, 0, -1);
  above.lookAt(box.x + w / 2, 0, box.y + h / 2);
  above.updateMatrixWorld();

  const flat = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false } as const;
  let top: THREE.WebGLRenderTarget | null = null;
  const [rw, rh] = [Math.round(w / 2), Math.round(h / 2)];
  const roof = new THREE.WebGLRenderTarget(rw, rh, { ...flat, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, depthBuffer: false });
  let roofDepth: WebGLRenderbuffer | null = null;
  const heightMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `varying float vY;
void main() {
  vec4 w = vec4( position, 1.0 );
  #ifdef USE_INSTANCING
  w = instanceMatrix * w;
  #endif
  w = modelMatrix * w;
  vY = w.y;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: 'varying float vY;\nvoid main() { gl_FragColor = vec4( vY, 0.0, 0.0, 1.0 ); }',
  });

  const flatVertex = /* glsl */ `uniform mat3 uMap;
varying vec2 vUv;
varying vec3 vTint;
void main() {
  vUv = ( uMap * vec3( uv, 1.0 ) ).xy;
  vTint = vec3( 1.0 );
  #ifdef USE_COLOR
  vTint *= color;
  #endif
  vec4 w = vec4( position, 1.0 );
  #ifdef USE_INSTANCING
  w = instanceMatrix * w;
  #endif
  #ifdef USE_INSTANCING_COLOR
  vTint *= instanceColor;
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * w;
}`;
  const flatFragment = 'uniform sampler2D tMap;\nuniform vec3 uColor;\nvarying vec2 vUv;\nvarying vec3 vTint;\nvoid main() { gl_FragColor = vec4( texture2D( tMap, vUv ).rgb * uColor * vTint, 1.0 ); }';
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  white.needsUpdate = true;
  /** the bare colour of a material; the real ones would each compile a second program just for this picture */
  const flatOf = (m: THREE.Material) => {
    const { color, map, vertexColors, defines, userData } = m as THREE.MeshStandardMaterial;
    map?.updateMatrix();
    // what the shaders make of it later
    const own = (color ?? new THREE.Color(1, 1, 1)).clone(), k = Object.keys(LAID).find((f) => defines && f in defines);
    if (userData.mean) own.multiply(userData.mean as THREE.Color);
    else if (k) own.multiply(LAID[k]);
    return new THREE.ShaderMaterial({ vertexShader: flatVertex, fragmentShader: flatFragment, uniforms: { tMap: { value: map ?? white }, uMap: { value: map?.matrix ?? new THREE.Matrix3() }, uColor: { value: own } }, vertexColors, side: THREE.DoubleSide });
  };

  /** a few meshes at a time, where they stand */
  const tray = new THREE.Scene();
  tray.matrixWorldAutoUpdate = false;
  const flats = new Map<THREE.Material, THREE.Material>();
  const bare = (m: THREE.Material) => {
    if (!flats.has(m)) flats.set(m, flatOf(m));
    return flats.get(m)!;
  };
  const drawAbove = (target: THREE.WebGLRenderTarget, meshes: THREE.Mesh[], first: boolean, last: boolean) => {
    const was = meshes.map((m) => [m.material, m.visible] as const), heights = target === top;
    for (const m of meshes) {
      m.visible = true;
      if (!heights) m.material = Array.isArray(m.material) ? m.material.map(bare) : bare(m.material);
    }
    tray.children = meshes;
    tray.overrideMaterial = heights ? heightMat : null;
    renderer.autoClear = false;
    if (!heights && first) {
      renderer.initRenderTarget(roof);
      roofDepth ??= gl.createRenderbuffer()!;
      gl.bindRenderbuffer(gl.RENDERBUFFER, roofDepth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, rw, rh);
      const fb = (renderer.properties.get(roof) as { __webglFramebuffer: WebGLFramebuffer }).__webglFramebuffer;
      renderer.state.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, roofDepth);
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    }
    renderer.setRenderTarget(target);
    if (first) {
      renderer.setClearColor(0x000000, 1);
      renderer.clear(true, true, false);
      // where nothing stands the ground counts, and that lies below zero down by the canal
      if (heights) gl.clearBufferfv(6144, 0, [-500, 0, 0, 1]);
    }
    roof.texture.generateMipmaps = last;
    renderer.render(tray, above);
    tray.children = [];
    meshes.forEach((m, i) => ([m.material, m.visible] = was[i]));
    if (!last || heights) return;
    if (roofDepth) {
      const fb = (renderer.properties.get(roof) as { __webglFramebuffer: WebGLFramebuffer }).__webglFramebuffer;
      renderer.state.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, null);
      gl.deleteRenderbuffer(roofDepth);
      roofDepth = null;
      renderer.setRenderTarget(null);
    }
    for (const f of flats.values()) f.dispose();
    flats.clear();
  };
  /** Colours and heights of the whole city, tens of millions of triangles: a share at a time. */
  const shot = () => {
    top ??= new THREE.WebGLRenderTarget(w, h, { ...flat, format: THREE.RedFormat, type: THREE.HalfFloatType });
    const shown = new Map<THREE.Object3D, boolean>(), of = (root: THREE.Object3D) => {
      const out: THREE.Mesh[] = [];
      root.traverseVisible((o) => (o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh));
      return out;
    };
    for (const r of [src.solid, src.floor]) r.traverse((o) => shown.set(o, o.visible));
    // the fine ones may be gone again before their turn comes
    src.coarsen();
    const solid = of(src.solid), floor = of(src.floor).filter((m) => !(m as THREE.InstancedMesh).isInstancedMesh);
    for (const [o, v] of shown) o.visible = v;
    // how many instances there are changes with the view: they go first
    const order = (list: THREE.Mesh[]) => list.sort((a, b) => Number(!!(b as THREE.InstancedMesh).isInstancedMesh) - Number(!!(a as THREE.InstancedMesh).isInstancedMesh));
    // dirt and glass let through what is below; the colours of the dirt are numbers for its shader, and looked orange
    const covers = (m: THREE.Mesh) => [m.material].flat().some((k) => !k.transparent || k.depthWrite);
    jobs.unshift(...([[roof, order([...solid, ...floor].filter(covers))], [top, order(solid)]] as const).flatMap(([target, list]) => {
      const parts = list.length ? cutUp(list, SHARE) : [{ meshes: [] }];
      return parts.map(({ meshes }, i) => Object.assign(() => drawAbove(target, meshes, !i, i === parts.length - 1), { kind: 'above' }));
    }));
  };

  const cells = 4;
  const gw = Math.ceil(w / cells) + 1;
  const gh = Math.ceil(h / cells) + 1;
  const relief = new Float32Array(gw * gh);
  // texel centres over the whole box
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) relief[j * gw + i] = src.ground(box.x + ((i + 0.5) / gw) * w, box.y + ((j + 0.5) / gh) * h);
  const half = new Uint16Array(relief.length);
  relief.forEach((v, i) => (half[i] = THREE.DataUtils.toHalfFloat(v)));
  free(relief);
  const ground = new THREE.DataTexture(half, gw, gh, THREE.RedFormat, THREE.HalfFloatType);
  Object.assign(ground, flat);
  ground.needsUpdate = true;
  ground.onUpdate = () => {
    free(half);
    (ground.image as { data: unknown }).data = null;
  };

  // the street and what stands on it, metre by metre in one picture: windows look up in it what is across from them
  const heights = new THREE.WebGLRenderTarget(w, h, { ...flat, format: THREE.RGFormat, type: THREE.HalfFloatType, depthBuffer: false });
  const heightsMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VERT,
    fragmentShader: `in vec2 vUv;
layout( location = 0 ) out vec4 result;
uniform sampler2D tTop, tGround;
void main() { result = vec4( textureLod( tGround, vUv, 0.0 ).r, textureLod( tTop, vec2( vUv.x, 1.0 - vUv.y ), 0.0 ).r, 0.0, 1.0 ); }`,
    uniforms: { tTop: { value: null as THREE.Texture | null }, tGround: { value: ground } },
    depthTest: false,
    depthWrite: false,
  });

  const paint = document.createElement('canvas');
  paint.width = w;
  paint.height = h;
  const ctx = paint.getContext('2d')!;
  ctx.fillStyle = '#cdc8bd';
  ctx.fillRect(0, 0, w, h);
  for (const { outer, color } of src.walls) {
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    outer.forEach(([x, z], i) => ctx[i ? 'lineTo' : 'moveTo'](x - box.x, z - box.y));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  paintCanopy(ctx, src.trees, box.x, box.y);
  const wall = new THREE.CanvasTexture(paint);
  wall.flipY = false;
  wall.colorSpace = THREE.SRGBColorSpace;
  wall.generateMipmaps = false;
  wall.minFilter = THREE.LinearFilter;
  wall.onUpdate = () => { paint.width = paint.height = 0; };

  // --- grids ---------------------------------------------------------------------------------------------------------------
  const grid = (cell: number, type: THREE.TextureDataType = THREE.UnsignedByteType, halves = 1) => {
    const t = new THREE.WebGL3DRenderTarget(Math.round(w / cell), Math.round(h / cell), LAYERS * halves, { depthBuffer: false });
    // three drops texture options for 3D targets
    Object.assign(t.texture, { ...flat, type });
    return t;
  };
  const sky = grid(FINE);
  // colours below, the ways the light comes above
  const twofold = () => grid(COARSE, THREE.UnsignedByteType, 2);
  const skyBounce = twofold();
  const sunBounce: Array<THREE.WebGL3DRenderTarget | null> = [null, null];
  const getSunBounce = (i: number) => (sunBounce[i] ??= twofold());
  const empty3d = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1);
  Object.assign(empty3d, flat);
  empty3d.needsUpdate = true;
  /** for the bounces before the last one, of the sky and of the sun: allocated only while baking */
  let spare: THREE.WebGL3DRenderTarget | null = null;
  const getSpare = () => (spare ??= grid(COARSE));
  const lampLight = grid(FINE);
  const lampDir = grid(FINE);

  const shared = { tGround: { value: heights.texture }, tRoof: { value: roof.texture }, tWall: { value: wall }, uBox: { value: box }, uLayer: { value: 0 } };
  const skyMat = material(SKY, shared);
  const bounceMat = material(BOUNCE, { ...shared, tSky: { value: sky.texture }, tBefore: { value: null }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uFromSun: { value: false }, uRough: { value: false }, uPart: { value: 1 } });
  const lampMat = material(LAMP, { ...shared, uDirection: { value: false } }, LAMP_VERT);
  Object.assign(lampMat, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, side: THREE.DoubleSide });
  const packMat = material(PACK, { ...shared, tLight: { value: null }, uDirection: { value: false } });

  /** a layer of a large map is drawn in strips, so that no frame waits for the graphics card */
  const strips = Math.max(1, Math.round((w * h) / 2.5e6));
  const layers = (kind: string, target: () => THREE.WebGL3DRenderTarget, mat: THREE.ShaderMaterial, set: () => void, what: THREE.Object3D = stage, cut = strips): Job[] =>
    Array.from({ length: LAYERS * cut }, (_, i) => Object.assign(() => {
      const k = Math.floor(i / cut), to = target();
      set();
      shared.uLayer.value = k;
      quad.material = mat;
      renderer.autoClear = false;
      to.scissorTest = cut > 1;
      if (cut > 1) to.scissor.set(0, Math.floor(((i % cut) * to.height) / cut), to.width, Math.ceil(to.height / cut) + 1);
      renderer.setRenderTarget(to, k);
      if (to.depth > LAYERS) {
        // the ways the light comes from go into the upper half in the same go
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, (renderer.properties.get(to.texture) as { __webglTexture: WebGLTexture }).__webglTexture, 0, k + LAYERS);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      }
      renderer.render(what, camera);
      to.scissorTest = false;
    }, { kind }));

  let sunBusy = false;
  let sunSteady = 0;
  let wanted: THREE.Vector3 | null = null;
  const lastSun = new THREE.Vector3();
  let front = 0;
  let fading = 0;

  /** one bounce into a grid, and with it the ways it comes from if that has room for them */
  const bounce = (fromSun: boolean, before: () => THREE.WebGL3DRenderTarget | null, into: () => THREE.WebGL3DRenderTarget): Job[] =>
    layers('bounce', into, bounceMat, () => {
      const u = bounceMat.uniforms, b = before();
      u.tBefore.value = b ? b.texture : empty3d;
      u.uPart.value = b ? LAYERS / b.depth : 1;
      u.uRough.value = into() === spare;
      u.uSun.value.copy(lastSun);
      u.uFromSun.value = fromSun;
    }, stage, 2 * strips);

  const bakeSun = (dir: THREE.Vector3) => {
    sunBusy = true;
    sunSteady = 0;
    lastSun.copy(dir);
    const nextIdx = 1 - front;
    const now = sunBounce[front];
    jobs.push(...bounce(true, () => now, getSpare), ...bounce(true, getSpare, () => getSunBounce(nextIdx)), () => {
      const back = sunBounce[nextIdx]!;
      if (nextIdx === 0) G.gSunBounceA.value = back.texture;
      else G.gSunBounceB.value = back.texture;
      front = nextIdx;
      fading = front ? 1 : -1;
      sunBusy = false;
    });
  };

  const setSun = (dir: THREE.Vector3) => {
    if (dir.angleTo(wanted ?? lastSun) > 0.02) wanted = dir.clone();
    // whatever is still being done hurries as well
    if (wanted && jobs.length && wanted.angleTo(lastSun) > 0.1) jumped = true;
  };

  const lampGeo = new THREE.InstancedBufferGeometry();
  lampGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  lampGeo.setIndex([0, 1, 2, 0, 2, 3]);
  const lampMesh = new THREE.Mesh(lampGeo, lampMat);
  lampMesh.frustumCulled = false;
  const lampStage = new THREE.Scene();
  lampStage.add(lampMesh);

  let baked = false;
  /** milliseconds that may still be spent */
  let due = 0, stepped = 0, jumped = false;
  /** stands in the queue where the sky is done */
  const skied: Job = () => {};
  // The two 3D textures cost 155 MB. Keep the input through daylight, so
  // another visit to dusk can run the usual sliced passes again.
  let latest: GridLamp[] | null = null;
  let unlit: GridLamp[] | null = null;
  let pending = 0, daylight = 0;
  // A night link needs these immediately. In daylight wait for the map.
  let prepared = false;
  const prepareLamps = () => {
    if (prepared) return;
    prepared = true;
    quad.material = packMat;
    request(renderer, stage, camera, roof);
    request(renderer, lampStage, camera, roof);
  };
  const setLamps = (lamps: GridLamp[]) => {
    latest = lamps;
    if (!G.gLampOn.value) {
      unlit = lamps;
      return;
    }
    prepareLamps();
    unlit = null;
    pending++;
    daylight = 0;
    // First load retains the ordinary progressive bake. After disposal, keep
    // both samplers empty until the matching colour and direction are ready.
    if (G.gLampMix.value) {
      G.gLamps.value = lampLight.texture;
      G.gLampDir.value = lampDir.texture;
    }
    const at = new Float32Array(lamps.length * 4);
    const col = new Float32Array(lamps.length * 4);
    const c = new THREE.Color();
    lamps.forEach((l, i) => {
      at.set([l.x, l.y, l.z, l.reach], i * 4);
      c.set(l.color);
      col.set([c.r * l.power, c.g * l.power, c.b * l.power, l.shielded ? 2 : l.down ? 1 : -1], i * 4);
    });
    lampGeo.setAttribute('iAt', new THREE.InstancedBufferAttribute(at, 4));
    lampGeo.setAttribute('iColor', new THREE.InstancedBufferAttribute(col, 4));
    lampGeo.instanceCount = lamps.length;
    // colour first, then the direction with its weight beside it: one after the other they share the memory
    let sum: THREE.WebGL3DRenderTarget;
    const pass = (direction: boolean, into: THREE.WebGL3DRenderTarget): Job[] => [
      ...Array.from({ length: LAYERS }, (_, k) => () => {
        renderer.setClearColor(0x000000, 0);
        renderer.setRenderTarget(sum, k);
        renderer.clear();
      }),
      ...layers('lamp', () => sum, lampMat, () => (lampMat.uniforms.uDirection.value = direction), lampStage, 1),
      ...layers('pack', () => into, packMat, () => {
        packMat.uniforms.tLight.value = sum.texture;
        packMat.uniforms.uDirection.value = direction;
      }, stage, 1),
    ];
    // by night they matter more than what bounces off the houses: only the sky comes first, and nobody waits for the rest
    jobs.splice(jobs.indexOf(skied) + 1, 0, () => (sum = grid(FINE, THREE.HalfFloatType)), ...pass(false, lampLight), ...pass(true, lampDir), () => {
      packMat.uniforms.tLight.value = null;
      sum.dispose();
      if (!--pending) {
        G.gLamps.value = lampLight.texture;
        G.gLampDir.value = lampDir.texture;
      }
      baked = true;
    });
  };

  const look = () => jobs.push(
    shot,
    () => {
      heightsMat.uniforms.tTop.value = top!.texture;
      quad.material = heightsMat;
      renderer.setRenderTarget(heights);
      renderer.render(stage, camera);
      heightsMat.uniforms.tTop.value = null;
      top!.dispose();
      top = null;
      G.gGround.value = heights.texture;
      shared.tGround.value = heights.texture;
    },
    ...layers('sky', () => sky, skyMat, () => {}),
    skied,
    ...bounce(false, () => skyBounce, getSpare),
    ...bounce(false, getSpare, () => skyBounce)
  );
  look();

  G.gBox.value.copy(box);
  G.gGround.value = ground;
  G.gWalls.value = wall;
  G.gSky.value = sky.texture;
  G.gSkyBounce.value = skyBounce.texture;
  G.gSunBounceA.value = null;
  G.gSunBounceB.value = null;

  for (const m of [skyMat, bounceMat, heightsMat]) {
    quad.material = m;
    request(renderer, stage, camera, roof);
  }
  // the four programs of the picture from above, which only live as long as somebody uses them
  const kinds = new THREE.Scene(), box1 = new THREE.BoxGeometry();
  box1.setAttribute('color', new THREE.BufferAttribute(new Float32Array(box1.getAttribute('position').count * 3), 3));
  for (const vertexColors of [false, true]) for (const many of [false, true]) {
    const m = flatOf(new THREE.MeshBasicMaterial({ vertexColors })), o = many ? new THREE.InstancedMesh(box1, m, 1) : new THREE.Mesh(box1, m);
    if (many) (o as THREE.InstancedMesh).setColorAt(0, new THREE.Color());
    kinds.add(o);
  }
  kinds.add(new THREE.Mesh(box1, heightMat));
  request(renderer, kinds, camera, roof);

  return {
    setSun,
    prepareLamps,
    setLamps,
    renew() {
      look();
      wanted ??= lastSun.clone();
    },
    get busy() {
      return jobs.length > 0 || !!wanted;
    },
    step(dt, all = false, share = 0.5) {
      const now = performance.now();
      if (G.gLampOn.value) daylight = 0;
      else if (latest && !pending && G.gLamps.value) {
        // Do not churn storage when dragging the clock across twilight.
        daylight ||= now;
        if (now - daylight >= 2500) {
          G.gLamps.value = G.gLampDir.value = null;
          G.gLampMix.value = 0;
          lampLight.dispose();
          lampDir.dispose();
          unlit = latest;
        }
      }
      if (unlit && G.gLampOn.value) {
        jumped = true;
        setLamps(unlit);
      }
      if (!jobs.length && !sunBusy && wanted) {
        const dir = wanted;
        wanted = null;
        // after a jump of the clock the light is waited for, while the hours pass by nobody notices
        jumped = dir.angleTo(lastSun) > 0.1;
        bakeSun(dir);
      }
      if (jobs.length)
        quietly(() => {
          if (all) while (jobs.length) work(jobs.shift()!);
          else {
            // What a slice takes beyond its frame's share is made up for in the next ones. The first light is wanted soon, but not at the price of a frame
            due = Math.min(due, 0) + Math.min(now - stepped, 100) * (jumped ? Math.max(share, 0.55) : baked ? share : Math.max(share, 0.35));
            while (jobs.length && due > 0) {
              due -= cost[jobs[0].kind ?? ''] ?? 4;
              work(jobs.shift()!);
            }
          }
        });
      stepped = now;
      if (all && wanted) this.step(dt, true);
      if (!jobs.length && !wanted) {
        baked = true;
        if (spare) {
          spare.dispose();
          spare = null;
        }
      }
      if (G.gLamps.value && G.gLampMix.value < 1) G.gLampMix.value = all ? 1 : Math.min(1, G.gLampMix.value + dt * 4);
      if (fading) {
        G.gSunMix.value = THREE.MathUtils.clamp(G.gSunMix.value + fading * (all ? 1 : dt * 4), 0, 1);
        if (G.gSunMix.value === (fading > 0 ? 1 : 0)) fading = 0;
        sunSteady = 0;
      } else if (!sunBusy && !wanted && sunBounce[1 - front]) {
        // Release the inactive 38.7 MB 3D sun-bounce grid once the crossfade has settled.
        sunSteady ||= now;
        if (now - sunSteady >= 4000) {
          const backIdx = 1 - front;
          if (backIdx === 0) G.gSunBounceA.value = null;
          else G.gSunBounceB.value = null;
          if (bounceMat.uniforms.tBefore.value === sunBounce[backIdx]!.texture) bounceMat.uniforms.tBefore.value = null;
          sunBounce[backIdx]!.dispose();
          sunBounce[backIdx] = null;
          sunSteady = 0;
        }
      }
      if (baked && G.gOn.value < 1) G.gOn.value = all ? 1 : Math.min(1, G.gOn.value + dt * 1.5);
    },
  };
}
