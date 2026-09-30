import { Container, Graphics, Sprite, TilingSprite } from 'pixi.js';
import { W, H, SEK } from '../theme.js';
import { tween } from '../tween.js';
import { sfx, tone, noise } from '../sfx.js';
import { L } from '../i18n.js';
import { ptxt } from './ui.js';
import { charFrames } from './chars.js';
import { makeTex, rng } from './pixel.js';
import { lockupTex, logoTex } from './logo.js';
import { monitorFrames, propTex, rackLedFrames, tileTex, cloudTex } from './art.js';

// ════════════════════════════════════════════════════════════════════
//  Escenas animadas (cinemáticas cortas, se saltan con Espacio o un toque):
//  la llegada al edificio, el brote del ransomware y la red restaurada.
//  Se dibujan a 640×360 y se escalan ×2, como el resto del pixel art.
// ════════════════════════════════════════════════════════════════════

const WALK = [0, 1, 2, 1];

/** Base: barras de cine, subtítulos con máquina de escribir, fundidos y "saltar". */
class Cutscene extends Container {
  constructor(onDone, length, { bottom = 96, shiftY = 0 } = {}) {
    super();
    this.onDone = onDone;
    this.length = length;
    this.t = 0;
    this.ended = false;
    this.cues = [];
    this.captions = [];
    this.eventMode = 'static';
    this.addChild(new Graphics().rect(0, 0, W, H).fill(0x000000));
    this.world = new Container();
    this.world.scale.set(2);
    this.world.y = -shiftY * 2;
    this.addChild(this.world);
    this.screen = new Container(); // capa sin escalar (textos y pantallas)
    this.addChild(this.screen);
    this.bars = new Graphics().rect(0, 0, W, 60).fill(0x000000).rect(0, H - bottom, W, bottom).fill(0x000000);
    this.bars.rect(0, H - bottom, W, 2).fill({ color: SEK.green, alpha: 0.5 });
    this.addChild(this.bars);
    this.caption = ptxt('', { size: 34, color: SEK.text, anchor: 0.5, x: W / 2, y: H - bottom / 2 });
    this.addChild(this.caption);
    this.addChild(ptxt(L('ESPACIO · SALTAR', 'SPACE · SKIP', 'ESPAÇO · PULAR'), { size: 20, color: SEK.dim, anchor: [1, 0.5], x: W - 24, y: 30, spacing: 2 }));
    this.fade = new Graphics().rect(0, 0, W, H).fill(0x000000);
    this.addChild(this.fade);
    this.on('pointertap', () => this.finish());
  }

  at(time, fn) {
    this.cues.push({ time, fn, done: false });
  }

  say(start, end, text) {
    this.captions.push({ start, end, text });
  }

  update(dt) {
    if (this.ended) return;
    this.t += dt;
    for (const c of this.cues) {
      if (!c.done && this.t >= c.time) {
        c.done = true;
        c.fn();
      }
    }
    const cap = this.captions.find((c) => this.t >= c.start && this.t < c.end);
    if (cap) {
      const n = Math.floor((this.t - cap.start) * 42);
      const s = cap.text.slice(0, n);
      if (this.caption.text !== s) {
        this.caption.text = s;
        if (n < cap.text.length && n % 3 === 0) sfx.voice();
      }
      this.caption.alpha = Math.min(1, (cap.end - this.t) * 4);
    } else if (this.caption.text) this.caption.text = '';
    const fadeIn = 1 - Math.min(1, this.t / 0.6);
    const fadeOut = Math.max(0, (this.t - (this.length - 0.7)) / 0.7);
    this.fade.alpha = Math.max(fadeIn, fadeOut);
    this.tick(dt, this.t);
    if (this.t >= this.length) this.finish();
  }

  tick() {}

  finish() {
    if (this.ended) return;
    this.ended = true;
    tween(this.fade, { alpha: 1 }, { dur: 220 }).then(() => this.onDone?.());
  }

