import * as T from 'three';
import { place } from './dining';
import { tables, level } from './plan';

// Typeset selected dishes and prices from the restaurant's November 2026 card.
// https://www.palmenhaus.at/101/wp-content/uploads/2026/10/Speisekarte_NOVEMBER_26_DEUTSCH.pdf
export function menus(group: T.Group) {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#eee5d3';
  ctx.fillRect(0, 0, 384, 576);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1f4535';
  ctx.font = '32px Georgia,serif';
  ctx.fillText('PALMENHAUS', 192, 62);
  ctx.font = '14px sans-serif';
  ctx.fillText('CAFÉ    ·    BRASSERIE    ·    BAR', 192, 92);
  ctx.fillRect(46, 111, 292, 1);
  for (const [i, line] of [
    'VORSPEISEN',
    'Gemischte Blattsalate    7,5 / 14,0',
    'Bio-Beef Tatar    22,0',
    'SUPPEN',
    'Enten-Velouté    11,0',
    'Tagessuppe    8,5',
    'HAUPTSPEISEN',
    'Gebratene Artischocken    27,0',
    'Felicetti-Linguini    23,0',
    'Pinsa    20,0',
    'Adlerfisch    35,0',
  ].entries()) {
    ctx.font = i === 0 || i === 3 || i === 6 ? 'bold 18px sans-serif' : 'bold 22px Georgia,serif';
    ctx.fillText(line, 192, 155 + i * 33 + Math.min(2, Math.floor(i / 3)) * 23, 357);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const cards = tables.filter(({ x, z }) => place(x, z) >= 5);
  const mesh = new T.InstancedMesh(
    new T.PlaneGeometry(0.208, 0.312),
    new T.MeshStandardMaterial({ map, roughness: 0.84 }),
    cards.length,
  );
  const m = new T.Matrix4();
  cards.forEach(({ x, z }, i) => {
    m.makeRotationY((i % 2) * Math.PI + 0.28 * Math.sin(i * 42)).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2));
    mesh.setMatrixAt(i, m.setPosition(x + 0.126 * Math.sin(i * 17), level(x, z) + 0.754, z + 0.078 * Math.cos(i * 23)));
  });
  mesh.receiveShadow = true;
  group.add(mesh);
}
