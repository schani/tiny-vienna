import { PAVING } from './geometry/landmarks/hohe-bruecke/level';
import type { RoadsDetail } from './geometry/streets';
import type { CityData, Pt2 } from './types';
import type { Mover } from './geometry/life/types';

/** Metres across of the piece of map that is kept drawn, and how far one may stray from its middle. */
const PIECE = 460, STRAY = 85;
/** metres per CSS pixel when strolling and at full speed */
const NEAR = 0.52, WIDE = 0.86;
/** how far down the map one stands: there is more to see ahead */
const DOWN = 0.62;
/** how many sights beyond the map its rim points to */
const RIM = 4;

const BED = '#33373a', SEA = '#1f2224';
/** in the order they are painted */
const STREET: Record<string, string> = { GG: '#54585b', EE: '#54585b', IS: '#54585b', HH: '#3d4144', FZ: '#7d8083', TS: '#8b8e90', RW: '#6f7f77', NN: '#8d9092', BL: '#8d9092', OG: '#8d9092', PA: '#8d9092', TR: '#8b8e90', FF: '#a3a6a8' };

interface Shape {
  color: string;
  rings: number[][];
  box: [number, number, number, number];
  edge?: string;
}

const shape = (color: string, rings: number[][], edge?: string): Shape => {
  const box: Shape['box'] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < rings[0].length; i += 2) {
    box[0] = Math.min(box[0], rings[0][i]);
    box[1] = Math.min(box[1], rings[0][i + 1]);
    box[2] = Math.max(box[2], rings[0][i]);
    box[3] = Math.max(box[3], rings[0][i + 1]);
  }
  return { color, rings, box, edge };
};

/** The corner map of those on foot: turns with them, so that ahead is up. */
export class Minimap {
  private readonly shapes: Shape[] = [];
  private readonly rails: Shape[];
  private readonly ctx: CanvasRenderingContext2D;
  /** a piece of the city, north up */
  private readonly piece = document.createElement('canvas');
  private readonly at = { x: NaN, z: NaN, scale: 0 };
  private wide = NEAR;
  private readonly movers: Mover[] = [];

  constructor(private readonly canvas: HTMLCanvasElement, data: CityData, streets: RoadsDetail | null, houses: Array<{ outer: Pt2[]; holes?: Pt2[][] }>, private readonly sights: Array<{ x: number; z: number }>) {
    this.ctx = canvas.getContext('2d')!;
    const flat = (ring: Pt2[]) => ring.flat();
    const order = Object.keys(STREET);
    for (const s of streets?.surfaces ?? []) if (STREET[s[0]]) this.shapes.push(shape(STREET[s[0]], s.slice(4) as number[][]));
    this.shapes.sort((a, b) => order.findIndex((k) => STREET[k] === a.color) - order.findIndex((k) => STREET[k] === b.color));
    // the bridge brings its paving with it, the deck last
    this.shapes.push(...PAVING.map(([type, , ring]) => shape(STREET[type], [flat(ring)])));
    this.shapes.unshift(...data.parks.map((p) => shape('#4d6647', [flat(p.outer)])));
    // lawns lie on the paving
    for (const s of streets?.surfaces ?? []) if (s[1] === 'WI') this.shapes.push(shape('#557250', s.slice(4) as number[][]));
    this.shapes.push(...data.water.map((w) => shape('#4f87ad', [flat(w.outer)])));
    this.shapes.push(...houses.map((h) => shape('#23272a', [flat(h.outer), ...(h.holes ?? []).map(flat)], '#4a4f52')));
    this.rails = (streets?.trams ?? []).map((t) => shape('#6b6f72', [t]));
  }

  /** gives the drawings back after a walk */
  rest(): void {
    this.piece.width = this.piece.height = this.canvas.width = this.canvas.height = 0;
    this.at.x = NaN;
  }

