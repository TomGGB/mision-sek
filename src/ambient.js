// Ambiente sonoro por sala: camas continuas (ruido filtrado/osciladores) con eventos aleatorios.
// Va por el bus de efectos, a nivel bajo. Nunca crea el AudioContext (usa audio(false)).
import { audio, buses, noiseBuffer, impulse, autoDispose } from './sfx.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const FADE = 1; // s de fundido entre salas
const LEVEL = 0.35; // nivel general del ambiente (muy por debajo de las voces)
const DUCK = 0.45; // factor durante diálogos

// ---------- utilidades de nodos ----------
function loopNoise(a, bed) {
  const s = a.createBufferSource();
  s.buffer = noiseBuffer(a);
  s.loop = true;
  s.start(a.currentTime, Math.random() * 1.5);
  bed.sources.push(s);
  bed.nodes.push(s);
  return s;
}
function filt(a, bed, type, freq, q = 0.7) {
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  bed.nodes.push(f);
  return f;
}
function gain(a, bed, v) {
  const g = a.createGain();
  g.gain.value = v;
  bed.nodes.push(g);
  return g;
}
function panner(a, bed, p) {
  const n = a.createStereoPanner();
  n.pan.value = p;
  bed.nodes.push(n);
  return n;
}
function oscB(a, bed, type, f) {
  const o = a.createOscillator();
  o.type = type;
  o.frequency.value = f;
  o.start(a.currentTime);
  bed.sources.push(o);
  bed.nodes.push(o);
  return o;
}
/** LFO lento que modula un AudioParam. */
function lfo(a, bed, rate, depth, param) {
  const o = oscB(a, bed, 'sine', rate);
  const g = gain(a, bed, depth);
  o.connect(g).connect(param);
}
/** Zumbido de aire acondicionado. */
function hvac(a, bed, vol) {
  const f = filt(a, bed, 'lowpass', 280);
  const g = gain(a, bed, vol);
  loopNoise(a, bed).connect(f).connect(g).connect(bed.gain);
  lfo(a, bed, 0.07, 40, f.frequency);
  const h = gain(a, bed, vol * 0.05);
  oscB(a, bed, 'sine', 60).connect(h).connect(bed.gain);
}

// ---------- one-shots ----------
function click(a, t, dest, { freq = 3000, type = 'highpass', q = 0.8, dur = 0.01, vol = 0.005, pan = 0 } = {}) {
  const s = a.createBufferSource();
  s.buffer = noiseBuffer(a);
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const p = a.createStereoPanner();
  p.pan.value = pan;
  s.connect(f).connect(g).connect(p).connect(dest);
  autoDispose(s, [s, f, g, p]);
  s.start(t, Math.random() * 1.5);
  s.stop(t + dur + 0.02);
}
function ping(a, t, dest, { f = 1000, dur = 0.5, vol = 0.004, type = 'sine', pan = 0, att = 0.004 } = {}) {
  const o = a.createOscillator();
  o.type = type;
  o.frequency.value = f;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const p = a.createStereoPanner();
  p.pan.value = pan;
  o.connect(g).connect(p).connect(dest);
  autoDispose(o, [o, g, p]);
  o.start(t);
  o.stop(t + dur + 0.02);
  return o;
}

