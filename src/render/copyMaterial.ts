import type { Material } from 'three';

// The city installs an accessor on Material.prototype. Its getter wraps
// the hook with global uniforms and closes over the original material.
// Copy the underlying function instead, so it runs once on the new owner.
export const materialHooks = new WeakMap<Material, Material['onBeforeCompile']>();

export function copyMaterial<M extends Material>(source: M): M {
  const target = source.clone();
  if (source.defines) target.defines = { ...source.defines };
  const hook = materialHooks.get(source);
  if (hook) materialHooks.set(target, hook);
  else if (Object.hasOwn(source, 'onBeforeCompile')) target.onBeforeCompile = source.onBeforeCompile;
  target.customProgramCacheKey = source.customProgramCacheKey;
  return target;
}
