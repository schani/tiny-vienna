import * as THREE from 'three';
import { maybeGunzip, need } from '../need';
import { STUFF } from '../geometry/prunksaal/kit';
import { BOOK_STUFF, BOOKS_MARK, LEATHER_STUFF, buildBooksFromBin, type BookBucket, type BuiltBooks } from './booksGen';
import { load } from './meter';
import type { Program } from './rawProgram';

export { BOOKS_MARK, buildBooksFromBin, type BookBucket, type BuiltBooks };

if (STUFF.indexOf('book') !== BOOK_STUFF || STUFF.indexOf('leather') !== LEATHER_STUFF) {
  throw new Error('booksGen STUFF indices out of sync with prunksaal/kit.ts');
}

const IDENTITY = new THREE.Matrix4();

export class BookMesh {
  private readonly vao: WebGLVertexArrayObject;
  private readonly vbo: WebGLBuffer;
  private readonly ibo: WebGLBuffer;
  private readonly coarseIbo: WebGLBuffer;
  private readonly coarseCount: number;
  private readonly buckets: BookBucket[];
  private readonly planes = Array.from({ length: 6 }, () => new THREE.Vector4());
  private gone = false;

  constructor(private readonly gl: WebGL2RenderingContext, built: BuiltBooks) {
    this.buckets = built.buckets;
    this.coarseCount = built.coarseIndices.byteLength / 4;
    this.vao = gl.createVertexArray()!;
    this.vbo = gl.createBuffer()!;
    this.ibo = gl.createBuffer()!;
    this.coarseIbo = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, built.corners, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, built.indices, gl.STATIC_DRAW);
    gl.vertexAttribIPointer(0, 4, gl.UNSIGNED_SHORT, 16, 0);
    gl.vertexAttribPointer(1, 2, gl.SHORT, true, 16, 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 16, 12);
    for (const i of [0, 1, 2]) gl.enableVertexAttribArray(i);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.coarseIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, built.coarseIndices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bindVertexArray(null);
  }

  /** Fetch `books.bin` and build geometry on a Web Worker so the main thread never stalls. */
  static async load(gl: WebGL2RenderingContext, url: string): Promise<BookMesh> {
    const raw = await need(url, async (r) => maybeGunzip(await r.arrayBuffer()));
    const built = await new Promise<BuiltBooks>((resolve, reject) => {
      const w = new Worker(new URL('./books.worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = ({ data }: MessageEvent<{ built?: BuiltBooks; error?: string }>) => {
        w.terminate();
        if (data.error) reject(new Error(data.error));
        else resolve(data.built!);
      };
      w.onerror = (e) => { w.terminate(); reject(e); };
      w.postMessage(raw, [raw]);
    });
    return new BookMesh(gl, built);
  }

  /** Draw all in-frustum book buckets with `Nave`'s `shape` or `cut` program. */
  draw(program: Program, clip: THREE.Matrix4, cut = -Infinity): { triangles: number; draws: number } {
    const { gl, buckets, planes } = this;
    const m = clip.elements;
    for (let i = 0; i < 6; i++) {
      const r = i >> 1, s = i & 1 ? -1 : 1;
      planes[i].set(m[3] + s * m[r], m[7] + s * m[4 + r], m[11] + s * m[8 + r], m[15] + s * m[12 + r]);
      planes[i].divideScalar(Math.hypot(planes[i].x, planes[i].y, planes[i].z) || 1);
    }
    gl.useProgram(program.program);
    program.matrix('uClip', clip);
    program.matrix('uPlace', IDENTITY);
    gl.uniform4f(program.of('uTint'), 0, 0, 0, -1);
    if (cut > -1e9) gl.uniform1f(program.of('uCut'), cut);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);

    let triangles = 0, draws = 0;
    for (let i = 0; i < buckets.length; i++) {
      const b = buckets[i];
      let out = false;
      for (let p = 0; p < 6; p++) {
        const pl = planes[p];
        if (pl.x * b.cx + pl.y * b.cy + pl.z * b.cz + pl.w < -b.radius) { out = true; break; }
      }
      if (out) continue;
      load(b.count);
      gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_INT, b.first);
      triangles += b.count / 3;
      draws++;
    }
    gl.bindVertexArray(null);
    return { triangles, draws };
  }

  /** Draw coarse shelf-block depth casters into sun/lamp shadow maps. */
  drawDepth(program: Program, clip: THREE.Matrix4): void {
    const { gl } = this;
    gl.useProgram(program.program);
    program.matrix('uClip', clip);
    program.matrix('uPlace', IDENTITY);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.coarseIbo);
    load(this.coarseCount);
    gl.drawElements(gl.TRIANGLES, this.coarseCount, gl.UNSIGNED_INT, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    if (this.gone) return;
    this.gone = true;
    this.gl.deleteVertexArray(this.vao);
    this.gl.deleteBuffer(this.vbo);
    this.gl.deleteBuffer(this.ibo);
    this.gl.deleteBuffer(this.coarseIbo);
  }
}
