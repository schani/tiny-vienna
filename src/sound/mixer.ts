import type { SoundScene } from './soundscape';
import { GROUND, groundAt, listen, type Church, type Field, type SoundPlaces } from './places';
import { BELL_HZ, rng, type ClipName } from './synth';

/** hands out sounds, undefined while one is still being computed */
export type Bank = (name: ClipName) => AudioBuffer | undefined;

type Kind = SoundScene['sources'][number]['kind'];

const VOICES = 24;
const TICK = 1 / 15;
/** Q in dB of a lowpass without a bump at its corner */
const FLAT = -3.01;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** value per hour, joined by straight lines */
const daily = (table: number[]) => (hour: number) => {
  const h = ((hour % 24) + 24) % 24;
  const i = Math.floor(h);
  return table[i] + (table[(i + 1) % 24] - table[i]) * (h - i);
};
const peopleAt = daily([0.22, 0.12, 0.07, 0.04, 0.03, 0.05, 0.1, 0.22, 0.4, 0.55, 0.75, 0.9, 1, 1, 1, 1, 1, 1, 0.95, 0.85, 0.75, 0.65, 0.5, 0.35]);
const guestsAt = daily([0.15, 0.03, 0, 0, 0, 0, 0, 0.1, 0.35, 0.5, 0.6, 0.8, 1, 1, 0.8, 0.75, 0.75, 0.8, 0.95, 1, 1, 0.9, 0.7, 0.4]);
const carsAt = daily([0.3, 0.22, 0.17, 0.15, 0.17, 0.3, 0.55, 0.85, 1, 0.95, 0.85, 0.85, 0.85, 0.85, 0.9, 0.95, 1, 1, 0.95, 0.8, 0.65, 0.55, 0.47, 0.4]);

/** a voice that can be anywhere on the map; all of them exist from the start */
interface Voice {
  gain: GainNode;
  air: BiquadFilterNode;
  pan: StereoPannerNode;
  echo: GainNode;
  src: AudioBufferSourceNode | null;
  x: number;
  y: number;
  z: number;
  level: number;
  /** distance in metres within which it is at full level */
  ref: number;
  wet: number;
  rank: number;
  owner: number;
  until: number;
  released: boolean;
}

/** a steady layer heard from everywhere */
interface Bed {
  clip: ClipName;
  gain: GainNode;
  pan: StereoPannerNode;
  tone: BiquadFilterNode;
  src: AudioBufferSourceNode | null;
  silentFor: number;
}

interface Mover {
  id: number;
  kind: Kind;
  voice: Voice | null;
  squeal: Voice | null;
  /** marks its voices, which others may take over */
  owner: number;
  x: number;
  z: number;
  speed: number;
  loud: number;
  seen: number;
  /** where each of the two horses is in its stride */
  stride: [number, number];
  stopped: boolean;
  rung: number;
}

const SOUND: Record<Kind, { clip: ClipName; level: number; ref: number; most: number; wet: number }> = {
  tram: { clip: 'tram', level: 0.9, ref: 11, most: 3, wet: 0.1 },
  bus: { clip: 'bus', level: 0.6, ref: 9, most: 2, wet: 0.1 },
  car: { clip: 'car', level: 0.45, ref: 7, most: 4, wet: 0.08 },
  fiaker: { clip: 'cart', level: 0.16, ref: 8, most: 3, wet: 0.2 },
};
const KINDS = Object.keys(SOUND) as Kind[];
const HOOVES = { [GROUND.ASPHALT]: 'asphalt', [GROUND.SETTS]: 'setts', [GROUND.SOFT]: 'earth' } as const;

interface Strike {
  at: number;
  church: Church;
  clip: ClipName;
  rate: number;
  level: number;
}

export class Mixer {
  readonly out: GainNode;
  /** voices sounding, for tests */
  get busy(): number {
    return this.voices.reduce((n, v) => n + (v.src ? 1 : 0), 0);
  }

  private voices: Voice[] = [];
  private bus: BiquadFilterNode;
  private dry: GainNode;
  private echo: ConvolverNode;
  private wind: Bed;
  private hum: Bed;
  private crowd: Bed;
  private traffic: Bed;
  private water: Bed;
  private rain: Bed;
  private drops: Bed;
  private crickets: Bed;
  private busker: Bed;
  private opera: Bed;
  private beds: Bed[];
  private movers: Mover[] = [];
  private strikes: Strike[] = [];
  private owners = 1;
  private R: () => number;

