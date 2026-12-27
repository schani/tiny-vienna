import { heroWorks, type BuiltHero, type City, type HeroName } from './heroWorks';

const worker = self as unknown as { document: unknown; onmessage: (e: MessageEvent<City | HeroName>) => void; postMessage: (m: BuiltHero, t: Transferable[]) => void };
// the landmarks draw their textures on canvases
worker.document = { createElement: () => new OffscreenCanvas(1, 1) };

let build: ReturnType<typeof heroWorks>;
worker.onmessage = ({ data }) => {
  if (typeof data === 'object') {
    build = heroWorks(data);
    return;
  }
  const { hero, moved } = build(data);
  worker.postMessage(hero, moved);
};
