import * as THREE from 'three';

/** Drawn textures lie in memory twice, on their canvas and on the graphics card; the canvases go once nothing needs them any more. */
export class Canvases {
  private readonly waiting = new Map<THREE.Source, Set<THREE.Texture>>();

  constructor(private readonly renderer: THREE.WebGLRenderer) {}

  /** The textures under `root` are final. */
  collect(root: THREE.Object3D): void {
    const seen = new Set<THREE.Material>();
    root.traverse((o) => {
      const { material } = o as THREE.Mesh;
      for (const m of Array.isArray(material) ? material : material ? [material] : []) {
        if (seen.has(m)) continue;
        seen.add(m);
        const uniforms = (m as THREE.ShaderMaterial).uniforms ?? {};
        for (const v of [...Object.values(m), ...Object.values(uniforms).map((u) => u?.value)]) {
          if (!(v instanceof THREE.CanvasTexture) || !v.source.data) continue;
          const users = this.waiting.get(v.source);
          if (users) users.add(v);
          else this.waiting.set(v.source, new Set([v]));
        }
      }
    });
  }

  /** Call now and then: what is seen for the first time only now is on the card only now. */
  release(): void {
    const { properties } = this.renderer;
    for (const [source, users] of this.waiting) {
      if ([...users].some((t) => (properties.get(t) as { __version?: number }).__version !== t.version)) continue;
      if (typeof HTMLCanvasElement !== 'undefined' && source.data instanceof HTMLCanvasElement) source.data.width = source.data.height = 0;
      source.data = null;
      this.waiting.delete(source);
    }
  }
}
