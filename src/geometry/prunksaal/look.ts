import { type Surface } from '../../render/surfaces';
import { FLOOR } from './kit';

/** What the lighting pass has to know of the State Hall alone: its paving, its painted vaults, what one sees through its windows. Lengths in metres, axes as in kit.ts, but that y is 0 on the street. */

/** width and height of the picture that holds the vaults and, below them, the backs of the books */
export const PAINT = { w: 8192, h: 6144, spines: 4096, outside: 5120 } as const;

/** the sun comes in white: these are clear panes */
export const PANES = /* glsl */ `
vec4 mosaic( vec2 q, float wide, vec3 paint ) { return vec4( paint * vec3( 0.93, 0.95, 0.94 ), 1.0 ); }
`;

const PAVING = /* glsl */ `
float rhomb( vec2 p, vec2 b ) { p = abs( p ); return ( p.x * b.y + p.y * b.x - b.x * b.y ) / length( b ); }
/** circles between two bands, large and small in turn; v: across from their middle line, along it */
vec2 chain( vec2 v ) {
  float k = v.y / 2.06, z = ( k - floor( k + 0.5 ) ) * 2.06, y = ( k - 0.5 - floor( k ) ) * 2.06;
  float l = length( vec2( v.x, z ) ), m = length( vec2( v.x, y ) );
  // in the large ones a square with hollow sides
  float star = max( l - 0.55, 0.55 - length( abs( vec2( v.x, z ) ) - 0.55 ) );
  return vec2( min( min( max( l - 0.76, 0.55 - l ), max( m - 0.5, 0.28 - m ) ), star ), l < 0.76 || m < 0.5 ? 1.0 : min( abs( v.x ), 1.0 ) );
}
/** The paving as measured in a photograph. x: metres outside the red marble, y: to the nearest joint; z, w: number of the slab */
vec4 paving( vec2 p ) {
  vec2 a = abs( p );
  if ( a.x > 8.28 ) {
    // red squares in the joints of large pale slabs
    vec2 c = floor( p + 0.5 ), d = floor( p ) + 0.5, e = abs( p - c ), f = abs( p - d );
    if ( f.x + f.y < e.x + e.y ) { c = d; e = f; }
    float red = max( e.x, e.y ) - 0.185, gap = abs( e.x - e.y ) * 0.7071;
    vec2 no = red < 0.0 ? c * 2.0 : c * 2.0 + ( e.x > e.y ? vec2( sign( p.x - c.x ), 0.0 ) : vec2( 0.0, sign( p.y - c.y ) ) );
    // between the columns the chain once more, and a band before the end
    if ( a.x > 18.99 && a.x < 21.21 ) {
      vec2 k = chain( vec2( a.x - 20.1, p.y ) );
      red = min( min( abs( a.x - 19.15 ), abs( a.x - 21.05 ) ) - 0.16, k.x );
      gap = min( k.y, abs( fract( p.y / 2.06 + 0.25 ) - 0.5 ) * 2.06 + step( 0.7, k.y ) * 0.0 );
      no = vec2( a.x, floor( p.y / 1.03 ) );
    }
    if ( abs( a.x - 38.2 ) < 0.3 ) red = min( abs( a.x - 38.2 ) - 0.16, max( red, 0.3 - abs( a.x - 38.2 ) ) );
    return vec4( red, min( gap, abs( red ) ), no );
  }
  float inner = 5.87 - min( a.y * a.y, 100.0 ) / 42.0;
  float bands = min( abs( a.x - inner ) - 0.21, abs( a.x - 8.06 ) - 0.22 );
  if ( a.x > inner ) {
    vec2 k = chain( vec2( a.x - 6.95, p.y ) );
    float red = min( bands, k.x );
    float cut = abs( fract( p.y / 1.03 ) - 0.5 ) * 1.03;
    return vec4( red, min( abs( red ), min( k.y, abs( cut - 0.515 ) + 1.0 ) ), sign( p.x ) * ( 40.0 + step( 6.95, a.x ) ), floor( p.y / 1.03 ) );
  }
  float r = length( p ), t = atan( p.y, p.x ), turn = 0.314159265;
  float red = min( bands, r - 1.42 ), gap = 1.0;
  vec2 no = vec2( 0.0 );
  if ( r < 3.95 ) {
    // twenty rays, pale discs at their ends, points between them
    float s = floor( t / turn + 0.5 ), u = t - s * turn;
    vec2 q = r * vec2( cos( u ), sin( u ) );
    float disc = length( q - vec2( 3.62, 0.0 ) );
    red = min( red, max( max( disc - 0.485, 0.285 - disc ), q.x - 3.62 ) );
    red = min( red, max( abs( r - 3.52 ) - 0.1, 0.285 - disc ) );
    red = min( red, max( abs( q.y ) - mix( 0.075, 0.105, ( r - 1.42 ) / 1.7 ), max( 1.40 - r, r - 3.2 ) ) );
    float w = t - ( floor( t / turn ) + 0.5 ) * turn;
    q = r * vec2( cos( w ), sin( w ) );
    float half_ = r < 2.46 ? mix( 0.07, 0.15, ( r - 1.42 ) / 1.04 ) : 0.15 * ( 2.64 - r ) / 0.18;
    red = min( red, max( abs( q.y ) - half_, 1.40 - r ) );
    red = min( red, rhomb( q - vec2( 2.9, 0.0 ), vec2( 0.16, 0.11 ) ) );
    gap = min( abs( r - 3.93 ), disc < 0.285 ? 0.285 - disc : r > 2.64 ? abs( q.y ) : 1.0 );
    no = vec2( floor( t / turn ) + step( 0.0, 0.285 - disc ) * 0.5, disc < 0.285 ? 9.0 : 1.0 );
  } else {
    float ring = max( 0.0, floor( ( r - 3.93 ) / 0.98 + 0.5 ) ), at = 3.93 + 0.98 * ring, step_ = turn * 0.5;
    float s = floor( t / step_ ) + 0.5, u = t - s * step_;
    vec2 mid = abs( at * vec2( cos( s * step_ ), sin( s * step_ ) ) ), q = vec2( r * cos( u ) - at, r * sin( u ) );
    float grow = min( ring, 5.0 );
    bool there = mid.x < 5.87 - min( mid.y * mid.y, 100.0 ) / 42.0 - 0.40 && distance( mid, vec2( 4.5, 3.45 ) ) > 0.95;
    if ( there ) red = min( red, rhomb( q, vec2( 0.24 + 0.004 * grow, 0.15 + 0.008 * grow ) ) );
    float half_ = fract( ( r - 3.93 ) / 0.98 + 0.5 );
    gap = min( min( abs( r - at ), min( half_, 1.0 - half_ ) * 0.98 ), abs( q.y ) );
    no = vec2( floor( t / step_ + ( q.y > 0.0 ? 0.5 : 0.0 ) ) + 50.0, floor( ( r - 3.93 ) / 0.49 ) );
    // scrolls that leave the band
    vec2 v = a - vec2( 4.62, 3.25 );
    if ( v.y > 0.0 ) red = min( red, abs( length( v ) - 0.66 ) - 0.11 );
    v = a - vec2( 4.2, 3.45 );
    float l = length( v );
    if ( l < 0.36 ) { float coil = abs( fract( l / 0.15 - atan( v.y, v.x ) / 6.2831853 ) - 0.5 ) * 0.15; red = min( red, max( l - 0.33, 0.045 - coil ) ); gap = 1.0; }
  }
  return vec4( red, min( gap, abs( red ) ), no );
}
`;

