/**
 * Turns the statues of the cathedral's inside from scans into clusters (scripts/clusters/cluster.cpp); writes public/data/scans/.
 *   CLUSTER=<the built cluster.cpp> SCANS=<folder with the .stl files> node scripts/bake_scans.mjs [name ...]
 * They are plaster casts of the Royal Cast Collection, scanned by Statens Museum for Kunst (SMK Open) and given to the public domain (CC0);
 * the files are on Wikimedia Commons in the category "3D models from Statens Museum for Kunst". The others, with a fourth entry, are statues from
 * churches, squares and museums that their makers gave away under CC0 or CC BY 4.0, kept by Zenodo; scripts/glb_stl.py makes their files fit.
 * For the three files ending in -closed, run python scripts/close_scan_bases.py <STL directory> after glb_stl.py.
 * Their sizes go into src/geometry/dom/scans.ts.
 */
import { pack } from './clusters/pack.mjs';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
  priestess: ['KAS1313', 'Priestess of Isis', 'up=z'],
  temple: ['KAS2033', 'Presentation in the temple and flight to Egypt', 'up=z'],
  bishop: ['z10319161', 'Bishop saint', 'up=y front=0', 'geoffreymarchal, CC BY 4.0, doi.org/10.5281/zenodo.10319161'],
  catherine: ['z10346904', 'Heilige Catharina', 'up=y front=0', 'stedelijk_museum_breda, CC BY 4.0, doi.org/10.5281/zenodo.10346904'],
  longinus: ['z21377153', 'Saint Longinus', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21377153'],
  peter: ['z21490248', 'Saint Peter', 'up=y front=270', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21490248'],
  zechariah: ['z21527419', 'Saint Zechariah', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21527419'],
  veronica: ['z21647323', 'Saint Veronica', 'up=y front=90', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21647323'],
  michael: ['z10347329', 'San Miguel', 'up=y front=0', 'tatomaffini, CC BY 4.0, doi.org/10.5281/zenodo.10347329'],
  immaculata: ['z10304734', 'Immaculate Conception', 'up=y front=0', 'murtiyoso.arnadi, CC BY 4.0, doi.org/10.5281/zenodo.10304734'],
  paul: ['z21492463', 'Saint Paul the Apostle', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21492463'],
  florian: ['z21370278', 'Hl. Florian', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21370278'],
  nepomuk: ['z21489345-closed', 'Hl. Nepomuk', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21489345. Cropped and closed at the base'],
  abbot: ['z21492193', 'Saint Anthony the Abbot', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21492193'],
  david: ['z21488400', 'King David?', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21488400'],
  crucified: ['z21567941', 'Crucified Christ from St. Jadwiga’s hospital', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21567941'],
  sorrows: ['z21353527', 'Our Lady of Sorrows', 'up=y front=0 low=0.045', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21353527'],
  cherub: ['z21376314', 'Putto head', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21376314'],
  mask: ['z21488501', 'Putto head', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21488501'],
  putto: ['z21488501', 'Putto head without the broken crest', 'up=y front=0 high=0.57', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21488501'],
  stanislaus: ['z21291624', 'St. Stanislaus', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21291624'],
  leopold: ['z21290844-closed', 'Hl. Leopold', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21290844. Cropped and closed at the base'],
  donatus: ['z21530473', 'Hl. Donatus', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21530473'],
  matthew: ['z21369856', 'Hl. Matthäus', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21369856'],
  mark: ['z21490611', 'Hl. Markus', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21490611'],
  luke: ['z21354753', 'Hl. Lukas', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21354753'],
  angel: ['z21492152', 'Angel', 'up=y front=0 low=0.275', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21492152'],
  winged: ['z21568716', 'Angel, his wings spread', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21568716'],
  gazing: ['z21375127', 'Angel looking up', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21375127'],
  brigitta: ['z21370292', 'Hl. Brigitta', 'up=y front=0', 'www.noe-3d.at, CC0, doi.org/10.5281/zenodo.21370292'],
  ludwig: ['z21488200-closed', 'Hl. Ludwig', 'up=y front=0', 'www.noe-3d.at, CC0, doi.org/10.5281/zenodo.21488200. Cropped and closed at the base'],
  antonius: ['z21492171', 'Hl. Antonius', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21492171'],
  simeon: ['z21530934', 'The Prophet Simeon', 'up=y front=0', 'Wirtualne Muzea Małopolski, CC0, doi.org/10.5281/zenodo.21530934'],
  // the four fathers on the cathedral's own pulpit and its builder at the window: after photographs on Commons
  ambrose: ['ambrose', 'Saint Ambrose, pulpit of the Stephansdom', 'up=y front=0', 'Pose, hands and garment reconstructed from the photograph by Derschueler, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Ambrosius-Pulpit.jpg. Head adapted from the cast of Francis of Assisi KAS1959, SMK Open, CC0'],
  augustine: ['augustine', 'Saint Augustine, pulpit of the Stephansdom', 'up=y front=0', 'Pose, hands and garment reconstructed from the photograph by Derschueler, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Augustinus-Pulpit.jpg. Head adapted from the cast of Il Zuccone KAS440, SMK Open, CC0'],
  gregory: ['gregory', 'Saint Gregory, pulpit of the Stephansdom', 'up=y front=0', 'Pose, hands and garment reconstructed from the photograph by Derschueler, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Gregor-Pulpit.jpg. Head adapted from the cast of Il Zuccone, KAS440, SMK Open, CC0'],
  jerome: ['jerome', 'Saint Jerome, pulpit of the Stephansdom', 'up=y front=0', 'Pose, hands and garment reconstructed from the photograph by Derschueler, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Hieronymus-Pulpit.jpg. Head adapted from the cast of Il Zuccone KAS440, SMK Open, CC0'],
  gazer: ['gazer', 'The man at the window, pulpit of the Stephansdom', 'up=y front=0', 'modelled after Werner100359, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Der_Fenstergucker.jpg. Side views by Uoaei1, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Stephansdom_Kanzelfuss_Fenstergucker.JPG and https://commons.wikimedia.org/wiki/File:Stephansdom_Kanzelfuss_Fenstergucker_2.JPG. Face adapted from the cast of Il Zuccone KAS440, SMK Open, CC0'],
  // tombs along the aisles, reliefs from photographs (scripts/photo_relief.py)
  provost: ['provost', 'Grave slab of a provost, 1503, Stephansdom', 'up=y front=0', 'after "Stephansdom Wien 2009 39", Gryffindor, CC BY-SA 3.0, commons.wikimedia.org'],
  ensign: ['ensign', 'Grave slab of a standard-bearer, Stephansdom', 'up=y front=0', 'after "Stephansdom Wien 2009 36", Gryffindor, CC BY-SA 3.0, commons.wikimedia.org'],
  arms: ['arms', 'Grave slab with coats of arms, Stephansdom', 'up=y front=0', 'after "Stephansdom Wien 2009 37", Gryffindor, CC BY-SA 3.0, commons.wikimedia.org'],
  fabri: ['fabri', 'Bishop Johann Fabri on his tomb, Stephansdom', 'up=y front=0', 'after "Stephansdom Wien Johann Fabri Epitaph", Gryffindor and Rabanus Flavus, CC BY-SA 4.0, commons.wikimedia.org'],
  kneeler: ['kneeler', 'Epitaph with a man kneeling before the cross, Stephansdom', 'up=y front=0', 'after "Stephansdom Wien 2009 66", Gryffindor, CC BY-SA 3.0, commons.wikimedia.org'],
  baroque: ['baroque', 'Epitaph with the Resurrection, Stephansdom', 'up=y front=0', 'after "Stephansdom Wien 2009 17", Gryffindor, CC BY-SA 3.0, commons.wikimedia.org'],
  rest: ['z21353317', 'Christus in der Rast', 'up=y front=0', 'www.noe-3d.at, CC BY 4.0, doi.org/10.5281/zenodo.21353317'],
  // the marble rulers of the National Library: carved out of photographs (scripts/prunksaal/statues/README.md)
  charles: ['charles', 'Emperor Charles VI, State Hall of the National Library', 'up=y front=0', 'after "Statue Charles VI Prunksaal P P Strudel", Jebulon, CC0; "Nationalbibliothek (DSC02689)", Simon Legner, CC BY-SA 4.0; "Wien - Prunksaal der Hofbibliothek 20180506-20", Pymouss, CC BY-SA 4.0; "Denkmal Kaiser Karl VI" and "Statue Kaiser Karl VI", Mihaela Nancu, CC BY-SA 4.0, commons.wikimedia.org'],
  'niche-bust': ['niche-bust', 'Bust in an oval niche, State Hall of the National Library', 'up=y front=0', 'after "Prunksaal Hofbibliothek Wien stitched 8", Politikaner, CC BY-SA 3.0, commons.wikimedia.org'],
  'ruler-laurel': ['ruler-laurel', 'King Ferdinand IV, State Hall of the National Library', 'up=y front=0', 'after "Statues in the State Hall of the Austrian National Library 04", Abxbay, CC BY-SA 4.0, commons.wikimedia.org'],
  'ruler-lion': ['ruler-lion', 'Duke Rudolph III, State Hall of the National Library', 'up=y front=0', 'after "Statues in the State Hall of the Austrian National Library 05", Abxbay, CC BY-SA 4.0, commons.wikimedia.org'],
  'ruler-blessing': ['ruler-blessing', 'King Philip II of Spain, State Hall of the National Library', 'up=y front=0', 'after "Statues in the State Hall of the Austrian National Library 06", Abxbay, CC BY-SA 4.0, commons.wikimedia.org'],
  'ruler-baton': ['ruler-baton', 'Count Meinhard II of Görz-Tyrol, State Hall of the National Library', 'up=y front=0', 'after "Statues in the State Hall of the Austrian National Library 07", Abxbay, CC BY-SA 4.0, commons.wikimedia.org'],
  'ruler-crossed': ['ruler-crossed', 'Archduke Maximilian III, State Hall of the National Library', 'up=y front=0', 'after "Wien-Innenstadt, Hofbibliothek, Statue-1", Dguendel, CC BY 4.0, commons.wikimedia.org'],
  'ruler-wig': ['ruler-wig', 'King Charles II of Spain, State Hall of the National Library', 'up=y front=0', 'after "Wien-Innenstadt, Hofbibliothek, Statue-2", Dguendel, CC BY 4.0, commons.wikimedia.org'],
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
    await pack(join(out, `${n}.twg`));
  }
}));
writeFileSync(join(out, 'credits.json'), JSON.stringify(Object.fromEntries(Object.entries(SCANS).map(([k, [id, what, , by]]) => [k, by ? `${what}. ${by}` : `${what}. Cast ${id}, Statens Museum for Kunst, public domain`])), null, 1));
// half as wide and half as deep as they are high
const half = Object.keys(SCANS).sort().map((n) => { const f = readFileSync(join(out, `${n}.twg`)), v = (i) => f.readFloatLE(i * 4); return `  ${/\W/.test(n) ? `'${n}'` : n}: [${((v(9) - v(6)) / 2).toFixed(3)}, ${((v(11) - v(8)) / 2).toFixed(3)}],`; });
writeFileSync(join(import.meta.dirname, '../src/geometry/dom/scans.ts'), `/** Half as wide and half as deep as the scans are, of their height; written by scripts/bake_scans.mjs. */\nexport const HALF: Record<string, [number, number]> = {\n${half.join('\n')}\n};\n`);
