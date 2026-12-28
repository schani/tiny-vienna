import { leaves, OPEN } from './doors';
import { encode, type Piece } from './encode';
import { castFigures, type Works } from './figures';
import { furniture } from './furniture';
import { InKit, type Light, type Solid } from './insideKit';
import { shell } from './shell';

export interface Inside { pieces: Piece[]; lights: Light[]; solids: Solid[] }

const kit = () => {
  const k = new InKit();
  shell(k);
  furniture(k);
  return k;
};

/** `read`: gets the works that stand inside, by their names */
export async function buildInside(read: ((ids: string[]) => Promise<Works>) | null): Promise<Inside> {
  const k = kit();
  const door = new InKit();
  leaves(door, OPEN);
  const works = read && (await read([...new Set(k.figures.map((f) => f.id))]));
  return {
    pieces: [...encode(k.layers()), ...encode(door.layers()).map((p) => ({ ...p, door: true })), ...(works ? castFigures(k.figures, works) : [])],
    lights: k.lights,
    solids: k.solids,
  };
}
