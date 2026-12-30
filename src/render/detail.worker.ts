import { runsOf } from './runs';
import { memoryOf, shape, type Task } from './weld';

self.onmessage = ({ data }: MessageEvent<Task>) => {
  const result = shape(data);
  for (const w of [result.near, result.coarse]) if (w) w.runs = runsOf(w);
  (self as unknown as Worker).postMessage(result, memoryOf(result));
};
