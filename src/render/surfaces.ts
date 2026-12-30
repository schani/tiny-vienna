/**
 * What the stuffs of insideKit.ts look like, each a branch of the pass that lights the inside of a hall (naveShader.ts). A hall strings
 * together those it has, see `surfaces`. They know the place P, its colour `paint`, where it faces (`even`), how wide a pixel is there
 * (`wide`), and fill in `s`.
 */

/** broad stains, noted once for all that follows */
const START = /* glsl */ `  // broad stains and the soot of candles
  vec4 cloud = grit( P, 0.055 ), patch_ = grit( P + 3.1, 0.31 );
  float dirt = smoothstep( 0.35, 0.85, cloud.r + 0.35 * ( patch_.r - 0.5 ) );
  float near_ = smoothstep( 6.0, 1.0, away );

  // damp has run down for centuries and taken the dust along, in long fingers that begin and end softly
  float finger = 0.0;
  if ( ( stuff == BLOCK || stuff == PLAIN ) && ! scan ) {
    vec2 qx = vec2( dot( stepX, across ), stepX.y ), qy = vec2( dot( stepY, across ), stepY.y ), a = vec2( 0.47, 0.021 ), b = vec2( 1.9, 0.052 ), c = vec2( 6.3, 0.17 );
    finger = ( 0.50 * flatGrain( q * a, qx * a, qy * a ).r + 0.30 * flatGrain( q * b, qx * b, qy * b ).r + 0.20 * flatGrain( q * c, qx * c, qy * c ).r - 0.5 ) * smoothstep( 0.95, 0.5, abs( even.y ) );
  }`;

/** a branch: when it holds, and what it does */
export interface Surface { is: string; does: string }
const of = (is: string, does: string): Surface => ({ is, does });

export const BLOCK_ = of('stuff == BLOCK', /* glsl */ `    Laid l = laid( q / 1.18 );
    l.joint *= 1.18;
    // stones from several quarries and seven centuries: grey, ochre, a few nearly brown
    vec3 tone = mix( vec3( 0.93, 0.95, 0.97 ), vec3( 1.06, 0.99, 0.88 ), l.stone.y );
    tone *= mix( 0.87, 1.10, l.stone.x ) * ( l.stone.z > 0.94 ? vec3( 0.84, 0.78, 0.70 ) : vec3( 1.0 ) );
    s.base *= tone * ( 1.0 + 0.30 * ( patch_.r - 0.5 ) + 0.22 * ( grit( P + 9.0 * l.stone, 1.3 ).r - 0.5 ) );
    // tooled by hand: strokes of the chisel slanting over each stone, another way on the next
    float a = ( l.stone.z - 0.5 ) * 1.6 + 0.8, ca = cos( a ), sa = sin( a );
    vec2 t = mat2( ca, sa, - sa, ca ) * q, tx = mat2( ca, sa, - sa, ca ) * vec2( dot( stepX, across ), stepX.y ), ty = mat2( ca, sa, - sa, ca ) * vec2( dot( stepY, across ), stepY.y );
    vec2 k = vec2( 13.0, 1.6 );
    vec4 strokes = flatGrain( t * k, tx * k, ty * k );
    float tooled = 0.55 + 0.45 * l.stone.y;
    vec2 sl = vec2( strokes.b - 0.5, 0.0 ) * 0.34 * tooled; sl = vec2( ca * sl.x, sa * sl.x );
    s.slope += across * sl.x + vec3( 0.0, sl.y, 0.0 );
    // edges a little rounded and chipped, the joint thin, filled with lime
    float ragged = l.joint + 0.009 * ( grit( P, 4.0 ).r - 0.5 ) + 0.004 * ( grit( P, 17.0 ).g - 0.5 );
    float soft = max( wide * 0.7, 0.0006 );
    float gap = ( 1.0 - smoothstep( 0.0038 - soft, 0.0038 + soft, ragged ) ) * clamp( 0.0076 / soft, 0.0, 1.0 );
    float brink = 1.0 - smoothstep( 0.0, 0.020, ragged );
    vec2 e = - l.way * brink * ( 1.0 - gap ) * 0.62 * clamp( 0.02 / wide, 0.0, 1.0 );
    s.slope += across * e.x + vec3( 0.0, e.y, 0.0 );
    // each stone lies a little otherwise than the next
    s.slope += ( across * ( l.stone.y - 0.5 ) + vec3( 0.0, l.stone.z - 0.5, 0.0 ) ) * 0.08;
    // most joints have lost their lime
    s.base = mix( s.base, mix( s.base * vec3( 0.46, 0.43, 0.39 ), vec3( 0.34, 0.31, 0.26 ), smoothstep( 0.55, 0.7, patch_.g ) ), gap * 0.72 );
    s.base *= 1.0 - 0.10 * brink;
    s.base *= mix( 1.0, 0.68, dirt * 0.75 );
    s.base *= mix( vec3( 1.0 ), vec3( 0.66, 0.61, 0.54 ), smoothstep( 0.03, 0.19, finger ) * 0.62 ) * ( 1.0 + 0.16 * smoothstep( - 0.02, - 0.2, finger ) );
    // where the skin of a stone has come off
    float scaled = smoothstep( 0.60, 0.68, grit( P + 5.7, 0.73 ).r * 0.6 + patch_.g * 0.4 );
    s.base *= 1.0 + 0.15 * scaled;
    s.rough = 0.90 - 0.10 * l.stone.z;
    endless( s, 0.28, 0.40, 0.5 );`);
