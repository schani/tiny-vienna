import * as THREE from 'three';

const TILES = 'https://mapsneu.wien.gv.at/wmts/lb/farbe/google3857';
/** pixels across a tile */
const SIZE = 256;
const FINEST = 21;
const COARSEST = 13;
/** tiles loading at the same time */
const AT_ONCE = 16;
/** metres per degree of latitude, as in the city data */
const DEGREE = 111195;

interface Tile {
  img: HTMLImageElement;
  z: number;
  x: number;
  y: number;
  loaded: boolean;
}

/**
 * The city's orthophoto over the picture of a camera that looks straight down, to compare the two.
 * Its tiles are plain images on a sheet that lies on the ground and is moved along with the camera.
 */
export class Satellite {
  on = false;
  private lastPixels = 0;
  private readonly sheet = document.createElement('div');
  private readonly tiles = new Map<string, Tile>();
  private readonly metresEast: number;

  constructor(private readonly wrap: HTMLElement, private readonly center: { lat: number; lon: number }) {
    this.metresEast = DEGREE * Math.cos(THREE.MathUtils.degToRad(center.lat));
    this.sheet.className = 'satellite-sheet';
    wrap.append(this.sheet);
  }

  /** place of a tile's north-west corner, in metres */
  private corner(z: number, x: number, y: number): [x: number, z: number] {
    const n = 2 ** z;
    const lat = THREE.MathUtils.radToDeg(Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))));
    return [((x / n) * 360 - 180 - this.center.lon) * this.metresEast, (this.center.lat - lat) * DEGREE];
  }

  /** the tile over a place, as fractions */
  private tileAt(z: number, east: number, south: number): [x: number, y: number] {
    const n = 2 ** z;
    const lat = THREE.MathUtils.degToRad(this.center.lat - south / DEGREE);
    return [((this.center.lon + east / this.metresEast + 180) / 360) * n, ((1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2) * n];
  }

  /** `opacity`: 0..1; `ground`: height the sheet lies at while the camera is still tilting */
  update(camera: THREE.OrthographicCamera, opacity: number, ground: number): void {
    const { sheet, wrap } = this;
    const down = -camera.matrixWorld.elements[9];
    // it comes in as the camera gets there
    const strength = this.on ? opacity * THREE.MathUtils.smoothstep(Math.abs(down), 0.985, 0.9999) : 0;
    sheet.style.opacity = strength.toFixed(3);
    sheet.style.visibility = strength > 0 ? 'visible' : 'hidden';
    if (!this.on) {
      if (this.tiles.size) this.keep(() => false);
      return;
    }

    const [w, h] = [wrap.clientWidth, wrap.clientHeight];
    const screen = (x: number, z: number) => {
      const p = new THREE.Vector3(x, ground, z).project(camera);
      return [((p.x + 1) / 2) * w, ((1 - p.y) / 2) * h];
    };
    // near the middle of the view, or large numbers leave no digits for fractions of a pixel
    const mid = this.groundAt(camera, 0, 0, ground);
    const [ox, oy] = screen(mid.x, mid.z);
    const [ex, ey] = screen(mid.x + 100, mid.z), [sx, sy] = screen(mid.x, mid.z + 100);
    const m = [(ex - ox) / 100, (ey - oy) / 100, (sx - ox) / 100, (sy - oy) / 100];
    sheet.style.transform = `matrix(${[...m, ox, oy].map((v) => v.toFixed(6)).join(',')})`;

    // tiles about as fine as the screen
    const pixels = Math.hypot(m[0], m[1]) * Math.min(2, window.devicePixelRatio || 1);
    const finest = (2 * Math.PI * 6378137 * Math.cos(THREE.MathUtils.degToRad(this.center.lat))) / SIZE;
    const z = THREE.MathUtils.clamp(Math.round(Math.log2(finest * pixels) + 0.2), COARSEST, FINEST);
    const seen = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => this.groundAt(camera, x, y, ground));
    const [west, east] = [Math.min(...seen.map((p) => p.x)), Math.max(...seen.map((p) => p.x))];
    const [north, south] = [Math.min(...seen.map((p) => p.z)), Math.max(...seen.map((p) => p.z))];
    const inView = (level: number) => {
      const [x0, y0] = this.tileAt(level, west, north), [x1, y1] = this.tileAt(level, east, south);
      return { x0: Math.floor(x0), y0: Math.floor(y0), x1: Math.floor(x1), y1: Math.floor(y1) };
    };

    let missing = 0;
    if (strength > 0) {
      const { x0, y0, x1, y1 } = inView(z);
      const places: Array<[x: number, y: number]> = [];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!this.tiles.get(`${z}/${y}/${x}`)?.loaded) places.push([x, y]);
      missing = places.length;
      // a flight passes many that are never seen
      if (Math.abs(pixels / this.lastPixels - 1) < 0.01) {
        const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
        places.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
        for (const [x, y] of places.slice(0, AT_ONCE)) this.want(z, x, y);
      }
      this.lastPixels = pixels;
    }
    // others stay under them until all are there
    this.keep((t) => {
      const r = inView(t.z);
      return t.x >= r.x0 - 1 && t.x <= r.x1 + 1 && t.y >= r.y0 - 1 && t.y <= r.y1 + 1 && (t.z === z || (missing > 0 && t.loaded));
    });

    for (const t of this.tiles.values()) {
      const [left, top] = this.corner(t.z, t.x, t.y), [right, bottom] = this.corner(t.z, t.x + 1, t.y + 1);
      // a hair larger, against gaps between them
      const hair = 0.3 / Math.hypot(m[0], m[1]);
      t.img.style.transform = `translate(${(left - mid.x).toFixed(4)}px,${(top - mid.z).toFixed(4)}px) scale(${((right - left + hair) / SIZE).toFixed(8)},${((bottom - top + hair) / SIZE).toFixed(8)})`;
    }
  }

  private groundAt(camera: THREE.OrthographicCamera, x: number, y: number, ground: number): THREE.Vector3 {
    const near = new THREE.Vector3(x, y, -1).unproject(camera), far = new THREE.Vector3(x, y, 1).unproject(camera);
    return near.lerp(far, (ground - near.y) / (far.y - near.y));
  }

  private want(z: number, x: number, y: number): void {
    const key = `${z}/${y}/${x}`;
    if (this.tiles.has(key)) return;
    const img = new Image(SIZE, SIZE);
    const t: Tile = { img, z, x, y, loaded: false };
    img.alt = '';
    img.draggable = false;
    img.referrerPolicy = 'no-referrer';
    img.style.zIndex = String(z);
    const done = () => {
      t.loaded = true;
      img.style.visibility = 'inherit';
    };
    img.onload = done;
    // there is no photo of the place: do not wait for it
    img.onerror = () => (t.loaded = true);
    img.src = `${TILES}/${key}.jpeg`;
    this.tiles.set(key, t);
    this.sheet.append(img);
  }

  private keep(wanted: (t: Tile) => boolean): void {
    for (const [key, t] of this.tiles) {
      if (wanted(t)) continue;
      // stops loading as well
      if (!t.loaded) t.img.removeAttribute('src');
      t.img.remove();
      this.tiles.delete(key);
    }
  }
}
