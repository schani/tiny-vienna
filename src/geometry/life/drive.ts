import { covered } from '../landmarks/hohe-bruecke/level';
import { cellOf, sunk, TIGHT, type Body, type Road } from './road';
import type { Halt, Path } from './path';

/** Somebody at the wheel: keeps to the way, brakes for bends, lights, stops, people and whoever is ahead, and never jerks. */

export const STEP = 1 / 30;

export interface Manner {
  top: number;
  accel: number;
  brake: number;
  /** change of acceleration, m/s³ */
  jerk: number;
  /** seconds and metres kept to the one ahead */
  time: number;
  gap: number;
}

export interface Frame {
  half: number;
  /** from the leading point of the way to the front */
  front: number;
  /** from there to the rear end */
  tail: number;
}

export class Driver implements Body {
  readonly id: number;
  v = 0;
  a = 0;
  /** metres driven, now and a step ago */
  s = 0;
  was = 0;
  i = 0;
  x = 0;
  z = 0;
  fx = 0;
  fz = 1;
  /** seconds left at a stop */
  dwell = 0;
  /** 0 shut .. 1 open */
  doors = 0;
  wait = 0;
  /** what holds it, for tests */
  why = '';
  clamps = 0;
  private claimed = -1;
  private freed = 0;
  private readonly held: Array<number[] | null> = [];
  private halt = 0;
  private force = -1;
  private pause = 0;
  private lead: { id: number; at: number } | null = null;
  private person = Infinity;
  private beat: number;
  /** the sample that could not be had last time, its squares and the one that was taken */
  private asked = -1;
  private wanted: number[] = [];
  private bar = -1;
  /** whom it squeezes past, and the squares that takes at a sample */
  private past = 0;
  private thin = { at: -1, cells: new Set<number>() };
  private body = { at: -1, to: -1, cells: new Set<number>() };
  private here = { at: -1, cells: new Set<number>() };

  constructor(
    readonly road: Road,
    readonly path: Path,
    readonly manner: Manner,
    readonly frame: Frame,
    /** squares needed at a sample, with room to spare */
    private readonly need: (i: number, margin?: number) => number[],
    readonly rails = false,
    /** behind the leading point, squares are held for this long */
    private readonly hold = 0
  ) {
    this.id = road.newId();
    this.beat = this.id % 6;
  }

  /** Puts it at sample i if there is room. */
  place(i: number, v: number): boolean {
    const { path, road, frame } = this;
    this.i = i;
    this.s = this.was = path.cum[i];
    this.stand(i);
    // nobody under any part of it
    if (this.touches(0.6, 0.5)) return false;
    let from = i;
    while (from > 0 && path.cum[from] > this.s - this.hold) from--;
    this.freed = from;
    this.claimed = from - 1;
    while (this.halt < path.halts.length && path.halts[this.halt].at <= i) this.halt++;
    this.v = Math.min(v, path.plan[i], this.manner.top);
    const h = path.halts[this.halt];
    if (h && h.at < path.n && !(h.kind === 'signal' && road.green(h.group!))) this.v = Math.min(this.v, Math.sqrt(this.manner.brake * (path.cum[h.at] - this.s)));
    this.was = this.s - this.v * STEP;
    road.bodies.set(this.id, this);
    const until = this.s + this.reach();
    while (this.claimed < path.n - 1 && (this.claimed < i || path.cum[this.claimed] < until)) {
      if (this.claim(this.claimed + 1)) {
        this.remove();
        return false;
      }
    }
    if (this.walkers() < Infinity) {
      this.remove();
      return false;
    }
    // not in the middle of a junction
    if (path.box[i]) this.force = this.beyond(i);
    return true;
  }

  private stand(i: number): void {
    const { path } = this;
    this.x = path.x[i];
    this.z = path.z[i];
    this.fx = path.fx[i];
    this.fz = path.fz[i];
  }
  /** does b go my way, ahead of me at sample j? Ground that it has yet to drive over does not count. */
  private ahead(b: Body, j: number): number {
    if (b.rails !== this.rails) return 0;
    const { path, frame } = this, fx = path.fx[j], fz = path.fz[j];
    const x = path.x[j] + fx * frame.front - b.x, z = path.z[j] + fz * frame.front - b.z;
    return x * b.fx + z * b.fz > 1.5 ? 0 : b.fx * fx + b.fz * fz;
  }

  /** on the track beside mine? */
  private passes(b: Body, sample: number, j: number): boolean {
    const { path } = this, x = b.path.x[sample] - path.x[j], z = b.path.z[sample] - path.z[j];
    return Math.abs(b.path.fx[sample] * path.fx[j] + b.path.fz[sample] * path.fz[j]) > 0.9 && Math.abs(x * path.fz[j] - z * path.fx[j]) > 2.6;
  }

