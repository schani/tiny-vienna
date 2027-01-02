import { STREAM_FLOW, STREAM_LIGHT } from './stream';
import { free } from './free';
import * as THREE from 'three';

/** One octave group of a short-fetch JONSWAP sea, reused at three scales.
 * Sample uniformly in log k. For the slope spectrum multiply S(omega) by
 * k² d(omega)/d(log k) = k² omega/2. The absolute energy is set at the
 * site. Integer wave vectors make both slopes and their moments periodic. */
export function waves(): THREE.DataTexture {
  const size = 256, count = size * size, tau = 2 * Math.PI;
  const x = new Float32Array(count), y = new Float32Array(count), h = new Float32Array(count);
  let seed = 361;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  for (let j = 0; j < 72; j++) {
    const k = 3 * Math.pow(18, (j + random()) / 72);
    const angle = 1.22 * (random() + random() - 1);
    const u = Math.round(k * Math.cos(angle)), v = Math.round(k * Math.sin(angle));
    const w = Math.sqrt(k / 8), width = w < 1 ? 0.07 : 0.09;
    const peak = Math.exp(-0.5 * ((w - 1) / width) ** 2);
    const power = Math.exp(-1.25 / w ** 4) * 3.3 ** peak;
    const a = Math.sqrt(power * -Math.log(random())) / Math.hypot(u, v);
    const phase = random() * tau, dc = Math.cos(tau * u / size), ds = Math.sin(tau * u / size);
    for (let r = 0, i = 0; r < size; r++) {
      let c = a * Math.cos(phase + tau * v * r / size), s = a * Math.sin(phase + tau * v * r / size);
      for (let col = 0; col < size; col++, i++) {
        x[i] += u * c;
        y[i] += v * c;
        h[i] += s;
        const next = c * dc - s * ds;
        s = s * dc + c * ds;
        c = next;
      }
    }
  }
  const rms = Math.sqrt(x.reduce((sum, t, i) => sum + t * t + y[i] ** 2, 0) / count);
  const data = new Uint8ClampedArray(count * 4);
  for (let i = 0; i < count; i++) {
    const u = x[i] / rms, v = y[i] / rms;
    data[4 * i] = 128 + 36 * u;
    data[4 * i + 1] = 128 + 36 * v;
    data[4 * i + 2] = 24 * (u * u + v * v);
    data[4 * i + 3] = 128 + 420 * h[i] / rms;
  }
  const bytes = new Uint8Array(data.buffer);
  const t = new THREE.DataTexture(bytes, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = t.needsUpdate = true;
  t.onUpdate = () => {
    free(bytes);
    (t.image as { data: unknown }).data = null;
  };
  return t;
}

export const WATER_PARS = /* glsl */ `
#ifdef G_WATER
uniform sampler2D gWaves, gPool;
#ifdef G_STREAM
uniform sampler2D gStreamBed;
#endif
uniform vec4 gPoolAt;
uniform mat4 gPoolClip;
uniform vec3 gAir;
uniform float gFreeze;
#ifdef G_RIVER
uniform int gSwimming;
uniform vec4 gWakes[16];
#endif

// Carry the waves down a bending stream without ever stretching a tile
// indefinitely. Two overlapping time intervals, weight zero at each reset.
vec4 wAdvect( vec2 p, vec2 v, float t ) {
  vec2 age = fract( vec2( t, t + 0.5 ) );
  vec2 a = p - v * age.x, b = p - v * age.y + 0.37;
  return mix( texture( gWaves, a ), texture( gWaves, b ), abs( 2. * age.x - 1. ) );
}
vec2 wBand( vec4 m, mat2 turn, float power, inout float variance ) {
  vec2 slope = ( 255. * m.xy - 128. ) / 36.;
  variance += power * power * max( 0., m.z * ( 255. / 24. ) - dot( slope, slope ) );
  return slope * turn * power;
}
float wFresnel( float c ) {
  // Unpolarised air to water, n = 1.333
  float t = sqrt( 1. - 0.5625 * ( 1. - c*c ) );
  vec2 f = vec2( c - 1.3333*t, 1.3333*c - t ) / vec2( c + 1.3333*t, 1.3333*c + t );
  return dot( f, f ) * 0.5;
}
#endif
`;

// Effective two-way attenuation, per metre. At a Secchi depth of about
// 40 cm the bed contributes at most 2% even looking straight down.
// Pond sediment absorbs blue most strongly. Keep the canal separate.
export const POND_EXTINCTION = [10.7, 9.9, 15.5] as const;
export const WATER_SURFACE = /* glsl */ `
#ifdef G_WATER
  vec2 p = gW.xz;
  float variance = 0.;
#ifdef G_RIVER
  // RG stores the local flow vector, B the wake. Metres to shore and
  // depth are independent: the canal is still deep against a vertical quay.
  vec2 current = ( diffuseColor.rg - 0.5 ) * 2.;
  float wake = diffuseColor.b, bank = vUv.x, depth = vUv.y;
${STREAM_FLOW}
  float stream = 1. - smoothstep( 0.28, 0.95, depth );
  float ice = gFreeze * ( 1. - smoothstep( 0., 0.06, length( current ) ) );
  float amplitude = mix( 0.022, 0.041, smoothstep( 0.45, 1., length( current ) ) ) + 0.021 * stream + 0.025 * wake;
#else
  vec2 current = vec2( 0. );
  float ice = uIce, bank = wShore;
  float amplitude = 0.037 * vWater.x;
#endif
  float edge = smoothstep( 0., 1.1, bank );
  amplitude *= ( 0.56 + 0.75 * gAir.z + 0.45 * gWet ) * ( 0.48 + 0.52 * edge ) * ( 1. - 0.98 * ice );
  vec2 flow = 3. * current * ( 0.72 + 0.28 * edge );
  mat2 a = mat2( 0.8, -0.6, 0.6, 0.8 ), b = mat2( 0.28, 0.96, -0.96, 0.28 );
  float t = gTime / 3.;
  vec4 longWave = wAdvect( a * ( p - gDrift * 0.68 ) / 16., a * flow / 16., t );
  vec4 shortWave = wAdvect( ( p - gDrift * 0.39 ) / 4.9, flow / 4.9, t + 0.2 );
  vec4 crossWave = wAdvect( b * ( p - gDrift * 0.25 ) / 2.1, b * flow / 2.1, t + 0.33 );
  vec2 slope = wBand( longWave, a, amplitude * 0.68, variance );
  slope += wBand( shortWave, mat2( 1. ), amplitude * 0.67, variance );
  slope += wBand( crossWave, b, amplitude * 0.37, variance );
  {
    // Return the component normal to the bank.
    vec2 grad = vec2( dFdx( bank ), dFdy( bank ) );
    mat2 J = mat2( dFdx( p ), dFdy( p ) );
    vec2 axis = grad * mat2( J[1].y, -J[0].y, -J[1].x, J[0].x );
    slope -= axis * dot( axis, slope ) / max( dot( axis, axis ), 1.e-14 ) * ( 1. - edge );
  }
  if ( gWet > 0. && ice < 0.5 ) {
    vec2 cell = p * 2.8;
    vec3 r = textureLod( gGrain, floor( cell ) * 0.071, 0. ).rgb;
    vec2 offset = fract( cell ) - 0.5 - ( r.xy - 0.5 ) * 0.45;
    float age = fract( gTime * 1.65 + r.z * 11. );
    float radius = length( offset ), ring = ( radius - age * 0.42 ) * 24.;
    slope += offset / max( radius, 0.01 ) * ring * exp( -ring * ring ) * ( 1. - age ) * 0.19 * gWet
           * ( 1. - smoothstep( 0.05, 0.23, fwidth( radius ) ) );
  }
#ifdef G_RIVER
  // A swimmer displaces two trains of capillary waves. Turn the
  // reflecting surface itself so the crests catch light from the sky.
  for (int j = 0; j < gSwimming; j++) {
    vec4 bird = gWakes[j];
    vec2 d = p - bird.xy;
    if (dot(d,d) > 5.) continue;
    float speed = length(bird.zw);
    vec2 dir = bird.zw / max(0.001, speed);
    vec2 side = vec2(-dir.y, dir.x);
    float aft = -dot(dir,d), lateral = dot(side,d);
    float edgeOfWake = abs(lateral) - 0.085 - aft * 0.35;
    float falloff = smoothstep(-0.12,0.15,aft) * (1. - smoothstep(0.25,2.,aft));
    float ridge = edgeOfWake * 22.;
    slope += (side * sign(lateral) + dir * 0.35) * sin(ridge) * exp(-0.15 * ridge * ridge) * falloff * speed * 0.38;
  }
  float vertical = ( normalize( vViewPosition ) * mat3( viewMatrix ) ).y;
  float path = depth / sqrt( 0.4375 + 0.5625 * vertical * vertical );
#ifdef G_STREAM
${STREAM_LIGHT}
#else
#ifdef G_POND
  vec3 transmit = exp( -vec3( ${POND_EXTINCTION.join(', ')} ) * path );
  vec3 scatter = vec3( .014, .024, .003 );
#else
  vec3 transmit = exp( -vec3( 2.8, 1.55, 1.9 ) * path );
  vec3 scatter = vec3( .023, .060, .047 );
#endif
  vec2 bed = p - slope * min( depth, 0.6 );
  vec3 gravel = texture( gGrain, bed * 0.28 ).rgb;
  float caustic = smoothstep( 0.66, 0.95, 1. - abs( shortWave.a - crossWave.a ) * 3. );
  vec3 bottom = vec3( 0.151, 0.127, 0.078 ) * ( 0.38 + gravel.r + gravel.g * 0.3 + 0.34 * caustic );
  // Even under a bridge, the column receives diffuse skylight. Leave
  // the bed and a fraction of suspended light in the direct sun pass.
  vec3 suspended = scatter * ( 1. - transmit );
  float skylit = step( 0.01, length( current ) );
  diffuseColor.rgb = bottom * transmit + suspended * ( 1. - 0.48 * skylit );
  vec3 ambientWater = suspended * ( 0.51 * gHorizon + 0.43 * gZenith ) * gSkyPower * skylit;
  diffuseColor.rgb *= 0.48 + 0.52 * smoothstep( 0., 0.35, bank + 0.1 * ( longWave.a - 0.5 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.53, 0.61, 0.64 ) * ( 0.5 + gravel.b ), ice );
#endif
  // Occasional small floating fragments carried with the surface.
  if ( length( vViewPosition ) < 32. ) {
    vec2 raft = ( p - gDrift * 0.15 ) * 0.54;
    float age = fract( t );
    vec2 cell = raft - flow * age * 0.54;
    vec3 seed = textureLod( gGrain, floor( cell ) * 0.037, 0. ).rgb;
    vec2 fleck = fract( cell ) - seed.xy;
    float leaf = length( mat2( 0.8, 1.2, -0.6, 1.6 ) * fleck );
    float aa = max( 0.003, fwidth( leaf ) );
    float cover = ( 1. - smoothstep( 0.019 - aa, 0.019 + aa, leaf ) ) * smoothstep( 0.62, 0.73, seed.b );
    cover *= smoothstep( 0., 0.14, min( age, 1. - age ) ) * ( 1. - smoothstep( 20., 32., length( vViewPosition ) ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.31, 0.18, 0.046 ), cover * ( 1. - ice ) );
  }
#ifndef G_STREAM
  diffuseColor.rgb += wake * smoothstep( 0.68, 0.93, shortWave.a ) * 0.36;
#endif
#else
  slope += wTilt;
#endif
  normal = normalize( mat3( viewMatrix ) * vec3( -slope.x, 1., -slope.y ) );
  roughnessFactor = mix( sqrt( 0.007 + 2. * sqrt( variance ) ), 0.47, ice );
  vec3 eyeDir = isOrthographic ? vec3( 0., 0., 1. ) : normalize( vViewPosition );
  float reflectance = wFresnel( clamp( dot( normal, eyeDir ), 0., 1. ) ) * ( 1. - 0.83 * ice );
  diffuseColor.rgb *= 1. - reflectance;
#ifdef G_RIVER
  totalEmissiveRadiance += ambientWater * ( 1. - reflectance );
#endif
#endif
`;

export const WATER_LIGHT = /* glsl */ `
#ifdef G_WATER
  vec4 bankLight = vec4( 0. );
  if ( gPoolAt.w > 0. && !isOrthographic ) {
    // Project a point on the reflected ray. The virtual eye is fixed until
    // refresh, so the scene remains anchored as the real eye moves.
    vec4 clip = gPoolClip * vec4( gW + gR * 22., 1. );
    vec2 uv = clip.xy / max( clip.w, 0.01 ) * 0.5 + 0.5;
    vec2 border = min( uv, 1. - uv );
    float weight = smoothstep( 0., 0.055, min( border.x, border.y ) );
    float blur = 0.5 * log2( 1. + 5200. * variance );
    float away = abs( gW.y - 0.5 * ( gPoolAt.y + cameraPosition.y ) );
    bankLight = textureLod( gPool, uv, blur ) * weight * ( 1. - smoothstep( 0.6, 2.5, away ) );
  }
  vec3 light = bankLight.rgb;
  if ( bankLight.a < 0.999 ) light += ( 1. - bankLight.a ) * gGlassSky( gR );
  totalEmissiveRadiance += reflectance * light;
  gDull = 0.;
#endif
`;
