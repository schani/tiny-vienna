import * as THREE from 'three';

/** Number plates of Vienna with invented numbers, four across and sixteen down; below them what stands on a taxi. A car takes what is left of `CUT` from one and the rest from another: 32 for thousands of cars showed the same number twice in a street. */

const W = 256, H = 56, COLS = 4, ROWS = 16;
/** between the third figure and the fourth, as a share of the width */
const CUT = 0.6;
/** for the shader: colour of a plate at `at`, for a car with the number `seed` between 0 and 1 */
export const PLATE_AT = /* glsl */ `
vec3 plateAt( sampler2D all, float seed, vec2 at ) {
  vec2 size = vec2( ${COLS}.0, ${ROWS + 1}.0 ), p = clamp( at, 0.01, 0.99 );
  float k = floor( fract( seed * ( p.x < ${CUT} ? 83.17 : 719.63 ) ) * ${COLS * ROWS}.0 );
  return textureGrad( all, ( vec2( mod( k, size.x ), ${ROWS}.0 - floor( k / size.x ) ) + p ) / size, dFdx( at ) / size, dFdy( at ) / size ).rgb;
}`;
/** and of a taxi's sign */
export const TAXI_AT = `vec2( ${COLS}.0, ${ROWS + 1}.0 )`;
let made: THREE.CanvasTexture | null = null;

export function plates(): THREE.Texture {
  if (made) return made;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [W * COLS, H * (ROWS + 1)];
  const c = canvas.getContext('2d')!;
  let seed = 77;
  const roll = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
  const letters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  for (let k = 0; k < COLS * ROWS; k++) {
    c.save();
    c.translate((k % COLS) * W, Math.floor(k / COLS) * H);
    c.fillStyle = '#e9eae6';
    c.fillRect(0, 0, W, H);
    // red, white and red above and below
    c.fillStyle = '#c4161c';
    for (const y of [1.5, 5.5, H - 7.5, H - 3.5]) c.fillRect(0, y, W, 2);
    c.fillStyle = '#12307f';
    c.fillRect(0, 0, 25, H);
    c.fillStyle = '#f5d312';
    for (let s = 0; s < 12; s++) c.fillRect(12 + Math.cos((s * Math.PI) / 6) * 7.5, 16 + Math.sin((s * Math.PI) / 6) * 7.5, 1.8, 1.8);
    c.fillStyle = '#fff';
    c.font = '700 17px Arial, sans-serif';
    c.textAlign = 'center';
    c.fillText('A', 12.5, 48);
    c.fillStyle = '#15161a';
    c.font = '700 41px "DIN Alternate", "Roboto Condensed", "Arial Narrow", Arial, sans-serif';
    c.fillText('W', 50, 43, 34);
    // the arms of the city between district and number
    c.fillStyle = '#c4161c';
    c.beginPath();
    c.moveTo(72, 17); c.lineTo(87, 17); c.lineTo(87, 30); c.quadraticCurveTo(86, 38, 79.5, 41); c.quadraticCurveTo(73, 38, 72, 30);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(78, 17, 3, 23);
    c.fillRect(72, 25, 15, 3);
    c.fillStyle = '#15161a';
    c.textAlign = 'right';
    c.fillText(`${1 + roll(9)}${roll(10)}${roll(10)}`, W * CUT - 1.5, 43, 60);
    c.textAlign = 'left';
    c.fillText(roll(3) ? `${roll(10)}${roll(10)} ${letters[roll(23)]}` : `${roll(10)} ${letters[roll(23)]}${letters[roll(23)]}`, W * CUT + 1.5, 43, 92);
    c.restore();
  }
  c.fillStyle = '#f7d21c';
  c.fillRect(0, ROWS * H, W, H);
  c.fillStyle = '#0c0c0d';
  c.textAlign = 'center';
  c.font = '800 52px Arial, sans-serif';
  c.fillText('TAXI', W / 2, ROWS * H + 47, W * 0.8);
  made = new THREE.CanvasTexture(canvas);
  made.colorSpace = THREE.SRGBColorSpace;
  made.anisotropy = 8;
  return made;
}
