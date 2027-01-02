// Refresh protected pairs after editing elevation geometry. Use fresh directories.
// node scripts/fronts/levels.mjs plain --plain
// FEATURES=1 node scripts/check_level_steps.mjs plain baseline
// For each cap (90 and 300), run the following two commands (N = cap).
// PROFILES=baseline/features.json CAP=N node scripts/fronts/levels.mjs trialN
// node scripts/check_level_steps.mjs trialN reportN
// node scripts/fronts/profiles.mjs baseline trial90 report90 trial300 report300 > src/geometry/fronts/profiles.json
import fs from 'node:fs';
import { join } from 'node:path';
const [baseline, ...runs] = process.argv.slice(2);
const read = (dir, file) => JSON.parse(fs.readFileSync(join(dir, file), 'utf8'));
const original = new Map(read(baseline, 'steps.json').map(row => [row.key, row]));
const best = new Map();
for (let i = 0; i < runs.length; i += 2) {
  const profiles = read(runs[i], 'profiles.json');
  for (const { key, peak, total, angle } of read(runs[i+1], 'steps.json')) {
    const profile = profiles[key], before = original.get(key);
    if (!profile || !before || profile.length < 2) continue;
    // Re-clustering the rest can shift the worst patch elsewhere. Reject
    // regressions in the peak. Only compare totals for matching views.
    if (peak >= before.peak || (angle === before.angle && total > before.total)) continue;
    // Prefer the cheaper solution once the whole elevation passes.
    const cost = Math.max(32, peak) + (profile.length-1)/100;
    const house = key.split('/')[1];
    if (!best.has(house) || best.get(house).cost > cost) best.set(house, { cost, profile });
  }
}
const rows = [...best].sort(([a],[b]) => a.localeCompare(b));
console.log('{\n' + rows.map(([id, { profile }]) => '  ' + JSON.stringify(id) + ': ' + JSON.stringify(profile)).join(',\n') + '\n}');
