// Decode the production colour scan to RGBA32 for the software renderer.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.resolve(__dirname, '../../public/data/surfaces');
const basis = path.join(dir, 'basis');
const js = fs.readFileSync(path.join(basis, 'basis_transcoder.js'), 'utf8');
const make = Function('require', '__dirname', js + ';return BASIS;')(require, basis);
make({locateFile: file => path.join(basis, file)}).then(b => {
  b.initializeBasis();
  const file = new b.KTX2File(fs.readFileSync(path.join(dir, 'granite-c.ktx2')));
  if (!file.startTranscoding()) throw Error('Invalid granite scan');
  const pixels = new Uint8Array(1024 * 1024 * 4);
  if (!file.transcodeImage(pixels, 0, 0, 0, 13, 0, -1, -1)) throw Error('Decode failed');
  fs.writeFileSync('granite.bin', pixels);
  file.close();
  file.delete();
});
