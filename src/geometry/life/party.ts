import type { GestureName, Walker } from './walker';

interface Guest {
  w: Walker;
  /** what the hands do while somebody else talks */
  holds: GestureName;
  /** when to drink next, until when they do, and when to look elsewhere */
  thirst: number;
  drinks: number;
  eyes: number;
}

/**
 * People who stand together over a mug of punch. One has the word for a while and the others look at them; whoever talks looks from one
 * to the next. Now and then somebody drinks.
 */
export class Party {
  private readonly guests: Guest[];
  private word = 0;
  private until = -1;

  constructor(guests: Array<Pick<Guest, 'w' | 'holds'>>, private readonly R: () => number) {
    this.guests = guests.map((g) => ({ ...g, thirst: -1, drinks: -1, eyes: 0 }));
  }

  /** What the k-th of them does from now on, `now` in seconds. */
  attend(k: number, now: number): void {
    const { guests, R } = this, g = guests[k], { w } = g, n = guests.length;
    if (g.thirst < 0) g.thirst = now + R() * 35;
    if (n > 1 && now >= this.until) {
      this.word = (this.word + 1 + Math.floor(R() * (n - 1))) % n;
      this.until = now + 2.5 + R() * 7;
      // nobody turns their head at the first syllable
      for (const o of guests) o.eyes = now + 0.15 + R() * 0.9;
    }
    if (now < g.drinks) return;
    const talks = n > 1 && k === this.word, mug = g.holds === 'mug' || g.holds === 'warm';
    if (mug && !talks && now >= g.thirst) {
      w.gesture = g.holds === 'warm' ? 'sipWarm' : 'sip';
      g.drinks = g.eyes = now + 2.2 + R() * 1.4;
      g.thirst = now + 12 + R() * 40;
      w.heed(w.x + Math.sin(w.yaw), w.z + Math.cos(w.yaw), 3.6);
      return;
    }
    w.gesture = !talks ? g.holds : mug ? 'tell' : 'talk';
    // whoever is alone looks round like everybody else
    if (n < 2 || now < g.eyes) return;
    const at = talks || R() < 0.2 ? (k + 1 + Math.floor(R() * (n - 1))) % n : this.word, { x, z } = guests[at].w, long = 1 + R() * 3;
    g.eyes = now + long;
    w.heed(x, z, long + 0.5);
  }
}