// ---------- salas ----------
const ROOMS = {
  lobby: {
    bed(amb, a, bed) {
      hvac(a, bed, 0.07);
      // Tráfico lejano a través del vidrio (oleadas controladas por eventos).
      const f = filt(a, bed, 'lowpass', 380);
      bed.traffic = gain(a, bed, 0.03);
      loopNoise(a, bed).connect(f).connect(bed.traffic).connect(panner(a, bed, -0.35)).connect(bed.gain);
    },
    events: [
      { every: [3, 7], fn: (amb, a, bed, t) => bed.traffic.gain.setTargetAtTime(rnd(0.012, 0.09), t, rnd(1, 2.5)) },
      {
        every: [18, 40],
        fn: (amb, a, bed, t) => {
          // Ascensor lejano
          const d = amb.verbIn;
          ping(a, t, d, { f: 1319, dur: 1.4, vol: 0.004, pan: 0.5 });
          ping(a, t + 0.35, d, { f: 1047, dur: 1.8, vol: 0.004, pan: 0.5 });
        },
      },
      {
        every: [6, 15],
        fn: (amb, a, bed, t) => {
          // Pasos de gente a lo lejos (se acercan o se alejan)
          const n = irnd(4, 9);
          const gap = rnd(0.42, 0.58);
          const p0 = rnd(-0.8, 0.8);
          const p1 = rnd(-0.8, 0.8);
          const up = Math.random() < 0.5;
          for (let i = 0; i < n; i++) {
            const k = i / (n - 1);
            const v = 0.0035 * (up ? 0.4 + 0.6 * k : 1 - 0.6 * k);
            click(a, t + i * gap + rnd(-0.02, 0.02), amb.verbIn, { freq: rnd(1400, 1900), type: 'bandpass', q: 1.2, dur: 0.02, vol: v, pan: p0 + (p1 - p0) * k });
          }
        },
      },
    ],
  },
  office: {
    bed(amb, a, bed) {
      hvac(a, bed, 0.06);
    },
    events: [
      {
        every: [2.5, 7],
        fn: (amb, a, bed, t) => {
          // Ráfaga de tecleo
          const n = irnd(6, 28);
          const pan = rnd(-0.7, 0.7);
          const vol = rnd(0.004, 0.007);
          let tt = t;
          for (let i = 0; i < n; i++) {
            const space = Math.random() < 0.15;
            click(a, tt, bed.gain, space ? { freq: 900, type: 'bandpass', q: 1, dur: 0.02, vol: vol * 1.1, pan } : { freq: rnd(2500, 4500), dur: 0.012, vol: vol * rnd(0.7, 1.1), pan });
            tt += rnd(0.06, 0.16) + (Math.random() < 0.08 ? rnd(0.2, 0.5) : 0);
          }
        },
      },
      {
        every: [4, 10],
        fn: (amb, a, bed, t) => {
          const pan = rnd(-0.6, 0.6);
          click(a, t, bed.gain, { freq: 4200, dur: 0.006, vol: 0.005, pan });
          if (Math.random() < 0.4) click(a, t + 0.12, bed.gain, { freq: 4200, dur: 0.006, vol: 0.005, pan });
        },
      },
      {
        every: [25, 55],
        fn: (amb, a, bed, t) => {
          // Impresora: motor + arrastre de papel
          const dur = rnd(2.2, 3.4);
          const o = a.createOscillator();
          o.type = 'sawtooth';
          o.frequency.value = rnd(100, 125);
          const s = a.createBufferSource();
          s.buffer = noiseBuffer(a);
          s.loop = true;
          const f = a.createBiquadFilter();
          f.type = 'bandpass';
          f.frequency.value = 900;
          f.Q.value = 1.5;
          const g = a.createGain();
          g.gain.setValueAtTime(0.0001, t);
          for (let k = 0; k < 3; k++) {
            const tk = t + (k * dur) / 3;
            g.gain.linearRampToValueAtTime(0.012, tk + 0.15);
            g.gain.linearRampToValueAtTime(0.006, tk + dur / 3 - 0.1);
          }
          g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.1);
          const og = a.createGain();
          og.gain.value = 0.35;
          const p = a.createStereoPanner();
          p.pan.value = 0.6;
          o.connect(og).connect(f);
          s.connect(f);
          f.connect(g).connect(p).connect(bed.gain);
          autoDispose(o, [o, s, og, f, g, p]);
          o.start(t);
          s.start(t, Math.random());
          o.stop(t + dur + 0.15);
          s.stop(t + dur + 0.15);
        },
      },
      {
        every: [30, 70],
        fn: (amb, a, bed, t) => {
          // Teléfono sonando lejos
          for (let r = 0; r < 2; r++) {
            const tr = t + r * 1.8;
            const o = a.createOscillator();
            o.type = 'square';
            for (let k = 0; k < 14; k++) o.frequency.setValueAtTime(k % 2 ? 1320 : 1560, tr + k * 0.055);
            const f = a.createBiquadFilter();
            f.type = 'lowpass';
            f.frequency.value = 1700;
            const g = a.createGain();
            g.gain.setValueAtTime(0.0001, tr);
            g.gain.linearRampToValueAtTime(0.0022, tr + 0.02);
            g.gain.setValueAtTime(0.0022, tr + 0.75);
            g.gain.linearRampToValueAtTime(0.0001, tr + 0.8);
            const p = a.createStereoPanner();
            p.pan.value = -0.55;
            o.connect(f).connect(g).connect(p).connect(amb.verbIn);
            autoDispose(o, [o, f, g, p]);
            o.start(tr);
            o.stop(tr + 0.82);
          }
        },
      },
    ],
  },
  server: {
    bed(amb, a, bed) {
      // Ventiladores
      const f1 = filt(a, bed, 'lowpass', 700);
      loopNoise(a, bed).connect(f1).connect(gain(a, bed, 0.065)).connect(panner(a, bed, -0.3)).connect(bed.gain);
      const f2 = filt(a, bed, 'lowpass', 760);
      loopNoise(a, bed).connect(f2).connect(gain(a, bed, 0.055)).connect(panner(a, bed, 0.3)).connect(bed.gain);
      const f3 = filt(a, bed, 'bandpass', 2800, 3);
      loopNoise(a, bed).connect(f3).connect(gain(a, bed, 0.025)).connect(bed.gain);
      lfo(a, bed, 0.11, 120, f3.frequency);
      // Zumbido eléctrico
      oscB(a, bed, 'sine', 120).connect(gain(a, bed, 0.009)).connect(bed.gain);
      oscB(a, bed, 'sine', 240).connect(gain(a, bed, 0.003)).connect(bed.gain);
      oscB(a, bed, 'sine', 60).connect(gain(a, bed, 0.004)).connect(bed.gain);
      const w = oscB(a, bed, 'sine', 3150);
      w.connect(gain(a, bed, 0.0008)).connect(bed.gain);
      lfo(a, bed, 0.05, 25, w.frequency);
    },
    events: [
      {
        every: [1.2, 4.5],
        fn: (amb, a, bed, t) => {
          // Cabezal de disco duro
          const n = irnd(3, 14);
          const pan = rnd(-0.8, 0.8);
          let tt = t;
          for (let i = 0; i < n; i++) {
            click(a, tt, bed.gain, { freq: rnd(2800, 4400), type: 'bandpass', q: 4, dur: 0.007, vol: rnd(0.025, 0.045), pan });
            tt += rnd(0.015, 0.06);
          }
        },
      },
      {
        every: [4, 12],
        fn: (amb, a, bed, t) => {
          // Relé
          const pan = rnd(-0.6, 0.6);
          click(a, t, bed.gain, { freq: 1800, dur: 0.005, vol: 0.014, pan });
          ping(a, t, bed.gain, { f: 900, dur: 0.012, vol: 0.004, type: 'square', pan, att: 0.001 });
          if (Math.random() < 0.5) click(a, t + rnd(0.06, 0.12), bed.gain, { freq: 1500, dur: 0.005, vol: 0.01, pan });
        },
      },
    ],
  },
  gerencia: {
    bed(amb, a, bed) {
      const f = filt(a, bed, 'lowpass', 180);
      loopNoise(a, bed).connect(f).connect(gain(a, bed, 0.05)).connect(bed.gain);
      // Lluvia contra la ventana
      const hp = filt(a, bed, 'highpass', 1400);
      const lp = filt(a, bed, 'lowpass', 6500);
      bed.rain = gain(a, bed, 0.03);
      loopNoise(a, bed).connect(hp).connect(lp).connect(bed.rain).connect(panner(a, bed, 0.35)).connect(bed.gain);
    },
    events: [
      { period: 1, fn: (amb, a, bed, t) => {
        bed.tock = !bed.tock;
        click(a, t, bed.gain, { freq: bed.tock ? 3200 : 3800, dur: 0.008, vol: 0.006, pan: -0.3 });
        ping(a, t, bed.gain, { f: bed.tock ? 2200 : 2600, dur: 0.02, vol: 0.0015, pan: -0.3, att: 0.001 });
      } },
      { every: [1, 2.5], fn: (amb, a, bed, t) => bed.rain.gain.setTargetAtTime(rnd(0.015, 0.045), t, 0.8) },
      { every: [0.2, 1], fn: (amb, a, bed, t) => click(a, t, bed.gain, { freq: rnd(4000, 7000), type: 'bandpass', q: 2, dur: 0.005, vol: rnd(0.003, 0.007), pan: rnd(0.1, 0.8) }) },
      {
        every: [28, 65],
        fn: (amb, a, bed, t) => {
          // Trueno muy lejano
          const dur = rnd(4.5, 6.5);
          const s = a.createBufferSource();
          s.buffer = noiseBuffer(a);
          s.loop = true;
          const f = a.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.setValueAtTime(rnd(110, 160), t);
          f.frequency.linearRampToValueAtTime(80, t + dur);
          const g = a.createGain();
          g.gain.setValueAtTime(0.0001, t);
          let tt = t;
          const peaks = irnd(2, 4);
          for (let k = 0; k < peaks; k++) {
            tt += rnd(0.3, 0.9);
            g.gain.linearRampToValueAtTime(rnd(0.12, 0.25) * (1 - k * 0.2), tt);
          }
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          s.connect(f).connect(g).connect(bed.gain);
          const sg = a.createGain();
          sg.gain.value = 0.4;
          g.connect(sg).connect(amb.verbIn);
          autoDispose(s, [s, f, g, sg]);
          s.start(t, Math.random());
          s.stop(t + dur + 0.05);
        },
      },
    ],
  },
};

