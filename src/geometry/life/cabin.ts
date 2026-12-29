/**
 * What one sees through the windows of buses and trams: a long room with seats, people, poles and lamps, found along the line of sight. Vehicle axes: z
 * forward, y up, x to the left; metres.
 */
export const CABIN = /* glsl */ `
float bHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
/** something flat and round; how much its edge shows */
float bBlob( vec2 q, vec2 r ) { return dot( q / r, q / r ); }

struct Cabin { vec3 tone; vec3 glow; float open; float far; };

/** somebody whose breast is at at; turned to whoever looks, as wide as a body is */
void bPerson( inout Cabin c, vec3 p, vec3 d, float l, vec3 at, float seed, bool stands ) {
  vec2 o = at.xz - p.xz;
  float t = dot( o, d.xz ) / ( l * l );
  if ( t < 0.08 || t > c.far ) return;
  vec2 q = vec2( ( o.x * d.z - o.y * d.x ) / l, p.y + d.y * t - at.y - 0.09 * ( fract( seed * 9.1 ) - 0.5 ) );
  if ( abs( q.x ) > 0.26 || q.y > 0.72 ) return;
  // shoulders are broader than a chest is deep
  float broad = mix( 0.15, 0.225, abs( d.z ) / l ), hip = stands ? - 0.72 : - 0.32;
  float head = bBlob( q - vec2( 0.0, 0.54 ), vec2( 0.082, 0.115 ) );
  float chest = max( abs( q.x ) - broad + 0.5 * pow( max( 0.0, q.y - 0.22 ), 1.6 ), max( q.y - 0.41, hip - q.y ) );
  bool neck = abs( q.x ) < 0.052 && q.y > 0.3 && q.y < 0.5;
  if ( head > 1.0 && ! neck && chest > 0.0 ) return;
  c.far = t;
  c.open = 0.0;
  c.glow = vec3( 0.0 );
  vec3 skin = mix( vec3( 0.5, 0.31, 0.22 ), vec3( 0.2, 0.11, 0.07 ), step( 0.8, fract( seed * 7.7 ) ) );
  if ( head < 1.0 ) {
    // seen from the side hair covers the back of the head, long hair the neck as well
    float back = q.x * sign( d.x ) * abs( d.x ) / l, hair = max( step( 0.575, q.y + 0.25 * abs( q.x ) ), step( 0.012, back ) * step( 0.5, q.y ) );
    if ( d.z > 0.0 ) hair = max( hair, step( 0.47, q.y ) * step( abs( d.x ) / l, 0.7 ) );
    c.tone = mix( skin, mix( vec3( 0.03, 0.02, 0.015 ), vec3( 0.32, 0.2, 0.09 ), pow( fract( seed * 3.3 ), 3.0 ) ), hair ) * ( 1.0 - 0.5 * head );
  } else if ( chest > 0.0 ) c.tone = skin * 0.45;
  else {
    float k = fract( seed * 5.1 );
    vec3 cloth = k < 0.3 ? vec3( 0.03, 0.032, 0.04 ) : k < 0.5 ? vec3( 0.05, 0.075, 0.14 ) : k < 0.65 ? vec3( 0.2, 0.19, 0.17 ) : k < 0.75 ? vec3( 0.28, 0.05, 0.05 ) : k < 0.87 ? vec3( 0.42, 0.41, 0.38 ) : vec3( 0.09, 0.12, 0.07 );
    if ( stands && q.y < - 0.3 ) cloth = vec3( 0.03, 0.036, 0.055 );
    // an arm in front of the body
    float arm = smoothstep( 0.012, 0.0, abs( abs( q.x ) - broad * 0.62 ) ) * step( q.y, 0.2 );
    c.tone = cloth * ( 1.0 - 0.55 * pow( abs( q.x ) / broad, 2.0 ) ) * ( 1.0 - 0.4 * arm );
  }
}

/**
 * p on the pane, d into the room. nose: 0 a window in the side, 1 the windscreen of a bus, 2 that of a tram (whoever drives sits in the middle).
 */
Cabin bLook( vec3 p, vec3 d, float nose, float full, float night ) {
  bool above = p.y > 2.75;
  float fl = above ? 2.4 : 0.36, ce = above ? 3.92 : 2.52, W = 1.12;
  d += vec3( 1e-5 );
  Cabin c = Cabin( vec3( 0.1 ), vec3( 0.0 ), 0.0, 30.0 );
  // the shell of the room
  float tx = ( ( d.x > 0.0 ? W : - W ) - p.x ) / d.x, ty = ( ( d.y > 0.0 ? ce : fl ) - p.y ) / d.y;
  if ( nose < 0.5 ) tx = max( tx, 0.02 );
  c.far = min( tx, ty );
  vec3 q = p + d * c.far;
  if ( tx < ty ) {
    float f = fract( q.z / 1.52 );
    bool pane = q.y > fl + 0.86 && q.y < ce - 0.22 && abs( f - 0.5 ) < 0.45;
    c.open = pane ? 1.0 : 0.0;
    c.tone = q.y > fl + 0.86 ? vec3( 0.06 ) : vec3( 0.36, 0.37, 0.37 );
  } else if ( d.y > 0.0 ) {
    c.tone = vec3( 0.62 );
    float strip = smoothstep( 0.075, 0.06, abs( abs( q.x ) - 0.52 ) );
    c.glow = vec3( 1.0, 0.96, 0.88 ) * strip * ( 0.12 + 1.5 * night );
  } else c.tone = vec3( 0.075, 0.08, 0.09 ) * ( 0.8 + 0.4 * bHash( floor( q.xz * 60.0 ) ) );
  // rows of seats, with somebody on some of them, people standing between
  float PITCH = 0.76, l = length( d.xz ), step_ = d.z > 0.0 ? 1.0 : - 1.0, row = floor( p.z / PITCH + 0.5 ) - step_;
  // behind the windscreen is the place of whoever drives
  float from = nose > 0.5 ? 1.9 : - 1.0;
  vec3 di = 1.0 / d;
  for ( int k = 0; k < 9; k ++ ) {
    float z = row * PITCH, first = ( z - step_ * 0.55 - p.z ) * di.z;
    if ( k > 1 && first > c.far ) break;
    if ( abs( z - p.z ) > from ) for ( int j = 0; j < 2; j ++ ) {
      float s = j == 0 ? 1.0 : - 1.0;
      vec2 key = vec2( row, s );
      if ( bHash( key ) < 0.2 ) {
        // room for a pram; somebody stands there
        if ( ! above && bHash( key + 0.7 ) < full ) bPerson( c, p, d, l, vec3( s * 0.55, fl + 1.06, z ), bHash( key + 0.9 ), true );
        continue;
      }
      // a bench for two: seat, back, and the leg it stands on
      for ( int part = 0; part < 2; part ++ ) {
        vec3 mid = part == 0 ? vec3( s * 0.69, fl + 0.76, z ) : vec3( s * 0.69, fl + 0.42, z + 0.2 ), h = part == 0 ? vec3( 0.36, 0.33, 0.035 ) : vec3( 0.36, 0.045, 0.2 );
        vec3 a = ( mid - h - p ) * di, b = ( mid + h - p ) * di, lo = min( a, b ), hi = max( a, b );
        float t0 = max( lo.x, max( lo.y, lo.z ) ), t1 = min( hi.x, min( hi.y, hi.z ) );
        if ( t0 > t1 || t0 < 0.0 || t0 > c.far ) continue;
        vec3 h3 = p + d * t0 - mid;
        // two backs with a gap and round shoulders
        vec2 u = vec2( abs( abs( h3.x ) - 0.18 ), h3.y );
        if ( part == 0 && ( length( max( u - vec2( 0.1, 0.26 ), 0.0 ) ) > 0.07 ) ) continue;
        c.far = t0;
        c.open = 0.0;
        bool cloth = part == 0 ? d.z < 0.0 && t0 == lo.z && u.x < 0.145 : t0 == lo.y;
        c.tone = cloth ? mix( vec3( 0.3, 0.025, 0.03 ), vec3( 0.12, 0.014, 0.03 ), step( 0.5, fract( ( h3.x + h3.y ) * 11.0 ) ) ) : vec3( 0.17, 0.175, 0.18 );
        c.tone *= 0.65 + 0.35 * smoothstep( - 0.3, 0.25, h3.y );
      }
      for ( int seat = 0; seat < 2; seat ++ ) {
        vec2 who = key * 3.0 + float( seat ) * 17.0;
        if ( bHash( who + 0.5 ) < 0.5 * full ) bPerson( c, p, d, l, vec3( s * ( seat == 0 ? 0.87 : 0.51 ), fl + 0.76, z + 0.17 ), bHash( who + 2.0 ), false );
      }
    }
    if ( ! above && abs( z - p.z ) > from && bHash( vec2( row, 1.7 ) ) < 0.4 * full ) bPerson( c, p, d, l, vec3( 0.34 * ( bHash( vec2( row, 4.0 ) ) - 0.5 ), fl + 1.06, z + 0.4 ), bHash( vec2( row, 9.0 ) ), true );
    row += step_;
  }
  // yellow poles, upright at the aisle and along the ceiling
  for ( int k = 0; k < 5; k ++ ) {
    float side = k < 3 ? sign( p.x + 1e-3 ) : - sign( p.x + 1e-3 );
    float x = side * 0.3, along = p.z + d.z * ( x - p.x ) / d.x, z = ( floor( along / 1.52 ) + float( k - ( k > 2 ? 3 : 1 ) ) + 0.15 ) * 1.52;
    vec2 o = vec2( x, z ) - p.xz;
    float t = dot( o, d.xz ) / ( l * l ), off = abs( o.x * d.z - o.y * d.x ) / l;
    if ( t > 0.05 && t < c.far && off < 0.017 && ( nose < 0.5 || abs( z - p.z ) > 1.2 ) ) {
      c.far = t;
      c.open = 0.0;
      c.tone = vec3( 0.75, 0.5, 0.02 ) * ( 1.0 - 0.6 * off / 0.017 );
    }
  }
  for ( int k = 0; k < 2; k ++ ) {
    vec2 o = vec2( k == 0 ? 0.42 : - 0.42, ce - 0.42 ) - p.xy;
    float m = length( d.xy ), t = dot( o, d.xy ) / ( m * m ), off = abs( o.x * d.y - o.y * d.x ) / m;
    if ( t > 0.0 && t < c.far && off < 0.016 && ! above ) { c.far = t; c.open = 0.0; c.tone = vec3( 0.75, 0.5, 0.02 ) * ( 1.0 - 0.6 * off / 0.016 ); }
  }
  if ( nose > 0.5 && ! above ) {
    float at = nose < 1.5 ? 0.42 : 0.0;
    // board, wheel, and who sits there
    float t = ( fl + 0.86 - p.y ) / d.y;
    vec3 h = p + d * t;
    if ( t > 0.0 && t < c.far && abs( h.z - p.z ) < 0.55 ) {
      c.far = t;
      c.open = 0.0;
      c.tone = vec3( 0.028 ) * ( 0.7 + 0.6 * bHash( floor( h.xz * 40.0 ) ) );
      float lamp = step( 0.985, bHash( floor( h.xz * 26.0 ) + 3.0 ) );
      c.glow = lamp * mix( vec3( 0.1, 0.7, 0.2 ), vec3( 0.9, 0.3, 0.05 ), step( 0.5, bHash( floor( h.xz * 26.0 ) + 7.0 ) ) ) * 0.5;
    }
    t = ( d.z > 0.0 ? 0.62 : - 0.62 ) / d.z;
    h = p + d * t;
    float ring = length( ( h.xy - vec2( at, fl + 0.98 ) ) * vec2( 1.0, 1.35 ) );
    if ( nose < 1.5 && t < c.far && abs( ring - 0.215 ) < 0.016 ) { c.far = t; c.open = 0.0; c.tone = vec3( 0.025 ); }
    bPerson( c, p, d, l, vec3( at, fl + 1.02, p.z - 1.0 ), 0.31, false );
    // the wall behind the cab, with its glass
    t = ( d.z > 0.0 ? 1.55 : - 1.55 ) / d.z;
    h = p + d * t;
    if ( t < c.far && ( h.y < fl + 1.0 || abs( h.x - at ) < 0.62 && ( abs( abs( h.x - at ) - 0.6 ) < 0.025 ) ) && ( nose > 1.5 || h.x > - 0.2 ) ) { c.far = t; c.open = 0.0; c.tone = vec3( 0.11, 0.115, 0.12 ); }
  }
  return c;
}
`;
