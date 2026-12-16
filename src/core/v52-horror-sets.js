// Reusable 2D scenic sets. Coordinates are normalized to 720x1280.
// Layout anchors are in normalized canvas coordinates; no character mutation.
export const BASE_ENVIRONMENTS = [
  'bedroom', 'living-room', 'corridor', 'hospital', 'abandoned',
  'forest', 'road', 'bus', 'train', 'elevator', 'stairs', 'basement'
];

export const HORROR_ENVIRONMENTS = [
  'cemetery', 'alley', 'cabin', 'attic', 'bathroom', 'kitchen',
  'subway', 'gas-station', 'morgue', 'church', 'tunnel', 'diner'
];

export const ENVIRONMENTS = [...BASE_ENVIRONMENTS, ...HORROR_ENVIRONMENTS];

export const ENV_LAYOUTS = {
  // Original 12 sets
  bedroom: [440, 1050, 365],
  'living-room': [350, 1050, 365],
  corridor: [360, 1070, 380],
  hospital: [355, 1070, 380],
  abandoned: [395, 1050, 365],
  forest: [355, 1080, 375],
  road: [225, 1090, 365],
  bus: [360, 1050, 350],
  train: [345, 1065, 350],
  elevator: [350, 1050, 365],
  stairs: [325, 1120, 315],
  basement: [360, 1080, 365],
  // 12 Horror expansion sets
  cemetery: [360, 1085, 365],
  alley: [360, 1085, 375],
  cabin: [355, 1060, 365],
  attic: [360, 1075, 355],
  bathroom: [350, 1065, 370],
  kitchen: [360, 1065, 365],
  subway: [360, 1085, 375],
  'gas-station': [360, 1090, 365],
  morgue: [360, 1075, 375],
  church: [360, 1085, 370],
  tunnel: [360, 1090, 370],
  diner: [360, 1070, 365]
};