  key(e) {
    if ((e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') && !e.repeat) this.finish();
    return true;
  }
}

// ─────────────── Pixel art de las escenas ───────────────

const dawnSkyTex = () =>
  makeTex('cs:dawn', 640, 360, (P, ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, '#030806');
    g.addColorStop(0.5, '#0a2418');
    g.addColorStop(0.82, '#1a5c3e');
    g.addColorStop(1, '#48b981');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 640, 360);
    const r = rng(9);
    for (let k = 0; k < 70; k++) {
      const y = Math.floor(r() * 150);
      P(r() > 0.8 ? '#9dffc8' : '#f4f6f5', Math.floor(r() * 640), y, 1, 1);
    }
  });

const cityTex = (seed, color, win, lit, minH, maxH) =>
  makeTex(`cs:city${seed}`, 720, 240, (P) => {
    const r = rng(seed);
    for (let x = -10; x < 720; ) {
      const w = 28 + Math.floor(r() * 46);
      const h = minH + Math.floor(r() * (maxH - minH));
      P(color, x, 240 - h, w, h);
      if (r() > 0.6) P(color, x + Math.floor(w / 3), 240 - h - 10, 4, 10); // antena
      for (let y = 240 - h + 6; y < 236; y += 9) for (let wx = x + 4; wx < x + w - 5; wx += 7) if (r() > 0.45) P(r() > 0.93 ? lit : win, wx, y, 3, 4);
      x += w + Math.floor(r() * 8);
    }
  });

const towerTex = () =>
  makeTex('cs:tower', 200, 330, (P) => {
    const r = rng(5);
    P('#050c08', 0, 10, 200, 320);
    P('#0b1a13', 3, 13, 194, 317);
    for (let y = 20; y < 246; y += 12) {
      for (let x = 8; x < 192; x += 12) {
        const right = x > 130;
        P(r() > 0.975 ? '#9dffc8' : right ? '#0f2419' : y % 24 ? '#12301f' : '#163a27', x, y, 9, 9);
      }
    }
    P('rgba(255,255,255,0.05)', 40, 13, 30, 233);
    P('#050c08', 0, 0, 200, 14);
    P('#00e77c', 0, 12, 200, 2);
    P('#032012', 0, 14, 200, 2);
    // vestíbulo iluminado
    P('#050c08', 20, 246, 160, 84);
    P('#12382a', 24, 256, 152, 74);
    P('#1d5a41', 24, 256, 152, 3);
    for (let x = 24; x < 176; x += 38) P('#050c08', x, 256, 2, 74);
    // marquesina
    P('#141414', 12, 244, 176, 10);
    P('#00e77c', 12, 252, 176, 2);
    // interior detrás de las puertas
    P('#2f7a55', 78, 272, 44, 58);
    P('#48b981', 78, 272, 44, 4);
  });

const doorTex = () =>
  makeTex('cs:door', 22, 58, (P) => {
    P('#0a0f0c', 0, 0, 22, 58);
    P('#1a3a2b', 2, 2, 18, 54);
    P('rgba(255,255,255,0.12)', 4, 4, 4, 50);
    P('#0a0f0c', 17, 26, 2, 8);
  });

const streetTex = () =>
  makeTex('cs:street', 640, 40, (P) => {
    P('#1c1d1f', 0, 0, 640, 18);
    for (let x = 0; x < 640; x += 24) P('#28292c', x, 0, 1, 18);
    P('#28292c', 0, 9, 640, 1);
    P('#38393c', 0, 18, 640, 3);
    P('#0d0e0f', 0, 21, 640, 19);
    for (let x = 10; x < 640; x += 48) P('#4a4b4e', x, 30, 22, 2);
  });

const lampTex = () =>
  makeTex('cs:lamp', 24, 96, (P) => {
    P('#141516', 10, 10, 4, 86);
    P('#141516', 4, 4, 16, 8);
    P('#c8ffe0', 6, 11, 12, 2);
    P('#1e1f21', 7, 92, 10, 4);
  });

const carTex = () =>
  makeTex('cs:car', 78, 28, (P) => {
    P('rgba(0,0,0,0.4)', 4, 24, 70, 4);
    P('#0a0a0b', 14, 2, 46, 12);
    P('#27313a', 16, 3, 42, 10);
    P('#6fa0b8', 18, 5, 17, 7);
    P('#6fa0b8', 38, 5, 17, 7);
    P('#0a0a0b', 2, 12, 74, 12);
    P('#2c3a46', 3, 13, 72, 10);
    P('#3d5061', 3, 13, 72, 2);
    P('#ffe9a8', 1, 15, 4, 3);
    P('#ff4d6d', 73, 15, 3, 3);
    for (const x of [14, 56]) {
      P('#0a0a0b', x, 20, 12, 8);
      P('#3a3b3e', x + 3, 22, 6, 4);
    }
  });

