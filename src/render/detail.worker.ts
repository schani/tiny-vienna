import { memoryOf, shape, type Task } from './weld';

self.onmessage = ({ data }: MessageEvent<Task>) => {
  const result = shape(data);
  (self as unknown as Worker).postMessage(result, memoryOf(result));
};