class Ambient {
  constructor() {
    this.want = null; // sala pedida
    this.cur = null; // sala sonando
    this.bed = null;
    this.alarmOn = false;
    this.alarm = null;
    this.ducked = false;
    this.out = null;
    this.timer = null;
  }

  get rooms() {
    return Object.keys(ROOMS);
  }

  ensure(a) {
    if (this.out) return;
    this.out = a.createGain();
    this.out.gain.value = LEVEL * (this.ducked ? DUCK : 1);
    this.out.connect(buses().sfx);
    // Reverb para sonidos lejanos
    this.verbIn = a.createGain();
    const cv = a.createConvolver();
    cv.buffer = impulse(a, 1.6, 3);
    const wg = a.createGain();
    wg.gain.value = 0.7;
    this.verbIn.connect(cv).connect(wg).connect(this.out);
    this.verbIn.connect(this.out);
  }

  /** Cambia la cama de ambiente: 'lobby' | 'office' | 'server' | 'gerencia' (null = stop). Idempotente. */
  room(id) {
    if (id == null) return this.stop();
    if (!ROOMS[id]) return;
    this.want = id;
    if (this.cur === id) return;
    this.resume();
  }

  /** Arranca lo pedido si el AudioContext ya existe (llamar tras el primer gesto del usuario). */
  resume() {
    let a;
    try {
      a = audio(false);
    } catch {
      return;
    }
    if (!a) return;
    try {
      this.ensure(a);
      if (this.want && this.cur !== this.want) this.build(a, this.want);
      if (this.alarmOn && !this.alarm) this.startAlarm(a);
    } catch {}
  }