  solid(): Set<number> {
    const { body, i, claimed } = this;
    if (body.at !== i || body.to !== claimed) {
      body.at = i;
      body.to = claimed;
      body.cells.clear();
      for (let k = this.rails ? this.freed : i; k <= claimed; k++) for (const c of this.need(k, TIGHT)) body.cells.add(c);
    }
    return body.cells;
  }
  under(): Set<number> {
    const { here, i } = this;
    if (here.at !== i) {
      here.at = i;
      here.cells.clear();
      for (let k = this.rails ? this.freed : i; k <= Math.min(i + 1, this.path.n - 1); k++) for (const c of this.need(k, TIGHT)) here.cells.add(c);
    }
    return here.cells;
  }
  /** Is there room beside somebody who has been standing there while this one waited? */
  private fits(b: Body, cell: number, j: number): boolean {
    if (b.v > 0.05 || (this.past !== b.id && (this.wait < 6 || b.wait < 3)) || this.ahead(b, j) > 0.5) return false;
    const { thin } = this;
    if (thin.at !== j) thin.cells = new Set(this.need((thin.at = j), TIGHT));
    if (thin.cells.has(cell) && b.solid().has(cell)) return false;
    this.past = b.id;
    return true;
  }

  remove(): void {
    for (let j = this.freed; j <= this.claimed; j++) this.free(j);
    this.freed = this.claimed + 1;
    this.road.bodies.delete(this.id);
  }

  private reach(): number {
    return this.v * 0.6 + (this.v * this.v) / (2 * this.manner.brake * 1.1) + 0.8;
  }

  /** 0, or who is in the way */
  private claim(j: number): number {
    const { road, id } = this;
    if (this.asked === j && this.bar >= 0) {
      const o = road.owner(this.bar);
      if (o && o !== id && this.wait < 6 && !(this.rails && road.bodies.get(o)?.rails)) return o;
    }
    const cells = this.asked === j ? this.wanted : this.need(j);
    this.asked = j;
    this.wanted = cells;
    this.bar = -1;
    let mine = cells;
    for (const c of cells) {
      const o = road.owner(c);
      if (!o || o === id) continue;
      const b = road.bodies.get(o);
      if (b && ((this.rails && b.rails && this.passes(b, road.sample(c), j)) || this.fits(b, c, j))) {
        if (mine === cells) mine = [...cells];
        mine[mine.indexOf(c)] = -1;
        continue;
      }
      this.bar = c;
      return o;
    }
    for (const c of mine) if (c >= 0) road.take(c, id, j);
    this.held[j] = mine;
    this.claimed = j;
    return 0;
  }
  private free(j: number): void {
    const cells = this.held[j];
    if (cells) for (const c of cells) if (c >= 0) this.road.leave(c, this.id, j);
    this.held[j] = null;
  }

  /** Has waited long enough for somebody who waits as well: gives back the ground ahead and lets others go first. */
  private yield(): void {
    for (let j = this.claimed; j > this.i + 1; j--) this.free(j);
    this.claimed = Math.min(this.claimed, this.i + 1);
    for (let j = this.freed; j <= this.claimed; j++) for (const c of this.held[j] ?? []) if (c >= 0) this.road.take(c, this.id, j);
    this.force = -1;
    this.pause = 1 + (this.id % 7) * 0.6;
  }

  /** last sample to claim with a junction that begins at j: across it, and out of it with the whole length */
  private beyond(j: number): number {
    const { path } = this;
    let k = j;
    while (k < path.n - 1 && path.box[k] && path.cum[k] - path.cum[j] < 45) k++;
    if (this.rails) return k;
    const out = path.cum[k] + Math.min(9, this.frame.tail + 0.8);
    while (k < path.n - 1 && path.cum[k] < out && !path.box[k]) k++;
    return k;
  }
  /** may it enter the junction that begins at j? */
  private open(j: number): number {
    const { path, road } = this;
    const end = this.beyond(j);
    for (let k = j; k <= end; k++)
      for (const c of this.need(k)) {
        const o = road.owner(c);
        if (!o || o === this.id) continue;
        const b = road.bodies.get(o);
        if (!b) continue;
        const along = b.fx * path.fx[k] + b.fz * path.fz[k];
        if (this.rails && b.rails && this.passes(b, road.sample(c), k)) continue;
        if (this.fits(b, c, k)) continue;
        if (along > 0.75 && b.v > 1.5) continue;
        return o;
      }
    this.force = end;
    return 0;
  }

