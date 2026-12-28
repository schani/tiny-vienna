import { STUFF } from '../geometry/dom/insideKit';
import { FROM, STEP } from '../geometry/dom/encode';

/** Shaders for the inside of the cathedral, see nave.ts. Everything is reckoned in the cathedral's own axes, in metres. */

/** corner, size in metres and cells of the grid the light is baked into, see scripts/bake_dom_light.ts */
export const BOX = { from: [-31.5, 0, -35.2], size: [106, 29, 72], cells: [106, 29, 72], coarse: [53, 15, 36] } as const;

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const vec = (v: readonly number[]) => `vec3( ${v.map(f).join(', ')} )`;
const WHAT = STUFF.map((s, i) => `const int ${s.toUpperCase()} = ${i};`).join('\n');

export const VERTEX = /* glsl */ `
in uvec4 aAt;
in vec3 aNor;
in vec3 aCol;
in vec2 aUv;
uniform mat4 uClip;
uniform vec4 uCut;
out vec3 vP, vN, vC;
out vec2 vUv;
flat out int vStuff;
invariant gl_Position;
void main() {
  vP = vec3( aAt.xyz ) / ${f(STEP)} + ${vec(FROM)};
  vN = aNor;
  vC = aCol * aCol;
  vUv = aUv;
  vStuff = int( aAt.w );
  gl_Position = uClip * vec4( vP, 1.0 );
#ifdef MIRROR
  gl_ClipDistance_ = vP.y;
#endif
}`.replace('  gl_ClipDistance_ = vP.y;\n', '');

export const DEPTH_ONLY = /* glsl */ `
precision highp float;
in vec3 vP;
void main() {}
`;

