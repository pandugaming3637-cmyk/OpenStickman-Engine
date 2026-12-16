// Reusable 2D horror hand-held props and interactive world objects (720x1280 logical units).
export const HORROR_PROPS = [
  'phone', 'flashlight', 'mug', 'key',
  'antique-key', 'lantern', 'candle', 'lighter',
  'knife', 'axe', 'crowbar', 'hammer',
  'syringe', 'pill-bottle', 'letter', 'tape-recorder',
  'walkie-talkie', 'umbrella', 'crucifix', 'doll'
];

export const HORROR_SET_OBJECTS = [
  'vintage-tv', 'grandfather-clock', 'wall-mirror', 'coffin',
  'gravestone', 'bear-trap', 'tripod-camera', 'cctv-monitor',
  'wheelchair', 'stretcher', 'altar-candles', 'fuse-box',
  'rotary-phone', 'radio', 'wooden-crate', 'trash-bin',
  'jack-o-lantern', 'caution-sign'
];

export function drawHorrorProp(c, kind, x, y, {
  angle = 0,
  on = true,
  time = 0,
  scale = 1,
  alert = false
} = {}) {
  if (!HORROR_PROPS.includes(kind)) throw Error('Unknown horror prop: ' + kind);
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 4;
  c.strokeStyle = '#080d15';

  const box = (bx, by, bw, bh, r, fill) => {
    c.beginPath();
    c.roundRect(bx, by, bw, bh, r);
    c.fillStyle = fill;
    c.fill();
    c.stroke();
  };
  const flame = (fx, fy, sz = 1) => {
    if (!on) return;
    const flick = 1 + 0.14 * Math.sin(time * 22);
    const g = c.createRadialGradient(fx, fy - 6 * sz, 1, fx, fy - 6 * sz, 44 * sz * flick);
    g.addColorStop(0, 'rgba(255,220,130,0.55)');
    g.addColorStop(1, 'rgba(255,160,60,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(fx, fy - 6 * sz, 44 * sz * flick, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#ffae42';
    c.beginPath();
    c.moveTo(fx, fy - 18 * sz * flick);
    c.quadraticCurveTo(fx + 9 * sz, fy - 4 * sz, fx, fy + 3 * sz);
    c.quadraticCurveTo(fx - 9 * sz, fy - 4 * sz, fx, fy - 18 * sz * flick);
    c.fill();
    c.fillStyle = '#fff5cc';
    c.beginPath();
    c.ellipse(fx, fy - 4 * sz, 3 * sz, 6 * sz, 0, 0, Math.PI * 2);
    c.fill();
  };

  if (kind === 'phone') {
    box(-20, -63, 40, 84, 8, '#0c1721');
    box(-15, -55, 30, 65, 4, on ? '#88b9cc' : '#263542');
    c.fillStyle = '#d4e6ef';
    c.fillRect(-10, -44, 20, 3);
    c.fillRect(-10, -35, 15, 3);
    if (alert && on) {
      c.fillStyle = '#c83e45';
      c.fillRect(-11, -24, 22, 12);
    }
    c.fillStyle = '#1b3546';
    c.fillRect(-8, 1, 16, 3);
  } else if (kind === 'flashlight') {
    box(-29, -14, 67, 28, 9, '#364754');
    box(24, -20, 23, 40, 6, '#25333e');
    box(43, -15, 7, 30, 3, on ? '#f9df9c' : '#8e9ca5');
    c.fillStyle = '#718997';
    c.fillRect(-16, -10, 4, 20);
    c.fillRect(-5, -10, 4, 20);
  } else if (kind === 'mug') {
    box(-20, -39, 40, 49, 8, '#914e43');
    c.beginPath();
    c.ellipse(0, -38, 18, 5, 0, 0, Math.PI * 2);
    c.fillStyle = '#452c26';
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(20, -16, 13, -Math.PI / 2, Math.PI / 2);
    c.lineWidth = 7;
    c.strokeStyle = '#a87565';
    c.stroke();
  } else if (kind === 'key') {
    c.strokeStyle = '#c8a56b';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(-9, -12, 9, 0, Math.PI * 2);
    c.moveTo(0, -7);
    c.lineTo(24, 18);
    c.lineTo(28, 11);
    c.stroke();
  } else if (kind === 'antique-key') {
    c.strokeStyle = '#b89458';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(-14, 0, 12, 0, Math.PI * 2);
    c.moveTo(-2, 0);
    c.lineTo(34, 0);
    c.moveTo(22, 0);
    c.lineTo(22, 11);
    c.lineTo(31, 11);
    c.lineTo(31, 0);
    c.stroke();
  } else if (kind === 'lantern') {
    c.beginPath();
    c.arc(0, -10, 16, Math.PI, 0);
    c.stroke();
    box(-18, 4, 36, 44, 8, on ? '#5b727a' : '#2c3a42');
    box(-15, 48, 30, 12, 4, '#2a3740');
    box(-13, -6, 26, 10, 4, '#2a3740');
    flame(0, 32, 0.9);
  } else if (kind === 'candle') {
    box(-18, 8, 36, 8, 4, '#b89658');
    box(-7, -34, 14, 42, 3, '#e3dfd3');
    flame(0, -36, 0.85);
  } else if (kind === 'lighter') {
    box(-13, -16, 26, 36, 4, '#7d8c94');
    c.save();
    c.translate(-13, -16);
    c.rotate(on ? -1.1 : 0);
    box(0, -12, 26, 12, 3, '#64737b');
    c.restore();
    flame(3, -19, 0.65);
  } else if (kind === 'knife') {
    box(-38, -7, 34, 14, 4, '#29211e');
    c.beginPath();
    c.moveTo(-4, -8);
    c.lineTo(54, -4);
    c.quadraticCurveTo(36, 10, -4, 8);
    c.closePath();
    c.fillStyle = '#c5d1d4';
    c.fill();
    c.stroke();
  } else if (kind === 'axe') {
    box(-16, -78, 12, 118, 4, '#70513b');
    c.beginPath();
    c.moveTo(-4, -72);
    c.lineTo(32, -84);
    c.quadraticCurveTo(38, -56, 32, -34);
    c.lineTo(-4, -48);
    c.closePath();
    c.fillStyle = '#8b999e';
    c.fill();
    c.stroke();
  } else if (kind === 'crowbar') {
    c.strokeStyle = '#913838';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(-14, 48);
    c.lineTo(12, -46);
    c.quadraticCurveTo(18, -64, 34, -56);
    c.stroke();
  } else if (kind === 'hammer') {
    box(-6, -54, 12, 86, 4, '#7d5b42');
    box(-24, -64, 48, 16, 4, '#6e7e85');
  } else if (kind === 'syringe') {
    box(-34, -7, 52, 14, 3, '#c8dfe3');
    c.fillStyle = '#5ca89a';
    c.fillRect(-20, -4, 34, 8);
    c.beginPath();
    c.moveTo(18, 0);
    c.lineTo(44, 0);
    c.moveTo(-34, 0);
    c.lineTo(-50, 0);
    c.stroke();
  } else if (kind === 'pill-bottle') {
    box(-14, -26, 28, 44, 5, '#b86832');
    box(-16, -34, 32, 10, 3, '#dce2e0');
    c.fillStyle = '#e5e3d8';
    c.fillRect(-11, -14, 22, 20);
  } else if (kind === 'letter') {
    c.save();
    c.rotate(-0.12);
    box(-26, -36, 52, 68, 3, '#dfd9c7');
    c.strokeStyle = '#485258';
    c.lineWidth = 2;
    for (let ly = -22; ly <= 18; ly += 10) {
      c.beginPath();
      c.moveTo(-16, ly);
      c.lineTo(16, ly);
      c.stroke();
    }
    c.restore();
  } else if (kind === 'tape-recorder') {
    box(-22, -38, 44, 68, 6, '#2b363e');
    box(-16, -28, 32, 22, 3, '#586c75');
    c.fillStyle = on ? '#e04848' : '#5e2b2b';
    c.beginPath();
    c.arc(11, -32, 3.5, 0, Math.PI * 2);
    c.fill();
  } else if (kind === 'walkie-talkie') {
    box(-18, -32, 36, 66, 6, '#27323a');
    c.beginPath();
    c.moveTo(10, -32);
    c.lineTo(10, -72);
    c.stroke();
    box(-12, -22, 24, 16, 2, on ? '#79b89c' : '#2f453e');
  } else if (kind === 'umbrella') {
    c.beginPath();
    c.moveTo(0, -68);
    c.lineTo(0, 44);
    c.arc(9, 44, 9, Math.PI, 0, true);
    c.stroke();
    if (on) {
      c.beginPath();
      c.arc(0, -24, 68, Math.PI, 0);
      c.fillStyle = '#1b2630';
      c.fill();
      c.stroke();
    }
  } else if (kind === 'crucifix') {
    box(-6, -42, 12, 78, 2, '#7d5a3e');
    box(-26, -22, 52, 12, 2, '#7d5a3e');
  } else if (kind === 'doll') {
    box(-16, -12, 32, 38, 10, '#6a7a85');
    c.beginPath();
    c.arc(0, -28, 16, 0, Math.PI * 2);
    c.fillStyle = '#e5dfd5';
    c.fill();
    c.stroke();
    c.fillStyle = '#141c24';
    c.beginPath();
    c.arc(-6, -30, 2.5, 0, Math.PI * 2);
    c.arc(6, -30, 2.5, 0, Math.PI * 2);
    c.fill();
  }

  c.restore();
}

export function drawSetObject(c, kind, x, y, {
  scale = 1,
  time = 0,
  on = true,
  open = 0,
  cracked = false
} = {}) {
  if (!HORROR_SET_OBJECTS.includes(kind)) throw Error('Unknown set object: ' + kind);
  const u = Math.max(0, Math.min(1, open));
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);

  const R = (rx, ry, rw, rh, fill, stroke = '#101820', r = 4, lw = 3) => {
    c.beginPath();
    c.roundRect(rx, ry, rw, rh, r);
    c.fillStyle = fill;
    c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  };
  const L = (pts, col = '#101820', w = 3) => {
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  const E = (ex, ey, rx, ry, fill, stroke = null) => {
    c.beginPath();
    c.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); }
  };

  let grip = [0, -60];
  let lightOrigin = [0, -80];
  let mirrorRect = null;

  if (kind === 'vintage-tv') {
    L([[-24, -128], [0, -104], [26, -132]], '#74858c', 3);
    R(-68, -104, 136, 104, '#4e3b31', '#171312', 10);
    R(-54, -90, 88, 76, on ? '#89b4c4' : '#1b262e', '#171312', 12);
    if (on) {
      for (let i = 0; i < 18; i++) {
        const sy = -84 + ((i * 19 + Math.floor(time * 90)) % 66);
        L([[-48, sy], [28, sy]], i % 2 ? '#e6f4f855' : '#182b3655', 2);
      }
    }
    E(48, -70, 8, 8, '#9aa6a8', '#171312');
    E(48, -46, 8, 8, '#9aa6a8', '#171312');
    grip = [48, -70];
    lightOrigin = [-10, -52];
  } else if (kind === 'grandfather-clock') {
    R(-48, -320, 96, 320, '#473124', '#16100d', 6);
    R(-36, -295, 72, 72, '#dcd8c6', '#16100d', 36);
    E(0, -259, 30, 30, '#e8e4d4', '#26211d');
    const a = time * 0.5;
    L([[0, -259], [Math.sin(a) * 18, -259 - Math.cos(a) * 18]], '#16100d', 3);
    R(-32, -205, 64, 165, '#1c242b', '#755b46', 4);
    const swing = Math.sin(time * 3.14) * 0.24;
    c.save();
    c.translate(0, -195);
    c.rotate(swing);
    L([[0, 0], [0, 120]], '#c8a662', 3);
    E(0, 124, 14, 14, '#d9b870', '#16100d');
    c.restore();
    grip = [30, -125];
  } else if (kind === 'wall-mirror') {
    R(-65, -210, 130, 210, '#5a4332', '#1c1511', 16);
    R(-53, -198, 106, 186, '#587582', '#9fb0b5', 10);
    if (cracked) {
      L([[-12, -145], [8, -108], [-18, -72], [14, -36]], '#d5e4e8', 2);
      L([[8, -108], [38, -126]], '#d5e4e8', 1.5);
    }
    mirrorRect = [x - 53 * scale, y - 198 * scale, 106 * scale, 186 * scale];
  } else if (kind === 'coffin') {
    c.beginPath();
    c.moveTo(-42, -210);
    c.lineTo(42, -210);
    c.lineTo(66, -135);
    c.lineTo(46, 0);
    c.lineTo(-46, 0);
    c.lineTo(-66, -135);
    c.closePath();
    c.fillStyle = '#473226';
    c.fill();
    c.strokeStyle = '#17110e';
    c.lineWidth = 4;
    c.stroke();
    if (u > 0.05) {
      c.save();
      c.translate(u * 38, 0);
      c.beginPath();
      c.moveTo(-36, -200);
      c.lineTo(36, -200);
      c.lineTo(56, -135);
      c.lineTo(38, -10);
      c.lineTo(-38, -10);
      c.lineTo(-56, -135);
      c.closePath();
      c.fillStyle = '#0d131a';
      c.fill();
      c.restore();
    }
    grip = [54, -120];
  } else if (kind === 'gravestone') {
    c.beginPath();
    c.moveTo(-44, 0);
    c.lineTo(-44, -95);
    c.arc(0, -95, 44, Math.PI, 0);
    c.lineTo(44, 0);
    c.closePath();
    c.fillStyle = '#5c696e';
    c.fill();
    c.strokeStyle = '#1b242b';
    c.lineWidth = 3;
    c.stroke();
    L([[-22, -86], [22, -86]], '#263238', 3);
    L([[-18, -68], [18, -68]], '#263238', 2);
  } else if (kind === 'bear-trap') {
    E(0, -8, 46, 14, '#36434a', '#101820');
    if (on) {
      for (let tx = -34; tx <= 34; tx += 14) {
        L([[tx, -16], [tx + 4, -26], [tx + 8, -16]], '#9aa8ad', 2);
      }
    }
  } else if (kind === 'tripod-camera') {
    L([[0, -145], [-46, 0]], '#232e36', 5);
    L([[0, -145], [0, 0]], '#232e36', 5);
    L([[0, -145], [46, 0]], '#232e36', 5);
    R(-34, -182, 68, 38, '#2b3842', '#101820', 6);
    R(34, -174, 18, 22, '#4d606b', '#101820', 3);
    E(-20, -172, 4, 4, on ? '#ef4b4b' : '#4f2424');
    grip = [-12, -162];
  } else if (kind === 'cctv-monitor') {
    R(-86, -135, 172, 135, '#27333b', '#101820', 6);
    for (let cx = 0; cx < 2; cx++) {
      for (let cy = 0; cy < 2; cy++) {
        R(-74 + cx * 78, -123 + cy * 60, 68, 50, on ? '#4e7378' : '#152026', '#101820', 3);
      }
    }
    lightOrigin = [0, -70];
  } else if (kind === 'wheelchair') {
    R(-44, -124, 16, 74, '#3a4952');
    R(-44, -64, 68, 14, '#3a4952');
    c.beginPath();
    c.arc(-22, -44, 42, 0, Math.PI * 2);
    c.strokeStyle = '#89999e';
    c.lineWidth = 5;
    c.stroke();
    c.beginPath();
    c.arc(28, -18, 16, 0, Math.PI * 2);
    c.stroke();
    grip = [-46, -124];
  } else if (kind === 'stretcher') {
    R(-95, -82, 190, 18, '#c5d2d4', '#26343d', 6);
    L([[-68, -64], [-68, 0]], '#75878c', 6);
    L([[68, -64], [68, 0]], '#75878c', 6);
    grip = [-95, -75];
  } else if (kind === 'altar-candles') {
    L([[0, 0], [0, -110]], '#343d42', 6);
    L([[-42, -92], [42, -92]], '#343d42', 5);
    for (const cx of [-42, 0, 42]) {
      R(cx - 5, -124, 10, 32, '#e2ddd0', '#181d22', 2);
      if (on) E(cx, -132, 4, 8, '#ffbe55');
    }
    lightOrigin = [0, -130];
  } else if (kind === 'fuse-box') {
    R(-42, -115, 84, 115, '#4d5d63', '#151e24', 4);
    for (let row = 0; row < 4; row++) {
      R(-22, -96 + row * 22, 18, 10, '#1e282e');
      R(6, -96 + row * 22, 18, 10, row === 2 && !on ? '#b83d3d' : '#1e282e');
    }
    grip = [34, -58];
  } else if (kind === 'rotary-phone') {
    R(-34, -36, 68, 36, '#1f262e', '#0c1014', 8);
    E(0, -18, 14, 14, '#cfd6d4', '#10161c');
    R(-38, -50 - u * 28, 76, 14, '#1f262e', '#0c1014', 6);
    grip = [0, -45 - u * 28];
  } else if (kind === 'radio') {
    R(-48, -56, 96, 56, '#5c4232', '#17110e', 6);
    R(-36, -44, 44, 32, '#3a2e28', '#17110e', 3);
    R(16, -42, 22, 14, on ? '#f2c46d' : '#263136', '#17110e', 2);
    grip = [27, -18];
  } else if (kind === 'wooden-crate') {
    R(-48, -88, 96, 88, '#6e523c', '#211913', 3);
    L([[-44, -84], [44, -4]], '#473425', 6);
  } else if (kind === 'trash-bin') {
    R(-36, -92, 72, 92, '#4a585e', '#182126', 4);
    R(-40, -102 - u * 24, 80, 12, '#627278', '#182126', 4);
    grip = [0, -104 - u * 24];
  } else if (kind === 'jack-o-lantern') {
    E(0, -34, 42, 34, '#c46227', '#26140b');
    if (on) {
      E(-14, -40, 6, 6, '#ffe082');
      E(14, -40, 6, 6, '#ffe082');
      R(-16, -24, 32, 8, '#ffe082', null, 3);
    }
    lightOrigin = [0, -34];
  } else if (kind === 'caution-sign') {
    c.beginPath();
    c.moveTo(-34, 0);
    c.lineTo(-14, -84);
    c.lineTo(14, -84);
    c.lineTo(34, 0);
    c.closePath();
    c.fillStyle = '#d6b045';
    c.fill();
    c.stroke();
  }

  c.restore();
  return {
    grip: [x + scale * grip[0], y + scale * grip[1]],
    lightOrigin: [x + scale * lightOrigin[0], y + scale * lightOrigin[1]],
    mirrorRect,
    center: [x, y - 45 * scale]
  };
}
