// Música dinámica procedural: secuenciador por semicorcheas con capas, secciones A/B, rellenos,
// cambios de "estado de ánimo" en el compás, intensidad continua y stingers musicales.
import { audio, buses, noiseBuffer, impulse, autoDispose } from './sfx.js';

const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const rnd = (a, b) => a + Math.random() * (b - a);
const C = (root, ...notes) => ({ root, notes });

/** Notas del acorde reubicadas desde `base` hacia arriba y extendidas por octavas. */
function tones(chord, base) {
  const s = chord.notes
    .map((n) => {
      let m = n;
      while (m < base) m += 12;
      while (m >= base + 12) m -= 12;
      return m;
    })
    .sort((x, y) => x - y);
  return (i) => s[((i % s.length) + s.length) % s.length] + 12 * Math.floor(i / s.length);
}

const LAYERS = ['pad', 'keys', 'bass', 'arp', 'lead', 'counter', 'drums', 'hats', 'perc', 'tension', 'alarm', 'fx'];
const PAN = { pad: 0, keys: -0.12, bass: 0, arp: 0, lead: 0.12, counter: -0.45, drums: 0, hats: 0.3, perc: -0.3, tension: 0.2, alarm: 0, fx: 0 };
const SEND = { pad: 0.35, keys: 0.28, bass: 0, arp: 0.25, lead: 0.3, counter: 0.3, drums: 0.06, hats: 0.05, perc: 0.1, tension: 0.08, alarm: 0.25, fx: 0.35 };

// Tema de la portada (melodía pentatónica original de SEK): [paso de 4 compases, nota MIDI]
const TITLE_LEAD = new Map([
  [0, 76], [3, 74], [6, 72], [8, 69], [12, 72],
  [16, 72], [19, 74], [22, 76], [24, 79], [28, 76],
  [32, 74], [35, 72], [38, 69], [40, 67], [44, 69],
  [48, 71], [51, 74], [54, 76], [56, 74], [60, 72],
]);