/** what the sun sees of the windows: the colour that comes through */
export const NOISE = /* glsl */ `
float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
vec3 hash3( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yxz + 33.33 ); return fract( ( q.xxy + q.yzz ) * q.zyx ); }
`;
export const PANES = /* glsl */ `
/** colour of the leaded glass at a place on the wall; w: 1 in the panes, 0 on the leads */
vec4 mosaic( vec2 q, float wide ) {
  vec2 s = vec2( 0.168, 0.205 );
  vec2 c = q / s, i = floor( c ), g = ( c - i ) * s;
  vec3 h = hash3( i + 31.0 );
  // some panes are cut in two
  if ( h.z > 0.82 ) { float m = step( s.y * 0.5, g.y ); h = hash3( i * 2.0 + vec2( m, 77.0 ) ); g.y = mod( g.y, s.y * 0.5 ); s.y *= 0.5; }
  vec3 pale = vec3( 0.80, 0.86, 0.86 );
  vec3 tint = h.x < 0.40 ? pale : h.x < 0.58 ? vec3( 0.62, 0.74, 0.90 ) : h.x < 0.70 ? vec3( 0.66, 0.62, 0.86 ) : h.x < 0.82 ? vec3( 0.92, 0.84, 0.58 ) : h.x < 0.90 ? vec3( 0.68, 0.84, 0.74 ) : h.x < 0.96 ? vec3( 0.44, 0.58, 0.86 ) : vec3( 0.88, 0.62, 0.60 );
  tint *= 0.78 + 0.34 * h.y;
  vec2 e = min( g, s - g );
  float lead = smoothstep( 0.004, 0.004 + max( 0.004, wide ), min( e.x, e.y ) );
  return vec4( tint, mix( 0.9, lead, clamp( 0.05 / max( wide, 1e-4 ), 0.0, 1.0 ) ) );
}
/** figures under canopies in deep colours, one above the other; seen from far below */
vec4 figures( vec2 q, float wide ) {
  float row = 1.55;
  vec2 cell = vec2( floor( q.x / 0.86 ), floor( q.y / row ) );
  vec2 m = vec2( fract( q.x / 0.86 ) - 0.5, fract( q.y / row ) );
  // small pieces of odd shape
  vec2 u = q / 0.105 + 0.35 * vec2( sin( q.y * 21.0 ), cos( q.x * 23.0 ) );
  vec2 b = floor( u ), g = u - b;
  float d1 = 9.0, d2 = 9.0; vec2 id = b;
  for ( int y = - 1; y <= 1; y ++ ) for ( int x = - 1; x <= 1; x ++ ) {
    vec2 n = vec2( x, y ), o = hash3( b + n ).xy * 0.8 + 0.1;
    float d = length( n + o - g );
    if ( d < d1 ) { d2 = d1; d1 = d; id = b + n; } else d2 = min( d2, d );
  }
  vec3 h = hash3( id + 5.0 );
  vec3 k = hash3( cell + 9.0 );
  float body = smoothstep( 0.02, - 0.02, abs( m.x ) - 0.22 * ( 1.0 - 0.45 * smoothstep( 0.35, 0.72, m.y ) ) - 0.03 * sin( m.y * 19.0 ) ) * step( 0.1, m.y ) * step( m.y, 0.74 );
  float head = smoothstep( 0.115, 0.10, length( ( m - vec2( 0.0, 0.70 ) ) * vec2( 1.0, 1.55 ) ) );
  float halo = smoothstep( 0.20, 0.185, length( ( m - vec2( 0.0, 0.71 ) ) * vec2( 1.0, 1.55 ) ) );
  vec3 blue = mix( vec3( 0.03, 0.10, 0.62 ), vec3( 0.10, 0.30, 0.85 ), h.y ), red = mix( vec3( 0.62, 0.02, 0.03 ), vec3( 0.85, 0.10, 0.05 ), h.y );
  vec3 gold = mix( vec3( 0.95, 0.60, 0.08 ), vec3( 1.0, 0.82, 0.30 ), h.y ), green = mix( vec3( 0.03, 0.36, 0.14 ), vec3( 0.18, 0.62, 0.25 ), h.y ), white = vec3( 0.86, 0.86, 0.72 );
  vec3 ground = mod( cell.x + cell.y, 2.0 ) < 1.0 ? blue : red, other = mod( cell.x + cell.y, 2.0 ) < 1.0 ? red : blue;
  vec3 c = mix( ground, h.x > 0.86 ? other : ground, 1.0 );
  // canopy and foot
  if ( m.y > 0.84 || m.y < 0.09 ) c = h.x < 0.45 ? white : h.x < 0.75 ? gold : other;
  c = mix( c, h.x < 0.75 ? gold : red, halo );
  vec3 robe = k.x < 0.3 ? green : k.x < 0.55 ? other : k.x < 0.8 ? white : vec3( 0.45, 0.10, 0.42 );
  c = mix( c, m.x * ( k.y - 0.5 ) > 0.0 ? robe : ( h.x < 0.7 ? other : gold ), body );
  c = mix( c, vec3( 0.92, 0.70, 0.52 ), head );
  float rim = min( 0.5 - abs( m.x ), 9.0 );
  if ( rim < 0.055 ) c = fract( q.y / 0.13 ) < 0.5 ? red : ( h.x < 0.5 ? white : blue );
  float lead = smoothstep( 0.02, 0.02 + max( 0.05, wide * 9.0 ), d2 - d1 );
  return vec4( c, mix( 0.8, lead, clamp( 0.03 / max( wide, 1e-4 ), 0.0, 1.0 ) ) );
}
`;
export const GLASS_COLOR = /* glsl */ `
precision highp float;
precision highp int;
in vec3 vP, vN, vC;
in vec2 vUv;
flat in int vStuff;
layout( location = 0 ) out vec4 outColor;
${WHAT}
${NOISE}
${PANES}
void main() {
  vec3 n = normalize( vN );
  vec2 q = vec2( dot( vP.xz, normalize( vec2( - n.z, n.x ) + 1e-5 ) ), vP.y );
  vec4 c = vStuff == STAINED ? figures( q, 0.04 ) : mosaic( q, 0.03 );
  outColor = vec4( sqrt( c.rgb * vC * c.w ), 1.0 );
}`;

