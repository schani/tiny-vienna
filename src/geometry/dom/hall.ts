import { STUFF } from './insideKit';
import { bradford } from '../../render/whiteBalance';
import type { Hall } from '../../render/hall';
import { BLOCK_, CLOTH_, GILT_, IRON_, LAMP_, MARBLE_, PAINT_, PLAIN_, PLASTER_, SKIN_, surfaces, type Surface, WAX_, WOOD_ } from '../../render/surfaces';

/** What the renderer of insides (src/render/nave.ts) has to know about the cathedral. Axes as in insideKit.ts. */

const PANES = /* glsl */ `
/** Colour of the leaded glass at a place on the wall; w: 1 in the panes, 0 on the leads. Clear antique panes with a cool or a warm breath, now and then a deep blue, yellow, violet or green one; more of them in some windows. Glass with a colour of its own is one piece. */
vec4 mosaic( vec2 q, float wide, vec3 paint ) {
  if ( min( paint.r, min( paint.g, paint.b ) ) < 0.9 ) return vec4( paint * 0.8, 1.0 );
  vec2 s = vec2( 0.196, 0.262 );
  vec2 c = q / s, i = floor( c ), g = ( c - i ) * s;
  vec3 h = hash3( i + 31.0 );
  float b = q.x / 7.8, k = floor( b ), rich = mix( hash( vec2( k, 5.0 ) ), hash( vec2( k + 1.0, 5.0 ) ), smoothstep( 0.4, 0.6, b - k ) );
  float deep = mix( 0.10, 0.34, rich * rich );
  // some panes are cut in two
  if ( h.z > 0.86 ) { float m = step( s.y * 0.5, g.y ); h = hash3( i * 2.0 + vec2( m, 77.0 ) ); g.y = mod( g.y, s.y * 0.5 ); s.y *= 0.5; }
  float t = h.x / deep;
  vec3 tint = t < 0.30 ? vec3( 0.40, 0.55, 0.88 ) : t < 0.46 ? vec3( 0.52, 0.42, 0.80 ) : t < 0.66 ? vec3( 0.92, 0.74, 0.30 ) : t < 0.80 ? vec3( 0.42, 0.76, 0.66 ) : t < 0.90 ? vec3( 0.80, 0.52, 0.56 ) : t < 1.0 ? vec3( 0.30, 0.38, 0.78 )
    : mix( vec3( 0.80, 0.89, 0.90 ), h.y < 0.55 ? vec3( 0.86, 0.90, 0.95 ) : h.y < 0.8 ? vec3( 0.90, 0.90, 0.82 ) : vec3( 0.84, 0.82, 0.92 ), 0.8 );
  tint *= 0.84 + 0.22 * h.z + 0.10 * ( g.x / s.x - 0.5 ) * ( h.y - 0.5 );
  vec2 e = min( g, s - g );
  float lead = smoothstep( 0.0035, 0.0035 + max( 0.004, wide ), min( e.x, e.y ) );
  return vec4( tint * sqrt( tint ), mix( 0.93, lead, clamp( 0.05 / max( wide, 1e-4 ), 0.0, 1.0 ) ) );
}
`;
const AROUND = /* glsl */ `/** a mirror image of the room: windows in the aisle walls, lamps, stone */
vec3 around( vec3 p, vec3 r, float rough ) {
  Bath far = bath( p + r * ( 2.5 + 3.0 * dice( 4.0 ) ) );
  vec3 c = fall( far, r ) * 0.55;
  float side = r.z > 0.0 ? 1.0 : - 1.0;
  float t = ( 0.8 + side * 16.9 - p.z ) / ( abs( r.z ) < 1e-3 ? 1e-3 * side : r.z );
  if ( t > 0.0 && t < 60.0 ) {
    vec3 h = p + r * t;
    float soft = 0.15 + rough * t * 1.1;
    float bay = abs( mod( h.x + 18.6, 4.9 ) - 2.45 );
    float w = smoothstep( 1.25 + soft, 1.25 - min( soft, 1.2 ), bay ) * smoothstep( 6.0 - soft, 6.0 + soft, h.y ) * smoothstep( 18.0 + soft, 18.0 - soft, h.y );
    w *= smoothstep( - 18.6, - 17.0, h.x ) * smoothstep( 60.0, 57.0, h.x );
    c = mix( c, ( uZenith * 0.45 + uHorizon * 0.55 ) * uDay * 0.75, 0.6 * w * min( 1.0, 1.4 / soft ) );
  }
  return c;
}`;
const GLASS = /* glsl */ `  if ( stuff == GLASS || stuff == STAINED ) {
    // the colours of a stained window are its picture
    vec4 c = stuff == GLASS ? mosaic( q, wide, paint ) : vec4( 1.0 );
    // bright sky above, houses below; the sun behind it makes the glass burn
    vec3 out_ = - V;
    vec3 sky = mix( uHorizon, uZenith, 0.25 + 0.5 * clamp( out_.y, 0.0, 1.0 ) ) * uDay;
    sky *= mix( 0.45, 1.0, smoothstep( - 0.05, 0.16, out_.y + 0.05 * grit( P, 0.055 ).r ) );
    float through = max( 0.0, dot( out_, uSun ) );
    sky += uSunLight * ( 0.05 + 0.35 * pow( through, 6.0 ) + 1.5 * pow( through, 60.0 ) ) * max( 0.0, dot( - even, uSun ) );
    // old panes are uneven, blown and full of streaks
    vec4 w = grit( P, 1.9 ), w2 = grit( P * vec3( 1.0, 0.2, 1.0 ), 9.0 );
    float ripple = 0.80 + 0.25 * w.r + 0.16 * w2.g;
    vec3 glow = ( stuff == STAINED ? stain( paint ) : c.rgb * 0.52 ) * ripple * sky * c.w;
    outColor = vec4( glow + fall( bath( P + even * 0.7 ), even ) * ( 0.03 + 0.04 * c.rgb ) + around( P, reflect( - V, normalize( even + 0.05 * back( w.ba - 0.5 ) ) ), 0.1 ) * 0.05, 1.0 );
    return;
  }`;
