import type { Work } from '../lib/work.ts';

// The scans include the carved seat and its projecting lower course.
// The architectural plinth beneath it belongs to the entrance stairs.
const base = {
  preserveFar: true, build: () => {},
  name: 'Lion of the Palace of Justice', place: 'Justizpalast, steps', artist: 'Emanuel Pendl', year: '1881', photo: 'jus-loewe', wall: 'context-1025', fixed: true, y: 2.9, facing: 48.4,
  about: 'One of two seated lions beside the front steps, by Emanuel Pendl.',
};
export default [
  { ...base, id: 'jus-loewe-rechts', x: -913.87, z: -78.15 },
  { ...base, id: 'jus-loewe-links', x: -903.63, z: -66.6 },
] satisfies Work[];
