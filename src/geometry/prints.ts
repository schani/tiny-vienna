import * as THREE from 'three';
import { smooth } from './streetTextures';

/** Everything printed on street furniture, on one sheet. */

type Ctx = CanvasRenderingContext2D;
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const ROUND = '"Avenir Next", "Trebuchet MS", Helvetica, Arial, sans-serif';
const DIN = '"DIN Alternate", "Bahnschrift", "Roboto Condensed", Arial, sans-serif';
const SERIF = '"Hoefler Text", Garamond, "Times New Roman", serif';
const SLAB = '"Superclarendon", Clarendon, Rockwell, "Roboto Slab", Georgia, serif';
const JUGEND = '"Arts and Crafts", "Herculanum", "Papyrus", "Skia", Optima, "Gill Sans", sans-serif';

/** a line of text, squeezed to `max` */
function line(x: Ctx, s: string, px: number, py: number, font: string, color: string, max?: number, align: CanvasTextAlign = 'left') {
  x.font = font;
  x.fillStyle = color;
  x.textAlign = align;
  x.textBaseline = 'alphabetic';
  x.fillText(s, px, py, max);
}
const fill = (x: Ctx, c: string, w: number, h: number) => {
  x.fillStyle = c;
  x.fillRect(0, 0, w, h);
};
/** rows of small print */
function rows(x: Ctx, px: number, py: number, w: number, n: number, step: number, size: number, color: string) {
  x.fillStyle = color;
  for (let i = 0; i < n; i++) x.fillRect(px, py + i * step, w * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.4 + px))), size);
}

