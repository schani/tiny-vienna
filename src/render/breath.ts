/** Lets the page answer the mouse and draw while the city is being built: `if (due()) await breath();` between steps. */
const HOLD = 12;
let since = performance.now();
export const due = (): boolean => performance.now() - since > HOLD;

const { port1, port2 } = new MessageChannel();
const waiting: Array<() => void> = [];
port1.onmessage = () => {
  since = performance.now();
  waiting.shift()?.();
};
export const breath = (): Promise<void> =>
  new Promise((go) => {
    waiting.push(go);
    port2.postMessage(0);
  });
