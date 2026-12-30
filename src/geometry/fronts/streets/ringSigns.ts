import type { Mat, Part } from '../../heroes/iconicKit';

/** a ball of light on an iron arm */
export const globe = (q: Part, x: number, y = 2.75, z = 0): void => { q.limb('iron#23272a', [x, y, z], [x, y + 0.2, z + 0.4], 0.02, 0.016, 5); q.limb('iron#23272a', [x, y + 0.2, z + 0.4], [x, y - 0.05, z + 0.42], 0.016, 0.016, 5); q.ball('glass#f2e2b8', [x, y - 0.22, z + 0.42], 0.16, 8); };
/** a round plate of `m` with a rim, facing the street */
export const disc = (q: Part, m: Mat, x: number, y: number, z: number, r: number, ry = r, n = 20): void => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2; q.quad(m, [x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * ry, z], [x + Math.cos(b) * r, y + Math.sin(b) * ry, z], [x, y, z]); } };
/** both faces of a board that hangs over the street at x, from z0 to z1 */
export const facing = (q: Part, x: number, z0: number, z1: number, draw: (p: Part, l: number) => void, t = 0.05): void => { for (const s of [-1, 1]) q.on(s < 0 ? [x - t, z0] : [x + t, z1], s < 0 ? [x - t, z1] : [x + t, z0], (p, l) => draw(p, l)); };
