import { CircleGeometry } from 'three';
import { finish, type Studio } from './east.ts';

// Divide large artwork into drawings small enough to pass the exporter's
// 2048-pixel limit without resampling. Number from the top left, by row.
export function panels(s: Studio, id: string, nx: number, ny: number, x: number, y: number, z: number, w: number, h: number) {
  for (let row = 0; row < ny; row++)
    for (let col = 0; col < nx; col++) {
      s.print(id + '-' + (row * nx + col), x + w * ((col + 0.5) / nx - 0.5), y + h * (0.5 - (row + 0.5) / ny), z, w / nx, h / ny);
    }
}
export function cameo(s: Studio, id: string, z: number, r: number) {
  for (let k = 0; k < 4; k++) {
    const index = [1, 0, 2, 3][k];
    s.put(
      'portrait' + k + ':' + r,
      () => {
        const g = new CircleGeometry(r, 48, (k * Math.PI) / 2, Math.PI / 2);
        const uv = g.attributes.uv;
        for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 2 - (index % 2), uv.getY(j) * 2 - (index < 2 ? 1 : 0));
        return g;
      },
      { ...finish(0xffffff, 0.29), map: 'interiors/' + s.room.slug + '/' + id + '-' + index + '.png' },
      s.pose(0, 0, z),
    );
  }
}
