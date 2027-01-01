import { maybeGunzip, need } from '../../need';
import * as THREE from 'three';
import { mark } from '../../render/shading';
import { bodyClock, lampShade, SKELETON, type Kind, type Shapes } from './bodyMesh';

/**
 * Two breeds of dogs with several coats, made out of real models by scripts/bake_dogs.py. The feet come from the same steps as those of people, two that
 * stand for the pairs of paws across from each other; shoulder, elbow and wrist, hip, stifle and hock follow, each breed with its own.
 */

type P2 = [along: number, up: number];
interface Lod { corners: number; indices: number; at: number; uv: number; nor: number; limb: number; index: number }
interface Breed { name: string; fore: P2[]; hind: P2[]; wide: [number, number]; neck: P2[]; tail: P2[] | null; lods: Lod[] }
export interface Dogs { breed: string; collar: P2; shapes: Shapes; kind: Kind; /** height the length of a step goes by */ hip: number }

let kennel: Dogs[] = [];
export const breeds = (): readonly Dogs[] => kennel;

const POSE = /* glsl */ `
attribute vec4 aLimb;
uniform vec2 uFore[ 4 ], uHind[ 4 ];
uniform vec2 uWide;
uniform vec4 uNeck, uTail;
/** turns b into the direction of a: a rotation as a complex number */
vec2 dTurn( vec2 a, vec2 b ) { return normalize( vec2( dot( a, b ), a.y * b.x - a.x * b.y ) ); }
vec2 dBy( vec2 r, vec2 v ) { return vec2( v.x * r.x - v.y * r.y, v.x * r.y + v.y * r.x ); }
void dPose( inout vec3 p, inout vec3 n ) {
  bState();
  if ( bPlace.w == 0.0 ) { p = vec3( 0.0, -1e4, 0.0 ); return; }
  float leg = floor( aLimb.x + 0.5 ), u = aLimb.y / 85.0, head = aLimb.z / 255.0, tail = aLimb.w / 255.0;
  bool front = leg < 1.5, right = leg == 1.0 || leg == 3.0;
  float hip = uFore[ 0 ].y;
  // how far the pairs of paws are apart, and so how far into a step it is
  float open = clamp( ( bFootL.y - bFootR.y ) / hip, -1.0, 1.0 );
  float sink = hip * 0.05 * open * open + hip * 0.012;

  if ( u > 0.0 ) {
    vec4 foot = right == front ? bFootL : bFootR;
    float yaw = right == front ? bArmL.w : bArmR.w;
    vec2 J0 = front ? uFore[ 0 ] : uHind[ 0 ], J1 = front ? uFore[ 1 ] : uHind[ 1 ], J2 = front ? uFore[ 2 ] : uHind[ 2 ], J3 = front ? uFore[ 3 ] : uHind[ 3 ];
    float x = ( front ? uWide.x : uWide.y ) * ( right ? 1.0 : - 1.0 );
    vec2 off = foot.xy + vec2( cos( yaw ) * x + sin( yaw ) * J3.x - x, cos( yaw ) * J3.x - sin( yaw ) * x - J3.x );
    float air = clamp( foot.z / ( 0.05 * hip ), 0.0, 1.0 );
    // the paw rolls over its toes and is tucked in while it swings
    float roll = ( front ? 0.55 * foot.w + 0.95 * air : 0.45 * foot.w + 0.45 * air );
    vec2 F = J3 + vec2( off.y, foot.z * 1.5 ), r3 = vec2( cos( roll ), - sin( roll ) );
    vec2 A = F + dBy( r3, J2 - J3 ), H = J0 - vec2( - 0.05 * off.y, sink );
    vec2 d = A - H, a = J1 - J0, b = J2 - J1;
    float l1 = length( a ), l2 = length( b ), r = length( d ), most = ( l1 + l2 ) * 0.997, stretch = max( 1.0, r / most );
    l1 *= stretch; l2 *= stretch;
    float c = clamp( ( l1 * l1 + r * r - l2 * l2 ) / ( 2.0 * l1 * r ), -1.0, 1.0 );
    float side = sign( ( J2 - J0 ).x * a.y - ( J2 - J0 ).y * a.x );
    vec2 K = H + dBy( vec2( c, side * sqrt( 1.0 - c * c ) ), d / r ) * l1;
    vec2 r1 = dTurn( K - H, a ), r2 = dTurn( A - K, b );
    vec2 q = p.zy, m = n.zy;
    vec2 at0 = q - vec2( 0.0, sink ), at1 = H + dBy( r1, q - J0 ) , at2 = K + dBy( r2, q - J1 ), at3 = A + dBy( r3, q - J2 );
    vec2 to, tn;
    if ( u < 1.0 ) { to = mix( at0, at1, u ); tn = mix( m, dBy( r1, m ), u ); }
    else if ( u < 2.0 ) { to = mix( at1, at2, u - 1.0 ); tn = mix( dBy( r1, m ), dBy( r2, m ), u - 1.0 ); }
    else { to = mix( at2, at3, u - 2.0 ); tn = mix( dBy( r2, m ), dBy( r3, m ), u - 2.0 ); }
    p = vec3( p.x + off.x * smoothstep( 0.0, 3.0, u ), to.y, to.x );
    n = vec3( n.x, tn.y, tn.x );
  } else p.y -= sink;
  // the spine gives a little to each side, shoulders against hips
  p.x += 0.02 * open * p.z * ( 1.0 - min( 1.0, u * 0.5 ) );

  if ( tail > 0.0 ) {
    float seed = float( iLookA.x & 255u ), t = uNow * ( 7.0 + mod( seed, 5.0 ) ) + seed;
    float w = ( sin( t ) * 0.42 + sin( t * 0.31 ) * 0.2 ) * tail, l = 0.28 * tail;
    vec3 o = vec3( 0.0, uTail.y - sink, uTail.x );
    mat3 m = mat3( cos( w ), 0.0, - sin( w ), 0.0, 1.0, 0.0, sin( w ), 0.0, cos( w ) ) * mat3( 1.0, 0.0, 0.0, 0.0, cos( l ), sin( l ), 0.0, - sin( l ), cos( l ) );
    p = o + m * ( p - o );
    n = m * n;
  }
  if ( head > 0.0 ) {
    // half of it in the neck, bent all along, and half where the skull sits on it
    for ( int k = 0; k < 2; k ++ ) {
      float w = k == 0 ? smoothstep( 0.5, 0.98, head ) : smoothstep( 0.0, 0.8, head );
      float y = bTurn.z * 0.42 * w, l = bTurn.w * 0.45 * w + ( k == 1 ? 0.04 * open * open * w : 0.0 );
      vec3 o = k == 0 ? vec3( 0.0, uNeck.w - sink, uNeck.z ) : vec3( 0.0, uNeck.y - sink, uNeck.x );
      mat3 m = mat3( cos( y ), 0.0, - sin( y ), 0.0, 1.0, 0.0, sin( y ), 0.0, cos( y ) ) * mat3( 1.0, 0.0, 0.0, 0.0, cos( l ), sin( l ), 0.0, - sin( l ), cos( l ) );
      p = o + m * ( p - o );
      n = m * n;
    }
  }
  mat3 turn = mat3( bTurn.y, 0.0, - bTurn.x, 0.0, 1.0, 0.0, bTurn.x, 0.0, bTurn.y );
  p = bPlace.xyz + turn * p * bPlace.w;
  n = turn * n;
}
`;