  private hour = -1;
  /** hours passed and seconds taken lately */
  private ran = 0;
  private took = 0;
  private strikeBusy = 0;
  private wait = 0;
  private odd = false;
  private clock = 0;
  private height = 100;
  private near = 0;
  private rx = 1;
  private rz = 0;
  private x = 0;
  private z = 0;
  private heard = { energy: 0, pan: 0 };

  constructor(private ctx: BaseAudioContext, private places: SoundPlaces, private bank: Bank, private today: () => Date = () => new Date(), seed = Date.now()) {
    this.R = rng(seed);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -9;
    limiter.knee.value = 6;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    // browsers raise the output of a compressor by up to 0.6 of what it takes from a full-scale signal
    const makeup = ctx.createGain();
    makeup.gain.value = 0.55;
    const guard = ctx.createWaveShaper();
    guard.curve = new Float32Array(1025).map((_, i) => {
      const v = i / 512 - 1;
      const a = Math.abs(v);
      return Math.sign(v) * (a < 0.5 ? a : 0.5 + 0.3 * Math.tanh((a - 0.5) / 0.3));
    });
    this.out = ctx.createGain();
    // below the Pummerin's hum there is only rumble
    const floor = ctx.createBiquadFilter();
    floor.type = 'highpass';
    floor.Q.value = FLAT;
    floor.frequency.value = 48;
    floor.connect(limiter);
    limiter.connect(makeup).connect(guard).connect(this.out);

    this.bus = ctx.createBiquadFilter();
    this.bus.type = 'lowpass';
    this.bus.frequency.value = 18000;
    this.bus.Q.value = FLAT;
    this.bus.connect(floor);
    this.dry = ctx.createGain();
    this.dry.connect(this.bus);
    this.echo = ctx.createConvolver();
    this.echo.connect(this.bus);

    for (let i = 0; i < VOICES; i++) {
      const [gain, air, pan, echo] = [ctx.createGain(), ctx.createBiquadFilter(), ctx.createStereoPanner(), ctx.createGain()];
      gain.gain.value = 0;
      echo.gain.value = 0;
      air.type = 'lowpass';
      air.Q.value = FLAT;
      gain.connect(air).connect(pan).connect(this.dry);
      air.connect(echo).connect(this.echo);
      this.voices.push({ gain, air, pan, echo, src: null, x: 0, y: 0, z: 0, level: 0, ref: 1, wet: 0, rank: 0, owner: 0, until: 0, released: false });
    }
    for (let i = 0; i < KINDS.reduce((n, k) => n + SOUND[k].most, 0); i++) {
      this.movers.push({ id: -1, kind: 'car', voice: null, squeal: null, owner: 0, x: 0, z: 0, speed: 0, loud: 0, seen: 0, stride: [0, 0], stopped: false, rung: -99 });
    }

    // weather is not muffled by itself
    const bed = (clip: ClipName, into: AudioNode = this.dry): Bed => {
      const [gain, pan, tone] = [ctx.createGain(), ctx.createStereoPanner(), ctx.createBiquadFilter()];
      gain.gain.value = 0;
      tone.type = 'lowpass';
      tone.Q.value = FLAT;
      tone.frequency.value = 16000;
      gain.connect(tone).connect(pan).connect(into);
      return { clip, gain, pan, tone, src: null, silentFor: 0 };
    };
    this.wind = bed('wind', floor);
    this.rain = bed('rain', floor);
    this.drops = bed('drops', floor);
    this.hum = bed('hum');
    this.crowd = bed('murmur');
    this.traffic = bed('traffic');
    this.water = bed('fountain');
    this.crickets = bed('crickets');
    this.busker = bed('busker');
    this.opera = bed('opera');
    for (const b of [this.busker, this.opera]) {
      const wet = ctx.createGain();
      wet.gain.value = 0.35;
      b.tone.connect(wet).connect(this.echo);
    }
    this.beds = [this.wind, this.rain, this.drops, this.hum, this.crowd, this.traffic, this.water, this.crickets, this.busker, this.opera];
  }

  update(dt: number, s: SoundScene): void {
    this.clock += dt;
    this.x = s.x;
    this.z = s.z;
    this.height = clamp(2 + 240 / s.zoom, 4, 440);
    this.near = 1 - smooth(70, 230, this.height);
    this.rx = Math.cos(s.azimuth);
    this.rz = -Math.sin(s.azimuth);
    this.watchClock(dt, s.hour);
    this.trot(dt);
    if (this.strikes.length) this.strikeDue();
    this.wait -= dt;
    if (this.wait > 0) return;
    // beds and moving things take turns
    this.wait = Math.max(this.wait + TICK / 2, 0);
    this.odd = !this.odd;
    if (this.odd) {
      this.layers(s);
      this.chance(s, TICK);
    } else {
      this.follow(s);
      this.place();
    }
  }