export function drawHorrorEnvironment(ctx, name, {
  width = 720,
  height = 1280,
  time = 0,
  weather = 'none',
  day = false,
  berthNumber = null,
  flicker = 1
} = {}) {
  if (!ENVIRONMENTS.includes(name)) throw Error('Unknown environment: ' + name);
  ctx.save();
  ctx.scale(width / 720, height / 1280);
  const c = ctx;

  const P = (pts, fill, stroke = null, lw = 2) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  };
  const L = (pts, col = '#51606a', w = 2) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  const R = (x, y, w, h, f, s = null, r = 0) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = f;
    c.fill();
    if (s) { c.strokeStyle = s; c.lineWidth = 2; c.stroke(); }
  };
  const E = (x, y, rx, ry, f) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = f;
    c.fill();
  };
  const G = (x, y, x2, y2, ...colors) => {
    const g = c.createLinearGradient(x, y, x2, y2);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  const glow = (x, y, r, col) => {
    const g = c.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, '#00000000');
    E(x, y, r, r, g);
  };
  const text = (s, x, y, size = 20, col = '#d6e4e8') => {
    c.font = `600 ${size}px Arial`;
    c.fillStyle = col;
    c.textAlign = 'center';
    c.fillText(s, x, y);
  };
  const noise = (i) => {
    const n = Math.sin(i * 127.1 + 71.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const metal = (x, y, w, h) =>
    R(x, y, w, h, G(x, y, x + w, y, '#53636c', '#a0a9a9', '#43525b'), '#27333b', 3);

  function windowPane(x, y, w, h, curtain = false) {
    R(x - 9, y - 9, w + 18, h + 18, '#1a2633', '#52616e', 4);
    R(x, y, w, h, G(x, y, x, y + h, day ? '#83aaca' : '#102c4b', day ? '#cbd4cc' : '#426b86'));
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    for (let i = 0; i < 12; i++) {
      const a = x + (i * w) / 11, b = y + h * (0.48 + noise(i) * 0.35);
      P([[a - 15, y + h], [a, b - 45], [a + 20, y + h]], '#162e42');
    }
    E(x + w * 0.72, y + h * 0.22, w * 0.085, w * 0.085, day ? '#fff1c0' : '#c6e2e9');
    if (weather === 'rain') {
      for (let i = 0; i < 38; i++) {
        const a = x + noise(i + 31) * w, b = y + ((noise(i + 12) * h + time * 140) % h);
        L([[a, b], [a - 7, b + 21]], '#b9e0ef65', 1);
      }
    }
    c.restore();
    L([[x + w / 2, y], [x + w / 2, y + h]], '#172633', 7);
    L([[x, y + h * 0.53], [x + w, y + h * 0.53]], '#172633', 7);
    R(x - 13, y + h, w + 26, 12, '#74818a');
    if (curtain) {
      for (const side of [0, 1]) {
        const a = x - 20 + side * (w - 18);
        P([
          [a, y - 18], [a + 40, y - 18], [a + 27, y + h * 0.53],
          [a + 42, y + h + 16], [a - 5, y + h + 16], [a + 7, y + h * 0.53]
        ], G(a, y, a + 42, y, '#493e42', '#8b6970', '#40343e'));
      }
      L([[x - 25, y - 23], [x + w + 25, y - 23]], '#8a8177', 6);
    }
  }

  function room(wall = '#455566', floor = '#474645', ceil = '#253340', backY = 835) {
    R(0, 0, 720, 1280, wall);
    P([[0, 0], [720, 0], [575, 185], [145, 185]], ceil);
    P([[0, 0], [145, 185], [145, backY], [0, 1120]], G(0, 0, 145, 0, '#172530', wall));
    P([[720, 0], [575, 185], [575, backY], [720, 1120]], G(575, 0, 720, 0, wall, '#1c2730'));
    R(145, 185, 430, backY - 185, G(0, 185, 0, backY, wall, '#263440'));
    P([[0, 1120], [145, backY], [575, backY], [720, 1120], [720, 1280], [0, 1280]], G(0, backY, 0, 1280, floor, '#202831'));
    L([[0, 1120], [145, backY], [575, backY], [720, 1120]], '#17202a', 9);
    for (let i = -4; i <= 4; i++) L([[360 + i * 45, backY], [360 + i * 190, 1280]], '#1b242c80', 2);
    for (let i = 1; i < 9; i++) {
      const y = backY + (1280 - backY) * (i / 9) ** 1.7;
      L([[0, y], [720, y]], '#17232a60', 2);
    }
    L([[145, backY - 14], [575, backY - 14]], '#a3a0a345', 3);
    L([[0, 1105], [145, backY - 14]], '#a3a0a345', 3);
    L([[575, backY - 14], [720, 1105]], '#a3a0a345', 3);
  }

  function ceilingLight(x, y, w = 95, warm = false) {
    P([[x - w / 2, y], [x + w / 2, y], [x + w * 0.65, y + 26], [x - w * 0.65, y + 26]], '#25303a', '#82929a');
    R(x - w / 2 + 5, y + 5, w - 10, 11, warm ? '#ffe0a5' : '#d5eff5');
    glow(x, y + 25, 125, warm ? '#ffc06c28' : '#c7e9ff28');
  }

  function door(x, y, w, h, label = '', old = false) {
    R(x - 8, y - 7, w + 16, h + 10, '#19232e', '#7a8587', 2);
    R(x, y, w, h, G(x, y, x + w, y, old ? '#413b35' : '#35434c', old ? '#71584a' : '#63717a', old ? '#3c302c' : '#35414a'));
    R(x + 12, y + 16, w - 24, h * 0.37, '#263541', '#687982', 2);
    R(x + 12, y + h * 0.46, w - 24, h * 0.43, old ? '#4b3d35' : '#34454f', '#687982', 2);
    E(x + w - 20, y + h * 0.57, 6, 6, '#c3b396');
    if (label) text(label, x + w / 2, y + 46, 18);
  }

  function organicTree(x, y, h, w, col, highlight, seed) {
    const bend = (noise(seed) - 0.5) * h * 0.19, top = x + bend;
    c.beginPath();
    c.moveTo(x - w * 0.85, y);
    c.bezierCurveTo(x - w * 0.3, y - h * 0.13, x - w * 0.48, y - h * 0.53, top - w * 0.14, y - h);
    c.lineTo(top + w * 0.13, y - h);
    c.bezierCurveTo(x + w * 0.4, y - h * 0.62, x + w * 0.28, y - h * 0.13, x + w * 0.85, y);
    c.quadraticCurveTo(x, y - 8, x - w * 0.85, y);
    c.fillStyle = G(x - w, y, x + w, y, col, highlight, col);
    c.fill();
    for (let j = 0; j < 6; j++) {
      const side = j % 2 ? 1 : -1, by = y - h * (0.35 + j * 0.095), xx = x + (bend * (y - by)) / h, dx = h * (0.13 + noise(seed + j) * 0.12) * side;
      c.beginPath();
      c.moveTo(xx, by);
      c.quadraticCurveTo(xx + dx * 0.45, by - h * 0.035, xx + dx, by - h * 0.18);
      c.strokeStyle = col;
      c.lineWidth = Math.max(1, w * (0.26 - j * 0.026));
      c.lineCap = 'round';
      c.stroke();
    }
  }

  // --- Original 12 sets (compact delegation preserved) ---
  if (name === 'bedroom') {
    room('#52616e', '#6b6258'); windowPane(180, 285, 205, 270, true); door(455, 374, 96, 460, '', true);
    R(75, 685, 250, 110, '#5d4a40', '#222d35', 9); P([[75, 777], [325, 777], [362, 860], [55, 860]], '#9fb3c5', '#283846');
    P([[68, 819], [345, 819], [362, 865], [55, 865]], '#4f6681', '#1e3344');
    R(335, 810, 100, 130, '#6d5040', '#30323a', 3); R(352, 809, 50, 14, '#27313a', '#695f59', 3); text('03:00', 377, 819, 10, '#a6d4db');
  }
  if (name === 'living-room') {
    room('#6b635d', '#66584d'); windowPane(385, 290, 160, 260, true);
    R(82, 740, 310, 115, '#917969', '#463c38', 22); R(70, 829, 335, 90, '#73645d', '#352e2d', 20);
    R(350, 922, 170, 17, '#b59979'); L([[365, 938], [357, 1004]], '#6e5342', 12); L([[503, 938], [509, 1004]], '#6e5342', 12);
  }
  if (name === 'corridor' || name === 'hospital' || name === 'abandoned') {
    const hosp = name === 'hospital', ab = name === 'abandoned';
    room(hosp ? '#6e929d' : ab ? '#555350' : '#68564a', hosp ? '#7c969d' : ab ? '#4e493f' : '#756350');
    windowPane(175, 265, 195, 240, !hosp && !ab);
    door(445, 382, 108, 452, hosp ? 'WARD 03' : '', ab);
  }
  if (name === 'forest') {
    R(0, 0, 720, 1280, G(0, 0, 0, 1000, '#101b30', '#293e50', '#4d666a', '#273936'));
    glow(425, 250, 300, '#bad5df38'); E(426, 229, 38, 38, '#d5e2df');
    R(0, 630, 720, 650, G(0, 630, 0, 1280, '#344943', '#182921', '#25332e'));
    for (let i = 0; i < 18; i++) organicTree(noise(510 + i) * 780 - 30, 700 + (i % 3) * 140, 260 + (i % 3) * 160, 18 + (i % 3) * 10, '#1b3135', '#364d4a', i * 19);
  }
  if (name === 'road') {
    R(0, 0, 720, 1280, G(0, 0, 0, 850, '#142033', '#354757', '#263b40'));
    R(0, 614, 720, 666, G(0, 614, 0, 1280, '#3e514b', '#1b2a29'));
    P([[382, 614], [398, 614], [810, 1280], [-125, 1280]], G(0, 614, 0, 1280, '#525b63', '#202b34'));
  }
  if (name === 'bus' || name === 'train' || name === 'elevator' || name === 'stairs' || name === 'basement') {
    room('#3d4e58', '#343e44', '#23313a', 835);
    if (name === 'elevator') { R(143, 215, 434, 620, '#546771', '#a2aeb0', 4); L([[360, 226], [360, 831]], '#1c2d36', 5); R(297, 149, 126, 52, '#131d25', '#687c84', 5); text('13', 360, 185, 34, '#ef735f'); }
    if (name === 'stairs') { for (let j = 0; j < 9; j++) { const y = 650 + j * 49, x = 200 - j * 19, w = 330 + j * 29; P([[x, y], [x + w, y], [x + w + 20, y + 21], [x - 13, y + 21]], '#7b8586', '#39464c'); } }
    if (name === 'basement') { door(378, 380, 155, 455, '', true); L([[360, 0], [360, 220]], '#77786b', 5); E(360, 225, 17, 24, '#ffdc99'); glow(360, 235, 260, '#ffb86845'); }
  }

  // --- 12 NEW DEDICATED HORROR ENVIRONMENTS ---

  if (name === 'cemetery') {
    R(0, 0, 720, 1280, G(0, 0, 0, 820, day ? '#6f8594' : '#091426', day ? '#a5b5b8' : '#243a4d', '#1c2c35'));
    E(540, 185, 48, 48, day ? '#fff1c2' : '#d8eaf0');
    glow(540, 185, 210, day ? '#ffeab035' : '#a7d6ea35');
    // Distant gothic chapel silhouette
    P([[115, 650], [115, 490], [155, 415], [195, 490], [195, 650]], '#162430');
    P([[145, 415], [155, 345], [165, 415]], '#121e28');
    // Ground & rolling hill
    P([[0, 645], [260, 615], [510, 635], [720, 610], [720, 1280], [0, 1280]], G(0, 615, 0, 1280, '#273835', '#13201e', '#0d1717'));
    // Wrought-iron spike fence & crooked gate
    L([[0, 665], [295, 665]], '#111a22', 5);
    L([[425, 665], [720, 665]], '#111a22', 5);
    for (let x = 18; x < 710; x += 26) {
      if (x > 295 && x < 425) continue;
      L([[x, 595], [x, 695]], '#141f28', 4);
      P([[x - 4, 595], [x, 583], [x + 4, 595]], '#1c2934');
    }
    // Tilted open iron gate leaves
    P([[295, 592], [348, 604], [348, 698], [295, 695]], null, '#152029', 4);
    P([[425, 592], [374, 584], [374, 686], [425, 695]], null, '#152029', 4);
    // Headstones & crosses
    const stones = [
      [115, 845, 68, 118, -0.05, true],
      [255, 795, 52, 92, 0.04, false],
      [485, 815, 60, 108, -0.03, false],
      [605, 875, 74, 130, 0.07, true],
      [155, 1020, 86, 145, -0.04, false],
      [565, 1045, 82, 138, 0.05, true]
    ];
    for (const [sx, sy, sw, sh, tilt, cross] of stones) {
      c.save();
      c.translate(sx, sy);
      c.rotate(tilt);
      if (cross) {
        R(-sw * 0.16, -sh, sw * 0.32, sh, '#4d5b61', '#1a242b', 3);
        R(-sw * 0.45, -sh * 0.74, sw * 0.9, sh * 0.2, '#4d5b61', '#1a242b', 3);
      } else {
        P([[-sw / 2, 0], [-sw / 2, -sh * 0.72], [0, -sh], [sw / 2, -sh * 0.72], [sw / 2, 0]], G(0, -sh, 0, 0, '#5a686e', '#354147'), '#1a242b', 3);
        L([[-sw * 0.25, -sh * 0.56], [sw * 0.25, -sh * 0.56]], '#243036', 2);
        L([[-sw * 0.2, -sh * 0.42], [sw * 0.2, -sh * 0.42]], '#243036', 2);
      }
      c.restore();
    }
    organicTree(42, 920, 560, 34, '#0f1b20', '#26383b', 91);
    organicTree(688, 940, 590, 38, '#0f1b20', '#26383b', 92);
  }

  if (name === 'alley') {
    R(0, 0, 720, 1280, '#0c1522');
    // Narrow 1-point perspective brick canyon
    P([[0, 0], [235, 310], [235, 845], [0, 1180]], G(0, 0, 235, 0, '#2a2223', '#493938'));
    P([[720, 0], [485, 310], [485, 845], [720, 1180]], G(485, 0, 720, 0, '#443534', '#241d1f'));
    R(235, 310, 250, 535, '#16202b');
    // Wet asphalt alley ground with puddle reflection
    P([[0, 1180], [235, 845], [485, 845], [720, 1180], [720, 1280], [0, 1280]], G(0, 845, 0, 1280, '#252f38', '#111820'));
    E(355, 1065, 155, 42, '#344c5e88');
    // Brick coursing & fire escape
    for (let y = 140; y < 920; y += 44) {
      L([[0, y], [235, 310 + (y - 140) * 0.65]], '#1d171866', 2);
      L([[720, y], [485, 310 + (y - 140) * 0.65]], '#1d171866', 2);
    }
    // Fire escape landings & diagonal ladder
    for (const fy of [380, 580]) {
      L([[15, fy], [165, fy + 48]], '#162028', 7);
      L([[15, fy - 42], [165, fy + 6]], '#162028', 4);
      L([[145, fy + 48], [95, fy + 185]], '#18242e', 5);
    }
    // Metal dumpster on right
    P([[505, 835], [685, 895], [685, 1085], [505, 995]], '#283c38', '#111a18', 3);
    P([[500, 822], [692, 884], [678, 902], [492, 838]], '#1c2a28', '#0d1413', 2);
    // Flickering wall sconce
    const fl = 0.65 + 0.35 * Math.sin(time * 19) * flicker;
    R(468, 455, 22, 16, '#ffe29e', '#2a333b', 4);
    glow(472, 465, 185 * fl, '#ffbe6642');
    glow(355, 1065, 130 * fl, '#ffbe6622');
  }

  if (name === 'cabin') {
    room('#4c382b', '#473527', '#2b1f18', 835);
    // Horizontal timber log seams
    for (let y = 195; y < 835; y += 46) {
      L([[145, y], [575, y]], '#261a12', 4);
      L([[145, y + 4], [575, y + 4]], '#6b513e55', 2);
    }
    windowPane(175, 290, 175, 225, true);
    door(445, 375, 105, 460, '', true);
    // Stone hearth / fireplace on left foreground
    P([[25, 620], [142, 655], [142, 1055], [25, 1110]], '#4c5254', '#222729', 3);
    P([[45, 795], [125, 815], [125, 1035], [45, 1075]], '#14181a');
    glow(85, 995, 150, '#ff7b3848');
    E(85, 1015, 26, 12, '#ff9848');
  }

  if (name === 'attic') {
    R(0, 0, 720, 1280, '#1e2229');
    // Steep A-frame pitched roof walls
    P([[0, 480], [360, 85], [720, 480], [720, 1280], [0, 1280]], '#322c28');
    P([[0, 1110], [160, 845], [560, 845], [720, 1110], [720, 1280], [0, 1280]], G(0, 845, 0, 1280, '#4f4033', '#231c17'));
    // Diagonal roof rafters
    for (let i = 0; i < 6; i++) {
      const k = i / 5;
      L([[360, 85 + k * 140], [20 + k * 140, 480 + k * 365]], '#211914', 14);
      L([[360, 85 + k * 140], [700 - k * 140, 480 + k * 365]], '#211914', 14);
    }
    // Circular gable window with moonlight shaft
    E(360, 415, 68, 68, '#172633');
    E(360, 415, 58, 58, day ? '#9ab8c9' : '#254866');
    L([[302, 415], [418, 415]], '#172633', 5);
    L([[360, 357], [360, 473]], '#172633', 5);
    P([[310, 455], [410, 455], [540, 1080], [190, 1080]], G(0, 455, 0, 1080, '#9cc4dc24', '#9cc4dc05'));
    // Sheet-draped antique furniture & boxes
    P([[155, 860], [185, 695], [275, 685], [305, 860]], '#8c9496', '#3c4347', 2);
    R(465, 765, 115, 95, '#66503c', '#292019', 3);
    R(485, 695, 85, 70, '#786048', '#292019', 3);
  }

  if (name === 'bathroom') {
    room('#5c7378', '#4d5d61', '#344449', 840);
    // Ceramic tile grid
    for (let y = 200; y < 840; y += 45) L([[145, y], [575, y]], '#35474c55', 1.5);
    for (let x = 165; x < 575; x += 52) L([[x, 200], [x, 840]], '#35474c55', 1.5);
    // Medicine cabinet mirror frame (aligns with glassReflection)
    R(255, 315, 210, 265, '#253338', '#8ea1a6', 5);
    R(265, 325, 190, 245, G(265, 325, 455, 570, '#4d6873', '#273a42'));
    ceilingLight(360, 268, 175, false);
    // Porcelain sink & pedestal
    R(260, 650, 200, 36, '#cad6d8', '#52656b', 10);
    R(325, 686, 70, 165, '#b6c5c8', '#52656b', 6);
    // Shower curtain on right
    R(495, 260, 95, 595, G(495, 0, 590, 0, '#7c8f91', '#48595c', '#6c7e80'), '#2c3a3e', 3);
  }

  if (name === 'kitchen') {
    room('#57524c', '#4a4642', '#2d2d30', 835);
    // Upper & lower cabinets
    R(160, 235, 235, 165, '#493a31', '#221c18', 3);
    L([[277, 235], [277, 400]], '#221c18', 3);
    R(150, 615, 265, 220, '#493a31', '#221c18', 3);
    R(145, 603, 275, 16, '#8b918e', '#2d3336', 2);
    // Refrigerator on right
    R(435, 355, 130, 480, G(435, 0, 565, 0, '#9aa6a8', '#6f7d80'), '#263136', 6);
    L([[435, 520], [565, 520]], '#263136', 4);
    R(452, 415, 10, 75, '#cad4d6', null, 3);
    R(452, 555, 10, 115, '#cad4d6', null, 3);
    ceilingLight(360, 120, 130, true);
  }

  if (name === 'subway') {
    R(0, 0, 720, 1280, '#222d36');
    // Vaulted concrete station ceiling & tiled wall
    P([[0, 0], [720, 0], [720, 340], [0, 340]], G(0, 0, 0, 340, '#18222b', '#3a4b56'));
    R(0, 340, 720, 535, '#596b70');
    for (let y = 360; y < 860; y += 38) L([[0, y], [720, y]], '#35454a55', 1.5);
    // Station plaque & route board
    R(235, 420, 250, 64, '#13202b', '#b8c4c2', 3);
    text('BLACKWOOD  ST', 360, 460, 20, '#e5eadc');
    // Platform & yellow tactile safety edge
    R(0, 875, 720, 240, G(0, 875, 0, 1115, '#525c61', '#2f3940'));
    R(0, 1095, 720, 22, '#d8b24c');
    // Dark track pit in foreground bottom
    R(0, 1117, 720, 163, '#0b1117');
    L([[0, 1165], [720, 1165]], '#5e6e75', 5);
    L([[0, 1225], [720, 1225]], '#46545b', 5);
    ceilingLight(180, 255, 150, false);
    ceilingLight(540, 255, 150, false);
  }

  if (name === 'gas-station') {
    R(0, 0, 720, 1280, G(0, 0, 0, 820, '#0a1424', '#1d3142', '#17262d'));
    // Illuminated canopy roof
    R(45, 235, 630, 68, '#263847', '#899ca3', 3);
    R(45, 290, 630, 14, '#c9463d');
    ceilingLight(220, 303, 140, false);
    ceilingLight(500, 303, 140, false);
    // Support pillars & convenience store storefront
    R(95, 303, 24, 575, '#6d7d82');
    R(601, 303, 24, 575, '#6d7d82');
    R(150, 455, 420, 420, '#22333e', '#586b73', 4);
    R(175, 495, 230, 245, '#3b5f6e', '#8aa1a8', 3);
    R(220, 520, 92, 36, '#141d24', '#d85858', 2);
    text('OPEN', 266, 545, 20, '#ff6b6b');
    // Two fuel pumps
    for (const px of [210, 445]) {
      R(px, 645, 68, 235, '#8c3b38', '#222930', 6);
      R(px + 10, 668, 48, 44, '#c8d6d4', '#1d272e', 3);
    }
    // Forecourt concrete
    R(0, 875, 720, 405, G(0, 875, 0, 1280, '#444e54', '#1e272e'));
  }

  if (name === 'morgue') {
    room('#577178', '#5c7278', '#384c52', 845);
    ceilingLight(360, 115, 220, false);
    // Stainless steel refrigerated body-drawer bank on back wall
    R(185, 265, 350, 560, '#6c8288', '#24343b', 4);
    for (let col = 0; col < 2; col++) {
      for (let row = 0; row < 3; row++) {
        const dx = 198 + col * 166, dy = 282 + row * 176;
        metal(dx, dy, 156, 162);
        R(dx + 52, dy + 22, 52, 22, '#dce4e2', '#35464d', 2);
        text(`0${row * 2 + col + 1}`, dx + 78, dy + 38, 13, '#223138');
        R(dx + 44, dy + 118, 68, 10, '#2c3d45', null, 3);
      }
    }
    // Autopsy examination table in foreground
    metal(215, 885, 290, 24);
    metal(255, 909, 18, 165);
    metal(447, 909, 18, 165);
  }

  if (name === 'church') {
    room('#393d47', '#3b3330', '#1f232b', 835);
    // Pointed gothic lancet stained-glass windows
    for (const wx of [205, 435]) {
      P([[wx, 540], [wx, 310], [wx + 40, 235], [wx + 80, 310], [wx + 80, 540]], G(0, 235, 0, 540, '#2a4c6e', '#63435c', '#264459'), '#8e9ba0', 4);
      L([[wx + 40, 235], [wx + 40, 540]], '#1a232c', 3);
      L([[wx, 385], [wx + 80, 385]], '#1a232c', 3);
    }
    // Rows of wooden pews flanking central aisle
    for (let row = 0; row < 4; row++) {
      const y = 760 + row * 82, spread = row * 28;
      R(55 - spread * 0.4, y, 225 + spread * 0.4, 48, '#4a3529', '#1f1713', 4);
      R(440, y, 225 + spread * 0.4, 48, '#4a3529', '#1f1713', 4);
    }
    // Central red runner carpet
    P([[315, 835], [405, 835], [465, 1280], [255, 1280]], '#5c262b');
  }

  if (name === 'tunnel') {
    R(0, 0, 720, 1280, '#101820');
    // Concentric concrete underpass rings receding into darkness
    for (let i = 0; i < 7; i++) {
      const z = 1 - i * 0.12, rx = 390 * z, ry = 540 * z, cy = 690 - i * 16;
      c.beginPath();
      c.ellipse(360, cy, rx, ry, 0, Math.PI, 0);
      c.lineTo(360 + rx, cy + 430 * z);
      c.lineTo(360 - rx, cy + 430 * z);
      c.closePath();
      c.fillStyle = i % 2 ? '#36444c' : '#29353d';
      c.fill();
      c.strokeStyle = '#182229';
      c.lineWidth = 4;
      c.stroke();
    }
    P([[0, 1120], [255, 860], [465, 860], [720, 1120], [720, 1280], [0, 1280]], G(0, 860, 0, 1280, '#38444a', '#1b242b'));
    ceilingLight(360, 185, 110, true);
  }

  if (name === 'diner') {
    room('#4d4644', '#383d42', '#26292e', 835);
    windowPane(165, 275, 390, 260, false);
    // Red vinyl diner booths
    R(85, 695, 175, 165, '#7c2b30', '#231618', 12);
    R(460, 695, 175, 165, '#7c2b30', '#231618', 12);
    R(260, 755, 200, 18, '#c5cecf', '#38444a', 3);
    R(348, 773, 24, 115, '#869599');
    // Checkerboard floor hint
    for (let k = -3; k <= 3; k++) L([[360 + k * 55, 835], [360 + k * 195, 1280]], '#c8d0d022', 3);
    ceilingLight(360, 130, 150, true);
  }

  // Atmospheric overlays
  if (weather === 'rain') {
    for (let i = 0; i < 100; i++) {
      const x = noise(i + 300) * 760, y = (noise(i + 600) * 1280 + time * (240 + noise(i) * 180)) % 1280;
      L([[x, y], [x - 14, y + 42]], '#c1e4ef38', 1.5);
    }
  }
  if (weather === 'fog') {
    for (let i = 0; i < 4; i++) {
      const y = 710 + i * 115 + Math.sin(time * 0.3 + i) * 15;
      R(0, y, 720, 75, G(0, y, 0, y + 75, '#a8c8cd00', '#a8c8cd35', '#a8c8cd00'));
    }
  }

  const vignette = c.createRadialGradient(360, 690, 260, 360, 690, 830);
  vignette.addColorStop(0, '#00000000');
  vignette.addColorStop(1, '#050b1666');
  R(0, 0, 720, 1280, vignette);
  ctx.restore();
  return ENV_LAYOUTS[name].slice();
}
