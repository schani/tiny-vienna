import * as THREE from 'three';
import { note } from '../render/recipes';

/** Lays a covering by hand: courses wander by up to `stray` times 4 cm, and each of the `cols` by `rows` tiles of a drawing has its own tone and tilt; `cols` 0: long sheets, they only wander. */
export function laidByHand(mat: THREE.MeshStandardMaterial, cols: number, rows: number, stray = 1): THREE.MeshStandardMaterial {
  const tiles = /* glsl */ `vec2 row = lay * vec2( ${cols.toFixed(1)}, ${rows.toFixed(1)} );
float fine = 1.0 - smoothstep( 0.25, 0.7, max( length( dFdx( row ) ), length( dFdy( row ) ) ) );
if ( fine > 0.0 ) {
  row.x -= 0.5 * mod( floor( row.y ), 2.0 );
  vec2 tile = floor( row );
  float own = gHash( tile ), odd = gHash( tile + 41.0 );
  // here and there one is new, one has slipped
  float tone = 0.84 + 0.3 * own + 0.22 * step( 0.975, odd ) - 0.4 * step( odd, 0.012 );
  diffuseColor.rgb *= mix( 1.0, tone, fine );
  gLaid = fine * 0.24 * ( vec2( own, gHash( tile + 83.0 ) ) - 0.5 );
}`;
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `
vec2 lay = vMapUv + ${(0.028 * stray).toFixed(4)} * ( texture2D( gGrain, vMapUv * 0.083 ).ba - 0.5 ) + ${(0.012 * stray).toFixed(4)} * ( texture2D( gGrain, vMapUv * 0.31 + 0.4 ).ba - 0.5 );
diffuseColor *= texture2D( map, lay );
${cols ? tiles : ''}`
    );
  };
  note(mat, 'laid', cols, rows, stray);
  mat.customProgramCacheKey = () => `laid|${cols}|${rows}|${stray}`;
  return mat;
}

/** Gravel as wind, rain and boots leave it: drifts, thin places where the felt shows, moss; close up only, from afar a flat roof has one tone. */
export function strewn(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `
vec2 m = vMapUv * ${ROOF_SPAN.gravel.toFixed(1)};
float near = 1.0 - smoothstep( 0.02, 0.07, max( length( dFdx( m ) ), length( dFdy( m ) ) ) );
vec4 drift = texture2D( gGrain, m * 0.11 ), lie = texture2D( gGrain, mat2( 0.8, 0.6, - 0.6, 0.8 ) * m * 0.23 + 0.31 );
// two strewings of different stones, neither repeating in step with the other
vec4 small = texture2D( map, vMapUv + 0.05 * ( lie.ba - 0.5 ) ), large = texture2D( map, mat2( 0.42, 0.51, - 0.51, 0.42 ) * vMapUv + 0.17 );
diffuseColor *= mix( small, large, smoothstep( 0.4, 0.62, drift.r * 0.6 + lie.r * 0.4 ) );
if ( near > 0.0 ) {
  float grit = texture2D( gGrain, m * 1.3 ).g;
  float heap = drift.r * 0.55 + lie.r * 0.45 + 0.16 * ( grit - 0.5 );
  diffuseColor.rgb *= 1.0 + near * 0.34 * ( heap - 0.5 );
  float thin = smoothstep( 0.38, 0.22, heap );
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.8, 0.79, 0.78 ), near * 0.7 * thin );
  float moss = smoothstep( 0.6, 0.85, texture2D( gGrain, m * 0.17 + 0.6 ).r + 0.3 * ( grit - 0.5 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.17, 0.185, 0.09 ) * ( 0.7 + 0.6 * grit ), near * 0.24 * moss );
  gLaid = near * 0.5 * ( drift.ba + lie.ba - 1.0 );
}`
    );
  };
  note(mat, 'strewn');
  mat.customProgramCacheKey = () => 'strewn';
  return mat;
}

/** Drawings of roof coverings in light greys, tinted by the colour of each roof. `ROOF_SPAN`: metres a drawing covers. */
export const ROOF_SPAN = { tile: 2.88, slate: 2.4, seam: 2.4, gravel: 2.4, brick: 2.08 };

const chance = (n: number) => {
  const s = Math.sin(n * 91.7 + 11.3) * 43758.5453;
  return s - Math.floor(s);
};