const FRESCO = /* glsl */ `
uniform sampler2D uPaint;
/** where on the picture of the vaults a place lies, in its pixels; y from the hall's floor. part: 0 wall and dome of the oval, 1 its crown, 2 a wing, 3 the wall over columns or doors */
vec2 painted( int part, vec3 p ) {
  if ( part == 0 ) {
    float h = clamp( ( p.y - 17.5 ) / 11.7, 0.0, 0.98 ), r = pow( 1.0 - pow( h, 1.8 ), 0.5555556 );
    float t = atan( p.z / 14.2, p.x / 8.75 );
    // over the arches the wall stands further back
    for ( int i = 0; i < 2; i ++ ) {
      float d = abs( degrees( t ) ); d = min( d, 180.0 - d );
      float b = 0.8 * ( 1.0 - smoothstep( 25.0, 42.0, d ) ) * ( 1.0 - smoothstep( 20.4, 23.8, p.y ) );
      t = atan( p.z / 14.2, ( p.x - sign( p.x ) * min( b, abs( p.x ) ) ) / 8.75 );
    }
    return vec2( fract( t / 6.2831853 ) * 8192.0, ( 24.6 - p.y ) / 11.15 * 1400.0 );
  }
  if ( part == 1 ) return vec2( ( p.z / 10.95 + 1.0 ) * 1200.0, 1400.0 + ( p.x / 6.75 + 1.0 ) * 768.0 );
  // the band of coffers in the arch to the oval is painted like the next but one
  if ( part == 2 ) return vec2( ( p.x < 0.0 ? 2400.0 : 5216.0 ) + clamp( ( ( abs( p.x ) < 10.8 ? mix( 13.40, 15.97, clamp( ( abs( p.x ) - 9.3 ) / 1.45, 0.0, 1.0 ) ) : abs( p.x ) ) - 9.2 ) / 29.45, 0.002, 0.998 ) * 2816.0, 1400.0 + clamp( atan( ( p.y - 13.45 ) / 5.75, - p.z / 7.15 ) / 3.14159265, 0.002, 0.998 ) * 2048.0 );
  if ( part == 4 ) return vec2( 256.0 - p.z / 1.075 * 252.8, 3192.0 - ( p.y - 9.15 ) / 1.075 * 252.8 );
  float x = abs( p.x );
  if ( part == 5 ) {
    // cheeks and vaults of the window niches: a lattice next to the window, scrolls before it; along them upward, over the arch and down
    float dx = abs( x - ( x > 23.0 ? 29.7 : 17.3 ) ), w = 9.05 - abs( p.z ) + max( 0.0, ( x > 23.0 ? 1.8 : 0.82 ) - dx );
    float up = p.y < 14.9 ? p.y : 14.9 + 1.55 * asin( clamp( ( p.y - 14.9 ) / 1.55, 0.0, 1.0 ) );
    return vec2( 640.0 + fract( up / 2.6 + 0.98 ) * 1600.5, 2936.0 + ( w < 0.56 ? 510.0 - w * 335.0 : 316.0 - ( 0.93 - abs( mod( w - 0.56, 1.86 ) - 0.93 ) ) * 335.0 ) );
  }
  float k = p.x < 0.0 ? ( x > 30.0 ? 0.0 : x > 20.1 ? 2.0 : 3.0 ) : x > 30.0 ? 1.0 : x > 20.1 ? 5.0 : 4.0;
  return vec2( ( k + clamp( ( p.z / 7.25 + 1.0 ) * 0.5, 0.003, 0.997 ) ) * 1365.0, 3448.0 + clamp( 1.0 - ( p.y - 13.45 ) / 5.843, 0.004, 0.996 ) * 550.0 );
}
/** a place on the slanted face of the arch as one sees it from the middle of the oval against the wall round it, where the picture has it */
vec3 thrown( vec3 p ) {
  vec3 d = p - vec3( 0.0, 2.0, 0.0 ), q = p;
  for ( int i = 0; i < 3; i ++ ) q = vec3( 0.0, 2.0, 0.0 ) + d * ( ( 8.75 * sqrt( max( 0.1, 1.0 - q.z * q.z / 201.6 ) ) + 0.8 ) / max( 1.0, abs( d.x ) ) );
  return q;
}
/** the picture there; dx, dy: how the place moves from pixel to pixel */
vec3 vaults( vec3 p, vec3 n, vec3 dx, vec3 dy ) {
  float x = abs( p.x );
  int part = x > 9.29 ? 2 : p.y > 24.6 ? 1 : 0;
  if ( part == 0 && x > 7.0 && length( vec2( p.z / 6.5, ( p.y - 13.45 ) / 5.4 ) ) < 0.997 ) { vec3 q = thrown( p ); dx = thrown( p + dx ) - q; dy = thrown( p + dy ) - q; p = q; }
  if ( x > 38.9 && p.y < 13.0 ) part = 4;
  else if ( part == 2 && abs( p.z ) > 5.4 ) {
    vec2 q = vec2( x - ( x > 23.0 ? 29.7 : 17.3 ), max( 0.0, p.y - 14.9 ) );
    if ( abs( p.z ) > 7.16 || p.y < 13.44 || ( x > 23.0 && length( q ) < 1.556 ) ) part = 5;
  }
  if ( part == 2 && abs( n.x ) > 0.75 && ( abs( x - 20.1 ) < 1.26 || x > 38.07 ) ) part = 3;
  vec2 at = painted( part, p ), u = painted( part, p + dx ) - at, v = painted( part, p + dy ) - at;
  if ( part == 0 ) { u.x -= 8192.0 * floor( u.x / 8192.0 + 0.5 ); v.x -= 8192.0 * floor( v.x / 8192.0 + 0.5 ); }
  if ( part == 5 ) { u.x -= 1600.5 * floor( u.x / 1600.5 + 0.5 ); v.x -= 1600.5 * floor( v.x / 1600.5 + 0.5 ); }
  const vec2 size = vec2( ${PAINT.w}.0, ${PAINT.h}.0 );
  return textureGrad( uPaint, at / size, u / size, v / size ).rgb;
}
`;