function kind(b: Breed, coat: THREE.Texture): Kind {
  const list = (j: P2[]) => ({ value: j.map(([x, y]) => new THREE.Vector2(x, y)) });
  const line = (j: P2[] | null) => ({ value: j ? new THREE.Vector4(...j[0], ...j[1]) : new THREE.Vector4() });
  const own = { uNow: bodyClock, uFore: list(b.fore), uHind: list(b.hind), uWide: { value: new THREE.Vector2(...b.wide) }, uNeck: line(b.neck), uTail: line(b.tail) };
  const m = new THREE.MeshStandardMaterial({ map: coat, roughness: 0.78, metalness: 0 });
  mark(m, 'G_CLEAN', 'G_NO_SNOW');
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${SKELETON}${POSE}varying vec3 vDog;\nvarying vec3 vCollar;`)
      .replace('#include <beginnormal_vertex>', 'vec3 bP = position, objectNormal = normal;\ndPose( bP, objectNormal );\nvDog = vec3( bBody.w, aLimb.y > 0.5 ? 0.0 : aLimb.z / 255.0, float( iLookA.x & 7u ) );\nvCollar = vec3( float( ( iLookB.x >> 16 ) & 255u ), float( ( iLookB.x >> 8 ) & 255u ), float( iLookB.x & 255u ) ) / 255.0;\nvCollar *= vCollar;')
      .replace('#include <begin_vertex>', 'vec3 transformed = bP;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDog;\nvarying vec3 vCollar;')
      .replace('#include <color_fragment>', 'if ( vDog.x > 0.0 && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) < vDog.x ) discard;\n{ float l = dot( diffuseColor.rgb, vec3( 0.3, 0.6, 0.1 ) ); // as photographed; nearly black; sandy; a warmer brown\n  if ( vDog.z > 6.5 ) diffuseColor.rgb = vec3( 0.95, 0.9, 0.86 ) * ( l * 0.3 + 0.004 ); else if ( vDog.z > 5.5 ) diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.86, 0.66, 0.44 ) * ( 0.12 + l * 0.9 ), 0.7 ); else if ( vDog.z > 4.5 ) diffuseColor.rgb *= vec3( 1.1, 0.82, 0.66 ); }\n{ float w = max( fwidth( vDog.y ), 1e-4 ), k = smoothstep( 0.42 - w, 0.42 + w, vDog.y ) * smoothstep( 0.52 + w, 0.52 - w, vDog.y ); diffuseColor.rgb = mix( diffuseColor.rgb, vCollar, k ); }');
  };
  m.customProgramCacheKey = () => 'tiny-wien-dog';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${SKELETON}${POSE}`)
      .replace('#include <begin_vertex>', 'vec3 transformed = position, bN = vec3( 0.0, 1.0, 0.0 );\ndPose( transformed, bN );');
  };
  depth.customProgramCacheKey = () => 'tiny-wien-dog-depth';
  return { material: m, depth, shade: lampShade('dogs', SKELETON + POSE, 'dPose( p, n );', own) };
}