export const FRAGMENT = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler3D;
precision highp sampler2DShadow;
in vec3 vP, vN, vC;
in vec2 vUv;
flat in int vStuff;
layout( location = 0 ) out vec4 outColor;
layout( location = 1 ) out vec4 outNormal;

uniform sampler3D uSkyL, uSkyD, uLampL, uLampD, uSunA, uSunB;
uniform float uSunMix, uBaked;
uniform sampler2D uGrain, uSheet, uGlow, uAo, uUnder, uDust;
uniform sampler2DShadow uShade;
uniform mat4 uShadeAt;
uniform mat3 uLook;
uniform vec3 uEye, uSun, uSunLight, uZenith, uHorizon;
uniform float uLamps, uNight, uTime, uDay, uGain;
uniform vec2 uPixels;
${WHAT}
${NOISE}
${PANES}
const float PI = 3.14159265;

vec3 cell( vec3 p ) { return ( p - ${vec(BOX.from)} ) / ${vec(BOX.size)}; }
struct Bath { vec3 light; vec3 dir; };
/** light from the grid: how much passes, and the way most of it comes */
Bath bath( vec3 p ) {
  vec3 c = cell( p );
  vec3 a = texture( uSkyL, c ).rgb, b = texture( uLampL, c ).rgb;
  vec3 d = texture( uSkyD, c ).rgb * 2.0 - 1.0, e = texture( uLampD, c ).rgb * 2.0 - 1.0;
  vec4 s = mix( texture( uSunA, c ), texture( uSunB, c ), uSunMix );
  vec3 day = ( uZenith * 0.45 + uHorizon * 0.55 ) * uDay;
  vec3 A = a * day, B = b * uLamps, C = s.a * s.a / 16.0 * uSunLight * vec3( 1.0, 0.93, 0.80 );
  vec3 w = vec3( 0.3, 0.6, 0.1 );
  float x = dot( A, w ), y = dot( B, w ), z = dot( C, w );
  Bath r;
  r.light = A + B + C;
  r.dir = ( d * x + e * y + ( s.rgb * 2.0 - 1.0 ) * z ) / max( 1e-6, x + y + z );
  if ( uBaked < 0.5 ) { r.light = day * 0.10 + uLamps * vec3( 0.05, 0.035, 0.02 ); r.dir = vec3( 0.0, 0.25, 0.0 ); }
  return r;
}
/** what falls on a surface that faces n, over pi */
vec3 fall( Bath b, vec3 n ) {
  float l = min( length( b.dir ), 0.98 ), c = l > 1e-4 ? dot( n, b.dir ) / l : 0.0;
  // sharper than a cosine where the light is of one direction; the mean over all n stays the same
  float q = 0.5 + 0.5 * c, p = 1.0 + 2.0 * l, a = ( 1.0 - l ) / ( 1.0 + l );
  return b.light * ( a + ( 1.0 - a ) * ( p + 1.0 ) * pow( q, p ) );
}

/** the sun through the glass: colour, with an edge as soft as the way is long */
vec3 sunlight( vec3 p, vec3 n, int taps ) {
  float c = dot( n, uSun );
  if ( c <= 0.0 || uSunLight.g < 0.003 ) return vec3( 0.0 );
  vec4 s = uShadeAt * vec4( p + n * 0.035 + uSun * 0.02, 1.0 );
  if ( any( lessThan( s.xyz, vec3( 0.0 ) ) ) || any( greaterThan( s.xyz, vec3( 1.0 ) ) ) ) return vec3( 0.0 );
  float turn = 6.283 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  vec2 wide = vec2( length( uShadeAt[ 0 ].xyz ), 0.0 );
  vec2 r = 0.075 * vec2( length( vec3( uShadeAt[ 0 ].x, uShadeAt[ 1 ].x, uShadeAt[ 2 ].x ) ), length( vec3( uShadeAt[ 0 ].y, uShadeAt[ 1 ].y, uShadeAt[ 2 ].y ) ) );
  float open = 0.0;
  vec3 tint = vec3( 0.0 );
  for ( int i = 0; i < taps; i ++ ) {
    float a = turn + float( i ) * 2.39996, d = sqrt( ( float( i ) + 0.5 ) / float( taps ) );
    vec2 o = vec2( cos( a ), sin( a ) ) * d * r;
    float v = texture( uShade, vec3( s.xy + o, s.z - 0.0002 ) );
    if ( v > 0.0 ) { vec3 g = texture( uGlow, s.xy + o * 1.7 ).rgb; tint += g * g * v; }
    open += v;
  }
  return tint / float( taps ) * c;
}