  fadeOut(a, bed) {
    const t = a.currentTime;
    const g = bed.gain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + FADE);
    for (const s of bed.sources) {
      try {
        s.stop(t + FADE + 0.1);
      } catch {}
    }
    setTimeout(() => {
      for (const n of [...bed.nodes, bed.gain]) {
        try {
          n.disconnect();
        } catch {}
      }
    }, (FADE + 0.4) * 1000);
  }

  build(a, id) {
    const t = a.currentTime;
    if (this.bed) this.fadeOut(a, this.bed);
    const bed = { id, gain: a.createGain(), nodes: [], sources: [], ev: [] };
    bed.gain.gain.setValueAtTime(0, t);
    bed.gain.gain.linearRampToValueAtTime(1, t + FADE);
    bed.gain.connect(this.out);
    const R = ROOMS[id];
    R.bed(this, a, bed);
    bed.ev = R.events.map((e) => ({ ...e, next: t + (e.period ?? rnd(e.every[0], e.every[1]) * 0.5) }));
    this.bed = bed;
    this.cur = id;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 100);
  }

  tick() {
    const a = audio(false);
    if (!a || !this.bed) return;
    const now = a.currentTime;
    const bed = this.bed;
    for (const e of bed.ev) {
      if (e.next < now - 1) e.next = now + 0.05; // pestaña en segundo plano
      if (e.next > now + 0.2) continue;
      const at = Math.max(e.next, now + 0.01);
      try {
        e.fn(this, a, bed, at);
      } catch {}
      e.next = e.period ? e.next + e.period : at + rnd(e.every[0], e.every[1]);
    }
  }

  /** Detiene la cama de ambiente y la alarma lejana. */
  stop() {
    this.want = null;
    this.alarmOn = false;
    const a = audio(false);
    if (!a) return;
    if (this.bed) this.fadeOut(a, this.bed);
    this.bed = null;
    this.cur = null;
    this.stopAlarm(a);
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Alarma lejana y tenue (pulso). Idempotente. */
  setAlarm(on) {
    on = !!on;
    if (this.alarmOn === on) return;
    this.alarmOn = on;
    const a = audio(false);
    if (!a) return;
    try {
      this.ensure(a);
      if (on) this.startAlarm(a);
      else this.stopAlarm(a);
    } catch {}
  }

  startAlarm(a) {
    if (this.alarm) return;
    const t = a.currentTime;
    const o = a.createOscillator();
    o.type = 'square';
    o.frequency.value = 700;
    const wob = a.createOscillator();
    wob.frequency.value = 0.8;
    const wg = a.createGain();
    wg.gain.value = 90;
    wob.connect(wg).connect(o.frequency);
    const bp = a.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 850;
    bp.Q.value = 1.2;
    const lp = a.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    const g = a.createGain();
    g.gain.value = 0.0015;
    const pulse = a.createOscillator();
    pulse.type = 'square';
    pulse.frequency.value = 1.6;
    const pg = a.createGain();
    pg.gain.value = 0.0015;
    pulse.connect(pg).connect(g.gain);
    const env = a.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(1, t + 1.5);
    o.connect(bp).connect(lp).connect(g).connect(env).connect(this.verbIn);
    for (const s of [o, wob, pulse]) s.start(t);
    this.alarm = { srcs: [o, wob, pulse], nodes: [o, wob, wg, bp, lp, g, pulse, pg, env], env };
  }

  stopAlarm(a) {
    const al = this.alarm;
    if (!al) return;
    this.alarm = null;
    const t = a.currentTime;
    al.env.gain.cancelScheduledValues(t);
    al.env.gain.setValueAtTime(al.env.gain.value, t);
    al.env.gain.linearRampToValueAtTime(0, t + 1);
    for (const s of al.srcs) {
      try {
        s.stop(t + 1.1);
      } catch {}
    }
    setTimeout(() => al.nodes.forEach((n) => { try { n.disconnect(); } catch {} }), 1500);
  }

  /** Baja el ambiente durante los diálogos. Idempotente. */
  duck(on) {
    on = !!on;
    if (this.ducked === on) return;
    this.ducked = on;
    const a = audio(false);
    if (!a || !this.out) return;
    this.out.gain.setTargetAtTime(LEVEL * (on ? DUCK : 1), a.currentTime, 0.25);
  }
}

export const ambient = new Ambient();
