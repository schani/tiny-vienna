/** Builds the roughness + relief (+ limestone) texture array off the main thread, see grain.ts. */
import { roughnessPixels } from './grainData';

self.onmessage = ({ data: exterior }: MessageEvent<boolean>) => {
  const px = roughnessPixels(exterior);
  postMessage(px, { transfer: [px.buffer] });
};
