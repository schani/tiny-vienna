// Screen every packed near mesh, including fixed works. The lower third
// approximates the pedestal. Check flagged works against a photograph since
// reliefs, rock bases and steps can occupy this band too. Use --all for TSV.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { mesh } from '../sculpture/switch.mjs';
import { stoneScale } from '../src/geometry/statueWeather.ts';
import { lab } from '../sculpture/colour.mjs';

const read = name => readFileSync(new URL('../public/data/' + name, import.meta.url));
const records = JSON.parse(read('statues.json'));
const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
const all = process.argv.includes('--all');
const baked = process.argv.includes('--baked');
const ids = process.argv.slice(2).filter(i => !i.startsWith('--'));
await MeshoptDecoder.ready;

function measure(l, bytes, clean) {
  const { p, rgb, ix } = mesh(l, bytes);
  // Apply the same linear albedo adjustment as statueMesh. Exclude lighting
  // and fragment shading here. Use check_statue_contrast.py for photographs.
  const scale = new Float32Array(l.n).fill(1);
  if (!baked && !clean) for (let i = 0; i < p.length; i += 4) {
    if (rgb[i + 3] !== 255) continue;
    const fraction = (l.c[1] + p[i + 1] * l.s - l.lo[1]) / Math.max(0.01, l.hi[1] - l.lo[1]);
    scale[i / 4] = stoneScale(rgb[i], rgb[i + 1], rgb[i + 2], fraction);
  }
  let area = 0, bright = 0, L = 0, A = 0, B = 0, square = 0;
  const ceiling = ((2 * l.lo[1] + l.hi[1]) / 3 - l.c[1]) / l.s;
  for (let j = 0; j < ix.length; j += 3) {
    const a = ix[j] * 4, b = ix[j + 1] * 4, c = ix[j + 2] * 4;
    if (p[a + 1] + p[b + 1] + p[c + 1] > 3 * ceiling) continue;
    const u = p[b] - p[a], v = p[b + 1] - p[a + 1], w = p[b + 2] - p[a + 2];
    const x = p[c] - p[a], y = p[c + 1] - p[a + 1], z = p[c + 2] - p[a + 2];
    // Area projected onto vertical planes excludes undersides and treads.
    const weight = Math.hypot(v * z - w * y, u * y - v * x) * l.s * l.s * 0.5;
    if (!weight) continue;
    const channel = k => (linear[rgb[a + k]] * scale[a / 4] + linear[rgb[b + k]] * scale[b / 4] + linear[rgb[c + k]] * scale[c / 4]) / 3;
    const [lightness, green, blue] = lab(channel(0), channel(1), channel(2));
    area += weight;
    L += lightness * weight;
    A += green * weight;
    B += blue * weight;
    square += lightness ** 2 * weight;
    if (lightness >= 88 && Math.hypot(green, blue) <= 10) bright += weight;
  }
  if (!area) return null;
  L /= area;
  return [L, A / area, B / area, Math.sqrt(Math.max(0, square / area - L * L)), 100 * bright / area, area];
}

const rows = [];
for (const r of records) {
  if (ids.length && !ids.includes(r.id)) continue;
  const row = measure(r.lods[0], read('statues/' + r.id + '.bin'), ['josefsbrunnen', 'leopoldsbrunnen', 'jus-loewe', 'zeughausattika', 'parlament-attika'].includes(r.photo));
  if (row) rows.push({ id: r.id, row });
}
const flagged = rows.filter(({ row: [L, a, b, sd, white] }) => white >= 50 || (L >= 82 && Math.hypot(a, b) < 10 && sd < 4));
console.log('id\tL*\ta*\tb*\tsd(L*)\twhite%\tarea_m2');
for (const { id, row } of (all || ids.length ? rows : flagged).sort((a, b) => b.row[0] - a.row[0]))
  console.log([id, ...row.map(x => x.toFixed(2))].join('\t'));
console.error(rows.length, 'measured,', flagged.length, 'pale bases to review');
