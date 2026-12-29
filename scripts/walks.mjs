// `walks` of all landmarks by key, as src/geometry/heroes.ts gathers them for buildWalkMap.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function landmarkWalks(root) {
  const read = async (f) => JSON.parse(await readFile(join(root, 'src/geometry', f), 'utf8')), all = await read('heroes/walks.json');
  for (const f of (await readdir(join(root, 'src/geometry/landmarks'))).sort()) {
    if (!f.endsWith('.json')) continue;
    const { walks } = await read(`landmarks/${f}`);
    if (walks) all[f.slice(0, -5)] = walks;
  }
  return all;
}