const bigMonitorTex = () =>
  makeTex('cs:bigmon', 360, 250, (P) => {
    P('#050505', 0, 0, 360, 226);
    P('#161718', 2, 2, 356, 222);
    P('#232426', 2, 2, 356, 3);
    P('#020403', 16, 14, 328, 200);
    P('#00e77c', 338, 216, 5, 2);
    P('#0e0f10', 160, 226, 40, 14);
    P('#050505', 118, 238, 124, 12);
    P('#161718', 120, 239, 120, 10);
    P('#232426', 120, 239, 120, 2);
  });

// ─────────────── 1 · Llegada ───────────────

export class ArrivalCutscene extends Cutscene {
  constructor(onDone) {
    super(onDone, 10.4, { bottom: 72, shiftY: 28 });
    const w = this.world;
    w.addChild(new Sprite(dawnSkyTex()));
    this.clouds = [0, 1, 2].map((k) => {
      const c = new Sprite(cloudTex(40 + k));
      c.scale.set(2);
      c.position.set(80 + k * 220, 40 + k * 26);
      c.alpha = 0.8;
      w.addChild(c);
      return c;
    });
    this.back = new Sprite(cityTex(3, '#0a1d14', '#10301f', '#7dffb0', 70, 190));
    this.back.y = 330 - 240;
    w.addChild(this.back);
    this.front = new Sprite(cityTex(8, '#060f0a', '#0c2418', '#e6fff0', 40, 130));
    this.front.y = 330 - 240;
    this.front.x = -300;
    w.addChild(this.front);
    const tower = new Sprite(towerTex());
    tower.position.set(400, -8);
    w.addChild(tower);
    const sign = new Sprite(lockupTex(1));
    sign.anchor.set(0.5, 1);
    sign.position.set(500, 236);
    w.addChild(sign);
    const crown = new Sprite(lockupTex(1));
    crown.anchor.set(0.5, 0);
    crown.position.set(500, 20);
    crown.alpha = 0.9;
    w.addChild(crown);
    this.doors = [0, 1].map((k) => {
      const d = new Sprite(doorTex());
      d.position.set(478 + k * 22, 264);
      w.addChild(d);
      return d;
    });
    const street = new Sprite(streetTex());
    street.y = 322;
    w.addChild(street);
    this.glow = new Graphics();
    w.addChild(this.glow);
    for (const x of [110, 330]) {
      const l = new Sprite(lampTex());
      l.anchor.set(0.5, 1);
      l.position.set(x, 336);
      w.addChild(l);
      this.glow.moveTo(x - 6, 250).lineTo(x + 6, 250).lineTo(x + 30, 336).lineTo(x - 30, 336).closePath().fill({ color: 0xc8ffe0, alpha: 0.06 });
    }
    this.frames = charFrames('agent');
    this.agent = new Sprite(this.frames.right[1]);
    this.agent.anchor.set(0.5, 1);
    this.agent.position.set(40, 336);
    w.addChild(this.agent);
    this.car = new Sprite(carTex());
    this.car.anchor.set(0.5, 1);
    this.car.position.set(720, 352);
    w.addChild(this.car);

    this.say(0.6, 4.4, L('Lunes · 08:55 · Santiago de Chile', 'Monday · 08:55 · Santiago, Chile', 'Segunda-feira · 08:55 · Santiago do Chile'));
    this.say(4.6, 9.6, L('Tu primer día en SEK como analista de ciberseguridad...', 'Your first day at SEK as a cybersecurity analyst...', 'Seu primeiro dia na SEK como analista de cibersegurança...'));
    this.at(1.4, () => noise(1.2, 0.03, 'lowpass', 500));
    this.at(6.3, () => sfx.door());
    this.stepT = 0;
  }