  // ---------------------------------------------------------------- nodes

  private aim(p: AudioParam, v: number, tau: number) {
    p.setTargetAtTime(v, this.ctx.currentTime, tau);
  }

  private set(b: Bed, level: number, pan = 0, tone = 16000, tau = 0.35) {
    if (level < 0.0004) {
      if (!b.src) return;
      if (b.silentFor === 0) this.aim(b.gain.gain, 0, tau);
      b.silentFor += TICK;
      if (b.silentFor > tau * 10) {
        b.src.stop();
        b.src.disconnect();
        b.src = null;
      }
      return;
    }
    if (!b.src) {
      const buffer = this.bank(b.clip);
      if (!buffer) return;
      b.src = this.ctx.createBufferSource();
      b.src.buffer = buffer;
      b.src.loop = true;
      b.src.connect(b.gain);
      b.src.start(0, b === this.busker || b === this.opera ? 0 : this.R() * buffer.duration);
    }
    b.silentFor = 0;
    this.aim(b.gain.gain, level, tau);
    this.aim(b.pan.pan, clamp(pan, -1, 1), tau);
    this.aim(b.tone.frequency, tone, tau);
  }

  /** what reaches the listener of a sound of level 1 at a place */
  private reach(x: number, y: number, z: number, ref: number): number {
    const [dx, dy, dz] = [x - this.x, y - this.height, z - this.z];
    return ref / Math.sqrt(ref * ref + dx * dx + dy * dy + dz * dz);
  }

  private aimVoice(v: Voice, tau: number) {
    const [dx, dy, dz] = [v.x - this.x, v.y - this.height, v.z - this.z];
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const pan = ((dx * this.rx + dz * this.rz) / (d + 6)) * 0.85;
    const gain = (v.level * v.ref) / Math.sqrt(v.ref * v.ref + d * d);
    const air = 15000 / (1 + d / 110) + 500;
    if (tau === 0) {
      const t = this.ctx.currentTime;
      for (const [p, x] of [[v.gain.gain, gain], [v.pan.pan, pan], [v.air.frequency, air], [v.echo.gain, v.wet]] as Array<[AudioParam, number]>) p.cancelScheduledValues(t).setValueAtTime(x, t);
    } else {
      this.aim(v.gain.gain, gain, tau);
      this.aim(v.pan.pan, pan, tau);
      this.aim(v.air.frequency, air, tau);
    }
  }

  /** starts a sound; null while it is being computed or when all voices are taken by more important ones */
  private start(clip: ClipName, x: number, y: number, z: number, level: number, ref: number, o: { wet?: number; rate?: number; loop?: boolean; rank?: number; delay?: number; owner?: number } = {}): Voice | null {
    const buffer = this.bank(clip);
    if (!buffer) return null;
    const rank = o.rank ?? 1;
    let v: Voice | null = null;
    for (const c of this.voices) if (!c.src) v = c;
    if (!v) {
      // makes room for the next one that matters
      for (const c of this.voices) if (!c.released && c.rank < rank && (!v || c.rank < v.rank)) v = c;
      if (v) this.release(v, 0.02);
      return null;
    }
    const src = this.ctx.createBufferSource();
    const rate = o.rate ?? 1;
    src.buffer = buffer;
    src.playbackRate.value = rate;
    src.loop = o.loop ?? false;
    src.connect(v.gain);
    const at = this.ctx.currentTime + (o.delay ?? 0);
    src.start(at, src.loop ? this.R() * buffer.duration : 0);
    Object.assign(v, { src, x, y, z, level, ref, wet: o.wet ?? 0.15, rank, owner: o.owner ?? 0, released: false });
    v.until = src.loop ? Infinity : at + buffer.duration / rate + 0.02;
    if (src.loop) {
      v.gain.gain.cancelScheduledValues(at).setValueAtTime(0, at);
      this.aim(v.echo.gain, v.wet, 0.2);
      this.aimVoice(v, 0.3);
    } else this.aimVoice(v, 0);
    return v;
  }

  private release(v: Voice, tau: number) {
    if (!v.src || v.released) return;
    v.released = true;
    v.until = Math.min(v.until, this.ctx.currentTime + tau * 8);
    this.aim(v.gain.gain, 0, tau);
    v.src.stop(v.until);
  }

