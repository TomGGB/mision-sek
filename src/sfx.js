// Audio del juego: efectos sintetizados con WebAudio (sin archivos) y buses de mezcla.
import { settings } from './settings.js';
let ctx = null;
let master = null;
let sfxBus = null;
let musicBus = null;
let noiseBuf = null;
let sfxWet = null;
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
      ctx = null;
      return null;
    }
  }
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export const buses = () => ({ master, sfx: sfxBus, music: musicBus });

/** Búfer de ruido blanco compartido (2 s, mono). */
export function noiseBuffer(a) {
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

/** Respuesta al impulso procedural (ruido estéreo con caída) para ConvolverNode. */
export function impulse(a, secs = 1.8, decay = 3) {
  const len = Math.max(1, Math.floor(a.sampleRate * secs));
  const b = a.createBuffer(2, len, a.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay;
  }
  return b;
}

/** Desconecta los nodos cuando termina la fuente (evita fugas). */
export function autoDispose(src, nodes) {
  src.onended = () => {
    for (const n of nodes) {
      try {
        n.disconnect();
      } catch {}
    }
  };
}

/** Entrada al bus de efectos con una reverb pequeña (seco + húmedo). */
function wet() {
  const a = audio();
  if (!a) return null;
  if (!sfxWet) {
    sfxWet = a.createGain();
    sfxWet.connect(sfxBus);
    const cv = a.createConvolver();
    cv.buffer = impulse(a, 0.9, 4);
    const wg = a.createGain();
    wg.gain.value = 0.2;
    sfxWet.connect(cv).connect(wg).connect(sfxBus);
  }
  return sfxWet;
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
  autoDispose(o, [o, g]);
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
  s.loop = true;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out ?? sfxBus);
  autoDispose(s, [s, f, g]);
  s.start(t, Math.random() * 1.2);
  s.stop(t + dur + 0.02);
}

/** Barrido de ruido filtrado (whoosh). */
function sweep(dur, vol, f0, f1, q = 1.2, delay = 0, out = null) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const s = a.createBufferSource();
  s.buffer = noiseBuffer(a);
  s.loop = true;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out ?? sfxBus);
  autoDispose(s, [s, f, g]);
  s.start(t, Math.random());
  s.stop(t + dur + 0.02);
}

const pitchOf = (name) => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return 260 + (h % 9) * 45;
};
const rnd = (a, b) => a + Math.random() * (b - a);

export const sfx = {
  // hover no crea el AudioContext: el navegador exige un gesto del usuario primero.
  hover: () => tone(1400, 0.025, 'sine', 0.012, 0, 0, false),
  click: () => {
    tone(700, 0.045, 'square', 0.02);
    tone(1400, 0.025, 'sine', 0.012);
  },
  good: () => {
    const w = wet();
    tone(660, 0.1, 'triangle', 0.06, 0, 0, true, w);
    tone(990, 0.18, 'triangle', 0.06, 0, 0.08, true, w);
    tone(1980, 0.14, 'sine', 0.015, 0, 0.09, true, w);
  },
  bad: () => {
    tone(220, 0.28, 'sawtooth', 0.04, -120);
    tone(233, 0.26, 'square', 0.015, -130, 0.01);
    noise(0.08, 0.02, 'lowpass', 400);
  },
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
    const w = wet();
    tone(200, 0.15, 'square', 0.035, 150);
    noise(0.05, 0.03, 'lowpass', 900, 0.14, w);
    tone(500, 0.1, 'triangle', 0.045, 0, 0.15, true, w);
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.07, 0, i * 0.12)),
  /** Voz pixel de los diálogos: cada personaje tiene su propio tono. */
  voice: (speaker) => {
    if (!speaker) return tone(170 + Math.random() * 20, 0.035, 'triangle', 0.02, 0, 0, false);
    tone(pitchOf(speaker) * (0.94 + Math.random() * 0.12), 0.04, 'square', 0.018, 0, 0, false);
  },
  /**
   * Paso. kind: 'office' (por defecto), 'marble' (taco nítido), 'carpet' (alfombra, apagado),
   * 'metal' (piso técnico elevado de la sala de servidores, con leve resonancia).
   */
  step: (kind = 'office') => {
    const v = rnd(0.8, 1.15);
    const p = rnd(0.9, 1.12);
    if (kind === 'marble') {
      noise(0.022, 0.02 * v, 'highpass', 2600 * p, 0, wet());
      tone(1900 * p, 0.018, 'sine', 0.006 * v, 0, 0, true, wet());
    } else if (kind === 'carpet') {
      noise(0.055, 0.02 * v, 'lowpass', 520 * p);
    } else if (kind === 'metal') {
      noise(0.03, 0.018 * v, 'bandpass', 1700 * p);
      tone(620 * p, 0.12, 'triangle', 0.006 * v, 0, 0, true, wet());
      tone(1480 * p, 0.06, 'sine', 0.003 * v);
    } else {
      noise(0.035, 0.018 * v, 'bandpass', (900 + Math.random() * 300) * p);
    }
  },
  /** Latido doble y grave (tensión del último minuto). */
  heartbeat: () => {
    tone(62, 0.16, 'sine', 0.13, -22);
    noise(0.06, 0.025, 'lowpass', 160);
    tone(55, 0.2, 'sine', 0.09, -18, 0.2);
    noise(0.06, 0.018, 'lowpass', 140, 0.2);
  },
  /** Transición de pantalla: barrido de ruido. */
  whoosh: () => {
    sweep(0.38, 0.04, 350, 3200, 1.1);
    sweep(0.3, 0.015, 900, 6000, 2, 0.04);
  },
  /** Pop suave de interfaz (globos/emotes). */
  pop: () => {
    tone(420, 0.06, 'sine', 0.035, 520);
    noise(0.012, 0.01, 'highpass', 5000);
  },
  /** Brillo ascendente (buena práctica / bonus). */
  sparkle: () => {
    const w = wet();
    [1319, 1568, 1976, 2349, 2637, 3136].forEach((f, i) => tone(f * rnd(0.995, 1.005), 0.16, 'sine', 0.018, 0, i * 0.045 + Math.random() * 0.01, true, w));
    tone(3951, 0.3, 'triangle', 0.008, 0, 0.28, true, w);
  },
  /** Golpe grave (errores, junto al temblor de pantalla). */
  shake: () => {
    tone(95, 0.32, 'sine', 0.14, -60);
    tone(48, 0.4, 'triangle', 0.06, -12);
    noise(0.25, 0.06, 'lowpass', 220);
  },
  /** Fanfarria al obtener un objeto. */
  itemGet: () => {
    const w = wet();
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i === 4 ? 0.5 : 0.12, 'square', 0.038, 0, i * 0.1, true, w));
    [659, 784, 1047].forEach((f) => tone(f, 0.6, 'triangle', 0.035, 0, 0.5, true, w));
    tone(2637, 0.5, 'sine', 0.008, 0, 0.5, true, w);
  },
  questNew: () => {
    const w = wet();
    [392, 523, 659].forEach((f, i) => tone(f, 0.16, 'triangle', 0.055, 0, i * 0.11, true, w));
    tone(1319, 0.3, 'sine', 0.01, 0, 0.22, true, w);
  },
  questDone: () => {
    const w = wet();
    [523, 659, 784].forEach((f, i) => tone(f, 0.12, 'square', 0.034, 0, i * 0.09, true, w));
    [523, 784, 1047].forEach((f) => tone(f, 0.55, 'triangle', 0.045, 0, 0.3, true, w));
    tone(2093, 0.45, 'sine', 0.008, 0, 0.3, true, w);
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
