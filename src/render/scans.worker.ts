/** Unpacks the pictures of scanned surfaces into the format of the graphics card, see scans.ts. */
interface File { startTranscoding(): boolean; getLevels(): number; getImageTranscodedSizeInBytes(level: number, layer: number, face: number, format: number): number; transcodeImage(to: Uint8Array, level: number, layer: number, face: number, format: number, alpha: number, c0: number, c1: number): number; close(): void; delete(): void }
interface Basis { initializeBasis(): void; KTX2File: new (bytes: Uint8Array) => File }

let basis: Promise<Basis> | undefined;
const load = async (base: string): Promise<Basis> => {
  const code = await fetch(`${base}basis/basis_transcoder.js`).then((r) => r.text());
  const make = new Function(`${code};return BASIS;`)() as (o: object) => Promise<Basis>;
  const b = await make({ locateFile: (f: string) => `${base}basis/${f}` });
  b.initializeBasis();
  return b;
};

self.onmessage = async ({ data: { id, base, file, format } }: MessageEvent<{ id: number; base: string; file: string; format: number }>) => {
  try {
    const [b, bytes] = await Promise.all([(basis ??= load(base)), fetch(base + file).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))]);
    const f = new b.KTX2File(new Uint8Array(bytes));
    if (!f.startTranscoding()) throw new Error('not a picture');
    const levels: Uint8Array[] = [];
    for (let l = 0; l < f.getLevels(); l++) {
      const to = new Uint8Array(f.getImageTranscodedSizeInBytes(l, 0, 0, format));
      if (!f.transcodeImage(to, l, 0, 0, format, 0, -1, -1)) throw new Error('level');
      levels.push(to);
    }
    f.close();
    f.delete();
    postMessage({ id, levels, size: bytes.byteLength }, { transfer: levels.map((l) => l.buffer) });
  } catch (e) {
    postMessage({ id, error: String(e) });
  }
};
