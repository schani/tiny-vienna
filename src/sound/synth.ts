// Every sound of the map, computed as samples. Runs in a worker, or on the page where workers fail.

export interface Clip {
  rate: number;
  channels: Float32Array[];
}

const TAU = Math.PI * 2;

export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- filters

type Shape = 'low' | 'high' | 'band';

class Biquad {
  private b0 = 0;
  private b1 = 0;
  private b2 = 0;
  private a1 = 0;
  private a2 = 0;
  private z1 = 0;
  private z2 = 0;
  constructor(private shape: Shape, f: number, q: number, private rate: number) {
    this.tune(f, q);
  }
  tune(f: number, q: number): this {
    const w = (TAU * Math.min(f, this.rate * 0.45)) / this.rate;
    const c = Math.cos(w);
    const al = Math.sin(w) / (2 * q);
    const n = 1 / (1 + al);
    if (this.shape === 'band') {
      this.b0 = al * n;
      this.b1 = 0;
      this.b2 = -al * n;
    } else {
      const k = this.shape === 'low' ? 1 - c : 1 + c;
      this.b0 = this.b2 = (k / 2) * n;
      this.b1 = this.shape === 'low' ? k * n : -k * n;
    }
    this.a1 = -2 * c * n;
    this.a2 = (1 - al) * n;
    return this;
  }
  run(x: number): number {
    const y = this.b0 * x + this.z1;
    this.z1 = this.b1 * x - this.a1 * y + this.z2;
    this.z2 = this.b2 * x - this.a2 * y;
    return y;
  }
}

/** white noise with -3 dB per octave (Paul Kellet's filter) */
function pinkNoise(R: () => number): () => number {
  let a = 0, b = 0, c = 0;
  return () => {
    const w = R() * 2 - 1;
    a = 0.99765 * a + w * 0.099046;
    b = 0.963 * b + w * 0.2965164;
    c = 0.57 * c + w * 1.0526913;
    return (a + b + c + w * 0.1848) * 0.25;
  };
}

// ---------------------------------------------------------------- building blocks

/** a stretch of steady noise whose end runs on into its beginning */
function seamless(rate: number, secs: number, next: (i: number) => number): Float32Array {
  const n = Math.round(rate * secs);
  const f = Math.round(rate * Math.min(1, secs / 4));
  const out = new Float32Array(n);
  const warm = rate >> 2;
  for (let i = -warm; i < n + f; i++) {
    const v = next(i);
    if (i < 0) continue;
    if (i < f) out[i] = v * Math.sin((i / f) * (Math.PI / 2));
    else if (i < n) out[i] = v;
    else out[i - n] += v * Math.cos(((i - n) / f) * (Math.PI / 2));
  }
  return out;
}

/** sine wave of whole cycles per loop, 0..1 */
const swell = (i: number, n: number, cycles: number, phase = 0) => 0.5 + 0.5 * Math.sin(TAU * ((i / n) * cycles + phase));

/** adds a decaying sine; long buffers wrap, so tails run on into the beginning of a loop */
function ping(out: Float32Array, rate: number, at: number, hz: number, amp: number, t60: number, attack = 0.0015, bend = 0, phase = 0) {
  if (hz > rate * 0.45) return;
  const n = Math.min(Math.round(rate * t60 * 1.15), out.length);
  const start = Math.round(at * rate);
  const decay = Math.exp(-6.9078 / (t60 * rate));
  const rise = Math.max(1, attack * rate);
  let env = amp;
  let ph = phase * TAU;
  const w = (TAU * hz) / rate;
  for (let i = 0; i < n; i++) {
    out[(start + i) % out.length] += Math.sin(ph) * env * Math.min(1, i / rise) * Math.min(1, (n - i) / rise / 4);
    env *= decay;
    ph += bend ? w * (1 + (bend * i) / n) : w;
  }
}

/** adds a burst of filtered noise */
function puff(out: Float32Array, rate: number, at: number, len: number, amp: number, filter: Biquad, R: () => number, attack = 0.002) {
  const start = Math.round(at * rate);
  const n = Math.round(len * rate);
  const rise = Math.max(1, attack * rate);
  for (let i = 0; i < n; i++) {
    const env = Math.min(1, i / rise) * Math.exp((-5 * i) / n) * (1 - i / n);
    out[(start + i) % out.length] += filter.run(R() * 2 - 1) * env * amp;
  }
}

function level(channels: Float32Array[], how: 'rms' | 'peak', to: number): Float32Array[] {
  let v = 0;
  for (const c of channels) for (const x of c) v = how === 'peak' ? Math.max(v, Math.abs(x)) : v + x * x;
  if (how === 'rms') v = Math.sqrt(v / (channels.length * channels[0].length));
  const k = v > 0 ? to / v : 0;
  for (const c of channels) for (let i = 0; i < c.length; i++) c[i] *= k;
  return channels;
}

/** loops come at the same average level, single sounds at the same peak */
const loop = (rate: number, ...channels: Float32Array[]): Clip => ({ rate, channels: level(channels, 'rms', 0.1) });
const shot = (rate: number, ...channels: Float32Array[]): Clip => ({ rate, channels: level(channels, 'peak', 0.8) });
const stereo = (make: (side: number) => Float32Array) => [make(0), make(1)];

