import * as THREE from 'three';

/**
 * The shade in corners, under sills and cornices, beneath cars and round the feet of all that stands on the ground: how much of the sky
 * the surroundings within a man's height hide, worked out from the depths of the picture itself. The light grid knows nothing that small.
 * After Jimenez et al., Practical Realtime Strategies for Accurate Indirect Occlusion; at half the size of the picture.
 */

/** how far things shade each other, in metres */
const REACH = 1.7;

const vertexShader = 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }';

const COMMON = /* glsl */ `
precision highp float;
precision highp int;
uniform highp sampler2D tDepth;
/** pixels of the scene, and how many of them make one here */
uniform vec2 uSize;
uniform int uStep;
/** half the view: per metre of distance on foot, in metres on the map; near and far end, 0 on the map */
uniform vec2 uLens, uEnds;
float away( float d ) { return uEnds.x > 0.0 ? uEnds.x * uEnds.y / ( uEnds.y - d * ( uEnds.y - uEnds.x ) ) : d * 4000.0 - 2220.0; }
vec3 place( ivec2 p, float d ) {
  vec2 q = ( ( vec2( p ) + 0.5 ) / uSize * 2.0 - 1.0 ) * uLens;
  float z = away( d );
  return uEnds.x > 0.0 ? vec3( q * z, - z ) : vec3( q, - z );
}
`;

const NOOKS = /* glsl */ `${COMMON}
layout( location = 0 ) out highp vec4 outNook;
uniform sampler2D tNormal;
const float PI = 3.14159265;
void main() {
  ivec2 here = ivec2( gl_FragCoord.xy ), iSize = ivec2( uSize ), p = min( here * uStep + uStep / 2, iSize - 1 );
  float d = texelFetch( tDepth, p, 0 ).r;
  if ( d >= 0.99999 ) { outNook = vec4( 1.0, 1e4, 0.0, 1.0 ); return; }
  bool foot = uEnds.x > 0.0;
  float endNum = uEnds.x * uEnds.y, endDen = uEnds.y - uEnds.x;
  vec2 invSize2 = 2.0 / uSize;
  vec3 P = place( p, d ), N = normalize( texelFetch( tNormal, p, 0 ).rgb * 2.0 - 1.0 );
  vec3 V = foot ? normalize( - P ) : vec3( 0.0, 0.0, 1.0 );
  if ( dot( N, V ) < 0.02 ) N = normalize( N + V * ( 0.03 - dot( N, V ) ) );
  float reach = ${REACH.toFixed(2)} * uSize.y * 0.5 / uLens.y / ( foot ? - P.z : 1.0 );
  float far = foot ? - P.z : 0.0;
  if ( reach < 2.5 * float( uStep ) ) { outNook = vec4( 1.0, - P.z, 0.0, 1.0 ); return; }
  // close by it would take too many steps to go the whole way
  reach = min( reach, uSize.y * 0.2 );
  // every pixel of a block of sixteen looks another way
  // and any four in a row look well round, or thin edges would be dotted
  ivec2 b = here & 3;
  float turn = ( float( ( ( b.x + b.y ) & 3 ) * 4 + b.y ) + 0.5 ) / 16.0, begin = ( float( ( b.x + 3 * b.y + ( b.y >> 1 ) ) & 3 ) + 0.5 ) * 0.25;
  vec3 lift = N * ( 0.004 + 0.0012 * far );
  P += lift;
  float open = 0.0;
  float a0 = turn * PI * 0.5;
  vec2 dir0 = vec2( cos( a0 ), sin( a0 ) );
  float stepF = float( uStep );
  for ( int i = 0; i < 2; i ++ ) {
    vec2 dir = i == 0 ? dir0 : vec2( - dir0.y, dir0.x );
    vec3 along = vec3( dir, 0.0 ), flat_ = along - V * dot( along, V ), axis = normalize( cross( flat_, V ) );
    vec3 pn = N - axis * dot( N, axis );
    float len = max( length( pn ), 1e-4 ), cosN = clamp( dot( pn, V ) / len, - 1.0, 1.0 ), n = ( dot( flat_, pn ) < 0.0 ? - 1.0 : 1.0 ) * acos( cosN );
    float sinN = sin( n );
    for ( int side = 0; side < 2; side ++ ) {
      float s = side == 0 ? 1.0 : - 1.0, low = - s * sinN, high = low;
      for ( int j = 0; j < 5; j ++ ) {
        float t = ( float( j ) + begin ) * 0.2;
        // Reserve the innermost tap for the contact between two surfaces.
        // At 10 m the full normal bias alone would skip a 16 mm recess.
        bool contact = j == 0 && foot;
        float offset = contact ? stepF * ( 0.5 + 0.4 * begin ) : stepF * 1.2 + reach * t * t;
        ivec2 q = p + ivec2( floor( dir * s * offset + 0.5 ) );
        if ( any( lessThan( q, ivec2( 0 ) ) ) || any( greaterThanEqual( q, iSize ) ) ) break;
        float qd = texelFetch( tDepth, q, 0 ).r;
        vec2 qq = ( ( vec2( q ) + 0.5 ) * invSize2 - 1.0 ) * uLens;
        float qz = foot ? endNum / ( uEnds.y - qd * endDen ) : qd * 4000.0 - 2220.0;
        vec3 to = ( foot ? vec3( qq * qz, - qz ) : vec3( qq, - qz ) ) - P;
        if ( contact ) to += 0.65 * lift;
        float l2 = dot( to, to );
        float invL = inversesqrt( max( l2, 1e-8 ) );
        float l = l2 * invL;
        // what is far in front of the place, as a lamp post before a house, hides nothing from it
        high = max( high, mix( low, dot( to, V ) * invL, 1.0 - smoothstep( ${(REACH * 0.35).toFixed(2)}, ${REACH.toFixed(2)}, l ) ) );
      }
      float h = s * acos( clamp( high, - 1.0, 1.0 ) );
      h = n + clamp( h - n, - PI * 0.5, PI * 0.5 );
      open += len * ( cosN + 2.0 * h * sinN - cos( 2.0 * h - n ) ) * 0.25;
    }
  }
  outNook = vec4( clamp( open * 0.5, 0.0, 1.0 ), - P.z, 0.0, 1.0 );
}`;

