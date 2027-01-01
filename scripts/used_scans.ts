// Run the same casting code as the page. Names in the source catalogue alone
// cannot tell us which scans are chosen for unnamed figures or hollow statues.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { stands } from '../src/geometry/dom/statues';
import { saints } from '../src/geometry/dom/saints';

const data = 'public/data';
const read = (path: string) => JSON.parse(readFileSync(join(data, path), 'utf8'));
const inside = ['dom', 'prunksaal'].flatMap(hall => stands(read(hall + '/scene.json').figures));
// Every outside niche advances the same sequence, except the three filled by city statues.
const niches = readdirSync(join(data, 'dom-out')).filter(f => f.endsWith('.json'))
  .flatMap(file => read('dom-out/' + file).niches);
const used = new Set([...inside, ...saints(niches, 0)].map(s => s.scan));
if (!inside.length || !niches.length) throw new Error('Empty scan inventory');
process.stdout.write(JSON.stringify([...used].sort()));
