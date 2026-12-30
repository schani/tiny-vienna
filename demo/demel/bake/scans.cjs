// Decode the project's CC0 scans to portable source pixels for the small demo.
const fs = require('node:fs');
const dir = 'public/data/surfaces/';
const basis = Function(
  'require',
  '__dirname',
  fs.readFileSync(dir + 'basis/basis_transcoder.js', 'utf8') + '; return BASIS',
)(require, dir + 'basis/');
(async () => {
  const b = await basis({ wasmBinary: fs.readFileSync(dir + 'basis/basis_transcoder.wasm') });
  b.initializeBasis();
  for (const name of ['plaster', 'granite', 'wood']) {
    const f = new b.KTX2File(fs.readFileSync(dir + name + '-c.ktx2'));
    if (!f.startTranscoding()) throw Error(name);
    const buf = new Uint8Array(f.getImageTranscodedSizeInBytes(0, 0, 0, 13));
    if (!f.transcodeImage(buf, 0, 0, 0, 13, 0, -1, -1)) throw Error(name);
    fs.writeFileSync(process.argv[2] + '/' + name + '.rgba', buf);
    f.close();
    f.delete();
  }
})();