  /** first sample within `far` metres where the front would meet somebody */
  private look(far: number): { id: number; at: number } | null {
    const { path, road, frame, id } = this;
    const w = Math.max(0.3, frame.half - 0.2);
    for (let j = Math.max(this.claimed, this.i) + 1; j < path.n && path.cum[j] < this.s + far; j++) {
      const fx = path.fx[j], fz = path.fz[j], x = path.x[j] + fx * frame.front, z = path.z[j] + fz * frame.front;
      for (const o of [0, w, -w]) {
        const top = cellOf(x + fz * o, z - fx * o), cell = path.low?.(j) ? sunk(top) : top, who = road.owner(cell);
        if (!who || who === id) continue;
        const b = road.bodies.get(who);
        if (this.rails && b?.rails && this.passes(b, road.sample(cell), j)) continue;
        if (b && this.fits(b, cell, j)) continue;
        return { id: who, at: j };
      }
    }
    return null;
  }

  /** is somebody on foot under it, or within `room` of its sides? */
  private touches(room: number, more = 0): boolean {
    const { path, road, frame } = this, r = frame.half + room;
    if (!road.people || path.low?.(this.i)) return false;
    for (let d = 0.4; d <= frame.front; d += 0.4) if (road.people(this.x + this.fx * d, this.z + this.fz * d, r, 0.01)) return true;
    // what follows bends with the way
    for (let j = this.i; j >= 0 && path.cum[j] > this.s - frame.tail - more; j--) if (road.people(path.x[j], path.z[j], r, 0.01)) return true;
    return false;
  }

  /** how far it may go for people on foot */
  private walkers(): number {
    const { path, road, frame, manner, v } = this;
    const far = this.s + 2.5 + v * 0.8 + (v * v) / (2 * manner.brake);
    // before it sets off: does somebody lean against its side?
    if (v < 0.3 && this.touches(0.1)) return this.s;
    if (road.people)
      for (let j = this.i + 1; j < path.n && path.cum[j] < far; j++) {
        const x = path.x[j] + path.fx[j] * frame.front, z = path.z[j] + path.fz[j] * frame.front;
        // those on the bridge are not in its way
        if (path.low?.(j) && covered(x, z)) continue;
        if (road.people(x, z, frame.half, Math.min(3, (path.cum[j] - this.s) / Math.max(1, v)))) return path.cum[j] - 0.4;
      }
    return Infinity;
  }

  next(): Halt | undefined {
    return this.path.halts[this.halt];
  }
  /** goes on from a stop */
  leave(): void {
    this.halt++;
    this.dwell = this.wait = 0;
  }