export const PLAIN_ = of('stuff == PLAIN', /* glsl */ `    s.base *= 1.0 + 0.42 * ( cloud.r - 0.5 ) + 0.28 * ( patch_.r - 0.5 );
    s.base = mix( s.base, s.base * vec3( 1.09, 0.99, 0.84 ), smoothstep( 0.4, 0.7, cloud.g ) );
    if ( ! scan ) {
      // piers and shafts are put together of drums
      float r = floor( q.y / 0.83 );
      if ( q.y < r * 0.83 + 0.2 * hash( vec2( r, 9.0 ) ) ) r -= 1.0;
      float y0 = r * 0.83 + 0.2 * hash( vec2( r, 9.0 ) ), y1 = ( r + 1.0 ) * 0.83 + 0.2 * hash( vec2( r + 1.0, 9.0 ) );
      float j = min( q.y - y0, y1 - q.y ) + 0.003 * ( grit( P, 11.0 ).r - 0.5 ), soft = max( wide * 0.7, 0.0005 );
      vec3 b = hash3( vec2( r, floor( ( P.x + P.z ) * 0.9 ) ) );
      s.base *= mix( vec3( 0.95, 0.97, 1.0 ), vec3( 1.05, 1.0, 0.93 ), b.y ) * ( 0.90 + 0.20 * hash( vec2( r, 21.0 ) ) ) * mix( 0.95, 1.05, b.x );
      s.base *= mix( vec3( 1.0 ), vec3( 0.68, 0.63, 0.56 ), smoothstep( 0.05, 0.22, finger ) * 0.24 );
      s.base *= 1.0 - 0.45 * ( 1.0 - smoothstep( 0.0024 - soft, 0.0024 + soft, j ) ) * clamp( 0.0048 / soft, 0.0, 1.0 ) * step( abs( even.y ), 0.6 );
    }
    s.base *= mix( 1.0, 0.70, dirt * 0.7 );
    endless( s, 0.24, 0.36, scan ? 3.0 : 0.5 );
    s.rough = 0.86;`);
export const PLASTER_ = of('stuff == PLASTER', /* glsl */ `    s.base *= 1.0 + 0.20 * ( patch_.r - 0.5 ) + 0.10 * ( cloud.r - 0.5 );
    // fine cracks and the damp of centuries
    float crack = abs( grit( P + 1.3 * vec3( patch_.r ), 0.42 ).r - 0.5 );
    s.base *= 1.0 - 0.30 * ( 1.0 - smoothstep( 0.0, 0.006 + wide * 1.5, crack ) ) * smoothstep( 0.5, 0.65, cloud.g ) * clamp( 0.01 / wide, 0.0, 1.0 );
    s.base = mix( s.base, s.base * vec3( 0.78, 0.74, 0.68 ), dirt * 0.6 );
    s.rough = 0.95;
    endless( s, 0.16, 0.16, 2.0 );`);
