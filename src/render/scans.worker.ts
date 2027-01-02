/** Unpacks the pictures of scanned surfaces into the format of the graphics card, see scans.ts. */
import { need } from '../need';
import { unpackHallDepth } from '../geometry/scenes/concourseDepth';

interface File { startTranscoding(): boolean; getLevels(): number; getImageTranscodedSizeInBytes(level: number, layer: number, face: number, format: number): number; transcodeImage(to: Uint8Array, level: number, layer: number, face: number, format: number, alpha: number, c0: number, c1: number): number; close(): void; delete(): void }
interface Basis { initializeBasis(): void; KTX2File: new (bytes: Uint8Array) => File }

let basis: Promise<Basis> | undefined;
const load = async (base: string, code?: string, wasmBinary?: ArrayBuffer): Promise<Basis> => {
  [code, wasmBinary] = await Promise.all([
    code ?? need(`${base}basis/basis_transcoder.js`, (r) => r.text()),
    wasmBinary ?? need(`${base}basis/basis_transcoder.wasm`, (r) => r.arrayBuffer()),
  ]);
  const make = new Function(`${code};return BASIS;`)() as (o: object) => Promise<Basis>;
  // this build of the library ignores `wasmBinary` and would fetch the file once more, so it gets the program through its own hook
  const program = await WebAssembly.compile(wasmBinary);
  const b = await make({ instantiateWasm: (imports: WebAssembly.Imports, done: (i: WebAssembly.Instance) => void) => { void WebAssembly.instantiate(program, imports).then(done); return {}; } });
  b.initializeBasis();
  return b;
};

self.onmessage = async ({ data: { id, base, file, format, source, maxLevels, hallDepth, code, wasmBinary } }: MessageEvent<{ id: number; base: string; file: string; format: number; source?: ArrayBuffer; maxLevels?: number; hallDepth?: Blob; code?: string; wasmBinary?: ArrayBuffer }>) => {
  try {
    if (code) {
      await (basis ??= load(base, code, wasmBinary));
      return;
    }
    if (hallDepth) {
      const { indices, masks } = await unpackHallDepth(hallDepth);
      postMessage({ id, indices, masks }, { transfer: [indices.buffer, masks.buffer] });
      return;
    }
    const [b, bytes] = await Promise.all([(basis ??= load(base)), source ?? need(base + file, (r) => r.arrayBuffer())]);
    const f = new b.KTX2File(new Uint8Array(bytes));
    if (!f.startTranscoding()) throw new Error('not a picture');
    const levels: Uint8Array[] = [];
    const count = Math.min(maxLevels ?? Infinity, f.getLevels());
    for (let l = 0; l < count; l++) {
      const to = new Uint8Array(f.getImageTranscodedSizeInBytes(l, 0, 0, format));
      if (!f.transcodeImage(to, l, 0, 0, format, 0, -1, -1)) throw new Error('level');
      levels.push(to);
    }
    f.close();
    f.delete();
    postMessage({ id, levels, size: bytes.byteLength }, { transfer: levels.map((l) => l.buffer) });
  } catch (e) {
    if (code) { basis = undefined; return; }
    postMessage({ id, error: String(e) });
  }
};