// ---------------------------------------------------------------- beds

function wind(): Clip {
  const rate = 16000;
  const secs = 17;
  const n = rate * secs;
  return loop(rate, ...stereo((s) => {
    const noise = pinkNoise(rng(11 + s));
    const low = new Biquad('band', 300, 0.5, rate);
    const high = new Biquad('band', 760, 1.4, rate);
    return seamless(rate, secs, (i) => {
      const x = noise();
      if ((i & 63) === 0) high.tune(620 + 360 * swell(i, n, 3, s * 0.2), 1.6);
      return low.run(x) * (0.7 + 0.3 * swell(i, n, 2, s * 0.15)) + high.run(x) * 0.7 * swell(i, n, 5, 0.3 + s * 0.2) ** 2;
    });
  }));
}

function hum(): Clip {
  const rate = 8000;
  return loop(rate, ...stereo((s) => {
    const noise = pinkNoise(rng(21 + s));
    const [a, b, c] = [new Biquad('low', 190, 0.6, rate), new Biquad('low', 320, 0.6, rate), new Biquad('high', 55, 0.7, rate)];
    return seamless(rate, 13, () => c.run(b.run(a.run(noise()))));
  }));
}

function traffic(): Clip {
  const rate = 16000;
  const secs = 19;
  const n = rate * secs;
  return loop(rate, ...stereo((s) => {
    const noise = pinkNoise(rng(31 + s));
    const low = new Biquad('low', 260, 0.6, rate);
    const tyres = new Biquad('band', 700, 0.7, rate);
    return seamless(rate, secs, (i) => {
      const x = noise();
      const pass = swell(i, n, 3, s * 0.35) * swell(i, n, 5, 0.4 + s * 0.3) * 1.6;
      return low.run(x) * (0.75 + 0.25 * swell(i, n, 2, s * 0.5)) + tyres.run(x) * (0.25 + pass);
    });
  }));
}

// first three formants of a, e, i, o, u and a neutral vowel
const VOWELS = [[740, 1250, 2500], [500, 1750, 2450], [310, 2050, 2800], [480, 900, 2400], [340, 780, 2250], [510, 1400, 2400]];

/** many people talking at once, no words */
function murmur(): Clip {
  const rate = 24000;
  const secs = 15;
  const n = rate * secs;
  const out = [new Float32Array(n), new Float32Array(n)];
  for (let v = 0; v < 20; v++) {
    const R = rng(400 + v);
    const deep = v % 2 === 0;
    const pitch = deep ? 95 + R() * 45 : 175 + R() * 65;
    const size = deep ? 1 : 1.15;
    const amp = 0.35 + 0.65 * R() ** 2;
    const pan = R();
    const [gl, gr] = [Math.cos((pan * Math.PI) / 2) * amp, Math.sin((pan * Math.PI) / 2) * amp];
    const f = [0, 1, 2].map((k) => new Biquad('band', 500 + k * 900, [5, 8, 9][k], rate));
    const air = new Biquad('low', 1500 + R() * 1800, 0.6, rate);
    const hiss = new Biquad('band', 3800, 1.2, rate);
    const cur = [500, 1400, 2400];
    let t = R() * secs;
    const end = t + secs - 0.6;
    let ph = 0;
    let last = 0;
    while (t < end) {
      const syllables = 4 + Math.floor(R() * 12);
      const tune = pitch * (0.92 + R() * 0.2);
      for (let k = 0; k < syllables && t < end; k++) {
        const len = 0.11 + R() * 0.13 + (k === syllables - 1 ? 0.1 : 0);
        const goal = VOWELS[Math.floor(R() * VOWELS.length)];
        const f0 = tune * (1.12 - (0.22 * k) / syllables) * (0.95 + R() * 0.12);
        const stress = 0.5 + R() * 0.5;
        const consonant = R() < 0.35 ? 0.25 : 0;
        const m = Math.floor(len * rate);
        const start = Math.floor(t * rate);
        for (let i = 0; i < m; i++) {
          const u = i / m;
          if ((i & 31) === 0) for (let q = 0; q < 3; q++) f[q].tune((cur[q] += (goal[q] * size - cur[q]) * 0.06), [5, 8, 9][q]);
          ph += (f0 * (1 + 0.04 * Math.sin(u * 3))) / rate;
          if (ph >= 1) ph -= 1;
          const glottis = ph < 0.4 ? 0.5 - 0.5 * Math.cos((Math.PI * ph) / 0.4) : ph < 0.56 ? Math.cos((Math.PI * (ph - 0.4)) / 0.32) : 0;
          const env = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.8 * stress;
          // lips radiate high tones better
          const x = (glottis - 0.95 * last) * env;
          last = glottis;
          const y = f[0].run(x) + f[1].run(x) * 0.9 + f[2].run(x) * 0.7 + (consonant && u < 0.3 ? hiss.run(R() - 0.5) * 0.15 * consonant * Math.sin((u / 0.3) * Math.PI) : 0);
          const w = air.run(y);
          const j = (start + i) % n;
          out[0][j] += w * gl;
          out[1][j] += w * gr;
        }
        t += len * 0.96;
      }
      t += 0.25 + R() * R() * 3;
    }
  }
  return loop(rate, ...out);
}