export const MARBLE_ = of('stuff == MARBLE || stuff == RED', /* glsl */ `    float dark = dot( paint, vec3( 0.4, 0.5, 0.1 ) );
    vec4 a1 = grit( P + 1.0, 1.1 ), a2 = grit( P + 5.0, 3.7 ), a3 = grit( P + 2.0, 11.0 );
    // the stone was folded and crushed: every line in it bends at all sizes at once
    vec3 bent_ = 0.34 * ( a1.rgb - 0.5 ) + 0.11 * ( a2.rgb - 0.5 ) + 0.035 * ( a3.rgb - 0.5 );
    float some = smoothstep( 0.36, 0.66, grit( P + 9.0, 0.37 ).r );
    if ( paint.r > paint.b * 1.45 && dark < 0.3 ) {
      // limestone of Adnet: pale and red lumps, large and small, in seams of dark clay that come and go
      vec2 b = onto( P ) * 11.0 + 9.0 * bent_.xy;
      vec3 k = nodules( b ), k2 = nodules( onto( P ) * 29.0 + 21.0 * bent_.yz + 4.0 );
      float far = clamp( wide * 40.0, 0.0, 1.0 ), rag = 0.30 * ( a3.r - 0.5 ) + 0.16 * ( a2.r - 0.5 );
      float body = smoothstep( 0.02, 0.42, k.x + rag ), pale = smoothstep( 0.42, 1.0, k.y ) * body;
      vec3 light = min( paint * vec3( 1.30, 1.72, 1.85 ) + vec3( 0.040, 0.036, 0.033 ), vec3( 0.52, 0.44, 0.39 ) );
      s.base = mix( paint * vec3( 0.74, 0.72, 0.72 ), light, 0.72 * pale );
      s.base = mix( s.base, mix( paint * 0.62, light, k2.y ), 0.42 * smoothstep( 0.05, 0.3, k2.x + rag ) * smoothstep( 0.4, 0.8, k.z ) );
      s.base *= 0.74 + 0.26 * a1.g + 0.22 * a2.g + 0.14 * a3.g;
      float seam = ( 1.0 - smoothstep( 0.0, 0.05 + 0.22 * a1.r * k.z, k.x + 0.8 * rag ) ) * smoothstep( 0.32, 0.62, a1.b + 0.3 * ( k.z - 0.5 ) );
      s.base = mix( s.base, paint * vec3( 0.40, 0.30, 0.29 ), seam * 0.8 * ( 1.0 - 0.5 * far ) );
      // threads of white spar, some as wide as a finger
      vec3 w = P + 0.7 * bent_;
      float thread = abs( 0.70 * grit( w, 0.31 ).r + 0.22 * grit( w + 3.0, 1.3 ).r + 0.08 * a3.g - 0.5 );
      s.base = mix( s.base, vec3( 0.46, 0.39, 0.33 ), exp( - thread / ( 0.0012 + 0.011 * some * some + 0.4 * wide ) ) * 0.75 * some );
    } else {
      vec3 w = P + bent_, v = P * 1.0 + 1.6 * bent_ + 7.0;
      float bold = abs( 0.66 * grit( w, 0.42 ).r + 0.24 * grit( w + 3.0, 1.5 ).r + 0.10 * a3.r - 0.5 ) * 2.0;
      float fine = abs( 0.62 * grit( v, 1.15 ).r + 0.26 * grit( v + 3.0, 3.9 ).r + 0.12 * a3.g - 0.5 ) * 2.0;
      bool black = dark < 0.03;
      s.base *= 0.56 + 0.40 * grit( P + 0.5 * bent_, 0.72 ).r + 0.26 * a1.g + 0.20 * a2.g + 0.12 * a3.g;
      vec3 spar = black ? vec3( 0.24, 0.225, 0.20 ) : paint * 1.45 + 0.08, shade = black ? paint * 0.5 : paint * vec3( 0.46, 0.42, 0.40 );
      // smoke beside the veins
      s.base = mix( s.base, shade, 0.45 * exp( - fine / 0.16 ) * a1.r );
      s.base = mix( s.base, shade, 0.65 * exp( - fine / ( 0.012 + 0.5 * wide ) ) * smoothstep( 0.35, 0.65, a1.b ) );
      s.base = mix( s.base, spar, ( black ? 0.06 : 0.16 ) * exp( - bold / 0.13 ) );
      s.base = mix( s.base, spar, ( black ? 0.7 : 0.6 ) * exp( - bold / ( 0.004 + 0.04 * some * some + 0.6 * wide ) ) * ( 0.25 + 0.75 * some ) );
    }
    s.rough = 0.13 + 0.16 * patch_.g + 0.10 * smoothstep( 0.55, 0.8, cloud.g );
    s.polish = 0.05;
    // hands and dusters have left hair-fine scratches
    s.slope += back( rough_( P, 1.7 ).yz ) * 0.012;
    endless( s, 0.012, 0.05, 8.0 );`);
