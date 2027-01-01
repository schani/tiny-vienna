// node scripts/check_programs.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transformSync, stop } from 'esbuild';

try {
  const source = readFileSync(new URL('../src/render/rawProgram.ts', import.meta.url), 'utf8');
  const { code } = transformSync(source, { loader: 'ts', format: 'esm' });
  const { Program } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
  let links = 0, deletes = 0, polls = 0, status = 0;
  const gl = {
    LINK_STATUS: 1,
    createProgram: () => ({}), createShader: () => ({}), shaderSource() {}, compileShader() {}, attachShader() {}, deleteShader() {},
    linkProgram() { links++; }, deleteProgram() { deletes++; },
    isContextLost: () => false,
    getExtension: () => ({ COMPLETION_STATUS_KHR: 2 }),
    getProgramParameter(_, key) {
      if (key === 2) return ++polls >= 3;
      assert.equal(key, gl.LINK_STATUS);
      assert.ok(polls >= 3, 'synchronous status query before completion');
      status++;
      return true;
    },
  };
  const nave = Program.acquire(gl, 'position', 'stone'), facade = Program.acquire(gl, 'position', 'stone');
  assert.equal(links, 1);
  assert.throws(() => nave.of('uPlace'), /before program completion/);
  await nave.check();
  assert.equal(status, 1);
  nave.release();
  assert.equal(deletes, 0);
  const other = { ...gl, getExtension: () => null };
  const separate = Program.acquire(other, 'position', 'stone');
  assert.equal(links, 2);
  await separate.check();
  assert.equal(status, 2);
  separate.release();
  facade.release();
  assert.equal(deletes, 2);
  Program.acquire(gl, 'position', 'stone').release();
  assert.equal(links, 3);
  assert.equal(deletes, 3);
  console.log('Shared shader lifetime and asynchronous completion passed.');
} finally {
  await stop();
}