export const AROUND = /* glsl */ `${PAVING}${FRESCO}
/** a mirror image of the room before there is a picture of it: what falls there, windows in the long walls */
vec3 around( vec3 p, vec3 r, float rough ) {
  Bath far = bath( p + r * ( 2.0 + 3.0 * dice( 4.0 ) ) );
  vec3 c = fall( far, r ) * 0.4;
  float side = r.z > 0.0 ? 1.0 : - 1.0, t = ( side * 9.0 - p.z ) / ( abs( r.z ) < 1e-3 ? 1e-3 * side : r.z );
  if ( t > 0.0 && t < 50.0 ) {
    vec3 h = p + r * t;
    float soft = 0.12 + rough * t * 1.1, x = abs( abs( h.x ) - 29.7 );
    float w = smoothstep( 1.2 + soft, 1.2 - min( soft, 1.1 ), x ) * smoothstep( 9.8 - soft, 9.8 + soft, h.y ) * smoothstep( 22.0 + soft, 22.0 - soft, h.y );
    c = mix( c, ( uZenith * 0.45 + uHorizon * 0.55 ) * uDay * 0.75, 0.6 * w * min( 1.0, 1.2 / soft ) );
  }
  return c;
}`;

/** Clear panes, a little uneven. The city behind them is no more than one makes out past the glare: the square's palaces on one side, the trees of the garden on the other. */
export const GLASS = /* glsl */ `  if ( stuff == GLASS || stuff == STAINED ) {
    vec4 w = grit( P, 1.3 ), w2 = grit( P * vec3( 1.0, 0.3, 1.0 ), 6.0 );
    vec3 out_ = normalize( - V + 0.004 * back( w.ba - 0.5 ) + 0.0007 * back( w2.ba - 0.5 ) );
    vec3 day = ( uZenith * 0.45 + uHorizon * 0.55 ) * uDay;
    vec3 sky = mix( uHorizon, uZenith, clamp( 1.3 * out_.y, 0.0, 1.0 ) ) * uDay;
    float through = max( 0.0, dot( out_, uSun ) );
    sky += uSunLight * ( 0.03 + 0.25 * pow( through, 8.0 ) + 3.0 * pow( through, 900.0 ) );
    // the city as it stands before the windows, see scripts/prunksaal/view: taken from one place on either side and bent to the houses, the wings and the ground
    float side_o = P.z > 0.0 ? 1.0 : - 1.0;
    vec3 from = vec3( 0.0, 14.0, side_o * 18.2 ), lo = side_o > 0.0 ? vec3( - 40.0, 0.2, 8.0 ) : vec3( - 31.0, 0.2, - 72.0 ), hi = side_o > 0.0 ? vec3( 41.0, 400.0, 79.0 ) : vec3( 33.7, 400.0, - 8.0 );
    vec3 t = max( ( lo - P ) / out_, ( hi - P ) / out_ ), h = P + out_ * clamp( min( t.x, min( t.y, t.z ) ), 0.0, 400.0 ), to = normalize( h - from );
    vec2 at = vec2( ( 0.5 + atan( to.x, max( 1e-3, side_o * to.z ) ) / 3.14159265 ) * 4096.0, ( 22.0 - degrees( asin( clamp( to.y, - 1.0, 1.0 ) ) ) ) / 60.0 * 1024.0 );
    at = clamp( at, vec2( 4.0 ), vec2( 4092.0, 1020.0 ) ) + vec2( side_o > 0.0 ? 0.0 : 4096.0, ${PAINT.outside}.0 );
    at /= vec2( ${PAINT.w}.0, ${PAINT.h}.0 );
    float level_ = log2( max( 1.0, wide / away * 1304.0 ) );
    vec4 seen = textureLod( uPaint, at, level_ );
    // it was taken without sun; that comes on what faces it
    vec3 city = seen.rgb * ( day * 0.55 + uSunLight * max( 0.0, dot( vec3( 0.0, 0.0, - side_o ), uSun ) ) * 0.12 );
    // behind some of the panes, which are darker than the walls round them, there is light in the evening
    vec2 c = floor( vec2( ( h.x + h.z ) / 3.4, ( h.y - 1.0 ) / 4.6 ) );
    float pane = smoothstep( 0.62, 0.40, dot( seen.rgb, vec3( 0.3333 ) ) / max( 0.02, dot( textureLod( uPaint, at, 5.0 ).rgb, vec3( 0.3333 ) ) ) );
    city += uLamps * ( 1.0 - uDay ) * ( 0.03 * seen.rgb * vec3( 1.0, 0.72, 0.42 ) + 0.28 * step( 0.6, hash( c ) ) * pane * step( 1.0, h.y ) * step( h.y, 19.0 ) * vec3( 0.9, 0.55, 0.25 ) );
    // out of the round windows of the dome one sees but sky
    sky = mix( sky, city, seen.a * step( P.y, 27.0 ) );
    // dust and rain on it
    vec3 glow = sky * ( 0.86 + 0.10 * w.r ) + day * 0.05 * ( 0.4 + w2.r );
    outColor = vec4( glow * paint + around( P, reflect( - V, even ), 0.1 ) * ( 0.04 + 0.5 * pow( 1.0 - max( 0.0, dot( even, V ) ), 5.0 ) ), 1.0 );
    return;
  }`;

