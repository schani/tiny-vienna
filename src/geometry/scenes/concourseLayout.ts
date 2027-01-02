// Capture-space metres. The offline mesh exporter and the pinhole shader
// must agree on which thin foreground surfaces a sight line can hit.
export const concourseLayout = {
  oper: { sign: 4.42, shift: 0 },
  dom: { sign: 6.1, shift: .31 },
  u3: { sign: 5.85, shift: -.44 },
  u2: { sign: 4.7, shift: 0 },
};
export type Concourse = keyof typeof concourseLayout;
export const passengers = [[4.47,6.2],[7.21,5.3],[5.86,7.3],[8.05,3.2]] as const;
