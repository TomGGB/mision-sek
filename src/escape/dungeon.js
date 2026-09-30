import { Container, Graphics, Sprite, TilingSprite } from 'pixi.js';
import { W, H, SEK } from '../theme.js';
import { tween, ease } from '../tween.js';
import { sfx, tone, noise } from '../sfx.js';
import { wantsTouch } from '../settings.js';
import { ptxt, rpgWindow } from './ui.js';
import { L } from '../i18n.js';
import { charFrames } from './chars.js';
import { TouchPad } from './touchpad.js';
import { makeTex, makeFrames } from './pixel.js';
import { propTex, rackLedFrames } from './art.js';

// ════════════════════════════════════════════════════════════════════
//  "La red por dentro": minijuego de acción estilo Zelda.
//  Entras a la red de SEK, eliminas malware con tu antivirus y
//  escaneas los 3 nodos infectados. Tienes 3 corazones.
//  Movimiento libre en 8 direcciones, tajo en arco, esquive con
//  invulnerabilidad y enemigos con comportamientos distintos.
// ════════════════════════════════════════════════════════════════════

const ARENA = { x0: 60, y0: 138, x1: 1220, y1: 668 };
// Racks de servidores (pares): x izquierda y línea del suelo. Colisión solo en la base.
const RACKS = [
  [330, 470, 3],
  [854, 470, 5],
  [592, 300, 7],
];
const NODES = [
  { x: 170, y: 262, name: 'PC-PEDRO', mac: '3C:52:82:4B:10:A7' },
  { x: 1110, y: 262, name: 'PC-CAMILA', mac: '3C:52:82:77:C2:05' },
  { x: 640, y: 628, name: L('???  (ala Gerencia)', '???  (Mgmt wing)', '???  (ala Gerência)'), mac: '3C:52:82:1F:9A:3F' },
];
const GUARDS = [
  ['worm', 'worm', 'trojan'],
  ['worm', 'virus', 'trojan'],
  ['worm', 'virus', 'virus'],
];
const REINFORCE = [
  ['worm', 'virus'],
  ['trojan', 'worm'],
];
const START = { x: 640, y: 420 };
const KEYS = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
const WALK = [0, 1, 2, 1];

const SPEED = 255;
const DASH_SPEED = 720;
const DASH_TIME = 0.17;
const DASH_COOL = 0.55;
const SLASH_TIME = 0.17;
const SLASH_COOL = 0.28;
const SLASH_REACH = 74;
const SCAN_TIME = 1.1;
const MAX_HP = 6; // medios corazones

const STATS = {
  worm: { hp: 2, speed: 105, r: 15, dmg: 1 },
  trojan: { hp: 3, speed: 55, r: 17, dmg: 2 },
  virus: { hp: 2, speed: 85, r: 15, dmg: 1 },
};
// Colores de las partículas de cada malware
const BITS = {
  worm: ['#ff4d6d', '#ff8fa3', '#b3203f', '#ffd23f'],
  trojan: ['#e8743b', '#ffa066', '#ffd23f', '#ff2d55'],
  virus: ['#9b4dff', '#c79bff', '#ff4dd2', '#ffffff'],
};

const OUTL = '#12060b';
const hex = (s) => parseInt(s.slice(1), 16);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const inCubic = (t) => t * t * t;
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// ─────────────── Pixel art del minijuego ───────────────

const floorTex = () =>
  makeTex('dg:floor', 96, 96, (P) => {
    P('#06100a', 0, 0, 96, 96);
    P('#0a1a11', 0, 0, 96, 1);
    P('#0a1a11', 0, 0, 1, 96);
    P('#08140d', 48, 0, 1, 96);
    P('#08140d', 0, 48, 96, 1);
    const tr = '#0e2a1c';
    // pistas del circuito
    P(tr, 10, 20, 32, 2);
    P(tr, 40, 20, 2, 32);
    P(tr, 40, 50, 42, 2);
    P(tr, 80, 50, 2, 46);
    P(tr, 70, 0, 2, 30);
    P(tr, 60, 28, 12, 2);
    P(tr, 8, 64, 2, 32);
    P(tr, 8, 64, 30, 2);
    P(tr, 0, 84, 8, 2);
    P(tr, 22, 76, 2, 20);
    // pads y vías
    for (const [x, y] of [[8, 18], [38, 48], [78, 48], [68, 26], [6, 62], [20, 74], [36, 62]]) {
      P('#15432c', x, y, 6, 6);
      P('#06100a', x + 2, y + 2, 2, 2);
    }
    // chip
    P('#0b1510', 52, 62, 22, 18);
    P('#12221a', 53, 63, 20, 2);
    for (let k = 0; k < 4; k++) {
      P('#1c3a2a', 54 + k * 5, 59, 2, 3);
      P('#1c3a2a', 54 + k * 5, 80, 2, 3);
    }
    P('#1e5a3c', 55, 66, 3, 3);
  });

const wallTex = () =>
  makeTex('dg:wall', 48, 48, (P) => {
    P('#050b08', 0, 0, 48, 48);
    for (let row = 0; row < 3; row++) {
      const off = row % 2 ? 12 : 0;
      for (let x = -12; x < 48; x += 24) {
        P('#0c1812', x + off + 1, 3 + row * 13, 22, 11);
        P('#12241b', x + off + 1, 3 + row * 13, 22, 2);
        P('#08110c', x + off + 1, 12 + row * 13, 22, 2);
      }
    }
    P('#1a3a2a', 0, 42, 48, 2);
    P('#00e77c', 0, 44, 48, 2);
    P('#032012', 0, 46, 48, 2);
    P('#00e77c', 30, 9, 2, 2);
  });

function drawWorm(P, i, fl) {
  const k = (c) => (fl ? '#ffffff' : c);
  if (!fl) P.ell('rgba(0,0,0,0.35)', 24, 32, 17, 3);
  const segs = [[9, 5], [17, 6], [25, 7], [34, 9]];
  const yOf = (j) => 20 + Math.round(Math.sin((i * Math.PI) / 2 + j * 1.3) * 3);
  segs.forEach(([x, r], j) => {
    const y = yOf(j);
    P.ell(k('#b3203f'), x, y + 1, r, r, k(OUTL));
    P.ell(k('#ff4d6d'), x, y, r - 1, r - 2);
    P(k('#ff8fa3'), x - 2, y - r + 2, 3, 2);
    if (j < 3) P(k('#b3203f'), x - 1, y + r - 2, 3, 2);
  });
  const hy = yOf(3);
  P(k(OUTL), 33, hy - 15, 1, 6);
  P(k(OUTL), 38, hy - 14, 1, 5);
  P(k('#ffd23f'), 32, hy - 17, 3, 3);
  P(k('#ffd23f'), 37, hy - 16, 3, 3);
  P(k('#ffffff'), 32, hy - 5, 4, 5);
  P(k('#ffffff'), 38, hy - 5, 4, 5);
  P(k(OUTL), 34, hy - 3, 2, 3);
  P(k(OUTL), 40, hy - 3, 2, 3);
  P(k(OUTL), 36, hy + 3, 6, 2);
  P(k('#ffffff'), 37, hy + 3, 1, 1);
  P(k('#ffffff'), 40, hy + 3, 1, 1);
}

