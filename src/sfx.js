// Efectos de sonido sintetizados con WebAudio (sin archivos de audio).
let ctx = null;
let muted = false;

function audio(create = true) {
  if (!ctx && create) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx?.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.08, type = 'square', vol = 0.05, slide = 0, delay = 0, create = true) {
  if (muted) return;
  const a = audio(create);
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  // hover no crea el AudioContext: el navegador exige un gesto del usuario primero.
  hover: () => tone(1400, 0.025, 'sine', 0.012, 0, 0, false),
  click: () => tone(700, 0.05, 'square', 0.025),
  good: () => {
    tone(660, 0.1, 'triangle', 0.07);
    tone(990, 0.16, 'triangle', 0.07, 0, 0.08);
  },
  bad: () => tone(220, 0.28, 'sawtooth', 0.05, -120),
  block: () => tone(320, 0.14, 'square', 0.04, -220),
  alarm: () => {
    tone(880, 0.12, 'sawtooth', 0.04);
    tone(660, 0.12, 'sawtooth', 0.04, 0, 0.13);
  },
  ring: () => {
    for (let k = 0; k < 4; k++) tone(k % 2 ? 1320 : 1560, 0.06, 'square', 0.025, 0, k * 0.08);
  },
  tick: () => tone(1800, 0.03, 'square', 0.02),
  door: () => {
    tone(200, 0.15, 'square', 0.04, 150);
    tone(500, 0.1, 'triangle', 0.05, 0, 0.15);
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.07, 0, i * 0.12)),
  toggle() {
    muted = !muted;
    return muted;
  },
  get muted() {
    return muted;
  },
};
