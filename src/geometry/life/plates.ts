import * as THREE from 'three';

/** One full-width Vienna header, six rows of individual sorts, then the
 * taxi roof. Sampling single glyphs leaves room for four times the original
 * linear resolution. A car gets the same invented number front and back. */
const W = 256, H = 56, ROWS = 7, SCALE = 4;
const sorts = '0123456789ABCDEFGHJKLMNPRSTUVWXYZ';
export const PLATE_AT = /* glsl */ `
vec3 plateAt( sampler2D all, float seed, vec2 at ) {
  vec2 p = clamp(at, 0.01, 0.99) * vec2(256., 56.);
  vec2 dx = dFdx(at) / vec2(1.,8.), dy = dFdy(at) / vec2(1.,8.);
  float pos = (p.x - 94.) / 26.;
  if (pos >= 0. && pos < 6.) {
    float i = floor(pos);
    float part = fract(seed * (83.17 + 19.71 * i + i*i*71.37));
    float digits = fract(seed * 37.1) > 0.5 ? 4. : 5.;
    float k = i >= digits ? 10. + floor(part * ${sorts.length - 10}.)
              : i == 0. ? 1. + floor(part * 9.) : floor(part * 10.);
    p.x = (mod(k,6.) + 0.5) * (256./6.) + (fract(pos)-0.5)*26.;
    p.y -= 56. * (1. + floor(k/6.));
  }
  return textureGrad(all, (p + vec2(0.,392.)) / vec2(256.,448.), dx, dy).rgb;
}`;
export const TAXI_AT = 'vec2(1.,8.)';
let made: THREE.CanvasTexture | null = null;

export function plates(): THREE.Texture {
  if (made) return made;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [W * SCALE, H * (ROWS + 1) * SCALE];
  const c = canvas.getContext('2d')!;
  c.scale(SCALE, SCALE);
  for (let k = 0; k < ROWS; k++) {
    c.save();
    c.translate(0, k * H);
    c.fillStyle = '#e9eae6';
    c.fillRect(0, 0, W, H);
    // red, white and red above and below
    c.fillStyle = '#c4161c';
    for (const y of [1.5, 5.5, H - 7.5, H - 3.5]) c.fillRect(0, y, W, 2);
    if (k > 0) {
      c.fillStyle = '#15161a';
      c.textAlign = 'center';
      c.font = '700 41px "DIN Alternate", "Roboto Condensed", "Arial Narrow", Arial, sans-serif';
      for (let j = 0; j < 6; j++) c.fillText(sorts[(k-1)*6+j] ?? '', (j+0.5)*W/6, 43, 22);
      c.restore();
      continue;
    }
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
