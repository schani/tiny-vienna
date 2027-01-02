// Normalized rectangles in the 10:7 walking view. Keep clear of door leaves,
// pendant globes, display glass and pedestrians.
export const scenes = [
  ['dom5a-in-15', 312.26, -254.5, -120.4, {
    wall: [.22,.30,.29,.57], paving: [.434,.79,.58,.91], court: [.475,.405,.532,.56],
  }],
  ['dom5a-mid-15', 315, -253.41, -120.4, {
    wall: [.18,.29,.29,.52], paving: [.43,.78,.57,.90], court: [.488,.40,.535,.535],
  }],
  ['tea-in-15', 330, -333.7, 150.4, {
    display: [.808,.393,.932,.526],
    vault: [.43,.09,.484,.19], floor: [.42,.676,.52,.74], street: [.473,.42,.528,.50],
  }],
  ['tea-3m-15', 328.5, -331.1, 150.5, {
    vault: [.43,.09,.484,.19], floor: [.44,.72,.554,.87], street: [.472,.42,.524,.50],
  }],
  ['tea-out-15', 332.3, -337.6, 150.2, { facade: [.739,.25,.84,.46] }],
  ['dom5a-out-15', 308.86, -257.02, -120.4, { arch: [.55,.243,.583,.27] }],
  ['ord12-in-15', 235.28, -161.82, -31, { arch: [.408,.32,.432,.472] }],
  ['ord12-out-15', 232.7, -157.5, -30.9, { arch: [.592,.258,.662,.28] }],
  ['ord13-15', 288, -216.49, -117.7, { arch: [.404,.45,.414,.64] }],
];

// Runs inside the shipped page. Read the output after the camera response.
export function sampleCourt(regions) {
  const { pipeline, renderer } = window.__tinyWien;
  pipeline.render(() => {});
  const { width: w, height: h } = renderer.domElement;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(renderer.domElement, 0, 0);
  const linear = Array.from({ length: 256 }, (_, i) => {
    const x = i / 255;
    return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
  });
  const result = {};
  for (const [key, [x,y,u,v]] of Object.entries(regions)) {
    const width = Math.round((u-x)*w), height = Math.round((v-y)*h);
    const { data } = ctx.getImageData(Math.round(x*w), Math.round(y*h), width, height);
    const values = [];
    for (let i = 0; i < data.length; i += 4) {
      values.push(.2126 * linear[data[i]] + .7152 * linear[data[i+1]] + .0722 * linear[data[i+2]]);
    }
    const Y = values.sort((a,b) => a-b)[values.length >> 1];
    result[key] = +(Y > .008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y).toFixed(1);
  }
  return result;
}