function fountain(): Clip {
  const rate = 32000;
  const secs = 9;
  return loop(rate, ...stereo((s) => {
    const R = rng(51 + s);
    const [hp, lp] = [new Biquad('high', 700, 0.6, rate), new Biquad('low', 3800, 0.5, rate)];
    const n = rate * secs;
    const out = seamless(rate, secs, (i) => lp.run(hp.run(R() * 2 - 1)) * (0.2 + 0.05 * swell(i, n, 7, s * 0.3)));
    // bubbles ring at a pitch that rises as they close
    for (let k = 0; k < secs * 170; k++) {
      const hz = 420 * 2 ** (R() * 2.7);
      ping(out, rate, R() * secs, hz, 0.35 * R() ** 3 + 0.03, 0.012 + (R() * 24) / hz, 0.002, 0.25 * R(), R());
    }
    return out;
  }));
}

/** rain over the whole town */
function rain(): Clip {
  const rate = 24000;
  const secs = 11;
  return loop(rate, ...stereo((s) => {
    const R = rng(61 + s);
    const [hp, lp] = [new Biquad('high', 500, 0.5, rate), new Biquad('low', 2900, 0.5, rate)];
    const n = rate * secs;
    return seamless(rate, secs, (i) => lp.run(hp.run(R() * 2 - 1)) * (0.85 + 0.15 * swell(i, n, 4, s * 0.3)));
  }));
}

/** drops on sheet metal, sills and gutters nearby */
function drops(): Clip {
  const rate = 32000;
  const secs = 13;
  return loop(rate, ...stereo((s) => {
    const R = rng(71 + s);
    const out = new Float32Array(rate * secs);
    const tick = new Biquad('band', 3000, 1, rate);
    for (let k = 0; k < secs * 130; k++) {
      tick.tune(1300 + R() * 3600, 1.6);
      puff(out, rate, R() * secs, 0.004 + R() * 0.008, 0.15 + 0.7 * R() ** 4, tick, R, 0.0008);
    }
    for (let k = 0; k < secs * 9; k++) ping(out, rate, R() * secs, 500 * 2 ** (R() * 1.8), 0.05 + 0.13 * R() ** 2, 0.05 + R() * 0.05, 0.001, 0.12);
    return out;
  }));
}

function crickets(): Clip {
  const rate = 24000;
  const secs = 12;
  const out = [new Float32Array(rate * secs), new Float32Array(rate * secs)];
  for (let v = 0; v < 7; v++) {
    const R = rng(81 + v);
    const hz = 3700 + R() * 900;
    const amp = 0.2 + 0.8 * R() ** 2;
    const pan = R();
    // a whole number of chirps per loop keeps the rhythm over the seam
    const chirps = Math.round(secs * (1.7 + R() * 1.1));
    const rest = R();
    for (let c = 0; c < chirps; c++) {
      if (R() < 0.12) continue;
      for (let p = 0; p < 4; p++) {
        const start = Math.round((((c + rest) / chirps) * secs + p * 0.031) * rate);
        const m = Math.round(0.019 * rate);
        for (let i = 0; i < m; i++) {
          const y = Math.sin((TAU * hz * i) / rate) * Math.sin((Math.PI * i) / m) ** 2 * amp * (0.6 + p * 0.13);
          const j = (start + i) % out[0].length;
          out[0][j] += y * Math.cos((pan * Math.PI) / 2);
          out[1][j] += y * Math.sin((pan * Math.PI) / 2);
        }
      }
    }
  }
  return loop(rate, ...out);
}

// ---------------------------------------------------------------- bells

/** ratio to the strike note, loudness, seconds to -60 dB, beat between the two halves of the ring in Hz */
type Partial = [number, number, number, number];

function bell(rate: number, secs: number, hz: number, partials: Partial[], seed: number, clapper: number): Clip {
  const out = new Float32Array(Math.round(rate * secs));
  const R = rng(seed);
  for (const [ratio, amp, t60, beat] of partials) {
    const soft = ratio < 1.1 ? 0.012 : 0.002;
    const phase = R();
    ping(out, rate, 0, ratio * hz - beat / 2, amp * 0.6, t60, soft, 0, phase);
    ping(out, rate, 0, ratio * hz + beat / 2, amp * 0.4, t60 * 0.93, soft, 0, phase);
  }
  puff(out, rate, 0, 0.03, clapper, new Biquad('band', Math.min(hz * 7, 3800), 0.8, rate), R, 0.001);
  // clears the last trace so that the clip ends on silence
  const tail = Math.round(rate * 0.4);
  for (let i = 0; i < tail; i++) out[out.length - 1 - i] *= i / tail;
  return shot(rate, out);
}

/** strike note of the clip 'bell'; other pitches play it faster or slower */
export const BELL_HZ = 330;

// Minor-third church bell: hum, prime, tierce, quint, nominal and the partials above it.
const churchBell = () =>
  bell(24000, 9, BELL_HZ, [
    [0.5, 0.55, 8.5, 0.35], [1, 0.75, 5, 0.6], [1.19, 0.8, 5.5, 0.8], [1.5, 0.22, 2.6, 1], [2, 1, 3.4, 1.1],
    [2.51, 0.3, 1.7, 1.3], [2.66, 0.25, 1.5, 0], [3.01, 0.5, 1.6, 1.7], [4.17, 0.34, 1, 2], [5.43, 0.2, 0.6, 0], [6.8, 0.1, 0.4, 0],
  ], 5, 0.5);

