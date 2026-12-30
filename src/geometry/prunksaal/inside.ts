import type { HallKit } from './kit';
import { floor } from './floor';
import { oval } from './oval';
import { hallDoor, stairs } from './stairs';
import { END } from './plan';
import { type Numbers, wing } from './wing';

/** Numbers of the cases. Read in photographs: I, IV, VII, XI, XIII, XVI, XVII, XXII, XXIV, XXV, XXXI, L, LXII, LXV in the wings, XXXII to XLVII above and I, II, XI below in the oval; the others follow in between. */
const WAR: Numbers = {
  side: {
    '-1': { low: ['XXIV', 'VII', 'IV', 'XXV'], high: ['XXXI', 'XIX', 'XVIII'], jamb: ['VI', 'V'] },
    '1': { low: ['XXVII', 'XI', 'XIII', 'XXVI'], high: ['XXX', 'XX', 'XXI'], jamb: ['XII', 'XII'] },
  },
  end: { low: ['I', 'XVI'], high: ['XVII', 'XXII'] },
};
const PEACE: Numbers = {
  side: {
    '-1': { low: ['L', 'LXV', 'LXII', 'XLIX'], high: ['LVI', 'LXXVII', 'LXXVI'], jamb: ['LXIV', 'LXIII'] },
    '1': { low: ['LIII', 'LXIX', 'LXXI', 'LIV'], high: ['LV', 'LXXVIII', 'LXXIX'], jamb: ['LXX', 'LXX'] },
  },
  end: { low: ['LIX', 'LXXIV'], high: ['LXXV', 'LXXX'] },
};
const OVAL: Parameters<typeof oval>[1] = {
  '--': { low: ['I', 'II', 'III'], high: ['XXXII', 'XLI', 'XLII', 'XLIII'] },
  '+-': { low: ['VI', 'V', 'IV'], high: ['XLVII', 'XLVI', 'XLV', 'XLIV'] },
  '++': { low: ['VII', 'VIII', 'IX'], high: ['XL', 'XXXIX', 'XXXVIII', 'XXXVII'] },
  '-+': { low: ['XII', 'XI', 'X'], high: ['XXXIII', 'XXXIV', 'XXXV', 'XXXVI'] },
};
export function layout(k: HallKit, part = 'all') {
  if (part === 'all' || part === 'war') wing(k, -1, WAR);
  if (part === 'all' || part === 'peace') wing(k, 1, PEACE);
  if (part === 'all' || part === 'oval') oval(k, OVAL);
  if (part === 'all' || part === 'floor') floor(k);
  if (part === 'all' || part === 'stairs') stairs(k);
  // the leaves stand open into the hall on the side one comes from; the emperor's own door at the far end is shut
  if (part === 'all' || part === 'stairs' || part === 'war') k.at(-END - 0.8, 0, 0, -Math.PI / 2, () => hallDoor(k, 1.45));
  if (part === 'all' || part === 'peace') k.at(END + 0.95, 0, 0, Math.PI / 2, () => hallDoor(k, 0));
}
