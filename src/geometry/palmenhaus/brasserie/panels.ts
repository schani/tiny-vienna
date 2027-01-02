import * as T from 'three';

// The operator's lounge and F21 a02 photographs show dark figure studies
// between leaves, round fruits and borders. No artist or technique is credited.
// The two panels are individually drawn from these motifs, not photo textures.
export function panels(group: T.Group) {
  if (typeof document === 'undefined') return;
  // Acid-etched scrolling fronds in the low lounge panes.
  const pane = document.createElement('canvas');
  pane.width = 768;
  pane.height = 192;
  const brush = pane.getContext('2d')!;
  brush.fillStyle = '#eee8c335';
  brush.fillRect(0, 0, pane.width, pane.height);
  brush.lineWidth = 2.2;
  brush.strokeStyle = '#fff6dc92';
  for (let j = 0; j < 16; j++) {
    const u = j * 49 + 9,
      h = 57 + 41 * Math.sin(j * 2.43);
    brush.beginPath();
    brush.moveTo(u, 192);
    brush.bezierCurveTo(u + 32, 181, u - 28, h + 21, u, h);
    for (let i = 0; i < 7; i++) {
      const v = h + i * 11;
      brush.moveTo(u, v + 15);
      brush.quadraticCurveTo(u + 17, v - 12, u + 24, v);
      brush.moveTo(u, v + 20);
      brush.quadraticCurveTo(u - 27, v + 6, u - 17, v - 5);
    }
    brush.stroke();
  }
  const frost = new T.CanvasTexture(pane);
  frost.colorSpace = T.SRGBColorSpace;
  const etched = new T.Mesh(
    new T.PlaneGeometry(4.39, 1.12),
    new T.MeshStandardMaterial({ map: frost, transparent: true, depthWrite: false, roughness: 0.67 }),
  );
  etched.position.set(-13.57, 1.12, 4.89);
  etched.rotation.y = Math.PI;
  group.add(etched);
  for (const side of [-1, 1]) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 1024;
    const c = canvas.getContext('2d')!;
    const wash = c.createLinearGradient(0, 0, 256, 1024);
    wash.addColorStop(0, '#cdb487');
    wash.addColorStop(0.6, '#ebd6a7');
    wash.addColorStop(1, '#b99d71');
    c.fillStyle = wash;
    c.fillRect(0, 0, 256, 1024);
    for (let i = 0; i < 53; i++) {
      const x = i % 2 ? 236 : 20,
        y = 23 + i * 19;
      c.save();
      c.translate(x, y);
      c.rotate(0.6 * Math.sin(i * 1.56));
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-15, -17, -7, -49, 2, -61);
      c.bezierCurveTo(4, -41, 19, -18, 0, 0);
      c.fillStyle = i % 4 ? '#53796180' : '#72834788';
      c.fill();
      c.restore();
    }
    // Visible lower group in the lounge photograph. The canopy hides
    // most of the upper field, so leave the wash between the borders.
    if (side < 0) {
      c.fillStyle = '#4b271d';
      for (const shape of [
        'M123 736 Q140 694 167 716 L159 748 L145 756 Z M146 756 Q169 735 182 779 L209 814 L191 855 L167 822 L154 799 L132 820 L114 798 Z',
        'M166 802 Q216 788 213 850 L205 910 L223 918 L190 918 L184 863 L158 853 L167 899 L146 895 L128 838 Z',
        'M60 786 Q84 757 102 786 L99 818 L83 827 Z M78 827 L118 797 L134 771 L140 779 L125 823 L97 845 L91 897 L46 894 Z',
        'M48 883 L111 871 L143 926 L134 948 L95 911 L69 920 L99 954 L74 971 L39 931 Z',
      ])
        c.fill(new Path2D(shape));
    }
    for (let i = 0; side > 0 && i < 3; i++) {
      c.save();
      c.translate(128, 172 + i * 326);
      c.scale(i === 1 ? -side : side, 1);
      c.fillStyle = c.strokeStyle = '#3a261c';
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.ellipse(-14, -67, 15, 21, -0.42, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(-14, -53);
      c.quadraticCurveTo(-22, -22, 9, 12);
      c.lineTo(3, 38);
      c.quadraticCurveTo(41, 35, 27, 13);
      c.lineTo(-3, -48);
      c.fill();
      const gesture = i === 0 ? -103 : i === 1 ? -4 : 42;
      for (const sign of [-1, 1]) {
        c.lineWidth = 13;
        c.beginPath();
        c.moveTo(-7, -36);
        c.lineTo(sign * 48, -12 + gesture * 0.43);
        c.lineTo(sign * 73, gesture + side * sign * 18);
        c.stroke();
        c.lineWidth = 17;
        c.beginPath();
        c.moveTo(17, 28);
        c.lineTo(sign * 34 + 9, 63 + sign * i * 8);
        c.lineTo(sign * 20, 110);
        c.lineTo(sign * 20 - 14, 116);
        c.stroke();
      }
      for (let j = 0; j < 5; j++) {
        c.fillStyle = ['#af5029', '#a68f43', '#3f785d', '#ba6938', '#496b5e'][j];
        c.beginPath();
        c.arc((j % 2 ? -1 : 1) * (73 + 6 * j), -95 + j * 46, 8 + j, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const panel = new T.Mesh(new T.BoxGeometry(1.02, 4.08, 0.046), new T.MeshStandardMaterial({ map, roughness: 0.94 }));
    panel.rotation.y = side < 0 ? Math.PI : -Math.PI / 2;
    if (side < 0) panel.position.set(-13.69, 3.38, 4.792);
    else panel.position.set(15.654, 5.24, 0.92);
    panel.receiveShadow = true;
    group.add(panel);
  }
}