  tick(dt, t) {
    this.clouds.forEach((c, k) => (c.x += dt * (4 + k * 2)));
    this.back.x = -t * 2;
    this.front.x = -300 - t * 5;
    if (t > 1.4 && t < 4.4) this.car.x = 720 - (t - 1.4) * 280;
    const a = this.agent;
    const doorX = 500;
    if (t > 0.5 && a.x < doorX) {
      a.x = Math.min(doorX, 40 + (t - 0.5) * 78);
      a.texture = this.frames.right[WALK[Math.floor(t * 7) % 4]];
      this.stepT -= dt;
      if (this.stepT <= 0) {
        this.stepT = 0.29;
        sfx.step();
      }
    } else if (a.x >= doorX && t < 6.2) a.texture = this.frames.up[1];
    // las puertas se abren, entra y se cierran
    const open = t < 6.2 ? 0 : t < 6.7 ? (t - 6.2) / 0.5 : t < 8.3 ? 1 : t < 8.8 ? 1 - (t - 8.3) / 0.5 : 0;
    this.doors[0].x = 478 - open * 20;
    this.doors[1].x = 500 + open * 20;
    if (t > 6.7 && t < 8.0) {
      a.texture = this.frames.up[WALK[Math.floor(t * 7) % 4]];
      a.y = 336 - (t - 6.7) * 14;
      a.alpha = Math.max(0, 1 - (t - 6.9) / 0.9);
    }
  }
}

// ─────────────── 2 · Brote del ransomware ───────────────

