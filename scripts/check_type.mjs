// Texture footprint regression for check_prints. Examine every glyph, also
// those used only in the cathedral. Area in a filtered pixel is legitimate
// only if that filter overlaps this glyph's ink. Compare each participating
// level with a reduction from the isolated base cell, including its border.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const { cells, width, height, em } = JSON.parse(readFileSync('src/geometry/inscription.json'));
const shader = readFileSync('src/geometry/inscription.ts', 'utf8');
assert.match(shader, /t\.anisotropy = 1;/, 'Driver anisotropy resamples across divergent glyph lookups');
const rawWebp = readFileSync('public/data/inscription.webp');
assert.equal(rawWebp.toString('ascii', 0, 4), 'RIFF');
assert.equal(rawWebp.toString('ascii', 8, 12), 'WEBP');
for (let pos = 12; pos + 8 <= rawWebp.length; ) {
  const cc = rawWebp.toString('ascii', pos, pos + 4), sz = rawWebp.readUInt32LE(pos + 4);
  assert(!['ICCP', 'EXIF', 'XMP ', 'VP8 '].includes(cc), 'Unexpected WebP chunk ' + cc);
  pos += 8 + sz + (sz & 1);
}
const rgba = execFileSync('magick', ['public/data/inscription.webp', '-depth', '8', 'rgba:-'], { maxBuffer: width * height * 4 + 1024 });
assert.equal(rgba.length, width * height * 4);
const tested = new Set();
for (const ppem of [1, 4, 16, 64]) {
  const lod = Math.min(5, Math.max(0, Math.log2(em / ppem)));
  for (const level of [Math.floor(lod), Math.ceil(lod)]) {
    if (tested.has(level)) continue;
    tested.add(level);
    const f = 2 ** level;
    for (const [key, [u, v, w, h, , , , base]] of Object.entries(cells)) {
      if (level < 2) {
        // At level 1 a bilinear footprint extends at most three base
        // texels outside the cell. Both this and its neighbours are padded.
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            if (Math.min(x, w - 1 - x, y, h - 1 - y) >= 4) continue;
            const i = ((v + y) * width + u + x) * 4;
            if (rgba[i + 3] || rgba[i + 2] > 86) throw Error('Contaminated distance guard: ' + key);
          }
        continue;
      }
      for (let y = -1; y <= Math.ceil(h / f); y++)
        for (let x = -1; x <= Math.ceil(w / f); x++) {
          let sum = 0;
          if (x >= 0 && y >= 0)
            for (let j = y * f; j < Math.min(h, (y + 1) * f); j++)
              for (let i = x * f; i < Math.min(w, (x + 1) * f); i++) sum += rgba[((v + j) * width + u + i) * 4 + 3];
          const actual = rgba[(base + y * width + x) * 4 + level - 2];
          if (Math.abs(actual - sum / (f * f)) > 0.501) throw Error('Stray ink at ' + ppem + ' px/em: ' + key + ' ' + x + ',' + y);
        }
    }
  }
}
console.log(Object.keys(cells).length, 'glyphs with isolated coverage at 1, 4, 16 and 64 px/em');

// A quadratic's maximum deviation from n equal chords is at most
// |a-2b+c|/(4n²). inscription_atlas.py chooses n for .015 texel and
// quantises each coordinate to 1/128. Bound at the largest poster.
const flatten = readFileSync('scripts/inscription_atlas.py','utf8');
assert.match(flatten,/scale\/\.06/);
assert.match(flatten,/\(ring-lo\)\*128/);
const millimetres = (.015 + Math.SQRT2 / 256) * (60 / em) * Math.max(2500/420, 1293/300);
assert(millimetres < .3);
console.log('Poster chord and rounding error at most', millimetres.toFixed(3),'mm');