/**
 * Pummerin of 1951: published strike note c0 +4/16 at a1 = 435 Hz (German octave names; C3, 131.2 Hz).
 * The partials are assumed: ratios of a minor-third bell with the hum an octave below (66 Hz), and guessed decays.
 */
export const PUMMERIN_HZ = 131.2;
const pummerin = () =>
  bell(16000, 22, PUMMERIN_HZ, [
    [0.5, 0.95, 22, 0.18], [1, 0.8, 13, 0.3], [1.19, 0.8, 14, 0.36], [1.5, 0.3, 7, 0.4], [2, 1, 9, 0.5],
    [2.51, 0.35, 4.5, 0.7], [2.67, 0.3, 4, 0], [3.01, 0.55, 4, 0.9], [4.18, 0.4, 2.6, 1.1], [5.44, 0.26, 1.6, 0], [6.81, 0.16, 1, 0], [8.3, 0.1, 0.7, 0],
  ], 6, 0.6);

/** foot gong of a tram, struck twice */
function gong(): Clip {
  const rate = 32000;
  const out = new Float32Array(rate * 1.6);
  for (const [at, amp] of [[0, 1], [0.21, 0.8]]) {
    for (const [hz, a, t] of [[1180, 0.8, 0.9], [1196, 0.4, 0.8], [2470, 0.5, 0.5], [3890, 0.3, 0.3], [5350, 0.12, 0.15]]) ping(out, rate, at, hz, a * amp, t);
  }
  return shot(rate, out);
}

// ---------------------------------------------------------------- street

/** a horseshoe on granite setts, on asphalt, or on earth */
function hoof(ground: number, k: number): Clip {
  const rate = 32000;
  const R = rng(900 + ground * 10 + k);
  const out = new Float32Array(Math.round(rate * 0.2));
  const v = 0.9 + R() * 0.22;
  if (ground === 1) {
    ping(out, rate, 0, 1020 * v, 0.9, 0.06, 0.001, -0.1);
    ping(out, rate, 0, 1690 * v, 0.55, 0.04);
    ping(out, rate, 0.001, 2750 * v, 0.25, 0.025);
    ping(out, rate, 0, 190 * v, 0.4, 0.07, 0.003);
    puff(out, rate, 0, 0.012, 0.8, new Biquad('band', 3000, 0.9, rate), R, 0.0005);
    puff(out, rate, 0.028 + R() * 0.012, 0.03, 0.18, new Biquad('band', 2100, 1, rate), R);
  } else if (ground === 0) {
    ping(out, rate, 0, 640 * v, 0.9, 0.05, 0.0015, -0.15);
    ping(out, rate, 0, 1150 * v, 0.35, 0.03);
    ping(out, rate, 0, 160 * v, 0.35, 0.08, 0.003);
    puff(out, rate, 0, 0.014, 0.5, new Biquad('band', 1700, 0.8, rate), R, 0.001);
  } else {
    ping(out, rate, 0, 105 * v, 1, 0.1, 0.005, -0.2);
    puff(out, rate, 0, 0.08, 1.6, new Biquad('low', 520, 0.6, rate), R, 0.006);
  }
  return shot(rate, out);
}

/** iron-shod wheels and springs */
function cart(): Clip {
  const rate = 16000;
  const R = rng(120);
  const noise = pinkNoise(rng(121));
  const [a, b] = [new Biquad('band', 210, 0.8, rate), new Biquad('band', 900, 1.1, rate)];
  const out = seamless(rate, 5, () => {
    const x = noise();
    return a.run(x) + b.run(x) * 0.25;
  });
  const knock = new Biquad('band', 520, 1.5, rate);
  for (let k = 0; k < 42; k++) puff(out, rate, R() * 5, 0.03 + R() * 0.03, 0.15 + R() * 0.4, knock, R);
  return loop(rate, out);
}

function tram(): Clip {
  const rate = 24000;
  const secs = 4;
  const n = rate * secs;
  const noise = pinkNoise(rng(131));
  const [low, wheel] = [new Biquad('band', 120, 0.7, rate), new Biquad('band', 620, 0.8, rate)];
  const out = seamless(rate, secs, () => {
    const x = noise();
    return low.run(x) * 1.2 + wheel.run(x) * 0.45;
  });
  // whole hertz fit the loop; playing it faster raises the whine with the speed
  for (const [hz, amp, wob] of [[148, 0.09, 3], [296, 0.075, 5], [444, 0.035, 2], [661, 0.028, 7], [1322, 0.008, 3]]) {
    for (let i = 0; i < n; i++) out[i] += Math.sin((TAU * hz * i) / rate) * amp * (0.75 + 0.25 * swell(i, n, wob, hz / 1000));
  }
  return loop(rate, out);
}