const FLOOR_: Surface = { is: 'stuff == FLOOR', does: /* glsl */ `    // squares of 46 cm laid on their corners
    float side = 0.46;
    mat2 t45 = mat2( 0.70711, 0.70711, - 0.70711, 0.70711 );
    vec2 d = t45 * vec2( P.x, P.z - 0.8 ) / side, dx = stepX.xz, dy = stepY.xz;
    vec2 i = floor( d ), u = d - i;
    float even_ = mod( i.x + i.y, 2.0 );
    vec3 k = hash3( i + 400.0 );
    vec2 e2 = min( u, 1.0 - u ) * side;
    vec2 o = k.xy * 5.0;
    #define ON( s_, o_ ) flatGrain( P.xz * s_ + o_, dx * s_, dy * s_ )
    vec4 m1 = ON( 0.9, o ), m2 = ON( 3.3, o.yx ), m3 = ON( 11.0, o ), walk = ON( 0.045, 0.0 );
    vec3 red = mix( vec3( 0.150, 0.070, 0.050 ), vec3( 0.235, 0.118, 0.086 ), k.z );
    // chance has cut the slabs from different beds: some full of pale lumps, some plain
    float lumps = smoothstep( 0.52, 0.70, m2.r + 0.10 * ( m1.g - 0.5 ) );
    red = mix( red, red * 1.7 + 0.045, lumps * mix( 0.25, 0.75, k.x ) );
    red *= 0.72 + 0.42 * m1.r + 0.22 * m3.r;
    red = mix( red, red * 0.45, ( 1.0 - smoothstep( 0.0, 0.03, abs( m2.g - 0.5 ) ) ) * 0.5 * smoothstep( 0.02, 0.004, wide ) );
    vec3 white = mix( vec3( 0.36, 0.335, 0.285 ), vec3( 0.50, 0.475, 0.415 ), k.z );
    white *= 0.78 + 0.32 * m1.r + 0.14 * m3.r;
    float vein = abs( ON( 0.55, o + 0.2 * m1.rg ).r - 0.5 );
    white = mix( white, white * vec3( 0.58, 0.55, 0.52 ), ( 1.0 - smoothstep( 0.0, 0.018, vein ) ) * 0.6 );
    if ( paint.r < 0.5 ) { red = vec3( 0.022, 0.021, 0.022 ) * ( 0.7 + m1.r ) + 0.12 * ( 1.0 - smoothstep( 0.0, 0.02, vein ) ); white = mix( vec3( 0.55, 0.52, 0.47 ), vec3( 0.68, 0.65, 0.60 ), k.z ) * ( 0.84 + 0.3 * m1.r ); }
    float far = clamp( ( wide - 0.10 ) * 3.0, 0.0, 1.0 );
    s.base = mix( even_ < 0.5 ? red : white, 0.5 * ( red + white ), far );
    // worn by feet: dull ways between the pews, polished hollows, edges chipped
    float worn = smoothstep( 0.35, 0.7, walk.r + 0.25 * ( m1.r - 0.5 ) );
    s.base = mix( s.base, s.base * vec3( 0.76, 0.73, 0.69 ), 0.6 * worn );
    float j = min( e2.x, e2.y ) + 0.0035 * ( m3.r - 0.5 ) - 0.004 * smoothstep( 0.72, 0.8, m2.r );
    float soft = max( wide * 0.75, 0.0004 );
    float gap = ( 1.0 - smoothstep( 0.0013 - soft, 0.0013 + soft, j ) ) * clamp( 0.0026 / soft, 0.0, 1.0 );
    s.base = mix( s.base, vec3( 0.045, 0.038, 0.031 ), gap * 0.9 );
    s.rough = mix( 0.12, 0.30, worn ) + 0.12 * m2.g + 0.08 * ( m3.g - 0.5 ) + 0.4 * gap;
    vec2 lean = ( k.xy - 0.5 ) * 0.007 + ( ON( 0.4, 0.0 ).ba - 0.5 ) * 0.012 + ( m2.ba - 0.5 ) * 0.010 * worn;
    // every slab sinks a little toward its edge
    vec2 rim = ( smoothstep( 0.012, 0.0, u * side ) - smoothstep( 0.012, 0.0, ( 1.0 - u ) * side ) ) * 0.10 * clamp( 0.006 / wide, 0.0, 1.0 );
    lean += rim * t45;
    s.slope += vec3( lean.x, 0.0, lean.y );
    s.under = 1.0;
    endless( s, 0.010 + 0.02 * worn, 0.07, 6.0 );` };

