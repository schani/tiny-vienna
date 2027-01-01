/**
 * node scripts/check_scan_shells.mjs [scan ...] > scan-shells.jsonl
 * Test the finest packed layer from level and upward-looking views. Scans
 * stand one unit tall. Angles are relative to the front of the scan, before
 * placement. A back against a wall and a gap between limbs are not defects.
 * See check_statue_hands.mjs --scans for the independent mesh boundary test.
 */
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { triangles } from './shape.ts';
import { shellView } from './shell_view.mjs';

const scans = new URL('../public/data/scans/', import.meta.url);
const files = readdirSync(scans).filter(f => f.endsWith('.twg')).sort();
const wanted = new Set(process.argv.slice(2));
for (const id of wanted) if (!files.includes(id + '.twg')) throw Error('Unknown scan ' + id);
for (const file of files) {
  if (wanted.size && !wanted.has(file.slice(0, -4))) continue;
  const { pos, index, lo, hi } = await triangles(fileURLToPath(new URL(file, scans)), 0);
  const centre = lo.map((v, j) => (v + hi[j]) / 2);
  // Fit the entire bounding sphere with a margin, including the widest reliefs.
  const distance = 1.28 * Math.hypot(...hi.map((v, j) => v - lo[j]));
  const views = [];
  for (const elevation of [0, -30, -60]) for (const azimuth of [0, 45, -45, 90, -90, 135, -135, 180]) {
    const a = azimuth * Math.PI / 180, b = elevation * Math.PI / 180;
    const eye = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)].map((v, j) => centre[j] + distance * v);
    const { pixels, back, holes, largest } = shellView(pos, index, eye, centre);
    views.push({ elevation, azimuth, pixels, back, holes, largest });
  }
  console.log(JSON.stringify({ file, views }));
}