  step(): void {
    const { path, road, manner: m, frame } = this;
    const dt = STEP;
    this.was = this.s;
    this.beat = (this.beat + 1) % 6;
    const { cum } = path;
    // stands where it should
    const still = this.v === 0 && this.a === 0 && this.dwell === 0 && this.doors === 0 ? path.halts[this.halt] : undefined;
    if (still && Math.abs(cum[still.at] - this.s) < 0.3 && (still.kind === 'stand' || (still.kind === 'signal' && !road.green(still.group!)))) {
      this.wait += dt;
      this.why = still.kind === 'stand' ? 'stand' : 'light';
      return;
    }
    let want = Infinity;
    this.why = '';
    /** comes to rest within g metres */
    const rest = (g: number, why: string) => {
      const b = m.brake;
      let a: number;
      if (g <= 0.02) a = -this.v * 3;
      else {
        const q = Math.sqrt(1 + (2 * g) / b);
        const v = b * (q - 1);
        a = (v - this.v) / 0.45 - (this.v > v * 0.8 ? this.v / q : 0);
        // no harder than it takes
        a = Math.max(a, -0.3 - (0.62 * this.v * this.v) / Math.max(0.05, g - this.v * 0.1));
      }
      if (a < want) (want = a), (this.why = why);
    };

    // bends and limits
    const f = (this.s - cum[this.i]) / (cum[this.i + 1] - cum[this.i] || 1);
    const plan = Math.min(m.top, path.plan[this.i] + (path.plan[Math.min(path.n - 1, this.i + 1)] - path.plan[this.i]) * Math.min(1, f + this.v * 0.3));
    want = Math.min(m.accel, (plan - this.v) / 0.8);

    // lights and stops
    let limit = path.n - 1;
    let h = path.halts[this.halt];
    while (h && h.kind === 'signal' && cum[h.at] < this.s + 0.05 && this.v > 0.3) h = path.halts[++this.halt];
    if (h && h.at < path.n) {
      const g = cum[h.at] - this.s;
      if (h.kind === 'signal') {
        if (!road.green(h.group!) && (this.v * this.v) / (2 * m.brake * 1.1) + this.v * 0.5 < g) {
          rest(Math.max(0, g), 'light');
          limit = h.at;
        }
      } else {
        rest(Math.max(0, g), h.kind);
        limit = Math.min(limit, h.at + 1);
        if (h.kind === 'stop' && g < 0.6 && this.v < 0.06) {
          if (this.dwell === 0) this.dwell = h.dwell ?? 14;
          this.dwell = Math.max(0.001, this.dwell - dt);
          if (this.dwell > 1.6) this.doors = Math.min(1, this.doors + dt / 1.3);
          else this.doors = Math.max(0, this.doors - dt / 1.3);
          if (this.dwell <= 0.001 && this.doors === 0) this.leave();
        }
      }
    }

    // ground ahead
    const until = this.s + this.reach();
    this.pause -= dt;
    let blocked = 0;
    if (this.wait > 4 && this.pause < -4 && this.claimed > this.i + 1 && this.why !== 'light') this.yield();
    while (this.pause <= 0 && this.claimed < limit && (cum[this.claimed] < until || this.claimed < this.force)) {
      const j = this.claimed + 1;
      if (path.box[j] && !path.box[j - 1] && this.force < j) {
        if ((blocked = this.open(j))) {
          this.pause = 0.15;
          break;
        }
      }
      if ((blocked = this.claim(j))) break;
    }
    const mine = cum[this.claimed];
    if (!blocked && this.pause > 0) blocked = -1;
    if (blocked) {
      const b = road.bodies.get(blocked);
      this.lead = b ? { id: blocked, at: this.claimed + 1 } : null;
      if (!b || this.ahead(b, this.claimed + 1) < 0.5 || path.box[this.claimed + 1]) rest(Math.max(0, mine - this.s - 0.15), `way ${blocked}`);
      else rest(Math.max(0, mine - this.s - 0.1 + (b.v * b.v) / (2 * m.brake)), `close to ${blocked}`);
    } else if (this.beat % (this.v < 0.1 ? 6 : 3) === 0) this.lead = this.look(4 + this.v * 2 + (this.v * this.v) / (2 * m.brake));
    if (this.lead) {
      const b = road.bodies.get(this.lead.id), j = Math.min(this.lead.at, path.n - 1);
      const g = cum[j] - this.s;
      if (!b) this.lead = null;
      else {
        const along = this.ahead(b, j);
        // two that wait for each other creep on
        const near = b.v < 0.1 && this.wait > 5;
        if (along > 0.5) {
          const lead = b.v * along, gap = near ? 0.3 : m.gap;
          const star = gap + Math.max(0, this.v * m.time + (this.v * (this.v - lead)) / (2 * Math.sqrt(m.accel * m.brake)));
          const a = m.accel * (1 - (this.v / Math.max(1, plan)) ** 4 - (star / Math.max(0.3, g)) ** 2);
          if (a < want) (want = a), (this.why = `behind ${this.lead.id}`);
          // the last metres
          if (lead < 0.3 && g < 6) rest(Math.max(0, g - gap), `behind ${this.lead.id}`);
        } else if (g < (this.v * this.v) / (2 * m.brake) + this.v + 2) rest(Math.max(0, g - (near ? 0.3 : 1.4)), `across ${this.lead.id}`);
      }
    }

    // people on the road
    if (this.beat === 0) this.person = this.walkers();
    if (this.person < Infinity) rest(Math.max(0, this.person - this.s), 'person');

    if (this.doors > 0 || (this.dwell > 0 && h?.kind === 'stop')) want = Math.min(want, -this.v * 3);
    want = Math.max(-5, Math.min(m.accel, want));
    const jerk = (want < -m.brake * 1.7 ? 3.5 : 1) * m.jerk * dt;
    this.a += Math.max(-jerk, Math.min(jerk, want - this.a));
    this.v += this.a * dt;
    if (this.v <= 0 || (this.v < 0.02 && want <= 0)) this.v = this.a = 0;
    let s = this.s + this.v * dt;
    if (s > mine && this.claimed < path.n - 1) {
      if (this.v > 0.12) this.clamps++;
      s = Math.max(this.s, mine);
      this.v = (s - this.s) / dt;
      this.a = 0;
    }
    this.s = s;
    this.wait = this.v < 0.05 ? this.wait + dt : 0;
    this.i = path.find(s, this.i);
    this.stand(this.i);
    while (this.freed < this.i && cum[this.freed + 1] <= s - this.hold) this.free(this.freed++);
  }
}