// Cada ánimo: tempo, swing, brillo base del filtro, progresiones A/B (4 compases c/u), patrones y mezcla.
// Patrones: bass [paso, semitonos sobre la raíz, duración], keys [paso, duración], arp {rate, seq(índices)},
// counter/melA/melB [paso, índice de nota del acorde, duración] (mel en 2 compases), drums {kick, snare, hat, open, sub}.
const MOODS = {
  title: {
    bpm: 100, swing: 0, bright: 14000, bassType: 'sawtooth', arpType: 'square', lead: 'title',
    A: [C(45, 57, 60, 64), C(41, 53, 57, 60), C(36, 48, 52, 55), C(43, 55, 59, 62)],
    B: [C(41, 53, 57, 60), C(43, 55, 59, 62), C(40, 52, 55, 59), C(45, 57, 60, 64)],
    bass: [[0, 0, 3], [3, 0, 2], [6, 0, 2], [8, 0, 2], [10, 7, 1], [11, 0, 2], [14, 12, 2]],
    keys: [[0, 8], [8, 6]],
    arp: { rate: 1, seq: [0, 1, 2, 1, 0, 1, 2, 3, 3, 4, 5, 4, 3, 4, 5, 6] },
    counter: [[2, 2, 2], [6, 1, 2], [10, 3, 2], [14, 2, 2]],
    melB: [[0, 4, 3], [4, 3, 2], [6, 2, 2], [8, 1, 4], [12, 2, 4], [16, 3, 3], [20, 4, 2], [22, 5, 2], [24, 4, 6], [30, 3, 2]],
    drums: null,
    layers: { pad: 0.45, keys: 0.16, bass: 0.25, arp: 0.28, lead: 0.35, counter: 0.1, drums: 0, hats: 0, perc: 0.1, tension: 0, alarm: 0 },
  },
  act1: {
    // Lounge / lo-fi: acordes con séptima y novena, swing, filtro cálido.
    bpm: 84, swing: 0.22, bright: 5200, bassType: 'triangle', arpType: 'triangle',
    A: [C(38, 53, 57, 60, 64), C(43, 53, 57, 59, 64), C(36, 52, 55, 59, 62), C(45, 55, 60, 64, 67)],
    B: [C(41, 52, 57, 60, 64), C(40, 50, 55, 59, 62), C(38, 53, 57, 60, 64), C(43, 53, 55, 60, 62)],
    bass: [[0, 0, 5], [7, 0, 2], [10, 7, 3], [14, 12, 2]],
    keys: [[0, 5], [6, 2], [10, 4]],
    arp: { rate: 2, seq: [0, 2, 1, 3, 2, 4, 3, 1] },
    counter: [[3, 2, 2], [8, 3, 3], [13, 1, 2]],
    melA: [[2, 3, 2], [4, 4, 4], [10, 2, 2], [12, 3, 4], [18, 4, 2], [20, 5, 4], [26, 3, 2], [28, 2, 4]],
    drums: { kick: [0, 7, 10], snare: [4, 12], hat: 2, open: [], sub: true, lofi: true },
    layers: { pad: 0.12, keys: 0.5, bass: 0.38, arp: 0, lead: 0, counter: 0.2, drums: 0.3, hats: 0.16, perc: 0.12, tension: 0, alarm: 0 },
  },
  act2: {
    // Tenso, Mi menor.
    bpm: 100, swing: 0, bright: 9000, bassType: 'sawtooth', arpType: 'square',
    A: [C(40, 55, 59, 64), C(36, 55, 60, 64), C(45, 57, 60, 64), C(47, 54, 59, 63)],
    B: [C(40, 55, 59, 64), C(38, 54, 57, 62), C(36, 55, 59, 64), C(47, 54, 57, 63)],
    bass: [[0, 0, 2], [3, 0, 1], [4, 0, 2], [8, 0, 2], [11, 0, 1], [12, 7, 2], [14, 0, 2]],
    keys: [[0, 2], [6, 2], [8, 2], [14, 2]],
    arp: { rate: 1, seq: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 3, 2, 1, 0] },
    counter: [[0, 3, 4], [6, 2, 2], [8, 4, 4], [14, 1, 2]],
    melA: [[0, 4, 6], [6, 3, 2], [8, 2, 8], [16, 4, 4], [20, 5, 4], [24, 3, 8]],
    drums: { kick: [0, 7, 8], snare: [4, 12], hat: 2, open: [14], sub: false },
    layers: { pad: 0.32, keys: 0.1, bass: 0.4, arp: 0.24, lead: 0, counter: 0.14, drums: 0.35, hats: 0.22, perc: 0.08, tension: 0.05, alarm: 0.08 },
  },
  act3: {
    // Urgente y con empuje, Re menor.
    bpm: 118, swing: 0, bright: 11000, bassType: 'sawtooth', arpType: 'square',
    A: [C(38, 57, 62, 65), C(46, 58, 62, 65), C(48, 55, 60, 64), C(45, 57, 61, 64)],
    B: [C(43, 55, 58, 62), C(46, 58, 62, 65), C(48, 55, 60, 64), C(45, 55, 61, 64)],
    bass: [[0, 0, 1], [2, 0, 1], [4, 12, 1], [6, 0, 1], [8, 0, 1], [10, 0, 1], [12, 12, 1], [14, 7, 1]],
    keys: [],
    arp: { rate: 1, seq: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 2, 3] },
    counter: [[0, 4, 2], [3, 3, 1], [4, 2, 2], [8, 4, 2], [11, 5, 1], [12, 4, 2]],
    melA: [[0, 4, 2], [2, 5, 2], [4, 6, 4], [8, 5, 4], [12, 4, 4], [16, 3, 2], [18, 4, 2], [20, 5, 8], [28, 4, 4]],
    drums: { kick: [0, 4, 8, 10, 12], snare: [4, 12], hat: 1, open: [6, 14], sub: true },
    layers: { pad: 0.22, keys: 0, bass: 0.48, arp: 0.38, lead: 0, counter: 0.18, drums: 0.5, hats: 0.3, perc: 0.12, tension: 0.1, alarm: 0.06 },
  },
  calm: {
    // Esperanzador, Do mayor.
    bpm: 92, swing: 0.08, bright: 10000, bassType: 'triangle', arpType: 'triangle', lead: 'mel',
    A: [C(36, 55, 60, 64), C(43, 55, 59, 62), C(45, 55, 60, 64), C(41, 57, 60, 64)],
    B: [C(41, 57, 60, 65), C(40, 55, 60, 64), C(38, 57, 60, 65), C(43, 55, 60, 62)],
    bass: [[0, 0, 4], [6, 7, 2], [8, 12, 3], [12, 7, 2], [14, 0, 2]],
    keys: [[0, 6], [6, 2], [8, 6], [14, 2]],
    arp: { rate: 2, seq: [0, 1, 2, 3, 4, 3, 2, 1] },
    counter: [[4, 2, 2], [6, 3, 2], [12, 4, 3]],
    melA: [[0, 2, 4], [4, 3, 2], [6, 4, 2], [8, 5, 6], [16, 4, 3], [20, 3, 2], [22, 2, 2], [24, 1, 6], [30, 2, 2]],
    melB: [[0, 5, 3], [4, 4, 2], [6, 3, 2], [8, 4, 4], [12, 2, 4], [16, 3, 6], [24, 1, 4], [28, 2, 4]],
    drums: { kick: [0, 10], snare: [4, 12], hat: 2, open: [], sub: false, lofi: true },
    layers: { pad: 0.4, keys: 0.32, bass: 0.3, arp: 0.18, lead: 0.2, counter: 0.18, drums: 0.22, hats: 0.14, perc: 0.16, tension: 0, alarm: 0 },
  },
  dungeon: {
    // Agresivo, arpegios rápidos, Do menor.
    bpm: 126, swing: 0, bright: 12000, bassType: 'sawtooth', arpType: 'sawtooth',
    A: [C(36, 60, 63, 67), C(44, 60, 63, 68), C(46, 58, 62, 65), C(43, 59, 62, 67)],
    B: [C(36, 60, 63, 67), C(37, 61, 65, 68), C(44, 60, 63, 68), C(43, 59, 62, 65)],
    bass: [[0, 0, 1], [1, 0, 1], [2, 12, 1], [4, 0, 1], [5, 0, 1], [6, 12, 1], [8, 0, 1], [9, 0, 1], [10, 12, 1], [12, 0, 1], [13, 0, 1], [14, 7, 1]],
    keys: [],
    arp: { rate: 1, seq: [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 5, 4, 2, 1, 0] },
    counter: [[0, 4, 1], [2, 5, 1], [4, 4, 1], [6, 3, 2], [8, 2, 2], [12, 1, 4]],
    drums: { kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], hat: 1, open: [], sub: true },
    layers: { pad: 0.15, keys: 0, bass: 0.52, arp: 0.5, lead: 0, counter: 0.15, drums: 0.55, hats: 0.32, perc: 0, tension: 0.3, alarm: 0 },
  },
  victory: {
    // Triunfal, Do mayor.
    bpm: 112, swing: 0, bright: 15000, bassType: 'sawtooth', arpType: 'square', lead: 'mel',
    A: [C(36, 60, 64, 67), C(41, 60, 65, 69), C(43, 59, 62, 67), C(36, 60, 64, 67)],
    B: [C(45, 60, 64, 69), C(41, 60, 65, 69), C(38, 60, 62, 65), C(43, 59, 62, 65)],
    bass: [[0, 0, 2], [2, 0, 1], [4, 7, 2], [8, 12, 2], [10, 7, 1], [12, 0, 2], [14, 7, 2]],
    keys: [[0, 4], [4, 4], [8, 4], [12, 4]],
    arp: { rate: 1, seq: [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 6, 5, 4, 3] },
    counter: [[2, 3, 2], [6, 4, 2], [10, 5, 2], [14, 4, 2]],
    melA: [[0, 2, 2], [2, 3, 2], [4, 4, 4], [8, 5, 4], [12, 4, 2], [14, 5, 2], [16, 6, 6], [24, 5, 2], [26, 4, 2], [28, 5, 4]],
    melB: [[0, 4, 3], [3, 5, 1], [4, 6, 4], [8, 5, 2], [10, 4, 2], [12, 3, 4], [16, 4, 4], [20, 5, 4], [24, 6, 8]],
    drums: { kick: [0, 8, 10], snare: [4, 12], hat: 2, open: [14], sub: true },
    layers: { pad: 0.42, keys: 0.18, bass: 0.3, arp: 0.26, lead: 0.42, counter: 0.18, drums: 0.35, hats: 0.22, perc: 0.14, tension: 0, alarm: 0 },
  },
};
MOODS.silent = { ...MOODS.title, lead: null, layers: Object.fromEntries(LAYERS.map((n) => [n, 0])) };
const NO_INTENSITY = new Set(['title', 'victory', 'silent']);

