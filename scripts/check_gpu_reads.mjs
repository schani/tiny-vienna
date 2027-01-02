// node scripts/check_gpu_reads.mjs
// A fence can be ready while getBufferSubData still drains the queue.
// Keep all pixel transfers off the frame loop, including asynchronous ones.
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';

const allowed = new Set([
  'render/stage.ts time readPixels', // one calibration at startup
  'postprocess/pipeline.ts depthAt readRenderTargetPixels', // picking on input
]);
const found = [];
for (const file of readdirSync('src', { recursive: true })) {
  if (!/\.[cm]?[jt]sx?$/.test(file)) continue;
  const code = readFileSync('src/' + file, 'utf8');
  const reads = /\b(?:getBufferSubData|readPixels|readRenderTargetPixels(?:Async)?)\b/;
  if (!reads.test(code)) continue;
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest);
  function visit(node, method) {
    if (ts.isMethodDeclaration(node)) method = node.name.getText(source);
    if ((ts.isIdentifier(node) || ts.isStringLiteral(node)) && reads.test(node.text)) {
      const key = [file, method, node.text].join(' ');
      const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
      assert.ok(allowed.delete(key), 'Unexpected GPU read ' + key + ' at line ' + (line + 1));
      found.push(key);
    }
    ts.forEachChild(node, child => visit(child, method));
  }
  visit(source, '');
}
console.log('GPU reads', found);