// The altar spots rise from 0.07 to 0.34 with the other lamps (place.ts).
// Dim their effect on the pictures as the nave darkens, including the
// reflection off the varnish. Leave the gilding, lettering and paper alone.
const ALTAR_: Surface = {
  is: PAINT_.is,
  does: /* glsl */ `${PAINT_.does}
    if ( stuff == PAINT ) {
      float dim = 1.0 / ( 1.0 + 8.1 * max( 0.0, uLamps - 0.07 ) );
      s.base *= dim;
      s.polish *= dim;
      // Shallow ridges in the varnish. Suppress subpixel structure.
      if (wide < .006 && abs(even.y) < .25 && P.x > -20.) {
        float nearPaint = 1. - smoothstep(.001, .006, wide);
        vec4 stroke = rough_(P, 1.8);
        vec2 surface = q + .0012 * stroke.yz;
        float seam = nodules(surface * 92.).x;
        float crack = (1. - smoothstep(.0, .035 + wide * 80., seam)) * clamp(.0003 / wide, .0, 1.);
        s.base *= 1. - .25 * crack * nearPaint;
        s.rough += (.14 * crack + .08 * stroke.w) * nearPaint;
        s.slope += back(stroke.yz) * .048 * nearPaint;
        // The high altar and Joseph are on metal, the Pócs icon on wood.
        if (P.x < 24. && P.z > -9. && abs(P.x + 16.11) > .1) {
          vec2 thread = sin(surface * vec2(5100., 5600.));
          float weave = 1. - smoothstep(.00023, .00054, wide);
          s.slope += (across * thread.x + vec3(0., thread.y, 0.)) * .032 * weave;
        }
      }
    }`,
};

export const DOM: Hall = {
  key: 'dom',
  title: 'Stephansdom',
  stuff: STUFF,
  files: { shapes: 'dom/', light: 'dom-light.bin', sheet: 'dom-pictures.jpg' },
  box: { from: [-31.5, 0, -35.2], size: [106, 29, 72], cells: [106, 29, 72], coarse: [53, 15, 36] },
  lamps: [36, 10, 24],
  dayChandeliers: 0.2,
  air: { from: [-30.6, 0.2, -31], to: [72.2, 28, 33], long: 75, top: 27 },
  sun: { mid: [21, 13, 0.8], corners: [-31, 73].flatMap((x) => [0, 28].flatMap((y) => [-31, 33].map((z): [number, number, number] => [x, y, x > 60 ? Math.max(-18, Math.min(18, z)) : z]))) },
  places: [[-13.9, 0.8], [-4.3, 0.8], [5.6, 0.8], [15.5, 0.8], [-13.9, -11.4], [0.6, -11.4], [12, -11.4], [-13.9, 13], [0.6, 13], [12, 13], [27, -20], [27, 21.6], [27, 0.8], [44, 0.8], [44, -11.4], [44, 13]].map(([x, z]) => [x, x > 34 && Math.abs(z - 0.8) < 6 ? 2.9 : 2.6, z]),
  room: { wide: 9, deep: 6, low: 0.2, high: 24 },
  mirror: (eye) => (eye.x > 33.8 && Math.abs(eye.z - 0.8) < 6 ? 0.72 : 0.24),
  leaves: (eye) => eye.x > -31,
  glsl: {
    // Four stone views in the nave, choir, aisle and pulpit. By day the eye takes
    // the bright limestone surround for white. At night retain the warmth of the lamps.
    dayShadowLift: 4,
    balance: [bradford([1, 0.67, 0.42], 0.72), bradford([1, 0.725, 0.47], 0.65)],
    panes: PANES, around: AROUND, glass: GLASS, high: 'P.y', surfaces: surfaces([BLOCK_, PLAIN_, PLASTER_, MARBLE_, GILT_, WOOD_, IRON_, CLOTH_, ALTAR_, FLOOR_, WAX_, SKIN_, LAMP_]) },
};