function drawTrojan(P, i, fl) {
  const k = (c) => (fl ? '#ffffff' : c);
  if (!fl) P.ell('rgba(0,0,0,0.35)', 22, 45, 17, 3);
  const sq = i === 1 ? 1 : 0;
  const open = i >= 2;
  const bx = 6;
  const bw = 32;
  const by = 21 + sq;
  const bh = 22 - sq;
  P(k(OUTL), bx - 1, by - 1, bw + 2, bh + 2);
  P(k('#e8743b'), bx, by, bw, bh);
  P(k('#ffa066'), bx, by, bw, 2);
  P(k('#ffa066'), bx, by, 2, bh);
  P(k('#a8481c'), bx, by + bh - 3, bw, 3);
  P(k('#ffd23f'), 19, by, 6, bh);
  P(k('#c99a1a'), 23, by, 2, bh);
  P(k('#ffffff'), 29, by + 8, 7, 5); // etiqueta "GRATIS"
  P(k('#c99a1a'), 30, by + 10, 5, 1);
  if (open) {
    P(k('#2a0a12'), bx + 1, by, bw - 2, 6);
    P(k('#ff2d55'), 11, by + 1, 5, 3);
    P(k('#ff2d55'), 28, by + 1, 5, 3);
    P(k('#ffd6dc'), 12, by + 1, 2, 1);
    P(k('#ffd6dc'), 29, by + 1, 2, 1);
    for (let x = bx + 2; x < bx + bw - 2; x += 5) P(k('#ffffff'), x, by + 4, 3, 2);
  }
  const ly = open ? (i === 3 ? 2 : 7) : 14 + sq;
  const tilt = i === 3 ? 2 : 0;
  P(k(OUTL), 3, ly - 1 - tilt, 38, 9 + tilt);
  P(k('#f08a4b'), 4, ly - tilt, 36, 7);
  P(k('#ffb27a'), 4, ly - tilt, 36, 2);
  P(k('#a8481c'), 4, ly + 5 - tilt, 36, 2);
  P(k('#ffd23f'), 19, ly - tilt, 6, 7);
  P(k(OUTL), 13, ly - 7 - tilt, 18, 7);
  P(k('#ffd23f'), 14, ly - 6 - tilt, 7, 5);
  P(k('#ffd23f'), 23, ly - 6 - tilt, 7, 5);
  P(k('#c99a1a'), 20, ly - 4 - tilt, 4, 4);
}

function drawVirus(P, i, fl) {
  const k = (c) => (fl ? '#ffffff' : c);
  const cx = 22;
  const cy = 21;
  const len = 6 + (i % 2) * 2;
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2 + (i * Math.PI) / 16;
    for (let d = 10; d <= 10 + len; d++) P(k('#6a23c9'), Math.round(cx + Math.cos(a) * d) - 1, Math.round(cy + Math.sin(a) * d) - 1, 3, 3);
    const tx = Math.round(cx + Math.cos(a) * (12 + len));
    const ty = Math.round(cy + Math.sin(a) * (12 + len));
    P(k(OUTL), tx - 3, ty - 3, 6, 6);
    P(k('#ff4dd2'), tx - 2, ty - 2, 4, 4);
  }
  P.ell(k('#9b4dff'), cx, cy, 11, 11, k(OUTL));
  P(k('#7a35e0'), cx - 8, cy + 5, 16, 3);
  P.ell(k('#c79bff'), cx - 4, cy - 5, 4, 2);
  P.ell(k('#ffffff'), cx, cy + 1, 5, 5);
  P(k(OUTL), cx - 2 + (i === 3 ? 1 : 0), cy - 1, 4, 4);
  P(k('#ffffff'), cx - 1, cy - 1, 1, 1);
}

const enemyFrames = (kind, flash) => {
  const draw = { worm: drawWorm, trojan: drawTrojan, virus: drawVirus }[kind];
  const [w, h] = kind === 'trojan' ? [44, 48] : kind === 'worm' ? [46, 36] : [44, 44];
  return makeFrames(`dg:${kind}${flash ? 'F' : ''}`, w, h, 4, (P, i) => draw(P, i, flash));
};

const packetFrames = () =>
  makeFrames('dg:packet', 18, 18, 2, (P, i) => {
    for (let dy = -7; dy <= 7; dy++) {
      const hw = 7 - Math.abs(dy);
      if (hw > 0) P(OUTL, 9 - hw - 1, 9 + dy, hw * 2 + 2, 1);
    }
    for (let dy = -6; dy <= 6; dy++) {
      const hw = 6 - Math.abs(dy);
      if (hw > 0) P(i ? '#ffe0f6' : '#ff4dd2', 9 - hw, 9 + dy, hw * 2, 1);
    }
    P(i ? '#ff4dd2' : '#ffffff', 7, 7, 4, 4);
  });

// Corazón pixel 11×9 (estilo Zelda)
const HEART = ['.XXX...XXX.', 'XXXXX.XXXXX', 'XXXXXXXXXXX', 'XXXXXXXXXXX', '.XXXXXXXXX.', '..XXXXXXX..', '...XXXXX...', '....XXX....', '.....X.....'];
const heartTex = (fill, s) =>
  makeTex(`dg:heart${fill}${s}`, 13 * s, 11 * s, (P) => {
    HEART.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === 'X') P(OUTL, x * s, y * s, s * 3, s * 3);
      }),
    );
    HEART.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch !== 'X') return;
        const on = fill === 2 || (fill === 1 && x <= 5);
        P(on ? '#ff3b5c' : '#3a1420', (x + 1) * s, (y + 1) * s, s, s);
      }),
    );
    if (fill) {
      P('#ffc2cc', 2 * s, 2 * s, s * 2, s);
      P('#ffc2cc', 2 * s, 3 * s, s, s);
    }
  });

/** Terminal infectada sobre un pedestal: 'locked' (protegida), 'open' (lista para escanear), 'done'. */
const nodeFrames = (state) =>
  makeFrames(`dg:node-${state}`, 72, 96, 2, (P, i) => {
    const col = { locked: '#ff4d6d', open: '#00e77c', done: '#64ff7c' }[state];
    P.ell('rgba(0,0,0,0.4)', 36, 90, 30, 5);
    P('#040806', 13, 57, 46, 34);
    P('#18221d', 14, 58, 44, 32);
    P('#26332c', 14, 58, 44, 2);
    P('#0d1511', 14, 86, 44, 4);
    P(col, 18, 64, 36, 2);
    for (let y = 70; y < 84; y += 4) P('#0d1511', 20, y, 32, 2);
    P(i && state !== 'done' ? col : '#26332c', 50, 70, 3, 3);
    P('#040806', 31, 48, 10, 11);
    P('#18221d', 32, 48, 8, 10);
    P('#040806', 4, 6, 64, 46);
    P('#18221d', 5, 7, 62, 44);
    P('#26332c', 5, 7, 62, 2);
    const bg = { locked: '#2a0a12', open: '#052216', done: '#0b2a12' }[state];
    P(bg, 9, 11, 54, 35);
    if (state === 'locked') {
      // candado
      P(col, 28, 16, 16, 3);
      P(col, 28, 16, 3, 10);
      P(col, 41, 16, 3, 10);
      P(col, 25, 25, 22, 16);
      P(bg, 34, 30, 4, 6);
      if (i) for (let x = 12; x < 60; x += 8) P('#5a1424', x, 42, 5, 2);
    } else if (state === 'open') {
      const lens = [30, 18, 40, 24, 34, 12];
      lens.forEach((l, k) => P(k === (i ? 5 : 2) ? '#64ff7c' : '#0f7a48', 13, 14 + k * 5, i ? (l + 7) % 44 : l, 2));
      P('#64ff7c', 13 + ((i ? 19 : 12) % 40), 39, 4, 3);
    } else {
      P(col, 22, 28, 6, 6);
      P(col, 26, 32, 6, 6);
      P(col, 30, 28, 6, 6);
      P(col, 34, 24, 6, 6);
      P(col, 38, 20, 6, 6);
      P(col, 42, 16, 6, 6);
    }
    P('rgba(255,255,255,0.07)', 9, 11, 54, 3);
  });

// ─────────────── Minijuego ───────────────

