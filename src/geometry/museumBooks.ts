import { Part } from './heroes/iconicKit';

// Museum catalogue metadata from dommuseum.at/zeigmirdeinewunde_publikationen
// and dommuseum.at/freundschaft_publikation. Original typesetting, no
// reproductions of the artwork or photographs on the published jackets.
const editions = [
  { lines: ['Zeig mir', 'deine Wunde'], year: '2018', jacket: 'sash#ede8de', ink: 'sash#803f26' },
  { lines: ['In aller', 'Freundschaft'], year: '2024', jacket: 'sash#cbdce5', ink: 'sash#283529' },
];
export function exhibitionBook(q: Part, x: number, which: number) {
  const { lines, ink, year, jacket } = editions[which];
  const p = new Part();
  const half = 0.113;
  p.box('hall#d4cbb3', -half, half - 0.004, 0.001, 0.301, -0.014, 0.014, true);
  for (const z of [-0.016, 0.014]) p.box(jacket, -half, half, 0, 0.303, z, z + 0.002, true);
  p.box(jacket, -half - 0.001, -half + 0.004, 0, 0.303, -0.016, 0.016, true);
  p.text(ink, 'Dom Museum Wien', 0, 0.264, 0.013, 0.016, 0.0004);
  lines.forEach((line, i) => p.text(ink, line, 0, 0.178 - 0.035 * i, 0.023, 0.016, 0.0004));
  p.text(ink, 'Hg. Johanna Schwanberg', 0, 0.049, 0.011, 0.016, 0.0004);
  p.text(ink, year, 0, 0.021, 0.014, 0.016, 0.0004);
  const spine = new Part();
  spine.text(ink, lines.join(' '), 0, -0.007, 0.014, 0, 0.0004);
  for (let i = 0; i < spine.pos.length; i += 3) {
    const u = spine.pos[i];
    spine.pos[i] = -spine.pos[i + 1];
    spine.pos[i + 1] = u;
  }
  p.add(spine, -half - 0.001, 0.1515, 0, -Math.PI / 2);
  q.add(p, x, 0.81, 0.074, which ? 0.216 : 0.169);
}

export function exhibitionNotice(q: Part, x: number, which: number) {
  const { lines, year, ink, jacket } = editions[which];
  q.box('metal#5e5b51', x - 0.45, x + 0.45, 1.096, 2.345, -0.02, 0.054, true);
  q.flat(jacket, x - 0.418, x + 0.418, 1.13, 2.31, 0.055);
  q.text(ink, 'Dom Museum Wien', x, 2.141, 0.064, 0.055, 0.002);
  lines.forEach((line, i) => q.text(ink, line, x, 1.799 - 0.126 * i, 0.087, 0.055, 0.002));
  q.text(ink, 'Ausstellungskatalog', x, 1.36, 0.044, 0.055, 0.002);
  q.text(ink, year, x, 1.213, 0.067, 0.055, 0.002);
  q.flat('clear#c8d5ce', x - 0.419, x + 0.419, 1.13, 2.31, 0.063);
}