/** [width, height, drawing] of each print, in texels */
const SHEET = {
  // posters after reference/streets/items/litfasssaeule/furn-1..4.jpg and items/city-light/furn-1.jpg
  jubilee: [300, 420, (x, w, h) => {
    fill(x, '#f6f5f0', w, h);
    x.fillStyle = '#1f93a8';
    x.fillRect(0, 14, w, 13);
    ['170 Jahre', 'Litfaßsäule!'].forEach((s, i) => line(x, s, w / 2, 130 + i * 50, `500 46px ${SANS}`, '#1f93a8', w - 26, 'center'));
    line(x, 'Ich bin KultUR gut', w / 2, 236, `500 22px ${SANS}`, '#2f3b40', w - 40, 'center');
    line(x, 'und 170 Jahre.', w / 2, 264, `400 22px ${SANS}`, '#2f3b40', w - 40, 'center');
    x.fillRect(20, h - 34, w - 40, 2);
  }],
  holbein: [300, 420, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#3e7273');
    g.addColorStop(1, '#2b5557');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#4a2c20';
    x.beginPath();
    x.moveTo(170, h);
    x.bezierCurveTo(150, 300, 176, 250, 196, 214);
    x.bezierCurveTo(170, 190, 168, 140, 206, 118);
    x.bezierCurveTo(250, 98, 286, 122, 290, 170);
    x.lineTo(w, 220);
    x.lineTo(w, h);
    x.fill();
    x.fillStyle = '#c08a68';
    x.beginPath();
    x.ellipse(214, 182, 25, 35, 0.1, 0, 7);
    x.fill();
    x.fillStyle = '#2a1712';
    x.beginPath();
    x.ellipse(228, 142, 58, 22, 0.12, 0, 7);
    x.fill();
    line(x, 'KUNST', 280, 34, `500 17px ${SANS}`, '#e8e4da', 120, 'right');
    line(x, 'HISTORISCHES', 280, 53, `500 17px ${SANS}`, '#e8e4da', 130, 'right');
    line(x, 'MUSEUM WIEN', 280, 72, `500 17px ${SANS}`, '#e8e4da', 130, 'right');
    ['Holbein', 'Burgkmair', 'Dürer'].forEach((s, i) => line(x, s, 26, 296 + i * 43, `400 44px ${SERIF}`, '#f2eee4'));
  }],
  concert: [300, 420, (x, w, h) => {
    fill(x, '#141314', w, h);
    line(x, 'Sonntag 19.10.', 22, 50, `600 30px ${SANS}`, '#f2efe8');
    line(x, 'KOGAN', 22, 118, `400 62px ${SERIF}`, '#e9dfc4');
    rows(x, 22, 150, 210, 5, 20, 7, '#a9a49a');
    x.fillStyle = '#c23b34';
    x.beginPath();
    x.arc(210, 290, 52, 0, 7);
    x.fill();
    line(x, 'Wiener Musikverein', 22, h - 28, `600 24px ${SANS}`, '#f2efe8', w - 44);
  }],
  museum: [300, 420, (x, w, h) => {
    fill(x, '#2aa5bd', w, h);
    x.fillStyle = '#e9e4d8';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(w, 0);
    x.lineTo(w, 150);
    x.quadraticCurveTo(170, 240, 0, 196);
    x.fill();
    x.fillStyle = '#1e2426';
    x.beginPath();
    x.ellipse(110, 82, 40, 54, -0.2, 0, 7);
    x.fill();
    x.fillStyle = '#d9b64a';
    x.beginPath();
    x.moveTo(140, 130);
    x.quadraticCurveTo(230, 90, 290, 40);
    x.quadraticCurveTo(250, 140, 150, 170);
    x.fill();
    line(x, 'Wien Museum', 22, 262, `500 32px ${ROUND}`, '#fff', w - 44);
    line(x, 'WIEN. MEINE', 22, 330, `600 40px ${ROUND}`, '#fff', w - 44);
    line(x, 'GESCHICHTE', 22, 374, `600 40px ${ROUND}`, '#fff', w - 44);
  }],
  // items/waste-bin/furn-1,2.jpg
  binJoke: [210, 100, (x, w, h) => {
    fill(x, '#ef7d22', w, h);
    x.fillStyle = '#dd9a2c';
    x.fillRect(6, 6, w - 24, 66);
    ['A ECHTER', 'WIENER HAUT', 'NIX RUNTER!'].forEach((s, i) => line(x, s, 13, 25 + i * 21, `800 20px ${ROUND}`, '#fff'));
    rows(x, 12, 80, 60, 3, 6, 2.5, '#fff');
  }],
  binPhone: [420, 90, (x, w, h) => {
    fill(x, '#ef7220', w, h);
    line(x, 'Misttelefon', w / 2, 38, `800 35px ${ROUND}`, '#fff', 200, 'center');
    line(x, '☎ 546 48', w / 2, 76, `800 35px ${ROUND}`, '#fff', 180, 'center');
  }],
  // items/post-box/furn-1.jpg
  post: [120, 100, (x, w, h) => {
    fill(x, '#e9e9e2', w, h);
    x.fillStyle = '#f0c400';
    x.fillRect(6, 7, 22, 14);
    line(x, 'Montag – Freitag', 34, 19, `600 11px ${SANS}`, '#22252a', 80);
    x.strokeStyle = '#8b8d8e';
    x.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) x.strokeRect(6, 30 + i * 11, w - 12, 11);
    rows(x, 6, 82, 100, 2, 7, 2.5, '#7d8083');
  }],
  // items/phone-booth/furn-1.jpg
  telekom: [220, 60, (x, w, h) => {
    fill(x, '#a9c71f', w, h);
    x.fillStyle = '#d5263a';
    x.fillRect(120, 0, 72, h);
    x.fillStyle = '#20202a';
    x.fillRect(136, 0, 40, h);
    ['TELE', 'KOM', 'AUS', 'TRIA'].forEach((s, i) => line(x, s, 140, 14 + i * 14, `700 14px ${SANS}`, '#fff', 34));
  }],
  // items/trinkbrunnen/furn-1,2.jpg
  water: [170, 90, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    fill(x, '#b7bcbf', w, h);
    line(x, 'TRINK', w / 2, 40, `500 40px ${ROUND}`, '#58a5d4', w - 16, 'center');
    line(x, 'WASSER!', w / 2, 78, `500 38px ${ROUND}`, '#58a5d4', w - 12, 'center');
  }],
  // items/taxi-sign/furn-1.jpg
  taxi: [230, 310, (x, w, h) => {
    fill(x, '#f9b31a', w, h);
    x.strokeStyle = '#1c1a17';
    x.lineWidth = 7;
    x.strokeRect(11, 11, w - 22, h - 22);
    x.lineWidth = 3;
    x.beginPath();
    x.roundRect(w / 2 - 22, 27, 44, 21, 5);
    x.stroke();
    line(x, 'TAXI', w / 2, 44, `700 17px ${DIN}`, '#1c1a17', 36, 'center');
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(64, 82);
    x.lineTo(76, 55);
    x.lineTo(w - 76, 55);
    x.lineTo(w - 64, 82);
    x.stroke();
    x.beginPath();
    x.roundRect(55, 78, w - 110, 40, 9);
    x.fill();
    x.fillRect(68, 112, 13, 22);
    x.fillRect(w - 81, 112, 13, 22);
    x.fillStyle = '#f9b31a';
    for (const px of [72, w - 72]) {
      x.beginPath();
      x.arc(px, 96, 8, 0, 7);
      x.fill();
    }
    line(x, 'TAXI', w / 2, 224, `700 92px ${DIN}`, '#1c1a17', 160, 'center');
    x.beginPath();
    x.moveTo(38, 262);
    x.lineTo(62, 240);
    x.lineTo(62, 253);
    x.lineTo(w - 52, 253);
    x.lineTo(w - 52, 271);
    x.lineTo(62, 271);
    x.lineTo(62, 284);
    x.fill();
  }],
  // items/ticket-machine/furn-1.jpg
  ticket: [120, 40, (x, w, h) => {
    fill(x, '#f3efe2', w, h);
    line(x, 'Fahrscheine', w / 2, 17, `600 17px ${SANS}`, '#24262a', w - 10, 'center');
    line(x, 'Tickets', w / 2, 34, `600 17px ${SANS}`, '#24262a', w - 10, 'center');
  }],
  ticketPanel: [100, 260, (x, w, h) => {
    fill(x, '#ef8a1d', w, h);
    x.fillStyle = '#d7d8d5';
    x.fillRect(12, 6, 78, 104);
    rows(x, 18, 14, 64, 14, 7, 2.6, '#53585c');
    x.fillStyle = '#e9e4ef';
    x.fillRect(26, 120, 42, 26);
    x.fillStyle = '#33363a';
    x.beginPath();
    x.roundRect(24, 156, 50, 24, 4);
    x.fill();
    line(x, 'N02', 12, h - 10, `700 21px ${SANS}`, '#2a241c');
  }],
  // items/tram-shelter/furn-3..6.jpg
  stop: [220, 150, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    fill(x, '#f6f4ee', w, h);
    line(x, 'STRASSENBAHN', w / 2, 52, `700 22px ${SANS}`, '#23262b', 160, 'center');
    line(x, 'HALTESTELLE', w / 2, 116, `700 22px ${SANS}`, '#23262b', 150, 'center');
    x.fillStyle = '#c8202e';
    x.fillRect(80, 66, 60, 7);
    x.fillRect(92, 79, 36, 7);
  }],
  timetable: [130, 180, (x, w, h) => {
    fill(x, '#f5f4ef', w, h);
    x.fillStyle = '#d3222c';
    x.fillRect(0, 0, w, 26);
    line(x, 'Wiener Linien', 8, 19, `700 16px ${SANS}`, '#fff');
    for (let i = 0; i < 3; i++) rows(x, 8 + i * 41, 38, 32, 16, 8.4, 2.8, '#5b6066');
  }],
  map: [220, 260, (x, w, h) => {
    fill(x, '#efe8d6', w, h);
    x.fillStyle = '#24405a';
    x.fillRect(0, 0, w, 30);
    line(x, 'Innere Stadt', 10, 22, `600 19px ${SANS}`, '#fff');
    x.fillStyle = '#bfd3a5';
    x.beginPath();
    x.ellipse(60, 190, 44, 30, 0.7, 0, 7);
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 8;
    x.beginPath();
    x.arc(118, 142, 86, 0.5, 4.4);
    x.stroke();
    x.lineWidth = 3.5;
    for (let i = 0; i < 9; i++) {
      x.beginPath();
      x.moveTo(20 + i * 24, 40);
      x.lineTo(40 + ((i * 67) % 160), h - 14);
      x.moveTo(8, 50 + i * 23);
      x.lineTo(w - 8, 44 + ((i * 59) % 190));
      x.stroke();
    }
    x.fillStyle = '#c8322d';
    x.beginPath();
    x.arc(126, 130, 6, 0, 7);
    x.fill();
  }],
  // graben/furn-15,16.jpg
  wc: [130, 110, (x, w, h) => {
    fill(x, '#fffaf0', w, h);
    line(x, 'WC', w / 2, 78, `700 62px ${JUGEND}`, '#b0322b', w - 22, 'center');
  }],
  damen: [130, 110, (x, w, h) => {
    fill(x, '#fffdf8', w, h);
    line(x, 'DAMEN', w / 2, 66, `700 36px ${JUGEND}`, '#b0322b', w - 16, 'center');
  }],
  herren: [130, 110, (x, w, h) => {
    fill(x, '#fffdf8', w, h);
    line(x, 'HERREN', w / 2, 66, `700 34px ${JUGEND}`, '#b0322b', w - 14, 'center');
  }],
  ubahn: [150, 150, (x, w, h) => {
    fill(x, '#1660a8', w, h);
    x.strokeStyle = '#fff';
    x.lineWidth = 19;
    x.beginPath();
    x.moveTo(48, 28);
    x.lineTo(48, 86);
    x.arc(75, 88, 27, Math.PI, 0, true);
    x.lineTo(102, 28);
    x.stroke();
  }],
  // items/wienmobil-rad/furn-1,2.jpg
  dock: [90, 90, (x, w, h) => {
    fill(x, '#f3f3f1', w, h);
    x.fillStyle = '#d9142c';
    x.beginPath();
    x.arc(20, 32, 6, 0, 7);
    x.fill();
    line(x, 'WienMobil', 29, 37, `500 11px ${SANS}`, '#d9142c');
    line(x, '11', w / 2, 72, `600 34px ${SANS}`, '#22252a', 50, 'center');
  }],
  stele: [50, 420, (x, w, h) => {
    fill(x, '#d9142c', w, h);
    x.save();
    x.translate(35, h - 24);
    x.rotate(-Math.PI / 2);
    line(x, 'WienMobil Rad', 0, 0, `700 34px ${SANS}`, '#fff');
    x.restore();
    x.strokeStyle = '#fff';
    x.lineWidth = 4;
    x.beginPath();
    x.arc(w / 2, 34, 13, 0, 7);
    x.stroke();
  }],
  dog: [100, 110, (x, w, h) => {
    fill(x, '#2f8a3f', w, h);
    x.fillStyle = '#fff';
    x.beginPath();
    x.roundRect(28, 44, 42, 17, 6);
    x.fill();
    x.fillRect(30, 56, 7, 20);
    x.fillRect(60, 56, 7, 20);
    x.beginPath();
    x.ellipse(74, 38, 13, 8, 0.2, 0, 7);
    x.fill();
    x.lineWidth = 5;
    x.strokeStyle = '#fff';
    x.beginPath();
    x.moveTo(30, 47);
    x.quadraticCurveTo(16, 38, 18, 28);
    x.stroke();
    line(x, 'Hundekot-Sackerl', w / 2, 98, `700 14px ${SANS}`, '#fff', w - 10, 'center');
  }],
  board: [320, 144, (x, w, h) => {
    fill(x, '#141518', w, h);
    ([['1', 'Prater Hauptallee', '2'], ['2', 'Dornbach', '4'], ['D', 'Nussdorf', '7']]).forEach(([l, to, min], i) => {
      line(x, l, 12, 38 + i * 42, `700 32px ${DIN}`, '#ffa630');
      line(x, to, 48, 38 + i * 42, `700 32px ${DIN}`, '#ffa630', 214);
      line(x, min, w - 14, 38 + i * 42, `700 32px ${DIN}`, '#ffa630', 40, 'right');
    });
  }],
  red: [60, 60, (x, w, h) => lens(x, w, h, '#ff6a4e', '#c92418')],
  amber: [60, 60, (x, w, h) => lens(x, w, h, '#5e4a22', '#3d3017')],
  green: [60, 60, (x, w, h) => lens(x, w, h, '#1f5440', '#12352a')],
  wait: [70, 70, (x, w, h) => figure(x, w, h, '#ff5a44')],
  // the two tablets of the monument to Julius Raab (Commons "Wien 01 Julius-Raab-Denkmal a")
  raabLeft: [300, 210, (x, w, h) => {
    fill(x, '#77787a', w, h);
    line(x, 'Julius Raab', w / 2, 66, `500 46px ${SERIF}`, '#1c1d1f', 220, 'center');
    line(x, '(1891 – 1964)', w / 2, 102, `500 30px ${SERIF}`, '#1c1d1f', 190, 'center');
    ['Bundeskanzler der Republik', 'Österreich von 1953 bis 1961'].forEach((s, i) => line(x, s, w / 2, 150 + i * 34, `500 25px ${SERIF}`, '#1c1d1f', 258, 'center'));
  }],
  raabRight: [300, 210, (x, w, h) => {
    fill(x, '#77787a', w, h);
    ['In seiner Amtszeit erreichte er', '1955 die Unterzeichnung des', 'Österreichischen Staatsvertrages,', 'der Österreich wieder die volle', 'Freiheit brachte'].forEach((s, i) => line(x, s, w / 2, 44 + i * 35, `500 25px ${SERIF}`, '#1c1d1f', 262, 'center'));
  }],
} satisfies Record<string, [number, number, (x: Ctx, w: number, h: number) => void]>;
export type Print = keyof typeof SHEET;