// Stingers: [tiempo en corcheas, índice de nota del acorde o {semi}, duración en corcheas, instrumento, volumen]
const STINGERS = {
  quest: { base: 72, notes: [[0, 0, 1, 'bell', 0.05], [0.5, 1, 1, 'bell', 0.05], [1, 2, 1, 'bell', 0.05], [1.5, 4, 4, 'bell', 0.06], [1.5, 0, 4, 'keys', 0.03], [1.5, 2, 4, 'keys', 0.03]] },
  questDone: { base: 72, notes: [[0, 0, 0.5, 'pluck', 0.05], [0.5, 1, 0.5, 'pluck', 0.05], [1, 2, 0.5, 'pluck', 0.05], [1.5, 3, 0.5, 'pluck', 0.05], [2, 5, 5, 'bell', 0.06], [2, 0, 5, 'keys', 0.035], [2, 1, 5, 'keys', 0.035], [2, 2, 5, 'keys', 0.035], [2, -3, 5, 'keys', 0.035]] },
  item: { base: 76, notes: [[0, 2, 0.5, 'bell', 0.04], [0.5, 3, 0.5, 'bell', 0.04], [1, 4, 0.5, 'bell', 0.045], [1.5, 5, 0.5, 'bell', 0.045], [2, 6, 4, 'bell', 0.055], [2, 3, 4, 'keys', 0.03]] },
  good: { base: 76, notes: [[0, 2, 1, 'bell', 0.045], [1, 4, 3, 'bell', 0.05]] },
  bad: { base: 60, notes: [[0, { semi: 6 }, 1, 'buzz', 0.045], [1, { semi: 5 }, 1, 'buzz', 0.045], [2, { semi: 0 }, 3, 'buzz', 0.05], [2, { semi: -12 }, 3, 'buzz', 0.035]] },
  danger: { base: 60, notes: [[0, { semi: 0 }, 1.5, 'brass', 0.04], [0, { semi: 6 }, 1.5, 'brass', 0.04], [2, { semi: 1 }, 1.5, 'brass', 0.04], [2, { semi: 7 }, 1.5, 'brass', 0.04], [0, 'tom', 1, 'tom', 0.12], [2, 'tom', 1, 'tom', 0.12]] },
  door: { base: 72, notes: [[0, 2, 0.5, 'pluck', 0.025], [0.5, 4, 1.5, 'pluck', 0.025]] },
};