/** Evens out the sixteen ways, not across edges. */
const EVEN = /* glsl */ `
precision highp float;
layout( location = 0 ) out highp vec4 outNook;
uniform highp sampler2D tNook;
uniform vec2 uEnds;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy ), last = textureSize( tNook, 0 ) - 1;
  vec2 mine = texelFetch( tNook, at, 0 ).rg;
  bool foot = uEnds.x > 0.0;
  // the ground runs away from the eye by this much from one pixel to the next
  float slope = max( abs( texelFetch( tNook, min( at + ivec2( 0, 1 ), last ), 0 ).g - mine.g ), abs( texelFetch( tNook, max( at - ivec2( 0, 1 ), ivec2( 0 ) ), 0 ).g - mine.g ) );
  float invGive = 1.0 / ( min( slope, foot ? 0.06 * mine.g : 2.0 ) * 2.5 + 0.08 + ( foot ? 0.004 * mine.g : 0.2 ) );
  float sum = 0.0, all = 0.0;
  for ( int y = - 2; y < 2; y ++ ) for ( int x = - 2; x < 2; x ++ ) {
    vec2 o = texelFetch( tNook, clamp( at + ivec2( x, y ), ivec2( 0 ), last ), 0 ).rg;
    float w = max( 0.0, 1.0 - abs( o.g - mine.g ) * invGive );
    sum += o.r * w;
    all += w;
  }
  outNook = vec4( all > 0.0 ? sum / all : mine.r, mine.g, 0.0, 1.0 );
}`;

/** For the pass over the picture: how open to the sky a place is, from the four nearest places it was worked out for. */
export const NOOK_AT = /* glsl */ `
uniform highp sampler2D tNook;
/** 0 where nothing was worked out */
uniform float uNook;
/** \`q\`: place in the picture, 0..1; \`far\`: metres away, as in the nooks */
float nookAt( vec2 q, float far, float give ) {
  if ( uNook <= 0.0 ) return 1.0;
  vec2 size = vec2( textureSize( tNook, 0 ) ), p = q * size - 0.5, f = fract( p );
  ivec2 i = ivec2( floor( p ) );
  float sum = 0.0, all = 0.0;
  for ( int k = 0; k < 4; k ++ ) {
    ivec2 o = ivec2( k & 1, k >> 1 );
    vec2 n = texelFetch( tNook, clamp( i + o, ivec2( 0 ), ivec2( size ) - 1 ), 0 ).rg, m = mix( 1.0 - f, f, vec2( o ) );
    float w = m.x * m.y / ( give + abs( n.g - far ) );
    sum += n.r * w;
    all += w;
  }
  float open = sum / max( all, 1e-6 );
  // light thrown back within the nook itself, for walls and paving of a middling brightness
  return max( open, ( ( open * 0.484 - 1.276 ) * open + 1.792 ) * open );
}
`;

export class Nooks {
  private readonly raw = Nooks.target();
  private readonly target = Nooks.target();
  private readonly shared = {
    tDepth: { value: null as THREE.Texture | null },
    uSize: { value: new THREE.Vector2(1, 1) },
    uStep: { value: 2 },
    uLens: { value: new THREE.Vector2(1, 1) },
    uEnds: { value: new THREE.Vector2() },
  };
  private readonly nookMat = Nooks.material(NOOKS, { ...this.shared, tNormal: { value: null } });
  private readonly evenMat = Nooks.material(EVEN, { tNook: { value: this.raw.texture }, uEnds: this.shared.uEnds });
  /** what the last pass reads */
  readonly uniforms = { tNook: { value: this.target.texture }, uNook: { value: 0 } };

  private static target() {
    return new THREE.WebGLRenderTarget(1, 1, { format: THREE.RGFormat, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false });
  }
  private static material(fragmentShader: string, uniforms: Record<string, THREE.IUniform>) {
    return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  }

  get passes() {
    return [[this.nookMat, this.raw], [this.evenMat, this.target]] as const;
  }

  resize(scene: THREE.WebGLRenderTarget, w: number, h: number, samples: number): void {
    const [a, b] = [Math.ceil(w / 2), Math.ceil(h / 2)];
    for (const t of [this.raw, this.target]) t.setSize(a, b);
    this.shared.tDepth.value = scene.depthTexture;
    this.nookMat.uniforms.tNormal.value = scene.textures[1];
    this.shared.uSize.value.set(w * samples, h * samples);
    this.shared.uStep.value = 2 * samples;
  }

  /** `lens`: half the view one metre off on foot, in metres on the map; `ends`: near and far end on foot */
  view(lens: [number, number], ends: [number, number] | null): void {
    this.shared.uLens.value.set(...lens);
    this.shared.uEnds.value.set(...(ends ?? [0, 0]));
    // from high above nothing of it is left to see
    const pixels = (REACH * this.shared.uSize.value.y) / 2 / lens[1] / this.shared.uStep.value;
    this.uniforms.uNook.value = ends || pixels > 2.5 ? 1 : 0;
  }

  draw(pass: (mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget) => void): void {
    if (this.uniforms.uNook.value) for (const [mat, target] of this.passes) pass(mat, target);
  }
}