  /** moves the sounds with the view and frees the finished ones */
  private place() {
    const t = this.ctx.currentTime;
    for (const v of this.voices) {
      if (!v.src) continue;
      if (t > v.until) {
        v.src.disconnect();
        v.src = null;
      } else if (!v.released && v.until - t > 0.3) this.aimVoice(v, 0.12);
    }
  }

  /** a convolver takes nothing but the rate of its context */
  private setEcho(street: AudioBuffer | undefined) {
    if (!street) return;
    const rate = this.ctx.sampleRate;
    const n = Math.floor(street.duration * rate);
    const buffer = this.ctx.createBuffer(2, n, rate);
    for (let c = 0; c < 2; c++) {
      const from = street.getChannelData(c);
      const to = buffer.getChannelData(c);
      for (let i = 0; i < n; i++) {
        const u = (i * street.sampleRate) / rate;
        const k = Math.floor(u);
        to[i] = from[k] + ((from[k + 1] ?? 0) - from[k]) * (u - k);
      }
    }
    this.echo.buffer = buffer;
  }

  // ---------------------------------------------------------------- beds

  private field(f: Field): { energy: number; pan: number } {
    listen(f, this.x, this.z, this.height, this.rx, this.rz, this.heard);
    return this.heard;
  }

  private layers(s: SoundScene) {
    const { near, height } = this;
    const far = 1 - near;
    const wet = s.weather === 'rain';
    const snow = s.weather === 'snow';
    const summer = s.season === 'summer';
    const winter = s.season === 'winter';
    const people = peopleAt(s.hour) * (wet ? 0.4 : snow ? 0.6 : 1) * (winter ? 0.75 : summer ? 1 : 0.9);
    const cars = carsAt(s.hour);

    if (!this.echo.buffer) this.setEcho(this.bank('street'));
    this.aim(this.bus.frequency, snow ? 3200 : s.weather === 'fog' ? 6500 : 18000, 1);
    this.aim(this.dry.gain, snow ? 0.8 : 1, 1);

    const t = this.clock;
    const gust = 0.72 + 0.2 * Math.sin(t * 0.23) + 0.14 * Math.sin(t * 0.61 + 1.3) + 0.08 * Math.sin(t * 1.27 + 4);
    const season = winter ? 1.15 : s.season === 'autumn' ? 1.25 : summer ? 0.8 : 1;
    const weather = snow ? 0.6 : s.weather === 'fog' ? 0.45 : wet ? 1.1 : 1;
    this.set(this.wind, (0.11 + 0.21 * smooth(25, 330, height)) * (1 - 0.15 * s.night) * gust * season * weather, 0.25 * Math.sin(t * 0.17), 700 + 1500 * gust, 0.8);
    this.set(this.hum, (0.1 + 0.15 * far) * (0.3 + 0.7 * cars));

    let f = this.field(this.places.crowd);
    let e = f.energy * people;
    let pan = f.pan * e;
    if (!wet && !snow && !winter) {
      f = this.field(this.places.gardens);
      const g = f.energy * guestsAt(s.hour) * 0.6;
      e += g;
      pan += f.pan * g;
    }
    // hushed lanes: the murmur falls faster than the number of people
    this.set(this.crowd, 0.62 * e ** 0.8 * (0.12 + 0.88 * near), e > 0 ? (pan / e) * 0.7 : 0, 900 + 5200 * near);

    f = this.field(this.places.traffic);
    this.set(this.traffic, 0.75 * Math.sqrt(f.energy) * cars * (0.3 + 0.7 * near) * (wet ? 1.25 : 1), f.pan * 0.8, 1200 + 5000 * near);

    f = this.field(this.places.water);
    // the basins are boarded up from late autumn on
    this.set(this.water, winter ? 0 : 0.5 * f.energy ** 0.75 * near, f.pan, 9000);

    const nightly = smooth(0.5, 0.9, s.night) * (wet || !summer ? 0 : 1);
    f = this.field(this.places.green);
    this.set(this.crickets, nightly ? 0.15 * f.energy ** 0.7 * nightly * near : 0, f.pan * 0.7);

    this.set(this.rain, wet ? 0.25 + 0.07 * far : 0, 0, 5000 + 6000 * near, 1);
    this.set(this.drops, wet ? 0.26 * near : 0, 0, 12000, 1);

    const [bx, bz] = this.places.busker;
    const plays = s.hour > 11 && s.hour < 19 && !wet && !snow && near > 0;
    this.set(this.busker, plays ? 0.42 * this.reach(bx, 1, bz, 11) * near : 0, this.side(bx, bz), 3800, 0.5);
    const [ox, oz] = this.places.opera;
    const performance = s.hour > 18.75 && s.hour < 22 && near > 0;
    // through the walls
    this.set(this.opera, performance ? 0.42 * this.reach(ox, 8, oz, 32) ** 1.3 * near : 0, this.side(ox, oz), 1100, 0.5);
  }