export class NetDungeon extends Container {
  constructor({ onWin, onLose }) {
    super();
    this.onWin = onWin;
    this.onLose = onLose;
    this.time = 0;
    this.keys = new Set();
    this.hp = MAX_HP;
    this.done = false;
    this.started = false;
    this.freeze = 0;
    this.shake = 0;
    this.scanHeld = false;
    this.lockMsg = 0;

    this.addChild(new Graphics().rect(0, 0, W, H).fill(0x020503)); // tapa la sala
    this.eventMode = 'static';

    // Todo lo que tiembla con los golpes va en "play"; el HUD queda fijo.
    this.play = new Container();
    this.addChild(this.play);
    this.buildArena();

    this.world = new Container();
    this.world.sortableChildren = true;
    this.play.addChild(this.world);
    this.fxUnder = new Container();
    this.world.addChild(this.fxUnder);
    this.fxUnder.zIndex = -1e4;
    this.fx = new Container();
    this.play.addChild(this.fx);
    this.particles = [];
    this.ghosts = [];

    // Racks: obstáculos sólidos en su base
    this.solids = [];
    this.racks = [];
    for (const [x, base, seed] of RACKS) {
      for (let k = 0; k < 2; k++) {
        const s = new Sprite(propTex('rackBase'));
        s.anchor.set(0, 1);
        s.position.set(x + k * 48, base + 6);
        s.zIndex = base;
        const led = new Sprite(rackLedFrames(seed + k)[0]);
        led.frames = rackLedFrames(seed + k);
        led.anchor.set(0, 1);
        s.addChild(led);
        this.world.addChild(s);
        this.racks.push(led);
      }
      this.solids.push({ x, y: base - 34, w: 96, h: 40 });
    }

    // Nodos infectados
    this.nodes = NODES.map((n, i) => {
      const c = new Container();
      c.position.set(n.x, n.y);
      c.zIndex = n.y;
      c.shield = new Graphics();
      c.ring = new Graphics();
      c.spr = new Sprite(nodeFrames('locked')[0]);
      c.spr.anchor.set(0.5, 1);
      c.spr.y = 8;
      c.label = ptxt(L('PROTEGIDO', 'PROTECTED', 'PROTEGIDO'), { size: 22, color: 0xff4d6d, anchor: 0.5, y: -104 });
      c.addChild(c.spr, c.shield, c.ring, c.label);
      this.world.addChild(c);
      this.solids.push({ x: n.x - 26, y: n.y - 22, w: 52, h: 26 });
      return { ...n, i, view: c, scanned: false, progress: 0 };
    });

    // Malware guardián
    this.enemies = [];
    this.nodes.forEach((n, i) => GUARDS[i].forEach((kind, k) => this.spawn(kind, ...this.ringSpot(n, k, GUARDS[i].length), n)));

    // Jugador
    this.frames = charFrames('agent');
    this.dir = 'up';
    this.aim = -Math.PI / 2;
    this.px = START.x;
    this.py = START.y;
    this.vx = 0;
    this.vy = 0;
    this.kx = 0;
    this.ky = 0;
    this.steps = 0;
    this.inv = 0;
    this.dashT = 0;
    this.dashCool = 0;
    this.slashT = 0;
    this.slashCool = 0;
    this.shadow = new Graphics().ellipse(0, 0, 15, 5).fill({ color: 0x000000, alpha: 0.45 });
    this.player = new Sprite(this.frames.up[1]);
    this.player.anchor.set(0.5, 1);
    this.slash = new Graphics();
    this.world.addChild(this.shadow, this.player, this.slash);

    this.pickups = [];
    this.shots = [];
    this.pending = []; // enemigos por aparecer (portal de aviso)
    this.portal = null;

    this.buildHud();
    if (wantsTouch()) this.buildTouch();
    this.syncPlayer();
    this.showReady();

    this.onUp = (e) => {
      const d = KEYS[e.key];
      if (d) this.keys.delete(d);
      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') this.scanHeld = false;
    };
    this.onBlur = () => {
      this.keys.clear();
      this.scanHeld = false;
    };
    window.addEventListener('keyup', this.onUp);
    window.addEventListener('blur', this.onBlur);
  }

  destroy(o) {
    window.removeEventListener('keyup', this.onUp);
    window.removeEventListener('blur', this.onBlur);
    super.destroy(o);
  }

  // ─────────── Construcción ───────────

  buildArena() {
    const { x0, y0, x1, y1 } = ARENA;
    const floor = new TilingSprite({ texture: floorTex(), width: x1 - x0, height: y1 - y0 });
    floor.position.set(x0, y0);
    this.play.addChild(floor);
    // viñeta suave en los bordes del piso
    const vig = new Graphics();
    for (let k = 0; k < 6; k++) vig.rect(x0 + k * 6, y0 + k * 6, x1 - x0 - k * 12, y1 - y0 - k * 12).stroke({ width: 6, color: 0x000000, alpha: 0.16 });
    this.play.addChild(vig);
    // datos que fluyen por el piso
    this.flow = new Graphics();
    this.play.addChild(this.flow);
    this.lanes = Array.from({ length: 16 }, (_, k) => ({ x: x0 + 40 + k * 72 + (k % 3) * 9, y: y0 + ((k * 137) % (y1 - y0)), v: 50 + (k % 4) * 22 }));
    // muro superior con ladrillos y línea de luz verde
    const top = new TilingSprite({ texture: wallTex(), width: x1 - x0 + 48, height: 48 });
    top.position.set(x0 - 24, y0 - 48);
    this.play.addChild(top);
    const g = new Graphics();
    g.rect(x0 - 24, y0 - 48, 24, y1 - y0 + 72).fill(0x050b08);
    g.rect(x1, y0 - 48, 24, y1 - y0 + 72).fill(0x050b08);
    g.rect(x0 - 24, y1, x1 - x0 + 48, 24).fill(0x050b08);
    g.rect(x0 - 3, y0, 3, y1 - y0).fill(SEK.green);
    g.rect(x1, y0, 3, y1 - y0).fill(SEK.green);
    g.rect(x0 - 3, y1, x1 - x0 + 6, 3).fill(SEK.green);
    g.rect(x0 - 24, y0 - 48, x1 - x0 + 48, y1 - y0 + 72).stroke({ width: 2, color: SEK.green, alpha: 0.35 });
    // esquinas tipo "brackets"
    for (const [cx, cy, sx, sy] of [[x0 - 24, y0 - 48, 1, 1], [x1 + 24, y0 - 48, -1, 1], [x0 - 24, y1 + 24, 1, -1], [x1 + 24, y1 + 24, -1, -1]]) {
      g.rect(cx, cy, 22 * sx, 4 * sy).fill(SEK.lime);
      g.rect(cx, cy, 4 * sx, 22 * sy).fill(SEK.lime);
    }
    this.play.addChild(g);
    // rótulos en el muro
    this.play.addChild(ptxt('SW-CORE-01 · VLAN 10', { size: 20, color: SEK.green, x: x0 + 8, y: y0 - 40, spacing: 2 }));
  }

  buildHud() {
    this.hud = new Container();
    this.addChild(this.hud);
    const top = rpgWindow(W - 250, 64);
    top.position.set(20, 16);
    this.hud.addChild(top);
    this.heartSprites = [0, 1, 2].map((k) => {
      const s = new Sprite(heartTex(2, 3));
      s.position.set(40 + k * 44, 30);
      this.hud.addChild(s);
      return s;
    });
    this.hud.addChild(ptxt(L('LA RED POR DENTRO', 'INSIDE THE NETWORK', 'DENTRO DA REDE'), { size: 34, color: SEK.green, anchor: [0.5, 0], x: 470, y: 26, spacing: 3 }));
    this.nodeIcons = this.nodes.map((n, k) => {
      const c = new Container();
      c.position.set(730 + k * 64, 48);
      c.g = new Graphics();
      c.addChild(c.g);
      this.hud.addChild(c);
      return c;
    });
    this.hud.addChild(ptxt(L('NODOS', 'NODES', 'NÓS'), { size: 20, color: SEK.dim, anchor: [1, 0.5], x: 700, y: 48, spacing: 2 }));
    this.malwareTxt = ptxt('', { size: 24, color: 0xff8fa3, anchor: [1, 0.5], x: 1030, y: 48 });
    this.hud.addChild(this.malwareTxt);
    this.goal = ptxt('', { size: 26, color: SEK.text, x: 64, y: 684 });
    this.hud.addChild(this.goal);
    this.hud.addChild(ptxt(L('WASD mover · ESPACIO tajo · SHIFT esquivar · mantén E escanear', 'WASD move · SPACE slash · SHIFT dodge · hold E scan', 'WASD mover · ESPAÇO corte · SHIFT esquivar · segure E escanear'), { size: 22, color: SEK.dim, anchor: [1, 0], x: 1216, y: 687 }));
    this.drawHearts();
    this.refreshGoal();
  }

