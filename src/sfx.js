// Audio del juego: efectos sintetizados con WebAudio (sin archivos) y buses de mezcla.
import { settings } from './settings.js';
let ctx = null;
let master = null;
let sfxBus = null;
let musicBus = null;
let noiseBuf = null;
let muted = false;

/** Devuelve el AudioContext (lo crea si hace falta; los navegadores exigen un gesto del usuario). */
export function audio(create = true) {
  if (!ctx && create) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : settings.master / 10;
      master.connect(ctx.destination);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = (settings.sfx / 10) * 0.9;
      sfxBus.connect(master);
      musicBus = ctx.createGain();
      musicBus.gain.value = (settings.music / 10) * 0.6;
      musicBus.connect(master);
    } catch {
      return null;
    }
  }
  if (ctx?.state === 'suspended') ctx.resume();
  return ctx;
}

export const buses = () => ({ master, sfx: sfxBus, music: musicBus });

function noiseBuffer(a) {
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

/** Nota simple con envolvente. `out` permite enrutar a otro bus (la música usa esto). */
export function tone(freq, dur = 0.08, type = 'square', vol = 0.05, slide = 0, delay = 0, create = true, out = null, at = null) {
  const a = audio(create);
  if (!a) return;
  const t = at ?? a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(0.01, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out ?? sfxBus);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Ráfaga de ruido filtrado (percusión, golpes, pasos). */
export function noise(dur = 0.05, vol = 0.05, type = 'highpass', freq = 4000, delay = 0, out = null, at = null) {
  const a = audio();
  if (!a) return;
  const t = at ?? a.currentTime + delay;
  const s = a.createBufferSource();
  s.buffer = noiseBuffer(a);
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out ?? sfxBus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.02);
}

const pitchOf = (name) => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return 260 + (h % 9) * 45;
};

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
  /** Puerta corrediza automática: soplido neumático suave. */
  slide: () => {
    noise(0.28, 0.02, 'bandpass', 700);
    tone(320, 0.18, 'sine', 0.018, 120, 0.02);
  },
  door: () => {
    tone(200, 0.15, 'square', 0.04, 150);
    tone(500, 0.1, 'triangle', 0.05, 0, 0.15);
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.07, 0, i * 0.12)),
  /** Voz pixel de los diálogos: cada personaje tiene su propio tono. */
  voice: (speaker) => {
    if (!speaker) return tone(170 + Math.random() * 20, 0.035, 'triangle', 0.02, 0, 0, false);
    tone(pitchOf(speaker) * (0.94 + Math.random() * 0.12), 0.04, 'square', 0.018, 0, 0, false);
  },
  step: () => noise(0.035, 0.018, 'bandpass', 900 + Math.random() * 300),
  /** Fanfarria al obtener un objeto. */
  itemGet: () => {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i === 4 ? 0.5 : 0.12, 'square', 0.045, 0, i * 0.1));
    [659, 784, 1047].forEach((f) => tone(f, 0.6, 'triangle', 0.04, 0, 0.5));
  },
  questNew: () => [392, 523, 659].forEach((f, i) => tone(f, 0.16, 'triangle', 0.06, 0, i * 0.11)),
  questDone: () => {
    [523, 659, 784].forEach((f, i) => tone(f, 0.12, 'square', 0.04, 0, i * 0.09));
    [523, 784, 1047].forEach((f) => tone(f, 0.55, 'triangle', 0.05, 0, 0.3));
  },
  swing: () => noise(0.12, 0.05, 'bandpass', 2200),
  hit: () => {
    tone(180, 0.12, 'square', 0.05, -90);
    noise(0.06, 0.05, 'highpass', 3000);
  },
  enemyDie: () => [880, 660, 440, 220].forEach((f, i) => tone(f, 0.07, 'square', 0.035, 0, i * 0.05)),
  hurt: () => tone(300, 0.25, 'sawtooth', 0.06, -200),
  heart: () => [988, 1319].forEach((f, i) => tone(f, 0.12, 'triangle', 0.06, 0, i * 0.08)),
  scan: () => [440, 554, 659, 880].forEach((f, i) => tone(f, 0.08, 'sine', 0.05, 0, i * 0.06)),
  menu: () => tone(1046, 0.06, 'triangle', 0.04),
  toggle() {
    muted = !muted;
    applyVolumes();
    return muted;
  },
  get muted() {
    return muted;
  },
};

/** Aplica los volúmenes guardados en las opciones (general, música y efectos). */
export function applyVolumes() {
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(muted ? 0 : settings.master / 10, t, 0.05);
  sfxBus.gain.setTargetAtTime((settings.sfx / 10) * 0.9, t, 0.05);
  musicBus.gain.setTargetAtTime((settings.music / 10) * 0.6, t, 0.05);
}