/** flange against rail */
function squeal(): Clip {
  const rate = 24000;
  const secs = 5;
  const n = rate * secs;
  const out = new Float32Array(n);
  const R = rng(141);
  for (const [hz, amp] of [[1870, 1], [2640, 0.45], [3930, 0.3], [5210, 0.12]]) {
    const [p1, p2, c1, c2] = [R(), R(), 2 + Math.floor(R() * 3), 6 + Math.floor(R() * 6)];
    for (let i = 0; i < n; i++) {
      // sines of whole cycles per loop leave the phase where it started
      const wander = 5 * Math.sin(TAU * ((i / n) * c1 + p1)) + 0.9 * Math.sin(TAU * ((i / n) * c2 * 5 + p2));
      out[i] += Math.sin((TAU * hz * i) / rate + wander) * amp * swell(i, n, c1, p2) * (0.4 + 0.6 * swell(i, n, c2, p1));
    }
  }
  const [grit, noise] = [new Biquad('band', 3000, 1.2, rate), rng(142)];
  const rough = seamless(rate, secs, () => grit.run(noise() * 2 - 1));
  for (let i = 0; i < n; i++) out[i] += rough[i] * 0.5;
  return loop(rate, out);
}

function engine(rate: number, seed: number, tone: number, tones: number[], tyre: number): Clip {
  const secs = 4;
  const n = rate * secs;
  const noise = pinkNoise(rng(seed));
  const [road, low] = [new Biquad('band', tyre, 0.6, rate), new Biquad('low', 180, 0.7, rate)];
  const out = seamless(rate, secs, () => {
    const x = noise();
    return road.run(x) * 1.2 + low.run(x) * 0.6;
  });
  tones.forEach((amp, k) => {
    for (let i = 0; i < n; i++) out[i] += Math.sin((TAU * tone * (k + 1) * i) / rate + k) * amp * (0.8 + 0.2 * swell(i, n, 5 + k));
  });
  return loop(rate, out);
}

const car = () => engine(16000, 151, 43, [0.05, 0.07, 0.03, 0.02], 850);
const bus = () => engine(16000, 161, 29, [0.06, 0.11, 0.1, 0.06, 0.05, 0.03], 520);

function step(k: number): Clip {
  const rate = 24000;
  const R = rng(170 + k);
  const out = new Float32Array(Math.round(rate * 0.22));
  const v = 0.85 + R() * 0.3;
  ping(out, rate, 0, 420 * v, 0.6, 0.04, 0.001, -0.2);
  ping(out, rate, 0, 1500 * v, 0.2, 0.02);
  puff(out, rate, 0, 0.02, 0.8, new Biquad('band', 1600 * v, 0.9, rate), R, 0.001);
  puff(out, rate, 0.075, 0.05, 0.3, new Biquad('band', 1000, 0.8, rate), R, 0.008);
  return shot(rate, out);
}

/** cup, spoon or glass on a café table */
function clink(k: number): Clip {
  const rate = 32000;
  const R = rng(180 + k);
  const out = new Float32Array(Math.round(rate * 0.7));
  const hz = [2350, 3100, 1900, 2750][k % 4];
  const times = k % 2 ? [0, 0.09] : [0];
  for (const at of times) for (const [r, a, t] of [[1, 0.7, 0.28], [1.51, 0.35, 0.2], [2.37, 0.4, 0.14], [3.3, 0.15, 0.07]]) ping(out, rate, at, hz * r * (0.99 + R() * 0.02), a * (at ? 0.6 : 1), t);
  return shot(rate, out);
}

/** latch, wooden leaf, and the little bell above it */
function door(): Clip {
  const rate = 32000;
  const R = rng(190);
  const out = new Float32Array(rate * 2);
  ping(out, rate, 0, 1300, 0.25, 0.03);
  puff(out, rate, 0, 0.012, 0.6, new Biquad('band', 2600, 1.2, rate), R, 0.0005);
  for (const at of [0.2, 0.34, 0.5, 0.72]) {
    for (const [hz, a, t] of [[2093, 0.32, 0.9], [3490, 0.2, 0.5], [5600, 0.12, 0.3]]) ping(out, rate, at + R() * 0.02, hz * (1 + R() * 0.004), a * (1.1 - at), t);
  }
  ping(out, rate, 0.95, 92, 0.9, 0.16, 0.004, -0.2);
  ping(out, rate, 0.95, 235, 0.45, 0.09, 0.002, -0.1);
  puff(out, rate, 0.95, 0.07, 0.9, new Biquad('low', 700, 0.7, rate), R, 0.003);
  return shot(rate, out);
}

/** a horse blowing through its nostrils, and the harness bells */
function snort(): Clip {
  const rate = 24000;
  const R = rng(200);
  const n = Math.round(rate * 1.5);
  const out = new Float32Array(n);
  const [a, b] = [new Biquad('band', 520, 1, rate), new Biquad('band', 1500, 0.8, rate)];
  for (let i = 0; i < rate * 0.75; i++) {
    const t = i / rate;
    const lips = 0.35 + 0.65 * Math.max(0, Math.sin(TAU * (31 * t - 9 * t * t)));
    const x = R() * 2 - 1;
    out[i] = (a.run(x) + b.run(x) * 0.5) * lips * Math.min(1, t / 0.05) * Math.exp(-3.2 * t) * Math.min(1, (0.75 - t) / 0.1) * 0.9;
  }
  for (let k = 0; k < 9; k++) ping(out, rate, 0.55 + k * 0.06 + R() * 0.03, 3300 * (1 + R() * 0.35), 0.05 + R() * 0.06, 0.25);
  return shot(rate, out);
}