class Music {
  constructor() {
    this.step = 0;
    this.running = false;
    this.moodName = 'title';
    this.low = false;
    this.duckOn = false;
    this.layers = {};
    this.cur = MOODS.title;
    this.pending = null;
    this.intensity = 0;
    this.appliedEff = 0;
    this.target = {};
    this.barBase = 0;
    this.lastChord = MOODS.title.A[0];
  }

  get stepDur() {
    return 60 / this.cur.bpm / 4;
  }

  /** Arranca el secuenciador (llamar tras un gesto del usuario). */
  start() {
    const a = audio();
    if (!a || this.running) return;
    const bus = buses().music;
    this.cur = MOODS[this.moodName] ?? MOODS.act1;
    this.pending = null;
    // Cadena: capas → paneo → filtro → ducking (stingers) → bus de música; envío compartido a reverb.
    this.duckG = a.createGain();
    this.duckG.connect(bus);
    this.filter = a.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = this.cur.bright;
    this.filter.Q.value = 0.5;
    this.filter.connect(this.duckG);
    this.verb = a.createConvolver();
    this.verb.buffer = impulse(a, 1.8, 3.2);
    const hp = a.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 280;
    const ret = a.createGain();
    ret.gain.value = 0.45;
    this.verb.connect(hp).connect(ret).connect(this.filter);
    for (const name of LAYERS) {
      const g = a.createGain();
      g.gain.value = 0;
      const p = a.createStereoPanner();
      p.pan.value = PAN[name];
      g.connect(p).connect(this.filter);
      if (SEND[name]) {
        const s = a.createGain();
        s.gain.value = SEND[name];
        p.connect(s).connect(this.verb);
      }
      this.layers[name] = g;
    }
    // Stingers: sobre el bus de música, sin el filtro de diálogo.
    this.sting = a.createGain();
    this.sting.gain.value = 0.6;
    this.sting.connect(bus);
    const ss = a.createGain();
    ss.gain.value = 0.35;
    this.sting.connect(ss).connect(this.verb);
    this.next = a.currentTime + 0.1;
    this.step = 0;
    this.barBase = 0;
    this.running = true;
    this.apply(true);
    this.timer = setInterval(() => this.schedule(), 25);
  }

  schedule() {
    const a = audio(false);
    if (!a || !this.running) return;
    const eff = this.eff();
    if (Math.abs(eff - this.appliedEff) > 0.03) this.apply();
    if (this.next < a.currentTime - 0.3) this.next = a.currentTime + 0.05; // tras pestaña en segundo plano
    while (this.next < a.currentTime + 0.15) {
      try {
        this.play(this.step, this.next);
      } catch {}
      this.next += this.stepDur;
      this.step++;
    }
  }

  vol(name) {
    return this.layers[name]?.gain.value ?? 0;
  }

  eff() {
    return Math.max(this.intensity, this.low ? 0.6 : 0);
  }

  // ---------- instrumentos ----------
  osc(a, type, f, t, end, dest, detune = 0) {
    const o = a.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (detune) o.detune.value = detune;
    o.connect(dest);
    o.start(t);
    o.stop(end);
    return o;
  }

  nz(a, t, dur, vol, type, freq, dest, { q = 0.8, att = 0.001, pan = null } = {}) {
    const s = a.createBufferSource();
    s.buffer = noiseBuffer(a);
    s.loop = true;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const nodes = [s, f, g];
    s.connect(f).connect(g);
    if (pan != null) {
      const p = a.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(dest);
      nodes.push(p);
    } else g.connect(dest);
    autoDispose(s, nodes);
    s.start(t, Math.random());
    s.stop(t + dur + 0.02);
  }

