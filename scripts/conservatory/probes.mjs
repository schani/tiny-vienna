// Infinite-section view factors of the low glass vault. At each probe
// integrate projected solid angle over the dome, clipped by the ridge
// and sill, for a horizontal surface and both vertical orientations.
// Re-run with node scripts/conservatory/probes.mjs after a section change.
import { writeFileSync } from 'node:fs';
const table = [];
for (const y of [1, 5, 9]) {
  for (const z of [-9.4, -5.5, -1.6, 2.3]) {
    const a = Math.atan2(0.95 - y, 2.6 - z);
    const b = Math.atan2(10.93 - y, -4.55 - z);
    const sum = [0, 0, 0, 0];
    for (let i = 0; i < 1024; i++) {
      const t = a + ((b - a) * (i + 0.5)) / 1024;
      const u = Math.cos(t),
        v = Math.sin(t);
      // Integrate away the long axis of the wing analytically.
      const w = (b - a) / 2048;
      sum[0] += w * Math.max(0, v);
      sum[1] += w * Math.max(0, -v);
      sum[2] += w * Math.max(0, u);
      sum[3] += w * Math.max(0, -u);
    }
    table.push(sum.map((x) => +x.toFixed(4)));
  }
}
writeFileSync('src/render/vault.json', JSON.stringify(table, null, 0) + '\n');