/** pigeons taking off */
function wings(): Clip {
  const rate = 24000;
  const R = rng(210);
  const out = [new Float32Array(rate * 2.6), new Float32Array(rate * 2.6)];
  for (let bird = 0; bird < 6; bird++) {
    const f = new Biquad('band', 700 + R() * 700, 0.8, rate);
    const pan = 0.15 + 0.7 * R();
    const start = R() * 0.45;
    const beat = 0.085 + R() * 0.025;
    for (let k = 0; k < 14; k++) {
      const at = start + k * beat * (1 + k * 0.012);
      const amp = Math.exp(-k * 0.2) * (0.6 + R() * 0.4);
      puff(out[0], rate, at, 0.055, amp * Math.cos((pan * Math.PI) / 2), f, R, 0.012);
      puff(out[1], rate, at, 0.055, amp * Math.sin((pan * Math.PI) / 2), f, R, 0.012);
    }
  }
  return shot(rate, ...out);
}

// ---------------------------------------------------------------- birds

/** adds a whistled note gliding through the given pitches */
function whistle(out: Float32Array, rate: number, at: number, len: number, amp: number, pitches: number[], buzz = 0, buzzHz = 90) {
  const n = Math.round(len * rate);
  const start = Math.round(at * rate);
  let ph = 0;
  for (let i = 0; i < n && start + i < out.length; i++) {
    const u = (i / n) * (pitches.length - 1);
    const k = Math.min(pitches.length - 2, Math.floor(u));
    const s = (u - k) ** 2 * (3 - 2 * (u - k));
    ph += (TAU * (pitches[k] + (pitches[k + 1] - pitches[k]) * s)) / rate;
    const trill = buzz ? 1 - buzz * (0.5 + 0.5 * Math.sin((TAU * buzzHz * i) / rate)) : 1;
    out[start + i] += (Math.sin(ph) + 0.12 * Math.sin(2 * ph)) * Math.sin((Math.PI * i) / n) ** 0.7 * amp * trill;
  }
}

const BIRD_RATE = 32000;

function sparrow(k: number): Clip {
  const R = rng(300 + k);
  const out = new Float32Array(BIRD_RATE * 1.9);
  let t = 0;
  for (let i = 0; i < 3 + k; i++) {
    const hz = 3000 + R() * 900;
    whistle(out, BIRD_RATE, t, 0.09 + R() * 0.06, 0.5 + R() * 0.4, [hz, hz * 1.3, hz * 0.85, hz * 1.05], 0.5, 150 + R() * 60);
    t += 0.2 + R() * 0.22;
  }
  return shot(BIRD_RATE, out);
}

/** great tit: two notes, over and over */
function tit(k: number): Clip {
  const out = new Float32Array(BIRD_RATE * 2.2);
  const [hi, lo] = [[4350, 3300], [4700, 3650], [4100, 3450]][k];
  for (let i = 0; i < 4 + k; i++) {
    whistle(out, BIRD_RATE, i * 0.36, 0.1, 0.7, [hi, hi * 1.02, hi * 0.98]);
    whistle(out, BIRD_RATE, i * 0.36 + 0.15, 0.15, 0.8, [lo, lo * 1.01, lo]);
  }
  return shot(BIRD_RATE, out);
}

/** blackbird: slow fluted notes, then a thin twitter */
function blackbird(k: number): Clip {
  const R = rng(330 + k);
  const out = new Float32Array(BIRD_RATE * 2.8);
  let t = 0;
  const scale = [1570, 1760, 1980, 2090, 2350, 2640];
  for (let i = 0; i < 4 + (k % 2); i++) {
    const a = scale[Math.floor(R() * scale.length)];
    const b = scale[Math.floor(R() * scale.length)];
    const len = 0.16 + R() * 0.22;
    whistle(out, BIRD_RATE, t, len, 0.75 + R() * 0.25, R() < 0.5 ? [a, a * 1.01, b] : [a, b, b * 0.99, a]);
    t += len + 0.03 + R() * 0.06;
  }
  for (let i = 0; i < 5; i++) {
    const hz = 4200 + R() * 1700;
    whistle(out, BIRD_RATE, t, 0.05, 0.22, [hz, hz * 1.2, hz * 0.8], 0.4, 210);
    t += 0.07;
  }
  return shot(BIRD_RATE, out);
}

/** swifts racing round the towers */
function swift(k: number): Clip {
  const R = rng(350 + k);
  const out = new Float32Array(BIRD_RATE * 1.5);
  for (let i = 0; i < 3; i++) {
    const hz = 5300 + R() * 700;
    whistle(out, BIRD_RATE, R() * 0.7, 0.5 + R() * 0.25, 0.3 + R() * 0.5, [hz * 0.96, hz, hz, hz * 0.9], 0.55, 95 + R() * 30);
  }
  return shot(BIRD_RATE, out);
}