/** Sample dog materials for early shader compilation before dogs.bin arrives. */
export function dogSample(coat: THREE.Texture): { material: THREE.Material; depth: THREE.Material } {
  const z: P2[] = [[0, 0], [0, 0], [0, 0], [0, 0]];
  const { material, depth } = kind({ name: '', fore: z, hind: z, wide: [0, 0], neck: [[0, 0], [0, 0]], tail: null, lods: [] }, coat);
  return { material, depth };
}

/** To be called before the crowd is built; without the file nobody has a dog. */
export async function loadDogs(base: string): Promise<void> {
  try {
    const [data, coat] = await Promise.all([need(`${base}dogs.bin`, (r) => r.arrayBuffer().then(maybeGunzip)), need(`${base}dogs.jpg`, async (r) => new THREE.Texture(await createImageBitmap(await r.blob())))]);
    coat.onUpdate = () => (coat.image as ImageBitmap).close();
    coat.colorSpace = THREE.SRGBColorSpace;
    coat.flipY = false;
    coat.needsUpdate = true;
    coat.anisotropy = 4;
    const n = new Uint32Array(data, 0, 1)[0], all = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, n))) as Breed[], from = 4 + n;
    kennel = all.map((b) => {
      const [near, mid, far] = b.lods.map((l) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(data, from + l.at, l.corners * 3), (v) => v / 30000), 3));
        g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(new Int8Array(data, from + l.nor, l.corners * 3), (v) => v / 127), 3));
        g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(data, from + l.uv, l.corners * 2), 2, true));
        g.setAttribute('aLimb', new THREE.BufferAttribute(new Uint8Array(data, from + l.limb, l.corners * 4), 4));
        g.setIndex(new THREE.BufferAttribute(new Uint16Array(data, from + l.index, l.indices), 1));
        return g;
      });
      const [base, head] = b.neck;
      const collar: P2 = [base[0] + .32 * (head[0] - base[0]), base[1] + .32 * (head[1] - base[1])];
      return { breed: b.name, collar, shapes: { near, mid, far }, kind: kind(b, coat), hip: b.fore[0][1] };
    });
  } catch (e) {
    console.error('the dogs stay at home', e);
  }
}