export class OutbreakCutscene extends Cutscene {
  constructor(onDone) {
    super(onDone, 10.6);
    const w = this.world;
    // Fase A: el PC de Pedro en primer plano
    this.monitor = new Sprite(bigMonitorTex());
    this.monitor.position.set(140, 34);
    w.addChild(this.monitor);
    const scr = new Container();
    scr.position.set(312, 96);
    this.screen.addChild(scr);
    this.scr = scr;
    const g = new Graphics();
    g.rect(0, 0, 656, 400).fill(0x0f1512);
    g.rect(0, 0, 656, 36).fill(0x171717).rect(0, 35, 656, 1).fill(SEK.green);
    g.rect(0, 36, 196, 364).fill(0x121413);
    for (let k = 0; k < 5; k++) {
      g.rect(8, 46 + k * 58, 180, 50).fill(k === 0 ? 0x0f3d27 : 0x171a19);
      g.rect(18, 58 + k * 58, 110, 6).fill({ color: 0xffffff, alpha: 0.5 }).rect(18, 72 + k * 58, 150, 4).fill({ color: 0xffffff, alpha: 0.2 });
    }
    g.rect(210, 150, 420, 5).fill({ color: 0xffffff, alpha: 0.25 });
    for (let k = 0; k < 5; k++) g.rect(210, 176 + k * 18, 420 - (k % 3) * 70, 5).fill({ color: 0xffffff, alpha: 0.18 });
    scr.addChild(g);
    scr.addChild(ptxt('SEK MAIL', { size: 24, color: SEK.green, x: 14, y: 5, spacing: 2 }));
    scr.addChild(ptxt('08:59', { size: 24, color: SEK.dim, anchor: [1, 0], x: 642, y: 5 }));
    scr.addChild(ptxt(L('De: facturacion@proveedor-sek.co', 'From: billing@proveedor-sek.co', 'De: faturamento@proveedor-sek.co'), { size: 24, color: SEK.text, x: 210, y: 52 }));
    scr.addChild(ptxt(L('Asunto: URGENTE · Factura impaga', 'Subject: URGENT · Unpaid invoice', 'Assunto: URGENTE · Fatura em aberto'), { size: 24, color: 0xffd23f, x: 210, y: 84 }));
    scr.addChild(ptxt(L('Para: pedro.soto@sek.io', 'To: pedro.soto@sek.io', 'Para: pedro.soto@sek.io'), { size: 22, color: SEK.dim, x: 210, y: 116 }));
    this.chip = new Graphics();
    this.chip.position.set(210, 300);
    scr.addChild(this.chip);
    scr.addChild(ptxt('Factura_0413.pdf.exe', { size: 24, color: SEK.text, x: 262, y: 309 }));
    this.cursor = new Graphics()
      .moveTo(0, 0)
      .lineTo(0, 22)
      .lineTo(6, 17)
      .lineTo(10, 26)
      .lineTo(14, 24)
      .lineTo(10, 15)
      .lineTo(17, 15)
      .closePath()
      .fill(0xffffff)
      .stroke({ width: 2, color: 0x000000 });
    this.cursor.position.set(560, 120);
    scr.addChild(this.cursor);
    this.loading = new Container();
    this.loading.visible = false;
    const lb = new Graphics().rect(178, 160, 300, 80).fill(0x171717).stroke({ width: 2, color: SEK.green });
    this.bar = new Graphics();
    this.loading.addChild(lb, ptxt(L('Abriendo documento...', 'Opening document...', 'Abrindo documento...'), { size: 24, color: SEK.text, x: 196, y: 170 }), this.bar);
    scr.addChild(this.loading);
    // pantalla de rescate
    this.ransom = new Container();
    this.ransom.visible = false;
    const rg = new Graphics().rect(0, 0, 656, 400).fill(0x3a0610);
    rg.rect(0, 0, 656, 6).fill(0xff2d55).rect(0, 394, 656, 6).fill(0xff2d55);
    // candado
    rg.rect(78, 110, 16, 60).fill(0xff4d6d).rect(146, 110, 16, 60).fill(0xff4d6d).rect(78, 100, 84, 16).fill(0xff4d6d);
    rg.rect(60, 160, 120, 100).fill(0xff4d6d).rect(110, 190, 20, 40).fill(0x3a0610);
    this.ransom.addChild(rg);
    this.ransom.addChild(ptxt(L('¡TUS ARCHIVOS\nHAN SIDO CIFRADOS!', 'YOUR FILES HAVE\nBEEN ENCRYPTED!', 'SEUS ARQUIVOS\nFORAM CIFRADOS!'), { size: 46, color: 0xffd6dc, x: 220, y: 80, lineHeight: 46 }));
    this.ransom.addChild(ptxt(L('Paga 5 BTC antes de que el\ntiempo se agote o los perderás.', 'Pay 5 BTC before time runs\nout or you will lose them.', 'Pague 5 BTC antes que o\ntempo acabe ou vai perdê-los.'), { size: 26, color: 0xff8fa3, x: 220, y: 190, lineHeight: 28 }));
    this.timer = ptxt('71:59:59', { size: 64, color: 0xff4d6d, x: 220, y: 262 });
    this.ransom.addChild(this.timer);
    scr.addChild(this.ransom);
    this.glitch = new Graphics();
    scr.addChild(this.glitch);

    // Fase B: la oficina se infecta equipo por equipo
    this.office = new Container();
    this.office.visible = false;
    const floor = new TilingSprite({ texture: tileTex('floor'), width: 640, height: 250 });
    floor.y = 110;
    const wall = new Graphics().rect(0, 30, 640, 80).fill(0x0c0c0c).rect(0, 106, 640, 4).fill(SEK.green);
    for (let x = 20; x < 640; x += 120) wall.rect(x, 50, 70, 36).fill(0x141414).rect(x + 4, 54, 62, 28).fill(0x0b1f15);
    this.office.addChild(floor, wall);
    this.monitors = [];
    for (let k = 0; k < 5; k++) {
      for (const row of [0, 1]) {
        const x = 24 + k * 122;
        const y = 150 + row * 96;
        const desk = new Sprite(propTex('desk'));
        desk.position.set(x, y);
        const mon = new Sprite(monitorFrames('on')[0]);
        mon.position.set(x + 24, y - 30);
        const chair = new Sprite(propTex('chair'));
        chair.position.set(x + 24, y + 30);
        this.office.addChild(desk, mon, chair);
        this.monitors.push({ mon, at: 6.1 + (row ? 4 - k : k) * 0.22 + row * 1.1, on: false });
      }
    }
    this.red = new Graphics().rect(0, 0, 640, 360).fill(0xff2d55);
    this.red.alpha = 0;
    this.office.addChild(this.red);
    w.addChild(this.office);

    this.say(0.6, 2.6, L('08:59 · PC de Pedro, oficina de SEK', "08:59 · Pedro's PC, SEK office", '08:59 · PC do Pedro, escritório da SEK'));
    this.say(2.8, 5.2, L('Un clic en un adjunto malicioso bastó.', 'One click on a malicious attachment was enough.', 'Bastou um clique em um anexo malicioso.'));
    this.say(5.6, 10.2, L('En segundos, el ransomware salta de equipo en equipo...', 'Within seconds, the ransomware jumps from PC to PC...', 'Em segundos, o ransomware pula de PC em PC...'));
    this.at(2.7, () => sfx.click());
    this.at(3.6, () => noise(0.6, 0.06, 'bandpass', 1800));
    this.at(4.2, () => {
      sfx.bad();
      sfx.alarm();
    });
    this.at(5.4, () => {
      this.monitor.visible = false;
      this.scr.visible = false;
      this.office.visible = true;
    });
    this.at(6.0, () => sfx.alarm());
    this.at(8.0, () => sfx.alarm());
  }

