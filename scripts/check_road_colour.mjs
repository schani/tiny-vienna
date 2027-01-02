// node scripts/check_road_colour.mjs micro-shade.jpg lane.jpg [eye.jpg]
// ImageMagick, sRGB. Both views are summer, clear.
// Walk (-398.758, -387.145), yaw 121.955°, pitch -29°, 13.7 h, 10:7.
// Map (233, -158), zoom 720/49, azimuth -31°, tilt 38°, 15 h, 19:13.
// Compare adjacent sunlit asphalt and pale plaster, since exposure can change.
// Photo credits and Commons URLs are in reference/streets/meta-furniture.json.
import { execFileSync } from 'node:child_process';
import { strict as assert } from 'node:assert';

const linear = Array.from({length:256}, (_, i) => i <= 10 ? i / 3294.6 : ((i / 255 + .055) / 1.055) ** 2.4);
function measure(file, width, height, areas) {
  const bytes = execFileSync('magick', [file, '-colorspace', 'sRGB', '-resize', width+'x'+height, '-depth', '8', 'rgb:-'], {maxBuffer: 8e6});
  assert.equal(bytes.length, 3*width*height, 'wrong aspect ratio for '+file);
  const f = t => t > (6/29)**3 ? Math.cbrt(t) : t * (29/6)**2 / 3 + 4/29;
  const rows = {};
  for (const [label,[x,y,w,h]] of Object.entries(areas)) {
    let L = 0, a = 0, b = 0;
    for (let j=y; j<y+h; j++) for (let i=x; i<x+w; i++) {
      const k = 3*(j*width+i);
      const r = linear[bytes[k]], g = linear[bytes[k+1]], blue = linear[bytes[k+2]];
      const X = f((.4124564*r+.3575761*g+.1804375*blue)/.95047);
      const Y = f(.2126729*r+.7151522*g+.072175*blue);
      const Z = f((.0193339*r+.119192*g+.9503041*blue)/1.08883);
      L += 116*Y-16;
      a += 500*(X-Y);
      b += 200*(Y-Z);
    }
    rows[label] = [L,a,b].map(v=>+(v/(w*h)).toFixed(2));
  }
  console.log(file, 'L* a* b*', rows);
  return rows;
}

const photos = [
  measure('reference/streets/dorotheergasse/furn-3.jpg',960,540,{
    asphalt:[339,485,80,21], plaster:[594,72,14,74], shade:[321,428,58,19],
  }),
  measure('reference/streets/spiegelgasse/furn-1.jpg',960,540,{
    asphalt:[254,490,58,40], plaster:[397,178,14,58],
  }),
];
for (const {asphalt,plaster} of photos) assert.ok(plaster[0]-asphalt[0]>25);
const [street, lane, eye] = process.argv.slice(2);
if (street) measure(street,1500,1050,{
  asphalt:[703,233,155,83], shade:[385,708,220,170], sidewalk:[1254,387,116,97], plaster:[1417,92,45,98],
});
if (lane) {
  const row = measure(lane,1520,1040,{
    asphalt:[929,455,256,42], sidewalk:[973,398,72,10], plaster:[864,187,17,67],
  });
  console.log('Plaster minus asphalt, L*', (row.plaster[0]-row.asphalt[0]).toFixed(2));
  if (row.asphalt[2] < 0) console.warn('Check the asphalt colour cast and whether traffic covered the sample.');
}
// Same point as micro-shade, pitch -5°. Compare the right tyre path
// with the adjacent pavement in the same light, away from the grate.
if (eye) {
  const row = measure(eye,1500,1050,{
    asphalt:[789,631,100,86], shade:[358,830,180,80], sidewalk:[1225,745,100,85],
    plaster:[1351,207,80,130], track:[740,653,23,53],
  });
  const delta = row.track[0]-row.asphalt[0];
  console.log('Wheel track minus asphalt, L*', delta.toFixed(2));
  if (Math.abs(delta)>4 || row.asphalt[0]>65 || row.shade[0]<18)
    console.warn('Inspect the track contrast, sun and shadow samples against the photos.');
}