/** a mirror image of the room: windows in the aisle walls, lamps, stone */
vec3 around( vec3 p, vec3 r, float rough ) {
  Bath far = bath( p + r * ( 2.5 + 3.0 * hash( floor( p.xz * 0.7 ) ) ) );
  vec3 c = fall( far, r ) * 0.55;
  float side = r.z > 0.0 ? 1.0 : - 1.0;
  float t = ( 0.8 + side * 16.9 - p.z ) / ( abs( r.z ) < 1e-3 ? 1e-3 * side : r.z );
  if ( t > 0.0 && t < 60.0 ) {
    vec3 h = p + r * t;
    float soft = 0.15 + rough * t * 1.1;
    float bay = abs( mod( h.x + 18.6, 4.9 ) - 2.45 );
    float w = smoothstep( 1.25 + soft, 1.25 - min( soft, 1.2 ), bay ) * smoothstep( 6.0 - soft, 6.0 + soft, h.y ) * smoothstep( 18.0 + soft, 18.0 - soft, h.y );
    w *= smoothstep( - 18.6, - 17.0, h.x ) * smoothstep( 60.0, 57.0, h.x );
    // piers and altars stand before some of them
    w *= 0.35 + 0.5 * hash( vec2( floor( ( h.x + 18.6 ) / 4.9 ), floor( p.x * 0.4 ) + side ) );
    c = mix( c, ( uZenith * 0.45 + uHorizon * 0.55 ) * uDay * 0.75, w * min( 1.0, 1.4 / soft ) );
  }
  return c;
}

vec4 grain( vec2 q ) { return texture( uGrain, q ); }
/** grain laid on along the axis a face looks at most */
vec4 grit( vec3 p, vec3 n, float s ) {
  vec3 a = abs( n );
  return a.y > max( a.x, a.z ) ? grain( p.xz * s ) : a.x > a.z ? grain( p.zy * s ) : grain( p.xy * s );
}
/** slope of a height that is known on the screen only */
vec3 bump( vec3 n, float h, float deep ) {
  vec3 x = dFdx( vP ), y = dFdy( vP );
  vec3 a = cross( y, n ), b = cross( n, x );
  float det = dot( x, a );
  vec3 g = sign( det ) * ( dFdx( h ) * a + dFdy( h ) * b );
  return normalize( abs( det ) * n - clamp( deep, - 1.0, 1.0 ) * g );
}