/** the man of the pedestrian signal */
function figure(x: Ctx, w: number, h: number, color: string) {
  fill(x, '#101112', w, h);
  x.strokeStyle = x.fillStyle = color;
  x.lineCap = 'round';
  x.beginPath();
  x.arc(35, 15, 6, 0, 7);
  x.fill();
  const limb = (t: number, ...p: number[]) => {
    x.lineWidth = t;
    x.beginPath();
    x.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
    x.stroke();
  };
  limb(11, 35, 28, 35, 40);
  limb(6, 32, 42, 32, 61);
  limb(6, 38, 42, 38, 61);
  limb(5, 28, 27, 26, 42);
  limb(5, 42, 27, 44, 42);
}

function lens(x: Ctx, w: number, h: number, heart: string, rim: string) {
  const g = x.createRadialGradient(w / 2, h * 0.45, 2, w / 2, h / 2, w / 2);
  g.addColorStop(0, heart);
  g.addColorStop(1, rim);
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
}

const W = 2048, H = 1024, GAP = 6;
/** places on the sheet: x, y, w, h */
const PLACE = (() => {
  const out = {} as Record<Print, [number, number, number, number]>;
  let x = GAP, y = GAP, row = 0;
  for (const [name, [w, h]] of (Object.entries(SHEET) as Array<[Print, [number, number, unknown]]>).sort((a, b) => b[1][1] - a[1][1])) {
    if (x + w + GAP > W) {
      x = GAP;
      y += row + GAP * 2;
      row = 0;
    }
    out[name] = [x, y, w, h];
    x += w + GAP * 2;
    row = Math.max(row, h);
  }
  if (y + row > H) console.warn('The sheet of prints is too small');
  return out;
})();