  buildTouch() {
    const pad = new TouchPad({
      onDirs: (dirs) => {
        for (const d of ['up', 'down', 'left', 'right']) this.keys.delete(d);
        dirs.forEach((d) => this.keys.add(d));
      },
      buttons: [
        { label: 'A', x: 1170, y: 610, r: 48, primary: true, down: () => (this.started ? this.attack() : this.begin()) },
        { label: 'B', x: 1060, y: 650, r: 38, down: () => this.dash() },
        { label: 'E', x: 1080, y: 530, r: 38, down: () => (this.scanHeld = true), up: () => (this.scanHeld = false) },
      ],
    });
    this.hud.addChild(pad);
  }

  showReady() {
    const c = new Container();
    c.addChild(new Graphics().rect(0, 0, W, H).fill({ color: 0x000000, alpha: 0.55 }));
    const w = 640;
    const h = 410;
    const box = rpgWindow(w, h);
    box.position.set((W - w) / 2, 180);
    c.addChild(box);
    const cx = W / 2;
    c.addChild(ptxt(L('LA RED POR DENTRO', 'INSIDE THE NETWORK', 'DENTRO DA REDE'), { size: 44, color: SEK.green, anchor: [0.5, 0], x: cx, y: 202, spacing: 4 }));
    c.addChild(ptxt(L('Elimina el malware que protege los 3 nodos infectados y escanéalos.', 'Destroy the malware guarding the 3 infected nodes and scan them.', 'Elimine o malware que protege os 3 nós infectados e escaneie-os.'), { size: 24, color: SEK.dim, anchor: [0.5, 0], x: cx, y: 256 }));
    const rows = L(
      [
        ['WASD / FLECHAS', 'moverte (también en diagonal)'],
        ['ESPACIO / J', 'tajo antivirus'],
        ['SHIFT / K', 'esquivar (eres invulnerable)'],
        ['MANTÉN E', 'escanear un nodo desbloqueado'],
      ],
      [
        ['WASD / ARROWS', 'move (diagonals too)'],
        ['SPACE / J', 'antivirus slash'],
        ['SHIFT / K', 'dodge (you are invulnerable)'],
        ['HOLD E', 'scan an unlocked node'],
      ],
      [
        ['WASD / SETAS', 'mover-se (também na diagonal)'],
        ['ESPAÇO / J', 'corte antivírus'],
        ['SHIFT / K', 'esquivar (você fica invulnerável)'],
        ['SEGURE E', 'escanear um nó desbloqueado'],
      ]
    );
    rows.forEach(([a, b], k) => {
      c.addChild(ptxt(a, { size: 26, color: SEK.lime, anchor: [1, 0], x: cx - 16, y: 300 + k * 36 }));
      c.addChild(ptxt(b, { size: 26, color: SEK.text, x: cx + 16, y: 300 + k * 36 }));
    });
    // enemigos de muestra
    ['worm', 'trojan', 'virus'].forEach((kind, k) => {
      const s = new Sprite(enemyFrames(kind)[0]);
      s.anchor.set(0.5, 1);
      s.position.set(cx - 230 + k * 230, 488);
      s.anim = kind;
      c.addChild(s);
      c.addChild(ptxt(L({ worm: 'Gusano: te persigue', trojan: 'Troyano: embiste', virus: 'Virus: dispara' }, { worm: 'Worm: chases you', trojan: 'Trojan: charges', virus: 'Virus: shoots' }, { worm: 'Worm: persegue você', trojan: 'Trojan: investe', virus: 'Vírus: atira' })[kind], { size: 20, color: SEK.dim, anchor: [0.5, 0], x: s.x, y: 492 }));
    });
    this.readyHint = ptxt(L('Presiona ESPACIO para entrar', 'Press SPACE to enter', 'Pressione ESPAÇO para entrar'), { size: 28, color: SEK.green, anchor: [0.5, 0], x: cx, y: 540 });
    c.addChild(this.readyHint);
    c.eventMode = 'static';
    c.on('pointertap', () => this.begin());
    this.ready = c;
    this.addChild(c);
  }

  begin() {
    if (this.started || this.done) return;
    this.started = true;
    sfx.door();
    const r = this.ready;
    this.ready = null;
    tween(r, { alpha: 0 }, { dur: 250 }).then(() => !r.destroyed && r.destroy({ children: true }));
    this.banner(L('¡Elimina el malware y escanea los 3 nodos!', 'Destroy the malware and scan the 3 nodes!', 'Elimine o malware e escaneie os 3 nós!'));
  }

  ringSpot(n, k, count) {
    for (let tries = 0; tries < 12; tries++) {
      // en abanico hacia el centro de la arena, nunca encima del nodo
      const base = n.y > 500 ? -Math.PI / 2 : Math.PI / 2;
      const a = base + (k - (count - 1) / 2) * 1.1 + (tries ? (tries % 2 ? 1 : -1) * Math.ceil(tries / 2) * 0.35 : 0);
      const x = clamp(n.x + Math.cos(a) * 120, ARENA.x0 + 40, ARENA.x1 - 40);
      const y = clamp(n.y + Math.sin(a) * 90, ARENA.y0 + 40, ARENA.y1 - 20);
      if (!this.blocked(x, y, 20)) return [x, y];
    }
    return [n.x, n.y + 70];
  }

  spawn(kind, x, y, node = null) {
    const st = STATS[kind];
    const s = new Sprite(enemyFrames(kind)[0]);
    s.anchor.set(0.5, kind === 'virus' ? 0.5 : 0.9);
    s.position.set(x, y);
    const sh = new Graphics().ellipse(0, 0, st.r, 5).fill({ color: 0x000000, alpha: 0.35 });
    if (kind === 'virus') this.fxUnder.addChild(sh);
    else sh.visible = false;
    this.world.addChild(s);
    const e = { kind, view: s, shadow: sh, x, y, node, hp: st.hp, speed: st.speed, r: st.r, dmg: st.dmg, vx: 0, vy: 0, kx: 0, ky: 0, t: Math.random() * 3, flash: 0, stun: 0, state: 'walk', st: Math.random(), cool: 1 + Math.random() * 1.5, face: 1, frames: enemyFrames(kind), flashFrames: enemyFrames(kind, true) };
    this.enemies.push(e);
    return e;
  }

  /** Aviso en el piso y luego aparece el malware (refuerzos). */
  warp(kind, x, y) {
    const g = new Graphics();
    g.position.set(x, y);
    this.fxUnder.addChild(g);
    this.pending.push({ kind, x, y, t: 0.8, g });
  }

  banner(msg, color = SEK.text) {
    this.bannerC?.destroy({ children: true });
    const c = new Container();
    const t = ptxt(msg, { size: 32, color, anchor: 0.5, x: W / 2, y: 118 });
    const bg = rpgWindow(t.width + 60, 50);
    bg.position.set(W / 2 - t.width / 2 - 30, 93);
    c.addChild(bg, t);
    c.alpha = 0;
    this.hud.addChild(c);
    this.bannerC = c;
    tween(c, { alpha: 1 }, { dur: 150 })
      .then(() => tween(c, { alpha: 0 }, { dur: 500, delay: 2300 }))
      .then(() => {
        if (!c.destroyed) c.destroy({ children: true });
        if (this.bannerC === c) this.bannerC = null;
      });
  }

  drawHearts() {
    this.heartSprites.forEach((s, k) => {
      const v = clamp(this.hp - k * 2, 0, 2);
      s.texture = heartTex(v, 3);
    });
  }

  refreshGoal() {
    const n = this.nodes.filter((x) => x.scanned).length;
    this.malwareTxt.text = `MALWARE ×${this.enemies.length + this.pending.length}`;
    if (this.portal) this.goal.text = L('¡Red limpia! Sal por el portal del centro.', 'Network clean! Exit through the central portal.', 'Rede limpa! Saia pelo portal do centro.');
    else {
      const open = this.nodes.find((x) => !x.scanned && !this.guards(x));
      this.goal.text = open
        ? L(`Nodo ${open.name.split(' ')[0]} desbloqueado: acércate y mantén E`, `Node ${open.name.split(' ')[0]} unlocked: get close and hold E`, `Nó ${open.name.split(' ')[0]} desbloqueado: aproxime-se e segure E`)
        : L(`Nodos escaneados: ${n}/3 · derrota a sus guardianes`, `Nodes scanned: ${n}/3 · defeat their guardians`, `Nós escaneados: ${n}/3 · derrote os guardiões`);
    }
    this.nodeIcons.forEach((c, k) => {
      const node = this.nodes[k];
      const col = node.scanned ? SEK.lime : this.guards(node) ? 0xff4d6d : SEK.green;
      c.g.clear().rect(-18, -14, 36, 24).fill(0x0a0a0a).stroke({ width: 3, color: col });
      if (node.scanned) c.g.rect(-10, -4, 5, 5).fill(col).rect(-5, 1, 5, 5).fill(col).rect(0, -4, 5, 5).fill(col).rect(5, -9, 5, 5).fill(col);
      else c.g.rect(-12, -8, 24, 12).fill({ color: col, alpha: 0.3 });
      c.g.rect(-4, 10, 8, 5).fill(col);
    });
  }