  tick(dt, t) {
    // cursor hacia el adjunto y clic
    const k = Math.min(1, Math.max(0, (t - 1.0) / 1.5));
    const e = 1 - Math.pow(1 - k, 3);
    this.cursor.position.set(560 + (380 - 560) * e, 120 + (322 - 120) * e);
    const hot = t > 2.4;
    this.chip.clear().rect(0, 0, 330, 44).fill(hot ? 0x0f3d27 : 0x171717).stroke({ width: 2, color: hot ? SEK.lime : 0x3a3a3a });
    this.chip.rect(10, 8, 26, 28).fill(0xffd23f).rect(14, 12, 18, 4).fill(0x3a2a00);
    this.cursor.scale.set(t > 2.7 && t < 2.85 ? 0.85 : 1);
    this.loading.visible = t > 3.0 && t < 4.2;
    if (this.loading.visible) this.bar.clear().rect(196, 208, 264 * Math.min(1, (t - 3.0) / 0.9), 14).fill(SEK.green);
    // glitch
    const gl = this.glitch.clear();
    const glitching = (t > 3.5 && t < 4.4) || (t > 4.9 && t < 5.2);
    this.scr.x = 312 + (glitching ? (Math.random() - 0.5) * 16 : 0);
    if (glitching) {
      for (let s = 0; s < 12; s++) {
        const y = Math.random() * 400;
        gl.rect(Math.random() * 200 - 100, y, 656, 4 + Math.random() * 18).fill({ color: [0xff2d55, 0x00e77c, 0xffffff, 0x000000][s % 4], alpha: 0.35 + Math.random() * 0.4 });
      }
    }
    this.ransom.visible = t > 4.2;
    if (this.ransom.visible) {
      const left = Math.max(0, 72 * 3600 - 1 - (t - 4.2) * 7);
      const f = (n) => String(Math.floor(n)).padStart(2, '0');
      this.timer.text = `${f(left / 3600)}:${f((left % 3600) / 60)}:${f(left % 60)}`;
      this.timer.alpha = Math.floor(t * 4) % 2 ? 1 : 0.7;
    }
    // oficina: monitores que pasan a rojo uno por uno
    if (this.office.visible) {
      for (const m of this.monitors) {
        if (!m.on && t >= m.at) {
          m.on = true;
          tone(220 + Math.random() * 60, 0.12, 'sawtooth', 0.03, -80);
        }
        const fr = m.on ? monitorFrames('ransom') : monitorFrames('on');
        m.mon.texture = fr[Math.floor(t * 4) % fr.length];
      }
      this.red.alpha = t > 6.0 ? 0.08 + Math.max(0, Math.sin(t * 7)) * 0.14 : 0;
    }
  }
}

// ─────────────── 3 · Red restaurada ───────────────