  private redraw(x: number, z: number, scale: number): void {
    const { piece } = this, half = PIECE / 2;
    piece.width = piece.height = Math.round(PIECE * scale);
    Object.assign(this.at, { x, z, scale });
    const c = piece.getContext('2d', { alpha: false })!;
    c.fillStyle = BED;
    c.fillRect(0, 0, piece.width, piece.height);
    c.setTransform(scale, 0, 0, scale, (half - x) * scale, (half - z) * scale);
    c.lineJoin = 'round';
    const near = ({ box }: Shape) => box[0] < x + half && box[2] > x - half && box[1] < z + half && box[3] > z - half;
    const trace = (rings: number[][], close: boolean) => {
      c.beginPath();
      for (const r of rings) {
        c.moveTo(r[0], r[1]);
        for (let i = 2; i < r.length; i += 2) c.lineTo(r[i], r[i + 1]);
        if (close) c.closePath();
      }
    };
    let laid = false;
    const rails = () => {
      laid = true;
      c.lineWidth = 0.5;
      for (const s of this.rails) {
        if (!near(s)) continue;
        c.strokeStyle = s.color;
        trace(s.rings, false);
        c.stroke();
      }
    };
    for (const s of this.shapes) {
      if (s.edge && !laid) rails();
      if (!near(s)) continue;
      trace(s.rings, true);
      c.fillStyle = s.color;
      c.fill('evenodd');
      // neighbours leave hairlines between them
      c.lineWidth = s.edge ? 0.9 : 0.4;
      c.strokeStyle = s.edge ?? s.color;
      c.stroke();
    }
  }

  /** `azimuth`: where one comes from, as for the camera; `dash`: 0..1 of full speed */
  draw(x: number, z: number, azimuth: number, dash: number, dt: number, movers: (out: Mover[]) => void): void {
    const { canvas, ctx } = this;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) [canvas.width, canvas.height] = [Math.round(w * dpr), Math.round(h * dpr)];
    const scale = dpr / NEAR;
    if (!(Math.hypot(x - this.at.x, z - this.at.z) < STRAY) || this.at.scale !== scale) this.redraw(x, z, scale);
    this.wide += (NEAR + (WIDE - NEAR) * dash - this.wide) * Math.min(1, dt * 1.6);
    const k = 1 / this.wide, [mx, my] = [w / 2, h * DOWN];

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = SEA;
    ctx.fillRect(0, 0, w, h);
    ctx.translate(mx, my);
    ctx.rotate(azimuth);
    ctx.scale(k, k);
    ctx.drawImage(this.piece, this.at.x - PIECE / 2 - x, this.at.z - PIECE / 2 - z, PIECE, PIECE);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const [sin, cos] = [Math.sin(azimuth), Math.cos(azimuth)];
    /** place on the map, held at its rim if that is asked for */
    const spot = (px: number, pz: number, rim: number): [number, number, boolean] => {
      const [dx, dz] = [(px - x) * k, (pz - z) * k];
      let [sx, sy] = [dx * cos - dz * sin, dx * sin + dz * cos];
      const far = Math.max(1, Math.abs(sx) / (w / 2 - rim), sy > 0 ? sy / (h - my - rim) : -sy / (my - rim));
      [sx, sy] = [sx / far, sy / far];
      return [mx + sx, my + sy, far > 1];
    };
    const dot = (px: number, py: number, r: number, color: string) => {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, 7);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
    };
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.lineWidth = 1.2;
    this.movers.length = 0;
    movers(this.movers);
    for (const m of this.movers) {
      if (m.kind !== 'tram' && m.kind !== 'fiaker') continue;
      const [px, py, out] = spot(m.x, m.z, 0);
      if (!out) dot(px, py, m.kind === 'tram' ? 3.6 : 2.8, m.kind === 'tram' ? '#e0453a' : '#c08a52');
    }
    // the rim points to the next few sights only: there are over a hundred in the district
    let rim = 0;
    const far = (s: { x: number; z: number }) => (s.x - x) ** 2 + (s.z - z) ** 2;
    for (const s of this.sights.slice().sort((a, b) => far(a) - far(b))) {
      const [px, py, out] = spot(s.x, s.z, 8);
      if (out && ++rim > RIM) continue;
      const r = out ? 3.4 : 5;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#f0b93a';
      ctx.fillRect(-r, -r, 2 * r, 2 * r);
      ctx.strokeRect(-r, -r, 2 * r, 2 * r);
      ctx.restore();
    }
    // oneself
    ctx.beginPath();
    ctx.moveTo(mx, my - 9);
    ctx.lineTo(mx + 6.5, my + 7);
    ctx.lineTo(mx, my + 3.5);
    ctx.lineTo(mx - 6.5, my + 7);
    ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 1.6;
    ctx.fill();
    ctx.stroke();
  }
}
