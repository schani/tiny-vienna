/**
 * node sculpture/shoot.mjs out.png "ids=mozart&az=0,-40&el=12"   lab view (photo | renders)
 * node sculpture/shoot.mjs out.png "/?statue=mozart" 1440 900     the real city
 * Needs `npm run dev`. Waits for the page to mark itself ready, then captures.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [out, q, w = '1700', h = '460'] = process.argv.slice(2);
const base = process.env.LAB_URL ?? 'http://localhost:5173';
const city = q.startsWith('/');
const rows = city ? 1 : q.match(/ids=([^&]*)/)[1].split(',').length;
const profile = mkdtempSync(join(tmpdir(), 'statue-lab-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--ignore-gpu-blocklist', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--remote-debugging-port=0',
  `--window-size=${w},${Number(h) * rows}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let failed = null;
const deadline = setTimeout(() => { console.error('page never became ready'); chrome.kill(); process.exit(1); }, 120000);
try {
  const port = await new Promise((res, rej) => {
    let s = '';
    chrome.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) res(m[1]); });
    chrome.on('exit', () => rej(new Error('Chrome exited: ' + s.slice(-400))));
  });
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const wait = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') console.error('PAGE ERROR', m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    wait.get(m.id)?.(m.result);
  };
  const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: Number(w), height: Number(h) * rows, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: city ? base + q : `${base}/sculpture/lab.html?${q}` });
  await send('Runtime.evaluate', { awaitPromise: true, expression: `new Promise(r=>{const t=()=>document.body?.dataset.ready?r(1):setTimeout(t,50);t()})` });
  // the city fetches near statue meshes after it is ready
  if (city) await new Promise((r) => setTimeout(r, Number(process.env.SETTLE ?? 2500)));
  // EXPR: JavaScript to run in the page first; its result is printed as JSON
  if (process.env.EXPR) {
    const v = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: process.env.EXPR });
    console.log(JSON.stringify(v.result?.value ?? v));
  }
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(out, Buffer.from(r.data, 'base64'));
  console.log(out);
} catch (e) { failed = e; }
clearTimeout(deadline);
const gone = new Promise((r) => (chrome.exitCode === null ? chrome.once('exit', r) : r()));
chrome.kill();
await gone;
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
if (failed) { console.error(failed); process.exit(1); }
process.exit(0);