function drawn(span: number, draw: (c: CanvasRenderingContext2D) => void, px = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = px;
  const c = canvas.getContext('2d')!;
  // metres, y up the slope
  c.setTransform(px / span, 0, 0, -px / span, 0, px);
  draw(c);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

const grey = (v: number, a = 1) => `rgba(${Math.round(v * 255)},${Math.round(v * 253)},${Math.round(v * 249)},${a})`;

/** Overlapping shingles, drawn from the ridge down so that each course lies on the one below. */
function shingles(c: CanvasRenderingContext2D, span: number, cols: number, rows: number, spread: number, outline: (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void) {
  const [w, h] = [span / cols, span / rows];
  c.fillStyle = grey(0.62);
  c.fillRect(0, 0, span, span);
  for (let r = -1; r <= rows; r++) {
    for (let i = -1; i <= cols; i++) {
      const row = (r + rows) % rows;
      const x = (i + (row % 2) / 2) * w;
      const y = r * h;
      const id = ((i + cols) % cols) + row * cols;
      const tone = 0.955 - spread / 2 + spread * chance(id);
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, grey(tone + 0.03));
      g.addColorStop(0.78, grey(tone - 0.02));
      g.addColorStop(1, grey(tone - 0.16));
      c.fillStyle = g;
      outline(c, x + w * 0.02, y, w * 0.96, h * 1.02);
      c.fill();
    }
  }
}

/** plain tiles with a round tail, 18 cm wide */
export const tileTexture = () =>
  drawn(ROOF_SPAN.tile, (c) =>
    shingles(c, ROOF_SPAN.tile, 16, 18, 0.13, (k, x, y, w, h) => {
      k.beginPath();
      k.moveTo(x, y + h);
      k.lineTo(x, y + w * 0.16);
      k.quadraticCurveTo(x + w / 2, y - w * 0.12, x + w, y + w * 0.16);
      k.lineTo(x + w, y + h);
      k.closePath();
    })
  );

export const slateTexture = () =>
  drawn(ROOF_SPAN.slate, (c) =>
    shingles(c, ROOF_SPAN.slate, 8, 12, 0.1, (k, x, y, w, h) => {
      k.beginPath();
      k.rect(x, y + 0.004, w, h);
    })
  );

/** old bricks in wide, uneven joints; 26 by 8 cm */
export const brickTexture = () =>
  drawn(ROOF_SPAN.brick, (c) => {
    const s = ROOF_SPAN.brick, [w, h] = [s / 8, s / 26];
    c.fillStyle = grey(0.82);
    c.fillRect(0, 0, s, s);
    for (let r = 0; r < 26; r++)
      for (let i = -1; i <= 8; i++) {
        const id = ((i + 8) % 8) + r * 8;
        const [x, y] = [(i + (r % 2) / 2) * w, r * h];
        const d = (n: number) => (chance(id + n) - 0.5) * 0.012;
        c.fillStyle = grey(0.62 + 0.36 * chance(id + 0.3));
        c.beginPath();
        c.moveTo(x + 0.008 + d(0.1), y + 0.008 + d(0.2) / 2);
        c.lineTo(x + w - 0.008 + d(0.4), y + 0.008 + d(0.5) / 2);
        c.lineTo(x + w - 0.008 + d(0.6), y + h - 0.006 + d(0.7) / 2);
        c.lineTo(x + 0.008 + d(0.8), y + h - 0.006 + d(0.9) / 2);
        c.fill();
      }
  });

/** sheets 60 cm wide with standing seams and staggered cross welts */
export const seamTexture = () =>
  drawn(ROOF_SPAN.seam, (c) => {
    const s = ROOF_SPAN.seam;
    for (let i = 0; i < 4; i++) {
      const x = i * 0.6;
      const g = c.createLinearGradient(x, 0, x + 0.6, 0);
      const tone = 0.95 + 0.035 * (chance(i + 3) - 0.5);
      g.addColorStop(0, grey(0.68));
      g.addColorStop(0.03, grey(tone - 0.06));
      g.addColorStop(0.2, grey(tone));
      g.addColorStop(0.8, grey(tone - 0.012));
      g.addColorStop(0.945, grey(tone - 0.03));
      g.addColorStop(0.955, grey(1));
      g.addColorStop(0.985, grey(0.97));
      g.addColorStop(1, grey(0.68));
      c.fillStyle = g;
      c.fillRect(x, 0, 0.602, s);
      const y = 0.3 + ((i * 7) % 4) * 0.6;
      const f = c.createLinearGradient(0, y, 0, y + 0.03);
      f.addColorStop(0, grey(0.72, 0.8));
      f.addColorStop(0.4, grey(0.99, 0.8));
      f.addColorStop(1, grey(tone, 0));
      c.fillStyle = f;
      c.fillRect(x + 0.02, y, 0.54, 0.03);
    }
  });

export const gravelTexture = () =>
  drawn(ROOF_SPAN.gravel, (c) => {
    const s = ROOF_SPAN.gravel;
    c.fillStyle = grey(0.84);
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 5200; i++) {
      const [x, y, r] = [chance(i) * s, chance(i + 0.37) * s, 0.012 + 0.014 * chance(i + 0.71)];
      const v = 0.8 + 0.2 * chance(i + 0.53);
      for (const dx of x < 0.03 ? [0, s] : [0]) {
        c.fillStyle = grey(v - 0.2, 0.55);
        c.beginPath();
        c.arc(x + dx + 0.004, y - 0.005, r, 0, 6.3);
        c.fill();
        c.fillStyle = grey(v);
        c.beginPath();
        c.ellipse(x + dx, y, r, r * (0.7 + 0.3 * chance(i + 0.9)), chance(i + 0.2) * 3, 0, 6.3);
        c.fill();
      }
    }
  });
