import { Container, Graphics, Sprite, AnimatedSprite } from 'pixi.js';
import { W, H, C, SEK, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { tween, ease } from '../tween.js';
import { sfx } from '../sfx.js';
import { T, tileTex, propTex, doorFrames, monitorFrames, rackLedFrames, bubbleFrames, printerLedFrames, skyTex, cloudTex } from './art.js';
import { tileTex2, propTex2, hasProp2, cctvFrames, laptopFrames, sparkleFrames } from './art2.js';
import { charFrames } from './chars.js';
import { MAPS, RW, RH } from './maps.js';
import { rpgWindow, ptxt, DialogBox, MenuList, blocker, WIN_BG } from './ui.js';
import { Closeup, paper, whiteboard, calendar, photo, ransomScreen, terminal, fakeBadge, laptopSticker, envelope } from './closeups.js';
import { Keypad, EmailClient, Checklist, PatchPanel, BackupTerminal, CipherBoard, VideoCall, ReportForm, totp } from './widgets.js';
import * as S from './story.js';
import { EscapeResult } from './EscapeResult.js';
import { InventoryMenu } from './menu.js';
import { NetDungeon } from './dungeon.js';
import { itemIcon } from './icons.js';
import { music } from '../music.js';
import { settings, wantsTouch } from '../settings.js';
import { saveGame, loadGame, clearGame } from './save.js';
import { OptionsPanel } from './options.js';

const OX = (W - RW * T) / 2; // centra la sala en pantalla
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
const WALK_SPEED = 6.2; // casillas por segundo
const RUN_SPEED = 9.5;
const TURN_DELAY = 0.07; // un toque corto solo gira al personaje
const WALK = [0, 1, 2, 1]; // ciclo de caminata estilo RPG Maker
const GLOW = { locked: 0xffc83d, ransom: 0xff3b5c, unlocked: 0xd4d4d4, on: 0x2bff88, terminal: 0x2bff88, siem: 0xff3b5c, off: 0 };
const ITEMS = {
  usb: { name: 'USB sospechoso', color: 0xd11f3a },
  phone: { name: 'Teléfono de Pedro', color: 0xd4d4d4 },
  card: { name: 'Tarjeta de TI', color: 0x00e5ff },
  envelope: { name: 'Credencial de emergencia', color: 0xe8dcc0 },
  paper: { name: 'Papel con claves', color: 0xf7f5ee },
};
const TILE_NAMES = { T: 'wallTop', U: 'wallUpper', L: 'wallLower', V: 'windowWall', '.': 'floor', s: 'serverFloor', D: 'serverFloor' };
const TILE2_NAMES = { m: 'marble', r: 'carpetExec' };
const fmt = (t) => {
  const s = Math.max(0, Math.ceil(t));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Halo de luz suave (círculos concéntricos) para pantallas y alarmas. */
function glow(color, r) {
  const g = new Graphics();
  for (let k = 6; k >= 1; k--) g.circle(0, 0, (r * k) / 6).fill({ color, alpha: 0.05 });
  g.blendMode = 'add';
  return g;
}

export class EscapeScene extends Container {
  constructor(mgr, params = {}) {
    super();
    this.mgr = mgr;
    this.timeLeft = S.TIME_LIMIT;
    this.errors = 0;
    this.f = {}; // banderas de progreso
    this.items = [];
    this.quests = new Map(); // id → active | done | failed (se descubren al avanzar)
    this.questQueue = [];
    this.hintTimer = 0;
    this.actNum = 1;
    this.mode = 'intro';
    this.held = [];
    this.stack = []; // overlays abiertos (el último recibe el teclado)
    this.time = 0;

    this.room = new Container();
    this.room.x = OX;
    this.addChild(this.room);
    this.buildHud();
    this.overlays = new Container();
    this.fader = new Graphics().rect(0, 0, W, H).fill(0x000000);
    this.fader.alpha = 0;
    this.addChild(this.overlays, this.fader, this.topHud);
    if (wantsTouch()) this.buildTouch();

    this.onDown = (e) => this.keyDown(e);
    this.onUp = (e) => {
      this.shiftHeld = e.shiftKey;
      const d = KEYMAP[e.key];
      if (d) this.held = this.held.filter((h) => h !== d);
    };
    // Guardado automático al cerrar o recargar la página
    this.onHide = () => this.autosave(true);
    window.addEventListener('beforeunload', this.onHide);
    document.addEventListener('visibilitychange', this.onHide);
    this.saveTimer = 0;
    window.addEventListener('keydown', this.onDown);
    window.addEventListener('keyup', this.onUp);
    if (import.meta.env.DEV) window.__escape = this;

    music.start();
    const save = params.continue ? loadGame() : null;
    if (save) this.restore(save);
    else {
      clearGame();
      this.loadMap('lobby', { x: 11, y: 12, dir: 'up' });
      music.mood('act1');
      this.intro();
    }
  }

  destroy(o) {
    window.removeEventListener('keydown', this.onDown);
    window.removeEventListener('keyup', this.onUp);
    window.removeEventListener('beforeunload', this.onHide);
    document.removeEventListener('visibilitychange', this.onHide);
    super.destroy(o);
  }

  // ═════════════════════════ Guardado automático ═════════════════════════

  /** Guarda la partida. silent = sin indicador (guardados periódicos o al cerrar la página). */
  autosave(silent = false) {
    if (this.mode === 'intro' || this.mode === 'end' || !this.p) return;
    const ok = saveGame({
      f: this.f,
      items: this.items,
      quests: [...this.quests.entries()],
      timeLeft: this.timeLeft,
      errors: this.errors,
      mapId: this.mapId,
      pos: { x: this.p.x, y: this.p.y, dir: this.p.dir },
    });
    if (ok && !silent) this.saveBadge();
  }

  saveBadge() {
    this.badge?.destroy({ children: true });
    const c = new Container();
    const t = ptxt('💾 PROGRESO GUARDADO', { size: 22, color: SEK.green, anchor: [1, 0.5], x: W - 30, y: H - 30, spacing: 2 });
    c.addChild(new Graphics().rect(W - t.width - 46, H - 50, t.width + 32, 40).fill({ color: SEK.bg, alpha: 0.85 }).rect(W - t.width - 46, H - 50, 3, 40).fill(SEK.green), t);
    this.topHud.addChild(c);
    this.badge = c;
    c.alpha = 0;
    tween(c, { alpha: 1 }, { dur: 200 })
      .then(() => tween(c, { alpha: 0 }, { dur: 500, delay: 1400 }))
      .then(() => !c.destroyed && c.destroy({ children: true }));
  }

  /** Continúa una partida guardada. */
  restore(save) {
    this.f = save.f ?? {};
    this.items = save.items ?? [];
    this.quests = new Map(save.quests ?? []);
    this.timeLeft = save.timeLeft;
    this.errors = save.errors ?? 0;
    this.actNum = this.currentAct();
    this.loadMap(save.mapId, save.pos);
    this.mode = 'explore';
    this.toast('▶ PARTIDA RECUPERADA', SEK.green);
  }

  // ═════════════════════════ Mapas ═════════════════════════

  loadMap(id, at) {
    for (const c of this.room.removeChildren()) c.destroy({ children: true });
    this.mapId = id;
    this.map = MAPS[id];
    this.grid = this.map.grid();
    this.cells = new Map();
    this.monitors = {};
    this.alarmGlows = [];
    this.npcs = [];
    this.clockHands = null;
    this.tv = null;
    this.laptop = null;
    this.door = null;
    this.ringer = null;
    const f = this.f;

    // Cielo animado detrás de los ventanales
    const sky = new Container();
    const skyBg = new Sprite(skyTex());
    skyBg.width = RW * T;
    sky.addChild(skyBg);
    this.clouds = [];
    for (let k = 0; k < 12; k++) {
      const c = new Sprite(cloudTex(k + 3));
      c.position.set(Math.random() * RW * T, 20 + k * 58 + Math.random() * 20);
      c.speed = 8 + Math.random() * 10;
      this.clouds.push(c);
      sky.addChild(c);
    }
    const mask = new Graphics();
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) if (this.grid[y][x] === 'V') mask.rect(x * T, y * T, T, T);
    mask.fill(0xffffff);
    sky.addChild(mask);
    sky.mask = mask;
    this.room.addChild(sky);

    // Suelo y muros
    const floor = new Container();
    const floorChar = this.grid[7][8];
    for (let y = 0; y < RH; y++) {
      for (let x = 0; x < RW; x++) {
        let ch = this.grid[y][x];
        let tex;
        if (ch === 'X') tex = y <= 2 ? tileTex('wallLower') : tileTex2('exitMat');
        else if (TILE2_NAMES[ch]) tex = tileTex2(TILE2_NAMES[ch]);
        else tex = tileTex(TILE_NAMES[ch] ?? TILE_NAMES[floorChar] ?? 'floor');
        const s = new Sprite(tex);
        s.position.set(x * T, y * T);
        floor.addChild(s);
      }
    }
    this.room.addChild(floor);

    this.ents = new Container();
    this.ents.sortableChildren = true;
    this.room.addChild(this.ents);
    this.glows = new Container();
    this.room.addChild(this.glows);

    for (const p of this.map.props) {
      if (p.hideIf && f[p.hideIf]) continue;
      if (p.decor) {
        // objeto pequeño sobre un mueble (sin celda propia)
        const d = new Sprite(hasProp2(p.tex) ? propTex2(p.tex) : propTex(p.tex));
        d.position.set(p.x * T, p.y * T + (p.dy ?? 0));
        d.zIndex = p.z * T;
        this.ents.addChild(d);
        if (p.ring && !f.vishingDone) {
          this.ringer = { sprite: d, x: d.x, note: ptxt('♪', { size: 34, color: SEK.green, anchor: 0.5, x: d.x + 24, y: d.y + 4 }) };
          this.ringer.note.zIndex = 99998;
          this.ents.addChild(this.ringer.note);
        }
        continue;
      }
      const tex = hasProp2(p.tex) ? propTex2(p.tex) : propTex(p.tex);
      const s = new Sprite(tex);
      const x = p.x * T;
      const y = p.wall ? p.y * T : (p.y + p.h) * T - tex.height;
      s.position.set(x, y);
      s.zIndex = p.wall ? 0 : p.solid === false ? (p.y + 1) * T - 30 : (p.y + p.h) * T - 1;
      this.ents.addChild(s);
      if (!p.noCell) {
        for (let dy = 0; dy < p.h; dy++) {
          for (let dx = 0; dx < p.w; dx++) {
            const key = `${p.x + dx},${p.y + dy}`;
            this.cells.set(key, { prop: p, act: p.acts?.[key] ?? p.act });
          }
        }
      }
      const anim = {
        rack: () => rackLedFrames(p.seed),
        switch: () => rackLedFrames(p.seed, true),
        bubbles: bubbleFrames,
        printerLed: printerLedFrames,
        cctv: cctvFrames,
      }[p.anim];
      if (anim) this.addAnim(anim(), x, y, s.zIndex + 0.1, p.anim === 'bubbles' ? 0.08 : 0.06);
      if (p.sparkle) this.addAnim(sparkleFrames(), x, y - 8, s.zIndex + 0.2, 0.12);
      if (p.monitor) {
        const m = new AnimatedSprite(monitorFrames('off'));
        m.position.set(p.monitor.x * T, p.monitor.y * T - 24);
        m.zIndex = s.zIndex + 1;
        this.ents.addChild(m);
        m.glow = glow(0xffffff, 44);
        m.glow.position.set(p.monitor.x * T + 24, p.monitor.y * T - 6);
        this.glows.addChild(m.glow);
        this.monitors[p.monitor.id] = m;
        this.setMonitor(p.monitor.id, this.monitorState(p.monitor.id, p.monitor.state));
      }
      if (p.clock) {
        this.clockHands = new Graphics();
        this.clockHands.position.set(x + 24, y + 22);
        this.clockHands.zIndex = 1;
        this.ents.addChild(this.clockHands);
      }
      if (p.alarm) {
        const g = glow(0xff2040, 70);
        g.position.set(x + 24, y + 24);
        this.glows.addChild(g);
        this.alarmGlows.push(g);
      }
      if (p.tv) {
        this.tv = new Graphics();
        this.tv.position.set(x + 10, y + 10);
        this.tv.zIndex = 1;
        this.ents.addChild(this.tv);
      }
    }

    if (this.map.laptop) {
      const { x, y } = this.map.laptop;
      this.laptop = new AnimatedSprite(laptopFrames(!f.contain));
      this.laptop.position.set(x * T, y * T + 12);
      this.laptop.zIndex = (y + 2) * T;
      this.laptop.animationSpeed = 0.06;
      this.laptop.play();
      this.ents.addChild(this.laptop);
    }

    // Puerta corrediza de la sala de servidores
    for (let y = 0; y < RH; y++) {
      for (let x = 0; x < RW; x++) {
        if (this.grid[y][x] !== 'D') continue;
        this.door = new AnimatedSprite(doorFrames());
        this.door.loop = false;
        this.door.animationSpeed = 0.25;
        this.door.position.set(x * T, y * T);
        this.door.zIndex = 1;
        if (f.doorOpen) this.door.gotoAndStop(3);
        this.ents.addChild(this.door);
        this.doorLed = new Graphics();
        this.doorLed.position.set(x * T - 10, y * T + 16);
        this.doorLed.zIndex = 2;
        this.ents.addChild(this.doorLed);
        this.drawDoorLed();
      }
    }

    // Alarma general
    this.alarm = new Graphics().rect(0, 0, RW * T, RH * T).fill(0xff1030);
    this.alarm.blendMode = 'add';
    this.alarm.alpha = 0;
    this.room.addChild(this.alarm);

    // Polvo flotando en la luz
    this.dust = new Container();
    this.room.addChild(this.dust);
    for (let k = 0; k < 24; k++) {
      const d = new Graphics().rect(0, 0, 2, 2).fill(0xffffff);
      d.position.set(Math.random() * RW * T, Math.random() * RH * T);
      d.alpha = 0.1 + Math.random() * 0.2;
      d.vx = 3 + Math.random() * 6;
      d.vy = -2 - Math.random() * 5;
      this.dust.addChild(d);
    }

    for (const n of this.map.npcs) if (!(n.hideIf && f[n.hideIf])) this.addNpc(n);

    // Jugador
    const frames = charFrames('agent');
    this.p = { x: at.x, y: at.y, dir: at.dir, moving: false, t: 0, fromX: at.x, fromY: at.y, steps: 0, frames };
    this.p.shadow = new Graphics().ellipse(0, 0, 14, 5).fill({ color: 0x000000, alpha: 0.28 });
    this.p.sprite = new Sprite(frames[at.dir][1]);
    this.p.sprite.anchor.set(0.5, 1);
    this.ents.addChild(this.p.shadow, this.p.sprite);
    this.place(at.x, at.y);

    // Globo de interacción "!"
    this.bubble = new Container();
    const b = new Graphics().roundRect(-14, -30, 28, 26, 8).fill(0xffffff).stroke({ width: 2, color: 0x23202a });
    b.poly([-4, -5, 4, -5, 0, 2]).fill(0xffffff);
    this.bubble.addChild(b, ptxt('!', { size: 30, color: 0xd11f3a, anchor: 0.5, y: -17 }));
    this.bubble.zIndex = 99999;
    this.bubble.visible = false;
    this.ents.addChild(this.bubble);
    this.refreshHud();
  }

  addAnim(frames, x, y, z, speed) {
    const a = new AnimatedSprite(frames);
    a.position.set(x, y);
    a.zIndex = z;
    a.animationSpeed = speed;
    a.play();
    this.ents.addChild(a);
    return a;
  }

  addNpc(n) {
    const frames = charFrames(n.id);
    const shadow = new Graphics().ellipse(0, 0, 14, 5).fill({ color: 0x000000, alpha: 0.25 });
    const s = new Sprite(frames[n.dir][1]);
    s.anchor.set(0.5, 1);
    this.ents.addChild(shadow, s);
    const npc = { ...n, frames, sprite: s, shadow, t: Math.random() * 3 };
    this.placeNpc(npc, n.x, n.y);
    this.cells.set(`${n.x},${n.y}`, { prop: { solid: true }, act: n.act, npc });
    this.npcs.push(npc);
    return npc;
  }

  placeNpc(n, fx, fy) {
    // los NPC sentados quedan más abajo, con las piernas ocultas tras el escritorio
    n.sprite.position.set(fx * T + 24, fy * T + 46 + (n.seated ? 14 : 0));
    n.shadow.visible = !n.seated;
    n.shadow.position.set(fx * T + 24, fy * T + 44);
    n.sprite.zIndex = fy * T + T;
    n.shadow.zIndex = n.sprite.zIndex - 0.5;
  }

  /** Hace caminar a un NPC por una ruta de casillas. */
  async walkNpc(n, path) {
    n.walking = true;
    this.cells.delete(`${n.x},${n.y}`);
    for (const [tx, ty] of path) {
      const dx = tx - n.x;
      const dy = ty - n.y;
      n.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
      for (let k = 1; k <= 8; k++) {
        this.placeNpc(n, n.x + (dx * k) / 8, n.y + (dy * k) / 8);
        n.sprite.texture = n.frames[n.dir][WALK[Math.floor(k / 2) % 4]];
        await wait(28);
      }
      n.x = tx;
      n.y = ty;
    }
    n.walking = false;
  }

  removeNpc(n) {
    this.cells.delete(`${n.x},${n.y}`);
    this.npcs = this.npcs.filter((x) => x !== n);
    tween(n.sprite, { alpha: 0 }, { dur: 400 }).then(() => {
      n.sprite.destroy();
      n.shadow.destroy();
    });
  }

  monitorState(id, initial = 'off') {
    const f = this.f;
    if (id === 'pedro') return f.restored ? 'on' : f.mfaOk ? 'unlocked' : 'locked';
    if (id === 'camila') return f.restored ? 'on' : 'ransom';
    if (id === 'siem') return f.contain ? 'terminal' : 'siem';
    if (id === 'backup') return f.restored ? 'on' : 'terminal';
    return initial;
  }

  drawDoorLed() {
    this.doorLed?.clear().roundRect(0, 0, 8, 12, 2).fill(0x1b1e26).rect(2, 3, 4, 3).fill(this.f.doorOpen ? 0x2bff88 : 0xff3b5c);
  }

  place(fx, fy) {
    const x = Math.round(fx * T + T / 2);
    const y = Math.round(fy * T + T - 2);
    this.p.sprite.position.set(x, y);
    this.p.shadow.position.set(x, y - 2);
    this.p.sprite.zIndex = fy * T + T;
    this.p.shadow.zIndex = this.p.sprite.zIndex - 0.5;
  }

  face(dir, frame = 1) {
    this.p.dir = dir;
    this.p.sprite.texture = this.p.frames[dir][frame];
  }

  walkable(x, y) {
    if (x < 0 || y < 0 || x >= RW || y >= RH) return false;
    const t = this.grid[y][x];
    if (t === 'D') return !!this.f.doorOpen;
    if (t === 'X') return true;
    if (!['.', 's', 'm', 'r'].includes(t)) return false;
    const c = this.cells.get(`${x},${y}`);
    return !c || c.prop.solid === false;
  }

  setMonitor(id, state) {
    const m = this.monitors[id];
    if (!m) return;
    m.textures = monitorFrames(state);
    m.animationSpeed = { ransom: 0.05, terminal: 0.1, siem: 0.08, locked: 0.03, unlocked: 0.03, on: 0.03 }[state] ?? 0;
    m.play();
    m.glow.visible = !!GLOW[state];
    m.glow.tint = GLOW[state] || 0xffffff;
    m.state = state;
  }

  frontTarget() {
    const [dx, dy] = DIRS[this.p.dir];
    const x = this.p.x + dx;
    const y = this.p.y + dy;
    if (this.grid[y]?.[x] === 'D') return this.f.doorOpen ? null : { x, y };
    const c = this.cells.get(`${x},${y}`);
    return c?.act ? { x, y, prop: c.prop, npc: c.npc } : null;
  }

  /** Cambio de sala con fundido a negro. */
  async travel(exit) {
    this.mode = 'overlay';
    this.held = [];
    sfx.door();
    await tween(this.fader, { alpha: 1 }, { dur: 250 });
    this.loadMap(exit.to, exit.at);
    await tween(this.fader, { alpha: 0 }, { dur: 250 });
    this.mode = 'explore';
    this.toast(`📍 ${this.map.name}`, 0xffffff);
    if (exit.to === 'office' && !this.f.act2) await this.startAct2();
    this.autosave();
  }

  // ═════════════════════════ HUD ═════════════════════════

  buildHud() {
    const hud = new Container();
    this.hud = hud;
    this.addChild(hud);
    this.objBox = new Container();
    this.hintBox = new Container();
    this.invBox = new Container();
    this.hudFx = new Container(); // avisos: quedan por debajo de los paneles de puzles
    hud.addChild(this.objBox, this.hintBox, this.invBox, this.hudFx);

    const tb = new Graphics().rect(0, 0, 190, 76).fill({ color: SEK.bg, alpha: 0.88 }).rect(1, 1, 188, 74).stroke({ width: 2, color: SEK.green, alpha: 0.6 }).rect(0, 0, 190, 3).fill(SEK.green);
    tb.position.set(W - 204, 10);
    this.timerTxt = txt(fmt(this.timeLeft), { font: PIXEL, size: 72, color: 0xffffff, anchor: 0.5, x: W - 109, y: 46 });
    this.topHud = new Container();
    this.fx = new Container();
    this.bonusTxt = ptxt('', { size: 22, color: SEK.green, anchor: [1, 0], x: W - 16, y: 90 });
    this.topHud.addChild(tb, this.timerTxt, this.bonusTxt, this.fx);
  }

  currentAct() {
    const f = this.f;
    if (!f.act2) return 1;
    if (!(f.origin && f.phishReport && f.hosts)) return 2;
    return 3;
  }

  refreshHud() {
    const f = this.f;
    this.syncQuests();
    for (const c of this.objBox.removeChildren()) c.destroy();
    const active = S.QUEST_ORDER.filter((id) => this.quests.get(id) === 'active')
      .sort((a, b) => (S.QUESTS[b].main ? 1 : 0) - (S.QUESTS[a].main ? 1 : 0))
      .slice(0, 4);
    const lines = [['MISIONES', SEK.green], ...active.map((id) => [`${S.QUESTS[id].main ? '◆' : '◇'} ${S.QUESTS[id].title}`, SEK.text])];
    if (!active.length) lines.push(['— explora y habla con la gente —', SEK.dim]);
    lines.forEach(([l, color], i) => {
      const t = ptxt(l, { size: 24, color, x: 16, y: 8 + i * 26, spacing: i ? 0 : 3 });
      this.objBox.addChild(new Graphics().rect(10, 8 + i * 26, t.width + 12, 26).fill({ color: SEK.bg, alpha: 0.82 }).rect(10, 8 + i * 26, 3, 26).fill(SEK.green), t);
    });

    for (const c of this.hintBox.removeChildren()) c.destroy();
    if (this.hintTimer > 0) {
      const t1 = ptxt('> PISTA', { size: 24, color: SEK.green, x: 500, y: 8, spacing: 2 });
      const t2 = ptxt(S.hint(f).toUpperCase(), { size: 24, color: SEK.text, x: 500, y: 34, wrap: 540 });
      this.hintBox.addChild(
        new Graphics().rect(494, 8, t1.width + 12, 26).fill({ color: SEK.bg, alpha: 0.82 }),
        new Graphics().rect(494, 34, t2.width + 12, t2.height + 2).fill({ color: SEK.bg, alpha: 0.82 }).rect(494, 34, 3, t2.height + 2).fill(SEK.green),
        t1,
        t2
      );
    } else {
      const k = ptxt('H · PISTA     TAB · MENÚ', { size: 22, color: SEK.dim, x: 500, y: 10, spacing: 1 });
      this.hintBox.addChild(new Graphics().rect(494, 8, k.width + 12, 26).fill({ color: SEK.bg, alpha: 0.7 }), k);
    }

    const nb = Object.keys(f.bonus ?? {}).length;
    this.bonusTxt.text = `★ BUENAS PRÁCTICAS ${nb}/${S.BONUSES.length}`;

    // Inventario
    for (const c of this.invBox.removeChildren()) c.destroy({ children: true });
    if (this.items.length) {
      const bg = new Graphics().roundRect(10, H - 62, 16 + this.items.length * 56, 52, 8).fill({ color: 0x000000, alpha: 0.72 });
      this.invBox.addChild(bg, ptxt('OBJETOS · TAB', { size: 20, color: SEK.green, x: 18, y: H - 84, spacing: 2 }));
      this.items.forEach((id, i) => {
        const x = 18 + i * 56;
        const slot = new Container();
        slot.addChild(new Graphics().roundRect(x, H - 56, 48, 40, 6).fill(WIN_BG).stroke({ width: 2, color: 0xffffff }));
        slot.addChild(itemIcon(id, x + 24, H - 36));
        slot.eventMode = 'static';
        const tip = ptxt(ITEMS[id].name, { size: 22, color: 0xffffff, x, y: H - 106 });
        tip.visible = false;
        slot.on('pointerover', () => (tip.visible = true)).on('pointerout', () => (tip.visible = false));
        this.invBox.addChild(slot, tip);
      });
    }

    const actNum = this.currentAct();
    if (this.actNum !== actNum) {
      this.actNum = actNum;
      this.banner(S.ACTS[actNum - 1].title);
    }
  }

  /** Obtener un objeto: el agente lo levanta sobre su cabeza con fanfarria (estilo Zelda). */
  async addItem(id) {
    if (!this.items.includes(id)) this.items.push(id);
    this.refreshHud();
    this.face('down', 1);
    const show = new Container();
    const rays = new Graphics();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      rays.poly([0, 0, Math.cos(a - 0.12) * 70, Math.sin(a - 0.12) * 70, Math.cos(a + 0.12) * 70, Math.sin(a + 0.12) * 70]).fill({ color: SEK.lime, alpha: 0.35 });
    }
    rays.blendMode = 'add';
    show.addChild(rays, itemIcon(id, 0, 0, 2));
    show.position.set(W / 2, 330);
    show.scale.set(0.3);
    this.hudFx.addChild(show);
    tween(show.scale, { x: 2, y: 2 }, { dur: 400, fn: ease.outBack, owner: show });
    // además, el agente lo levanta sobre su cabeza
    const mini = itemIcon(id, this.p.sprite.x, this.p.sprite.y - 60, 1);
    mini.zIndex = 99999;
    this.ents.addChild(mini);
    show.onRender = () => (rays.rotation += 0.02);
    sfx.itemGet();
    const [name, desc] = S.ITEM_INFO[id];
    this.pendingSave = true;
    await this.say([`¡Obtuviste: ${name}!`, desc]);
    show.destroy({ children: true });
    mini.destroy();
  }

  removeItem(id) {
    this.items = this.items.filter((x) => x !== id);
    this.refreshHud();
  }

  penalty(sec, label) {
    this.errors++;
    this.timeLeft -= sec;
    sfx.bad();
    const t = txt(label ?? `-${fmt(sec)}`, { font: PIXEL, size: 48, color: C.red, anchor: 0.5, x: W - 109, y: 110 });
    this.fx.addChild(t);
    tween(t, { y: 150, alpha: 0 }, { dur: 1400, fn: ease.outCubic }).then(() => !t.destroyed && t.destroy());
    this.timerTxt.style.fill = C.red;
    setTimeout(() => !this.destroyed && this.timeLeft > 60 && (this.timerTxt.style.fill = 0xffffff), 700);
  }

  /** Buena práctica opcional: suma tiempo y se cuenta en los resultados. */
  bonus(id) {
    this.f.bonus = this.f.bonus ?? {};
    if (this.f.bonus[id]) return;
    this.f.bonus[id] = true;
    this.timeLeft += S.BONUS_TIME;
    sfx.win();
    const t = txt(`+${fmt(S.BONUS_TIME)}`, { font: PIXEL, size: 48, color: SEK.lime, anchor: 0.5, x: W - 109, y: 150 });
    this.fx.addChild(t);
    tween(t, { y: 190, alpha: 0 }, { dur: 1600, fn: ease.outCubic }).then(() => !t.destroyed && t.destroy());
    this.toast(`★ BUENA PRÁCTICA: ${S.BONUSES.find((b) => b.id === id).label}`, SEK.lime);
    this.refreshHud();
  }

  complete(id) {
    if (this.f[id]) return;
    this.f[id] = true;
    this.refreshHud();
  }

  /** Descubre una misión nueva (aparece en el HUD y en el diario). */
  discover(id) {
    if (this.quests.has(id)) return;
    this.quests.set(id, 'active');
    this.questPopup('NUEVA MISIÓN', S.QUESTS[id], false);
    this.refreshHud();
  }

  /** Resuelve una misión secundaria (bien o con errores). */
  resolveSide(id, good) {
    this.discover(id);
    if (this.quests.get(id) !== 'active') return;
    this.quests.set(id, good ? 'done' : 'failed');
    if (good) this.questPopup('MISIÓN COMPLETADA', S.QUESTS[id], true);
    this.pendingSave = true;
    this.refreshHud();
  }

  /** Revisa qué misiones se completaron y cuáles se desbloquean (cadena de la historia). */
  syncQuests() {
    const f = this.f;
    for (const [id, st] of this.quests) {
      const q = S.QUESTS[id];
      if (st === 'active' && q.main && q.done(f)) {
        this.quests.set(id, 'done');
        this.questPopup('MISIÓN COMPLETADA', q, true);
        this.pendingSave = true;
      }
    }
    const chain = [
      ['visitor', f.metLuis || f.askedMarco],
      ['usb', f.intruder || f.cctvSeen || f.usbTaken],
      ['origin', f.act2],
      ['anzuelo', f.origin],
      ['rastros', f.phishReport || f.siemSeen],
      ['llamada', f.hosts],
      ['contagio', f.hosts],
      ['caja', f.deepfake],
      ['tiempo', f.contain],
      ['informe', f.restored],
    ];
    for (const [id, cond] of chain) if (cond && !this.quests.has(id)) this.discover(id);
  }

  questPopup(kind, q, done) {
    this.questQueue.push({ kind, q, done });
    if (this.questQueue.length === 1) this.nextPopup();
  }

  nextPopup() {
    const item = this.questQueue[0];
    if (!item || this.destroyed) return;
    const { kind, q, done } = item;
    done ? sfx.questDone() : sfx.questNew();
    const c = new Container();
    const t1 = ptxt(`${q.main ? '◆' : '◇'} ${kind}`, { size: 26, color: done ? SEK.lime : SEK.green, anchor: [0.5, 0], x: W / 2, y: 166, spacing: 4 });
    const t2 = txt(q.title, { font: PIXEL, size: 48, color: SEK.text, anchor: [0.5, 0], x: W / 2, y: 196 });
    const w = Math.max(t1.width, t2.width) + 80;
    const bg = rpgWindow(w, 104);
    bg.position.set(W / 2 - w / 2, 156);
    c.addChild(bg, t1, t2);
    c.alpha = 0;
    c.y = -20;
    this.hudFx.addChild(c);
    tween(c, { alpha: 1, y: 0 }, { dur: 300, fn: ease.outBack })
      .then(() => tween(c, { alpha: 0 }, { dur: 400, delay: 1900 }))
      .then(() => {
        if (!c.destroyed) c.destroy({ children: true });
        this.questQueue.shift();
        this.nextPopup();
      });
  }

  showHint() {
    this.hintTimer = 8;
    sfx.menu();
    this.refreshHud();
  }

  openMenu() {
    if (this.mode !== 'explore') return;
    sfx.menu();
    const quests = S.QUEST_ORDER.filter((id) => this.quests.has(id)).map((id) => ({ id, ...S.QUESTS[id], status: this.quests.get(id) }));
    this.open(
      (done) =>
        new InventoryMenu({
          items: this.items,
          quests,
          stats: { time: fmt(this.timeLeft), errors: this.errors, bonus: Object.keys(this.f.bonus ?? {}).length, bonusMax: S.BONUSES.length },
          onClose: done,
        })
    );
  }

  toast(msg, color = C.green) {
    const t = ptxt(msg, { size: 32, color, anchor: 0.5, x: W / 2, y: 196 });
    const bg = rpgWindow(t.width + 60, 56);
    bg.position.set(W / 2 - t.width / 2 - 30, 168);
    const c = new Container();
    c.addChild(bg, t);
    this.hudFx.addChild(c);
    tween(c, { alpha: 0 }, { dur: 600, delay: 2000 }).then(() => !c.destroyed && c.destroy({ children: true }));
  }

  banner(title) {
    const c = new Container();
    c.addChild(new Graphics().rect(0, 270, W, 130).fill({ color: 0x000000, alpha: 0.75 }));
    c.addChild(txt(title, { font: PIXEL, size: 84, color: SEK.green, anchor: 0.5, x: W / 2, y: 335, shadow: SEK.green }));
    c.alpha = 0;
    this.hudFx.addChild(c);
    sfx.alarm();
    tween(c, { alpha: 1 }, { dur: 300 }).then(() => tween(c, { alpha: 0 }, { dur: 600, delay: 1800 })).then(() => !c.destroyed && c.destroy({ children: true }));
  }

  // ═════════════════════════ Overlays y diálogos ═════════════════════════

  open(make) {
    return new Promise((resolve) => {
      const prevMode = this.mode === 'intro' ? 'intro' : 'explore';
      this.mode = 'overlay';
      this.held = [];
      const o = make((result) => {
        this.closeOverlay(o, prevMode);
        resolve(result);
      });
      this.stack.push(o);
      this.overlays.addChild(o);
    });
  }

  closeOverlay(o, prevMode = 'explore') {
    this.stack = this.stack.filter((x) => x !== o);
    if (!o.destroyed) o.destroy({ children: true });
    if (!this.stack.length && this.mode === 'overlay') this.mode = prevMode;
  }

  say(pages, opts = {}) {
    return this.open((done) => new DialogBox(Array.isArray(pages) ? pages : [pages], { ...opts, onDone: done }));
  }

  ask(pages, choices, opts = {}) {
    return this.open((done) => new DialogBox(Array.isArray(pages) ? pages : [pages], { ...opts, choices, onDone: done }));
  }

  show(build) {
    return this.open((done) => new Closeup(build, done));
  }

  // ═════════════════════════ Historia ═════════════════════════

  async blackText(lines) {
    const black = blocker(1);
    this.overlays.addChild(black);
    this.topHud.visible = false;
    for (const line of lines) {
      const t = ptxt(line, { size: 40, color: 0xffffff, anchor: 0.5, x: W / 2, y: H / 2, wrap: 1000, align: 'center' });
      t.alpha = 0;
      this.overlays.addChild(t);
      await tween(t, { alpha: 1 }, { dur: 500 });
      await new Promise((r) => {
        const done = () => {
          window.removeEventListener('keydown', done);
          black.off('pointertap', done);
          clearTimeout(tm);
          r();
        };
        const tm = setTimeout(done, 1800 + line.length * 40);
        setTimeout(() => {
          window.addEventListener('keydown', done);
          black.eventMode = 'static';
          black.on('pointertap', done);
        }, 250);
      });
      await tween(t, { alpha: 0 }, { dur: 300 });
      t.destroy();
    }
    this.topHud.visible = true;
    await tween(black, { alpha: 0 }, { dur: 500 });
    black.destroy();
  }

  async intro() {
    await this.blackText(S.INTRO);
    this.banner(S.ACTS[0].title);
    await this.say(['(Primer día en SEK... y el SOC ya reporta actividad extraña. Mejor hablo con el guardia.)', 'Muévete con WASD o las flechas. Interactúa con E o Espacio. Tab abre tus objetos y misiones; H muestra una pista.']);
    this.mode = 'explore';
  }

  async startAct2() {
    this.f.act2 = true;
    sfx.alarm();
    await this.say(S.ACT2_INTRO);
    this.refreshHud();
  }

  async interact() {
    const t = this.frontTarget();
    if (!t) return;
    if (this.grid[t.y][t.x] === 'D') return this.act('door');
    const c = this.cells.get(`${t.x},${t.y}`);
    if (c.npc) {
      const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' }[this.p.dir];
      c.npc.sprite.texture = c.npc.frames[opposite][1];
      c.npc.dir = opposite;
      c.npc.talking = true;
      await this.act(c.act);
      c.npc.talking = false;
      return;
    }
    return this.act(c.act);
  }

  npc(id) {
    return this.npcs.find((n) => n.id === id);
  }

  async act(id) {
    const f = this.f;
    if (S.FLAVOR[id]) return this.say(S.FLAVOR[id]);
    const h = this[`act_${id}`];
    if (h) return h.call(this);
  }

  // ─────────────── Acto I: Recepción ───────────────

  async act_luis() {
    const f = this.f;
    f.metLuis = true;
    this.refreshHud();
    if (this.items.includes('usb')) {
      this.removeItem('usb');
      await this.say(['Me entregas el USB sin conectarlo.', '"Buena decisión. Un USB tirado con una etiqueta tentadora es un truco clásico: se llama baiting. TI lo analizará en un equipo aislado."'], { speaker: 'Luis' });
      this.complete('usb');
      return;
    }
    return this.say(S.luisLine(f), { speaker: 'Luis' });
  }

  async act_marco() {
    const f = this.f;
    f.askedMarco = true;
    this.refreshHud();
    if (!f.askedId) {
      await this.say(S.MARCO_ASK, { speaker: 'Marco' });
      const i = await this.ask('¿Qué haces?', S.MARCO_CHOICES);
      if (i === 0) {
        this.penalty(45);
        return this.say(['Eso se llama TAILGATING: colarse detrás de alguien con acceso.', 'Nunca dejes pasar a nadie sin credencial, aunque parezca amable o tenga prisa. Mejor verifica quién es.']);
      }
      if (i === 2) return this.say('"El guardia está ocupado, amigo... solo necesito que me abras."', { speaker: 'Marco' });
      f.askedId = true;
      this.refreshHud();
      await this.say('"Claro, aquí tiene."', { speaker: 'Marco' });
      await this.show(fakeBadge());
      return this.say('Una credencial de "PrintFix" sin fecha de vigencia... ¿Será un proveedor autorizado? Debería revisar el sistema de visitas del mesón.');
    }
    if (!f.checkedVisitors) return this.say('"¿Y? ¿Me deja pasar o no?"', { speaker: 'Marco' });
    const i = await this.ask('Revisaste el sistema de visitas. ¿Qué le dices a Marco?', S.MARCO_CONFRONT);
    if (i === 1) {
      this.penalty(45);
      return this.say('Dejar pasar a alguien no autorizado "solo esta vez" es exactamente lo que busca un intruso. ¡Repiénsalo!');
    }
    if (i === 2) {
      this.penalty(20);
      return this.say('Nunca verifiques con los datos que te da el propio sospechoso: el número de su tarjeta podría ser de un cómplice. Usa los canales oficiales.');
    }
    await this.say(['"Eh... bueno... mejor vuelvo otro día. ¡Adiós!"'], { speaker: 'Marco' });
    const m = this.npc('marco');
    this.mode = 'overlay';
    const tail = [[16, 7], [15, 7], [14, 7], [13, 7], [13, 8], [13, 9], [13, 10], [13, 11], [13, 12], [13, 13]];
    const routes = [
      [[18, 4], [18, 5], [17, 5], [17, 6], [17, 7], ...tail],
      [[17, 3], [16, 3], [16, 4], [16, 5], [16, 6], ...tail],
    ];
    const free = routes.find((r) => !r.some(([x, y]) => x === this.p.x && y === this.p.y));
    if (free) await this.walkNpc(m, free);
    this.removeNpc(m);
    this.mode = 'explore';
    await this.say(['Marco sale apresurado por la puerta principal.', 'Luis: "¡Bien hecho! Ante la duda, siempre verifica con el sistema oficial. Aviso a seguridad para revisar las cámaras."']);
    this.complete('intruder');
  }

  async act_visitorPC() {
    this.f.checkedVisitors = true;
    await this.show(paper('SISTEMA DE VISITAS', S.VISITOR_SYSTEM.slice(1), { w: 680, h: 540 }));
    this.refreshHud();
    return this.say('No hay ninguna mantención de impresoras hoy... y "PrintFix" no está en la lista de proveedores autorizados.');
  }

  async act_logbook() {
    this.f.checkedVisitors = true;
    await this.show(paper(S.LOGBOOK[0], S.LOGBOOK.slice(2), { rot: 0.02 }));
    this.refreshHud();
    return this.say('Marco pidió la red Wi-Fi y preguntó por la oficina de TI... muy sospechoso.');
  }

  async act_cctv() {
    this.f.cctvSeen = true;
    await this.show(terminal('CÁMARAS · PISO 1', ['CAM-1 Entrada ......... normal', 'CAM-2 Sala de espera .. persona agachada junto al sofá 08:29', 'CAM-3 Mesón ........... normal', 'CAM-4 Pasillo oficina . intento de apertura 08:36  CRÍTICO']));
    return this.say('Alguien se agachó junto al sofá antes de las 08:30... y el visitante intentó abrir la puerta de la oficina.');
  }

  async act_logo() {
    return this.say('El logo de SEK brilla en la pared de recepción.');
  }

  async act_usb() {
    const i = await this.ask('Un pendrive rojo en el suelo. Tiene una etiqueta: "SUELDOS 2025 - CONFIDENCIAL". ¿Qué haces?', S.USB_CHOICES);
    if (i === 0) {
      this.penalty(45);
      return this.say(['¡Alto! Conectar un USB desconocido puede instalar malware en segundos, incluso antes de abrir un archivo.', 'La etiqueta tentadora es el anzuelo. Nunca lo conectes.']);
    }
    if (i === 2) {
      this.penalty(20);
      return this.say('Botarlo no basta: otra persona podría encontrarlo y conectarlo. TI debe analizarlo de forma segura.');
    }
    this.f.usbTaken = true;
    this.hideProp('usb');
    await this.addItem('usb');
    return this.say('Lo guardas sin conectarlo. Se lo entregaré a Luis para que TI lo analice.');
  }

  async act_receptionPhone() {
    const f = this.f;
    if (f.vishingDone) return this.say('El teléfono de recepción está en silencio.');
    this.discover('vishing');
    f.vishingDone = true;
    if (this.ringer) {
      this.ringer.note.destroy();
      this.ringer.sprite.x = this.ringer.x;
      this.ringer = null;
    }
    await this.say(S.VISHING.call, { speaker: 'Llamada entrante' });
    const i = await this.ask('¿Qué haces?', S.VISHING.choices);
    if (i === 0) {
      this.penalty(30);
      this.resolveSide('vishing', false);
      return this.say(S.VISHING.wrong);
    }
    if (i === 1) {
      this.penalty(15);
      this.resolveSide('vishing', false);
      return this.say(S.VISHING.half);
    }
    await this.say(S.VISHING.good);
    this.bonus('vishing');
    this.resolveSide('vishing', true);
  }

  async act_trash() {
    const f = this.f;
    if (f.papersTaken) return this.say('Solo quedan envoltorios de galletas.');
    this.discover('shred');
    const i = await this.ask(S.TRASH_NOTE + ' ¿Qué haces?', ['Dejarlo en la basura', 'Llevarlo a la trituradora']);
    if (i === 0) return this.say('Cualquiera podría sacarlo de la basura y usarlo: se llama "dumpster diving". Los documentos sensibles se trituran.');
    f.papersTaken = true;
    await this.addItem('paper');
    return this.say('Lo guardas para destruirlo en la trituradora.');
  }

  async act_shredder() {
    if (!this.items.includes('paper')) return this.say('Una trituradora de papel. Todo documento con información sensible debería terminar aquí.');
    this.removeItem('paper');
    sfx.block();
    await this.say('Trrrrr... El papel con las claves queda hecho tiras. Nadie podrá recuperarlo de la basura.');
    this.bonus('shred');
    this.resolveSide('shred', true);
  }

  async act_stickyNote() {
    const f = this.f;
    if (f.noteDone) return this.say(S.FLAVOR.deskAndres);
    this.discover('note');
    const i = await this.ask(S.STICKY.text, S.STICKY.choices);
    if (i === 0) {
      this.penalty(30);
      return this.say(S.STICKY.wrong);
    }
    f.noteDone = true;
    this.hideProp('stickyNote');
    await this.say(S.STICKY.good);
    this.bonus('note');
    this.resolveSide('note', true);
  }

  async act_rogue() {
    const f = this.f;
    if (f.rogueDone) return;
    this.discover('rogue');
    const i = await this.ask(S.ROGUE.text, S.ROGUE.choices);
    if (i === 0) {
      this.penalty(15);
      return this.say(S.ROGUE.wrongLeave);
    }
    if (i === 1) {
      this.penalty(15);
      return this.say(S.ROGUE.wrongWipe);
    }
    f.rogueDone = true;
    this.hideProp('rogue');
    await this.say(S.ROGUE.good);
    this.bonus('rogue');
    this.resolveSide('rogue', true);
  }

  async act_joaquinPhone() {
    const f = this.f;
    if (!f.deepfake) return this.say(S.SMISH.wait);
    if (f.smishDone) return this.say('El celular de Joaquín ya no tiene mensajes sospechosos.');
    this.discover('smish');
    const i = await this.ask(S.SMISH.text, S.SMISH.choices);
    if (i === 0) {
      this.penalty(20);
      return this.say(S.SMISH.wrong);
    }
    f.smishDone = true;
    await this.say(S.SMISH.good);
    this.bonus('smish');
    this.resolveSide('smish', true);
  }

  hideProp(act) {
    for (const [k, c] of this.cells) if (c.act === act) this.cells.delete(k);
    this.loadMap(this.mapId, { x: this.p.x, y: this.p.y, dir: this.p.dir });
  }

  // ─────────────── Acto II: Oficina ───────────────

  async act_camila() {
    return this.say(S.camilaLine(this.f), { speaker: 'Camila' });
  }

  async act_pablo() {
    const lines = S.pabloLine(this.f, this.f.metPablo);
    this.f.metPablo = true;
    return this.say(lines, { speaker: 'Pablo Videla · Hacker ético' });
  }

  async act_whiteboard() {
    this.f.clueBoard = true;
    await this.show(whiteboard());
    return this.say('Una nota de TI para Pedro... ¿usa su cumpleaños como PIN?');
  }

  async act_calendar() {
    await this.show(calendar());
    return this.say('El 14 de marzo está marcado: cumpleaños de Pedro.');
  }

  async act_photo() {
    await this.show(photo());
    return this.say('Una foto de Pedro celebrando su cumpleaños.');
  }

  async act_pcCamila() {
    this.f.sawRansom = true;
    this.refreshHud();
    await this.show(ransomScreen());
    return this.say(['El PC de Camila está cifrado. Nunca se paga el rescate: no garantiza nada y financia a los criminales.', 'La pantalla dice que el origen es el PC de Pedro.']);
  }

  async act_papers() {
    await this.show(
      paper('INFORME DE TI · Viernes', ['• PC-ANDRES enviado al servicio técnico.', '', '• Respaldos automáticos en BACKUP-SRV', '  cada hora + uno extra a las 08:30.', '  ¡Verificar SIEMPRE su hash antes de restaurar!', '', '• Cuenta de emergencia "break-glass":', '  sobre sellado en la caja fuerte de Gerencia.', '', '• La tarjeta de TI quedó en la oficina.'], { stamp: 'URGENTE', h: 560 })
    );
    return this.say('Esto será útil: la cuenta de emergencia del servidor de respaldos está en Gerencia.');
  }

  async act_printer() {
    this.f.sawDiagram = true;
    this.refreshHud();
    await this.show(paper('DIAGRAMA DE RED (impreso 08:02)', S.DIAGRAM, { rot: 0.015 }));
    return this.say('El diagrama indica qué equipo va en cada puerto del switch... pero el puerto 06 quedó cubierto por una mancha de café.');
  }

  async act_coat() {
    if (this.f.hasPhone) return this.say('La chaqueta verde de Pedro.');
    this.f.hasPhone = true;
    await this.addItem('phone');
    return this.say(['En el bolsillo de la chaqueta de Pedro está su teléfono.', 'Pedro autorizó por mensaje usarlo para investigar. (Un teléfono sin bloqueo en una chaqueta... otro riesgo físico.)']);
  }

  async act_boxes() {
    if (this.f.hasCard) return this.say('Solo quedan cajas vacías.');
    this.f.hasCard = true;
    await this.addItem('card');
    return this.say(['Entre las cajas encuentras... ¡una TARJETA DE ACCESO de TI!', 'Alguien la dejó aquí sin vigilancia. Las credenciales físicas deben protegerse tanto como las contraseñas.']);
  }

  async act_door() {
    const f = this.f;
    if (f.doorOpen) return;
    if (!f.hasCard) return this.say('Sala de servidores. El lector de tarjetas dice: ACCESO RESTRINGIDO.');
    f.doorOpen = true;
    sfx.door();
    this.door.gotoAndPlay(0);
    this.drawDoorLed();
    this.refreshHud();
    return this.say('Acercas la tarjeta al lector... ¡Clic! La puerta de la sala de servidores se abre.');
  }

  async act_pcAndres() {
    return this.say(S.FLAVOR.pcAndres);
  }

  async act_pcPedro() {
    const f = this.f;
    if (!f.pinOk) {
      f.triedPin = true;
      this.refreshHud();
      await this.say('El computador de Pedro está bloqueado. Pide un PIN de 4 dígitos.');
      const ok = await this.open(
        (done) =>
          new Keypad({
            title: 'PC-PEDRO · Ingresa tu PIN',
            check: (code) => {
              if (code === S.PIN) return true;
              this.penalty(15);
              return 'PIN incorrecto';
            },
            onDone: done,
          })
      );
      if (!ok) return;
      f.pinOk = true;
      this.refreshHud();
      await this.say('¡PIN correcto! Era 1403: el cumpleaños de Pedro. Un PIN con datos personales se adivina fácil.');
    }
    if (!f.mfaOk) {
      if (!f.hasPhone) {
        await this.say(['"Verificación en dos pasos: ingresa el código de SEK Authenticator."', 'Necesito el segundo factor: el teléfono de Pedro. ¿Dónde lo habrá dejado?']);
        this.refreshHud();
        return;
      }
      await this.say('El PC pide el código de 6 dígitos de SEK Authenticator. Tengo el teléfono de Pedro: el código cambia cada 30 segundos, ¡hay que ser rápido!');
      const ok = await this.open(
        (done) =>
          new Keypad({
            title: 'Verificación en dos pasos (MFA)',
            len: 6,
            phone: true,
            color: 0xd4d4d4,
            check: (code) => {
              if (code === totp()) return true;
              this.penalty(10);
              return code === totp(Date.now() - 30000) ? '¡Código expirado!' : 'Código incorrecto';
            },
            onDone: done,
          })
      );
      if (!ok) return;
      f.mfaOk = true;
      this.setMonitor('pedro', 'unlocked');
      this.refreshHud();
      await this.say(['¡Acceso concedido!', 'Sin el teléfono, aunque alguien adivinara el PIN, no habría podido entrar: eso es MFA.']);
    }
    if (!f.origin) return this.emailClient();
    if (!f.phishReport) return this.phishChecklist();
    return this.say('Ya documenté el correo de phishing de "DHL".');
  }

  async emailClient() {
    const f = this.f;
    const chosen = await this.open((done) => new EmailClient({ emails: S.EMAILS, onChoose: done, onClose: () => done(null), onHeaders: (m) => m.id === 'dhl' && (f.sawHeaders = true) }));
    if (!chosen) return;
    if (chosen.id !== 'dhl') {
      this.penalty(30);
      return this.say([`No fue ese. ${chosen.why}`, 'Busca el correo que se abrió justo antes de las 08:15. Los encabezados técnicos pueden ayudar.']);
    }
    await this.say(S.ORIGIN_EXPLAIN);
    this.complete('origin');
    return this.phishChecklist();
  }

  async phishChecklist() {
    const picked = await this.open(
      (done) =>
        new Checklist({
          title: 'REPORTE DE PHISHING',
          subtitle: 'Marca TODAS las señales de phishing del correo de "DHL" (y ninguna más).',
          items: S.PHISH_SIGNALS,
          onSubmit: done,
          onClose: () => done(null),
        })
    );
    if (!picked) return;
    const good = S.PHISH_SIGNALS.map((s, i) => (s.ok ? i : -1)).filter((i) => i >= 0);
    const missing = good.filter((i) => !picked.includes(i));
    const extra = picked.filter((i) => !S.PHISH_SIGNALS[i].ok);
    if (!missing.length && !extra.length) {
      await this.say(['¡Reporte perfecto! Dominio falso, urgencia, adjunto comprimido, saludo genérico y encabezados alterados.', 'Ahora hay que saber qué otros equipos están infectados: la consola del SIEM está en la sala de servidores.']);
      this.complete('phishReport');
      return;
    }
    this.penalty(20);
    const msg = [];
    if (missing.length) msg.push(`Te faltaron ${missing.length} señal(es).${!this.f.sawHeaders ? ' Pista: revisa los encabezados técnicos del correo.' : ''}`);
    if (extra.length) msg.push('Marcaste algo que no es señal de phishing: la hora o el idioma no prueban nada.');
    return this.say(msg.join(' '));
  }

  async act_siem() {
    const f = this.f;
    f.siemSeen = true;
    this.refreshHud();
    if (f.hosts) return this.show(terminal('SIEM SEK · Alertas correlacionadas', S.SIEM.slice(2)));
    await this.say(['La consola del SIEM muestra el tráfico de la red en tiempo real... está lleno de malware.', 'Puedo entrar a la red con la herramienta de rastreo para encontrar los equipos infectados. ¡Allá voy!']);
    this.held = [];
    const won = await this.open((done) => new NetDungeon({ onWin: () => done(true), onLose: () => done(false) }));
    if (!won) {
      this.penalty(30);
      return this.say('El malware te expulsó de la red. Vuelve a intentarlo desde la consola del SIEM.');
    }
    await this.show(terminal('SIEM SEK · Resultado del rastreo', S.SIEM.slice(2)));
    await this.say(['Tres equipos infectados: PC-PEDRO, PC-CAMILA... y un host DESCONOCIDO en el ala de Gerencia.', 'Anoto su MAC: 3C:52:82:1F:9A:3F. Tengo que averiguar qué equipo es.']);
    this.complete('hosts');
  }

  async act_switch() {
    const f = this.f;
    if (f.contain) return this.say('Los equipos infectados ya están aislados de la red.');
    const ports = await this.open((done) => new PatchPanel({ ports: S.PORTS, onConfirm: done, onClose: () => done(null) }));
    if (!ports) return;
    const infected = S.INFECTED_PORTS;
    const missing = infected.filter((p) => !ports.includes(p));
    const healthy = ports.filter((p) => !infected.includes(p));
    if (!missing.length && !healthy.length) {
      await this.say(['Desconectas los puertos 03 (PC-PEDRO), 05 (PC-CAMILA) y 06 (PC-GERENCIA).', '¡Contención lograda! Las alarmas se apagan: el ransomware ya no puede propagarse.']);
      this.complete('contain');
      this.setMonitor('siem', 'terminal');
      return;
    }
    this.penalty(30);
    const msgs = [];
    if (healthy.includes(2)) msgs.push('Cortaste el Internet de TODA la empresa: la contención debe ser precisa.');
    if (healthy.includes(1)) msgs.push('¡Desconectaste el servidor de respaldos! Lo necesitas para recuperar.');
    else if (healthy.length) msgs.push(`Desconectaste equipos sanos (puerto ${healthy.map((p) => String(p).padStart(2, '0')).join(', ')}).`);
    if (missing.length) msgs.push(`Aún ${missing.length === 1 ? 'queda un equipo infectado conectado' : 'quedan equipos infectados conectados'}.`);
    if (missing.includes(6)) msgs.push('Compara las MAC del SIEM con las de cada puerto: el puerto 06 tiene la mancha de café.');
    await this.say(msgs.join(' '));
  }

  async act_backup() {
    const f = this.f;
    if (f.restored) return this.say('Los sistemas ya fueron restaurados desde el respaldo verificado de las 07:00.');
    if (!f.contain) return this.say('BACKUP-SRV. Si restauro ahora, el ransomware volverá a cifrarlo todo: primero hay que aislar los equipos infectados.');
    if (!this.items.includes('envelope')) return this.say(['"BACKUP-SRV · Ingrese credenciales de administrador."', 'Necesito la cuenta de emergencia. Según el informe de TI, está en la caja fuerte de Gerencia.']);
    await this.say('Usas la credencial de emergencia del sobre sellado. Acceso concedido.');
    for (;;) {
      const r = await this.open((done) => new BackupTerminal({ backups: S.BACKUPS, onRestore: (i, verified) => done({ i, verified }), onClose: () => done(null) }));
      if (!r) return;
      if (!r.verified) {
        await this.say('¡Espera! Nunca restaures un respaldo sin verificar su integridad primero. Usa "Verificar".');
        continue;
      }
      if (r.i === S.GOOD_BACKUP) {
        f.restored = true;
        this.removeItem('envelope');
        this.setMonitor('backup', 'on');
        this.refreshHud();
        return this.say(['Restaurando backup_lunes_07-00... ¡Listo! Los archivos de toda la empresa vuelven a estar disponibles.', 'El de las 08:00 fue alterado por el ransomware: verificar el hash evitó reinfectar todo.', 'Último paso: informar al SOC por teléfono.']);
      }
      if (!S.BACKUPS[r.i].hash.startsWith('OK')) {
        this.penalty(30);
        await this.say('¡La verificación mostró que ese respaldo está comprometido! Restaurarlo reinfectaría los equipos.');
        continue;
      }
      this.penalty(15);
      await this.say('Ese respaldo está limpio, pero perderías más horas de trabajo. Elige el respaldo verificado MÁS reciente.');
    }
  }

  async act_phone() {
    const f = this.f;
    if (!f.restored) {
      const i = await this.ask('Teléfono directo al SOC. "SOC, habla Carla. ¿Qué ocurre?"', ['Reportar el incidente en curso', 'Colgar'], { speaker: 'SOC' });
      if (i === 0) return this.say('"Recibido. Sigue el protocolo: identifica el origen, aísla SOLO los equipos infectados y restaura desde un respaldo verificado. Llámame con el informe completo."', { speaker: 'SOC' });
      return;
    }
    for (;;) {
      let form;
      const values = await this.open((done) => (form = new ReportForm({ fields: S.REPORT_FIELDS, onSubmit: done, onClose: () => done(null) })));
      if (!values) return;
      const wrong = values.map((v, i) => (v === S.REPORT_FIELDS[i].ok ? -1 : i)).filter((i) => i >= 0);
      if (!wrong.length) break;
      this.penalty(15 * wrong.length);
      await this.say(`"Hay ${wrong.length} dato(s) que no cuadran con la evidencia: ${wrong.map((i) => S.REPORT_FIELDS[i].label).join(', ')}. Revísalo."`, { speaker: 'SOC' });
    }
    await this.say(['"Excelente informe: completo, preciso y sin culpar a nadie."', '"Bloquearemos los dominios, alertaremos a todo el personal y revisaremos las cámaras. ¡Contuviste el ataque a tiempo!"'], { speaker: 'SOC' });
    this.complete('recover');
    return this.finish(true);
  }

  // ─────────────── Acto III: Gerencia ───────────────

  async act_joaquin() {
    if (!this.f.deepfake) return this.deepfakeCall();
    return this.say(S.joaquinLine(this.f), { speaker: 'Joaquín' });
  }

  async act_tv() {
    if (!this.f.deepfake) return this.deepfakeCall();
    return this.say('La pantalla de videollamadas está apagada.');
  }

  async deepfakeCall() {
    const f = this.f;
    const video = new VideoCall();
    this.stack.push(video);
    this.overlays.addChild(video);
    this.mode = 'overlay';
    await this.say(S.DEEPFAKE.intro, { speaker: 'Carlos Méndez (video)' });
    await this.say(S.DEEPFAKE.joaquin, { speaker: 'Joaquín' });
    for (;;) {
      const i = await this.ask('Joaquín está a punto de transferir 48 millones. ¿Qué haces?', S.DEEPFAKE.choices);
      if (i === 1) break;
      if (i === 0) {
        this.penalty(45);
        await this.say(S.DEEPFAKE_WRONG);
      } else {
        this.penalty(20);
        await this.say(S.DEEPFAKE_ASK);
      }
    }
    await this.say(S.DEEPFAKE_WIN[0], { speaker: 'Joaquín' });
    await video.disconnect();
    await this.say(S.DEEPFAKE_WIN.slice(1));
    this.closeOverlay(video);
    this.complete('deepfake');
    sfx.ring();
    setTimeout(() => !this.destroyed && this.discover('smish'), 2600);
    const j = this.npc('joaquin');
    if (j) j.sprite.texture = j.frames.down[1];
    await this.say(S.joaquinLine(f), { speaker: 'Joaquín' });
  }

  async act_books() {
    await this.show(paper('Libro destacado del estante', S.BOOK, { h: 560 }));
    return this.say('El libro favorito de Joaquín explica el cifrado César: desplazar 3 letras.');
  }

  async act_cipherBoard() {
    this.f.sawCipher = true;
    await this.open((done) => new CipherBoard({ words: S.CIPHER_BOARD, onClose: done }));
    return this.say('Si retrocedo 3 letras, la pizarra dice CUATRO · UNO · CINCO. ¡La combinación!');
  }

  async act_safe() {
    const f = this.f;
    if (f.hasEnvelope) return this.say('La caja fuerte está vacía.');
    const ok = await this.open(
      (done) =>
        new Keypad({
          title: 'Caja fuerte · combinación de 3 dígitos',
          len: 3,
          color: C.yellow,
          check: (code) => {
            if (code === S.SAFE_CODE) return true;
            this.penalty(10);
            return 'Combinación incorrecta';
          },
          onDone: done,
        })
    );
    if (!ok) return;
    f.hasEnvelope = true;
    sfx.door();
    await this.show(envelope());
    await this.addItem('envelope');
    return this.say('Un sobre sellado con la cuenta de emergencia del servidor de respaldos. Solo se usa en crisis como esta.');
  }

  async act_laptop() {
    if (this.f.contain) return this.say('La laptop está desconectada de la red: el cifrado se detuvo.');
    this.f.macGerencia = true;
    await this.show(laptopSticker());
    this.refreshHud();
    return this.say('¡La laptop de Gerencia se está cifrando! Su MAC coincide con el host desconocido del SIEM: PC-GERENCIA está en el puerto 06.');
  }

  async finish(win) {
    if (this.mode === 'end') return;
    this.mode = 'end';
    clearGame();
    if (win) await this.blackText(S.EPILOGUE);
    else await wait(400);
    this.mgr.goto(EscapeResult, { win, timeLeft: Math.max(0, this.timeLeft), errors: this.errors, flags: this.f });
  }

  // ═════════════════════════ Entrada ═════════════════════════

  keyDown(e) {
    const top = [...this.stack].reverse().find((o) => o.key);
    this.shiftHeld = e.shiftKey;
    if (top && top.key(e) !== false) {
      e.preventDefault();
      return;
    }
    if (this.stack.length) return;
    if (this.pauseMenu) {
      if (e.key === 'Escape') this.closePause();
      else if (this.pauseMenu.list.key(e)) e.preventDefault();
      return;
    }
    const d = KEYMAP[e.key];
    if (d) {
      e.preventDefault();
      if (!this.held.includes(d)) this.held.push(d);
      return;
    }
    if (this.mode !== 'explore') return;
    if ([' ', 'Enter', 'e', 'E'].includes(e.key)) {
      e.preventDefault();
      this.interact();
    }
    if (e.key === 'Escape') this.openPause();
    if (e.key === 'Tab' || e.key === 'i' || e.key === 'I') {
      e.preventDefault();
      this.openMenu();
    }
    if (e.key === 'h' || e.key === 'H') this.showHint();
  }

  openPause() {
    this.mode = 'pause';
    this.held = [];
    const c = new Container();
    c.addChild(blocker(0.6));
    const win = rpgWindow(420, 310);
    win.position.set(W / 2 - 210, 200);
    c.addChild(win, ptxt('PAUSA', { size: 40, color: SEK.green, anchor: [0.5, 0], x: W / 2, y: 214, spacing: 4 }));
    c.addChild(ptxt('Tu progreso se guarda automáticamente', { size: 20, color: SEK.dim, anchor: [0.5, 0], x: W / 2, y: 470 }));
    const opts = ['Continuar', 'Opciones', 'Reiniciar misión', 'Guardar y salir al título'];
    c.list = new MenuList(opts, {
      width: 360,
      onPick: (i) => {
        if (i === 0) this.closePause();
        if (i === 1) {
          // opciones sobre la pausa: se oculta el menú de pausa y el reloj sigue detenido
          c.visible = false;
          this.optionsFromPause = true;
          this.open((done) => new OptionsPanel({ onClose: done })).then(() => {
            this.optionsFromPause = false;
            c.visible = true;
            this.mode = 'pause';
          });
        }
        if (i === 2) {
          clearGame();
          this.mgr.goto(EscapeScene);
        }
        if (i === 3) {
          this.autosave(true);
          import('../scenes/TitleScene.js').then((m) => this.mgr.goto(m.TitleScene));
        }
      },
    });
    c.list.position.set(W / 2 - 180, 268);
    c.addChild(c.list);
    this.pauseMenu = c;
    this.addChild(c);
  }

  closePause() {
    this.pauseMenu.destroy({ children: true });
    this.pauseMenu = null;
    this.mode = 'explore';
  }

  buildTouch() {
    const pad = new Container();
    const mk = (label, x, y, down, up = () => {}) => {
      const b = new Container();
      b.addChild(new Graphics().circle(0, 0, 38).fill({ color: WIN_BG, alpha: 0.6 }).stroke({ width: 3, color: 0xffffff, alpha: 0.7 }));
      b.addChild(ptxt(label, { size: 34, anchor: 0.5 }));
      b.position.set(x, y);
      b.eventMode = 'static';
      b.on('pointerdown', down).on('pointerup', up).on('pointerupoutside', up);
      pad.addChild(b);
    };
    const hold = (d) => () => !this.held.includes(d) && this.held.push(d);
    const rel = (d) => () => (this.held = this.held.filter((h) => h !== d));
    mk('▲', 110, 470, hold('up'), rel('up'));
    mk('▼', 110, 610, hold('down'), rel('down'));
    mk('◄', 40, 540, hold('left'), rel('left'));
    mk('►', 180, 540, hold('right'), rel('right'));
    mk('E', 1190, 620, () => this.mode === 'explore' && !this.stack.length && this.interact());
    mk('II', 1190, 520, () => this.mode === 'explore' && this.openPause());
    mk('I', 1190, 420, () => this.openMenu());
    mk('?', 1190, 320, () => this.mode === 'explore' && this.showHint());
    this.hud.addChild(pad);
  }

  // ═════════════════════════ Bucle ═════════════════════════

  update(dt) {
    this.time += dt;
    for (const o of this.stack) o.update?.(dt);
    this.animate(dt);
    if (this.mode === 'intro' || this.mode === 'pause' || this.mode === 'end' || this.optionsFromPause) return;

    // Cuenta regresiva (sigue corriendo durante diálogos y puzles: ¡es contrarreloj!)
    const before = Math.ceil(this.timeLeft);
    this.timeLeft -= dt;
    const now = Math.ceil(this.timeLeft);
    if (now !== before) {
      this.timerTxt.text = fmt(this.timeLeft);
      if (this.timeLeft <= 60) {
        this.timerTxt.style.fill = now % 2 ? C.red : 0xffffff;
        sfx.tick();
      }
    }
    if (this.timeLeft <= 0) return this.finish(false);
    if (this.mode === 'explore') this.move(dt);
    // puntos de guardado: tras misiones/objetos (al volver a explorar) y cada 20 s
    this.saveTimer += dt;
    if (this.mode === 'explore' && (this.pendingSave || this.saveTimer > 20)) {
      this.autosave(!this.pendingSave);
      this.pendingSave = false;
      this.saveTimer = 0;
    }
  }

  animate(dt) {
    const t = this.time;
    this.updateAudio();
    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) this.refreshHud();
    }
    // misiones secundarias que se descubren al acercarse
    if (this.mode === 'explore') {
      const near = (x, y, r) => Math.abs(this.p.x - x) + Math.abs(this.p.y - y) <= r;
      if (this.mapId === 'lobby' && !this.f.vishingDone && this.f.metLuis && near(14, 5, 5)) this.discover('vishing');
      if (this.mapId === 'office' && !this.f.rogueDone && this.p.x >= 17) this.discover('rogue');
    }
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > RW * T + 10) c.x = -110;
    }
    const alarmOn = this.f.act2 && this.map.alarm(this.f);
    const pulse = (Math.sin(t * 4) + 1) / 2;
    this.alarm.alpha = alarmOn ? 0.03 + pulse * 0.07 : Math.max(0, this.alarm.alpha - dt * 0.2);
    for (const g of this.alarmGlows) {
      g.alpha = alarmOn ? 0.4 + pulse * 0.6 : 0.15;
      g.tint = alarmOn ? 0xffffff : 0x2bff88;
    }
    for (const id in this.monitors) {
      const m = this.monitors[id];
      m.glow.alpha = 0.55 + Math.sin(t * (m.state === 'ransom' ? 9 : 3) + id.length) * 0.2;
    }
    for (const d of this.dust.children) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < 0 || d.x > RW * T) {
        d.x = Math.random() * RW * T * 0.6;
        d.y = RH * T;
      }
    }
    if (this.clockHands) {
      const g = this.clockHands.clear();
      g.moveTo(0, 0).lineTo(Math.sin(0.4) * 6, -Math.cos(0.4) * 6).stroke({ width: 3, color: 0x23202a });
      g.moveTo(0, 0).lineTo(Math.sin(4.9) * 9, -Math.cos(4.9) * 9).stroke({ width: 2, color: 0x23202a });
      g.moveTo(0, 0).lineTo(Math.sin(t * 6) * 11, -Math.cos(t * 6) * 11).stroke({ width: 1, color: 0xd11f3a });
      g.circle(0, 0, 2).fill(0x23202a);
    }
    if (this.tv) {
      // mini videollamada en la TV de gerencia
      const g = this.tv.clear();
      if (!this.f.deepfake) {
        g.rect(0, 0, 172, 72).fill(0x3d5a78);
        g.ellipse(86, 38, 18, 22).fill(0xe8b996).ellipse(86, 20, 19, 9).fill(0x5b5f6a).rect(66, 56, 40, 16).fill(0x23262f);
        g.ellipse(86, 48, 6, 1 + Math.abs(Math.sin(t * 11)) * 3).fill(0x6b2a2a);
        if (Math.random() < 0.06) g.rect(0, Math.random() * 70, 172, 4).fill({ color: 0xff00ff, alpha: 0.4 });
      } else g.rect(0, 0, 172, 72).fill(0x050608);
    }
    for (const n of this.npcs) {
      if (n.walking) continue;
      n.t += dt;
      n.sprite.y = n.y * T + 46 + (n.seated ? 14 : 0) - (n.seated ? (Math.floor(n.t * 7) % 2) : Math.sin(n.t * 3) > 0.6 ? 1 : 0); // sentado: teclea
      if (n.id === 'camila' && !n.talking && n.t > 2.5) {
        n.t = 0;
        n.dir = n.dir === 'left' ? 'down' : 'left';
        n.sprite.texture = n.frames[n.dir][1];
      }
    }
    if (this.ringer) {
      // teléfono de recepción sonando: vibra, muestra una nota y suena (solo explorando)
      const ringing = Math.sin(t * 2.2) > 0.4;
      this.ringer.sprite.x = this.ringer.x + (ringing ? Math.sin(t * 60) * 1.5 : 0);
      this.ringer.note.visible = ringing;
      this.ringer.note.y = this.ringer.sprite.y + 2 - Math.abs(Math.sin(t * 6)) * 8;
      const on = ringing && this.mode === 'explore';
      if (on && !this.wasRinging) sfx.ring();
      this.wasRinging = on;
    }
    if (!this.p.moving) this.p.sprite.scale.y = 1 + (Math.sin(t * 2.5) > 0.7 ? 0.02 : 0);
    const tgt = this.mode === 'explore' && !this.p.moving ? this.frontTarget() : null;
    this.bubble.visible = !!tgt;
    if (tgt) {
      const top = tgt.prop?.wall ? tgt.y * T + 6 : tgt.npc ? tgt.y * T - 26 : tgt.y * T - 18;
      this.bubble.position.set(tgt.x * T + 24, top + Math.sin(t * 6) * 3);
    }
  }

  /** Música dinámica: capas según acto, alarma, minijuego, diálogos y tiempo restante. */
  updateAudio() {
    const f = this.f;
    const top = this.stack.map((o) => o.constructor.name);
    let mood = 'act1';
    if (top.includes('NetDungeon')) mood = 'dungeon';
    else if (this.mode === 'end' && f.recover) mood = 'victory';
    else if (f.act2) mood = f.contain ? 'calm' : this.currentAct() === 3 ? 'act3' : 'act2';
    music.mood(mood);
    music.lowTime(this.timeLeft < 120);
    music.duck(top.some((n) => n === 'DialogBox' || n === 'Closeup' || n === 'InventoryMenu') || this.mode === 'pause');
  }

  /** ¿Se bloquea la salida de recepción? (hay que resolver el Acto I primero) */
  blockedExit(nx, ny, face) {
    if (this.grid[ny]?.[nx] !== 'X') return false;
    const exit = this.map.exits.find((ex) => ex.x === nx && ex.y === ny);
    if (exit?.req !== 'act1' || (this.f.intruder && this.f.usb)) return false;
    this.held = [];
    this.face(face, 1);
    this.say(this.f.intruder ? 'Luis: "¡Espera! Antes revisa bien la sala de espera: vi a alguien dejar algo junto al sofá."' : 'Luis: "¡Espera! Antes ayúdame con ese visitante, por favor."');
    return true;
  }

  /**
   * Intenta avanzar según las teclas presionadas (4 u 8 direcciones).
   * En diagonal no se atraviesan esquinas; si la diagonal está bloqueada, se desliza por la pared.
   */
  tryStep() {
    const p = this.p;
    const h = this.held;
    const vert = [...h].reverse().find((d) => d === 'up' || d === 'down');
    const horz = [...h].reverse().find((d) => d === 'left' || d === 'right');
    const last = h[h.length - 1];
    const dx = horz === 'left' ? -1 : horz === 'right' ? 1 : 0;
    const dy = vert === 'up' ? -1 : vert === 'down' ? 1 : 0;
    const options = [];
    if (dx && dy) {
      if (this.walkable(p.x + dx, p.y) && this.walkable(p.x, p.y + dy)) options.push([dx, dy]);
      // deslizarse: primero el eje de la última tecla presionada
      if (last === horz) options.push([dx, 0], [0, dy]);
      else options.push([0, dy], [dx, 0]);
    } else if (dx || dy) options.push([dx, dy]);
    for (const [ox, oy] of options) {
      const nx = p.x + ox;
      const ny = p.y + oy;
      const faceDir = oy && !ox ? vert : ox && !oy ? horz : last;
      if (this.blockedExit(nx, ny, faceDir)) return false;
      if (!this.walkable(nx, ny)) continue;
      p.dir = faceDir;
      p.fromX = p.x;
      p.fromY = p.y;
      p.x = nx;
      p.y = ny;
      p.diag = !!(ox && oy);
      p.moving = true;
      return true;
    }
    return false;
  }

  /**
   * Movimiento por casillas pero continuo: si mantienes las teclas, el agente encadena
   * casillas sin detenerse, dobla y se mueve en diagonal. Un toque corto solo gira.
   */
  move(dt) {
    const p = this.p;
    const running = settings.run === 1 ? !this.shiftHeld : this.shiftHeld;
    const speed = running ? RUN_SPEED : WALK_SPEED;
    if (p.turnDelay > 0) p.turnDelay -= dt;

    if (p.moving) {
      p.t += (dt * speed) / (p.diag ? Math.SQRT2 : 1); // misma velocidad real en diagonal
      if (p.t >= 1) {
        const extra = p.t - 1;
        p.moving = false;
        p.t = 0;
        p.steps++;
        sfx.step();
        if (this.grid[p.y][p.x] === 'X') {
          const exit = this.map.exits.find((ex) => ex.x === p.x && ex.y === p.y);
          if (exit) {
            this.place(p.x, p.y);
            return this.travel(exit);
          }
        }
        if (this.held.length && this.tryStep()) p.t = Math.min(extra, 0.5); // sigue sin pausa
        else {
          this.place(p.x, p.y);
          this.face(p.dir, 1);
          return;
        }
      }
      this.place(p.fromX + (p.x - p.fromX) * p.t, p.fromY + (p.y - p.fromY) * p.t);
      this.face(p.dir, WALK[(p.steps * 2 + (p.t > 0.5 ? 1 : 0)) % 4]);
      return;
    }

    const d = this.held[this.held.length - 1];
    if (!d) {
      if (p.sprite.texture !== p.frames[p.dir][1]) this.face(p.dir, 1);
      return;
    }
    if (d !== p.dir && this.held.length === 1) {
      // girar primero; si la tecla sigue presionada, empieza a caminar
      this.face(d, 1);
      p.turnDelay = TURN_DELAY;
      return;
    }
    if (p.turnDelay > 0) return;
    if (!this.tryStep()) this.face(d, 1);
  }
}