/** Marble of the statues: polished by hands and cloths, warm grey where dust has settled, few dark threads. */
export const STATUE_: Surface = { is: 'stuff == SKIN', does: /* glsl */ `    s.rough = 0.33 + 0.12 * ( patch_.g - 0.5 ) - 0.08 * smoothstep( 0.0, 0.5, crest.x );
    s.polish = 0.045;
    s.wax = 0.12;
    vec4 b1 = grit( P + 2.0, 1.1 ), b2 = grit( P + 6.0 + 0.1 * b1.gbr, 4.3 );
    s.base *= 0.90 + 0.16 * cloud.r + 0.16 * ( patch_.r - 0.5 );
    s.base *= mix( vec3( 1.0 ), vec3( 0.80, 0.72, 0.60 ), 0.55 * smoothstep( 0.46, 0.74, 0.6 * b1.r + 0.4 * b2.g ) );
    float vein = abs( grit( P + 0.25 * b1.rgb, 0.62 ).r - 0.5 );
    s.base *= 1.0 - 0.30 * ( 1.0 - smoothstep( 0.0, 0.010 + wide, vein ) ) * smoothstep( 0.4, 0.6, b1.b );
    endless( s, 0.03, 0.08, 5.0 );` };

/** The marbles of the hall: calmer than the red limestone of the cathedral. Grey shafts of small pale and brown grains, rose and brown mouldings with few white threads. */
export const POLISHED_: Surface = { is: 'stuff == MARBLE || stuff == RED', does: /* glsl */ `    vec4 a1 = grit( P + 1.0, 0.9 ), a2 = grit( P + 5.0 + 0.11 * a1.gbr, 2.9 ), a3 = grit( P * 1.07 + 2.0 + 0.05 * a1.rgb, 7.1 );
    vec3 bent_ = 0.30 * ( a1.rgb - 0.5 ) + 0.08 * ( a2.rgb - 0.5 );
    bool red = paint.r > paint.b * 1.3;
    float some = smoothstep( 0.42, 0.70, grit( P + 9.0, 0.31 ).r );
    float body = 0.70 * ( a1.r - 0.5 ) + 0.40 * ( a2.g - 0.5 ) + 0.30 * ( a3.r - 0.5 );
    s.base *= 1.0 + ( red ? 0.42 : 0.30 ) * body;
    // pale and dark grains
    s.base = mix( s.base, paint * ( red ? vec3( 1.25, 1.42, 1.50 ) : vec3( 1.22, 1.20, 1.16 ) ) + 0.015, 0.45 * smoothstep( 0.56, 0.78, a2.b + 0.35 * ( a3.g - 0.5 ) ) );
    s.base = mix( s.base, paint * ( red ? vec3( 0.55, 0.50, 0.50 ) : vec3( 0.66, 0.60, 0.53 ) ), 0.35 * smoothstep( 0.58, 0.80, a3.b + 0.45 * ( a2.r - 0.5 ) ) );
    // threads of white spar, long and rare
    float thread = abs( 0.74 * grit( P + bent_, 0.27 ).r + 0.20 * a1.g + 0.06 * a3.g - 0.5 );
    s.base = mix( s.base, red ? vec3( 0.50, 0.41, 0.36 ) : paint * 1.35 + 0.05, exp( - thread / ( 0.0010 + 0.004 * some * some + 0.35 * wide ) ) * 0.65 * some );
    // the emperor's yellow marble: clouds of rust, cracks filled dark, some of them crossing
    if ( red && paint.r > 0.42 ) {
      s.base = mix( s.base, paint * vec3( 0.80, 0.62, 0.48 ), 0.55 * smoothstep( 0.52, 0.72, 0.7 * a1.b + 0.3 * a2.r ) );
      float crack = min( abs( 0.80 * grit( P + 0.7 * bent_, 0.85 ).r + 0.20 * a3.r - 0.5 ), abs( 0.78 * grit( P.zxy + 4.0 + bent_, 1.35 ).g + 0.22 * a3.g - 0.5 ) * 1.4 );
      s.base *= 1.0 - vec3( 0.55, 0.68, 0.76 ) * exp( - crack / ( 0.0022 + 0.30 * wide ) ) * smoothstep( 0.44, 0.60, a1.g ) * clamp( 0.006 / wide, 0.15, 1.0 );
    }
    s.rough = 0.15 + 0.16 * patch_.g + 0.10 * smoothstep( 0.55, 0.8, cloud.g );
    s.polish = 0.05;
    s.slope += back( rough_( P, 1.7 ).yz ) * 0.010;
    endless( s, 0.012, 0.05, 8.0 );` };

