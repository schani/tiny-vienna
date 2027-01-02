import { TWILIGHT } from './twilight';
import * as THREE from 'three';
import { drift } from './breeze';
import { CLOUD_RAY, cumulus, FOLD } from './cumulus';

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
${CLOUD_RAY}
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
  float n2 = near * near, n4 = n2 * n2;
  float sunGlare = 0.05 * n4 * n4 + ( near > 0.8 ? 0.16 * pow( near, 90.0 ) : 0.0 );
  c += uSunColor * sunGlare * day * ( 1.0 - 0.8 * uCover );
  vec3 pointLight = vec3( 0.0 );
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
      pointLight += mix( vec3( 1.0, 0.86, 0.7 ), vec3( 0.8, 0.9, 1.0 ), fract( star * 5171.0 ) ) * ( 0.1 + 0.9 * pow( much, 5.0 ) ) * ( 1.0 - smoothstep( 0.25 * wide, wide, off ) )
        * smoothstep( 0.66, 0.85, uNight ) * smoothstep( 0.05, 0.4, up );
    }
  }
  // Solar diameter 0.53 degrees. Keep unresolved sources out of the
  // air colour: otherwise aerial perspective restores an occulted disc.
  float radius = 0.00463, width = max( 0.0001, grain * 0.35 );
  float disc = 1.0 - smoothstep( radius - width, radius + width, length( d - uTowards ) );
  pointLight += uSunColor * disc * mix( 9.0, 2.0, uNight ) * ( 1.0 - uCover );
  // fair weather: heaps that have volume, and thin ice above them; the disc of the sun goes behind both
  float fair = uHeapsHere * ( 1.0 - smoothstep( 0.2, 0.7, uCover ) );
  float transmission = 1.0;
  bool source = any( greaterThan( pointLight, vec3( 0.0 ) ) );
  if ( fair > 0.0 && d.y > 0.003 ) {
    vec4 s = heaps( skyFold( skyBefore( d, uHeapsGone ) ) );
    // Opaque cumulus hides high ice completely unless a point source needs cirrus transmission.
    float ice = ( d.y > 0.012 && ( source || s.a < 0.9999 ) ) ? cirrus( d ) : 0.0;
    vec3 all = c;
    if ( ice > 0.0 ) {
      float halo = n4 * n2;
      all = mix( c, 0.62 * gHorizon + uSunColor * ( 0.1 + 0.1 * halo ), ice * ( 0.5 + 0.35 * halo ) * mix( 1.0, 0.35, uNight ) );
      // High ice still sees the sun after the lower water clouds go dark.
      if ( twilight > 0.0 ) all += afterglow * ( twilight * ice * ( 0.09 + 0.24 * side ) );
    }
    if ( source ) {
      float fraction = uHeapsHere * smoothstep( 0.0, 0.1, fair ) * smoothstep( 0.003, 0.05, d.y );
      float direct = cloudRay( d, uCloudOrigin ) * ( 1.0 - 0.85 * ice );
      transmission -= fraction * ( 1.0 - direct );
    }
    // Forward scattering peaks at a thin sunward edge. No extra light
    // gets through a dense core, even where the solar disc would be.
    if ( near > 0.95 ) {
      float through = ( 1.0 - s.a ) * ( 1.0 - 0.85 * ice );
      all += uSunColor * ( through * ( 1.0 - through ) * pow( near, 480.0 ) );
    }
    if ( s.a > 0.003 ) {
      // towards evening the shade is lit by the blue overhead alone
      vec3 dome = mix( 0.12 * gHorizon + 0.95 * gZenith, 0.55 * gHorizon + 0.45 * gZenith, smoothstep( 0.05, 0.4, uTowards.y ) );
      vec3 lit = uSunColor * 0.2 * 4.0 * s.r * s.r + dome * 1.6 * 1.5 * s.g * s.g;
      if ( twilight > 0.0 ) lit = twilightCloud( lit, afterglow, side, solar, twilight, s.r, s.a );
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
    transmission *= 1.0 - ( 1.0 - fair ) * smoothstep( 0.015, 0.14, d.y ) * body;
  }
  c += pointLight * max( 0.0, transmission );
  outColor = vec4( c * uPower, 1.0 );
  outNormal = vec4( 0.5, 0.5, 1.0, 1.0 );
}`,
  });
