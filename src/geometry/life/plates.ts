import * as THREE from 'three';

/** Number plates of Vienna with invented numbers, four across and eight down; below them what stands on a taxi. */

const W = 256, H = 56, COLS = 4, ROWS = 8;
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
    const number = `${1 + roll(9)}${roll(10)}${roll(10)}${roll(10)}${roll(2) ? roll(10) : ''}`, tail = `${letters[roll(23)]}${roll(3) ? '' : letters[roll(23)]}`;
    c.fillText(`${number} ${tail}`, 170, 43, 150);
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