  private side(x: number, z: number): number {
    const [dx, dz] = [x - this.x, z - this.z];
    return ((dx * this.rx + dz * this.rz) / Math.sqrt(dx * dx + dz * dz + this.height ** 2)) * 0.8;
  }

  // ---------------------------------------------------------------- now and then

  private spot: [number, number] = [0, 0];
  /** puts a random place of a field into `spot`, likelier where it is louder from here */
  private pick(f: Field): boolean {
    const { data, ref } = f;
    const base = ref * ref + this.height ** 2;
    let sum = 0;
    for (let i = 0; i < data.length; i += 3) {
      const d2 = (data[i] - this.x) ** 2 + (data[i + 1] - this.z) ** 2;
      if (d2 > 48400) continue;
      const w = data[i + 2] / (base + d2);
      sum += w;
      if (this.R() * sum < w) {
        this.spot[0] = data[i] + (this.R() - 0.5) * 16;
        this.spot[1] = data[i + 1] + (this.R() - 0.5) * 16;
      }
    }
    return sum > 0;
  }

  private one(name: string): ClipName {
    return (name + Math.floor(this.R() * 3)) as ClipName;
  }

  private chance(s: SoundScene, dt: number) {
    const { R, near } = this;
    if (near <= 0 && s.season !== 'summer') return;
    const day = 1 - s.night;
    const dry = s.weather === 'clear' || s.weather === 'fog';
    const happens = (perSecond: number) => R() < perSecond * dt;
    const { green, crowd, gardens } = this.places;

    const trees = Math.sqrt(this.field(green).energy) * near;
    const singing = { spring: 1, summer: 0.7, autumn: 0.22, winter: 0.1 }[s.season] * (dry ? 1 : s.weather === 'rain' ? 0.15 : 0.3);
    const dawn = smooth(3.5, 5, s.hour) * (1 - smooth(7.5, 10, s.hour));
    const dusk = smooth(17.5, 19, s.hour) * (1 - smooth(20.5, 21.5, s.hour));
    if (singing && happens(trees * singing * Math.max(day, dawn) * (0.8 + 1.2 * dawn)) && this.pick(green)) {
      const r = R();
      const flute = s.season === 'spring' || s.season === 'summer' ? 0.2 + 0.4 * Math.max(dawn, dusk) : 0;
      const name = r < flute ? 'blackbird' : r < flute + 0.25 ? 'tit' : 'sparrow';
      this.start(this.one(name), this.spot[0], 7, this.spot[1], (name === 'blackbird' ? 0.24 : 0.17) * (0.5 + 0.5 * R()), 16, { wet: 0.3, rate: 0.94 + 0.12 * R() });
    }
    if (dry && happens(0.05 * near * day * (s.season === 'winter' ? 0.4 : 1)) && this.pick(crowd)) this.start(this.one('coo'), this.spot[0], 14, this.spot[1], 0.09, 16, { wet: 0.3 });
    if (s.season === 'winter' && happens(0.045 * day * near) && this.pick(green)) this.start(this.one('rook'), this.spot[0], 25, this.spot[1], 0.12 + 0.08 * R(), 30, { wet: 0.45, rate: 0.92 + 0.14 * R() });
    if (s.season === 'summer' && dry && happens(0.09 * day * (0.4 + dusk + 0.4 * dawn) * (1 - smooth(300, 420, this.height)))) {
      const a = R() * Math.PI * 2;
      const r = 30 + R() * 120;
      this.start(this.one('swift'), this.x + Math.cos(a) * r, 45, this.z + Math.sin(a) * r, 0.045, 70, { wet: 0.35, rate: 0.95 + 0.1 * R() });
    }

    const tables = this.field(gardens).energy * guestsAt(s.hour) * (dry && s.season !== 'winter' ? 1 : 0);
    if (happens(2.2 * tables * near) && this.pick(gardens)) this.start(this.one('clink'), this.spot[0], 1, this.spot[1], 0.05 + 0.07 * R(), 7, { wet: 0.15, rate: 0.9 + 0.25 * R() });

    // single footsteps show how quiet a lane is
    const people = this.field(crowd).energy * peopleAt(s.hour);
    const alone = near ** 2 * (1 - smooth(0.05, 0.4, people));
    if (this.walkSteps > 0) {
      this.walkAt -= dt;
      if (this.walkAt <= 0) {
        this.start(this.one('step'), this.walkX, 0, this.walkZ, 0.11 * (0.8 + 0.4 * R()), 8, { wet: s.weather === 'snow' ? 0.05 : 0.5, rate: s.weather === 'snow' ? 0.6 : 0.95 + 0.08 * R() });
        this.walkX += this.walkDx;
        this.walkZ += this.walkDz;
        this.walkSteps--;
        this.walkAt += 0.54;
      }
    } else if (happens(0.05 * alone)) {
      const a = R() * Math.PI * 2;
      this.walkSteps = 18 + Math.floor(R() * 14);
      this.walkAt = 0;
      this.walkDx = Math.cos(a) * 0.75;
      this.walkDz = Math.sin(a) * 0.75;
      this.walkX = this.x - this.walkDx * 14 + (R() - 0.5) * 16;
      this.walkZ = this.z - this.walkDz * 14 + (R() - 0.5) * 16;
    }
  }
  private walkSteps = 0;
  private walkAt = 0;
  private walkX = 0;
  private walkZ = 0;
  private walkDx = 0;
  private walkDz = 0;