/** rooks winter in Vienna by the thousand */
function rook(k: number): Clip {
  const rate = 24000;
  const R = rng(360 + k);
  const out = new Float32Array(rate * 1.6);
  for (let c = 0; c < 1 + (k % 3); c++) {
    const f = [new Biquad('band', 1150, 4, rate), new Biquad('band', 1750, 5, rate), new Biquad('band', 3100, 5, rate)];
    const len = 0.26 + R() * 0.1;
    const hz = 250 + R() * 40;
    let ph = 0;
    for (let i = 0; i < len * rate; i++) {
      const u = i / (len * rate);
      ph = (ph + (hz * (1.05 - 0.2 * u) * (1 + 0.05 * (R() - 0.5))) / rate) % 1;
      const x = (ph < 0.25 ? 1 : -0.33) + (R() - 0.5) * 0.9;
      out[Math.round(c * 0.5 * rate) + i] += (f[0].run(x) + f[1].run(x) * 0.7 + f[2].run(x) * 0.25) * Math.sin(Math.PI * u) ** 0.6;
    }
  }
  return shot(rate, out);
}

function coo(k: number): Clip {
  const rate = 16000;
  const out = new Float32Array(rate * 2.4);
  const hz = 330 + k * 35;
  let t = 0;
  for (const [len, a, b] of [[0.22, 1, 1.08], [0.62, 1.12, 1], [0.3, 0.96, 0.9], [0.24, 1, 1.05], [0.5, 1.1, 0.98]]) {
    whistle(out, rate, t, len, 0.8, [hz * a * 0.97, hz * a, hz * b], 0.35, 24);
    t += len + 0.05;
  }
  return shot(rate, out);
}

// ---------------------------------------------------------------- music

const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** adds one held note of a reed or bowed string; harmonics stay below 5 kHz so nothing folds back */
function reed(out: Float32Array, rate: number, at: number, len: number, midi: number, amp: number, o: { detune: number; tilt: number; attack: number; release: number; vibrato: number }) {
  const n = Math.round((len + o.release) * rate);
  const start = Math.round(at * rate);
  for (const side of [-1, 1]) {
    const hz = hertz(midi) * 2 ** ((side * o.detune) / 1200);
    const count = Math.min(12, Math.floor(Math.min(5000, rate * 0.42) / hz));
    let ph = side * 0.1 + midi * 0.37;
    for (let i = 0; i < n; i++) {
      const t = i / rate;
      ph += (hz * (1 + o.vibrato * Math.min(1, t * 2) * Math.sin(TAU * 5.4 * t + side))) / rate;
      const env = Math.min(1, t / o.attack) * (t > len ? Math.max(0, 1 - (t - len) / o.release) ** 2 : 1);
      // sum of harmonics by the Chebyshev recurrence
      const c = 2 * Math.cos(TAU * ph);
      let [s0, s1, y] = [0, Math.sin(TAU * ph), 0];
      for (let h = 1; h <= count; h++) {
        y += s1 / h ** o.tilt;
        [s0, s1] = [s1, c * s1 - s0];
      }
      out[(start + i) % out.length] += y * env * amp;
    }
  }
}

type Note = [bar: number, beat: number, beats: number, midi: number];

/** melody written as "pitch:beats", '-' for a rest */
function tune(text: string, up = 0): Note[] {
  const STEP: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  let beat = 0;
  const notes: Note[] = [];
  for (const word of text.trim().split(/\s+/)) {
    const [p, len] = word.split(':');
    const beats = Number(len ?? 1);
    if (p !== '-') notes.push([Math.floor(beat / 3), beat % 3, beats, STEP[p[0]] + (p[1] === '#' ? 1 : 0) + 12 * (Number(p[p.length - 1]) + 1) + up]);
    beat += beats;
  }
  return notes;
}

/** seconds at a beat; the second beat of a Viennese waltz comes early */
const waltzTime = (bar: number, beat: number, spb: number) => (bar * 3 + beat - (beat >= 1 && beat < 2 ? 0.13 : 0)) * spb;

type Chord = [bass: number, fifth: number, ...rest: number[]];

/** First waltz of "An der schönen blauen Donau" (Johann Strauss II, 1866), melody from memory, last bars simplified. */
function busker(): Clip {
  const rate = 24000;
  const spb = 0.37;
  const melody = tune(`
    -:2 d4 d4 f#4 a4 a4:2 a5:.5 -:.5 a5:.5 -:1.5 f#5:.5 -:.5 f#5:.5 -:1.5 d4 d4 f#4 a4 a4:2 a5:.5 -:.5 a5:.5 -:1.5 g5:.5 -:.5 g5:.5 -:1.5
    c#4 c#4 e4 b4 b4:2 b5:.5 -:.5 b5:.5 -:1.5 g5:.5 -:.5 g5:.5 -:1.5 c#4 c#4 e4 b4 b4:2 b5:.5 -:.5 b5:.5 -:1.5 f#5:.5 -:.5 f#5:.5 -:1.5
    d4 d4 f#4 a4 d5:2 d6:.5 -:.5 d6:.5 -:1.5 a5:.5 -:.5 a5:.5 -:1.5 d4 d4 f#4 a4 d5:2 d6:.5 -:.5 d6:.5 -:1.5 b5:.5 -:.5 b5:.5 -:1.5
    e4 e4 g4 b4 b4:2 g#4:.5 a4:.5 f#5:3 d5:2 f#4 f#4:2 e4 b4:2 a4 d4:2`);
  const D: Chord = [38, 45, 54, 57, 62], A: Chord = [45, 40, 55, 57, 61], G: Chord = [43, 38, 55, 59, 62], Em: Chord = [40, 47, 55, 59, 64];
  const harmony = [D, D, D, D, D, D, D, A, A, A, A, A, A, A, A, D, D, D, D, D, D, D, D, G, G, Em, Em, D, D, A, A, D];
  return dance(rate, spb, 4, melody, harmony, (out, note) => {
    const [bar, beat, beats, midi] = note;
    reed(out, rate, waltzTime(bar, beat, spb), beats * spb * 0.86, midi, 0.24, { detune: 5, tilt: 1.15, attack: 0.03, release: 0.07, vibrato: 0.0015 });
  }, (out, at, midi, len, amp) => reed(out, rate, at, len, midi, amp, { detune: 4, tilt: 1.4, attack: 0.02, release: 0.06, vibrato: 0 }));
}

