import { TWILIGHT } from './twilight';
import * as THREE from 'three';
import { drift } from './breeze';
import { cumulus, FOLD } from './cumulus';

/** The sky as it is seen from the street: haze above the roofs, sun and its glow, drifting clouds, moon and stars at night. */
export const heaven = () =>
  new THREE.ShaderMaterial({
    depthFunc: THREE.EqualDepth,
    depthWrite: false,
    toneMapped: false,
    glslVersion: THREE.GLSL3,
    uniforms: {
      uWorld: { value: new THREE.Matrix4() },
      uEye: { value: new THREE.Vector3() },
      uTowards: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color() },
      gZenith: { value: new THREE.Color() },
      gHorizon: { value: new THREE.Color() },
      uPower: { value: 1 },
      gDrift: drift,
      uTime: { value: 0 },
      /** 0 clear .. 1 overcast */
      uCover: { value: 0.4 },
      uNight: { value: 0 },
      twilight: { value: 0 },
      ...cumulus,
    },
    vertexShader: /* glsl */ `
out vec2 vAt;
void main() { vAt = position.xy; gl_Position = vec4( position.xy, 1.0, 1.0 ); }`,
    fragmentShader: /* glsl */ `
layout( location = 0 ) out highp vec4 outColor;
layout( location = 1 ) out highp vec4 outNormal;
in vec2 vAt;
uniform mat4 uWorld;
uniform vec3 uEye, uTowards, uSunColor, gZenith, gHorizon;
uniform vec2 gDrift;
uniform float uPower, uTime, uCover, uNight, uHeapsHere, twilight;
uniform sampler2D uHeaps;
uniform vec2 uHeapsGone;
${FOLD}
${TWILIGHT}
float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float noise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
  return mix( mix( hash( i ), hash( i + vec2( 1, 0 ) ), f.x ), mix( hash( i + vec2( 0, 1 ) ), hash( i + vec2( 1, 1 ) ), f.x ), f.y );
}
float heap( vec2 p ) {
  float s = 0.0, a = 0.5;
  for ( int i = 0; i < 6; i ++ ) { s += a * noise( p ); p = mat2( 0.8, 0.6, - 0.6, 0.8 ) * p * 2.07 + 3.1; a *= 0.5; }
  return s;
}
/** Strands of thin ice high above the heaps, out of Neural Clouds (Kyle McDonald, MIT licence) */
float cirrus( vec3 d ) {
  vec2 p = mat2( 0.93, 0.37, - 0.37, 0.93 ) * d.xz / ( 0.12 + max( 0.0, d.y ) ) * vec2( 1.48, 4.8 ), wind = -mat2( 0.93, 0.37, -0.37, 0.93 ) * gDrift * vec2( 0.005, 0.016 );
  p += vec2( 1.12, 1.47 ) * noise( 0.68 * p + wind ) + 0.38 * noise( 1.43 * p );
  float f = noise( p );
  p.x *= 0.62;
  f += 0.47 * noise( p * 3.15 + wind ) + 0.26 * noise( p * 7.8 ) + 0.15 * noise( p * 16.0 ) + 0.085 * noise( p * 32.0 );
  return smoothstep( 1.038, 1.75, f ) * smoothstep( 0.012, 0.24, d.y );
}
/** the painted sky, smoother than a card reads it */
vec4 heaps( vec2 uv ) {
  vec2 n = vec2( textureSize( uHeaps, 0 ) ), p = uv * n - 0.5, i = floor( p ), f = p - i;
  vec2 a = f * ( - 0.5 + f * ( 1.0 - 0.5 * f ) ), b = 1.0 + f * f * ( - 2.5 + 1.5 * f ), c = f * ( 0.5 + f * ( 2.0 - 1.5 * f ) ), d = f * f * ( - 0.5 + 0.5 * f ), m = b + c;
  vec2 u0 = ( i - 0.5 ) / n, u1 = ( i + 0.5 + c / m ) / n, u2 = ( i + 2.5 ) / n;
  vec4 s = textureLod( uHeaps, u1, 0.0 ) * m.x * m.y + textureLod( uHeaps, vec2( u0.x, u1.y ), 0.0 ) * a.x * m.y + textureLod( uHeaps, vec2( u2.x, u1.y ), 0.0 ) * d.x * m.y + textureLod( uHeaps, vec2( u1.x, u0.y ), 0.0 ) * m.x * a.y + textureLod( uHeaps, vec2( u1.x, u2.y ), 0.0 ) * m.x * d.y;
  return clamp( s / ( m.x * m.y + ( a.x + d.x ) * m.y + ( a.y + d.y ) * m.x ), 0.0, 1.0 );
}
void main() {
  vec4 far = uWorld * vec4( vAt, 1.0, 1.0 );
  vec3 d = normalize( far.xyz / far.w - uEye );
  float up = max( d.y, 0.0 ), grain = length( fwidth( d ) );
  // clear air is a deep blue overhead, and whitish only along the roofs
  float blue = ( 1.0 - uNight ) * ( 1.0 - uCover ) * smoothstep( 0.05, 0.3, uTowards.y );
  float near = max( dot( d, uTowards ), 0.0 );
  // the warm light of a low sun lies along the roofs, most of it on the sun's side; above it and behind one the air is as bright but pale blue
  float low = ( 1.0 - uCover ) * ( 1.0 - smoothstep( 0.62, 0.85, uNight ) ) * ( 1.0 - smoothstep( 0.12, 0.42, uTowards.y ) );
  const vec3 LIGHT = vec3( 0.2126, 0.7152, 0.0722 );
  float bright = dot( gHorizon, LIGHT ), side = 0.5 + 0.5 * dot( normalize( d.xz + 1e-5 ), normalize( uTowards.xz + 1e-5 ) );
  vec3 pale_ = mix( vec3( bright ), gZenith * bright / max( dot( gZenith, LIGHT ), 1e-4 ), 0.6 );
  vec3 rim = mix( gHorizon, pale_, low * ( 1.0 - exp( - up * mix( 11.0, 5.0, side ) ) * ( 0.45 + 0.55 * side * side ) ) );
  vec3 c = mix( rim, gZenith, pow( up, mix( mix( 0.5, 0.42, low ), 0.36, blue ) ) );
  float solar = uTowards.y;
  vec3 afterglow;
  c = twilightSky( c, up, side, solar, twilight, afterglow );
  float day = 1.0 - uNight;
  c += uSunColor * ( 0.05 * pow( near, 8.0 ) + 0.16 * pow( near, 90.0 ) ) * day * ( 1.0 - 0.8 * uCover );
  if ( uNight > 0.66 && up > 0.02 ) {
    // points of light a pixel or two wide, few of them bright: one place in every cell of a grid on the faces of a cube
    vec3 q = abs( d );
    float face = q.y >= max( q.x, q.z ) ? 0.0 : q.x > q.z ? 1.0 + step( 0.0, d.x ) : 3.0 + step( 0.0, d.z );
    vec2 on = ( face < 0.5 ? d.xz / q.y : face < 2.5 ? d.zy / q.x : d.xy / q.z ) * 110.0, cell = floor( on ), key = cell + face * 431.0;
    float star = hash( key + 7.0 );
    if ( star > 0.9955 ) {
      vec2 at = 0.2 + 0.6 * vec2( hash( key + 91.0 ), hash( key + 173.0 ) );
      float much = fract( star * 9173.0 ), wide = grain * mix( 0.8, 1.5, much * much );
      float off = length( on - cell - at ) / 110.0 / length( vec3( on / 110.0, 1.0 ) );
      c += mix( vec3( 1.0, 0.86, 0.7 ), vec3( 0.8, 0.9, 1.0 ), fract( star * 5171.0 ) ) * ( 0.1 + 0.9 * pow( much, 5.0 ) ) * ( 1.0 - smoothstep( 0.25 * wide, wide, off ) )
        * smoothstep( 0.66, 0.85, uNight ) * smoothstep( 0.05, 0.4, up );
    }
  }
  c += uSunColor * smoothstep( 0.99985, 0.99996, near ) * mix( 9.0, 2.0, uNight ) * ( 1.0 - uCover );
  // fair weather: heaps that have volume, and thin ice above them; the disc of the sun goes behind both
  float fair = uHeapsHere * ( 1.0 - smoothstep( 0.2, 0.7, uCover ) );
  if ( fair > 0.0 && d.y > 0.003 ) {
    float ice = cirrus( d ), halo = pow( near, 6.0 );
    vec3 all = mix( c, 0.62 * gHorizon + uSunColor * ( 0.1 + 0.1 * halo ), ice * ( 0.5 + 0.35 * halo ) * mix( 1.0, 0.35, uNight ) );
    // High ice still sees the sun after the lower water clouds go dark.
    all += afterglow * ( twilight * ice * ( 0.09 + 0.24 * side ) );
    vec4 s = heaps( skyFold( skyBefore( d, uHeapsGone ) ) );
    if ( s.a > 0.003 ) {
      // towards evening the shade is lit by the blue overhead alone
      vec3 dome = mix( 0.12 * gHorizon + 0.95 * gZenith, 0.55 * gHorizon + 0.45 * gZenith, smoothstep( 0.05, 0.4, uTowards.y ) );
      vec3 lit = uSunColor * 0.2 * 4.0 * s.r * s.r + dome * 1.6 * 1.5 * s.g * s.g;
      lit = twilightCloud( lit, afterglow, side, solar, twilight, s.r, s.a );
      // the air between makes far ones pale and blue
      float d1 = 34000.0 * s.b * s.b / max( s.a, 0.05 ) * 0.45, clear_ = exp( - d1 * ( 3.3e-5 + 5.5e-5 * exp( - d1 * d.y / 3000.0 ) ) );
      vec3 heap_ = mix( c * s.a, lit, clear_ );
      all = all * ( 1.0 - s.a ) + heap_;
    }
    c = mix( c, all, fair * smoothstep( 0.003, 0.05, d.y ) );
  }
  // heaps of cloud with flat, greyer undersides, smaller and denser towards the horizon
  if ( fair < 1.0 && d.y > 0.015 ) {
    vec3 was = c;
    vec2 p = d.xz / ( d.y + 0.09 ) * 0.62 - gDrift * 0.0135;
    float edge = mix( 0.60, 0.30, uCover );
    float thick = heap( p );
    float body = smoothstep( edge, edge + 0.17, thick );
    float lit = clamp( ( thick - heap( p + uTowards.xz * 0.09 ) ) * 3.2 + 0.62, 0.0, 1.0 );
    vec3 pale = mix( gHorizon * 0.95 + 0.06 * uSunColor, 0.75 * gHorizon + 0.21 * uSunColor, lit );
    pale = mix( pale, vec3( dot( pale, vec3( 0.33 ) ) ), 0.55 ) * mix( 1.0, 0.8, uCover );
    pale = twilightCloud( pale, afterglow, side, solar, twilight, 0.65 * lit, 0.55 );
    // a closed cover has no sunlit heaps, only thinner and thicker places
    pale = mix( pale, c * ( 0.78 + 0.4 * lit ), smoothstep( 0.6, 1.0, uCover ) );
    c = mix( c, pale, body * smoothstep( 0.015, 0.14, d.y ) * mix( 0.88, 0.7, uNight ) );
    c = mix( c, was, fair );
  }
  outColor = vec4( c * uPower, 1.0 );
  outNormal = vec4( 0.5, 0.5, 1.0, 1.0 );
}`,
  });