  // ---------------------------------------------------------------- traffic

  private follow(s: SoundScene) {
    const { movers, near } = this;
    for (const m of movers) m.seen--;
    if (near > 0) {
      for (const o of s.sources) {
        const k = SOUND[o.kind];
        const loud = k.level * this.reach(o.x, 1, o.z, k.ref) * near;
        if (loud < 0.002) continue;
        let slot: Mover | null = null;
        let weakest: Mover | null = null;
        let count = 0;
        for (const m of movers) {
          if (m.id >= 0 && m.kind === o.kind) {
            if (m.id === o.id) {
              slot = m;
              break;
            }
            count++;
            if (!weakest || m.loud < weakest.loud) weakest = m;
          }
        }
        if (!slot && count >= k.most) {
          if (weakest!.loud * 1.6 > loud) continue;
          this.dismiss(weakest!);
          slot = weakest;
        }
        if (!slot) for (const m of movers) if (m.id < 0) slot = m;
        if (!slot) continue;
        if (slot.id !== o.id || slot.kind !== o.kind) {
          slot.id = o.id;
          slot.kind = o.kind;
          slot.owner = this.owners++;
          slot.stopped = o.speed < 0.3;
          slot.speed = o.speed;
          slot.stride[0] = this.R();
          slot.stride[1] = this.R();
        }
        slot.x = o.x;
        slot.z = o.z;
        slot.speed += (o.speed - slot.speed) * 0.4;
        slot.loud = loud;
        slot.seen = 2;
      }
    }
    for (const m of movers) {
      if (m.id < 0) continue;
      if (m.seen <= 0) this.dismiss(m);
      else this.drive(m);
    }
  }

  private disown(m: Mover) {
    if (m.voice && (!m.voice.src || m.voice.released || m.voice.owner !== m.owner)) m.voice = null;
    if (m.squeal && (!m.squeal.src || m.squeal.released || m.squeal.owner !== m.owner)) m.squeal = null;
  }

  private dismiss(m: Mover) {
    this.disown(m);
    if (m.voice) this.release(m.voice, 0.15);
    if (m.squeal) this.release(m.squeal, 0.1);
    m.id = -1;
    m.voice = m.squeal = null;
  }