export class VictoryCutscene extends Cutscene {
  constructor(onDone) {
    super(onDone, 8.2);
    const w = this.world;
    const floor = new TilingSprite({ texture: tileTex('serverFloor'), width: 640, height: 260 });
    floor.y = 100;
    const wall = new Graphics().rect(0, 30, 640, 70).fill(0x0a0a0a).rect(0, 96, 640, 4).fill(SEK.green);
    w.addChild(floor, wall);
    this.glows = [];
    this.leds = [];
    for (let k = 0; k < 6; k++) {
      const x = 44 + k * 96;
      const glow = new Graphics();
      glow.position.set(x + 24, 246);
      w.addChild(glow);
      const rack = new Sprite(propTex('rackBase'));
      rack.anchor.set(0, 1);
      rack.position.set(x, 252);
      const led = new Sprite(rackLedFrames(k + 2, k % 2 === 1)[0]);
      led.frames = rackLedFrames(k + 2, k % 2 === 1);
      led.anchor.set(0, 1);
      led.position.set(x, 252);
      w.addChild(rack, led);
      this.glows.push({ g: glow, at: 1.0 + k * 0.32, on: false });
      this.leds.push(led);
    }
    this.logo = new Sprite(lockupTex(4));
    this.logo.anchor.set(0.5);
    this.logo.position.set(W / 2, 200);
    this.logo.alpha = 0;
    this.screen.addChild(this.logo);
    this.shine = new Graphics();
    this.screen.addChild(this.shine);
    this.say(0.6, 3.6, L('Equipos aislados. Respaldo restaurado. Informe enviado.', 'PCs isolated. Backup restored. Report sent.', 'PCs isolados. Backup restaurado. Relatório enviado.'));
    this.say(3.9, 7.6, L('La red de SEK vuelve a estar a salvo.', "SEK's network is safe again.", 'A rede da SEK está a salvo de novo.'));
    this.at(3.8, () => sfx.win());
  }

  tick(dt, t) {
    this.leds.forEach((l, k) => (l.texture = l.frames[(Math.floor(t * 5) + k) % 4]));
    for (const gl of this.glows) {
      if (!gl.on && t >= gl.at) {
        gl.on = true;
        tone(660 + this.glows.indexOf(gl) * 110, 0.12, 'triangle', 0.05);
      }
      const col = gl.on ? SEK.green : 0xff2d55;
      const p = 0.5 + Math.sin(t * (gl.on ? 2 : 8)) * 0.5;
      gl.g.clear().ellipse(0, 0, 40, 10).fill({ color: col, alpha: 0.18 + p * 0.12 }).rect(-26, -96, 52, 92).fill({ color: col, alpha: 0.05 + p * 0.05 });
    }
    const k = Math.min(1, Math.max(0, (t - 3.8) / 0.8));
    this.logo.alpha = k;
    this.logo.scale.set(0.9 + k * 0.1);
    // destello que cruza el logo
    const s = this.shine.clear();
    if (t > 4.4 && t < 5.4) {
      const x = W / 2 - 200 + (t - 4.4) * 400;
      s.moveTo(x, 150).lineTo(x + 26, 150).lineTo(x + 6, 250).lineTo(x - 20, 250).closePath().fill({ color: 0xffffff, alpha: 0.35 });
    }
  }
}

// ─────────────── 4 · Tiempo agotado (derrota) ───────────────

