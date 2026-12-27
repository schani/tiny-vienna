import { RECIPES, type ClipName } from './synth';

const port = self as unknown as { onmessage: (e: MessageEvent<ClipName>) => void; postMessage(data: unknown, move: Transferable[]): void };

port.onmessage = ({ data: name }) => {
  const clip = RECIPES[name]();
  port.postMessage({ name, ...clip }, clip.channels.map((c) => c.buffer as ArrayBuffer));
};