export const GILT_ = of('stuff == GILT || stuff == BRASS || stuff == SILVER || stuff == LEAF', /* glsl */ `    s.metal = 1.0;
    vec4 g = grit( P, 1.9 ), hammer = rough_( P, 6.0 );
    s.rough = ( stuff == GILT ? 0.30 : stuff == LEAF ? 0.36 : 0.20 ) + 0.22 * ( g.r - 0.5 ) + 0.12 * ( patch_.g - 0.5 );
    s.base *= 0.92 + 0.3 * ( patch_.r - 0.5 );
    if ( stuff == GILT || stuff == LEAF ) {
      // gold leaf on red clay, worn through on the ridges, cracked with the chalk under it
      float worn = smoothstep( 0.80, 0.93, g.r + 0.25 * ( patch_.r - 0.5 ) + 0.5 * crest.x );
      s.base = mix( s.base, vec3( 0.20, 0.062, 0.032 ), worn * 0.75 );
      s.metal = 1.0 - 0.8 * worn;
      s.rough = mix( s.rough, 0.7, worn );
      s.slope += back( hammer.yz ) * 0.10;
      float craze = abs( grit( P, 3.3 ).r - 0.5 );
      s.base *= 1.0 - 0.35 * ( 1.0 - smoothstep( 0.0, 0.008 + 2.0 * wide, craze ) ) * near_;
    } else {
      // tarnish where nobody rubs
      float dull = smoothstep( 0.45, 0.75, cloud.r + 0.4 * ( g.r - 0.5 ) );
      s.base = mix( s.base, s.base * vec3( 0.52, 0.42, 0.32 ), dull * 0.55 );
      s.rough += 0.22 * dull;
      s.slope += back( hammer.yz ) * 0.03;
    }
    endless( s, 0.05, 0.12, 6.0 );`);
export const WOOD_ = of('stuff == WOOD', /* glsl */ `    vec3 a = abs( even );
    // fibres run up, on what lies flat along the longer way
    bool lying = a.y > max( a.x, a.z );
    vec2 along = lying ? vec2( P.x, P.z ) : q, dx = lying ? stepX.xz : vec2( dot( stepX, across ), stepX.y ), dy = lying ? stepY.xz : vec2( dot( stepY, across ), stepY.y );
    along.x += 0.02 * ( grit( P, 0.9 ).r - 0.5 );
    vec2 k1 = vec2( 5.0, 0.23 ), k2 = vec2( 19.0, 0.35 ), k3 = vec2( 70.0, 2.2 );
    vec4 ring = flatGrain( along * k1, dx * k1, dy * k1 ), line = flatGrain( along * k2, dx * k2, dy * k2 ), pore = flatGrain( along * k3, dx * k3, dy * k3 );
    s.base *= 0.62 + 0.50 * ring.r + 0.34 * ( line.r - 0.5 ) + 0.40 * ( pore.g - 0.5 );
    s.base = mix( s.base, s.base * vec3( 1.25, 1.02, 0.78 ), smoothstep( 0.5, 0.8, ring.g ) );
    s.slope += ( lying ? vec3( 1.0, 0.0, 0.0 ) : across ) * ( ( line.b - 0.5 ) * 0.10 + ( pore.b - 0.5 ) * 0.16 );
    // wax and three hundred years of sleeves
    s.rough = 0.36 + 0.20 * line.g + 0.18 * patch_.r - 0.08 * near_ * pore.r;
    endless( s, 0.03, 0.12, 10.0 );`);
export const IRON_ = of('stuff == IRON', /* glsl */ `    s.metal = 0.75;
    vec4 g = grit( P, 2.9 );
    s.rough = 0.44 + 0.3 * g.r;
    s.base *= 0.7 + 0.5 * g.r;
    s.base = mix( s.base, vec3( 0.10, 0.045, 0.022 ), 0.5 * smoothstep( 0.62, 0.78, g.r + 0.3 * ( patch_.r - 0.5 ) ) );
    s.slope += back( rough_( P, 9.0 ).yz ) * 0.14;`);
export const CLOTH_ = of('stuff == CLOTH', /* glsl */ `    // warp and weft
    vec2 u = onto( P ) * 900.0;
    float seen = clamp( 0.0005 / max( wide, 1e-6 ) - 0.4, 0.0, 1.0 );
    float weave = ( sin( u.x ) * sin( u.y ) ) * seen;
    s.base *= 0.88 + 0.24 * patch_.g + 0.16 * weave;
    s.slope += back( vec2( cos( u.x ) * sin( u.y ), sin( u.x ) * cos( u.y ) ) ) * 0.22 * seen;
    s.rough = 1.0;
    s.sheen = 0.35;
    endless( s, 0.10, 0.12, 8.0 );`);