  private drive(m: Mover) {
    this.disown(m);
    const { kind, speed } = m;
    const k = SOUND[kind];
    const pace = clamp(speed / (kind === 'fiaker' ? 3.5 : 11), 0, 1.4);
    const idle = { tram: 0.16, bus: 0.45, car: 0.12, fiaker: 0 }[kind];
    if (!m.voice) m.voice = this.start(k.clip, m.x, 1, m.z, 0, k.ref, { loop: true, rank: 2, wet: k.wet, owner: m.owner });
    if (m.voice) {
      Object.assign(m.voice, { x: m.x, z: m.z, level: k.level * this.near * (idle + (1 - idle) * Math.min(1, pace ** 0.8)) });
      const [from, by] = { tram: [0.42, 0.68], bus: [0.75, 0.5], car: [0.6, 0.5], fiaker: [0.7, 0.35] }[kind];
      this.aim(m.voice.src!.playbackRate, from + by * pace, 0.3);
    }
    if (kind === 'tram') {
      const { curves } = this.places;
      let bend = 0;
      if (speed > 1.2) for (let i = 0; i < curves.length; i += 3) if ((curves[i] - m.x) ** 2 + (curves[i + 1] - m.z) ** 2 < 144) bend = Math.max(bend, curves[i + 2]);
      const loud = bend * 18 * 0.075 * clamp(speed / 5, 0.3, 1) * this.near;
      if (loud > 0 && !m.squeal) m.squeal = this.start('squeal', m.x, 1, m.z, 0, 13, { loop: true, rank: 1, wet: 0.35, rate: 0.92 + 0.16 * this.R(), owner: m.owner });
      if (m.squeal) {
        Object.assign(m.squeal, { x: m.x, z: m.z, level: loud });
        if (loud === 0) {
          this.release(m.squeal, 0.35);
          m.squeal = null;
        }
      }
      if (m.stopped && speed > 0.6) {
        m.stopped = false;
        if (this.clock - m.rung > 25 && this.R() < 0.45) {
          m.rung = this.clock;
          this.start('gong', m.x, 2, m.z, 0.11 * this.near, 16, { wet: 0.25, rate: 0.96 + 0.08 * this.R() });
        }
      } else if (speed < 0.2) m.stopped = true;
    } else if (kind === 'fiaker' && speed < 0.2 && this.R() < 0.012 * TICK) this.start('snort', m.x, 1.6, m.z, 0.09 * this.near, 7, { wet: 0.2 });
  }

  /** hoofbeats of the two horses, in step with the speed */
  private trot(dt: number) {
    for (const m of this.movers) {
      if (m.id < 0 || m.kind !== 'fiaker' || m.speed < 0.25 || m.loud < 0.004) continue;
      const trot = m.speed > 2.5;
      const beats = trot ? 2 : 4;
      const length = trot ? 1.5 + 0.32 * m.speed : 1.1 + 0.35 * m.speed;
      for (let h = 0; h < 2; h++) {
        // the horses drift in and out of step
        const before = m.stride[h];
        const after = before + (dt * m.speed * (h ? 1.017 : 1)) / length;
        m.stride[h] = after % 1;
        if (Math.floor(after * beats) === Math.floor(before * beats)) continue;
        const beat = Math.floor(after * beats) % beats;
        const name = this.one(HOOVES[groundAt(this.places.ground, m.x, m.z) as 0 | 1 | 2]);
        const level = 0.5 * this.near * (0.75 + 0.35 * this.R()) * (beat % 2 ? 0.8 : 1);
        const rate = (h ? 1.06 : 0.97) * (0.96 + 0.08 * this.R());
        const late = this.R() * 0.012;
        this.start(name, m.x, 0, m.z, level, 8, { wet: 0.3, rate, delay: late });
        // in a trot two hooves land almost together
        if (trot && m.loud > 0.02) this.start(name, m.x, 0, m.z, level * 0.55, 8, { wet: 0.3, rate: rate * 1.08, delay: late + 0.016 + 0.014 * this.R() });
      }
    }
  }

  // ---------------------------------------------------------------- bells

  private watchClock(dt: number, hour: number) {
    const before = this.hour;
    this.hour = hour;
    if (before < 0 || dt <= 0) return;
    let step = hour - before;
    if (step < -12) step += 24;
    // set by hand rather than run
    if (step < 0 || step > 0.2) return;
    const fade = Math.exp(-dt / 8);
    this.ran = this.ran * fade + step;
    this.took = this.took * fade + dt;
    const quarter = Math.floor((before + step) * 4 + 1e-6);
    if (quarter === Math.floor(before * 4 + 1e-6) || this.clock < this.strikeBusy) return;
    this.sound(quarter % 4, Math.floor(quarter / 4) % 24, this.took / this.ran);
  }