export class DefeatCutscene extends Cutscene {
  constructor(onDone) {
    super(onDone, 10.2);
    const w = this.world;
    // Fase A: la oficina entera cifrada; parpadean las luces y se corta la energía
    this.office = new Container();
    const floor = new TilingSprite({ texture: tileTex('floor'), width: 640, height: 250 });
    floor.y = 110;
    const wall = new Graphics().rect(0, 30, 640, 80).fill(0x0c0c0c).rect(0, 106, 640, 4).fill(0xff2d55);
    this.office.addChild(floor, wall);
    this.monitors = [];
    for (let k = 0; k < 5; k++) {
      for (const row of [0, 1]) {
        const x = 24 + k * 122;
        const y = 150 + row * 96;
        const desk = new Sprite(propTex('desk'));
        desk.position.set(x, y);
        const mon = new Sprite(monitorFrames('ransom')[0]);
        mon.position.set(x + 24, y - 30);
        const chair = new Sprite(propTex('chair'));
        chair.position.set(x + 24, y + 30);
        this.office.addChild(desk, mon, chair);
        this.monitors.push(mon);
      }
    }
    this.dark = new Graphics().rect(0, 0, 640, 360).fill(0x000000);
    this.dark.alpha = 0;
    this.office.addChild(this.dark);
    // resplandor rojo de las pantallas (queda encendido tras el corte de luz)
    this.glow = new Graphics();
    for (const m of this.monitors) this.glow.rect(m.x + 6, m.y + 8, 36, 24).fill({ color: 0xff2d55, alpha: 0.5 });
    this.glow.alpha = 0;
    this.office.addChild(this.glow);
    this.red = new Graphics().rect(0, 0, 640, 360).fill(0xff2d55);
    this.red.alpha = 0;
    this.office.addChild(this.red);
    w.addChild(this.office);

    // Fase B: el logo de SEK secuestrado
    this.hostage = new Container();
    this.hostage.visible = false;
    this.logo = new Sprite(logoTex(8, 1, '#ff2d55', '#ff8fa3'));
    this.logo.anchor.set(0.5);
    this.logo.position.set(W / 2, 250);
    this.hostage.addChild(this.logo);
    this.hostage.addChild(ptxt(L('RED DE SEK CIFRADA', "SEK'S NETWORK ENCRYPTED", 'REDE DA SEK CRIPTOGRAFADA'), { size: 44, color: 0xff4d6d, anchor: 0.5, x: W / 2, y: 420, spacing: 4 }));
    this.files = ptxt('', { size: 24, color: 0x8a2a3a, anchor: 0.5, x: W / 2, y: 470 });
    this.hostage.addChild(this.files);
    this.glitch = new Graphics();
    this.hostage.addChild(this.glitch);
    this.screen.addChild(this.hostage);

    this.say(0.6, 3.0, L('00:00 · El tiempo se agotó.', '00:00 · Time ran out.', '00:00 · O tempo acabou.'));
    this.say(3.2, 5.8, L('El ransomware cifró toda la red de SEK.', "The ransomware encrypted SEK's entire network.", 'O ransomware criptografou toda a rede da SEK.'));
    this.say(6.2, 9.6, L('Correos, respaldos y datos de clientes... todo quedó secuestrado.', 'Email, backups and client data... all held hostage.', 'E-mails, backups e dados de clientes... tudo sequestrado.'));
    this.at(0.3, () => sfx.alarm());
    this.at(1.6, () => sfx.alarm());
    this.at(3.2, () => tone(220, 0.9, 'sawtooth', 0.05, -180));
    this.at(5.4, () => {
      this.office.visible = false;
      this.hostage.visible = true;
      sfx.bad();
      noise(0.5, 0.06, 'bandpass', 1500);
    });
  }

  tick(dt, t) {
    const fr = monitorFrames('ransom');
    this.monitors.forEach((m, k) => (m.texture = fr[(Math.floor(t * 4) + k) % fr.length]));
    if (t < 3.2) {
      // luces que parpadean con la alarma
      this.red.alpha = 0.08 + Math.max(0, Math.sin(t * 7)) * 0.16;
      this.dark.alpha = t > 1.8 && Math.random() < 0.25 ? 0.6 : 0;
    } else {
      // corte de energía: solo quedan las pantallas en rojo
      const k = Math.min(1, (t - 3.2) / 0.5);
      this.red.alpha = 0;
      this.dark.alpha = 0.8 * k;
      this.glow.alpha = k * (0.7 + Math.sin(t * 5) * 0.3);
    }
    if (this.hostage.visible) {
      const g = this.glitch.clear();
      const glitching = Math.random() < 0.18;
      this.logo.x = W / 2 + (glitching ? (Math.random() - 0.5) * 24 : 0);
      this.logo.alpha = 0.85 + Math.sin(t * 9) * 0.15;
      if (glitching) {
        for (let s = 0; s < 6; s++) g.rect(W / 2 - 180 + Math.random() * 60, 130 + Math.random() * 240, 300, 3 + Math.random() * 10).fill({ color: s % 2 ? 0xff2d55 : 0x000000, alpha: 0.6 });
      }
      const names = ['clientes.xlsx', 'respaldo_07-00.bak', 'correo.pst', 'contratos.pdf', 'nomina.csv', 'proyectos.zip'];
      const n = names[Math.floor(t * 6) % names.length];
      this.files.text = L(`cifrando ${n}.locked ...`, `encrypting ${n}.locked ...`, `criptografando ${n}.locked ...`);
    }
  }
}