  guards(n) {
    return this.enemies.filter((e) => e.node === n).length;
  }

  // ─────────── Colisiones ───────────

  blocked(x, y, r = 13) {
    if (x < ARENA.x0 + r || x > ARENA.x1 - r || y < ARENA.y0 + r || y > ARENA.y1 - 4) return true;
    return this.solids.some((s) => x > s.x - r && x < s.x + s.w + r && y > s.y - r * 0.5 && y < s.y + s.h + r * 0.5);
  }

  /** Mueve una entidad con deslizamiento por muros. Devuelve true si chocó. */
  slide(o, dx, dy, r) {
    let hit = false;
    if (!this.blocked(o.x + dx, o.y, r)) o.x += dx;
    else hit = true;
    if (!this.blocked(o.x, o.y + dy, r)) o.y += dy;
    else hit = true;
    return hit;
  }

  // ─────────── Acciones del jugador ───────────

  attack() {
    if (!this.started) return this.begin();
    if (this.slashCool > 0 || this.done || this.dashT > 0) return;
    this.slashCool = SLASH_COOL;
    this.slashT = SLASH_TIME;
    this.slashAim = this.aim;
    this.slashHit = new Set();
    sfx.swing();
    tone(1200, 0.05, 'square', 0.02, 600);
  }

  /** Aplica el daño del tajo mientras dura el barrido. */
  slashHits() {
    const cx = this.px;
    const cy = this.py - 18;
    const prog = 1 - this.slashT / SLASH_TIME;
    const sweep = this.slashAim - 1.4 + prog * 2.8;
    let hitAny = false;
    for (const e of [...this.enemies]) {
      if (this.slashHit.has(e)) continue;
      const ey = e.y - (e.kind === 'virus' ? 22 : 14);
      const d = Math.hypot(e.x - cx, ey - cy);
      if (d > SLASH_REACH + e.r) continue;
      const a = Math.atan2(ey - cy, e.x - cx);
      if (d > 26 && Math.abs(angDiff(a, this.slashAim)) > 1.45) continue;
      if (d > 26 && angDiff(a, sweep) > 0.35) continue; // aún no llega el filo
      this.slashHit.add(e);
      hitAny = true;
      this.damage(e, Math.cos(a), Math.sin(a));
    }
    for (const s of [...this.shots]) {
      const d = Math.hypot(s.x - cx, s.y - cy);
      if (d < SLASH_REACH + 8 && Math.abs(angDiff(Math.atan2(s.y - cy, s.x - cx), this.slashAim)) < 1.5) {
        this.popShot(s, true);
        hitAny = true;
      }
    }
    if (hitAny) {
      this.freeze = Math.max(this.freeze, 0.055);
      this.shake = Math.max(this.shake, 5);
    }
  }

  damage(e, nx, ny) {
    e.hp--;
    e.flash = 0.12;
    e.stun = 0.28;
    if (e.kind === 'trojan') e.state = 'walk';
    const kb = e.kind === 'trojan' ? 380 : 560;
    e.kx = nx * kb;
    e.ky = ny * kb;
    sfx.hit();
    this.burst(e.x, e.y - 14, BITS[e.kind], 5, 160);
    if (e.hp <= 0) this.kill(e);
  }

  dash() {
    if (!this.started || this.done || this.dashCool > 0 || this.dashT > 0) return;
    const [ix, iy] = this.input();
    const a = ix || iy ? Math.atan2(iy, ix) : this.aim;
    this.dashDir = [Math.cos(a), Math.sin(a)];
    this.dashT = DASH_TIME;
    this.dashCool = DASH_COOL;
    this.inv = Math.max(this.inv, DASH_TIME + 0.08);
    this.ghostT = 0;
    noise(0.14, 0.045, 'bandpass', 1400);
    tone(420, 0.1, 'triangle', 0.03, 380);
  }

