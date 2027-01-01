import type * as THREE from 'three';

/** A WebGL program used directly by the cluster renderers. */
export class Program {
  private readonly at = new Map<string, WebGLUniformLocation | null>();
  readonly program: WebGLProgram;
  // The facade and the nave share the same stone and depth shaders.
  // Each draw sets the clip and placement matrices and its own tint.
  private static readonly live = new WeakMap<WebGL2RenderingContext, Set<Program>>();
  private users = 1;
  private linked = false;
  static acquire(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
    let live = this.live.get(gl);
    if (!live) this.live.set(gl, (live = new Set()));
    for (const p of live) {
      if (p.vertex === vertex && p.fragment === fragment) {
        p.users++;
        return p;
      }
    }
    const p = new Program(gl, vertex, fragment);
    live.add(p);
    return p;
  }
  release(): void {
    if (--this.users) return;
    Program.live.get(this.gl)!.delete(this);
    this.gl.deleteProgram(this.program);
  }
  private constructor(private readonly gl: WebGL2RenderingContext, private readonly vertex: string, private readonly fragment: string) {
    const p = (this.program = gl.createProgram()!);
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
  }
  async check(): Promise<void> {
    const { gl, program } = this;
    const ext = gl.getExtension('KHR_parallel_shader_compile');
    while (ext && !gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) {
      if (gl.isContextLost()) throw new Error('lost the graphics context while linking');
      await new Promise(resolve => setTimeout(resolve, 4));
    }
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
      this.linked = true;
      return;
    }
    throw new Error([gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map((s) => gl.getShaderInfoLog(s))].join('\n'));
  }
  of(name: string): WebGLUniformLocation | null {
    if (!this.linked) throw new Error('uniform requested before program completion');
    if (!this.at.has(name)) this.at.set(name, this.gl.getUniformLocation(this.program, name));
    return this.at.get(name)!;
  }
  matrix(name: string, m: THREE.Matrix4): void { this.gl.uniformMatrix4fv(this.of(name), false, m.elements); }
}
