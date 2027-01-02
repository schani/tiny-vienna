/** Shared by the deferred cathedral stone and the forward reliefs.
 * The west opening is 4.70 m across. At the spring of the arch the
 * projected width of the square falls as r / hypot(r, depth).
 * Return minimum openness and the diffuse view factor to the paving. */
export const porchLight = /* glsl */ `
vec2 westAperture( vec3 p, float ny ) {
  float d = p.x + 33.75;
  float radial = length( vec2( p.z - .8, max( p.y - 4.4, 0. ) * .69 ) );
  float mask = ( 1. - smoothstep( 2.33, 2.68, radial ) ) * ( 1. - smoothstep( 3.2, 3.55, d ) );
  float open = .70 * 2.35 / length( vec2( 2.35, d ) );
  float paving = clamp( .38 - .35 * ny, 0., 1. ) * smoothstep( -.08, .35, d );
  return mask * open * vec2( 1., .35 * paving );
}
`;
