/**
 * What one sees through the windows of buses and trams: a long room with seats, people, poles and lamps, found along the line of sight. Vehicle axes: z
 * forward, y up, x to the left; metres.
 */
export const CABIN = /* glsl */ `
uniform highp sampler2D uRiders;
uniform vec2 uRiderScale;
float bHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
// Vienna D 302, 26 May 2018, Verkehrsmuseum Remise:
// commons.wikimedia.org/wiki/Category:Interiors_of_Vienna_tram_type_D
// Enamelled yellow tubes, a bright narrow reflection on the lit edge,
// dark collars, and a shadow across the underside of the overhead rail.
vec3 bTube( float u, float along, bool steel ) {
  float arc = sqrt( max( 0.0, 1.0 - u * u ) );
  float key = max( 0.0, 0.66 * arc + 0.75 * u );
  float gloss = pow( max( 0.0, 0.92 * arc + 0.39 * u ), 34.0 );
  vec3 finish = abs( along ) < 0.024 ? vec3( 0.14, 0.15, 0.16 ) : steel ? vec3( 0.48, 0.48, 0.46 ) : vec3( 0.96, 0.54, 0.012 );
  return finish * ( 0.17 + 0.42 * arc + 0.65 * key ) + 0.34 * gloss;
}
struct Cabin { vec3 tone; vec3 glow; float open; float far; };

/** where the line o + r t meets a ball stretched by s; -1 nowhere */
float bBall( vec3 o, vec3 r, vec3 s ) {
  vec3 a = o / s, b = r / s;
  float A = dot( b, b ), B = dot( a, b ), h = B * B - A * ( dot( a, a ) - 1.0 );
  return h < 0.0 ? - 1.0 : ( - B - sqrt( h ) ) / A;
}
/** a limb from a to b; k: how far along it was met */
float bLimb( vec3 o, vec3 r, vec3 a, vec3 b, float w, out float k ) {
  vec3 ba = b - a, oa = o - a;
  float bb = dot( ba, ba ), bd = dot( ba, r ), bo = dot( ba, oa ), rr = dot( r, r );
  float A = bb * rr - bd * bd, B = bb * dot( oa, r ) - bo * bd, C = bb * dot( oa, oa ) - bo * bo - w * w * bb, h = B * B - A * C;
  k = 0.0;
  if ( h < 0.0 ) return - 1.0;
  float t = ( - B - sqrt( h ) ) / A;
  k = ( bo + t * bd ) / bb;
  if ( k > 0.0 && k < 1.0 ) return t;
  k = clamp( k, 0.0, 1.0 );
  oa = o - a - ba * k;
  B = dot( r, oa );
  h = B * B - rr * ( dot( oa, oa ) - w * w );
  return h < 0.0 ? - 1.0 : ( - B - sqrt( h ) ) / rr;
}

/** somebody whose breast is at at; pose: 0 sits, 1 stands, 2 drives */
void bPerson( inout Cabin c, vec3 p, vec3 d, float l, vec3 at, float seed, int pose ) {
  vec2 gap = at.xz - p.xz;
  float reach = pose == 2 ? 0.52 : 0.4, past = dot( gap, d.xz ) / ( l * l );
  if ( past < 0.02 || past > c.far + 0.4 || abs( gap.x * d.z - gap.y * d.x ) / l > reach ) return;
  vec3 o = p - at, r = d;
  o.y -= 0.09 * ( fract( seed * 9.1 ) - 0.5 );
  float y = o.y + d.y * past;
  if ( y > 0.8 + 0.4 * abs( d.y / l ) ) return;
  // who stands looks anywhere, who sits may look aside
  float turn = pose == 1 ? seed * 40.0 : pose == 0 ? 0.5 * ( fract( seed * 6.3 ) - 0.5 ) : 0.0, co = cos( turn ), si = sin( turn );
  mat2 spin = mat2( co, si, - si, co );
  o.xz = spin * o.xz;
  r.xz = spin * r.xz;
  float best = c.far, t, k, big = 0.94 + 0.12 * fract( seed * 2.9 );
  vec3 n = vec3( 0.0 ), tone = vec3( 0.0 );
  vec3 skin = mix( vec3( 0.52, 0.31, 0.22 ), vec3( 0.17, 0.09, 0.055 ), step( 0.8, fract( seed * 7.7 ) ) );
  vec3 hair = mix( vec3( 0.025, 0.017, 0.012 ), vec3( 0.3, 0.19, 0.09 ), pow( fract( seed * 3.3 ), 3.0 ) );
  float pick = pose == 2 ? 0.4 : fract( seed * 5.1 );
  vec3 cloth = pick < 0.3 ? vec3( 0.03, 0.032, 0.04 ) : pick < 0.5 ? vec3( 0.03, 0.045, 0.09 ) : pick < 0.65 ? vec3( 0.2, 0.19, 0.17 ) : pick < 0.75 ? vec3( 0.28, 0.05, 0.05 ) : pick < 0.87 ? vec3( 0.42, 0.41, 0.38 ) : vec3( 0.09, 0.12, 0.07 );
  bool woman = pose != 2 && fract( seed * 4.7 ) > 0.5, bare = fract( seed * 8.3 ) > 0.6;
  vec3 shirt = pick < 0.5 ? vec3( 0.45, 0.48, 0.55 ) : cloth;
  // trunk and shoulders
  float wide = ( woman ? 0.155 : 0.18 ) * big;
  t = bBall( o - vec3( 0.0, 0.035, 0.0 ), r, vec3( wide, 0.34, 0.13 ) );
  if ( t > 0.0 && t < best ) {
    vec3 h = o + r * t;
    best = t;
    n = ( h - vec3( 0.0, 0.05, 0.0 ) ) / vec3( wide * wide, 0.176, 0.0156 );
    // what is worn under the jacket shows at the neck
    bool open = h.z > 0.0 && abs( h.x ) < ( h.y - 0.1 ) * 0.28;
    tone = open ? ( abs( h.x ) < 0.017 && pose == 2 ? vec3( 0.25, 0.02, 0.02 ) : shirt ) : cloth;
  }
  t = bLimb( o, r, vec3( - wide + 0.045, 0.285, - 0.01 ), vec3( wide - 0.045, 0.285, - 0.01 ), 0.068, k );
  if ( t > 0.0 && t < best ) {
    vec3 h = o + r * t;
    best = t;
    n = vec3( ( k - 0.5 ) * 0.03, h.y - 0.285, h.z + 0.01 );
    tone = h.z > 0.0 && abs( h.x ) < ( h.y - 0.1 ) * 0.28 ? shirt : cloth;
  }
  t = bLimb( o, r, vec3( 0.0, 0.3, - 0.01 ), vec3( 0.0, 0.48, 0.012 ), 0.053, k );
  if ( t > 0.0 && t < best ) {
    vec3 h = o + r * t;
    best = t;
    n = vec3( h.x, 0.0, h.z );
    tone = skin * 0.7;
  }
  // arms: on the lap, on a pole, on the wheel; legs
  for ( int j = 0; j < 2; j ++ ) {
    float s = j == 0 ? 1.0 : - 1.0;
    vec3 a = vec3( s * ( wide + 0.012 ), 0.275, - 0.01 ), e, h;
    if ( pose == 2 ) { e = vec3( s * 0.265, 0.03, 0.13 ); h = vec3( s * 0.17, 0.02, 0.39 ); }
    else if ( pose == 1 && ( j == 0 ) ) { e = vec3( s * 0.27, 0.36, 0.2 ); h = vec3( s * 0.2, 0.6, 0.27 ); }
    else if ( pose == 1 ) { e = vec3( s * 0.225, - 0.01, - 0.02 ); h = vec3( s * 0.215, - 0.25, 0.05 ); }
    else { e = vec3( s * 0.22, 0.0, 0.04 ); h = vec3( s * 0.06, - 0.12, 0.25 ); }
    t = bLimb( o, r, a, e, 0.05, k );
    if ( t > 0.0 && t < best ) { best = t; n = o + r * t - mix( a, e, k ); tone = cloth; }
    t = bLimb( o, r, e, h, 0.037, k );
    if ( t > 0.0 && t < best ) { best = t; n = o + r * t - mix( e, h, k ); tone = k > 0.8 || bare ? skin : cloth; }
    if ( y < - 0.1 ) {
      a = vec3( s * 0.085, - 0.3, 0.0 );
      t = bLimb( o, r, a, pose == 1 ? vec3( s * 0.1, - 1.0, 0.0 ) : vec3( s * 0.1, - 0.27, 0.4 ), 0.078, k );
      if ( t > 0.0 && t < best ) { best = t; n = o + r * t - mix( a, pose == 1 ? vec3( s * 0.1, - 1.0, 0.0 ) : vec3( s * 0.1, - 0.27, 0.4 ), k ); tone = vec3( 0.03, 0.036, 0.055 ); }
    }
  }
  if ( y > 0.3 ) {
    vec3 mid = vec3( 0.0, 0.555, 0.022 ), size = vec3( 0.074, 0.112, 0.094 );
    t = bBall( o - mid, r, size );
    if ( t > 0.0 && t < best ) {
      vec3 e = ( o + r * t - mid ) / size;
      best = t;
      n = e / size;
      // hollows of the eyes, brows, the shadow under the nose, lips
      float front = smoothstep( 0.2, 0.6, e.z );
      vec2 g = vec2( abs( e.x ) - 0.38, e.y - 0.06 );
      float dark = 0.62 * smoothstep( 1.0, 0.3, length( g / vec2( 0.24, 0.13 ) ) ) + 0.6 * smoothstep( 1.0, 0.4, length( ( g - vec2( 0.02, 0.2 ) ) / vec2( 0.26, 0.055 ) ) ) + 0.35 * smoothstep( 1.0, 0.3, length( ( e.xy + vec2( 0.0, 0.3 ) ) / vec2( 0.2, 0.06 ) ) );
      tone = skin * ( 1.0 - front * min( 0.85, dark ) );
      tone = mix( tone, vec3( 0.3, 0.09, 0.08 ) * ( skin.r + 0.4 ), front * 0.8 * smoothstep( 1.0, 0.5, length( ( e.xy + vec2( 0.0, 0.5 ) ) / vec2( 0.3, 0.065 ) ) ) );
    }
    t = bBall( o - vec3( 0.0, 0.535, 0.117 ), r, vec3( 0.013, 0.027, 0.019 ) );
    if ( t > 0.0 && t < best ) { best = t; n = vec3( ( o.x + r.x * t ) * 40.0, 0.2, 1.0 ); tone = skin * 1.05; }
    if ( ! woman ) {
      // the ear on the side one sees
      float ear = - sign( r.x );
      t = bBall( vec3( o.x * ear - 0.075, o.y - 0.545, o.z + 0.004 ), vec3( r.x * ear, r.yz ), vec3( 0.012, 0.03, 0.019 ) );
      if ( t > 0.0 && t < best ) { best = t; n = vec3( o.x + r.x * t, 0.0, - 0.02 ); tone = skin * 0.9; }
    }
    // hair lies round the head and leaves the face free
    mid = vec3( 0.0, 0.572, 0.0 );
    size = woman ? vec3( 0.084, 0.112, 0.108 ) : vec3( 0.081, 0.112, 0.105 );
    t = bBall( o - mid, r, size );
    if ( t > 0.0 && t < best ) {
      vec3 e = ( o + r * t - mid ) / size;
      float strand = 0.018 * sin( e.x * 43.0 + seed * 50.0 ) + 0.012 * sin( e.x * 97.0 ), part = ( fract( seed * 12.7 ) - 0.5 ) * 0.9;
      bool face = e.z > 0.1 + 0.25 * max( 0.0, e.y ) && e.y < ( woman ? 0.6 : 0.48 ) + strand - 0.3 * ( e.x - part ) * ( e.x - part );
      if ( ! face && e.y > ( woman ? - 1.0 : - 0.62 + 0.75 * smoothstep( - 0.75, 0.05, e.z ) + strand ) ) { best = t; n = e / size; tone = hair * ( 0.8 + 9.0 * abs( strand ) ); }
    }
    if ( woman ) {
      t = bBall( o - vec3( 0.0, 0.47, - 0.045 ), r, vec3( 0.088, 0.165, 0.06 ) );
      if ( t > 0.0 && t < best ) { best = t; n = ( o + r * t - vec3( 0.0, 0.47, - 0.045 ) ) * vec3( 1.0, 0.3, 1.6 ); tone = hair * ( 0.8 + 0.4 * sin( ( o.x + r.x * t ) * 400.0 ) ); }
    }
  }
  if ( best >= c.far ) return;
  vec3 h = o + r * best;
  n = normalize( n );
  float fold = textureLod( gGrain, vec2( h.x + h.z, h.y * 0.7 ) * 1.3 + seed * 9.0, 2.0 ).r;
  // daylight comes from the panes on both sides, a little from above
  n.xz = n.xz * spin;
  c.far = best;
  c.open = 0.0;
  c.glow = vec3( 0.0 );
  float lit = max( 0.0, dot( n, normalize( vec3( sign( p.x ) * 0.65, 0.8, 0.32 ) ) ) );
  float rim = pow( 1.0 - clamp( dot( n, -d ), 0.0, 1.0 ), 3.0 );
  float shade = 0.19 + 0.79 * lit + 0.34 * max( 0.0, n.y ) + 0.23 * abs( n.x );
  // Under the chin, under the arms and between the backs of the seats.
  shade *= mix( 0.48, 1.0, smoothstep( -0.3, 0.25, h.y ) );
  shade *= 1.0 - 0.55 * ( 1.0 - smoothstep( 0.0, 0.12, abs( h.y - 0.414 ) ) ) * ( 1.0 - smoothstep( 0.04, 0.13, abs( h.x ) ) );
  c.tone = tone * shade * ( 0.76 + 0.48 * fold ) + rim * vec3( 0.032, 0.033, 0.034 );
}

/**
 * p on the pane, d into the room, front: where the windscreen ends. nose: 0 a window in the side, 1 the windscreen of a bus, 2 that of a tram (whoever drives sits in the middle).
 */
Cabin bLook( float fleet, float doors, float offsetZ, vec3 p, vec3 d, float nose, float front, float full, float night, vec4 rider, float detail, float cover, vec2 sway, float footprint ) {
  bool above = p.y > 2.75;
  // B1 entry height 197 mm. See bkcw-bahnbilder.de/PictureGallery/pix/at/tram/wien/ulf_b1/
  bool ulf = fleet > 700.0, baden = fleet > 500.0 && fleet < 600.0;
  float fl = above ? 2.4 : ulf ? 0.197 : 0.36, ce = above ? 3.92 : 2.52, W = 1.12;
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
    float frame = min( min( q.y - fl - 0.86, ce - 0.22 - q.y ), ( 0.45 - abs( f - 0.5 ) ) * 1.52 );
    float seal = smoothstep( -0.042, -0.03, frame );
    c.tone = mix( vec3( 0.42, 0.405, 0.38 ), vec3( 0.016, 0.018, 0.02 ), seal );
    c.tone *= 0.6 + 0.4 * smoothstep( 0.0, 0.12, ce - q.y );
  } else if ( d.y > 0.0 ) {
    float vent = abs( abs( q.x ) - 0.79 );
    float rib = smoothstep( 0.22, 0.28, abs( fract( q.z * 24.0 ) - 0.5 ) );
    c.tone = vec3( 0.62, 0.59, 0.54 ) * ( 1.0 - 0.52 * rib * ( 1.0 - smoothstep( 0.095, 0.10, vent ) ) );
    c.tone *= 1.0 - 0.55 * smoothstep( 0.84, 1.12, abs( q.x ) );
    float strip = smoothstep( 0.075, 0.06, abs( abs( q.x ) - 0.52 ) );
    c.glow = vec3( 1.0, 0.96, 0.88 ) * strip * ( 0.12 + 1.5 * night );
  } else c.tone = vec3( 0.075, 0.08, 0.09 ) * ( 0.8 + 0.4 * bHash( floor( q.xz * 60.0 ) ) );
  // rows of seats, with somebody on some of them, people standing between
  float PITCH = 0.76, l = length( d.xz ), step_ = d.z > 0.0 ? 1.0 : - 1.0, row = floor( p.z / PITCH + 0.5 ) - step_;
  // behind the windscreen is the place of whoever drives
  float edge = nose > 0.5 ? front - 2.1 : 1e3;
  vec3 di = 1.0 / d;
  Cabin silhouettes = c;
  for ( int k = 0; k < 9; k ++ ) {
    float z = row * PITCH, first = ( z - step_ * 0.55 - p.z ) * di.z;
    if ( k > 1 && first > c.far ) break;
    if ( z < edge ) for ( int j = 0; j < 2; j ++ ) {
      float s = j == 0 ? 1.0 : - 1.0;
      if ( fleet > 300.0 && doors > 0.5 && ( s < 0.0 || doors > 8.5 ) ) {
        float localZ = z - offsetZ;
        if ( abs( doors > 7.5 ? abs( localZ ) - 1.55 : localZ - ( doors - 4.0 ) ) < 0.97 ) continue;
      }
      vec2 key = vec2( row, s );
      if ( detail == 0.0 && bHash( key ) < 0.2 ) {
        // room for a pram; somebody stands there
        if ( detail < 1.0 && ! above && bHash( key + 0.7 ) < 0.6 * full ) bPerson( silhouettes, p, d, l, vec3( s * 0.55, fl + 1.06, z ), bHash( key + 0.9 ), 1 );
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
        if ( u.x > 0.17 || ( part == 0 && length( max( u - vec2( 0.10, 0.26 ), 0.0 ) ) > 0.07 ) ) continue;
        c.far = t0;
        c.open = 0.0;
        c.glow = vec3( 0.0 );
        bool cloth = part == 0 ? d.z < 0.0 && t0 == lo.z && u.x < 0.145 : t0 == lo.y;
        // Red seat pans and backs, pale edging around the moulded shell.
        float bevel = min( 0.17 - u.x, 0.07 - length( max( u - vec2( 0.10, 0.26 ), 0.0 ) ) );
        float face = t0 == lo.y ? 1.0 : t0 == lo.z ? 0.78 : 0.57;
        float trim = 1.0 - smoothstep( 0.005, 0.014, bevel );
        // TW501 has peach seat shells, ULF a deeper red than the D.
        vec3 red = baden ? vec3( 0.82, 0.375, 0.196 ) : ulf ? vec3( 0.44, 0.023, 0.026 ) : vec3( 0.55, 0.013, 0.048 );
        c.tone = mix( cloth ? red : red * 0.68, vec3( 0.43, 0.42, 0.39 ), trim );
        c.tone *= face * ( 0.54 + 0.55 * smoothstep( -0.27, 0.31, h3.y ) );
        c.tone += 0.15 * smoothstep( 0.31, 0.33, h3.y );
      }
      if ( detail < 1.0 ) for ( int seat = 0; seat < 2; seat ++ ) {
        vec2 who = key * 3.0 + float( seat ) * 17.0;
        if ( bHash( who + 0.5 ) < 0.5 * full ) bPerson( silhouettes, p, d, l, vec3( s * ( seat == 0 ? 0.87 : 0.51 ), fl + 0.76, z + 0.17 ), bHash( who + 2.0 ), 0 );
      }
    }
    if ( detail < 1.0 && ! above && z < edge && bHash( vec2( row, 1.7 ) ) < 0.22 * full ) bPerson( silhouettes, p, d, l, vec3( 0.34 * ( bHash( vec2( row, 4.0 ) ) - 0.5 ), fl + 1.06, z + 0.4 ), bHash( vec2( row, 9.0 ) ), 1 );
    row += step_;
  }
  // yellow poles, upright at the aisle and along the ceiling
  for ( int k = 0; k < 5; k ++ ) {
    float side = k < 3 ? sign( p.x + 1e-3 ) : - sign( p.x + 1e-3 );
    float x = side * 0.3, along = p.z + d.z * ( x - p.x ) / d.x, z = ( floor( along / 1.52 ) + float( k - ( k > 2 ? 3 : 1 ) ) + 0.15 ) * 1.52;
    vec2 o = vec2( x, z ) - p.xz;
    float t = dot( o, d.xz ) / ( l * l ), off = abs( o.x * d.z - o.y * d.x ) / l;
    if ( t > 0.05 && t < c.far && off < 0.017 && ( nose < 0.5 || z < front - 1.7 ) ) {
      c.far = t;
      c.open = 0.0;
      c.glow = vec3( 0.0 );
      c.tone = bTube( ( o.x * d.z - o.y * d.x ) / ( l * 0.017 ), p.y + t * d.y - ce + 0.42, baden );
    }
  }
  for ( int k = 0; k < 2; k ++ ) {
    vec2 o = vec2( k == 0 ? 0.42 : - 0.42, ce - 0.42 ) - p.xy;
    float m = length( d.xy ), t = dot( o, d.xy ) / ( m * m ), off = abs( o.x * d.y - o.y * d.x ) / m;
    if ( t > 0.0 && t < c.far && off < 0.016 && ! above ) { c.far = t; c.open = 0.0; c.glow = vec3( 0.0 ); c.tone = bTube( ( o.x * d.y - o.y * d.x ) / ( m * 0.016 ), 1.0, baden ); }
    // A loop of red webbing over the longitudinal handrail.
    float u = ( ( k == 0 ? 0.42 : -0.42 ) - p.x + sway.y * ( ce - 0.42 - p.y ) ) / ( d.x + sway.y * d.y );
    if ( u > 0.0 && u < c.far && !above ) {
      vec3 at = p + u * d;
      float down = ce - 0.42 - at.y;
      float id = floor( ( at.z + 0.21 ) / 0.76 );
      float worn = bHash( vec2( id, float( k ) + 2.0 ) );
      float tilt = ( worn < 0.5 ? -1.0 : 1.0 ) * ( 0.035 + 0.14 * abs( worn - 0.5 ) );
      float z = abs( at.z + 0.21 - ( id + 0.5 ) * 0.76 - ( tilt + sway.x ) * down );
      float drop = 0.155 + 0.032 * fract( worn * 13.7 );
      float span = min( 0.062, 0.011 + 0.051 * down / drop );
      float strap = abs( length( vec2( z, max( down - drop, 0.0 ) ) ) - span );
      // Project the pixel cone to this strap. Unlike derivatives inside
      // a divergent ray traversal the footprint is defined at edges.
      float aa = max( 0.0001, footprint * ( 1.0 + u / max( 0.1, length( vViewPosition ) ) ) );
      float a = down >= 0.0 ? 1.0 - smoothstep( 0.011 - 0.6 * aa, 0.011 + 0.6 * aa, strap ) : 0.0;
      if ( a > 0.0 ) {
        float wear = worn * smoothstep( drop - 0.025, drop + 0.05, down );
        vec3 webbing = baden ? vec3( 0.14, 0.16, 0.17 ) : ulf ? vec3( 0.71, 0.53, 0.031 ) : mix( vec3( 0.42, 0.014, 0.021 ), vec3( 0.59, 0.067, 0.046 ), wear );
        c.far = mix( c.far, u, a );
        c.open *= 1.0 - a;
        c.glow *= 1.0 - a;
        c.tone = mix( c.tone, webbing * ( 1.0 - min( 0.55, strap * 38.0 ) ), a );
      }
    }
  }
  if ( nose > 0.5 && ! above ) {
    float at = nose < 1.5 ? 0.42 : 0.0;
    // board, wheel, and who sits there
    float t = ( 1.22 - p.y ) / d.y;
    vec3 h = p + d * t;
    if ( t > 0.0 && t < c.far && h.z > front - 0.72 + 0.2 * smoothstep( 0.3, 0.0, abs( h.x - at ) ) ) {
      c.far = t;
      c.open = 0.0;
      c.tone = vec3( 0.028 ) * ( 0.7 + 0.6 * bHash( floor( h.xz * 40.0 ) ) );
      float lamp = nose < 1.5 ? step( 0.985, bHash( floor( h.xz * 26.0 ) + 3.0 ) ) : 0.0;
      c.glow = lamp * mix( vec3( 0.1, 0.7, 0.2 ), vec3( 0.9, 0.3, 0.05 ), step( 0.5, bHash( floor( h.xz * 26.0 ) + 7.0 ) ) ) * 0.5;
    }
    // the wheel leans towards who holds it: rim, hub and three spokes
    if ( nose < 1.5 ) {
      vec3 hub = vec3( at, fl + 1.03, front - 0.86 ), out_ = vec3( 0.0, 0.88, - 0.475 );
      for ( int k = 0; k < 2; k ++ ) {
        t = dot( hub - out_ * 0.02 * float( k ) - p, out_ ) / dot( d, out_ );
        h = p + d * t - hub;
        vec2 u = vec2( h.x, dot( h, vec3( 0.0, 0.475, 0.88 ) ) );
        float ring = length( u );
        bool spoke = ring < 0.225 && ( abs( u.y + 0.02 ) < 0.018 || abs( u.x ) < 0.018 && u.y < 0.0 );
        if ( t > 0.0 && t < c.far && ( abs( ring - 0.225 ) < 0.016 || ring < 0.065 || spoke ) ) { c.far = t; c.open = 0.0; c.glow = vec3( 0.0 ); c.tone = vec3( k == 0 ? 0.04 : 0.015 ); }
      }
    }
    if ( detail < 1.0 ) bPerson( silhouettes, p, d, l, vec3( at, fl + 1.02, front - 1.26 ), 0.31, 2 );
    if ( nose > 1.5 ) {
      // Back shells of the two displays, with indicator lights at
      // their edges. The screens face the driver.
      t = ( front - 0.70 - p.z ) / d.z;
      h = p + t * d;
      vec2 panel = abs( vec2( abs( h.x ) - 0.24, h.y - 1.31 ) );
      if ( t > 0.0 && t < c.far && panel.x < 0.135 && panel.y < 0.092 ) {
        c.far = t;
        c.open = 0.0;
        c.tone = vec3( 0.027, 0.033, 0.04 ) * ( 1.0 - 0.45 * step( 0.62, fract( h.x * 95.0 ) ) );
        c.glow = vec3( 0.008, 0.1, 0.12 ) * step( 0.126, panel.x ) * step( panel.y, 0.016 );
      }
    }
    // the wall behind the cab, with its glass
    t = ( front - 1.75 - p.z ) / d.z;
    h = p + d * t;
    if ( t > 0.0 && t < c.far && ( h.y < fl + 1.0 || abs( h.x - at ) < 0.62 && ( abs( abs( h.x - at ) - 0.6 ) < 0.025 ) ) && ( nose > 1.5 || h.x > - 0.2 ) ) { c.far = t; c.open = 0.0; c.tone = vec3( 0.11, 0.115, 0.12 ); }
  }
  // The distant and detailed figures are tested against the same real
  // seat and rail depth. Crossfade only the visible layer.
  float obstruction = c.far;
  if ( silhouettes.far < obstruction ) {
    c.tone = mix( silhouettes.tone, c.tone, detail );
    c.open *= detail;
    c.glow *= detail;
    c.far = mix( silhouettes.far, c.far, detail );
  }
  if ( rider.a > 0.0 && rider.a < obstruction ) {
    detail *= cover;
    vec2 oct = floor( rider.rg / 64.0 ) / 15.5 - 1.0;
    vec3 n = vec3( oct, 1.0 - abs( oct.x ) - abs( oct.y ) );
    n.xy -= clamp( -n.z, 0.0, 1.0 ) * mix( vec2( -1.0 ), vec2( 1.0 ), step( 0.0, oct ) );
    n = normalize( vec3( -n.x, n.yz ) );
    vec3 cloth = pow( mod( rider.rgb, 64.0 ) / 63.0, vec3( 2.2 ) );
    float key = max( 0.0, dot( n, vec3( sign( p.x ) * 0.58, 0.78, 0.23 ) ) );
    c.tone = mix( c.tone, cloth * ( 0.25 + 0.76 * key + 0.25 * abs( n.x ) ), detail );
    c.far = mix( c.far, rider.a, detail );
    c.glow *= 1.0 - detail;
    c.open *= 1.0 - detail;
  }
  if ( nose > 1.5 && !above ) {
    // The cab is unlit at night. The tinted sliding door and its
    // fixed sidelights attenuate only what lies beyond the partition.
    float t = ( front - 1.75 - p.z ) / d.z;
    vec3 door = p + t * d;
    float lit = mix( 0.83, 0.30, night );
    if ( t > 0.0 && t < c.far ) {
      float jamb = abs( abs( door.x + 0.33 ) - 0.37 );
      float pane = smoothstep( 0.033, 0.043, jamb ) * smoothstep( 1.22, 1.27, door.y );
      pane *= 1.0 - smoothstep( 2.16, 2.21, door.y );
      float pass = pane * mix( 0.42, 0.19, night );
      c.tone = vec3( 0.019, 0.025, 0.033 ) + pass * c.tone;
      c.glow *= pass;
      c.open *= pass;
    }
    c.tone *= lit;
    if ( p.y > 2.5 || p.y + d.y * c.far > 2.5 ) c.glow *= 0.025;
    c.open *= lit;
  }
  return c;
}
`;
