import { brass, type Studio } from './east.ts';

export function torte(s: Studio, f: number) {
  const { round, oval, at, box, rand } = s;
  const glaze = [0x49201a, 0xe54a39, 0xd78826, 0xf7899a, 0xf8e9ca, 0x6e2218, 0xead69b, 0x7b3a23, 0xac2329][f],
    cream = 0xfff1d8,
    choc = 0x40211d;
  round(brass, 0, 0.003, 0, 0.134, 0.006, 0.134, 28);
  round(cream, 0, 0.007, 0, 0.13, 0.002, 0.13, 28);
  for (let k = 0; k < 19; k++) at(0, 0, 0, (k * Math.PI * 2) / 19, () => round(cream, 0, 0.007, 0.126, 0.012, 0.002, 0.012, 6));
  if (f === 3) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        box(glaze, 0.047 * a, 0.046, 0.047 * b, 0.085, 0.074, 0.085, 0.01);
        oval(choc, 0.047 * a, 0.083, 0.047 * b, 0.022, 0.004, 0.008, 8);
      }
    return;
  }
  const h = [0.085, 0.092, 0.081, 0, 0.089, 0.1, 0.098, 0.095, 0.054][f];
  round(f === 6 ? 0xc99145 : glaze, 0, h * 0.5 + 0.008, 0, 0.114, h, 0.114, 28);
  round(glaze, 0, h + 0.009, 0, 0.116, 0.006, 0.116, 28);
  if (f === 8) {
    for (let i = -3; i <= 3; i++)
      for (const angle of [-0.73, 0.73])
        at(0, h + 0.016, 0, angle, () => {
          box(0xd69949, 0.028 * i, 0, 0, 0.011, 0.009, Math.sqrt(0.012 - (i * 0.028) ** 2) * 2);
        });
    return;
  }
  for (let i = 0; i < 12; i++)
    at(0, h + 0.012, 0, (i * Math.PI) / 6, () => {
      if (f === 2) at(0, 0.004, 0.074, 0, () => box(0xdf9b38, 0, 0, 0, 0.035, 0.007, 0.079), 0, 0.36);
      else if (f === 1) {
        for (const z of [0.051, 0.092]) oval(0xb72118, 0, 0.011, z, 0.016, 0.017 + rand() * 0.004, 0.021, 8);
      } else if (f === 6) {
        oval(0xeabd79, 0, -h / 2, 0.107, 0.024, h * 0.55, 0.013, 8);
        oval(cream, 0, 0.005, 0.085, 0.018, 0.009, 0.015, 8);
      } else if (f === 0) {
        oval(0x5c3026, 0, 0.003, 0.077, 0.008, 0.004, 0.033, 6);
      } else {
        oval(f === 7 ? 0x8d5438 : cream, 0, 0.011, 0.091, 0.018, 0.014, 0.016, 8);
        if (f === 5) oval(0x891720, 0, 0.028, 0.091, 0.011, 0.011, 0.011, 8);
        else if (f === 4) oval(0xf3b246, 0, 0.008, 0.057, 0.009, 0.006, 0.015, 8);
        else box(choc, 0, 0.016, 0.063, 0.018, 0.025, 0.003, 0);
      }
    });
}
