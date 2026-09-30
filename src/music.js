// Música dinámica procedural: un secuenciador que agrega o quita instrumentos según la situación.
import { audio, buses, tone, noise } from './sfx.js';

const BPM = 100;
const STEP = 60 / BPM / 4; // semicorchea
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

// Progresión en La menor: Am · F · C · G (4 compases)
const CHORDS = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 52, 55],
  [55, 59, 62],
];
const BASS_STEPS = new Set([0, 3, 6, 8, 10, 11, 14]);
// Melodía pentatónica (portada y victoria): [paso, nota MIDI]
const LEAD = [
  [0, 76], [3, 74], [6, 72], [8, 69], [12, 72],
  [16, 72], [19, 74], [22, 76], [24, 79], [28, 76],
  [32, 74], [35, 72], [38, 69], [40, 67], [44, 69],
  [48, 71], [51, 74], [54, 76], [56, 74], [60, 72],
];
const LEAD_MAP = new Map(LEAD);

// Volumen de cada capa según el "estado de ánimo"
const MOODS = {
  title: { pad: 0.5, bass: 0.25, arp: 0.3, lead: 0.35, drums: 0, alarm: 0, tension: 0 },
  act1: { pad: 0.45, bass: 0.3, arp: 0.12, lead: 0, drums: 0.12, alarm: 0, tension: 0 },
  act2: { pad: 0.4, bass: 0.4, arp: 0.25, lead: 0, drums: 0.38, alarm: 0.14, tension: 0 },
  act3: { pad: 0.35, bass: 0.45, arp: 0.35, lead: 0, drums: 0.5, alarm: 0.1, tension: 0 },
  calm: { pad: 0.45, bass: 0.35, arp: 0.3, lead: 0.2, drums: 0.3, alarm: 0, tension: 0 },
  dungeon: { pad: 0.2, bass: 0.55, arp: 0.5, lead: 0, drums: 0.6, alarm: 0, tension: 0.35 },
  victory: { pad: 0.5, bass: 0.3, arp: 0.3, lead: 0.45, drums: 0.35, alarm: 0, tension: 0 },
  silent: { pad: 0, bass: 0, arp: 0, lead: 0, drums: 0, alarm: 0, tension: 0 },
};

class Music {
  constructor() {
    this.step = 0;
    this.running = false;
    this.moodName = 'title';
    this.low = false;
    this.duckOn = false;
    this.layers = {};
  }

  /** Arranca el secuenciador (llamar tras un gesto del usuario). */
  start() {
    const a = audio();
    if (!a || this.running) return;
    const bus = buses().music;
    this.filter = a.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 16000;
    this.filter.connect(bus);
    for (const name of Object.keys(MOODS.title)) {
      const g = a.createGain();
      g.gain.value = 0;
      g.connect(this.filter);
      this.layers[name] = g;
    }
    this.next = a.currentTime + 0.1;
    this.running = true;
    this.apply(true);
    this.timer = setInterval(() => this.schedule(), 25);
  }

  schedule() {
    const a = audio(false);
    if (!a) return;
    while (this.next < a.currentTime + 0.15) {
      this.play(this.step, this.next);
      this.next += STEP;
      this.step = (this.step + 1) % 64;
    }
  }

  vol(name) {
    return this.layers[name]?.gain.value ?? 0;
  }

  play(step, t) {
    const s = step % 16;
    const chord = CHORDS[Math.floor(step / 16) % 4];
    const L = this.layers;
    const on = (n) => this.target?.[n] > 0.01 || this.vol(n) > 0.01;

    if (on('pad') && s === 0) for (const n of chord) tone(mtof(n), STEP * 16, 'triangle', 0.05, 0, 0, false, L.pad, t);
    if (on('bass') && BASS_STEPS.has(s)) tone(mtof(chord[0] - 12), STEP * 1.8, 'sawtooth', 0.05, 0, 0, false, L.bass, t);
    if (on('arp')) {
      const n = chord[s % 3] + (s >= 8 ? 24 : 12);
      tone(mtof(n), STEP * 0.8, 'square', 0.022, 0, 0, false, L.arp, t);
    }
    if (on('lead') && LEAD_MAP.has(step)) tone(mtof(LEAD_MAP.get(step)), STEP * 2.6, 'triangle', 0.06, 0, 0, false, L.lead, t);
    if (on('drums')) {
      if (s % 8 === 0) tone(120, 0.18, 'sine', 0.16, -80, 0, false, L.drums, t); // bombo
      if (s % 8 === 4) noise(0.12, 0.08, 'bandpass', 1800, 0, L.drums, t); // caja
      if (s % 2 === 1) noise(0.03, 0.035, 'highpass', 7000, 0, L.drums, t); // hi-hat
    }
    if (on('tension')) noise(0.02, 0.03, 'highpass', 9000, 0, L.tension, t);
    if (on('alarm') && (s === 0 || s === 8)) tone(880, STEP * 3.5, 'sawtooth', 0.02, -220, 0, false, L.alarm, t);
  }

  apply(instant = false) {
    const a = audio(false);
    if (!a || !this.running) return;
    const base = MOODS[this.moodName] ?? MOODS.act1;
    this.target = { ...base };
    if (this.low && this.moodName !== 'title') this.target.tension = Math.max(this.target.tension, 0.4);
    for (const [name, g] of Object.entries(this.layers)) g.gain.setTargetAtTime(this.target[name] ?? 0, a.currentTime, instant ? 0.01 : 0.8);
    this.filter.frequency.setTargetAtTime(this.duckOn ? 1200 : 16000, a.currentTime, 0.3);
  }

  /** Cambia el estado de ánimo (title, act1, act2, act3, calm, dungeon, victory, silent). */
  mood(name) {
    if (this.moodName === name) return;
    this.moodName = name;
    this.apply();
  }

  /** Poco tiempo restante: agrega percusión nerviosa. */
  lowTime(on) {
    if (this.low === on) return;
    this.low = on;
    this.apply();
  }

  /** Durante los diálogos la música se atenúa (filtro pasa bajos). */
  duck(on) {
    if (this.duckOn === on) return;
    this.duckOn = on;
    this.apply();
  }
}

export const music = new Music();
