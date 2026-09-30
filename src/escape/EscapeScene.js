import { Container, Graphics, Sprite, AnimatedSprite } from 'pixi.js';
import { W, H, C, SEK, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { tween, ease } from '../tween.js';
import { sfx } from '../sfx.js';
import { T, tileTex, propTex, rugTex, monitorFrames, rackLedFrames, bubbleFrames, printerLedFrames, skyTex, cloudTex } from './art.js';
import { tileTex2, propTex2, hasProp2, cctvFrames, laptopFrames, sparkleFrames, exitDoorFrames, bottomExitFrames, serverDoorFrames } from './art2.js';
import { charFrames } from './chars.js';
import { MAPS, RW, RH } from './maps.js';
import { rpgWindow, ptxt, DialogBox, MenuList, blocker, WIN_BG } from './ui.js';
import { Closeup, paper, whiteboard, calendar, photo, terminal, fakeBadge, envelope } from './closeups.js';
import { ransomScreen, laptopSticker, PcLogin } from './screens.js';
import { Keypad, EmailClient, Checklist, PatchPanel, BackupTerminal, CipherBoard, VideoCall, ReportForm, totp, totpLeft } from './widgets.js';
import * as S from './story.js';
import { L } from '../i18n.js';
import { EscapeResult } from './EscapeResult.js';
import { InventoryMenu } from './menu.js';
import { NetDungeon } from './dungeon.js';
import { itemIcon } from './icons.js';
import { music } from '../music.js';
import { ambient } from '../ambient.js';
import { settings, wantsTouch } from '../settings.js';
import { saveGame, loadGame, clearGame } from './save.js';
import { OptionsPanel } from './options.js';
import { TouchPad } from './touchpad.js';
import { ArrivalCutscene, OutbreakCutscene, VictoryCutscene, DefeatCutscene } from './cutscenes.js';

const OX = (W - RW * T) / 2; // centra la sala en pantalla
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
const WALK_SPEED = 4.8; // casillas por segundo (movimiento libre)
const RUN_SPEED = 7.4;
const ACCEL = 0.055; // segundos para alcanzar la velocidad (suavizado)
const DECEL = 0.04;
const FOOT_W = 14; // media anchura del cuerpo para colisionar (px), como un personaje de RPG Maker
const FOOT_H = 38; // alto de la huella: la cabeza no se monta sobre muebles ni muros
const CORNER = 16; // cuánto ayuda a rodear esquinas (px)
const WALK = [0, 1, 2, 1]; // ciclo de caminata estilo RPG Maker
// Nombres que aparecen junto al "!" al ponerte frente a algo interactuable
const NAMES = {
  logo: L('Logo de SEK', 'SEK logo', 'Logo da SEK'),
  cctv: L('Monitor de cámaras', 'Security cameras', 'Monitor de câmeras'),
  lobbyPoster: L('Afiche', 'Poster', 'Cartaz'),
  poster: L('Afiche', 'Poster', 'Cartaz'),
  poster2: L('Afiche', 'Poster', 'Cartaz'),
  luis: L('Luis · Guardia', 'Luis · Guard', 'Luis · Segurança'),
  logbook: L('Libro de visitas', 'Visitor logbook', 'Livro de visitas'),
  visitorPC: L('Sistema de visitas', 'Visitor system', 'Sistema de visitas'),
  receptionPhone: L('Teléfono', 'Phone', 'Telefone'),
  wifiSign: L('Letrero Wi-Fi', 'Wi-Fi sign', 'Placa do Wi-Fi'),
  plant: L('Planta', 'Plant', 'Planta'),
  sofa: L('Sofá', 'Sofa', 'Sofá'),
  magazines: L('Revistas', 'Magazines', 'Revistas'),
  usb: L('Pendrive', 'USB drive', 'Pen drive'),
  cooler: L('Dispensador de agua', 'Water cooler', 'Bebedouro'),
  marco: L('Técnico de impresoras', 'Printer technician', 'Técnico de impressoras'),
  whiteboard: L('Pizarra', 'Whiteboard', 'Quadro branco'),
  calendar: L('Calendario', 'Calendar', 'Calendário'),
  clock: L('Reloj', 'Clock', 'Relógio'),
  alarm: L('Alarma', 'Alarm', 'Alarme'),
  coffee: L('Cafetera', 'Coffee machine', 'Cafeteira'),
  flowers: L('Mesa con flores', 'Flower table', 'Mesa com flores'),
  trash: L('Basurero', 'Trash can', 'Lixeira'),
  pcPedro: L('PC de Pedro', "Pedro's PC", 'PC do Pedro'),
  photo: L('Foto', 'Photo', 'Foto'),
  pcCamila: L('PC de Camila', "Camila's PC", 'PC da Camila'),
  mug: L('Taza', 'Mug', 'Caneca'),
  papers: L('Papeles', 'Papers', 'Papéis'),
  pcAndres: L('PC de Andrés', "Andrés's PC", 'PC do Andrés'),
  stickyNote: L('Nota adhesiva', 'Sticky note', 'Nota adesiva'),
  printer: L('Impresora', 'Printer', 'Impressora'),
  coat: L('Perchero', 'Coat rack', 'Cabideiro'),
  shredder: L('Trituradora', 'Shredder', 'Fragmentadora'),
  boxes: L('Cajas', 'Boxes', 'Caixas'),
  rack: L('Rack de servidores', 'Server rack', 'Rack de servidores'),
  rogue: L('Aparato extraño', 'Strange gadget', 'Aparelho estranho'),
  acPanel: L('Aire acondicionado', 'Air conditioning', 'Ar-condicionado'),
  switch: L('Switch de red', 'Network switch', 'Switch de rede'),
  siem: L('Consola SIEM', 'SIEM console', 'Console SIEM'),
  backup: L('Servidor de respaldos', 'Backup server', 'Servidor de backup'),
  phone: L('Teléfono', 'Phone', 'Telefone'),
  pablo: L('Pablo Videla · Hacker ético', 'Pablo Videla · Ethical hacker', 'Pablo Videla · Hacker ético'),
  camila: L('Camila', 'Camila', 'Camila'),
  books: L('Estantería', 'Bookshelf', 'Estante'),
  tv: L('Pantalla', 'TV screen', 'Tela'),
  award: L('Premio', 'Award', 'Prêmio'),
  cipherBoard: L('Pizarra', 'Whiteboard', 'Quadro branco'),
  table: L('Mesa de reuniones', 'Meeting table', 'Mesa de reuniões'),
  laptop: L('Laptop de Joaquín', "Joaquín's laptop", 'Notebook do Joaquín'),
  joaquinPhone: L('Teléfono de Joaquín', "Joaquín's phone", 'Celular do Joaquín'),
  safe: L('Caja fuerte', 'Safe', 'Cofre'),
  joaquin: L('Joaquín · Gerente', 'Joaquín · Manager', 'Joaquín · Gerente'),
  door: L('Puerta de la sala de servidores', 'Server room door', 'Porta da sala de servidores'),
  cabinet: L('Archivador', 'Filing cabinet', 'Gaveteiro'),
  workDesk: L('Puesto de trabajo', 'Workstation', 'Estação de trabalho'),
  armchair: L('Sillón', 'Armchair', 'Poltrona'),
  execDesk: L('Escritorio de Joaquín', "Joaquín's desk", 'Mesa do Joaquín'),
  lamp: L('Lámpara', 'Lamp', 'Luminária'),
};
// Los NPC sentados quedan más abajo (piernas tras el escritorio); de lado, un poco menos
const seatDy = (n) => n.seatDy ?? (n.seated ? 14 : 0);
const GLOW = { locked: 0xffc83d, ransom: 0xff3b5c, unlocked: 0xd4d4d4, on: 0x2bff88, terminal: 0x2bff88, siem: 0xff3b5c, off: 0 };
const ITEMS = {
  usb: { name: L('USB sospechoso', 'Suspicious USB', 'USB suspeito'), color: 0xd11f3a },
  phone: { name: L('Teléfono de Pedro', "Pedro's phone", 'Celular do Pedro'), color: 0xd4d4d4 },
  card: { name: L('Tarjeta de TI', 'IT access card', 'Cartão de TI'), color: 0x00e5ff },
  envelope: { name: L('Credencial de emergencia', 'Emergency credential', 'Credencial de emergência'), color: 0xe8dcc0 },
  paper: { name: L('Papel con claves', 'Password note', 'Papel com senhas'), color: 0xf7f5ee },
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
    ambient.resume();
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
    ambient.stop();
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
    const t = ptxt(L('💾 PROGRESO GUARDADO', '💾 PROGRESS SAVED', '💾 PROGRESSO SALVO'), { size: 22, color: SEK.green, anchor: [1, 0.5], x: W - 30, y: H - 30, spacing: 2 });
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
    this.quests = new Map((save.quests ?? []).filter(([id]) => S.QUESTS[id]));
    this.timeLeft = save.timeLeft;
    this.errors = save.errors ?? 0;
    this.actNum = this.currentAct();
    this.loadMap(save.mapId, save.pos);
    this.mode = 'explore';
    this.toast(L('▶ PARTIDA RECUPERADA', '▶ GAME RESTORED', '▶ JOGO RECUPERADO'), SEK.green);
  }

  // ═════════════════════════ Mapas ═════════════════════════

  loadMap(id, at) {
    for (const c of this.room.removeChildren()) c.destroy({ children: true });
    this.mapId = id;
    this.map = MAPS[id];
    if (id === 'gerencia') this.f.visitedGerencia = true;
    this.grid = this.map.grid();
    this.cells = new Map();
    this.monitors = {};
    this.alarmGlows = [];
    this.hideables = {};
    this.plants = [];
    this.steamers = [];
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
      if (p.rug) {
        // alfombra: sobre el piso, debajo de muebles y personajes
        const r = new Sprite(rugTex(p.w, p.h, p.rug));
        r.position.set(p.x * T, p.y * T);
        floor.addChild(r);
        continue;
      }
      if (p.decor) {
        // objeto pequeño sobre un mueble (sin celda propia)
        const d = new Sprite(hasProp2(p.tex) ? propTex2(p.tex) : propTex(p.tex));
        d.position.set(p.x * T, p.y * T + (p.dy ?? 0));
        d.zIndex = p.z * T;
        this.ents.addChild(d);
        const hide = (sp) => p.hideIf && (this.hideables[p.hideIf] ??= []).push(sp);
        hide(d);
        if (p.sparkle) hide(this.addAnim(sparkleFrames(), d.x, d.y - 6, d.zIndex + 0.2, 0.12));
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
      if (p.tex === 'plant') {
        s.pivot.set(24, tex.height);
        s.position.set(x + 24, y + tex.height);
        s.ph = Math.random() * 6;
        this.plants.push(s);
      }
      if (p.tex === 'coffee') this.steamers.push({ x: x + 24, y: y + 42, z: s.zIndex + 1, t: 0 });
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
      const hide = (sp) => p.hideIf && (this.hideables[p.hideIf] ??= []).push(sp);
      hide(s);
      if (anim) hide(this.addAnim(anim(), x, y, s.zIndex + 0.1, p.anim === 'bubbles' ? 0.08 : 0.06));
      if (p.sparkle) hide(this.addAnim(sparkleFrames(), x, y - 8, s.zIndex + 0.2, 0.12));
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

    // Puertas: se abren solas al acercarte (si no están bloqueadas)
    this.doors = [];
    for (const ex of this.map.exits) {
      const top = ex.y <= 2;
      const frames = top ? exitDoorFrames() : bottomExitFrames();
      const sp = new Sprite(frames[0]);
      sp.position.set(ex.x * T, top ? (ex.y - 1) * T : ex.y * T);
      sp.zIndex = top ? 0.5 : -1;
      this.ents.addChild(sp);
      const led = new Graphics();
      led.position.set(ex.x * T + 24, top ? (ex.y - 1) * T + 10 : ex.y * T + 44);
      led.zIndex = sp.zIndex + 0.1;
      this.ents.addChild(led);
      if (ex.sign) {
        // letrero sobre la puerta (o bajo la salida inferior)
        const txtSign = ptxt(ex.sign, { size: 18, color: SEK.green, anchor: 0.5, spacing: 2 });
        const w = Math.ceil(txtSign.width) + 14;
        const plate = new Container();
        plate.addChild(new Graphics().roundRect(-w / 2, -10, w, 20, 3).fill(0x0a0a0a).stroke({ width: 1, color: SEK.green, alpha: 0.6 }), txtSign);
        plate.position.set(ex.x * T + 24, top ? (ex.y - 1) * T - 8 : ex.y * T + 30);
        plate.zIndex = top ? 0.6 : 99990;
        this.ents.addChild(plate);
      }
      this.doors.push({ kind: top ? 'top' : 'bottom', ex, x: ex.x, y: ex.y, sprite: sp, frames, led, open: 0 });
    }
    for (let y = 0; y < RH; y++) {
      for (let x = 0; x < RW; x++) {
        if (this.grid[y][x] !== 'D') continue;
        const frames = serverDoorFrames();
        const sp = new Sprite(frames[0]);
        sp.position.set(x * T, y * T);
        sp.zIndex = 1;
        this.ents.addChild(sp);
        const led = new Graphics();
        led.position.set(x * T - 6, y * T + 22);
        led.zIndex = 2;
        this.ents.addChild(led);
        this.doors.push({ kind: 'server', x, y, sprite: sp, frames, led, open: 0 });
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
    this.p = { x: at.x, y: at.y, px: 0, py: 0, vx: 0, vy: 0, dir: at.dir, moving: false, walk: 0, stride: 0, frames };
    this.p.shadow = new Graphics().ellipse(0, 0, 14, 5).fill({ color: 0x000000, alpha: 0.28 });
    this.p.sprite = new Sprite(frames[at.dir][1]);
    this.p.sprite.anchor.set(0.5, 1);
    this.ents.addChild(this.p.shadow, this.p.sprite);
    this.place(at.x, at.y);

    // Popup de interacción: "!" y el nombre de lo que tienes enfrente, en una sola tarjeta
    this.tag = new Container();
    this.tag.bg = new Graphics();
    this.tag.icon = new Container();
    this.tag.icon.addChild(new Graphics().circle(0, 0, 10).fill(0xd11f3a).stroke({ width: 2, color: 0xffffff }), ptxt('!', { size: 24, color: 0xffffff, anchor: 0.5, y: -1 }));
    this.tag.caption = ptxt('', { size: 22, color: SEK.text, anchor: [0, 0.5] });
    this.tag.addChild(this.tag.bg, this.tag.icon, this.tag.caption);
    this.tag.zIndex = 99999;
    this.tag.visible = false;
    this.tag.current = null;
    this.ents.addChild(this.tag);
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
    n.sprite.position.set(fx * T + 24, fy * T + 46 + seatDy(n));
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

  drawDoorLed() {}

  /** Globo con un emote sobre un NPC ('!', '?', '...', '♪'). */
  emote(n, kind, dur = 1.6) {
    if (!n?.sprite || n.sprite.destroyed) return;
    n.emoteC?.destroy({ children: true });
    const c = new Container();
    const col = { '!': 0xd11f3a, '?': 0x3a78d8, '...': 0x2a2a2a, '♪': 0x00b060 }[kind] ?? 0x2a2a2a;
    const w = kind === '...' ? 38 : 28;
    c.addChild(new Graphics().roundRect(-w / 2, -26, w, 24, 8).fill(0xffffff).stroke({ width: 2, color: 0x23202a }).poly([-4, -3, 4, -3, 0, 4]).fill(0xffffff));
    c.addChild(ptxt(kind, { size: kind === '...' ? 26 : 24, color: col, anchor: 0.5, y: kind === '...' ? -18 : -14 }));
    c.zIndex = 99990;
    c.scale.set(0);
    this.ents.addChild(c);
    n.emoteC = c;
    n.emoteLife = dur;
    tween(c.scale, { x: 1, y: 1 }, { dur: 220, fn: ease.outBack, owner: c });
    sfx.pop?.();
  }

  updateEmotes(dt) {
    const f = this.f;
    for (const n of this.npcs ?? []) {
      if (n.emoteC && !n.emoteC.destroyed) {
        n.emoteC.position.set(n.sprite.x, n.sprite.y - 50 - Math.abs(Math.sin(this.time * 4)) * 2);
        n.emoteLife -= dt;
        if (n.emoteLife <= 0) {
          const c = n.emoteC;
          n.emoteC = null;
          tween(c, { alpha: 0 }, { dur: 200 }).then(() => !c.destroyed && c.destroy({ children: true }));
        }
      }
      if (this.mode !== 'explore' || n.talking || n.walking) continue;
      // Emotes automáticos según la situación de cada personaje
      const near = Math.hypot(n.x * T + 24 - this.p.px, n.y * T + 40 - this.p.py) < T * 3.2;
      if (n.id === 'marco' && near && !n.sawYou) {
        n.sawYou = true;
        this.emote(n, '!', 1.2);
        continue;
      }
      n.emoteCd = (n.emoteCd ?? 2 + Math.random() * 3) - dt;
      if (n.emoteCd > 0) continue;
      n.emoteCd = 6 + Math.random() * 4;
      const kind =
        n.id === 'luis' && !f.metLuis ? '!' :
        n.id === 'marco' && !f.intruder ? '...' :
        n.id === 'camila' && f.act2 && !f.origin ? '!' :
        n.id === 'joaquin' && !f.deepfake ? '...' :
        n.id === 'pablo' ? '♪' : null;
      if (kind) this.emote(n, kind);
    }
  }

  /** Anima las puertas: se abren al acercarte y se cierran al alejarte. */
  updateDoors(dt) {
    const p = this.p;
    for (const d of this.doors ?? []) {
      const locked = d.kind === 'server' ? !this.f.doorOpen : d.kind === 'top' && this.exitLocked(d.x, d.y);
      if (d.kind === 'bottom') {
        d.sprite.texture = d.frames[Math.floor(this.time * 5) % d.frames.length];
      } else {
        const cx = d.x * T + 24;
        const cy = d.kind === 'top' ? d.y * T + 44 : d.y * T + 30;
        const near = this.mode !== 'intro' && Math.hypot(p.px - cx, p.py - cy) < T * 1.75;
        const want = near && !locked ? 1 : 0;
        if (want && d.open === 0) sfx.slide();
        d.open = Math.max(0, Math.min(1, d.open + (want ? 1 : -1) * dt * 4.5));
        d.sprite.texture = d.frames[Math.round(d.open * (d.frames.length - 1))];
      }
      // LED: rojo bloqueada, verde disponible (parpadea suave)
      const col = locked ? 0xff3b5c : 0x2bff88;
      const a = locked ? 0.6 + Math.sin(this.time * 6) * 0.4 : 1;
      if (d.kind === 'server') d.led.clear().roundRect(0, 0, 8, 12, 2).fill(0x0b0c0e).rect(2, 3, 4, 4).fill({ color: col, alpha: a });
      else if (d.kind === 'top') d.led.clear().rect(-14, 0, 28, 2).fill({ color: col, alpha: a });
      else d.led.clear();
    }
  }

  /** Ubica al agente en una casilla (coordenadas de casilla). */
  place(fx, fy) {
    const p = this.p;
    p.px = fx * T + T / 2;
    p.py = fy * T + T - 2;
    p.x = Math.round(fx);
    p.y = Math.round(fy);
    p.vx = 0;
    p.vy = 0;
    this.drawPlayer();
  }

  drawPlayer() {
    const p = this.p;
    const x = Math.round(p.px);
    const y = Math.round(p.py);
    p.sprite.position.set(x, y);
    p.shadow.position.set(x, y - 2);
    p.sprite.zIndex = p.py + 2;
    p.shadow.zIndex = p.sprite.zIndex - 0.5;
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

  /** Mientras la agente no conozca a alguien (o de quién es algo), se muestra un nombre genérico. */
  unknownName(id) {
    const f = this.f;
    const map = {
      luis: !f.metLuis && L('Guardia', 'Guard', 'Segurança'),
      camila: !f.metCamila && L('Compañera de oficina', 'Coworker', 'Colega de escritório'),
      pablo: !f.metPablo && L('Especialista de TI', 'IT specialist', 'Especialista de TI'),
      joaquin: !f.deepfake && L('Gerente', 'Manager', 'Gerente'),
      pcPedro: !this.knowPedro() && L('Computador', 'Computer', 'Computador'),
      pcCamila: !f.metCamila && L('Computador', 'Computer', 'Computador'),
      pcAndres: !f.knowAndres && L('Computador apagado', 'Switched-off computer', 'Computador desligado'),
      joaquinPhone: !f.deepfake && L('Celular', 'Cell phone', 'Celular'),
      execDesk: !f.deepfake && L('Escritorio del gerente', "Manager's desk", 'Mesa do gerente'),
      laptop: !f.deepfake && L('Laptop del gerente', "Manager's laptop", 'Notebook do gerente'),
    };
    return map[id] || null;
  }

  /** Nombre visible de lo que hay enfrente (para la etiqueta junto al "!"). */
  targetName(tgt) {
    if (this.grid[tgt.y]?.[tgt.x] === 'D') return NAMES.door;
    if (tgt.exit) return tgt.exit.label ?? null;
    if (tgt.npc) return this.unknownName(tgt.npc.id) ?? NAMES[tgt.npc.id] ?? null;
    const act = this.cells.get(`${tgt.x},${tgt.y}`)?.act;
    if (act === 'phoneSpot') return this.f.hasPhone ? NAMES.cabinet : this.knowPedro() ? L('Teléfono de Pedro', "Pedro's phone", 'Celular do Pedro') : L('Teléfono', 'Phone', 'Celular');
    return this.unknownName(act) ?? NAMES[act] ?? null;
  }

  /** Lo que hay justo frente al agente (sondea delante de sus pies). */
  frontTarget() {
    const p = this.p;
    const [dx, dy] = DIRS[p.dir];
    const cx = p.px;
    const cy = p.py - 10;
    for (const reach of [0.6, 0.95]) {
      const x = Math.floor((cx + dx * reach * T) / T);
      const y = Math.floor((cy + dy * reach * T) / T);
      if (x === p.x && y === p.y) continue;
      if (this.grid[y]?.[x] === 'D') return this.f.doorOpen ? null : { x, y };
      if (this.grid[y]?.[x] === 'X') {
        const exit = this.map.exits.find((ex) => ex.x === x && ex.y === y);
        if (exit) return { x, y, exit, prop: { wall: exit.y <= 2 } };
      }
      const c = this.cells.get(`${x},${y}`);
      if (c?.act) return { x, y, prop: c.prop, npc: c.npc };
    }
    return null;
  }

  /** Cambio de sala con fundido a negro. */
  /** Cortina de cuadros que se cierra (o abre) en onda desde un punto de la pantalla. */
  wipe(closing, cx, cy, dur = 320) {
    return new Promise((resolve) => {
      const c = this.wipeLayer ?? (this.wipeLayer = new Container());
      if (!c.parent) this.addChildAt(c, this.getChildIndex(this.topHud));
      c.removeChildren().forEach((ch) => ch.destroy());
      const S = 64;
      const cells = [];
      let maxD = 0;
      for (let y = 0; y < H; y += S) {
        for (let x = 0; x < W; x += S) {
          const g = new Graphics().rect(-S / 2, -S / 2, S, S).fill(0x050505);
          g.position.set(x + S / 2, y + S / 2);
          const d = Math.hypot(x + S / 2 - cx, y + S / 2 - cy);
          maxD = Math.max(maxD, d);
          g.d = d;
          g.scale.set(closing ? 0 : 1);
          c.addChild(g);
          cells.push(g);
        }
      }
      const t0 = performance.now();
      const tick = () => {
        if (this.destroyed) return resolve();
        const k = (performance.now() - t0) / dur;
        for (const g of cells) {
          const local = Math.max(0, Math.min(1, k * 1.8 - (closing ? 1 - g.d / maxD : g.d / maxD) * 0.8));
          const e = 1 - Math.pow(1 - local, 3);
          g.scale.set(closing ? e : 1 - e);
          g.rotation = (closing ? 1 - e : e) * 0.6;
        }
        if (k < 1) requestAnimationFrame(tick);
        else {
          if (!closing) c.removeChildren().forEach((ch) => ch.destroy());
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });
  }

  /** Tarjeta con el nombre de la sala al entrar. */
  roomCard(name) {
    const c = new Container();
    const t = ptxt(name.toUpperCase(), { size: 40, color: SEK.text, spacing: 6, anchor: 0.5 });
    const sub = ptxt(this.mapId === 'lobby' ? L('SEK · Planta baja', 'SEK · Ground floor', 'SEK · Térreo') : L('SEK · Piso 4', 'SEK · 4th floor', 'SEK · Andar 4'), { size: 20, color: SEK.green, spacing: 3, anchor: [0, 0.5], y: 30 });
    const w = Math.max(t.width, sub.width) + 80;
    const bg = new Graphics().rect(-w / 2, -30, w, 76).fill({ color: SEK.bg, alpha: 0.9 }).rect(-w / 2, -30, w, 3).fill(SEK.green).rect(-w / 2, 44, w, 2).fill({ color: SEK.green, alpha: 0.4 });
    t.position.set(0, -2);
    sub.anchor.set(0.5);
    sub.position.set(0, 30);
    c.addChild(bg, t, sub);
    c.position.set(W / 2, 30);
    c.alpha = 0;
    this.hudFx.addChild(c);
    tween(c, { y: 92, alpha: 1 }, { dur: 380, fn: ease.outCubic })
      .then(() => tween(c, { y: 60, alpha: 0 }, { dur: 380, delay: 1500 }))
      .then(() => !c.destroyed && c.destroy({ children: true }));
  }

  async travel(exit) {
    this.mode = 'overlay';
    this.held = [];
    sfx.door();
    sfx.whoosh?.();
    const sx = OX + this.p.px;
    const sy = this.p.py - 24;
    await this.wipe(true, sx, sy);
    this.loadMap(exit.to, exit.at);
    music.stinger?.('door');
    await this.wipe(false, OX + this.p.px, this.p.py - 24);
    this.mode = 'explore';
    this.roomCard(this.map.name);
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
    // Misiones en pantalla: principales y secundarias por separado, con una breve descripción
    const active = S.QUEST_ORDER.filter((id) => this.quests.get(id) === 'active');
    const mains = active.filter((id) => S.QUESTS[id].main);
    const sides = active.filter((id) => !S.QUESTS[id].main).slice(0, 2);
    const expanded = this.questsExpanded !== false;
    const PW = 300;
    const rows = [];
    let y = 9;
    const section = (label, color) => {
      rows.push(ptxt(label, { size: 17, color, x: 20, y, spacing: 2 }));
      y += 19;
    };
    const quest = (id, main) => {
      const q = S.QUESTS[id];
      const title = ptxt(`${main ? '◆' : '◇'} ${q.title}`, { size: 20, color: main ? SEK.text : 0xd4d4d4, x: 20, y, wrap: PW - 22 });
      rows.push(title);
      y += title.height;
      if (expanded) {
        const desc = ptxt(q.desc, { size: 17, color: SEK.dim, x: 34, y, wrap: PW - 40 });
        rows.push(desc);
        y += desc.height;
      }
      // sub-tareas: se van marcando a medida que se cumplen
      const steps = main ? this.questSteps(id) : [];
      if (steps.length > 1 || (steps.length === 1 && expanded)) {
        y += 2;
        for (const st of steps) {
          const box = new Graphics().rect(36, y + 5, 11, 11).stroke({ width: 2, color: st.done ? SEK.lime : 0x8a8a8a });
          if (st.done) box.moveTo(38, y + 10).lineTo(41, y + 13).lineTo(46, y + 6).stroke({ width: 2, color: SEK.lime });
          const lt = ptxt(st.label, { size: 18, color: st.done ? 0x6f8f7a : SEK.text, x: 54, y, wrap: PW - 60 });
          rows.push(box, lt);
          if (st.done) rows.push(new Graphics().rect(54, y + 11, lt.width, 1).fill({ color: 0x6f8f7a, alpha: 0.8 }));
          y += lt.height + 1;
        }
      }
      y += 4;
    };
    if (mains.length) {
      section(mains.length > 1 ? L('MISIONES PRINCIPALES', 'MAIN QUESTS', 'MISSÕES PRINCIPAIS') : L('MISIÓN PRINCIPAL', 'MAIN QUEST', 'MISSÃO PRINCIPAL'), SEK.green);
      mains.forEach((id) => quest(id, true));
    }
    if (sides.length) {
      if (mains.length) {
        rows.push(new Graphics().rect(22, y, PW - 30, 1).fill({ color: 0xffffff, alpha: 0.12 }));
        y += 8;
      }
      section(L('SECUNDARIAS', 'SIDE QUESTS', 'SECUNDÁRIAS'), 0xffc83d);
      sides.forEach((id) => quest(id, false));
    }
    if (!active.length) {
      section(L('MISIONES', 'QUESTS', 'MISSÕES'), SEK.green);
      rows.push(ptxt(L('— explora y habla con la gente —', '— explore and talk to people —', '— explore e fale com as pessoas —'), { size: 20, color: SEK.dim, x: 22, y }));
      y += 26;
    }
    const panelBg = new Graphics().roundRect(10, 6, PW, y, 6).fill({ color: SEK.bg, alpha: 0.72 }).rect(10, 12, 2, y - 12).fill(SEK.green);
    this.objBox.addChild(panelBg, ...rows);
    this.objBox.panelH = y + 6;

    for (const c of this.hintBox.removeChildren()) c.destroy();
    if (this.hintTimer > 0) {
      const t1 = ptxt(L('> PISTA', '> HINT', '> DICA'), { size: 24, color: SEK.green, x: 500, y: 8, spacing: 2 });
      const t2 = ptxt(S.hint(f).toUpperCase(), { size: 24, color: SEK.text, x: 500, y: 34, wrap: 540 });
      this.hintBox.addChild(
        new Graphics().rect(494, 8, t1.width + 12, 26).fill({ color: SEK.bg, alpha: 0.82 }),
        new Graphics().rect(494, 34, t2.width + 12, t2.height + 2).fill({ color: SEK.bg, alpha: 0.82 }).rect(494, 34, 3, t2.height + 2).fill(SEK.green),
        t1,
        t2
      );
    } else {
      const k = ptxt(L('H · PISTA     TAB · MENÚ', 'H · HINT     TAB · MENU', 'H · DICA     TAB · MENU'), { size: 22, color: SEK.dim, x: 500, y: 10, spacing: 1 });
      this.hintBox.addChild(new Graphics().rect(494, 8, k.width + 12, 26).fill({ color: SEK.bg, alpha: 0.7 }), k);
    }

    const nb = Object.keys(f.bonus ?? {}).length;
    this.bonusTxt.text = L(`★ BUENAS PRÁCTICAS ${nb}/${S.BONUSES.length}`, `★ GOOD PRACTICES ${nb}/${S.BONUSES.length}`, `★ BOAS PRÁTICAS ${nb}/${S.BONUSES.length}`);

    // Inventario
    for (const c of this.invBox.removeChildren()) c.destroy({ children: true });
    if (this.items.length) {
      const bg = new Graphics().roundRect(10, H - 62, 16 + this.items.length * 56, 52, 8).fill({ color: 0x000000, alpha: 0.72 });
      this.invBox.addChild(bg, ptxt(L('OBJETOS · TAB', 'ITEMS · TAB', 'ITENS · TAB'), { size: 20, color: SEK.green, x: 18, y: H - 84, spacing: 2 }));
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
    music.stinger?.('item');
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
    await this.say([L(`¡Obtuviste: ${name}!`, `You got: ${name}!`, `Você obteve: ${name}!`), desc]);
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
    sfx.shake?.();
    music.stinger?.('bad');
    this.shakeT = 0.35;
    this.flash(0xff2040, 0.35);
    this.timerTxt.scale.set(1.35);
    tween(this.timerTxt.scale, { x: 1, y: 1 }, { dur: 400, fn: ease.outBack, owner: this.timerTxt });
  }

  /** Destello de color en los bordes de la pantalla (viñeta). */
  flash(color, alpha = 0.3, dur = 500) {
    const g = new Graphics();
    for (let k = 0; k < 10; k++) g.rect(k * 8, k * 8, W - k * 16, H - k * 16).stroke({ width: 8, color, alpha: 0.13 * (1 - k / 10) });
    g.alpha = alpha / 0.3;
    this.hudFx.addChild(g);
    tween(g, { alpha: 0 }, { dur }).then(() => !g.destroyed && g.destroy());
    return g;
  }

  /** Estallido de chispas (buenas prácticas, objetos). */
  sparkles(x, y, color = SEK.lime, n = 16) {
    for (let k = 0; k < n; k++) {
      const g = new Graphics().rect(-2, -2, 4, 4).fill(k % 3 ? color : 0xffffff);
      g.position.set(x, y);
      this.hudFx.addChild(g);
      const a = (k / n) * Math.PI * 2 + Math.random() * 0.3;
      const r = 40 + Math.random() * 50;
      tween(g, { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, alpha: 0, rotation: 3 }, { dur: 700 + Math.random() * 300, fn: ease.outCubic }).then(() => !g.destroyed && g.destroy());
    }
  }

  /** Buena práctica opcional: suma tiempo y se cuenta en los resultados. */
  bonus(id) {
    this.f.bonus = this.f.bonus ?? {};
    if (this.f.bonus[id]) return;
    this.f.bonus[id] = true;
    this.timeLeft += S.BONUS_TIME;
    sfx.win();
    sfx.sparkle?.();
    music.stinger?.('good');
    this.flash(SEK.lime, 0.28, 700);
    this.sparkles(W - 109, 46, SEK.lime, 20);
    const t = txt(`+${fmt(S.BONUS_TIME)}`, { font: PIXEL, size: 48, color: SEK.lime, anchor: 0.5, x: W - 109, y: 150 });
    this.fx.addChild(t);
    tween(t, { y: 190, alpha: 0 }, { dur: 1600, fn: ease.outCubic }).then(() => !t.destroyed && t.destroy());
    this.toast(L(`★ BUENA PRÁCTICA: ${S.BONUSES.find((b) => b.id === id).label}`, `★ GOOD PRACTICE: ${S.BONUSES.find((b) => b.id === id).label}`, `★ BOA PRÁTICA: ${S.BONUSES.find((b) => b.id === id).label}`), SEK.lime);
    this.refreshHud();
  }

  complete(id) {
    if (this.f[id]) return;
    this.f[id] = true;
    this.refreshHud();
  }

  /** Descubre una misión nueva (aparece en el HUD y en el diario). */
  /** ¿Se pueden asignar/cerrar misiones ahora? Solo explorando y sin diálogos ni paneles abiertos. */
  questsFree() {
    return this.mode === 'explore' && !this.stack.length && !this.cinema;
  }

  /** Sub-tareas visibles de una misión principal y si la misión está completa. */
  questSteps(id) {
    const q = S.QUESTS[id];
    if (!q?.steps) return [];
    return q.steps.filter((st) => !st.show || st.show(this.f) || st.done(this.f)).map((st) => ({ label: st.label, done: !!st.done(this.f) }));
  }

  questDone(id) {
    const q = S.QUESTS[id];
    return !!q?.steps && q.steps.every((st) => st.done(this.f));
  }

  discover(id) {
    if (this.quests.has(id) || !S.QUESTS[id]) return;
    if (!this.questsFree()) {
      // se asigna cuando termine el diálogo o el panel en curso
      (this.pendingQuests ??= new Set()).add(id);
      return;
    }
    this.quests.set(id, 'active');
    music.stinger?.('quest');
    this.questPopup(L('NUEVA MISIÓN', 'NEW QUEST', 'NOVA MISSÃO'), S.QUESTS[id], false);
    this.refreshHud();
  }

  /** Resuelve una misión secundaria (bien o con errores). */
  resolveSide(id, good) {
    this.discover(id);
    if (this.quests.get(id) !== 'active') return;
    this.quests.set(id, good ? 'done' : 'failed');
    if (good) this.questPopup(L('MISIÓN COMPLETADA', 'QUEST COMPLETE', 'MISSÃO CONCLUÍDA'), S.QUESTS[id], true);
    this.pendingSave = true;
    this.refreshHud();
  }

  /** Revisa qué misiones se completaron y cuáles se desbloquean (cadena de la historia). */
  syncQuests() {
    if (!this.questsFree()) {
      this.needSync = true;
      return;
    }
    this.needSync = false;
    const f = this.f;
    // secundarias descubiertas durante un diálogo
    for (const id of this.pendingQuests ?? []) this.discover(id);
    this.pendingQuests?.clear();
    // principales: siempre en orden; la siguiente se asigna al completar la anterior
    for (const id of S.QUEST_ORDER) {
      const q = S.QUESTS[id];
      if (!q.main) continue;
      const st = this.quests.get(id);
      if (st === 'done') continue;
      if (!st) {
        if (!q.unlock(f)) break;
        this.discover(id);
      }
      if (this.questDone(id)) {
        this.quests.set(id, 'done');
        music.stinger?.('questDone');
        this.questPopup(L('MISIÓN COMPLETADA', 'QUEST COMPLETE', 'MISSÃO CONCLUÍDA'), q, true);
        this.pendingSave = true;
        continue;
      }
      break;
    }
  }

  /** ¿Está activa (o terminada) la misión principal? Sirve para respetar el orden de la historia. */
  reached(id) {
    return this.quests.has(id);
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
    const quests = S.QUEST_ORDER.filter((id) => this.quests.has(id)).map((id) => ({ id, ...S.QUESTS[id], status: this.quests.get(id), stepList: this.questSteps(id) }));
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
      // aparición suave de cualquier panel (puzles, mochila, minijuego)
      o.alpha = 0;
      tween(o, { alpha: 1 }, { dur: 160 });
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

  /** Reproduce una cinemática sin cambiar el modo del juego (el reloj se detiene). */
  cinematic(Scene) {
    return new Promise((resolve) => {
      this.cinema = true;
      this.held = [];
      const topWas = this.topHud.visible;
      this.topHud.visible = false;
      const c = new Scene(() => {
        this.stack = this.stack.filter((x) => x !== c);
        if (!c.destroyed) c.destroy({ children: true });
        this.cinema = false;
        this.topHud.visible = topWas;
        resolve();
      });
      this.stack.push(c);
      this.overlays.addChild(c);
    });
  }

  async intro() {
    await this.cinematic(ArrivalCutscene);
    await this.blackText(S.INTRO);
    this.banner(S.ACTS[0].title);
    await this.say(L(['(Primer día en SEK... y el SOC ya reporta actividad extraña. Mejor hablo con el guardia.)', 'Muévete con WASD o las flechas. Interactúa con E o Espacio. Tab abre tus objetos y misiones; H muestra una pista.'], ['(First day at SEK... and the SOC is already reporting strange activity. I should talk to the guard.)', 'Move with WASD or the arrow keys. Interact with E or Space. Tab opens your items and quests; H shows a hint.'], ['(Primeiro dia na SEK... e o SOC já reporta atividade estranha. Melhor falar com o segurança.)', 'Mova-se com WASD ou as setas. Interaja com E ou Espaço. Tab abre seus itens e missões; H mostra uma dica.']));
    this.mode = 'explore';
  }

  async startAct2() {
    this.f.act2 = true;
    await this.cinematic(OutbreakCutscene);
    sfx.alarm();
    await this.say(S.ACT2_INTRO);
    this.refreshHud();
  }

  async interact() {
    const t = this.frontTarget();
    if (!t) return;
    if (this.grid[t.y][t.x] === 'D') return this.act('door');
    if (t.exit) {
      if (this.exitLocked(t.x, t.y)) return this.warnExit();
      return this.travel(t.exit);
    }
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
    // primero la lógica propia del objeto (si la tiene); si no, su descripción
    const h = this[`act_${id}`];
    if (h) return h.call(this);
    if (S.FLAVOR[id]) return this.say(S.FLAVOR[id]);
  }

  // ─────────────── Acto I: Recepción ───────────────

  async act_luis() {
    const f = this.f;
    if (!f.metLuis) {
      await this.say(S.luisLine(f), { speaker: L('Guardia', 'Guard', 'Segurança') });
      f.metLuis = true;
      this.refreshHud();
      return;
    }
    if (this.items.includes('usb')) {
      this.removeItem('usb');
      await this.say(L(['Me entregas el USB sin conectarlo.', '"Buena decisión. Un USB tirado con una etiqueta tentadora es un truco clásico: se llama baiting. TI lo analizará en un equipo aislado."'], ['You hand over the USB without plugging it in.', '"Good call. A USB left lying around with a tempting label is a classic trick: it\'s called baiting. IT will analyze it on an isolated machine."'], ['Você entrega o USB sem conectá-lo.', '"Boa decisão. Um USB largado com uma etiqueta tentadora é um truque clássico: se chama baiting. A TI vai analisá-lo em uma máquina isolada."']), { speaker: 'Luis' });
      this.complete('usb');
      return;
    }
    return this.say(S.luisLine(f), { speaker: 'Luis' });
  }

  async act_marco() {
    const f = this.f;
    if (!f.metLuis) {
      return this.say(L(['"¡Hola! ¿Trabajas aquí? Necesito subir a la oficina..."', '(Recién llego. Primero debería presentarme con el guardia del mesón.)'], ['"Hi! Do you work here? I need to get up to the office..."', "(I just got here. I should introduce myself to the guard at the front desk first.)"], ['"Oi! Você trabalha aqui? Preciso subir até o escritório..."', '(Acabei de chegar. Primeiro devo me apresentar ao segurança da recepção.)']), { speaker: L('Técnico', 'Technician', 'Técnico') });
    }
    f.askedMarco = true;
    this.refreshHud();
    if (!f.askedId) {
      await this.say(S.MARCO_ASK, { speaker: f.metMarco ? 'Marco' : L('Técnico', 'Technician', 'Técnico') });
      f.metMarco = true;
      const i = await this.ask(L('¿Qué haces?', 'What do you do?', 'O que você faz?'), S.MARCO_CHOICES);
      if (i === 0) {
        this.penalty(45);
        return this.say(L(['Eso se llama TAILGATING: colarse detrás de alguien con acceso.', 'Nunca dejes pasar a nadie sin credencial, aunque parezca amable o tenga prisa. Mejor verifica quién es.'], ['That\'s called TAILGATING: slipping in behind someone with access.', 'Never let anyone in without a badge, even if they seem nice or in a hurry. Verify who they are.'], ['Isso se chama TAILGATING: entrar colado em alguém que tem acesso.', 'Nunca deixe ninguém passar sem crachá, mesmo que pareça simpático ou esteja com pressa. Verifique quem é.']));
      }
      if (i === 2) return this.say(L('"El guardia está ocupado, amigo... solo necesito que me abras."', '"The guard is busy, pal... I just need you to open the door."', '"O segurança está ocupado, amigo... só preciso que você abra pra mim."'), { speaker: 'Marco' });
      f.askedId = true;
      this.refreshHud();
      await this.say(L('"Claro, aquí tiene."', '"Sure, here you go."', '"Claro, aqui está."'), { speaker: 'Marco' });
      await this.show(fakeBadge());
      return this.say(L('Una credencial de "PrintFix" sin fecha de vigencia... ¿Será un proveedor autorizado? Debería revisar el sistema de visitas del mesón.', 'A "PrintFix" badge with no expiry date... Is this an authorized vendor? I should check the visitor system at the front desk.', 'Um crachá da "PrintFix" sem data de validade... Será um fornecedor autorizado? Devo checar o sistema de visitas da recepção.'));
    }
    if (!f.checkedVisitors) return this.say(L('"¿Y? ¿Me deja pasar o no?"', '"So? Are you letting me in or not?"', '"E aí? Vai me deixar passar ou não?"'), { speaker: 'Marco' });
    const i = await this.ask(L('Revisaste el sistema de visitas. ¿Qué le dices a Marco?', 'You checked the visitor system. What do you tell Marco?', 'Você checou o sistema de visitas. O que diz ao Marco?'), S.MARCO_CONFRONT);
    if (i === 1) {
      this.penalty(45);
      return this.say(L('Dejar pasar a alguien no autorizado "solo esta vez" es exactamente lo que busca un intruso. ¡Repiénsalo!', 'Letting someone unauthorized in "just this once" is exactly what an intruder wants. Think again!', 'Deixar alguém não autorizado entrar "só desta vez" é exatamente o que um invasor quer. Pense de novo!'));
    }
    if (i === 2) {
      this.penalty(20);
      return this.say(L('Nunca verifiques con los datos que te da el propio sospechoso: el número de su tarjeta podría ser de un cómplice. Usa los canales oficiales.', 'Never verify using details the suspect gives you: the number on their card could belong to an accomplice. Use official channels.', 'Nunca verifique com os dados que o próprio suspeito fornece: o número do cartão dele pode ser de um cúmplice. Use os canais oficiais.'));
    }
    await this.say(L(['"Eh... bueno... mejor vuelvo otro día. ¡Adiós!"'], ['"Uh... well... I\'ll come back another day. Bye!"'], ['"Hã... bom... melhor eu voltar outro dia. Tchau!"']), { speaker: 'Marco' });
    const m = this.npc('marco');
    this.mode = 'overlay';
    const tail = [[16, 7], [15, 7], [14, 7], [13, 7], [13, 8], [13, 9], [13, 10], [13, 11], [13, 12], [13, 13]];
    const routes = [
      [[18, 4], [18, 5], [17, 5], [17, 6], [17, 7], ...tail],
      [[17, 3], [16, 3], [16, 4], [16, 5], [16, 6], ...tail],
    ];
    const occ = this.footTiles(this.p.px, this.p.py);
    const free = routes.find((r) => !r.some(([x, y]) => occ.some(([a, b]) => a === x && b === y)));
    if (free) await this.walkNpc(m, free);
    this.removeNpc(m);
    this.mode = 'explore';
    await this.say(L(['Marco sale apresurado por la puerta principal.', 'Luis: "¡Bien hecho! Ante la duda, siempre verifica con el sistema oficial. Aviso a seguridad para revisar las cámaras."'], ['Marco hurries out through the main entrance.', 'Luis: "Well done! When in doubt, always check the official system. I\'ll ask security to review the cameras."'], ['Marco sai às pressas pela entrada principal.', 'Luis: "Muito bem! Na dúvida, sempre verifique no sistema oficial. Vou pedir à segurança que revise as câmeras."']));
    this.complete('intruder');
  }

  async act_visitorPC() {
    await this.show(paper(L('SISTEMA DE VISITAS', 'VISITOR SYSTEM', 'SISTEMA DE VISITAS'), S.VISITOR_SYSTEM.slice(1), { w: 680, h: 540 }));
    if (!this.f.askedId) return this.say(L('(Las visitas agendadas de hoy. Me servirá para verificar a quien quiera entrar.)', "(Today's scheduled visits. Useful for checking anyone who wants to come in.)", '(As visitas agendadas de hoje. Vai servir para verificar quem quiser entrar.)'));
    this.f.checkedVisitors = true;
    this.refreshHud();
    return this.say(L('No hay ninguna mantención de impresoras hoy... y "PrintFix" no está en la lista de proveedores autorizados.', 'No printer maintenance is scheduled today... and "PrintFix" is not on the authorized vendor list.', 'Não há nenhuma manutenção de impressoras hoje... e a "PrintFix" não está na lista de fornecedores autorizados.'));
  }

  async act_logbook() {
    await this.show(paper(S.LOGBOOK[0], S.LOGBOOK.slice(2), { rot: 0.02 }));
    if (this.f.askedId) {
      this.f.checkedVisitors = true;
      this.refreshHud();
    }
    return this.say(L('El técnico de "PrintFix" pidió la red Wi-Fi y preguntó por la oficina de TI... muy sospechoso.', 'The "PrintFix" technician asked for the Wi-Fi and about the IT office... very suspicious.', 'O técnico da "PrintFix" pediu a rede Wi-Fi e perguntou pelo escritório de TI... muito suspeito.'));
  }

  async act_cctv() {
    this.f.cctvSeen = true;
    await this.show(terminal(L('CÁMARAS · PISO 1', 'CAMERAS · FLOOR 1', 'CÂMERAS · ANDAR 1'), L(['CAM-1 Entrada ......... normal', 'CAM-2 Sala de espera .. persona agachada junto al sofá 08:29', 'CAM-3 Mesón ........... normal', 'CAM-4 Pasillo oficina . intento de apertura 08:36  CRÍTICO'], ['CAM-1 Entrance ........ normal', 'CAM-2 Waiting room .... person crouching by the sofa 08:29', 'CAM-3 Front desk ...... normal', 'CAM-4 Office hallway .. attempt to open door 08:36  CRITICAL'], ['CAM-1 Entrada ......... normal', 'CAM-2 Sala de espera .. pessoa agachada junto ao sofá 08:29', 'CAM-3 Recepção ........ normal', 'CAM-4 Corredor escr. .. tentativa de abertura 08:36  CRÍTICO'])));
    return this.say(L('Alguien se agachó junto al sofá antes de las 08:30... y el visitante intentó abrir la puerta de la oficina.', 'Someone crouched by the sofa before 08:30... and the visitor tried to open the office door.', 'Alguém se agachou junto ao sofá antes das 08:30... e o visitante tentou abrir a porta do escritório.'));
  }

  async act_logo() {
    return this.say(L('El logo de SEK brilla en la pared de recepción.', 'The SEK logo shines on the reception wall.', 'O logo da SEK brilha na parede da recepção.'));
  }

  async act_usb() {
    if (!this.f.metLuis) return this.say(L('(Algo brilla entre los sofás... Recién llego: primero me presentaré con el guardia.)', "(Something is shining between the sofas... I just got here: I'll introduce myself to the guard first.)", '(Algo brilha entre os sofás... Acabei de chegar: primeiro vou me apresentar ao segurança.)'));
    const i = await this.ask(L('Un pendrive rojo en el suelo. Tiene una etiqueta: "SUELDOS 2025 - CONFIDENCIAL". ¿Qué haces?', 'A red flash drive on the floor. Its label reads: "SALARIES 2025 - CONFIDENTIAL". What do you do?', 'Um pen drive vermelho no chão. Tem uma etiqueta: "SALÁRIOS 2025 - CONFIDENCIAL". O que você faz?'), S.USB_CHOICES);
    if (i === 0) {
      this.penalty(45);
      return this.say(L(['¡Alto! Conectar un USB desconocido puede instalar malware en segundos, incluso antes de abrir un archivo.', 'La etiqueta tentadora es el anzuelo. Nunca lo conectes.'], ['Stop! Plugging in an unknown USB can install malware in seconds, even before you open a file.', 'The tempting label is the bait. Never plug it in.'], ['Pare! Conectar um USB desconhecido pode instalar malware em segundos, antes mesmo de abrir um arquivo.', 'A etiqueta tentadora é a isca. Nunca o conecte.']));
    }
    if (i === 2) {
      this.penalty(20);
      return this.say(L('Botarlo no basta: otra persona podría encontrarlo y conectarlo. TI debe analizarlo de forma segura.', 'Throwing it away isn\'t enough: someone else could find it and plug it in. IT must analyze it safely.', 'Jogar fora não basta: outra pessoa poderia encontrá-lo e conectá-lo. A TI deve analisá-lo com segurança.'));
    }
    this.f.usbTaken = true;
    this.vanish('usbTaken');
    await this.addItem('usb');
    return this.say(L('Lo guardas sin conectarlo. Se lo entregaré a Luis para que TI lo analice.', 'You pocket it without plugging it in. I\'ll give it to Luis so IT can analyze it.', 'Você o guarda sem conectar. Vou entregá-lo ao Luis para a TI analisar.'));
  }

  async act_receptionPhone() {
    const f = this.f;
    if (f.vishingDone) return this.say(L('El teléfono de recepción está en silencio.', 'The reception phone is silent.', 'O telefone da recepção está em silêncio.'));
    this.discover('vishing');
    f.vishingDone = true;
    if (this.ringer) {
      this.ringer.note.destroy();
      this.ringer.sprite.x = this.ringer.x;
      this.ringer = null;
    }
    await this.say(S.VISHING.call, { speaker: L('Llamada entrante', 'Incoming call', 'Chamada recebida') });
    const i = await this.ask(L('¿Qué haces?', 'What do you do?', 'O que você faz?'), S.VISHING.choices);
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
    if (f.papersTaken) return this.say(L('Solo quedan envoltorios de galletas.', 'Only cookie wrappers left.', 'Só sobraram embalagens de biscoito.'));
    this.discover('shred');
    const i = await this.ask(S.TRASH_NOTE + L(' ¿Qué haces?', ' What do you do?', ' O que você faz?'), L(['Dejarlo en la basura', 'Llevarlo a la trituradora'], ['Leave it in the trash', 'Take it to the shredder'], ['Deixar no lixo', 'Levar à fragmentadora']));
    if (i === 0) return this.say(L('Cualquiera podría sacarlo de la basura y usarlo: se llama "dumpster diving". Los documentos sensibles se trituran.', 'Anyone could pull it out of the trash and use it: that\'s called "dumpster diving". Sensitive documents get shredded.', 'Qualquer um poderia tirá-lo do lixo e usá-lo: isso se chama "dumpster diving". Documentos sensíveis vão para a fragmentadora.'));
    f.papersTaken = true;
    await this.addItem('paper');
    return this.say(L('Lo guardas para destruirlo en la trituradora.', 'You keep it to destroy in the shredder.', 'Você o guarda para destruí-lo na fragmentadora.'));
  }

  async act_shredder() {
    if (!this.items.includes('paper')) return this.say(L('Una trituradora de papel. Todo documento con información sensible debería terminar aquí.', 'A paper shredder. Every document with sensitive information should end up here.', 'Uma fragmentadora de papel. Todo documento com informação sensível deveria terminar aqui.'));
    this.removeItem('paper');
    sfx.block();
    await this.say(L('Trrrrr... El papel con las claves queda hecho tiras. Nadie podrá recuperarlo de la basura.', 'Bzzzzt... The password note is shredded to strips. No one can fish it out of the trash now.', 'Trrrrr... O papel com as senhas vira tiras. Ninguém vai conseguir recuperá-lo do lixo.'));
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
    this.vanish('noteDone');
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
    this.vanish('rogueDone');
    await this.say(S.ROGUE.good);
    this.bonus('rogue');
    this.resolveSide('rogue', true);
  }

  async act_joaquinPhone() {
    const f = this.f;
    if (!f.deepfake) return this.say(S.SMISH.wait);
    if (f.smishDone) return this.say(L('El celular de Joaquín ya no tiene mensajes sospechosos.', 'Joaquín\'s phone has no more suspicious messages.', 'O celular do Joaquín já não tem mensagens suspeitas.'));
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

  /** Hace desaparecer en vivo lo que se recogió (sprites y su casilla), sin recargar la sala. */
  vanish(flag) {
    for (const [k, c] of this.cells) if (c.prop?.hideIf === flag) this.cells.delete(k);
    for (const sp of this.hideables?.[flag] ?? []) {
      if (sp.destroyed) continue;
      tween(sp, { alpha: 0, y: sp.y - 16 }, { dur: 380 }).then(() => !sp.destroyed && sp.destroy());
    }
    if (this.hideables) this.hideables[flag] = [];
  }

  // ─────────────── Acto II: Oficina ───────────────

  async act_camila() {
    const f = this.f;
    await this.say(S.camilaLine(f), { speaker: f.metCamila ? 'Camila' : L('Compañera', 'Coworker', 'Colega') });
    if (!f.metCamila) {
      f.metCamila = true;
      this.refreshHud();
    }
  }

  async act_pablo() {
    const f = this.f;
    const lines = S.pabloLine(f, f.metPablo);
    await this.say(lines, { speaker: f.metPablo ? L('Pablo Videla · Hacker ético', 'Pablo Videla · Ethical hacker', 'Pablo Videla · Hacker ético') : L('Especialista de TI', 'IT specialist', 'Especialista de TI') });
    f.metPablo = true;
  }

  async act_whiteboard() {
    this.f.clueBoard = true;
    await this.show(whiteboard());
    return this.say(L('Una nota de TI para Pedro... ¿usa su cumpleaños como PIN?', 'An IT note for Pedro... does he use his birthday as his PIN?', 'Uma nota da TI para o Pedro... ele usa o aniversário como PIN?'));
  }

  async act_calendar() {
    this.f.sawCalendar = true;
    await this.show(calendar());
    return this.say(L('El 14 de marzo está marcado: cumpleaños de Pedro.', 'March 14 is circled: Pedro\'s birthday.', 'O dia 14 de março está marcado: aniversário do Pedro.'));
  }

  async act_photo() {
    this.f.sawPhoto = true;
    await this.show(photo());
    return this.say(L('Una foto de Pedro celebrando su cumpleaños.', 'A photo of Pedro celebrating his birthday.', 'Uma foto do Pedro comemorando o aniversário.'));
  }

  async act_pcCamila() {
    if (!this.f.metCamila && !this.f.sawRansom) return this.say(L('(Un computador con una calavera roja en la pantalla... Su dueña parece muy asustada. Mejor hablo primero con ella.)', "(A computer with a red skull on the screen... Its owner looks very scared. I'd better talk to her first.)", '(Um computador com uma caveira vermelha na tela... A dona parece muito assustada. Melhor falar com ela primeiro.)'));
    this.f.sawRansom = true;
    this.refreshHud();
    await this.show(ransomScreen());
    return this.say(L(['El PC de Camila está cifrado. Nunca se paga el rescate: no garantiza nada y financia a los criminales.', 'La pantalla dice que el origen es el PC de Pedro.'], ['Camila\'s PC is encrypted. Never pay the ransom: it guarantees nothing and funds criminals.', 'The screen says the source is Pedro\'s PC.'], ['O PC da Camila está criptografado. Nunca pague o resgate: não garante nada e financia criminosos.', 'A tela diz que a origem é o PC do Pedro.']));
  }

  async act_papers() {
    await this.show(
      paper(
        L('INFORME DE TI · Viernes', 'IT REPORT · Friday', 'RELATÓRIO DE TI · Sexta'),
        L(
          ['• PC-ANDRES enviado al servicio técnico.', '', '• Respaldos automáticos en BACKUP-SRV', '  cada hora + uno extra a las 08:30.', '  ¡Verificar SIEMPRE su hash antes de restaurar!', '', '• Cuenta de emergencia "break-glass":', '  sobre sellado en la caja fuerte de Gerencia.', '', '• La tarjeta de TI quedó en la oficina.'],
          ['• PC-ANDRES sent in for repair.', '', '• Automatic backups on BACKUP-SRV', '  every hour + an extra one at 08:30.', '  ALWAYS verify the hash before restoring!', '', '• "Break-glass" emergency account:', '  sealed envelope in the Management safe.', '', '• The IT access card was left in the office.'], ['• PC-ANDRES enviado à assistência técnica.', '', '• Backups automáticos no BACKUP-SRV', '  a cada hora + um extra às 08:30.', '  SEMPRE verificar o hash antes de restaurar!', '', '• Conta de emergência "break-glass":', '  envelope lacrado no cofre da Gerência.', '', '• O cartão de TI ficou no escritório.']
        ),
        { stamp: L('URGENTE', 'URGENT', 'URGENTE'), h: 560 }
      )
    );
    return this.say(L('Esto será útil: la cuenta de emergencia del servidor de respaldos está en Gerencia.', 'This will help: the backup server\'s emergency account is in Management.', 'Isto vai ser útil: a conta de emergência do servidor de backup está na Gerência.'));
  }

  async act_printer() {
    this.f.sawDiagram = true;
    this.refreshHud();
    await this.show(paper(L('DIAGRAMA DE RED (impreso 08:02)', 'NETWORK DIAGRAM (printed 08:02)', 'DIAGRAMA DE REDE (impresso 08:02)'), S.DIAGRAM, { rot: 0.015 }));
    return this.say(L('El diagrama indica qué equipo va en cada puerto del switch... pero el puerto 06 quedó cubierto por una mancha de café.', 'The diagram shows which device goes on each switch port... but port 06 is covered by a coffee stain.', 'O diagrama indica qual equipamento vai em cada porta do switch... mas a porta 06 ficou coberta por uma mancha de café.'));
  }

  async act_coat() {
    if (!this.knowPedro()) return this.say(L('El perchero de la oficina, con una chaqueta verde y una bufanda.', 'The office coat rack, with a green jacket and a scarf.', 'O cabideiro do escritório, com uma jaqueta verde e um cachecol.'));
    return this.say(L('El perchero de la oficina, con la chaqueta verde de Pedro y una bufanda. Los bolsillos están vacíos.', "The office coat rack, with Pedro's green jacket and a scarf. The pockets are empty.", 'O cabideiro do escritório, com a jaqueta verde do Pedro e um cachecol. Os bolsos estão vazios.'));
  }

  /** ¿La agente ya sabe quién es Pedro? (por Camila, la pantalla de rescate o sus cosas) */
  knowPedro() {
    const f = this.f;
    return !!(f.sawRansom || f.clueBoard || f.sawCalendar || f.sawPhoto || f.pinOk);
  }

  async act_phoneSpot() {
    if (this.f.hasPhone) return this.say(S.FLAVOR.cabinet);
    if (!this.f.sawRansom) return this.say(L('(Un teléfono sobre el archivador, con la pantalla encendida. No es mío: no debería tomarlo sin una razón.)', "(A phone on the filing cabinet, screen on. It isn't mine: I shouldn't take it without a reason.)", '(Um celular sobre o gaveteiro, com a tela acesa. Não é meu: não devo pegá-lo sem motivo.)'));
    this.f.hasPhone = true;
    this.vanish('hasPhone');
    await this.addItem('phone');
    return this.say(L(['Sobre el archivador está el teléfono de Pedro, con la pantalla encendida.', 'Pedro autorizó por mensaje usarlo para investigar. (Un teléfono sin bloqueo a la vista de todos... otro riesgo físico.)'], ["Pedro's phone is on the filing cabinet, screen on.", 'Pedro texted permission to use it for the investigation. (An unlocked phone in plain sight... another physical risk.)'], ['Sobre o gaveteiro está o celular do Pedro, com a tela acesa.', 'Pedro autorizou por mensagem usá-lo na investigação. (Um celular desbloqueado à vista de todos... outro risco físico.)']));
  }

  async act_boxes() {
    if (this.f.hasCard) return this.say(L('Solo quedan cajas vacías.', 'Only empty boxes left.', 'Só sobraram caixas vazias.'));
    this.f.hasCard = true;
    await this.addItem('card');
    return this.say(L(['Entre las cajas encuentras... ¡una TARJETA DE ACCESO de TI!', 'Alguien la dejó aquí sin vigilancia. Las credenciales físicas deben protegerse tanto como las contraseñas.'], ['Among the boxes you find... an IT ACCESS CARD!', 'Someone left it here unattended. Physical credentials need as much protection as passwords.'], ['Entre as caixas você encontra... um CARTÃO DE ACESSO da TI!', 'Alguém o deixou aqui sem vigilância. Credenciais físicas devem ser protegidas tanto quanto as senhas.']));
  }

  async act_door() {
    const f = this.f;
    if (f.doorOpen) return;
    if (!f.hasCard) return this.say(L('Sala de servidores. El lector de tarjetas dice: ACCESO RESTRINGIDO.', 'Server room. The card reader says: RESTRICTED ACCESS.', 'Sala de servidores. O leitor de cartões diz: ACESSO RESTRITO.'));
    f.doorOpen = true;
    sfx.door();
    this.refreshHud();
    return this.say(L('Acercas la tarjeta al lector... ¡Clic! La puerta de la sala de servidores se abre.', 'You hold the card to the reader... Click! The server room door opens.', 'Você aproxima o cartão do leitor... Clic! A porta da sala de servidores se abre.'));
  }

  async act_pcAndres() {
    this.f.knowAndres = true;
    return this.say(S.FLAVOR.pcAndres);
  }

  async act_pcPedro() {
    const f = this.f;
    if (!f.sawRansom) return this.say(L('(Un computador bloqueado. Todavía no sé de quién es ni qué está pasando: primero averiguaré qué le ocurre a mi compañera.)', "(A locked computer. I don't know whose it is or what's going on yet: first I'll find out what's wrong with my coworker.)", '(Um computador bloqueado. Ainda não sei de quem é nem o que está acontecendo: primeiro vou descobrir o que houve com minha colega.)'));
    if (!f.pinOk) {
      f.triedPin = true;
      this.refreshHud();
      await this.say(L('El computador de Pedro está bloqueado. Pide un PIN de 4 dígitos.', 'Pedro\'s computer is locked. It asks for a 4-digit PIN.', 'O computador do Pedro está bloqueado. Pede um PIN de 4 dígitos.'));
      const ok = await this.open(
        (done) =>
          new PcLogin({ totp, totpLeft,
            title: L('PC-PEDRO · Ingresa tu PIN', 'PC-PEDRO · Enter your PIN', 'PC-PEDRO · Digite seu PIN'),
            check: (code) => {
              if (code === S.PIN) return true;
              this.penalty(15);
              return L('PIN incorrecto', 'Wrong PIN', 'PIN incorreto');
            },
            onDone: done,
          })
      );
      if (!ok) return;
      f.pinOk = true;
      this.refreshHud();
      await this.say(L('¡PIN correcto! Era 1403: el cumpleaños de Pedro. Un PIN con datos personales se adivina fácil.', 'PIN accepted! It was 1403: Pedro\'s birthday. A PIN based on personal data is easy to guess.', 'PIN correto! Era 1403: o aniversário do Pedro. Um PIN com dados pessoais é fácil de adivinhar.'));
    }
    if (!f.mfaOk) {
      if (!f.hasPhone) {
        await this.say(L(['"Verificación en dos pasos: ingresa el código de SEK Authenticator."', 'Necesito el segundo factor: el teléfono de Pedro. ¿Dónde lo habrá dejado?'], ['"Two-step verification: enter the SEK Authenticator code."', 'I need the second factor: Pedro\'s phone. Where could he have left it?'], ['"Verificação em duas etapas: digite o código do SEK Authenticator."', 'Preciso do segundo fator: o celular do Pedro. Onde será que ele o deixou?']));
        this.refreshHud();
        return;
      }
      await this.say(L('El PC pide el código de 6 dígitos de SEK Authenticator. Tengo el teléfono de Pedro: el código cambia cada 30 segundos, ¡hay que ser rápido!', 'The PC wants the 6-digit SEK Authenticator code. I have Pedro\'s phone: the code changes every 30 seconds, so be quick!', 'O PC pede o código de 6 dígitos do SEK Authenticator. Tenho o celular do Pedro: o código muda a cada 30 segundos, seja rápido!'));
      const ok = await this.open(
        (done) =>
          new PcLogin({ totp, totpLeft,
            title: L('Verificación en dos pasos (MFA)', 'Two-step verification (MFA)', 'Verificação em duas etapas (MFA)'),
            len: 6,
            phone: true,
            color: 0xd4d4d4,
            check: (code) => {
              if (code === totp()) return true;
              this.penalty(10);
              return code === totp(Date.now() - 30000) ? L('¡Código expirado!', 'Code expired!', 'Código expirado!') : L('Código incorrecto', 'Wrong code', 'Código incorreto');
            },
            onDone: done,
          })
      );
      if (!ok) return;
      f.mfaOk = true;
      this.setMonitor('pedro', 'unlocked');
      this.refreshHud();
      await this.say(L(['¡Acceso concedido!', 'Sin el teléfono, aunque alguien adivinara el PIN, no habría podido entrar: eso es MFA.'], ['Access granted!', 'Without the phone, even someone who guessed the PIN couldn\'t get in: that\'s MFA.'], ['Acesso concedido!', 'Sem o celular, mesmo que alguém adivinhasse o PIN, não conseguiria entrar: isso é MFA.']));
    }
    if (!f.origin) return this.emailClient();
    if (!f.phishReport) return this.phishChecklist();
    return this.say(L('Ya documenté el correo de phishing de "DHL".', 'I already documented the "DHL" phishing email.', 'Já documentei o e-mail de phishing da "DHL".'));
  }

  async emailClient() {
    const f = this.f;
    const chosen = await this.open((done) => new EmailClient({ emails: S.EMAILS, onChoose: done, onClose: () => done(null), onHeaders: (m) => m.id === 'dhl' && (f.sawHeaders = true) }));
    if (!chosen) return;
    if (chosen.id !== 'dhl') {
      this.penalty(30);
      return this.say(L([`No fue ese. ${chosen.why}`, 'Busca el correo que se abrió justo antes de las 08:15. Los encabezados técnicos pueden ayudar.'], [`Not that one. ${chosen.why}`, 'Look for the email opened just before 08:15. The technical headers can help.'], [`Não foi esse. ${chosen.why}`, 'Procure o e-mail aberto pouco antes das 08:15. Os cabeçalhos técnicos podem ajudar.']));
    }
    await this.say(S.ORIGIN_EXPLAIN);
    this.complete('origin'); // se asigna la misión del reporte (el diálogo ya terminó)
    await wait(900);
    if (!this.destroyed && this.mode === 'explore' && !this.stack.length && !this.f.phishReport) return this.phishChecklist();
  }

  async phishChecklist() {
    const picked = await this.open(
      (done) =>
        new Checklist({
          title: L('REPORTE DE PHISHING', 'PHISHING REPORT', 'RELATÓRIO DE PHISHING'),
          subtitle: L('Marca TODAS las señales de phishing del correo de "DHL" (y ninguna más).', 'Mark ALL the phishing signs in the "DHL" email (and nothing else).', 'Marque TODOS os sinais de phishing do e-mail da "DHL" (e nenhum outro).'),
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
      await this.say(L(['¡Reporte perfecto! Dominio falso, urgencia, adjunto comprimido, saludo genérico y encabezados alterados.', 'Ahora hay que saber qué otros equipos están infectados: la consola del SIEM está en la sala de servidores.'], ['Perfect report! Fake domain, urgency, compressed attachment, generic greeting and altered headers.', 'Now to find which other machines are infected: the SIEM console is in the server room.'], ['Relatório perfeito! Domínio falso, urgência, anexo compactado, saudação genérica e cabeçalhos alterados.', 'Agora é preciso saber quais outras máquinas estão infectadas: o console do SIEM fica na sala de servidores.']));
      this.complete('phishReport');
      return;
    }
    this.penalty(20);
    const msg = [];
    if (missing.length) msg.push(L(`Te faltaron ${missing.length} señal(es).`, `You missed ${missing.length} sign(s).`, `Faltaram ${missing.length} sinal(is).`) + (!this.f.sawHeaders ? L(' Pista: revisa los encabezados técnicos del correo.', ' Hint: check the email\'s technical headers.', ' Dica: confira os cabeçalhos técnicos do e-mail.') : ''));
    if (extra.length) msg.push(L('Marcaste algo que no es señal de phishing: la hora o el idioma no prueban nada.', 'You marked something that isn\'t a phishing sign: the time or language proves nothing.', 'Você marcou algo que não é sinal de phishing: o horário ou o idioma não provam nada.'));
    return this.say(msg.join(' '));
  }

  async act_siem() {
    const f = this.f;
    if (!this.reached('rastros')) return this.say(L('(La consola del SIEM muestra alertas por todos lados... Antes de rastrear nada, necesito entender cómo empezó el ataque.)', '(The SIEM console shows alerts everywhere... Before tracing anything, I need to understand how the attack started.)', '(O console do SIEM mostra alertas por todo lado... Antes de rastrear qualquer coisa, preciso entender como o ataque começou.)'));
    f.siemSeen = true;
    this.refreshHud();
    if (f.hosts) return this.show(terminal(L('SIEM SEK · Alertas correlacionadas', 'SIEM SEK · Correlated alerts', 'SIEM SEK · Alertas correlacionados'), S.SIEM.slice(2)));
    await this.say(L(['La consola del SIEM muestra el tráfico de la red en tiempo real... está lleno de malware.', 'Puedo entrar a la red con la herramienta de rastreo para encontrar los equipos infectados. ¡Allá voy!'], ['The SIEM console shows network traffic in real time... it\'s crawling with malware.', 'I can enter the network with the tracing tool to find the infected machines. Here I go!'], ['O console do SIEM mostra o tráfego da rede em tempo real... está cheio de malware.', 'Posso entrar na rede com a ferramenta de rastreamento para achar as máquinas infectadas. Lá vou eu!']));
    this.held = [];
    const won = await this.open((done) => new NetDungeon({ onWin: () => done(true), onLose: () => done(false) }));
    if (!won) {
      this.penalty(30);
      return this.say(L('El malware te expulsó de la red. Vuelve a intentarlo desde la consola del SIEM.', 'The malware kicked you out of the network. Try again from the SIEM console.', 'O malware te expulsou da rede. Tente de novo pelo console do SIEM.'));
    }
    await this.show(terminal(L('SIEM SEK · Resultado del rastreo', 'SIEM SEK · Trace results', 'SIEM SEK · Resultado do rastreamento'), S.SIEM.slice(2)));
    await this.say(L(['Tres equipos infectados: PC-PEDRO, PC-CAMILA... y un host DESCONOCIDO en el ala de Gerencia.', 'Anoto su MAC: 3C:52:82:1F:9A:3F. Tengo que averiguar qué equipo es.'], ['Three infected machines: PC-PEDRO, PC-CAMILA... and an UNKNOWN host in the Management wing.', 'I note its MAC: 3C:52:82:1F:9A:3F. I need to figure out which machine it is.'], ['Três máquinas infectadas: PC-PEDRO, PC-CAMILA... e um host DESCONHECIDO na ala da Gerência.', 'Anoto o MAC: 3C:52:82:1F:9A:3F. Preciso descobrir que máquina é essa.']));
    this.complete('hosts');
  }

  async act_switch() {
    const f = this.f;
    if (!this.reached('contagio') && !f.contain) return this.say(L('(El switch de la red. Si desconecto algo sin saber exactamente qué equipos están infectados, puedo botar a toda la empresa.)', "(The network switch. If I unplug something without knowing exactly which machines are infected, I could take down the whole company.)", '(O switch da rede. Se eu desconectar algo sem saber exatamente quais máquinas estão infectadas, posso derrubar a empresa inteira.)'));
    if (f.contain) return this.say(L('Los equipos infectados ya están aislados de la red.', 'The infected machines are already isolated from the network.', 'As máquinas infectadas já estão isoladas da rede.'));
    if (!f.macGerencia) return this.say(L('(Sé que PC-PEDRO y PC-CAMILA están infectados, pero me falta identificar el tercer equipo: el host desconocido del SIEM. Joaquín dijo que su laptop estaba rara...)', "(I know PC-PEDRO and PC-CAMILA are infected, but I still need to identify the third machine: the SIEM's unknown host. Joaquín said his laptop was acting weird...)", '(Sei que PC-PEDRO e PC-CAMILA estão infectados, mas ainda falta identificar a terceira máquina: o host desconhecido do SIEM. O Joaquín disse que o notebook dele estava estranho...)'));
    const ports = await this.open((done) => new PatchPanel({ ports: S.PORTS, onConfirm: done, onClose: () => done(null) }));
    if (!ports) return;
    const infected = S.INFECTED_PORTS;
    const missing = infected.filter((p) => !ports.includes(p));
    const healthy = ports.filter((p) => !infected.includes(p));
    if (!missing.length && !healthy.length) {
      await this.say(L(['Desconectas los puertos 03 (PC-PEDRO), 05 (PC-CAMILA) y 06 (PC-GERENCIA).', '¡Contención lograda! Las alarmas se apagan: el ransomware ya no puede propagarse.'], ['You unplug ports 03 (PC-PEDRO), 05 (PC-CAMILA) and 06 (PC-GERENCIA).', 'Containment achieved! The alarms go quiet: the ransomware can no longer spread.'], ['Você desconecta as portas 03 (PC-PEDRO), 05 (PC-CAMILA) e 06 (PC-GERENCIA).', 'Contenção concluída! Os alarmes se calam: o ransomware não pode mais se propagar.']));
      this.complete('contain');
      this.setMonitor('siem', 'terminal');
      return;
    }
    this.penalty(30);
    const msgs = [];
    if (healthy.includes(2)) msgs.push(L('Cortaste el Internet de TODA la empresa: la contención debe ser precisa.', 'You cut the Internet for the WHOLE company: containment must be precise.', 'Você cortou a Internet da empresa INTEIRA: a contenção deve ser precisa.'));
    if (healthy.includes(1)) msgs.push(L('¡Desconectaste el servidor de respaldos! Lo necesitas para recuperar.', 'You unplugged the backup server! You need it to recover.', 'Você desconectou o servidor de backup! Precisa dele para recuperar.'));
    else if (healthy.length) msgs.push(L(`Desconectaste equipos sanos (puerto ${healthy.map((p) => String(p).padStart(2, '0')).join(', ')}).`, `You unplugged healthy machines (port ${healthy.map((p) => String(p).padStart(2, '0')).join(', ')}).`, `Você desconectou máquinas saudáveis (porta ${healthy.map((p) => String(p).padStart(2, '0')).join(', ')}).`));
    if (missing.length) msgs.push(L(`Aún ${missing.length === 1 ? 'queda un equipo infectado conectado' : 'quedan equipos infectados conectados'}.`, `${missing.length === 1 ? 'An infected machine is still connected' : 'Infected machines are still connected'}.`, `${missing.length === 1 ? 'Ainda há uma máquina infectada conectada' : 'Ainda há máquinas infectadas conectadas'}.`));
    if (missing.includes(6)) msgs.push(L('Compara las MAC del SIEM con las de cada puerto: el puerto 06 tiene la mancha de café.', 'Compare the SIEM MACs with each port\'s: port 06 is under the coffee stain.', 'Compare os MACs do SIEM com os de cada porta: a porta 06 está sob a mancha de café.'));
    await this.say(msgs.join(' '));
  }

  async act_backup() {
    const f = this.f;
    if (f.restored) return this.say(L('Los sistemas ya fueron restaurados desde el respaldo verificado de las 07:00.', 'Systems were already restored from the verified 07:00 backup.', 'Os sistemas já foram restaurados a partir do backup verificado das 07:00.'));
    if (!f.contain) return this.say(L('BACKUP-SRV. Si restauro ahora, el ransomware volverá a cifrarlo todo: primero hay que aislar los equipos infectados.', 'BACKUP-SRV. If I restore now, the ransomware will encrypt it all again: first I must isolate the infected machines.', 'BACKUP-SRV. Se eu restaurar agora, o ransomware vai criptografar tudo de novo: primeiro preciso isolar as máquinas infectadas.'));
    if (!this.items.includes('envelope')) return this.say(L(['"BACKUP-SRV · Ingrese credenciales de administrador."', 'Necesito la cuenta de emergencia. Según el informe de TI, está en la caja fuerte de Gerencia.'], ['"BACKUP-SRV · Enter administrator credentials."', 'I need the emergency account. According to the IT report, it\'s in the Management safe.'], ['"BACKUP-SRV · Insira as credenciais de administrador."', 'Preciso da conta de emergência. Segundo o relatório de TI, ela está no cofre da Gerência.']));
    await this.say(L('Usas la credencial de emergencia del sobre sellado. Acceso concedido.', 'You use the emergency credential from the sealed envelope. Access granted.', 'Você usa a credencial de emergência do envelope lacrado. Acesso concedido.'));
    for (;;) {
      const r = await this.open((done) => new BackupTerminal({ backups: S.BACKUPS, onRestore: (i, verified) => done({ i, verified }), onClose: () => done(null) }));
      if (!r) return;
      if (!r.verified) {
        await this.say(L('¡Espera! Nunca restaures un respaldo sin verificar su integridad primero. Usa "Verificar".', 'Wait! Never restore a backup without verifying its integrity first. Use "Verify".', 'Espere! Nunca restaure um backup sem verificar a integridade antes. Use "Verificar".'));
        continue;
      }
      if (r.i === S.GOOD_BACKUP) {
        f.restored = true;
        this.removeItem('envelope');
        this.setMonitor('backup', 'on');
        this.refreshHud();
        return this.say(L(['Restaurando backup_lunes_07-00... ¡Listo! Los archivos de toda la empresa vuelven a estar disponibles.', 'El de las 08:00 fue alterado por el ransomware: verificar el hash evitó reinfectar todo.', 'Último paso: informar al SOC por teléfono.'], ['Restoring the 07:00 backup... Done! Files across the whole company are available again.', 'The 08:00 one was tampered with by the ransomware: checking the hash avoided reinfecting everything.', 'Last step: report to the SOC by phone.'], ['Restaurando o backup das 07:00... Pronto! Os arquivos da empresa inteira voltaram a ficar disponíveis.', 'O das 08:00 foi alterado pelo ransomware: verificar o hash evitou reinfectar tudo.', 'Último passo: informar o SOC por telefone.']));
      }
      if (!S.BACKUPS[r.i].hash.startsWith('OK')) {
        this.penalty(30);
        await this.say(L('¡La verificación mostró que ese respaldo está comprometido! Restaurarlo reinfectaría los equipos.', 'Verification shows that backup is compromised! Restoring it would reinfect the machines.', 'A verificação mostrou que esse backup está comprometido! Restaurá-lo reinfectaria as máquinas.'));
        continue;
      }
      this.penalty(15);
      await this.say(L('Ese respaldo está limpio, pero perderías más horas de trabajo. Elige el respaldo verificado MÁS reciente.', 'That backup is clean, but you\'d lose more hours of work. Pick the MOST recent verified backup.', 'Esse backup está limpo, mas você perderia mais horas de trabalho. Escolha o backup verificado MAIS recente.'));
    }
  }

  async act_phone() {
    const f = this.f;
    if (!f.restored) {
      const i = await this.ask(L('Teléfono directo al SOC. "SOC, habla Carla. ¿Qué ocurre?"', 'Direct line to the SOC. "SOC, Carla speaking. What\'s going on?"', 'Linha direta com o SOC. "SOC, aqui é a Carla. O que está acontecendo?"'), L(['Reportar el incidente en curso', 'Colgar'], ['Report the ongoing incident', 'Hang up'], ['Reportar o incidente em andamento', 'Desligar']), { speaker: 'SOC' });
      if (i === 0) return this.say(L('"Recibido. Sigue el protocolo: identifica el origen, aísla SOLO los equipos infectados y restaura desde un respaldo verificado. Llámame con el informe completo."', '"Copy that. Follow protocol: identify the source, isolate ONLY the infected machines and restore from a verified backup. Call me with the full report."', '"Entendido. Siga o protocolo: identifique a origem, isole SÓ as máquinas infectadas e restaure a partir de um backup verificado. Me ligue com o relatório completo."'), { speaker: 'SOC' });
      return;
    }
    for (;;) {
      let form;
      const values = await this.open((done) => (form = new ReportForm({ fields: S.REPORT_FIELDS, onSubmit: done, onClose: () => done(null) })));
      if (!values) return;
      const wrong = values.map((v, i) => (v === S.REPORT_FIELDS[i].ok ? -1 : i)).filter((i) => i >= 0);
      if (!wrong.length) break;
      this.penalty(15 * wrong.length);
      await this.say(L(`"Hay ${wrong.length} dato(s) que no cuadran con la evidencia: ${wrong.map((i) => S.REPORT_FIELDS[i].label).join(', ')}. Revísalo."`, `"${wrong.length} field(s) don't match the evidence: ${wrong.map((i) => S.REPORT_FIELDS[i].label).join(', ')}. Check again."`, `"Há ${wrong.length} dado(s) que não batem com as evidências: ${wrong.map((i) => S.REPORT_FIELDS[i].label).join(', ')}. Revise."`), { speaker: 'SOC' });
    }
    await this.say(L(['"Excelente informe: completo, preciso y sin culpar a nadie."', '"Bloquearemos los dominios, alertaremos a todo el personal y revisaremos las cámaras. ¡Contuviste el ataque a tiempo!"'], ['"Excellent report: complete, accurate and blame-free."', '"We\'ll block the domains, alert all staff and review the cameras. You contained the attack in time!"'], ['"Excelente relatório: completo, preciso e sem culpar ninguém."', '"Vamos bloquear os domínios, alertar todo o pessoal e revisar as câmeras. Você conteve o ataque a tempo!"']), { speaker: 'SOC' });
    this.complete('recover');
    return this.finish(true);
  }

  // ─────────────── Acto III: Gerencia ───────────────

  async act_joaquin() {
    if (!this.f.deepfake && !this.reached('llamada')) return this.say(L('"Estoy en una videollamada con la matriz. Hablamos después, ¿sí?"', '"I\'m on a video call with headquarters. Let\'s talk later, okay?"', '"Estou numa videochamada com a matriz. Conversamos depois, pode ser?"'), { speaker: L('Gerente', 'Manager', 'Gerente') });
    if (!this.f.deepfake) return this.deepfakeCall();
    return this.say(S.joaquinLine(this.f), { speaker: 'Joaquín' });
  }

  async act_tv() {
    if (!this.f.deepfake && !this.reached('llamada')) return this.say(L('(El gerente está en una videollamada. No debería interrumpir sin motivo.)', "(The manager is on a video call. I shouldn't interrupt without a reason.)", '(O gerente está numa videochamada. Não devo interromper sem motivo.)'));
    if (!this.f.deepfake) return this.deepfakeCall();
    return this.say(L('La pantalla de videollamadas está apagada.', 'The video-call screen is off.', 'A tela de videochamadas está desligada.'));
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
      const i = await this.ask(L('Joaquín está a punto de transferir 48 millones. ¿Qué haces?', 'Joaquín is about to transfer 48 million. What do you do?', 'Joaquín está prestes a transferir 48 milhões. O que você faz?'), S.DEEPFAKE.choices);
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
    await this.show(paper(L('Libro destacado del estante', 'Featured book on the shelf', 'Livro em destaque na estante'), S.BOOK, { h: 560 }));
    return this.say(L('El libro favorito de Joaquín explica el cifrado César: desplazar 3 letras.', 'Joaquín\'s favorite book explains the Caesar cipher: shift by 3 letters.', 'O livro favorito do Joaquín explica a cifra de César: deslocar 3 letras.'));
  }

  async act_cipherBoard() {
    if (!this.reached('caja')) {
      await this.open((done) => new CipherBoard({ words: S.CIPHER_BOARD, onClose: done }));
      return this.say(L('(Unas letras cifradas en la pizarra... ¿un código de algo? Por ahora no sé para qué sirve.)', "(Some encrypted letters on the whiteboard... a code for something? For now I don't know what it's for.)", '(Letras cifradas no quadro... um código de alguma coisa? Por enquanto não sei para que serve.)'));
    }
    this.f.sawCipher = true;
    await this.open((done) => new CipherBoard({ words: S.CIPHER_BOARD, onClose: done }));
    return this.say(L('Si retrocedo 3 letras, la pizarra dice CUATRO · UNO · CINCO. ¡La combinación!', 'If I shift back 3 letters, the board reads FOUR · ONE · FIVE. The combination!', 'Se eu voltar 3 letras, o quadro diz QUATRO · UM · CINCO. A combinação!'));
  }

  async act_safe() {
    const f = this.f;
    if (f.hasEnvelope) return this.say(L('La caja fuerte está vacía.', 'The safe is empty.', 'O cofre está vazio.'));
    if (!this.reached('caja')) return this.say(L('(La caja fuerte de Gerencia. No tengo por qué abrirla... por ahora.)', "(The Management safe. I have no reason to open it... for now.)", '(O cofre da Gerência. Não tenho motivo para abri-lo... por enquanto.)'));
    const ok = await this.open(
      (done) =>
        new Keypad({
          title: L('Caja fuerte · combinación de 3 dígitos', 'Safe · 3-digit combination', 'Cofre · combinação de 3 dígitos'),
          len: 3,
          color: C.yellow,
          check: (code) => {
            if (code === S.SAFE_CODE) return true;
            this.penalty(10);
            return L('Combinación incorrecta', 'Wrong combination', 'Combinação incorreta');
          },
          onDone: done,
        })
    );
    if (!ok) return;
    f.hasEnvelope = true;
    sfx.door();
    await this.show(envelope());
    await this.addItem('envelope');
    return this.say(L('Un sobre sellado con la cuenta de emergencia del servidor de respaldos. Solo se usa en crisis como esta.', 'A sealed envelope with the backup server\'s emergency account. Only for crises like this one.', 'Um envelope lacrado com a conta de emergência do servidor de backup. Só é usada em crises como esta.'));
  }

  /** El escritorio del gerente: si buscas su laptop, te indica dónde está. */
  async act_execDesk() {
    if (this.reached('contagio') && !this.f.macGerencia) return this.say(L('(En su escritorio solo hay un monitor y el teclado. La laptop de Joaquín es la de pantalla roja sobre la mesa de reuniones.)', "(His desk only has a monitor and a keyboard. Joaquín's laptop is the one with the red screen on the meeting table.)", '(Na mesa dele só há um monitor e o teclado. O notebook do Joaquín é o de tela vermelha na mesa de reuniões.)'));
    return this.say(S.FLAVOR.execDesk);
  }

  async act_laptop() {
    if (!this.reached('contagio') && !this.f.contain) return this.say(L('(La laptop del gerente. No debería revisarla sin su permiso.)', "(The manager's laptop. I shouldn't look at it without permission.)", '(O notebook do gerente. Não devo mexer nele sem permissão.)'));
    if (this.f.contain && this.f.macGerencia) return this.say(L('La laptop está desconectada de la red: el cifrado se detuvo.', 'The laptop is off the network: the encryption has stopped.', 'O notebook está desconectado da rede: a criptografia parou.'));
    if (this.f.contain) {
      // ya se aisló la red: la laptop confirma que era el tercer equipo infectado
      this.f.macGerencia = true;
      await this.show(laptopSticker(this.f.contain));
      this.refreshHud();
      return this.say(L('El cifrado se detuvo al aislarla de la red. Su MAC confirma que era el host desconocido del SIEM: PC-GERENCIA, puerto 06.', "The encryption stopped once it was isolated. Its MAC confirms it was the SIEM's unknown host: PC-GERENCIA, port 06.", 'A criptografia parou ao isolá-lo da rede. O MAC confirma que era o host desconhecido do SIEM: PC-GERENCIA, porta 06.'));
    }
    this.f.macGerencia = true;
    await this.show(laptopSticker(this.f.contain));
    this.refreshHud();
    return this.say(L('¡La laptop de Gerencia se está cifrando! Su MAC coincide con el host desconocido del SIEM: PC-GERENCIA está en el puerto 06.', 'The Management laptop is being encrypted! Its MAC matches the SIEM\'s unknown host: PC-GERENCIA is on port 06.', 'O notebook da Gerência está sendo criptografado! O MAC bate com o host desconhecido do SIEM: PC-GERENCIA está na porta 06.'));
  }

  async finish(win) {
    if (this.mode === 'end') return;
    this.mode = 'end';
    clearGame();
    if (win) {
      await this.cinematic(VictoryCutscene);
      await this.blackText(S.EPILOGUE);
    } else await this.cinematic(DefeatCutscene);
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
    c.addChild(win, ptxt(L('PAUSA', 'PAUSED', 'PAUSA'), { size: 40, color: SEK.green, anchor: [0.5, 0], x: W / 2, y: 214, spacing: 4 }));
    c.addChild(ptxt(L('Tu progreso se guarda automáticamente', 'Your progress is saved automatically', 'Seu progresso é salvo automaticamente'), { size: 20, color: SEK.dim, anchor: [0.5, 0], x: W / 2, y: 470 }));
    const opts = L(['Continuar', 'Opciones', 'Reiniciar misión', 'Guardar y salir al título'], ['Continue', 'Options', 'Restart mission', 'Save and quit to title'], ['Continuar', 'Opções', 'Reiniciar missão', 'Salvar e voltar ao título']);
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
    // joystick flotante de 8 direcciones + botones grandes
    const free = () => this.mode === 'explore' && !this.stack.length;
    const pad = new TouchPad({
      onDirs: (dirs) => (this.held = dirs),
      buttons: [
        { label: 'A', x: 1170, y: 610, r: 48, primary: true, down: () => free() && this.interact() },
        { label: 'B', x: 1060, y: 655, r: 36, down: () => (this.shiftHeld = true), up: () => (this.shiftHeld = false) },
        { label: 'I', x: 1200, y: 490, r: 30, down: () => free() && this.openMenu() },
        { label: '?', x: 1200, y: 410, r: 30, down: () => free() && this.showHint() },
        { label: 'II', x: 1200, y: 330, r: 30, down: () => free() && this.openPause() },
      ],
    });
    this.hud.addChild(pad);
  }

  // ═════════════════════════ Bucle ═════════════════════════

  update(dt) {
    this.time += dt;
    for (const o of this.stack) o.update?.(dt);
    this.animate(dt);
    if ((this.needSync || this.pendingQuests?.size) && this.questsFree()) this.refreshHud();
    if (this.mode === 'intro' || this.mode === 'pause' || this.mode === 'end' || this.optionsFromPause || this.cinema) return;

    // Cuenta regresiva (sigue corriendo durante diálogos y puzles: ¡es contrarreloj!)
    const before = Math.ceil(this.timeLeft);
    this.timeLeft -= dt;
    const now = Math.ceil(this.timeLeft);
    if (now !== before) {
      this.timerTxt.text = fmt(this.timeLeft);
      if (this.timeLeft <= 60) {
        this.timerTxt.style.fill = now % 2 ? C.red : 0xffffff;
        sfx.tick();
        sfx.heartbeat?.();
        this.flash(0xff2040, 0.12 + (1 - this.timeLeft / 60) * 0.2, 800);
        this.timerTxt.scale.set(1.15);
        tween(this.timerTxt.scale, { x: 1, y: 1 }, { dur: 300, owner: this.timerTxt });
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
    this.updateDoors(dt);
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const a = Math.max(0, this.shakeT) * 22;
      this.room.position.set(OX + (Math.random() - 0.5) * a, (Math.random() - 0.5) * a);
    } else if (this.room.x !== OX || this.room.y !== 0) this.room.position.set(OX, 0);
    this.updateEmotes(dt);
    // panel de misiones: se contrae al caminar y muestra las descripciones al detenerte
    if (this.p) {
      this.idleT = this.p.moving ? 0 : (this.idleT ?? 0) + dt;
      const want = this.idleT > 0.9 || this.mode !== 'explore';
      if (want !== (this.questsExpanded !== false)) {
        this.questsExpanded = want;
        this.refreshHud();
      }
    }
    // el panel de misiones se vuelve transparente si el agente pasa por detrás
    if (this.objBox && this.p) {
      const sx = OX + this.p.px;
      const behind = sx < 10 + 300 + 20 && this.p.py - 40 < (this.objBox.panelH ?? 0);
      this.objBox.alpha += ((behind ? 0.25 : 1) - this.objBox.alpha) * Math.min(1, dt * 8);
    }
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
      n.sprite.y = n.y * T + 46 + seatDy(n) - (n.seated ? (Math.floor(n.t * 7) % 2) : Math.sin(n.t * 3) > 0.6 ? 1 : 0); // sentado: teclea
      if (n.id === 'camila' && !n.talking && n.t > 2.5) {
        n.t = 0;
        n.dir = n.dir === 'left' ? 'down' : 'left';
        n.sprite.texture = n.frames[n.dir][1];
      }
      if (!n.seated) n.sprite.scale.y = 1 + Math.sin(this.time * 2.2 + n.x) * 0.015; // respiración
      if (n.talking) n.sprite.y -= Math.round(Math.abs(Math.sin(this.time * 12)) * 2); // al hablar
      if (n.id !== 'camila' && !n.seated && !n.talking) {
        n.baseDir ??= n.dir;
        n.lookT = (n.lookT ?? 2 + Math.random() * 3) - dt;
        if (n.lookT <= 0) {
          // mira a un lado un momento y vuelve a su posición
          const around = { down: ['left', 'right'], up: ['left', 'right'], left: ['down', 'up'], right: ['down', 'up'] }[n.baseDir];
          const looking = n.dir !== n.baseDir;
          n.dir = looking ? n.baseDir : around[Math.floor(Math.random() * 2)];
          n.sprite.texture = n.frames[n.dir][1];
          n.lookT = looking ? 3 + Math.random() * 4 : 0.9 + Math.random() * 0.8;
        }
        if (n.id === 'marco') {
          // impaciente: da saltitos y mira hacia la puerta
          const hop = Math.max(0, Math.sin(this.time * 9)) * (Math.sin(this.time * 0.9) > 0.7 ? 3 : 0);
          n.sprite.y -= hop;
        }
      }
    }
    // plantas que se mecen y vapor de la cafetera
    for (const pl of this.plants ?? []) pl.skew.x = Math.sin(t * 1.3 + pl.ph) * 0.035;
    for (const st of this.steamers ?? []) {
      st.t -= dt;
      if (st.t <= 0) {
        st.t = 0.35 + Math.random() * 0.3;
        const g = new Graphics().circle(0, 0, 3).fill({ color: 0xffffff, alpha: 0.28 });
        g.position.set(st.x + (Math.random() - 0.5) * 4, st.y);
        g.zIndex = st.z;
        this.ents.addChild(g);
        tween(g, { y: st.y - 26, x: g.x + (Math.random() - 0.5) * 10, alpha: 0 }, { dur: 1300 }).then(() => !g.destroyed && g.destroy());
        tween(g.scale, { x: 2, y: 2 }, { dur: 1300, owner: g });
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
    const tgt = this.mode === 'explore' && !this.stack.length ? this.frontTarget() : null;
    this.tag.visible = !!tgt;
    if (tgt) {
      const name = this.targetName(tgt) ?? '';
      const top = tgt.prop?.wall ? tgt.y * T + 10 : tgt.npc ? tgt.y * T - 22 : tgt.y * T - 14;
      const bob = Math.round(Math.sin(t * 5) * 2);
      const key = `${tgt.x},${tgt.y}:${name}`;
      if (this.tag.current !== key) {
        // nuevo objetivo: redibuja la tarjeta con un pequeño "pop"
        this.tag.current = key;
        this.tag.caption.text = name;
        this.tag.caption.visible = !!name;
        const w = name ? Math.ceil(this.tag.caption.width) + 46 : 30;
        this.tag.w = w;
        this.tag.icon.position.set(-w / 2 + 15, -20);
        this.tag.caption.position.set(-w / 2 + 31, -21);
        this.tag.scale.set(0.6);
        this.tag.alpha = 0;
        tween(this.tag.scale, { x: 1, y: 1 }, { dur: 200, fn: ease.outBack, owner: this.tag });
        tween(this.tag, { alpha: 1 }, { dur: 120 });
        sfx.hover();
      }
      // centrada sobre el objetivo, sin salirse de la sala (la punta sigue apuntando al objetivo)
      const half = this.tag.w / 2;
      const ax = tgt.x * T + 24;
      const tx = Math.max(half + 4, Math.min(RW * T - half - 4, ax));
      this.tag.bg
        .clear()
        .roundRect(-half, -36, this.tag.w, 32, 8)
        .fill({ color: 0x0a0a0a, alpha: 0.92 })
        .stroke({ width: 2, color: SEK.green })
        .poly([ax - tx - 6, -5, ax - tx + 6, -5, ax - tx, 3])
        .fill(SEK.green);
      this.tag.icon.scale.set(1 + Math.max(0, Math.sin(t * 6)) * 0.12);
      this.tag.position.set(tx, top + bob);
    } else this.tag.current = null;
  }

  /** Música dinámica: capas según acto, alarma, minijuego, diálogos y tiempo restante. */
  updateAudio() {
    const f = this.f;
    const top = this.stack.map((o) => o.constructor.name);
    let mood = 'act1';
    if (top.includes('NetDungeon')) mood = 'dungeon';
    else if (top.includes('DefeatCutscene')) mood = 'silent';
    else if (this.mode === 'end' && f.recover) mood = 'victory';
    else if (f.act2) mood = f.contain ? 'calm' : this.currentAct() === 3 ? 'act3' : 'act2';
    music.mood(mood);
    music.lowTime(this.timeLeft < 120);
    // urgencia continua: sube durante los últimos 3 minutos
    music.setIntensity?.(Math.max(0, Math.min(1, 1 - this.timeLeft / 180)));
    const ducked = top.some((n) => n === 'DialogBox' || n === 'Closeup' || n === 'InventoryMenu') || this.mode === 'pause';
    music.duck(ducked);
    // ambiente de cada sala (la sala de servidores es la parte derecha de la oficina)
    const quiet = mood === 'dungeon' || mood === 'silent' || this.cinema || this.mode === 'end';
    const room = quiet ? null : this.mapId === 'office' && this.p?.x >= 17 ? 'server' : this.mapId;
    ambient.room(room);
    ambient.duck(ducked);
    const alarm = !!this.map?.alarm?.(f);
    ambient.setAlarm(alarm && !quiet);
    if (alarm && !this.alarmWas) music.stinger?.('danger');
    this.alarmWas = alarm;
  }

  /** ¿La salida de recepción sigue bloqueada? (hay que resolver el Acto I primero) */
  exitLocked(x, y) {
    if (this.grid[y]?.[x] !== 'X') return false;
    const exit = this.map.exits.find((ex) => ex.x === x && ex.y === y);
    return exit?.req === 'act1' && !(this.f.intruder && this.f.usb);
  }

  warnExit() {
    this.held = [];
    this.p.vx = 0;
    this.p.vy = 0;
    this.face('down', 1);
    this.say(this.f.intruder ? L('Luis: "¡Espera! Antes revisa bien la sala de espera: vi a alguien dejar algo junto al sofá."', 'Luis: "Wait! First check the waiting room: I saw someone leave something by the sofa."', 'Luis: "Espere! Antes examine bem a sala de espera: vi alguém deixar algo junto ao sofá."') : L('Luis: "¡Espera! Antes ayúdame con ese visitante, por favor."', 'Luis: "Wait! First help me with that visitor, please."', 'Luis: "Espere! Antes me ajude com aquele visitante, por favor."'));
  }

  /** Casillas que toca la caja de colisión de los pies con los pies en (px, py). */
  footTiles(px, py) {
    const out = [];
    const x0 = Math.floor((px - FOOT_W) / T);
    const x1 = Math.floor((px + FOOT_W) / T);
    const y0 = Math.floor((py - FOOT_H) / T);
    const y1 = Math.floor((py - 1) / T);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push([x, y]);
    return out;
  }

  canStand(px, py) {
    for (const [x, y] of this.footTiles(px, py)) {
      if (!this.walkable(x, y) && !this.stuck?.has(x + ',' + y)) return false;
      if (this.exitLocked(x, y)) {
        this.bumpExit = true;
        return false;
      }
    }
    return true;
  }

  /** Avanza en un eje; si choca contra una esquina, la rodea deslizándose (como en Zelda). */
  slideAxis(dx, dy) {
    const p = this.p;
    if (!dx && !dy) return;
    if (this.canStand(p.px + dx, p.py + dy)) {
      p.px += dx;
      p.py += dy;
      return;
    }
    const step = Math.abs(dx || dy);
    for (let off = 2; off <= CORNER; off += 2) {
      for (const s of [1, -1]) {
        const ox = dy ? s * off : 0;
        const oy = dx ? s * off : 0;
        if (this.canStand(p.px + ox, p.py + oy) && this.canStand(p.px + ox + dx, p.py + oy + dy)) {
          const m = Math.min(step, off);
          p.px += Math.sign(ox) * m;
          p.py += Math.sign(oy) * m;
          return;
        }
      }
    }
  }

  /** Nubecita de polvo en los pies (al correr). */
  puff(x, y) {
    const g = new Graphics().circle(0, 0, 4).fill({ color: 0xd4d4d4, alpha: 0.35 });
    g.position.set(x + (Math.random() - 0.5) * 6, y);
    g.zIndex = y - 3;
    this.ents.addChild(g);
    tween(g, { alpha: 0, y: y - 8 }, { dur: 420 }).then(() => !g.destroyed && g.destroy());
    tween(g.scale, { x: 2.2, y: 1.6 }, { dur: 420, owner: g });
  }

  /** Movimiento libre en 8 direcciones con aceleración suave y colisión contra la sala. */
  move(dt) {
    const p = this.p;
    const h = this.held;
    const vert = [...h].reverse().find((d) => d === 'up' || d === 'down');
    const horz = [...h].reverse().find((d) => d === 'left' || d === 'right');
    const ix = horz === 'left' ? -1 : horz === 'right' ? 1 : 0;
    const iy = vert === 'up' ? -1 : vert === 'down' ? 1 : 0;
    const running = settings.run === 1 ? !this.shiftHeld : this.shiftHeld;
    const max = (running ? RUN_SPEED : WALK_SPEED) * T;
    const len = Math.hypot(ix, iy) || 1;
    const k = 1 - Math.exp(-dt / (ix || iy ? ACCEL : DECEL));
    p.vx += ((ix / len) * max - p.vx) * k;
    p.vy += ((iy / len) * max - p.vy) * k;
    if (!ix && Math.abs(p.vx) < 4) p.vx = 0;
    if (!iy && Math.abs(p.vy) < 4) p.vy = 0;

    // dirección del sprite: se mantiene mientras siga siendo parte de la diagonal
    if (ix || iy) {
      const cand = [horz, vert].filter(Boolean);
      if (!cand.includes(p.dir)) p.dir = cand.includes(h[h.length - 1]) ? h[h.length - 1] : cand[0];
    }

    this.bumpExit = false;
    // si algo sólido quedó encima del agente (p. ej. un NPC), puede salir de ahí
    this.stuck = new Set(this.footTiles(p.px, p.py).filter(([x, y]) => !this.walkable(x, y)).map(([x, y]) => x + ',' + y));
    const ox = p.px;
    const oy = p.py;
    const n = Math.max(1, Math.ceil((Math.hypot(p.vx, p.vy) * dt) / 6)); // sub-pasos
    for (let i = 0; i < n; i++) {
      this.slideAxis((p.vx * dt) / n, 0);
      this.slideAxis(0, (p.vy * dt) / n);
    }
    const moved = Math.hypot(p.px - ox, p.py - oy);
    p.moving = moved > dt * 25;
    p.x = Math.floor(p.px / T);
    p.y = Math.floor((p.py - 6) / T);

    // animación de caminata según la distancia recorrida (y pasos con sonido)
    if (p.moving && running) {
      p.dustT = (p.dustT ?? 0) - dt;
      if (p.dustT <= 0) {
        p.dustT = 0.09;
        this.puff(p.px - Math.sign(p.vx) * 8, p.py - 2);
      }
    }
    if (p.moving) {
      p.walk += moved;
      const stride = Math.floor(p.walk / (T * 0.45));
      if (stride !== p.stride && stride % 2 === 0) sfx.step({ m: 'marble', r: 'carpet', s: 'metal' }[this.grid[p.y]?.[p.x]] ?? 'office');
      p.stride = stride;
      this.face(p.dir, WALK[stride % 4]);
    } else if (p.sprite.texture !== p.frames[p.dir][1]) this.face(p.dir, 1);
    this.drawPlayer();

    if (this.grid[p.y]?.[p.x] === 'X') {
      const exit = this.map.exits.find((ex) => ex.x === p.x && ex.y === p.y);
      if (exit) return this.travel(exit);
    }
    if (this.bumpExit && (ix || iy)) this.warnExit();
  }
}