export const PAINT_ = of('stuff == PAINT || stuff == SCRIPT', /* glsl */ `    s.rough = stuff == PAINT ? 0.26 + 0.12 * patch_.r : 0.5;
    if ( stuff == PAINT ) {
      // canvas under old varnish, crackled
      vec2 u = q * 2400.0; float seen = clamp( 0.00025 / max( wide, 1e-6 ) - 0.3, 0.0, 1.0 );
      s.slope += ( across * cos( u.x ) * sin( u.y ) + vec3( 0.0, sin( u.x ) * cos( u.y ), 0.0 ) ) * 0.12 * seen + ( across * ( grit( P, 2.3 ).b - 0.5 ) + vec3( 0.0, grit( P, 2.3 ).a - 0.5, 0.0 ) ) * 0.05;
      vec3 k = nodules( q * 60.0 + 1.5 * vec2( grit( P, 3.0 ).r, grit( P + 2.0, 3.0 ).r ) );
      s.base *= 1.0 - 0.45 * ( 1.0 - smoothstep( 0.0, 0.05 + 60.0 * wide, k.x ) ) * clamp( 0.0012 / wide, 0.0, 1.0 );
    } else endless( s, 0.05, 0.10, 6.0 );`);
export const WAX_ = of('stuff == WAX', /* glsl */ `    s.rough = 0.38 + 0.2 * patch_.g;
    s.wax = 1.0;
    // the flame shines through the upper end
    s.glow = vec3( 1.0, 0.50, 0.17 ) * smoothstep( 0.70, 0.95, paint.g ) * 1.5 * uLamps;
    s.slope += back( rough_( P, 4.0 ).yz ) * 0.10;`);
export const SKIN_ = of('stuff == SKIN', /* glsl */ `    // stucco, alabaster and white marble
    s.rough = 0.50 + 0.14 * ( patch_.g - 0.5 ) - 0.10 * smoothstep( 0.0, 0.5, crest.x );
    s.wax = 0.12;
    s.base *= 0.90 + 0.18 * cloud.r + 0.10 * ( patch_.r - 0.5 );
    float vein = abs( grit( P + 0.4 * vec3( patch_.r ), 0.5 ).r - 0.5 );
    s.base *= 1.0 - 0.12 * ( 1.0 - smoothstep( 0.0, 0.03, vein ) );
    endless( s, 0.075, 0.10, 4.0 );`);
export const LAMP_ = of('stuff == LAMP', /* glsl */ `s.glow = paint * vec3( 6.0, 4.5, 2.9 ) * 0.5 * uLamps;`);

/** the branches of a hall one after the other; the last needs no braces, it is one statement */
export const surfaces = (list: Surface[]): string => `${START}

${list.map((s, i) => `  ${i ? '} else ' : ''}if ( ${s.is} ) ${i < list.length - 1 ? `{\n${s.does}` : s.does}`).join('\n')}`;

// ---------------------------------------------------------------- what a library has besides

/** Backs of books off the photographed spines that lie under the hall's paintings: 128 across, 2 down, their gilding in the alpha. The picture of directions holds where on the spine one is. */
export const BOOK_ = of('stuff == BOOK', /* glsl */ `    float kind = floor( base_.r * 255.0 + 0.5 );
    vec2 on = vec2( nor_.zw & 0xfffeu ) / 65534.0, px = vec2( 64.0, 512.0 );
    float lod = clamp( log2( max( wide * 1750.0, 1e-3 ) ), 0.0, 6.0 ), edge = 0.5 * exp2( lod );
    #define SPINE( v_ ) textureLod( uPaint, ( vec2( mod( kind, 128.0 ), floor( kind / 128.0 ) + 8.0 ) + clamp( vec2( on.x, 1.0 - ( v_ ) ), min( edge / px, 0.5 ), 1.0 - min( edge / px, 0.5 ) ) ) / vec2( 128.0, 10.0 ), lod )
    vec4 back_ = SPINE( on.y );
    // raised bands and tooling: what is lighter stands out
    float over = max( 1.0, exp2( lod ) ) / 512.0, rise = dot( SPINE( on.y + over ).rgb - SPINE( on.y - over ).rgb, vec3( 0.4, 0.5, 0.1 ) );
    s.slope.y -= 0.9 * rise * clamp( 0.004 / wide, 0.0, 1.0 );
    s.base = back_.rgb * ( 0.80 + 0.42 * patch_.r ) * ( 0.86 + 0.28 * grit( P, 2.7 ).r );
    // rubbed and dry at head and foot, dusty where nobody has taken it out for long
    s.base = mix( s.base, vec3( 0.20, 0.13, 0.08 ), 0.35 * smoothstep( 0.45, 0.5, abs( on.y - 0.5 ) ) * grit( P, 9.0 ).r );
    s.metal = 0.85 * back_.a;
    s.rough = mix( 0.52 + 0.22 * ( patch_.g - 0.5 ), 0.30, back_.a );
    endless( s, 0.05, 0.16, 6.0 );`);