  input() {
    const k = this.keys;
    let x = (k.has('right') ? 1 : 0) - (k.has('left') ? 1 : 0);
    let y = (k.has('down') ? 1 : 0) - (k.has('up') ? 1 : 0);
    if (x && y) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }
    return [x, y];
  }

  kill(e) {
    if (!this.enemies.includes(e)) return;
    sfx.enemyDie();
    this.enemies = this.enemies.filter((x) => x !== e);
    this.burst(e.x, e.y - 14, BITS[e.kind], 18, 300);
    this.shockwave(e.x, e.y - 12, 0xff4d6d);
    this.shake = Math.max(this.shake, 7);
    e.view.destroy();
    e.shadow.destroy();
    const n = e.node;
    if (n && !this.guards(n) && !n.scanned) {
      sfx.good();
      this.banner(L(`Nodo ${n.name.split(' ')[0]} desbloqueado: acércate y mantén E`, `Node ${n.name.split(' ')[0]} unlocked: get close and hold E`, `Nó ${n.name.split(' ')[0]} desbloqueado: aproxime-se e segure E`), SEK.lime);
      this.shockwave(n.x, n.y - 40, SEK.green, 90);
    }
    if (!this.done && Math.random() < 0.3 && this.hp < MAX_HP) this.dropHeart(e.x, e.y);
    this.refreshGoal();
  }

  dropHeart(x, y) {
    const s = new Sprite(heartTex(2, 2));
    s.anchor.set(0.5, 1);
    s.position.set(x, y);
    s.zIndex = y;
    s.baseY = y;
    s.life = 9;
    this.world.addChild(s);
    this.pickups.push(s);
  }

  scanNode(n) {
    n.scanned = true;
    n.progress = 1;
    sfx.scan();
    this.banner(L(`Escaneado: ${n.name} · MAC ${n.mac}`, `Scanned: ${n.name} · MAC ${n.mac}`, `Escaneado: ${n.name} · MAC ${n.mac}`), SEK.lime);
    this.burst(n.x, n.y - 44, ['#00e77c', '#64ff7c', '#ffffff'], 24, 260);
    this.shockwave(n.x, n.y - 40, SEK.lime, 120);
    const k = this.nodes.filter((x) => x.scanned).length;
    if (k < 3) {
      // el malware reacciona: llegan refuerzos desde los bordes
      REINFORCE[k - 1]?.forEach((kind, j) => {
        const side = (k + j) % 2;
        const x = side ? ARENA.x1 - 90 : ARENA.x0 + 90;
        const y = ARENA.y0 + 120 + j * 260;
        this.warp(kind, x, y);
      });
      this.heal(1);
    } else this.openPortal();
    this.refreshGoal();
  }

  openPortal() {
    // el SIEM toma el control: el malware restante se desintegra
    this.enemies.slice().forEach((e, k) => setTimeout(() => !this.destroyed && this.kill(e), 150 + k * 140));
    this.pending.forEach((p) => p.g.destroy());
    this.pending = [];
    this.shots.slice().forEach((s) => this.popShot(s));
    const g = new Graphics();
    g.position.set(START.x, START.y);
    g.zIndex = START.y - 30;
    this.world.addChild(g);
    this.portal = { g, t: 0 };
    sfx.questDone();
    setTimeout(() => !this.destroyed && !this.done && this.banner(L('¡Red limpia! Sal por el portal', 'Network clean! Exit through the portal', 'Rede limpa! Saia pelo portal'), SEK.lime), 900);
  }

  heal(n) {
    this.hp = Math.min(MAX_HP, this.hp + n);
    this.drawHearts();
  }

  async win() {
    if (this.done && this.won) return;
    this.done = true;
    this.won = true;
    sfx.itemGet();
    this.banner(L('Rastreo completo: 3 equipos infectados identificados', 'Trace complete: 3 infected devices identified', 'Rastreamento concluído: 3 equipamentos infectados identificados'), SEK.lime);
    tween(this.player.scale, { x: 0.2, y: 1.8 }, { dur: 500, delay: 300, fn: inCubic, owner: this.player });
    tween(this.player, { alpha: 0 }, { dur: 500, delay: 300, owner: this.player });
    await new Promise((r) => setTimeout(r, 2400));
    if (!this.destroyed) this.onWin?.();
  }

  hurt(dmg, fromX, fromY) {
    if (this.inv > 0 || this.done || !this.started) return;
    this.hp = Math.max(0, this.hp - dmg);
    this.inv = 1.1;
    sfx.hurt();
    const d = Math.hypot(this.px - fromX, this.py - fromY) || 1;
    this.kx = ((this.px - fromX) / d) * 520;
    this.ky = ((this.py - fromY) / d) * 520;
    this.freeze = 0.09;
    this.shake = 10;
    this.flashRed = 0.35;
    this.drawHearts();
    this.heartSprites.forEach((s) => {
      s.scale.set(1.25);
      tween(s.scale, { x: 1, y: 1 }, { dur: 250, fn: ease.outBack, owner: s });
    });
    if (this.hp <= 0) {
      this.done = true;
      this.banner(L('¡El malware te expulsó de la red!', 'The malware kicked you out of the network!', 'O malware expulsou você da rede!'), 0xff4d6d);
      tween(this.player, { rotation: Math.PI * 4, alpha: 0 }, { dur: 1100, fn: inCubic, owner: this.player });
      setTimeout(() => !this.destroyed && this.onLose?.(), 1700);
    }
  }

  // ─────────── Efectos ───────────

  burst(x, y, colors, n, speed) {
    for (let k = 0; k < n; k++) {
      const s = 3 + Math.floor(Math.random() * 3);
      const g = new Graphics().rect(-s / 2, -s / 2, s, s).fill(hex(colors[k % colors.length]));
      g.position.set(x, y);
      this.fx.addChild(g);
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.6);
      const life = 0.35 + Math.random() * 0.3;
      this.particles.push({ g, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life, max: life });
    }
  }

  shockwave(x, y, color, r = 48) {
    const g = new Graphics();
    g.position.set(x, y);
    this.fx.addChild(g);
    this.particles.push({ g, ring: true, color, r, life: 0.35, max: 0.35 });
  }

  popShot(s, byPlayer) {
    this.shots = this.shots.filter((x) => x !== s);
    this.burst(s.x, s.y, ['#ff4dd2', '#ffe0f6'], 6, 120);
    if (byPlayer) tone(1600, 0.05, 'square', 0.025, -600);
    s.view.destroy();
  }

  // ─────────── Bucle ───────────

  update(dt) {
    dt = Math.min(dt, 0.05);
    this.time += dt;
    this.animateScenery(dt);
    this.updateFx(dt);

    if (!this.started) {
      if (this.ready) {
        this.readyHint.alpha = 0.55 + Math.sin(this.time * 5) * 0.45;
        for (const s of this.ready.children) if (s.anim) s.texture = enemyFrames(s.anim)[Math.floor(this.time * 6) % 4];
      }
      return;
    }
    if (this.freeze > 0) {
      this.freeze -= dt;
      return;
    }

    this.updatePlayer(dt);
    this.updateEnemies(dt);
    this.updateShots(dt);
    this.updatePickups(dt);
    this.updateNodes(dt);
    this.updatePortal(dt);
  }

  animateScenery(dt) {
    const f = Math.floor(this.time * 4);
    this.racks.forEach((r, k) => (r.texture = r.frames[(f + k) % 4]));
    // paquetes de datos recorriendo el piso
    const g = this.flow.clear();
    for (const l of this.lanes) {
      l.y += l.v * dt;
      if (l.y > ARENA.y1 - 10) l.y = ARENA.y0;
      g.rect(l.x, l.y, 3, 10).fill({ color: SEK.green, alpha: 0.22 });
      g.rect(l.x, l.y - 14, 3, 12).fill({ color: SEK.green, alpha: 0.08 });
    }
    for (const n of this.nodes) {
      const v = n.view;
      const locked = !n.scanned && this.guards(n) > 0;
      const state = n.scanned ? 'done' : locked ? 'locked' : 'open';
      v.spr.texture = nodeFrames(state)[Math.floor(this.time * 3 + n.i) % 2];
      v.shield.clear();
      if (locked) {
        const p = 0.5 + Math.sin(this.time * 3 + n.i) * 0.5;
        v.shield.ellipse(0, -40, 50, 56).fill({ color: 0xff4d6d, alpha: 0.06 + p * 0.05 }).stroke({ width: 2, color: 0xff4d6d, alpha: 0.35 + p * 0.3 });
        for (let k = 0; k < 6; k++) {
          const a = this.time * 1.5 + (k / 6) * Math.PI * 2;
          v.shield.rect(Math.cos(a) * 50 - 2, -40 + Math.sin(a) * 56 - 2, 4, 4).fill(0xff8fa3);
        }
      }
      v.label.text = n.scanned ? n.name : locked ? L('PROTEGIDO', 'PROTECTED', 'PROTEGIDO') : L('MANTÉN E', 'HOLD E', 'SEGURE E');
      v.label.style.fill = n.scanned ? SEK.lime : locked ? 0xff4d6d : SEK.green;
      v.label.alpha = !n.scanned && !locked ? 0.6 + Math.sin(this.time * 6) * 0.4 : 1;
    }
    // sacudida de cámara
    if (this.shake > 0.2) {
      this.play.position.set((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      this.shake *= Math.pow(0.001, dt);
    } else this.play.position.set(0, 0);
    // destello rojo al recibir daño
    if (this.flashRed > 0) {
      this.flashRed -= dt;
      if (!this.redOverlay) {
        this.redOverlay = new Graphics().rect(0, 0, W, H).fill(0xff2d55);
        this.addChildAt(this.redOverlay, this.getChildIndex(this.hud));
      }
      this.redOverlay.alpha = Math.max(0, this.flashRed) * 0.5;
    } else if (this.redOverlay) this.redOverlay.alpha = 0;
  }

  updateFx(dt) {
    for (const p of [...this.particles]) {
      p.life -= dt;
      const k = Math.max(0, p.life / p.max);
      if (p.ring) {
        p.g.clear().circle(0, 0, p.r * (1 - k * 0.8)).stroke({ width: 4 * k + 1, color: p.color, alpha: k });
      } else {
        p.vx *= Math.pow(0.02, dt);
        p.vy = p.vy * Math.pow(0.02, dt) + 300 * dt;
        p.g.x += p.vx * dt;
        p.g.y += p.vy * dt;
        p.g.alpha = k;
      }
      if (p.life <= 0) {
        p.g.destroy();
        this.particles = this.particles.filter((x) => x !== p);
      }
    }
    for (const gh of [...this.ghosts]) {
      gh.alpha -= dt * 2.6;
      if (gh.alpha <= 0) {
        gh.destroy();
        this.ghosts = this.ghosts.filter((x) => x !== gh);
      }
    }
  }

  updatePlayer(dt) {
    this.slashCool = Math.max(0, this.slashCool - dt);
    this.dashCool = Math.max(0, this.dashCool - dt);
    this.inv = Math.max(0, this.inv - dt);
    const [ix, iy] = this.done ? [0, 0] : this.input();

    if (ix || iy) {
      if (this.slashT <= 0) this.aim = Math.atan2(iy, ix);
      // dirección del sprite: se mantiene si sigue siendo parte de la diagonal
      const cand = [];
      if (ix) cand.push(ix > 0 ? 'right' : 'left');
      if (iy) cand.push(iy > 0 ? 'down' : 'up');
      if (!cand.includes(this.dir) || this.slashT > 0) {
        if (this.slashT <= 0) this.dir = Math.abs(ix) > Math.abs(iy) + 0.01 || !iy ? cand[0] : cand[cand.length - 1];
      }
    }

    const p = { x: this.px, y: this.py };
    if (this.dashT > 0) {
      this.dashT -= dt;
      this.slide(p, this.dashDir[0] * DASH_SPEED * dt, this.dashDir[1] * DASH_SPEED * dt, 13);
      this.ghostT -= dt;
      if (this.ghostT <= 0) {
        this.ghostT = 0.028;
        const gh = new Sprite(this.player.texture);
        gh.anchor.set(0.5, 1);
        gh.position.set(this.px, this.py);
        gh.tint = SEK.green;
        gh.alpha = 0.55;
        gh.zIndex = this.py - 1;
        this.world.addChild(gh);
        this.ghosts.push(gh);
      }
      this.vx = this.dashDir[0] * SPEED;
      this.vy = this.dashDir[1] * SPEED;
    } else {
      const slow = this.slashT > 0 ? 0.45 : 1;
      const tx = ix * SPEED * slow;
      const ty = iy * SPEED * slow;
      const acc = 1 - Math.pow(ix || iy ? 0.00002 : 0.0000005, dt); // acelera rápido, frena más rápido
      this.vx += (tx - this.vx) * acc;
      this.vy += (ty - this.vy) * acc;
      this.slide(p, (this.vx + this.kx) * dt, (this.vy + this.ky) * dt, 13);
    }
    this.kx *= Math.pow(0.0005, dt);
    this.ky *= Math.pow(0.0005, dt);
    this.px = p.x;
    this.py = p.y;

    // animación de caminata acorde a la velocidad
    const sp = Math.hypot(this.vx, this.vy);
    if (sp > 30) this.steps += (dt * sp) / 30;
    const frame = sp > 30 ? WALK[Math.floor(this.steps) % 4] : 1;
    this.player.texture = this.frames[this.dir][frame];

    if (this.slashT > 0) {
      this.slashT -= dt;
      this.slashHits();
    }
    this.syncPlayer();
  }

  syncPlayer() {
    const blink = this.inv > 0 && this.dashT <= 0 && Math.floor(this.time * 22) % 2;
    this.player.position.set(this.px, this.py);
    if (!this.done) this.player.alpha = blink ? 0.25 : 1;
    this.player.zIndex = this.py;
    this.shadow.position.set(this.px, this.py - 2);
    this.shadow.zIndex = -9000;

    // tajo antivirus: barrido en arco con estela
    const g = this.slash.clear();
    if (this.slashT > 0) {
      const prog = 1 - this.slashT / SLASH_TIME;
      const a0 = this.slashAim - 1.4;
      const cur = a0 + prog * 2.8;
      const cx = this.px;
      const cy = this.py - 18;
      const steps = 10;
      for (let k = 0; k < steps; k++) {
        const t0 = a0 + ((cur - a0) * k) / steps;
        const t1 = a0 + ((cur - a0) * (k + 1)) / steps;
        const al = 0.15 + (k / steps) * 0.75;
        g.moveTo(cx + Math.cos(t0) * 30, cy + Math.sin(t0) * 30)
          .lineTo(cx + Math.cos(t0) * SLASH_REACH, cy + Math.sin(t0) * SLASH_REACH)
          .lineTo(cx + Math.cos(t1) * SLASH_REACH, cy + Math.sin(t1) * SLASH_REACH)
          .lineTo(cx + Math.cos(t1) * 30, cy + Math.sin(t1) * 30)
          .closePath()
          .fill({ color: SEK.green, alpha: al * 0.55 });
      }
      g.arc(cx, cy, SLASH_REACH - 2, a0, cur).stroke({ width: 5, color: SEK.lime, alpha: 0.95 });
      g.arc(cx, cy, SLASH_REACH - 12, a0 + (cur - a0) * 0.4, cur).stroke({ width: 3, color: 0xffffff, alpha: 0.8 });
      // filo
      g.moveTo(cx + Math.cos(cur) * 14, cy + Math.sin(cur) * 14)
        .lineTo(cx + Math.cos(cur) * (SLASH_REACH + 4), cy + Math.sin(cur) * (SLASH_REACH + 4))
        .stroke({ width: 6, color: 0xffffff });
      g.zIndex = Math.sin(this.slashAim) < -0.3 ? this.py - 1 : this.py + 1;
    }
  }

  updateEnemies(dt) {
    const px = this.px;
    const py = this.py;
    for (const e of this.enemies) {
      e.t += dt;
      e.flash = Math.max(0, e.flash - dt);
      e.cool -= dt;
      const dx = px - e.x;
      const dy = py - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const home = e.node ? Math.hypot(e.node.x - e.x, e.node.y - e.y) : 0;
      const aggro = !e.node || dist < 260 || e.aggro;
      if (aggro && dist < 260) e.aggro = true;
      let mx = 0;
      let my = 0;
      let frame = Math.floor(e.t * 7) % 4;

      if (e.stun > 0) {
        e.stun -= dt;
      } else if (e.kind === 'worm') {
        if (aggro) {
          // persigue con un leve serpenteo
          const wob = Math.sin(e.t * 5) * 0.5;
          mx = ux - uy * wob;
          my = uy + ux * wob;
        } else {
          mx = Math.cos(e.t * 0.8 + e.st * 6);
          my = Math.sin(e.t * 1.1 + e.st * 6);
          if (home > 110) {
            mx = (e.node.x - e.x) / home;
            my = (e.node.y + 60 - e.y) / home;
          }
        }
      } else if (e.kind === 'trojan') {
        if (e.state === 'walk') {
          frame = Math.floor(e.t * 4) % 2;
          if (aggro) {
            mx = ux * 0.6;
            my = uy * 0.6;
            if (dist < 300 && e.cool <= 0) {
              e.state = 'tell';
              e.st = 0.6;
              e.dir = [ux, uy];
              tone(260, 0.3, 'square', 0.03, 200);
            }
          } else if (home > 100) {
            mx = (e.node.x - e.x) / home;
            my = (e.node.y + 60 - e.y) / home;
          }
        } else if (e.state === 'tell') {
          // se sacude y abre la tapa antes de embestir
          frame = 2;
          e.st -= dt;
          e.dir = [ux, uy];
          e.view.x = e.x + Math.sin(e.t * 70) * 2.5;
          if (e.st <= 0) {
            e.state = 'dash';
            e.st = 0.45;
            noise(0.2, 0.04, 'lowpass', 600);
          }
        } else if (e.state === 'dash') {
          frame = 3;
          e.st -= dt;
          const hit = this.slide(e, e.dir[0] * 470 * dt, e.dir[1] * 470 * dt, e.r);
          if (Math.floor(e.t * 30) % 2) this.burst(e.x, e.y - 4, ['#e8743b', '#ffd23f'], 1, 40);
          if (hit || e.st <= 0) {
            if (hit) {
              this.shake = Math.max(this.shake, 6);
              e.stun = 0.7;
              this.burst(e.x, e.y - 10, ['#ffd23f', '#ffffff'], 8, 180);
              tone(110, 0.15, 'square', 0.05, -40);
            }
            e.state = 'walk';
            e.cool = 1.4 + Math.random();
          }
        }
      } else if (e.kind === 'virus') {
        if (aggro) {
          // mantiene la distancia y orbita
          const want = 250;
          const radial = dist > want + 40 ? 1 : dist < want - 40 ? -1 : 0;
          const orbit = e.st > 0.5 ? 1 : -1;
          mx = ux * radial - uy * orbit * 0.6;
          my = uy * radial + ux * orbit * 0.6;
          if (e.cool <= 0 && dist < 520) {
            e.cool = 1.8 + Math.random() * 0.8;
            this.fire(e, ux, uy);
          }
          if (e.cool < 0.35) frame = 3; // se prepara para disparar
        } else if (home > 110) {
          mx = (e.node.x - e.x) / home;
          my = (e.node.y + 60 - e.y) / home;
        } else {
          mx = Math.cos(e.t * 0.9 + e.st * 6) * 0.6;
          my = Math.sin(e.t * 1.2 + e.st * 6) * 0.6;
        }
      }

      // separación entre enemigos
      for (const o of this.enemies) {
        if (o === e) continue;
        const sx = e.x - o.x;
        const sy = e.y - o.y;
        const sd = Math.hypot(sx, sy);
        if (sd > 0 && sd < e.r + o.r + 6) {
          mx += (sx / sd) * 0.8;
          my += (sy / sd) * 0.8;
        }
      }
      const ml = Math.hypot(mx, my);
      if (ml > 1) {
        mx /= ml;
        my /= ml;
      }
      if (e.state !== 'dash') {
        const acc = 1 - Math.pow(0.001, dt);
        e.vx += (mx * e.speed - e.vx) * acc;
        e.vy += (my * e.speed - e.vy) * acc;
        if (e.stun > 0) {
          e.vx = 0;
          e.vy = 0;
        }
        const stuck = this.slide(e, (e.vx + e.kx) * dt, (e.vy + e.ky) * dt, e.r);
        if (stuck && e.kind !== 'trojan') e.st = (e.st + dt * 0.5) % 1;
      }
      e.kx *= Math.pow(0.0008, dt);
      e.ky *= Math.pow(0.0008, dt);

      const s = e.view;
      if (e.state !== 'tell') s.x = e.x;
      const hover = e.kind === 'virus' ? Math.sin(e.t * 4) * 4 - 22 : 0;
      s.y = e.y + hover;
      s.zIndex = e.y;
      e.shadow.position.set(e.x, e.y);
      if (Math.abs(e.vx) > 10) e.face = e.vx > 0 ? 1 : -1;
      if (e.kind === 'worm') s.scale.x = e.face;
      if (e.kind === 'trojan' && e.state === 'walk') s.scale.set(1 + Math.sin(e.t * 8) * 0.03, 1 - Math.sin(e.t * 8) * 0.03);
      s.texture = (e.flash > 0 ? e.flashFrames : e.frames)[frame];
      s.alpha = e.stun > 0 && e.flash <= 0 ? 0.8 : 1;

      // contacto con el jugador
      const hy = e.kind === 'virus' ? e.y - 22 : e.y;
      if (Math.hypot(px - e.x, py - 10 - hy) < e.r + 12) this.hurt(e.state === 'dash' ? e.dmg : 1, e.x, e.y);
    }

    // refuerzos que aparecen tras un aviso
    for (const p of [...this.pending]) {
      p.t -= dt;
      const k = 1 - p.t / 0.8;
      p.g.clear().ellipse(0, 0, 30 * k + 6, 10 * k + 3).fill({ color: 0xff2d55, alpha: 0.25 }).stroke({ width: 3, color: 0xff4d6d, alpha: 0.9 });
      p.g.rect(-2, -30 - k * 10, 4, 12).fill(0xff4d6d).rect(-2, -14 - k * 10, 4, 4).fill(0xff4d6d);
      if (p.t <= 0) {
        p.g.destroy();
        this.pending = this.pending.filter((x) => x !== p);
        const e = this.spawn(p.kind, p.x, p.y);
        e.aggro = true;
        this.burst(p.x, p.y - 10, BITS[p.kind], 12, 200);
        this.shockwave(p.x, p.y - 10, 0xff4d6d);
        tone(180, 0.2, 'sawtooth', 0.035, 300);
        this.refreshGoal();
      }
    }
  }

  fire(e, ux, uy) {
    const frames = packetFrames();
    const s = new Sprite(frames[0]);
    s.anchor.set(0.5);
    s.frames = frames;
    const y = e.y - 22;
    s.position.set(e.x, y);
    this.fx.addChild(s);
    this.shots.push({ view: s, x: e.x + ux * 20, y: y + uy * 20, vx: ux * 250, vy: uy * 250, life: 3.5 });
    tone(900, 0.08, 'square', 0.025, -500);
  }

  updateShots(dt) {
    for (const s of [...this.shots]) {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.view.position.set(s.x, s.y);
      s.view.texture = s.view.frames[Math.floor(this.time * 12) % 2];
      s.view.rotation += dt * 8;
      if (s.life <= 0 || this.blocked(s.x, s.y + 16, 4)) {
        this.popShot(s);
        continue;
      }
      if (Math.hypot(s.x - this.px, s.y - (this.py - 18)) < 18) {
        if (this.inv <= 0) {
          this.hurt(1, s.x, s.y);
          this.popShot(s);
        }
      }
    }
  }

  updatePickups(dt) {
    for (const h of [...this.pickups]) {
      h.life -= dt;
      h.y = h.baseY - 4 - Math.abs(Math.sin(this.time * 4)) * 6;
      h.alpha = h.life < 2.5 && Math.floor(this.time * 10) % 2 ? 0.3 : 1;
      const got = Math.hypot(h.x - this.px, h.baseY - this.py) < 30 && !this.done;
      if (got || h.life <= 0) {
        if (got) {
          this.heal(2);
          sfx.heart();
          this.burst(h.x, h.baseY - 12, ['#ff3b5c', '#ffc2cc'], 8, 120);
        }
        this.pickups = this.pickups.filter((x) => x !== h);
        h.destroy();
      }
    }
  }

  updateNodes(dt) {
    this.lockMsg = Math.max(0, this.lockMsg - dt);
    for (const n of this.nodes) {
      const g = n.view.ring.clear();
      if (n.scanned) continue;
      const near = Math.hypot(n.x - this.px, n.y + 16 - this.py) < 96 && !this.done;
      const locked = this.guards(n) > 0;
      if (near && this.scanHeld && locked && this.lockMsg <= 0) {
        this.lockMsg = 2.5;
        sfx.block();
        this.banner(L('El malware protege este nodo: elimínalo primero', 'Malware is guarding this node: destroy it first', 'O malware protege este nó: elimine-o primeiro'), 0xff8fa3);
      }
      if (near && this.scanHeld && !locked) {
        const before = n.progress;
        n.progress = Math.min(1, n.progress + dt / SCAN_TIME);
        if (Math.floor(before * 8) !== Math.floor(n.progress * 8)) tone(500 + n.progress * 700, 0.04, 'sine', 0.03);
        if (n.progress >= 1) {
          this.scanNode(n);
          continue;
        }
      } else n.progress = Math.max(0, n.progress - dt * 0.8);
      if (n.progress > 0) {
        const a0 = -Math.PI / 2;
        g.circle(0, -40, 58).stroke({ width: 6, color: 0x0a0a0a, alpha: 0.7 });
        g.arc(0, -40, 58, a0, a0 + n.progress * Math.PI * 2).stroke({ width: 6, color: SEK.lime });
        // haz de escaneo
        const y = -70 + ((this.time * 120) % 60);
        g.rect(-30, y, 60, 3).fill({ color: SEK.lime, alpha: 0.7 });
      } else if (near && !locked) {
        g.circle(0, -40, 58).stroke({ width: 2, color: SEK.green, alpha: 0.4 + Math.sin(this.time * 6) * 0.3 });
      }
    }
  }

  updatePortal(dt) {
    const p = this.portal;
    if (!p) return;
    p.t += dt;
    const k = Math.min(1, p.t / 0.6);
    const g = p.g.clear();
    g.ellipse(0, 0, 44 * k, 16 * k).fill({ color: SEK.green, alpha: 0.25 });
    for (let r = 0; r < 3; r++) {
      const ph = (p.t * 0.8 + r / 3) % 1;
      g.ellipse(0, 0, 44 * k * (1 - ph * 0.7), 16 * k * (1 - ph * 0.7)).stroke({ width: 3, color: SEK.lime, alpha: ph });
    }
    for (let c = 0; c < 8; c++) {
      const ph = (p.t * 0.9 + c / 8) % 1;
      const a = (c / 8) * Math.PI * 2;
      g.rect(Math.cos(a) * 32 * k - 2, Math.sin(a) * 10 * k - ph * 90, 4, 8).fill({ color: SEK.lime, alpha: (1 - ph) * k });
    }
    if (!this.done && k >= 1 && Math.hypot(this.px - START.x, this.py - START.y) < 36) this.win();
  }

  key(e) {
    const d = KEYS[e.key];
    if (d) this.keys.add(d);
    else if (e.key === ' ' || e.key === 'j' || e.key === 'J') {
      if (!e.repeat) this.attack();
    } else if (e.key === 'Shift' || e.key === 'k' || e.key === 'K') {
      if (!e.repeat) this.dash();
    } else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
      if (!this.started) this.begin();
      else this.scanHeld = true;
    }
    return true;
  }
}
