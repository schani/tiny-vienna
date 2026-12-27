import * as THREE from 'three';

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
};
const texture = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** strands and bulbs per tile of the string texture */
export const STRANDS = 16;

/** Hanging light strings, 16 strands of 16 bulbs, repeating. White; the opacity carries the picture. */
export function stringTexture(): THREE.Texture {
  const S = 512, step = S / STRANDS;
  const [c, x] = canvas(S, S);
  x.fillStyle = 'rgba(255,255,255,0.012)';
  x.fillRect(0, 0, S, S);
  for (let i = 0; i < STRANDS; i++) {
    const u = (i + 0.5) * step;
    x.fillStyle = 'rgba(255,255,255,0.2)';
    x.fillRect(u - 1, 0, 2, S);
    x.fillStyle = '#fff';
    for (let j = 0; j < STRANDS; j++) {
      const v = (j + 0.5 + (j ? (((i * 7 + j * 3) % 5) - 2) * 0.11 : 0)) * step;
      x.beginPath();
      x.arc(u, S - v, step * 0.2, 0, 7);
      x.fill();
    }
  }
  const t = texture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Eight weathered boards to a metre, two metres long. */
export function boardTexture(): THREE.Texture {
  const S = 512, w = S / 8;
  const [c, x] = canvas(S, S);
  for (let i = 0; i < 8; i++) {
    const tone = 214 + ((i * 37) % 41);
    x.fillStyle = `rgb(${tone},${tone - 4},${tone - 9})`;
    x.fillRect(i * w, 0, w, S);
    x.save();
    x.beginPath();
    x.rect(i * w, 0, w, S);
    x.clip();
    // grain bending round a knot
    const kx = (i + 0.3 + ((i * 5) % 4) * 0.13) * w, ky = ((i * 193) % 400) + 56;
    for (let j = 0; j < 11; j++) {
      const u = (i + (j + 0.5) / 11) * w, off = u - kx, push = Math.sign(off || 1) * 7 * Math.exp(-Math.abs(off) / 12);
      x.strokeStyle = `rgba(70,42,20,${0.07 + ((i * 3 + j * 7) % 5) * 0.03})`;
      x.lineWidth = 1 + ((i + j * 3) % 3) * 0.8;
      x.beginPath();
      x.moveTo(u, 0);
      x.bezierCurveTo(u, ky - 40, u + push, ky - 18, u + push, ky);
      x.bezierCurveTo(u + push, ky + 18, u, ky + 40, u, S);
      x.stroke();
    }
    x.fillStyle = 'rgba(80,45,20,0.55)';
    x.beginPath();
    x.ellipse(kx, ky, 3.4, 5.4, 0, 0, 7);
    x.fill();
    x.restore();
    const g = x.createLinearGradient(i * w, 0, i * w + 5, 0);
    g.addColorStop(0, 'rgba(20,12,6,0.85)');
    g.addColorStop(0.35, 'rgba(20,12,6,0.7)');
    g.addColorStop(1, 'rgba(20,12,6,0)');
    x.fillStyle = g;
    x.fillRect(i * w, 0, 5, S);
  }
  const t = texture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const WIDE = 1024;
const HIGH = 1376;
/** x, y, width, height in the atlas */
const CELLS = {
  staff: [0, 0, 1024, 224],
  spokes: [0, 224, 320, 320],
  sisi: [320, 224, 320, 320],
  flake: [640, 224, 192, 192],
  star: [640, 416, 128, 128],
  spiral: [832, 224, 96, 480],
  freyung: [0, 544, 512, 160],
  hof: [0, 704, 640, 128],
  nativityLeft: [0, 1264, 1024, 112],
  nativityRight: [0, 832, 1024, 112],
  rings: [512, 544, 320, 160],
  punch: [640, 704, 384, 96],
  crown: [0, 944, 320, 320],
  swag: [320, 944, 384, 320],
} as const;
export type Motif = keyof typeof CELLS;

/** u0, v0, u1, v1 */
export const cell = (m: Motif): [number, number, number, number] => {
  const [x, y, w, h] = CELLS[m];
  return [(x + 1) / WIDE, 1 - (y + h - 1) / HIGH, (x + w - 1) / WIDE, 1 - (y + 1) / HIGH];
};

export function motifTexture(): THREE.Texture {
  const [c, x] = canvas(WIDE, HIGH);
  const inCell = (m: Motif, draw: (w: number, h: number) => void) => {
    const [a, b, w, h] = CELLS[m];
    x.save();
    x.beginPath();
    x.rect(a, b, w, h);
    x.clip();
    x.translate(a, b);
    draw(w, h);
    x.restore();
  };
  const dot = (u: number, v: number, r: number, color: string) => {
    x.fillStyle = color;
    x.beginPath();
    x.arc(u, v, r, 0, 7);
    x.fill();
  };
  const line = (color: string, width: number, pts: number[][]) => {
    x.strokeStyle = color;
    x.lineWidth = width;
    x.lineJoin = x.lineCap = 'round';
    x.beginPath();
    pts.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v)));
    x.stroke();
  };

  // bars of "Stille Nacht": step on the staff, length in eighths
  inCell('staff', (w, h) => {
    const wave = (u: number) => h / 2 + Math.sin((u / w) * Math.PI * 2.2 + 0.5) * 24;
    const gap = 22;
    for (let k = -2; k <= 2; k++) {
      const pts = Array.from({ length: 65 }, (_, i) => [16 + (i / 64) * (w - 32), wave((i / 64) * w) + k * gap]);
      line('rgba(160,185,255,0.75)', 4, pts);
      for (let u = 18; u < w - 14; u += 13) dot(u, wave(u) + k * gap, 4, '#dfe8ff');
    }
    const Y = '#ffd873';
    const g = 84;
    line(Y, 9, Array.from({ length: 30 }, (_, i) => [g + Math.cos(i * 0.36 + 1.4) * (8 + i * 0.95), wave(g) + 14 + Math.sin(i * 0.36 + 1.4) * (6 + i * 0.7)]));
    line(Y, 9, [[g - 12, wave(g) + 74], [g + 6, wave(g) + 70], [g - 4, wave(g) - 50], [g + 12, wave(g) - 82], [g + 24, wave(g) - 62], [g - 16, wave(g) - 6]]);
    const tune = [[1, 3], [2, 1], [1, 2], [-1, 6], [1, 3], [2, 1], [1, 2], [-1, 6]];
    let u = 190;
    for (const [n, len] of tune) {
      const v = wave(u) - n * (gap / 2);
      x.save();
      x.translate(u, v);
      x.rotate(-0.35);
      x.scale(1.35, 1);
      dot(0, 0, 12, Y);
      if (len > 5) dot(0, 0, 6, 'rgba(60,60,90,1)');
      x.restore();
      line(Y, 7, [[u + 14, v - 4], [u + 14, v - 70]]);
      if (len === 1) line(Y, 8, [[u + 14, v - 70], [u + 34, v - 44], [u + 30, v - 26]]);
      if (len === 3) dot(u + 28, v - 6, 5, Y);
      u += 62 + len * 13;
    }
  });

  inCell('spokes', (w) => {
    const r = w / 2;
    x.translate(r, r);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, R = r * (i % 2 ? 0.8 : 0.96);
      line('rgba(235,230,215,0.7)', 3, [[Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2], [Math.cos(a) * R, Math.sin(a) * R]]);
      for (let q = 0.28; q < R / r; q += 0.085) dot(Math.cos(a) * q * r, Math.sin(a) * q * r, 5, '#fff7e2');
    }
    dot(0, 0, r * 0.2, '#cfd6dd');
    dot(-6, -6, r * 0.09, '#ffffff');
  });

  // star with ten rays round a rosette of rings
  inCell('sisi', (w) => {
    const r = w / 2;
    x.translate(r, r);
    const ray = (n: number, R: number, inner: number, fill: string, edge: string) => {
      const pts = Array.from({ length: n * 2 + 1 }, (_, i) => {
        const a = (i / (n * 2)) * Math.PI * 2, q = i % 2 ? inner : R;
        return [Math.sin(a) * q * r, -Math.cos(a) * q * r];
      });
      line(edge, 7, pts);
      x.fillStyle = fill;
      x.fill();
    };
    ray(10, 0.95, 0.52, 'rgba(190,205,235,0.6)', '#fff8ea');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      dot(Math.sin(a) * r * 0.66, -Math.cos(a) * r * 0.66, 13, '#ffffff');
      dot(Math.sin(a + 0.314) * r * 0.42, -Math.cos(a + 0.314) * r * 0.42, 17, '#ffffff');
      dot(Math.sin(a + 0.314) * r * 0.42, -Math.cos(a + 0.314) * r * 0.42, 8, '#6d7fa6');
    }
    dot(0, 0, r * 0.25, '#ffffff');
    dot(0, 0, r * 0.13, '#8293b8');
  });

  inCell('flake', (w) => {
    const r = w / 2;
    x.translate(r, r);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, R = i % 2 ? 0.66 : 0.94;
      const at = (q: number, s: number) => [Math.cos(a + s) * q * r, Math.sin(a + s) * q * r];
      line('#8fb4ff', 8, [[0, 0], at(R, 0)]);
      line('#8fb4ff', 6, [at(R * 0.95, 0.22), at(R * 0.62, 0), at(R * 0.95, -0.22)]);
      line('#ffffff', 3, [[0, 0], at(R, 0)]);
    }
    dot(0, 0, r * 0.16, '#ffffff');
  });

  /** bulbs along a curve */
  const chain = (at: (t: number) => number[], n: number, r: number, color: string) => {
    line('rgba(255,215,140,0.35)', 3, Array.from({ length: 33 }, (_, i) => at(i / 32)));
    for (let i = 0; i <= n; i++) dot(at(i / n)[0], at(i / n)[1], r, color);
  };
  inCell('crown', (w, h) => {
    const m = w / 2, W = '#ffe0a0';
    for (const v of [0.94, 0.78]) chain((t) => [w * (0.12 + 0.76 * t), h * v + Math.sin(t * Math.PI) * 6], 18, 5.5, W);
    for (const s of [-1, 1]) {
      chain((t) => [m + s * w * (0.38 + 0.06 * Math.sin(t * Math.PI)), h * (0.94 - 0.16 * t)], 4, 5.5, W);
      for (const [a, b] of [[0.38, 0.47], [0.2, 0.3], [0.05, 0.1]])
        chain((t) => [m + s * w * (a + (b - a) * Math.sin(t * Math.PI * 0.75) - a * t ** 3), h * (0.78 - 0.5 * t)], 12, 5.5, W);
      chain((t) => [m + s * w * (0.38 + 0.09 * t), h * (0.78 - 0.24 * t)], 5, 5.5, W);
    }
    for (let i = 0; i < 7; i++) dot(w * (0.2 + i * 0.1), h * 0.86, 9, '#ffc45c');
    chain((t) => [m + Math.sin(t * Math.PI * 2) * w * 0.055, h * (0.2 + 0.07 * Math.cos(t * Math.PI * 2))], 9, 5.5, W);
    chain((t) => [m, h * (0.13 - 0.1 * t)], 3, 5.5, W);
    chain((t) => [m + w * 0.05 * (t * 2 - 1), h * 0.08], 2, 5.5, W);
  });
  // strings slung from two corners, the right one higher
  inCell('swag', (w, h) => {
    for (let k = 0; k < 7; k++)
      chain((t) => [8 + k * 6 + t * (w - 16 - k * 9), h * (0.16 + k * 0.05 - (0.12 + k * 0.015) * t + (0.62 + k * 0.045) * 2 * t * (1 - t))], 26, 5, '#ffe9bf');
  });

  inCell('star', (w) => {
    const r = w / 2;
    x.translate(r, r);
    x.beginPath();
    for (let i = 0; i < 10; i++) x.lineTo(Math.sin((i / 10) * Math.PI * 2) * r * (i % 2 ? 0.42 : 0.96), -Math.cos((i / 10) * Math.PI * 2) * r * (i % 2 ? 0.42 : 0.96));
    x.fillStyle = '#ffe08a';
    x.fill();
  });

  // red net of lights with white scrolls
  inCell('spiral', (w, h) => {
    x.fillStyle = 'rgba(110,6,8,0.5)';
    x.fillRect(4, 4, w - 8, h - 8);
    for (let v = 10, r = 0; v < h - 6; v += 9, r++) for (let u = 9 + (r % 2) * 4.5; u < w - 6; u += 9) dot(u, v, 2.3, r % 3 ? '#e01c14' : '#ff5a48');
    for (let k = 0; k < 5; k++) {
      const v = 50 + k * 95, s = k % 2 ? -1 : 1;
      const curl = Array.from({ length: 60 }, (_, i) => {
        const a = i * 0.21, r = 4 + i * 0.56;
        return [w / 2 + s * Math.cos(a) * r, v + Math.sin(a) * r];
      });
      curl.push([w / 2 + s * 30, v + 40], [w / 2 + s * 4, v + 60]);
      line('rgba(255,190,180,0.45)', 9, curl);
      line('#fff4ee', 4.5, curl);
      const small = Array.from({ length: 26 }, (_, i) => [w / 2 - s * (w * 0.3) + Math.cos(i * 0.3) * (2 + i * 0.36) * s, v + 46 + Math.sin(i * 0.3) * (2 + i * 0.36)]);
      line('#fff4ee', 3.5, small);
    }
  });

  const board = (m: Motif, back: string, edge: string, draw: (w: number, h: number) => void) =>
    inCell(m, (w, h) => {
      x.fillStyle = back;
      x.fillRect(0, 0, w, h);
      x.strokeStyle = edge;
      x.lineWidth = 14;
      x.strokeRect(5, 5, w - 10, h - 10);
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      draw(w, h);
    });
  // painted board with a curved top
  inCell('freyung', (w, h) => {
    x.beginPath();
    x.moveTo(6, h - 6);
    x.lineTo(6, 44);
    x.quadraticCurveTo(20, 30, 50, 34);
    x.quadraticCurveTo(w / 2, -22, w - 50, 34);
    x.quadraticCurveTo(w - 20, 30, w - 6, 44);
    x.lineTo(w - 6, h - 6);
    x.quadraticCurveTo(w / 2, h - 16, 6, h - 6);
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d9b988');
    g.addColorStop(1, '#b98d5b');
    x.fillStyle = g;
    x.fill();
    x.strokeStyle = '#6b4322';
    x.lineWidth = 7;
    x.stroke();
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#3a1d10';
    const face = '"Old English Text MT", "UnifrakturCook", "Luminari", Georgia, serif';
    x.font = `bold 54px ${face}`;
    x.fillText('Altwiener', w / 2, h * 0.38);
    x.font = `bold 60px ${face}`;
    x.fillText('Christkindlmarkt', w / 2, h * 0.7, w - 50);
  });
  board('hof', '#7a4a24', '#3d2413', (w, h) => {
    x.fillStyle = '#ffe9b0';
    x.font = 'bold 60px Georgia, serif';
    x.fillText('Weihnachtsmarkt Am Hof', w / 2, h * 0.52, w - 50);
  });
  board('punch', '#f3e6c8', '#c8a24a', (w, h) => {
    x.fillStyle = '#b3201a';
    x.font = 'italic bold 50px Georgia, serif';
    x.fillText('Punsch · Kaffee', w / 2, h * 0.54, w - 40);
  });

  // backs of the row along the road: a painted procession before hills, in two halves
  const procession = (w: number, h: number) => {
    const sky = x.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#d9b768');
    sky.addColorStop(0.6, '#f1dda0');
    x.fillStyle = sky;
    x.fillRect(0, 0, w, h);
    ['#a9b06a', '#7f9a45'].forEach((color, k) => {
      x.fillStyle = color;
      x.beginPath();
      x.moveTo(0, h);
      for (let u = 0; u <= w; u += 16) x.lineTo(u, h * (0.42 + k * 0.14) + Math.sin(u * 0.009 + k * 2) * 10 + Math.sin(u * 0.026) * 5);
      x.lineTo(w, h);
      x.fill();
    });
    for (let u = 24; u < w; u += 94) {
      line('#6b4a2c', 4, [[u, h * 0.62], [u, h * 0.42]]);
      for (const [a, b, r] of [[-8, 0.4, 10], [8, 0.38, 11], [0, 0.28, 12]]) dot(u + a, h * b, r, u % 188 < 94 ? '#3f6b35' : '#7f8f3c');
    }
    const robe = (u: number, v: number, t: number, coat: string) => {
      x.fillStyle = coat;
      x.beginPath();
      x.moveTo(u - 11 * t, v);
      x.quadraticCurveTo(u - 9 * t, v - 30 * t, u - 5 * t, v - 36 * t);
      x.quadraticCurveTo(u, v - 40 * t, u + 5 * t, v - 36 * t);
      x.quadraticCurveTo(u + 9 * t, v - 30 * t, u + 11 * t, v);
      x.fill();
      line('rgba(0,0,0,0.22)', 1.6, [[u - 2 * t, v - 26 * t], [u - 4 * t, v - 2]]);
      line('rgba(0,0,0,0.18)', 1.6, [[u + 3 * t, v - 24 * t], [u + 5 * t, v - 2]]);
      dot(u, v - 42 * t, 5.6 * t, '#e2b48c');
      x.fillStyle = coat;
      x.beginPath();
      x.arc(u, v - 43 * t, 6.4 * t, Math.PI * 1.02, Math.PI * 1.98);
      x.fill();
    };
    const coats = ['#8c2f22', '#2d4d7c', '#efe3c4', '#5a6b2f', '#a8752c', '#6b3a5c'];
    for (let u = 40, i = 0; u < w - 20; u += 46 + ((i * 7) % 5) * 14, i++) {
      if (u > w * 0.45 && u < w * 0.55) continue;
      robe(u, h * (0.93 - ((i * 3) % 4) * 0.025), 1 + ((i * 3) % 4) * 0.06, coats[i % coats.length]);
    }
    // stable
    const m = w / 2;
    x.fillStyle = '#f0c96a';
    x.fillRect(m - 84, h * 0.4, 168, h * 0.54);
    x.fillStyle = '#6a4326';
    x.beginPath();
    x.moveTo(m - 108, h * 0.44);
    x.lineTo(m, h * 0.06);
    x.lineTo(m + 108, h * 0.44);
    x.lineTo(m + 92, h * 0.46);
    x.lineTo(m, h * 0.17);
    x.lineTo(m - 92, h * 0.46);
    x.fill();
    for (const s of [-80, 80]) line('#6a4326', 8, [[m + s, h * 0.42], [m + s, h * 0.94]]);
    robe(m - 40, h * 0.93, 1.1, '#2d4d7c');
    robe(m + 40, h * 0.93, 1.2, '#7a4a2a');
    x.fillStyle = '#8d6238';
    x.fillRect(m - 16, h * 0.76, 32, 12);
    dot(m, h * 0.73, 6, '#e2b48c');
    x.fillStyle = '#2f7a3c';
    x.fillRect(0, 0, w, 6);
    x.fillRect(0, h - 8, w, 8);
  };
  (['nativityLeft', 'nativityRight'] as const).forEach((m, i) =>
    inCell(m, (w, h) => {
      x.translate(-i * w, 0);
      procession(w * 2, h);
    })
  );

  inCell('rings', (w, h) => {
    x.fillStyle = '#c9b27a';
    x.fillRect(0, h - 7, w, 7);
    [[52, 46], [118, 74], [186, 58], [240, 40], [286, 30], [88, 30], [150, 34], [214, 26]].forEach(([u, r]) => {
      x.strokeStyle = '#fff3cf';
      x.lineWidth = 8;
      x.beginPath();
      x.arc(u, h - r - 6, r - 4, 0, 7);
      x.stroke();
    });
  });
  return texture(c);
}
