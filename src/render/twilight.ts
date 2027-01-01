import { MathUtils } from 'three';

/** Solar sine, before any shadow bias. No colour band under a closed sky. */
export function twilightAt(solar: number, cover: number): number {
  return MathUtils.smoothstep(solar, -0.1392, -0.035) * (1 - MathUtils.smoothstep(solar, 0, 0.0872)) *
    (1 - MathUtils.smoothstep(cover, 0.15, 0.8));
}

// The sky and the reflected sky use identical radiances before extinction.
// Lee & Hernández-Andrés (2003), Lee (2015). The angular bands approximate
// purple light in the west and the antisolar arch above the earth shadow.
// The colours are a fit in linear RGB, not measured spectral radiances.
export const TWILIGHT = /* glsl */ `
vec3 twilightSky( vec3 c, float up, float side, float solar, float twilight, out vec3 afterglow ) {
  afterglow = vec3( 0.0 );
  if ( twilight > 0.0 ) {
    float bright = dot( gHorizon, vec3( 0.2126, 0.7152, 0.0722 ) );
    float depression = max( -solar, 0.0 );
    float west = side * side * side;
    float east = ( 1.0 - side ) * ( 1.0 - side );
    float shadow = smoothstep( depression - 0.035, depression + 0.04, up );
    float delta = up - depression - 0.09;
    float belt = east * shadow * exp( -65.0 * delta * delta );
    float red = west * exp( -4.8 * up );
    float purple = smoothstep( 0.01, 0.075, depression );
    // Relative linear radiances. Orange at sunset gives way to rose
    // above the horizon as the direct path through the lower air closes.
    vec3 zenith = gZenith * vec3( 0.38, 0.61, 1.12 );
    vec3 horizon = bright * mix( vec3( 0.47, 0.67, 1.03 ), vec3( 1.04, 0.72, 0.85 ), shadow );
    horizon *= mix( vec3( 1.0 ), vec3( 1.14, 0.96, 0.38 ), west * ( 1.0 - purple ) );
    vec3 clearSky = mix( zenith, horizon, exp( -4.0 * up ) );
    afterglow = bright * mix( vec3( 1.65, 0.60, 0.09 ), vec3( 1.28, 0.29, 0.52 ), purple );
    clearSky += afterglow * red + bright * vec3( 0.49, 0.08, 0.19 ) * belt;
    c = mix( c, clearSky, twilight );
  }
  return c;
}
vec3 twilightCloud( vec3 lit, vec3 afterglow, float side, float solar, float twilight, float light, float opacity ) {
  // Earth curvature hides the sun at cloud base near 1.1 degrees
  // of depression. Upper portions and the sunward horizon stay lit.
  float lastLight = twilight * smoothstep( -0.048, -0.009, solar + 0.012 * ( 2.0 * side - 1.0 ) );
  vec3 shade = mix( lit, lit * vec3( 0.98, 0.81, 1.05 ), twilight * ( 1.0 - side ) );
  return shade + afterglow * lastLight * ( 0.18 + 0.82 * side ) * ( 0.7 * light * light + 0.22 * opacity );
}
`;
