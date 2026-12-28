/**
 * Turns the statues of the cathedral's inside from scans into clusters (scripts/clusters/cluster.cpp); writes public/data/scans/.
 *   CLUSTER=<the built cluster.cpp> SCANS=<folder with the .stl files> node scripts/bake_scans.mjs [name ...]
 * They are plaster casts of the Royal Cast Collection, scanned by Statens Museum for Kunst (SMK Open) and given to the public domain (CC0);
 * the files are on Wikimedia Commons in the category "3D models from Statens Museum for Kunst".
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** name: inventory number, what it is, how the scan lies */
export const SCANS = {
  francis: ['KAS1959', 'Francis of Assisi', 'up=z'],
  risen: ['KAS422', 'Michelangelo, The Risen Christ', 'up=z'],
  pieta: ['KAS115', "Michelangelo, Pietà of St Peter's", 'up=y'],
  madonna: ['KAS225', 'Michelangelo, Madonna of Bruges', 'up=z'],
  baptist: ['KAS446', 'John the Baptist', 'up=z'],
  ecclesia: ['KAS396', 'Ecclesia, Strasbourg', 'up=y'],
  synagoga: ['KAS397', 'Synagoga, Strasbourg', 'up=z'],
  kunigunde: ['KAS862', 'Empress Kunigunde with a model of a church', 'up=z'],
  polyhymnia: ['KAS252', 'The muse Polyhymnia', 'up=z'],
  pudicitia: ['KAS199', 'Woman in chiton and himation, Pudicitia', 'up=z'],
  gabriel: ['KAS1221', 'The angel Gabriel', 'up=z'],
  dolorosa: ['KAS1999', 'Mater dolorosa', 'up=z'],
  adalbert: ['KAS1704', 'Bishop Adalbert, from his tomb', 'up=z back=0.105'],
  slab: ['KAS1704', 'Bishop Adalbert, his tomb', 'up=z'],
  diadem: ['KAS1459', 'Foolish virgin with veil and diadem', 'up=y'],
  virgin: ['KAS1457', 'Foolish virgin with diadem', 'up=y'],
  veil: ['KAS1456', 'Foolish virgin with veil', 'up=z'],
  king: ['KAS1455', 'One of the three kings', 'up=z'],
  cleric: ['KAS442', 'Young cleric', 'up=z'],
  child: ['KAS334', 'John the Baptist as a child', 'up=z'],
  prophet: ['KAS1690', 'Prophet in a cloak', 'up=z'],
  scroll: ['KAS1691', 'Old prophet with a scroll', 'up=z'],
  moses: ['KAS243', 'Michelangelo, Moses', 'up=z'],
  zuccone: ['KAS440', 'Donatello, bust of the prophet called Il Zuccone', 'up=z'],
  tondo: ['KAS2202', 'Michelangelo, Pitti Tondo', 'up=y'],
  singers: ['KAS2042', 'Boys singing from a choir book', 'up=z'],
  magi: ['KAS2032', 'Adoration of the kings', 'up=z'],
  temple: ['KAS2033', 'Presentation in the temple and flight to Egypt', 'up=z'],
};
const out = join(import.meta.dirname, '../public/data/scans');
mkdirSync(out, { recursive: true });
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SCANS);
const work = [...names];
// three at a time: each takes about a gigabyte while it runs
await Promise.all([0, 1, 2].map(async () => {
  for (let n; (n = work.shift()); ) {
    const [id, , how] = SCANS[n];
    await new Promise((done, fail) => spawn(process.env.CLUSTER ?? 'cluster', ['stl', join(process.env.SCANS, `${id}.stl`), join(out, `${n}.twg`), 'keep=0.0003', ...how.split(' ')], { stdio: ['ignore', 'inherit', 'pipe'] })
      .on('close', (c) => (c ? fail(new Error(`${n} did not finish`)) : done())).stderr.on('data', (d) => String(d).includes('groups') && process.stdout.write(String(d).replace(/^.*\//, ''))));
  }
}));
writeFileSync(join(out, 'credits.json'), JSON.stringify(Object.fromEntries(Object.entries(SCANS).map(([k, [id, what]]) => [k, `${what}. Cast ${id}, Statens Museum for Kunst, public domain`])), null, 1));