  /** Piano eléctrico: dos osciladores levemente desafinados + "tine" percusivo. */
  ep(a, t, m, dur, vol, dest) {
    const f = mtof(m);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.014);
    g.gain.setTargetAtTime(vol * 0.45, t + 0.014, 0.3);
    g.gain.setTargetAtTime(0.0001, t + dur, 0.12);
    g.connect(dest);
    const end = t + dur + 0.7;
    const o1 = this.osc(a, 'sine', f, t, end, g, -7);
    const o2 = this.osc(a, 'triangle', f, t, end, g, 7);
    const tg = a.createGain();
    tg.gain.setValueAtTime(vol * 0.5, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    tg.connect(dest);
    const o3 = this.osc(a, 'sine', f * 4, t, t + 0.14, tg);
    autoDispose(o3, [o3, tg]);
    autoDispose(o1, [o1, o2, g]);
  }

  pad(a, t, notes, dur, vol, dest) {
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1600;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.5, dur * 0.3));
    g.gain.setValueAtTime(vol, t + dur * 0.8);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.3);
    f.connect(g).connect(dest);
    const end = t + dur + 0.35;
    const os = [];
    for (const n of notes) {
      os.push(this.osc(a, 'triangle', mtof(n), t, end, f, -5));
      os.push(this.osc(a, 'sawtooth', mtof(n), t, end, f, 6));
    }
    // El diente de sierra aporta brillo; se compensa con volumen bajo.
    autoDispose(os[0], [...os, f, g]);
  }

  bass(a, t, m, dur, vol, type, dest) {
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(type === 'sawtooth' ? 1100 : 900, t);
    f.frequency.exponentialRampToValueAtTime(260, t + Math.max(0.08, dur));
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.setTargetAtTime(vol * 0.6, t + 0.01, 0.12);
    g.gain.setTargetAtTime(0.0001, t + dur, 0.04);
    f.connect(g).connect(dest);
    const o = this.osc(a, type, mtof(m), t, t + dur + 0.25, f);
    autoDispose(o, [o, f, g]);
  }

  pluck(a, t, m, dur, vol, dest, type = 'triangle', pan = null) {
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(3600, t);
    f.frequency.exponentialRampToValueAtTime(500, t + 0.25);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.12, dur));
    f.connect(g);
    const nodes = [f, g];
    if (pan != null) {
      const p = a.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(dest);
      nodes.push(p);
    } else g.connect(dest);
    const o = this.osc(a, type, mtof(m), t, t + Math.max(0.12, dur) + 0.03, f);
    autoDispose(o, [o, ...nodes]);
  }

  leadNote(a, t, m, dur, vol, dest) {
    const f = mtof(m);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.setTargetAtTime(vol * 0.7, t + 0.02, 0.15);
    g.gain.setTargetAtTime(0.0001, t + dur, 0.06);
    g.connect(dest);
    const end = t + dur + 0.35;
    const o1 = this.osc(a, 'triangle', f, t, end, g);
    const og = a.createGain();
    og.gain.value = 0.25;
    og.connect(g);
    const o2 = this.osc(a, 'sine', f * 2, t, end, og, 4);
    // vibrato tardío
    const depth = a.createGain();
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(dur > 0.3 ? 9 : 0, t + Math.min(dur, 0.4));
    const lfo = this.osc(a, 'sine', 5.5, t, end, depth);
    depth.connect(o1.detune);
    depth.connect(o2.detune);
    autoDispose(o1, [o1, o2, og, g, lfo, depth]);
  }

  kick(a, t, vol, sub, dest) {
    const g = a.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    g.connect(dest);
    const o = this.osc(a, 'sine', 150, t, t + 0.3, g);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    autoDispose(o, [o, g]);
    if (sub) {
      const sg = a.createGain();
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.linearRampToValueAtTime(vol * 0.55, t + 0.01);
      sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      sg.connect(dest);
      const so = this.osc(a, 'sine', 56, t, t + 0.47, sg);
      so.frequency.exponentialRampToValueAtTime(40, t + 0.4);
      autoDispose(so, [so, sg]);
    }
  }

  snare(a, t, vol, lofi, dest) {
    this.nz(a, t, lofi ? 0.12 : 0.16, vol * 0.55, lofi ? 'lowpass' : 'bandpass', lofi ? 3200 : 1900, dest, { q: 0.7 });
    const g = a.createGain();
    g.gain.setValueAtTime(vol * 0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    g.connect(dest);
    const o = this.osc(a, 'triangle', 200, t, t + 0.1, g);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    autoDispose(o, [o, g]);
  }

  tom(a, t, f, vol, dest) {
    const g = a.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    g.connect(dest);
    const o = this.osc(a, 'sine', f, t, t + 0.24, g);
    o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.2);
    autoDispose(o, [o, g]);
    this.nz(a, t, 0.03, vol * 0.2, 'bandpass', 1200, dest);
  }

  crash(a, t, vol, dest) {
    this.nz(a, t, 1.5, vol, 'highpass', 4200, dest, { att: 0.002 });
    this.nz(a, t, 0.7, vol * 0.5, 'bandpass', 7500, dest, { q: 1.5 });
  }

  // ---------- secuencia ----------
  play(step, t) {
    const a = audio(false);
    const s = step % 16;
    if (s === 0 && this.pending) {
      // Cambio de ánimo en la barra: nueva progresión, tempo y marca de transición.
      const next = MOODS[this.pending];
      const toSilent = this.pending === 'silent';
      this.cur = next;
      this.pending = null;
      this.barBase = Math.floor(step / 16);
      this.apply();
      if (!toSilent) this.crash(a, t, 0.05, this.layers.fx);
    }
    const M = this.cur;
    const dur = this.stepDur;
    const L = this.layers;
    const on = (n) => (this.target[n] ?? 0) > 0.01 || this.vol(n) > 0.01;
    const bar = Math.floor(step / 16) - this.barBase;
    const section = Math.floor(bar / 8) % 2; // 0 = A, 1 = B
    const prog = section ? M.B : M.A;
    const chord = prog[bar % prog.length];
    this.lastChord = chord;
    const secondPass = bar % 8 >= 4;
    const phraseEnd = bar % 4 === 3;
    const bigFill = bar % 8 === 7;
    const tt = t + (s % 2 ? M.swing * dur : 0);
    const eff = NO_INTENSITY.has(this.moodName) ? 0 : this.eff();

    // Relleno de transición (el pedido de cambio de ánimo llega antes del final del compás).
    if (this.pending && s >= 12 && step >= this.pendingAt && this.pending !== 'silent') {
      const f = [220, 180, 150, 120][s - 12];
      this.tom(a, t, f, 0.12, L.fx);
      if (s === 15) this.snare(a, t + dur / 2, 0.12, false, L.fx);
    }

    // Pad / teclado
    if (on('pad') && s === 0) this.pad(a, t, chord.notes, dur * 16, 0.028, L.pad);
    if (on('keys')) {
      for (const [ks, kl] of M.keys) {
        if (ks !== s) continue;
        if (phraseEnd && s > 8 && Math.random() < 0.3) continue; // aire al final de frase
        const v = 0.035 * rnd(0.75, 1.05);
        chord.notes.forEach((n, i) => this.ep(a, tt + i * 0.008, n, dur * kl, v, L.keys));
      }
    }

    // Bajo (y pulso de corcheas cuando sube la intensidad)
    if (on('bass')) {
      let hit = false;
      for (const [bs, semi, bl] of M.bass) {
        if (bs !== s) continue;
        hit = true;
        let m = chord.root + semi;
        if (secondPass && s === 14 && Math.random() < 0.5) m = chord.root + 10; // nota de paso
        this.bass(a, tt, m, dur * bl * 0.9, 0.06 * rnd(0.85, 1), M.bassType, L.bass);
      }
      if (!hit && eff > 0.55 && s % 2 === 0) this.bass(a, tt, chord.root + 12, dur * 0.7, 0.035 * eff, M.bassType, L.bass);
    }

    // Arpegio alternando L/R
    if (on('arp') && s % M.arp.rate === 0) {
      const idx = M.arp.seq[(s / M.arp.rate) % M.arp.seq.length] + (section && s >= 8 ? 1 : 0);
      const tn = tones(chord, 64);
      const pan = (s / M.arp.rate) % 2 ? 0.5 : -0.5;
      this.pluck(a, tt, tn(idx) + (bar % 2 && secondPass ? 12 : 0), dur * M.arp.rate * 0.9, 0.022 * rnd(0.8, 1.05), L.arp, M.arpType, pan);
    }

    // Contramelodía (pluck a la izquierda)
    if (on('counter')) {
      const tn = tones(chord, 55);
      for (const [cs, ci, cl] of M.counter) {
        const cst = section ? (cs + 2) % 16 : cs;
        if (cst !== s) continue;
        if (Math.random() < 0.12) continue;
        this.pluck(a, tt, tn(ci + (secondPass ? 1 : 0)), dur * cl, 0.04 * rnd(0.8, 1), L.counter);
      }
    }

    // Melodía principal
    if (on('lead')) {
      if (M.lead === 'title' && section === 0) {
        const k = (bar % 4) * 16 + s;
        if (TITLE_LEAD.has(k)) this.leadNote(a, t, TITLE_LEAD.get(k) + (secondPass && k === 60 ? -3 : 0), dur * 2.6, 0.05, L.lead);
      } else {
        const mel = (section ? M.melB : M.melA) ?? M.melA ?? M.melB;
        if (mel) {
          const k = (bar % 2) * 16 + s;
          const tn = tones(chord, 67);
          for (const [ms, mi, ml] of mel) {
            if (ms !== k) continue;
            const shift = secondPass && Math.random() < 0.2 ? (Math.random() < 0.5 ? 1 : -1) : 0;
            this.leadNote(a, tt, tn(mi + shift), dur * ml * 0.95, 0.05, L.lead);
          }
        }
      }
    }

    // Batería
    const D = M.drums;
    if (D && on('drums')) {
      const fill = phraseEnd && s >= (bigFill ? 8 : 12);
      if (fill) {
        const k = s - (bigFill ? 8 : 12);
        if (bar % 8 === 3) this.snare(a, t, 0.08 + k * 0.025, D.lofi, L.drums); // redoble
        else this.tom(a, t, [260, 240, 210, 190, 170, 150, 130, 110][bigFill ? k : k + 4], 0.14, L.drums);
        if (s === 12 || s === 8) this.kick(a, t, 0.16, D.sub, L.drums);
      } else {
        if (D.kick.includes(s)) this.kick(a, t, (s === 0 ? 0.2 : 0.16) * rnd(0.9, 1), D.sub, L.drums);
        else if (secondPass && s === 15 && Math.random() < 0.3) this.kick(a, t, 0.1, false, L.drums);
        if (D.snare.includes(s)) this.snare(a, tt, 0.14 * rnd(0.9, 1.05), D.lofi, L.drums);
        else if (s % 2 === 1 && Math.random() < 0.1) this.snare(a, tt, 0.03, D.lofi, L.drums); // ghost
      }
      if (s === 0 && bar % 8 === 0 && bar > 0) this.crash(a, t, 0.045, L.drums);
    }
    if (D && on('hats')) {
      const main = s % D.hat === 0;
      const extra = !main && s % 2 === 1 && Math.random() < eff * 0.85;
      if (main || extra) {
        const open = D.open.includes(s);
        const accent = s % 4 === 0 ? 1 : s % 2 === 0 ? 0.7 : 0.5;
        this.nz(a, tt, open ? 0.22 : 0.035, 0.05 * accent * rnd(0.75, 1.1), 'highpass', 7200, L.hats);
      }
    }
    if (on('perc')) {
      const acc = s % 4 === 2 ? 1 : 0.55;
      if (D || s % 2 === 0) this.nz(a, tt, 0.06, 0.03 * acc * rnd(0.7, 1.1), 'bandpass', 5800, L.perc, { q: 1.4, att: 0.018 });
    }
    if (on('tension')) this.nz(a, t, 0.02, (s % 4 === 0 ? 0.04 : 0.025) * rnd(0.8, 1.1), 'highpass', 9000, L.tension);
    if (on('alarm') && (s === 0 || s === 8)) {
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.02, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 3.5);
      g.connect(L.alarm);
      const o = this.osc(a, 'sawtooth', 880, t, t + dur * 3.5 + 0.02, g);
      o.frequency.exponentialRampToValueAtTime(660, t + dur * 3.5);
      autoDispose(o, [o, g]);
    }
  }

  apply(instant = false) {
    const a = audio(false);
    if (!a || !this.running) return;
    const cur = this.cur.layers;
    const nxt = this.pending ? MOODS[this.pending].layers : null;
    const active = this.pending ?? this.moodName;
    const eff = NO_INTENSITY.has(active) ? 0 : this.eff();
    this.appliedEff = this.eff();
    const t = a.currentTime;
    for (const name of LAYERS) {
      let v = cur[name] ?? 0;
      if (nxt) v = Math.min(v, nxt[name] ?? 0); // lo que sale se desvanece ya; lo que entra, en la barra
      if (name === 'tension') v = Math.max(v, eff * 0.45);
      if (name === 'alarm' && eff > 0.7) v = Math.max(v, (eff - 0.7) * 0.4);
      if (name === 'fx') v = active === 'silent' ? 0 : 0.35;
      this.target[name] = v;
      this.layers[name].gain.setTargetAtTime(v, t, instant ? 0.01 : 0.5);
    }
    const bright = this.cur.bright + (18000 - this.cur.bright) * eff;
    this.filter.frequency.setTargetAtTime(this.duckOn ? 1200 : bright, t, 0.3);
  }

  /** Cambia el estado de ánimo (title, act1, act2, act3, calm, dungeon, victory, silent). */
  mood(name) {
    if (this.moodName === name || !MOODS[name]) return;
    this.moodName = name;
    if (!this.running) {
      this.cur = MOODS[name];
      this.pending = null;
      return;
    }
    if (this.step < 3) {
      // Recién arrancado: cambio inmediato sin transición.
      this.cur = MOODS[name];
      this.pending = null;
      this.apply(true);
      return;
    }
    this.pending = MOODS[name] === this.cur ? null : name;
    this.pendingAt = this.step;
    this.apply();
  }

  /** Poco tiempo restante: agrega percusión nerviosa (atajo de setIntensity). */
  lowTime(on) {
    if (this.low === on) return;
    this.low = on;
    this.apply();
  }

  /** Urgencia continua 0..1 (llamar cada frame): capas de tensión, hi-hats más densos, filtro más brillante. */
  setIntensity(x) {
    const v = Math.max(0, Math.min(1, Number(x) || 0));
    this.intensity = v;
  }

  /** Durante los diálogos la música se atenúa (filtro pasa bajos). */
  duck(on) {
    if (this.duckOn === on) return;
    this.duckOn = on;
    this.apply();
  }

  /**
   * Frase musical corta en la tonalidad del acorde actual, cuantizada a la próxima corchea.
   * name: 'quest' | 'questDone' | 'item' | 'bad' | 'good' | 'danger' | 'door'.
   */
  stinger(name) {
    try {
      this._stinger(name);
    } catch {}
  }

  _stinger(name) {
    const S = STINGERS[name];
    if (!S) return;
    const a = audio(false);
    if (!a) return;
    const running = this.running && this.sting;
    const chord = running ? this.lastChord : (this.cur ?? MOODS.title).A[0];
    let t0 = a.currentTime + 0.02;
    let eighth = 0.15;
    if (running) {
      const d = this.stepDur;
      eighth = d * 2;
      let n = this.step;
      let tn = this.next;
      while (tn - d > t0 && n > 0) {
        tn -= d;
        n--;
      }
      if (n % 2) tn += d;
      t0 = Math.max(tn, t0);
    }
    let out;
    const nodes = [];
    if (running) out = this.sting;
    else {
      out = a.createGain();
      out.gain.value = 0.45;
      out.connect(buses().sfx);
      nodes.push(out);
    }
    const tn = tones(chord, S.base);
    let end = t0;
    let last = null;
    for (const [when, idx, len, inst, vol] of S.notes) {
      const t = t0 + when * eighth;
      const d = len * eighth;
      end = Math.max(end, t + d);
      const m = typeof idx === 'object' ? chord.root + 24 + idx.semi : typeof idx === 'number' ? tn(idx) : 0;
      if (inst === 'bell') last = this.bell(a, t, m, d, vol, out);
      else if (inst === 'keys') this.ep(a, t, m - 12, d, vol, out);
      else if (inst === 'pluck') this.pluck(a, t, m, d, vol, out);
      else if (inst === 'buzz') last = this.buzz(a, t, m, d, vol, out, false);
      else if (inst === 'brass') last = this.buzz(a, t, m, d, vol, out, true);
      else if (inst === 'tom') this.tom(a, t, 110, vol, out);
    }
    if (running) {
      const g = this.duckG.gain;
      g.cancelScheduledValues(t0);
      g.setTargetAtTime(0.55, t0, 0.03);
      g.setTargetAtTime(1, end, 0.3);
    } else if (nodes.length) {
      setTimeout(() => nodes.forEach((n) => n.disconnect()), (end - a.currentTime + 2) * 1000);
    }
    return last;
  }

  bell(a, t, m, dur, vol, dest) {
    const f = mtof(m);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4);
    g.connect(dest);
    const end = t + dur + 0.45;
    const o1 = this.osc(a, 'sine', f, t, end, g);
    const pg = a.createGain();
    pg.gain.setValueAtTime(0.35, t);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    pg.connect(g);
    const o2 = this.osc(a, 'sine', f * 3.01, t, end, pg);
    const o3 = this.osc(a, 'triangle', f * 2, t, end, pg, 3);
    autoDispose(o1, [o1, o2, o3, pg, g]);
  }

  buzz(a, t, m, dur, vol, dest, brass) {
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(brass ? 600 : 1800, t);
    f.frequency.exponentialRampToValueAtTime(brass ? 2400 : 400, t + Math.min(0.2, dur));
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (brass ? 0.04 : 0.01));
    g.gain.setTargetAtTime(0.0001, t + dur * 0.8, 0.08);
    f.connect(g).connect(dest);
    const end = t + dur + 0.4;
    const o1 = this.osc(a, 'sawtooth', mtof(m), t, end, f, -8);
    const o2 = this.osc(a, brass ? 'sawtooth' : 'square', mtof(m), t, end, f, 8);
    if (!brass) o1.frequency.exponentialRampToValueAtTime(mtof(m) * 0.94, t + dur);
    autoDispose(o1, [o1, o2, f, g]);
  }
}

export const music = new Music();
