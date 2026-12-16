export const EXTRA_PERF = {
  dread:      [17, 21,  7, -1,  9, -3,  4, 13, -4,  2,  0, 0.25, 0,    0, -0.04,  0.03, 28,  7, 11, 0],
  pleading:   [16, 18, 11, -3, 10, -4,  2, 14, -6,  4,  0, 0,    0, 0.25,  0.06,  0.05, 34,  4,  8, 0],
  determined: [15, 12, 10,  6, -7,  3, -1, 14, -3,  1, -1, 0.15, 0,    0, -0.02, -0.03, 10,  4,  2, 0],
  startled:   [18, 24,  7,  0,  6,  2,  6, 15, -9, 14,  0, 0.30, 0,    0, -0.05, -0.08, 42, 15, 12, 0]
};

export function mouthShapeAt(mouth, t, speaker) {
  if (!mouth || speaker === 'narrator' || !Number.isFinite(t) || t < 0) {
    return { open: 0, wide: 0, round: 0 };
  }
  const fps = mouth.fps ?? 30;
  const f = t * fps, i = Math.floor(f), u = f - i;
  const vis = speaker === undefined ? mouth.visemes : mouth.speakerVisemes?.[speaker];
  if (vis && vis.open) {
    const sample = (arr) => (arr[i] ?? 0) * (1 - u) + (arr[i + 1] ?? 0) * u;
    return { open: sample(vis.open), wide: sample(vis.wide || []), round: sample(vis.round || []) };
  }
  const v = speaker === undefined ? mouth.values : mouth.speakers?.[speaker];
  const amp = v ? (v[i] ?? 0) * (1 - u) + (v[i + 1] ?? 0) * u : 0;
  return { open: amp, wide: amp * 0.25, round: 0 };
}

export function applySpeech(perf, mouth, t, speaker) {
  const s = mouthShapeAt(mouth, t, speaker);
  if (s.open <= 0.01 && s.wide <= 0.01 && s.round <= 0.01) return perf;
  const v = perf.v.slice();
  v[7] = Math.max(7, v[7] + s.wide * 6 - s.round * 5.5);   // mouth width (spread vs rounded O/U)
  v[8] = Math.min(v[8], -2 - s.open * 10);                 // upper lip lift
  v[9] = Math.max(v[9], s.open * 18 + s.round * 4);        // jaw drop
  return { ...perf, v };
}

export function resolveWorldGaze(headWorldX, headWorldY, targetWorld, dir = 1, maxRange = 260) {
  if (!targetWorld) return [0, 0];
  const dx = (targetWorld[0] - headWorldX) * dir;
  const dy = targetWorld[1] - headWorldY;
  const norm = (val) => Math.max(-1, Math.min(1, val / maxRange));
  return [norm(dx), norm(dy)];
}

export function autoBlinks(duration, seed = 1) {
  const out = [];
  let t = 0.65 + ((seed * 1.618) % 0.9);
  let k = 0;
  while (t < duration - 0.25) {
    out.push(+t.toFixed(3));
    if (k % 4 === 2 && t + 0.26 < duration) out.push(+(t + 0.24).toFixed(3)); // natural double-blink
    t += 2.4 + (((seed + k * 7) * 0.7548) % 1.8);
    k++;
  }
  return out;
}
