import { Mixer } from './mixer';
import type { SoundPlaces } from './places';
import type { Clip, ClipName } from './synth';

export { soundPlaces, type SoundPlaces, type SoundSourcesData } from './places';

export interface SoundScene {
  /** view centre in map metres (x east, z south), zoom 0.55 (whole map) .. 80 (a statue), azimuth in radians */
  x: number;
  z: number;
  zoom: number;
  azimuth: number;
  /** local solar-ish clock 0..24, 0 = day .. 1 = night */
  hour: number;
  night: number;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  weather: 'clear' | 'rain' | 'snow' | 'fog';
  /** moving sources near the view: positions in map metres, speed m/s */
  sources: Array<{ kind: 'tram' | 'fiaker' | 'car' | 'bus'; x: number; z: number; speed: number; id: number }>;
}

export interface Soundscape {
  readonly on: boolean;
  /** starts the sound from a click, or fades it out; resolves to whether it is on */
  toggle(): Promise<boolean>;
  /** every frame */
  update(dt: number, s: SoundScene): void;
  /** one-off sounds answering a click */
  play(kind: 'bell' | 'pigeons' | 'door' | 'fiaker' | 'tram', x: number, z: number): void;
}

const LEVEL = 1;
const FADE_IN = 0.7;
const FADE_OUT = 0.15;

/** computes each sound once, when it is first asked for */
function createBank(ctx: BaseAudioContext) {
  const ready = new Map<ClipName, AudioBuffer | null>();
  const keep = (name: ClipName, { rate, channels }: Clip) => {
    const buffer = ctx.createBuffer(channels.length, channels[0].length, rate);
    channels.forEach((c, i) => buffer.copyToChannel(c as Float32Array<ArrayBuffer>, i));
    ready.set(name, buffer);
  };
  // where workers are blocked the page computes them itself
  const here = (name: ClipName) => void import('./synth').then(({ RECIPES }) => setTimeout(() => keep(name, RECIPES[name]()), 0));
  let worker: Worker | null = null;
  try {
    worker = new Worker(new URL('./synth.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<Clip & { name: ClipName }>) => keep(data.name, data);
    worker.onerror = () => {
      worker = null;
      for (const [name, buffer] of ready) if (!buffer) here(name);
    };
  } catch {
    worker = null;
  }
  return (name: ClipName): AudioBuffer | undefined => {
    const buffer = ready.get(name);
    if (buffer === undefined) {
      ready.set(name, null);
      if (worker) worker.postMessage(name);
      else here(name);
    }
    return buffer ?? undefined;
  };
}

export function createSoundscape(places: SoundPlaces): Soundscape {
  let ctx: AudioContext | null = null;
  let mixer: Mixer | null = null;
  let on = false;
  let sleep = 0;

  const fade = (to: number, tau: number) => {
    const { gain } = mixer!.out;
    gain.cancelScheduledValues(ctx!.currentTime);
    gain.setValueAtTime(gain.value, ctx!.currentTime);
    gain.setTargetAtTime(to, ctx!.currentTime, tau);
  };
  const wake = async () => {
    clearTimeout(sleep);
    // stays pending where the browser waits for a click
    await Promise.race([ctx!.resume(), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
    return ctx!.state === 'running';
  };
  const rest = () => {
    fade(0, FADE_OUT);
    clearTimeout(sleep);
    sleep = window.setTimeout(() => void ctx!.suspend(), FADE_OUT * 6000);
  };

  // without frames nothing would move or strike
  document.addEventListener('visibilitychange', () => {
    if (!on) return;
    if (document.hidden) rest();
    else void wake().then((ok) => ok && on && fade(LEVEL, FADE_IN));
  });

  return {
    get on() {
      return on;
    },
    async toggle() {
      if (on) {
        on = false;
        rest();
        return false;
      }
      if (!ctx) {
        if (!('AudioContext' in window)) return false;
        ctx = new AudioContext({ latencyHint: 'balanced' });
        const bank = createBank(ctx);
        mixer = new Mixer(ctx, places, bank);
        mixer.out.gain.value = 0;
        mixer.out.connect(ctx.destination);
        for (const name of ['wind', 'hum', 'street', 'traffic', 'murmur', 'bell', 'door', 'snort', 'wings', 'gong', 'pummerin'] as const) bank(name);
      }
      on = true;
      if (!(await wake())) on = false;
      else if (on) fade(LEVEL, FADE_IN);
      return on;
    },
    update(dt, s) {
      if (on && ctx!.state === 'running') mixer!.update(dt, s);
    },
    play(kind, x, z) {
      if (on) mixer!.play(kind, x, z);
    },
  };
}