/** u0, v0, u1, v1 of a print */
export function cellOf(name: Print): [number, number, number, number] {
  const [x, y, w, h] = PLACE[name];
  return [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H];
}

let sheet: THREE.CanvasTexture | undefined;
export function printSheet(): THREE.CanvasTexture {
  if (sheet) return sheet;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  for (const [name, [w, h, draw]] of Object.entries(SHEET) as Array<[Print, [number, number, (x: Ctx, w: number, h: number) => void]]>) {
    const [px, py] = PLACE[name];
    x.save();
    x.translate(px, py);
    x.beginPath();
    x.rect(0, 0, w, h);
    x.clip();
    draw(x, w, h);
    x.restore();
    // the border runs on, so that small copies stay clean
    x.drawImage(c, px, py, 1, h, px - GAP, py, GAP, h);
    x.drawImage(c, px + w - 1, py, 1, h, px + w, py, GAP, h);
    x.drawImage(c, px - GAP, py, w + GAP * 2, 1, px - GAP, py - GAP, w + GAP * 2, GAP);
    x.drawImage(c, px - GAP, py + h - 1, w + GAP * 2, 1, px - GAP, py + h, w + GAP * 2, GAP);
  }
  return (sheet = smooth(c, false));
}

let paper: THREE.MeshStandardMaterial | undefined;
export const printMat = () => (paper ??= new THREE.MeshStandardMaterial({ map: printSheet(), roughness: 0.6 }));

