/** how much of the light round a spot the visitors take away, and whether one stands before the sun; for `most` of them */
export const crowd = (most: number): string => /* glsl */ `
uniform vec4 uGuests[ ${most} ];
float crowd( vec3 p, vec3 n ) {
  float a = 1.0;
  for ( int i = 0; i < ${most}; i ++ ) {
    vec4 g = uGuests[ i ];
    if ( g.w == 0.0 ) continue;
    vec2 q = g.xz - p.xz;
    if ( dot( q, q ) > 3.5 ) continue;
    for ( int k = 0; k < 4; k ++ ) {
      vec3 d = g.xyz + vec3( 0.0, 0.12 + 0.42 * float( k ), 0.0 ) - p;
      float r = k == 3 ? 0.17 : k == 0 ? 0.15 : 0.21, l = max( dot( d, d ), r * r );
      a *= 1.0 - 0.85 * clamp( dot( n, d ) / sqrt( l ) + 0.08, 0.0, 1.0 ) * r * r / l;
    }
  }
  return a;
}
float unshaded( vec3 p, vec3 s ) {
  float a = 1.0, side = length( s.xz );
  if ( side < 1e-3 ) return a;
  vec2 f = s.xz / side;
  for ( int i = 0; i < ${most}; i ++ ) {
    vec4 g = uGuests[ i ];
    vec2 q = g.xz - p.xz;
    float t = dot( q, f );
    if ( g.w == 0.0 || t < 0.3 ) continue;
    float y = p.y + s.y / side * t - g.y, w = y > 1.45 ? 0.1 : 0.21, soft = 0.03 + 0.01 * t;
    if ( y > 1.8 ) continue;
    a *= smoothstep( w - soft, w + soft, abs( q.x * f.y - q.y * f.x ) );
  }
  return a;
}
`;