  /** the bells of a quarter of an hour, where an hour lasts `secs` */
  private sound(quarter: number, hour: number, secs: number) {
    const now = this.today();
    if (quarter === 0 && hour === 0 && ((now.getMonth() === 11 && now.getDate() === 31) || (now.getMonth() === 0 && now.getDate() === 1))) {
      this.ringPummerin(10);
      return;
    }
    const late = hour >= 22 || hour < 6;
    const audible = this.places.churches
      .map((c) => ({ c, loud: this.reach(c.x, c.h * 0.8, c.z, 60 + c.h) }))
      .sort((a, b) => b.loud - a.loud);
    const beat = (c: Church) => 1.15 + 180 / c.hz;
    const soft = late ? 0.5 : 1;

    if (quarter !== 0) {
      if (secs < 180 || !audible.length) return;
      const { c } = audible[0];
      for (let i = 0; i < quarter; i++) this.ding(c, i * 1.7, 0.6 * soft);
      this.strikeBusy = this.clock + quarter * 1.7 + 4;
      return;
    }
    const count = ((hour + 11) % 12) + 1;
    // a fast clock leaves no time for twelve strokes at every hour
    if (secs < 12 && hour % 6 !== 0) return;
    let end = 0;
    audible.slice(0, secs < 90 ? 1 : late ? 2 : 4).forEach(({ c }, i) => {
      let at = i ? 1.3 + 2.9 * i + this.R() * 2 : 0;
      if (secs >= 180 && i === 0) {
        for (let q = 0; q < 4; q++) this.ding(c, q * 1.7, 0.5 * soft);
        at = 8.3;
      } else if (secs >= 180) at += 6;
      const strokes = clamp(Math.floor((secs * 0.15) / beat(c)), 1, count);
      for (let k = 0; k < strokes; k++) this.queue(c, 'bell', at + k * beat(c), c.hz / BELL_HZ, soft);
      end = Math.max(end, at + strokes * beat(c));
    });
    this.strikeBusy = this.clock + end;
  }

  /** quarter stroke on two small bells */
  private ding(c: Church, at: number, level: number) {
    this.queue(c, 'bell', at, (c.hz * 2) / BELL_HZ, level * 0.8);
    this.queue(c, 'bell', at + 0.62, (c.hz * 1.6818) / BELL_HZ, level * 0.75);
  }

  private queue(church: Church, clip: ClipName, after: number, rate: number, level: number) {
    // sound takes its time from a distant tower
    const [dx, dz] = [church.x - this.x, church.z - this.z];
    this.strikes.push({ at: this.clock + after + Math.sqrt(dx * dx + dz * dz + this.height ** 2) / 343, church, clip, rate, level });
  }

  private ringPummerin(strokes: number) {
    this.bank('pummerin');
    const dom = this.places.churches.find((c) => c.name === 'Stephansdom');
    if (!dom) return;
    // north tower; the interval of the clapper is a guess
    const tower: Church = { name: 'Pummerin', x: dom.x + 30, z: dom.z - 43, h: 60, hz: 0 };
    for (let i = 0; i < strokes; i++) this.queue(tower, 'pummerin', 0.3 + i * 2.7 + this.R() * 0.12, 1, 1.15);
    this.strikeBusy = this.clock + strokes * 2.7;
  }

  private strikeDue() {
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i];
      if (s.at > this.clock) continue;
      if (!this.bank(s.clip) && this.clock - s.at < 3) continue;
      this.strikes.splice(i, 1);
      const { x, z, h } = s.church;
      const owner = -1 - Math.round(x * 7 + z);
      // at most two strokes of a tower ring on, the third damps the first
      let older: Voice | null = null;
      let ringing = 0;
      for (const v of this.voices) {
        if (!v.src || v.released || v.owner !== owner) continue;
        ringing++;
        if (!older || v.until < older.until) older = v;
      }
      if (ringing > 1) this.release(older!, 0.25);
      this.start(s.clip, x, h * 0.8, z, 0.46 * s.level * (0.92 + 0.16 * this.R()), 60 + h, { wet: 0.22, rate: s.rate, rank: 3, owner });
    }
  }

  // ---------------------------------------------------------------- answers to a click

  play(kind: 'bell' | 'pigeons' | 'door' | 'fiaker' | 'tram', x: number, z: number): void {
    if (kind === 'bell') {
      let best: Church | null = null;
      for (const c of this.places.churches) if (!best || Math.hypot(c.x - x, c.z - z) < Math.hypot(best.x - x, best.z - z)) best = c;
      // clicked again while it rings
      if (!best || this.strikes.length) return;
      if (best.name === 'Stephansdom') this.ringPummerin(3);
      else for (let i = 0; i < 2; i++) this.queue(best, 'bell', 0.05 + i * (1.15 + 180 / best.hz), best.hz / BELL_HZ, 1);
      return;
    }
    // a click is heard from any height
    const ref = Math.max(12, this.height * 0.7);
    if (kind === 'pigeons') this.start('wings', x, 3, z, 0.26, ref, { rank: 4, wet: 0.25 });
    else if (kind === 'door') this.start('door', x, 1, z, 0.2, ref, { rank: 4, wet: 0.2 });
    else if (kind === 'fiaker') this.start('snort', x, 1.6, z, 0.28, ref, { rank: 4, wet: 0.2 });
    else this.start('gong', x, 2, z, 0.22, ref, { rank: 4, wet: 0.25 });
  }
}