const PW = 340, PH = 112;
/**
 * Street name plates of the 1st district: white Clarendon on dark blue enamel, notched white line
 * (reference/streets/items/street-sign/furn-1.jpg). Material and, for each name, its cell.
 */
export function namePlates(names: string[]): { mat: THREE.MeshStandardMaterial; cell: (name: string) => [number, number, number, number] } {
  const SCALE = 0.6;
  const cols = 6, rowsUp = Math.ceil(names.length / cols);
  const c = document.createElement('canvas');
  c.width = Math.round(cols * PW * SCALE);
  c.height = Math.round(Math.max(1, rowsUp) * PH * SCALE);
  const x = c.getContext('2d')!;
  x.scale(c.width / cols / PW, c.height / rowsUp / PH);
  names.forEach((name, i) => {
    x.save();
    x.translate((i % cols) * PW, Math.floor(i / cols) * PH);
    fill(x, '#1b2348', PW, PH);
    x.strokeStyle = '#f4f3ee';
    x.lineWidth = 3;
    const a = 9, n = 13;
    x.beginPath();
    x.moveTo(a + n, a);
    x.lineTo(PW - a - n, a);
    x.arc(PW - a, a, n, Math.PI, Math.PI / 2, true);
    x.lineTo(PW - a, PH - a - n);
    x.arc(PW - a, PH - a, n, -Math.PI / 2, Math.PI, true);
    x.lineTo(a + n, PH - a);
    x.arc(a, PH - a, n, 0, -Math.PI / 2, true);
    x.lineTo(a, a + n);
    x.arc(a, a, n, Math.PI / 2, 0, true);
    x.closePath();
    x.stroke();
    x.fillStyle = '#c9ccd0';
    for (const px of [7, PW - 7]) for (const py of [7, PH - 7]) {
      x.beginPath();
      x.arc(px, py, 2.6, 0, 7);
      x.fill();
    }
    // the letters are drawn narrow
    x.translate(PW / 2, 0);
    x.scale(0.66, 1);
    line(x, `1., ${name}`, 0, PH / 2 + 17, `700 48px ${SLAB}`, '#f8f7f2', (PW - 48) / 0.66, 'center');
    x.restore();
  });
  const mat = new THREE.MeshStandardMaterial({ map: smooth(c, false), roughness: 0.3 });
  return {
    mat,
    cell: (name) => {
      const i = names.indexOf(name), px = i % cols, py = Math.floor(i / cols);
      return [px / cols, 1 - (py + 1) / rowsUp, (px + 1) / cols, 1 - py / rowsUp];
    },
  };
}