/** leaves, boards and other small leather things */
export const LEATHER_ = of('stuff == LEATHER', /* glsl */ `    s.base *= 0.75 + 0.5 * grit( P, 1.7 ).r;
    s.rough = 0.62;
    endless( s, 0.10, 0.20, 6.0 );`);
/** Walnut veneer under old polish: flame and burl in the middle of a panel, laid in leaves that mirror each other, cross-banded where it is a frame. */
export const WALNUT_ = of('stuff == WALNUT', /* glsl */ `    vec3 a = abs( even );
    bool lying = a.y > max( a.x, a.z );
    vec2 along = lying ? P.xz : q, dx = lying ? stepX.xz : vec2( dot( stepX, across ), stepX.y ), dy = lying ? stepY.xz : vec2( dot( stepY, across ), stepY.y );
    vec4 bend = grit( P, 0.55 ), curl = grit( P + 4.0, 2.1 );
    along += 0.10 * ( bend.rg - 0.5 ) + 0.022 * ( curl.rg - 0.5 );
    vec2 k1 = vec2( 4.2, 0.55 ), k2 = vec2( 17.0, 1.1 ), k3 = vec2( 90.0, 3.0 );
    vec4 ring = flatGrain( along * k1, dx * k1, dy * k1 ), line = flatGrain( along * k2, dx * k2, dy * k2 ), pore = flatGrain( along * k3, dx * k3, dy * k3 );
    float dark = smoothstep( 0.30, 0.80, ring.r * 0.55 + line.r * 0.45 );
    s.base *= mix( 1.18, 0.66, dark ) * ( 0.88 + 0.24 * pore.g );
    s.base = mix( s.base, s.base * vec3( 1.10, 0.99, 0.86 ), smoothstep( 0.45, 0.75, bend.b ) );
    s.rough = 0.24 + 0.16 * line.g + 0.14 * ( patch_.r - 0.5 );
    s.polish = 0.045;
    s.slope += ( lying ? vec3( 1.0, 0.0, 0.0 ) : across ) * ( pore.b - 0.5 ) * 0.05 + back( rough_( P, 1.3 ).yz ) * 0.010;
    endless( s, 0.012, 0.08, 10.0 );`);
/** Colour on dry plaster, of which `vaults` of the hall knows the picture: dull, a little uneven, with hair cracks close by. */
export const FRESCO_ = of('stuff == FRESCO', /* glsl */ `    s.rough = 0.92;
    s.base = vaults( P - vec3( 0.0, 8.9, 0.0 ), even, stepX, stepY );
    if ( P.y < 21.0 && abs( P.x ) > 39.0 ) {
      // stucco: the picture of a relief, what is bright stands out
      float d = max( 0.0035, wide ), k = clamp( 0.012 / wide, 0.0, 1.0 );
      vec3 p_ = P - vec3( 0.0, 8.9, 0.0 );
      #define TALL( o_ ) dot( vaults( p_ + o_, even, stepX, stepY ), vec3( 0.3333 ) )
      s.slope += - 0.022 / d * k * vec3( 0.0, TALL( vec3( 0.0, d, 0.0 ) ) - TALL( vec3( 0.0, - d, 0.0 ) ), TALL( vec3( 0.0, 0.0, d ) ) - TALL( vec3( 0.0, 0.0, - d ) ) );
    }
    s.base *= 0.95 + 0.10 * patch_.r;
    float crack = abs( grit( P + 1.3 * vec3( patch_.r ), 0.42 ).r - 0.5 );
    s.base *= 1.0 - 0.22 * ( 1.0 - smoothstep( 0.0, 0.004 + wide * 1.5, crack ) ) * smoothstep( 0.55, 0.7, cloud.g ) * clamp( 0.008 / wide, 0.0, 1.0 );
    endless( s, 0.06, 0.10, 3.0 );`);