void room() {
  vec3 V = normalize( uEye - vP );
  // the way the face itself looks, toward the eye
  vec3 face = cross( dFdx( vP ), dFdy( vP ) );
  face = dot( face, face ) > 1e-20 ? normalize( face ) : V;
  if ( dot( face, V ) < 0.0 ) face = - face;
  vec3 n = dot( vN, vN ) > 1e-3 ? normalize( vN ) : face;
  if ( dot( n, face ) < 0.0 ) n = - n;
  vec3 even = n;
  float away = distance( uEye, vP );
  // metres a pixel covers
  float wide = max( length( dFdx( vP ) ), length( dFdy( vP ) ) );
  vec3 base = vC;
  float rough = 0.85, metal = 0.0, polish = 0.04, dim = 1.0;
  vec3 glow = vec3( 0.0 );
  vec3 across = normalize( vec3( - n.z, 0.0, n.x ) + vec3( 1e-5, 0.0, 0.0 ) );
  vec2 q = vec2( dot( vP, across ), vP.y );
  vec4 g1 = grit( vP, n, 0.31 ), g2 = grit( vP + 3.7, n, 1.9 ), g3 = grit( vP, n, 0.055 );
  float fine = clamp( 0.012 / max( wide, 1e-4 ), 0.0, 1.0 );
  float under = 0.0;

  if ( vStuff == GLASS || vStuff == STAINED ) {
    vec4 c = vStuff == GLASS ? mosaic( q, wide ) : figures( q, wide );
    // bright sky above, houses below; the sun behind it makes the glass burn
    vec3 out_ = - V;
    vec3 sky = mix( uHorizon, uZenith, 0.25 + 0.5 * clamp( out_.y, 0.0, 1.0 ) ) * uDay;
    float roofs = smoothstep( - 0.05, 0.16, out_.y + 0.05 * g3.r );
    sky *= mix( 0.45, 1.0, roofs );
    float through = max( 0.0, dot( out_, uSun ) );
    sky += uSunLight * ( 0.05 + 0.35 * pow( through, 6.0 ) + 1.5 * pow( through, 60.0 ) ) * max( 0.0, dot( - n, uSun ) );
    float ripple = 0.86 + 0.28 * g2.r;
    vec3 col = c.rgb * vC * ripple;
    glow = col * sky * c.w * ( vStuff == STAINED ? 1.5 : 1.0 );
    base = vec3( 0.03 ) + 0.04 * c.rgb;
    rough = 0.15;
    outColor = vec4( glow + fall( bath( vP + n * 0.7 ), n ) * base + around( vP, reflect( - V, n ), 0.1 ) * 0.05, 1.0 );
    outNormal = vec4( normalize( uLook * even ) * 0.5 + 0.5, 1.0 );
    return;
  }
  if ( vStuff == FLAME ) {
    float s = 0.85 + 0.15 * sin( uTime * 9.0 + vP.x * 31.0 + vP.z * 17.0 ) * sin( uTime * 5.3 + vP.z * 11.0 );
    outColor = vec4( vC * vec3( 9.0, 5.2, 1.9 ) * 0.55 * s * mix( 1.0, max( 0.15, 1.0 - 1.2 * fract( vP.y ) ), 0.0 ), 1.0 );
    outNormal = vec4( normalize( uLook * even ) * 0.5 + 0.5, 1.0 );
    return;
  }
  if ( vStuff == LAMP ) glow = vC * vec3( 6.0, 4.5, 2.9 ) * 0.5 * uLamps;

  float dirt = smoothstep( 0.35, 0.85, g3.r + 0.35 * ( g1.r - 0.5 ) );
  if ( vStuff == PLAIN || vStuff == BLOCK ) {
    // squared stone: rows of uneven height
    float high = 0.46, row = floor( q.y / high ), v = q.y - row * high;
    float long_ = vStuff == BLOCK ? 0.95 : 0.0;
    vec3 h = hash3( vec2( row, 3.0 ) );
    vec2 e = vec2( 9.0, min( v, high - v ) );
    vec3 k = h;
    if ( vStuff == BLOCK ) {
      float x = q.x / long_ + h.x * 7.0 + 0.5 * mod( row, 2.0 ), i = floor( x );
      float cut = 0.12 * ( hash( vec2( i, row ) ) - 0.5 );
      x -= cut; i = floor( x );
      e.x = min( x - i, 1.0 - x + i ) * long_;
      k = hash3( vec2( i, row + 91.0 ) );
    } else k = mix( vec3( 0.5 ), hash3( vec2( row, floor( vP.x * 0.2 ) + 7.0 * floor( vP.z * 0.2 ) ) ), 0.7 );
    float joint = 1.0 - smoothstep( 0.003, 0.0075 + wide, min( e.x, e.y ) );
    joint *= clamp( 0.03 / max( wide, 1e-4 ), 0.0, 1.0 ) * ( vStuff == BLOCK ? 1.0 : 0.55 ) * step( abs( n.y ), 0.7 );
    base *= mix( 0.84, 1.13, k.x );
    base = mix( base, base * vec3( 1.06, 0.99, 0.88 ), k.y * 0.8 );
    base *= 1.0 + 0.32 * ( g1.r - 0.5 ) + 0.30 * ( g2.g - 0.5 ) * fine;
    base *= mix( 1.0, 0.70, dirt * 0.7 );
    // hands and shoulders have darkened the stone low down, dust lies on what is level
    base *= mix( 0.72, 1.0, smoothstep( 0.3, 2.6, vP.y + 0.8 * g1.r ) );
    base = mix( base, vec3( 0.33, 0.30, 0.26 ), 0.35 * smoothstep( 0.6, 0.95, n.y ) * step( 2.0, vP.y ) );
    base = mix( base, base * 0.52, joint );
    n = bump( n, ( g2.g * 0.0026 + g1.r * 0.007 + grit( vP, n, 6.0 ).g * 0.0007 ) * fine - joint * 0.004, 1.0 );
    rough = 0.88 - 0.12 * k.z;
  } else if ( vStuff == PLASTER ) {
    base *= 1.0 + 0.20 * ( g1.r - 0.5 ) + 0.10 * ( g3.r - 0.5 );
    // fine cracks and the damp of centuries
    base = mix( base, base * vec3( 0.78, 0.74, 0.68 ), dirt * 0.6 );
    n = bump( n, g1.r * 0.010 * fine, 1.0 );
    rough = 0.95;
  } else if ( vStuff == MARBLE || vStuff == RED ) {
    vec3 w = vP * 1.4 + 0.8 * vec3( g1.r, g1.g, g2.r );
    float vein = abs( grit( w, n, 0.42 ).r - 0.5 ) * 2.0;
    float cloud = grit( vP, n, 0.72 ).r, spot = grit( vP + 9.0, n, 2.7 ).g;
    base *= 0.55 + 0.85 * cloud;
    float dark = dot( base, vec3( 0.4, 0.5, 0.1 ) ) < 0.03 ? 0.3 : 1.0;
    // pale pebbles in the red limestone, and small dark ones
    base = mix( base, base * vec3( 1.7, 1.75, 1.8 ) + vec3( 0.10, 0.085, 0.075 ) * dark, smoothstep( 0.54, 0.70, spot ) * 0.62 );
    base *= 1.0 - 0.45 * smoothstep( 0.60, 0.74, grit( vP + 4.0, n, 4.1 ).b );
    base = mix( base, base * 1.5 + vec3( 0.16, 0.14, 0.12 ) * dark, ( 1.0 - smoothstep( 0.0, 0.035, vein ) ) * 0.6 );
    rough = 0.10 + 0.10 * g2.r;
    polish = 0.055;
  } else if ( vStuff == GILT || vStuff == BRASS || vStuff == SILVER || vStuff == LEAF ) {
    metal = 1.0;
    rough = ( vStuff == GILT ? 0.36 : vStuff == LEAF ? 0.42 : 0.24 ) + 0.18 * ( g2.r - 0.5 );
    base *= 0.92 + 0.3 * ( g1.r - 0.5 );
    // worn to the red ground, dark in the hollows
    if ( vStuff == GILT || vStuff == LEAF ) { float worn = smoothstep( 0.70, 0.86, g2.r + 0.2 * ( g1.r - 0.5 ) ); base = mix( base, vec3( 0.18, 0.055, 0.03 ), worn * 0.45 ); metal = 1.0 - 0.7 * worn; }
    n = bump( n, g2.g * 0.0012 * fine, 1.0 );
  } else if ( vStuff == WOOD ) {
    vec3 a = abs( even );
    vec2 w = a.y > max( a.x, a.z ) ? vec2( vP.x * 9.0, vP.z * 0.7 ) : vec2( q.x * 9.0, q.y * 0.7 );
    float ring = grain( w * vec2( 0.55, 0.32 ) ).r, line = grain( w * vec2( 1.9, 0.12 ) ).g;
    base *= 0.70 + 0.55 * ring + 0.26 * ( line - 0.5 ) * fine;
    rough = 0.34 + 0.22 * line;
    n = bump( n, line * 0.0007 * fine, 1.0 );
  } else if ( vStuff == IRON ) {
    metal = 0.75; rough = 0.48 + 0.2 * g2.r;
    base *= 0.8 + 0.4 * g2.r;
  } else if ( vStuff == CLOTH ) {
    base *= 0.9 + 0.2 * g2.g;
    rough = 1.0;
  } else if ( vStuff == PAINT || vStuff == SCRIPT ) {
    vec4 s = texture( uSheet, vUv );
    base = s.rgb * vC;
    // old varnish
    rough = vStuff == PAINT ? 0.30 : 0.6;
    if ( vStuff == PAINT ) n = bump( n, g2.g * 0.0011 * fine, 1.0 );
  } else if ( vStuff == FLOOR ) {
    // squares of 45 cm laid on their corners
    float side = 0.46;
    vec2 d = mat2( 0.70711, 0.70711, - 0.70711, 0.70711 ) * vec2( vP.x, vP.z - 0.8 ) / side;
    vec2 i = floor( d ), u = d - i;
    float even_ = mod( i.x + i.y, 2.0 );
    vec3 h = hash3( i + 400.0 );
    vec2 e2 = min( u, 1.0 - u ) * side;
    float gap = 1.0 - smoothstep( 0.0014, 0.003 + wide * 0.8, min( e2.x, e2.y ) );
    gap *= clamp( 0.012 / max( wide, 1e-4 ), 0.0, 1.0 );
    vec2 o = h.xy * 5.0;
    vec4 m1 = grain( vP.xz * 0.9 + o ), m2 = grain( vP.xz * 3.3 + o.yx );
    vec3 red = mix( vec3( 0.155, 0.074, 0.054 ), vec3( 0.235, 0.118, 0.086 ), h.z );
    red = mix( red, red * 1.7 + 0.045, smoothstep( 0.56, 0.76, m2.r ) * 0.6 );
    red *= 0.78 + 0.45 * m1.r;
    vec3 white = mix( vec3( 0.37, 0.345, 0.295 ), vec3( 0.50, 0.475, 0.415 ), h.z );
    white *= 0.82 + 0.34 * m1.r;
    white = mix( white, white * vec3( 0.72, 0.64, 0.55 ), smoothstep( 0.52, 0.60, m1.r ) * ( 1.0 - smoothstep( 0.60, 0.70, m1.r ) ) * 0.8 );
    if ( vC.r < 0.5 ) { red = vec3( 0.022, 0.021, 0.022 ) * ( 0.7 + m1.r ) + 0.12 * smoothstep( 0.66, 0.8, m2.r ); white = mix( vec3( 0.55, 0.52, 0.47 ), vec3( 0.68, 0.65, 0.60 ), h.z ) * ( 0.84 + 0.3 * m1.r ); }
    float far = clamp( ( wide - 0.10 ) * 3.0, 0.0, 1.0 );
    base = mix( even_ < 0.5 ? red : white, 0.5 * ( red + white ), far );
    // worn by feet: dull ways between the pews
    float worn = smoothstep( 0.35, 0.7, grain( vP.xz * 0.045 ).r + 0.25 * ( m1.r - 0.5 ) );
    base = mix( base, base * vec3( 0.80, 0.77, 0.73 ), 0.55 * worn );
    base = mix( base, vec3( 0.05, 0.042, 0.035 ), gap * 0.85 );
    rough = mix( 0.13, 0.30, worn ) + 0.10 * m2.g + 0.4 * gap;
    vec2 lean = ( h.xy - 0.5 ) * 0.006;
    n = normalize( vec3( lean.x, 1.0, lean.y ) + vec3( grain( vP.xz * 0.4 ).b - 0.5, 0.0, grain( vP.xz * 0.4 ).a - 0.5 ) * 0.010 );
    under = 1.0;
  } else if ( vStuff == WAX ) {
    rough = 0.4;
    glow = base * vec3( 1.0, 0.55, 0.2 ) * 0.10 * uLamps;
  } else if ( vStuff == SKIN ) {
    rough = 0.55;
  }

  float ao = texture( uAo, gl_FragCoord.xy / uPixels ).r;
#ifdef MIRROR
  ao = 0.8;
#endif
  Bath here = bath( vP + even * 0.62 );
  vec3 soft = fall( here, n );
  float shut = ao;
  vec3 sun = sunlight( vP, even, TAPS ) * max( 0.0, dot( n, uSun ) ) / max( 0.05, dot( even, uSun ) );
  vec3 diffuse = base * ( 1.0 - metal );
  // light goes from wall to wall in narrow places and takes their colour
  vec3 many = max( vec3( ao ), ( ( ( ao * ( 2.0404 * diffuse - 0.3324 ) ) + ( - 4.7951 * diffuse + 0.6417 ) ) * ao + ( 2.7552 * diffuse + 0.6903 ) ) * ao );
  vec3 c = diffuse * ( soft * many + sun * uSunLight / PI * 1.15 );

  vec3 r = reflect( - V, n );
  float nv = clamp( dot( n, V ), 0.0, 1.0 );
  vec3 f0 = mix( vec3( polish ), base, metal );
  vec3 F = f0 + ( max( vec3( 1.0 - rough ), f0 ) - f0 ) * pow( 1.0 - nv, 5.0 );
  float occl = clamp( pow( nv + ao, exp2( - 16.0 * rough - 1.0 ) ) - 1.0 + ao, 0.0, 1.0 );
#ifndef MIRROR
  vec3 seen;
  if ( under > 0.0 && abs( vP.y - 0.24 ) < 0.6 ) {
    vec2 at = gl_FragCoord.xy / uPixels + n.xz * vec2( 0.9, 0.9 ) * min( 1.0, 6.0 / away );
    float lod = clamp( rough * 7.0 - 0.6, 0.0, 4.5 );
    seen = textureLod( uUnder, at, lod ).rgb;
    occl = mix( occl, 1.0, 0.6 );
  } else seen = around( vP, r, rough );
  // the sheen of the sun on polished stone
  vec3 hlf = normalize( V + uSun );
  float a2 = max( 0.0009, rough * rough * rough * rough ), nh = max( 0.0, dot( n, hlf ) ), dd = nh * nh * ( a2 - 1.0 ) + 1.0;
  c += sun * uSunLight * F * min( 40.0, a2 / ( PI * dd * dd ) ) * 0.25;
  // and of the lamps, from where most of their light comes
  c += seen * F * occl;
#else
  c += fall( here, r ) * F * 0.6;
#endif
  outColor = vec4( c + glow, 1.0 );
  outNormal = vec4( normalize( uLook * even ) * 0.5 + 0.5, 1.0 );
}
/** the light in the air before it, from a small picture whose alpha is the distance */
vec3 air() {
  vec2 size = vec2( textureSize( uDust, 0 ) ), at = gl_FragCoord.xy / uPixels * size - 0.5, i = floor( at ), u = at - i;
  float away = distance( uEye, vP );
  vec4 c = vec4( 0.0 );
  for ( int q = 0; q < 4; q ++ ) {
    vec2 o = vec2( q & 1, q >> 1 );
    vec4 s = texelFetch( uDust, ivec2( clamp( i + o, vec2( 0.0 ), size - 1.0 ) ), 0 );
    vec2 k = mix( 1.0 - u, u, o );
    c += vec4( s.rgb, 1.0 ) * ( k.x * k.y + 0.001 ) / ( 0.02 + abs( s.a - away ) / away );
  }
  return c.rgb / c.a;
}
void main() {
  room();
#ifndef MIRROR
  outColor.rgb += air();
  outColor.rgb *= uGain;
#endif
  if ( any( isnan( outColor ) ) || any( isinf( outColor ) ) ) outColor = vec4( 0.0, 0.0, 0.0, 1.0 );
}`;