/** An original waltz in G for the opera house. */
function opera(): Clip {
  const rate = 16000;
  const spb = 0.4;
  const melody = tune(`
    d5:2 b4 g4:3 b4:2 d5 e5:3 e5:2 c5 a4:3 c5:2 e5 d5:3
    g5:2 d5 b4:3 d5:2 c5 b4:2 a4 a4:2 b4 c#5:2 e5 d5:3 -:2 d4
    d5:2 b4 g4:3 b4:2 d5 g5:3 f#5:2 e5 e5:2 c5 c5:2 b4 a4:3
    b4:2 c5 d5:2 g5 f#5:2 e5 e5:2 c5 b4:3 a4:2 d4 g4:3 g4:2 -`);
  const G: Chord = [43, 38, 55, 59, 62], C: Chord = [48, 43, 55, 60, 64], D: Chord = [38, 45, 54, 60, 62], A: Chord = [45, 40, 55, 61, 64], E: Chord = [40, 47, 55, 59, 64], Am: Chord = [45, 40, 57, 60, 64];
  const harmony = [G, G, G, C, C, Am, D, G, G, G, G, Am, A, A, D, D, G, G, E, E, C, C, D, D, G, G, C, C, G, D, G, G];
  return dance(rate, spb, 3, melody, harmony, (out, note) => {
    const [bar, beat, beats, midi] = note;
    const at = waltzTime(bar, beat, spb);
    const bow = { detune: 9, tilt: 1.3, attack: 0.09, release: 0.22, vibrato: 0.004 };
    reed(out, rate, at, beats * spb, midi, 0.2, bow);
    reed(out, rate, at + 0.012, beats * spb, midi - 12, 0.12, bow);
  }, (out, at, midi, len, amp) => reed(out, rate, at, len, midi, amp * 0.8, { detune: 7, tilt: 1.5, attack: 0.05, release: 0.16, vibrato: 0 }));
}

function dance(rate: number, spb: number, pause: number, melody: Note[], harmony: Chord[], sing: (out: Float32Array, n: Note) => void, comp: (out: Float32Array, at: number, midi: number, len: number, amp: number) => void): Clip {
  const out = new Float32Array(Math.round((harmony.length * 3 * spb + pause) * rate));
  for (const n of melody) sing(out, n);
  harmony.forEach(([bass, fifth, ...chord], bar) => {
    comp(out, waltzTime(bar, 0, spb), bar % 2 ? fifth : bass, spb * 0.75, 0.2);
    if (bar === harmony.length - 1) return;
    for (const beat of [1, 2]) for (const m of chord) comp(out, waltzTime(bar, beat, spb), m, spb * 0.35, 0.06);
  });
  return loop(rate, out);
}

/** echo between house fronts, for a ConvolverNode */
function street(): Clip {
  const rate = 24000;
  const secs = 1.7;
  const n = rate * secs;
  return {
    rate,
    channels: stereo((s) => {
      const R = rng(500 + s);
      const out = new Float32Array(n);
      const dull = new Biquad('low', 4200, 0.6, rate);
      for (let i = 0; i < n; i++) {
        const t = i / rate;
        if ((i & 255) === 0) dull.tune(4200 * Math.exp(-1.6 * t) + 300, 0.6);
        out[i] = dull.run(R() * 2 - 1) * Math.exp((-6.9 * t) / 1.5) * Math.min(1, t / 0.012) * 0.5 * (1 - i / n);
      }
      for (const [at, amp] of [[0.019 + s * 0.004, 0.7], [0.037 - s * 0.005, 0.5], [0.061 + s * 0.006, 0.35]]) out[Math.round(at * rate)] += amp;
      return out;
    }),
  };
}

const three = <N extends string>(name: N, make: (k: number) => Clip) => Object.fromEntries([0, 1, 2].map((k) => [name + k, () => make(k)])) as Record<`${N}${0 | 1 | 2}`, () => Clip>;

export const RECIPES = {
  wind, hum, traffic, murmur, fountain, rain, drops, crickets, bell: churchBell, pummerin, gong, cart, tram, squeal, car, bus, door, snort, wings, busker, opera, street,
  ...three('asphalt', (k) => hoof(0, k)),
  ...three('setts', (k) => hoof(1, k)),
  ...three('earth', (k) => hoof(2, k)),
  ...three('step', step),
  ...three('clink', clink),
  ...three('sparrow', sparrow),
  ...three('tit', tit),
  ...three('blackbird', blackbird),
  ...three('swift', swift),
  ...three('rook', rook),
  ...three('coo', coo),
};

export type ClipName = keyof typeof RECIPES;
