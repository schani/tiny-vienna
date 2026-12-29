import * as THREE from 'three';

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
      uTime: { value: 0 },
      /** 0 clear .. 1 overcast */
      uCover: { value: 0.4 },
      uNight: { value: 0 },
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
uniform float uPower, uTime, uCover, uNight;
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
void main() {
  vec4 far = uWorld * vec4( vAt, 1.0, 1.0 );
  vec3 d = normalize( far.xyz / far.w - uEye );
  float up = max( d.y, 0.0 );
  // clear air is a deep blue overhead, and whitish only along the roofs
  float blue = ( 1.0 - uNight ) * ( 1.0 - uCover ) * smoothstep( 0.05, 0.3, uTowards.y );
  vec3 c = mix( gHorizon, gZenith, pow( up, mix( 0.5, 0.36, blue ) ) );
  float near = max( dot( d, uTowards ), 0.0 );
  float day = 1.0 - uNight;
  c += uSunColor * ( 0.05 * pow( near, 8.0 ) + 0.16 * pow( near, 90.0 ) ) * day * ( 1.0 - 0.8 * uCover );
  if ( uNight > 0.66 && up > 0.02 ) {
    vec3 s = floor( d * 210.0 );
    float star = hash( s.xy + s.z * 17.0 );
    c += step( 0.9975, star ) * smoothstep( 0.66, 0.85, uNight ) * smoothstep( 0.05, 0.4, up ) * 0.5 * fract( star * 9173.0 );
  }
  c += uSunColor * smoothstep( 0.99985, 0.99996, near ) * mix( 9.0, 2.0, uNight ) * ( 1.0 - uCover );
  // heaps of cloud with flat, greyer undersides, smaller and denser towards the horizon
  if ( d.y > 0.015 ) {
    vec2 p = d.xz / ( d.y + 0.09 ) * 0.62 + uTime * vec2( 0.0042, 0.0016 );
    float edge = mix( 0.60, 0.30, uCover );
    float thick = heap( p );
    float body = smoothstep( edge, edge + 0.17, thick );
    float lit = clamp( ( thick - heap( p + uTowards.xz * 0.09 ) ) * 3.2 + 0.62, 0.0, 1.0 );
    vec3 pale = mix( gHorizon * 0.95 + 0.06 * uSunColor, 0.75 * gHorizon + 0.21 * uSunColor, lit );
    pale = mix( pale, vec3( dot( pale, vec3( 0.33 ) ) ), 0.55 ) * mix( 1.0, 0.8, uCover );
    // a closed cover has no sunlit heaps, only thinner and thicker places
    pale = mix( pale, c * ( 0.78 + 0.4 * lit ), smoothstep( 0.6, 1.0, uCover ) );
    c = mix( c, pale, body * smoothstep( 0.015, 0.14, d.y ) * mix( 0.88, 0.7, uNight ) );
  }
  outColor = vec4( c * uPower, 1.0 );
  outNormal = vec4( 0.5, 0.5, 1.0, 1.0 );
}`,
  });