export const SLAB_: Surface = { is: 'stuff == SLAB', does: /* glsl */ `    vec2 dx = stepX.xz, dy = stepY.xz;
    bool hall = P.x > - 39.4 && P.y > ${(FLOOR - 0.4).toFixed(1)};
    vec4 lay;
    if ( hall ) lay = paving( P.xz );
    else {
      // elsewhere large grey slabs, on their corners
      vec2 u = vec2( P.x + P.z, P.z - P.x ) * 0.7071 / 0.74, i = floor( u ), g = u - i, e = min( g, 1.0 - g ) * 0.74;
      lay = vec4( 1.0, min( e.x, e.y ), i );
    }
    float red_ = smoothstep( 0.6 * wide, - 0.6 * wide, lay.x );
    vec3 k = hash3( lay.zw + 311.0 );
    vec2 o = k.xy * 5.0;
    #define ON( s_, o_ ) flatGrain( P.xz * s_ + o_, dx * s_, dy * s_ )
    vec4 m1 = ON( 0.9, o ), m2 = ON( 3.3, o.yx ), m3 = ON( 11.0, o ), walk = ON( 0.045, 0.0 );
    vec3 red = mix( vec3( 0.200, 0.090, 0.062 ), vec3( 0.285, 0.142, 0.100 ), m1.g );
    float lumps = smoothstep( 0.50, 0.68, m2.r + 0.14 * ( m1.g - 0.5 ) );
    red = mix( red, red * 1.55 + 0.05, lumps * mix( 0.25, 0.7, m1.b ) );
    red *= 0.72 + 0.36 * m1.r + 0.24 * m3.r;
    red = mix( red, vec3( 0.42, 0.34, 0.28 ), ( 1.0 - smoothstep( 0.0, 0.012 + wide, abs( m1.g - 0.52 ) ) ) * 0.35 );
    vec3 white = mix( vec3( 0.40, 0.355, 0.290 ), vec3( 0.52, 0.475, 0.400 ), k.z );
    white *= ( 0.80 + 0.26 * m1.r + 0.14 * m3.r ) * ( hall ? 1.0 : 0.62 );
    white = mix( white, white * vec3( 0.66, 0.60, 0.54 ), smoothstep( 0.60, 0.74, m2.g ) * 0.4 );
    float vein = abs( ON( 0.55, o + 0.2 * m1.rg ).r - 0.5 );
    white = mix( white, white * vec3( 0.62, 0.56, 0.50 ), ( 1.0 - smoothstep( 0.0, 0.014 + wide, vein ) ) * 0.45 );
    s.base = mix( white, red, red_ );
    float worn = smoothstep( 0.35, 0.7, walk.r + 0.25 * ( m1.r - 0.5 ) );
    s.base = mix( s.base, s.base * vec3( 0.84, 0.81, 0.77 ), 0.5 * worn );
    float j = lay.y + 0.003 * ( m3.r - 0.5 ) - 0.003 * smoothstep( 0.72, 0.8, m2.r ), soft = max( wide * 0.75, 0.0004 );
    float gap = ( 1.0 - smoothstep( 0.0011 - soft, 0.0011 + soft, j ) ) * clamp( 0.0022 / soft, 0.0, 1.0 );
    s.base = mix( s.base, vec3( 0.075, 0.060, 0.047 ), gap * 0.8 );
    s.rough = mix( 0.17, 0.33, worn ) + 0.12 * m2.g + 0.08 * ( m3.g - 0.5 ) + 0.4 * gap + ( hall ? 0.0 : 0.15 );
    vec2 lean = ( hash3( lay.zw + 77.0 ).xy - 0.5 ) * 0.005 + ( ON( 0.4, 0.0 ).ba - 0.5 ) * 0.010 + ( m2.ba - 0.5 ) * 0.008 * worn;
    s.slope += vec3( lean.x, 0.0, lean.y );
    s.under = even.y > 0.9 ? 1.0 : 0.0;
    endless( s, 0.010 + 0.02 * worn, 0.07, 6.0 );` };
