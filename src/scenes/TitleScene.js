import { Container, Graphics, Sprite, Texture, Rectangle } from 'pixi.js';
import { W, H, SEK, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { ease } from '../tween.js';
import { sfx, audio } from '../sfx.js';
import { music } from '../music.js';
import { rpgWindow, ptxt, PixelButton, blocker } from '../escape/ui.js';
import { lockupTex, logoCells } from '../escape/logo.js';
import { GLOSSARY, CREDITS } from '../escape/story.js';
import { loadRecords } from '../escape/records.js';
import { EscapeScene } from '../escape/EscapeScene.js';
import { loadGame, clearGame } from '../escape/save.js';
import { OptionsPanel } from '../escape/options.js';
import { MAPS } from '../escape/maps.js';

const fmt = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

/** Portada con la estética de sek.io: fondo negro, cuadrícula, verde SEK y el isotipo en partículas. */
export class TitleScene extends Container {
  constructor(mgr) {
    super();
    this.mgr = mgr;
    this.time = 0;

    // Fondo y cuadrícula tenue
    const bg = new Graphics().rect(0, 0, W, H).fill(SEK.bg);
    for (let x = 0; x <= W; x += 48) bg.moveTo(x, 0).lineTo(x, H);
    for (let y = 0; y <= H; y += 48) bg.moveTo(0, y).lineTo(W, y);
    bg.stroke({ width: 1, color: 0xffffff, alpha: 0.035 });
    this.addChild(bg);

    const halo = new Graphics();
    for (let k = 10; k >= 1; k--) halo.circle(930, 370, k * 34).fill({ color: SEK.green, alpha: 0.018 });
    halo.blendMode = 'add';
    this.halo = halo;
    this.addChild(halo);
    this.buildParticles();

    // Barra de navegación (enlaces interactivos)
    const nav = new Graphics().rect(0, 0, W, 84).fill({ color: SEK.bg, alpha: 0.9 }).rect(0, 84, W, 1).fill({ color: 0xffffff, alpha: 0.1 });
    this.addChild(nav);
    const lock = new Sprite(lockupTex(2));
    lock.position.set(72, 22);
    this.addChild(lock);
    this.addChild(ptxt('Security\nEcosystem\nKnowledge', { size: 16, color: SEK.text, x: 72 + lock.width + 10, y: 24, lineHeight: 13 }));
    [
      ['Cómo jugar', () => this.showControls()],
      ['Glosario', () => this.showGlossary()],
      ['Créditos', () => this.showCredits()],
    ].forEach(([t, fn], i) => this.addChild(this.navLink(t, 520 + i * 150, 28, fn)));
    this.addChild(new Graphics().roundRect(1010, 22, 70, 40, 20).stroke({ width: 1, color: 0xffffff, alpha: 0.25 }), ptxt('ES', { size: 24, anchor: 0.5, x: 1045, y: 42 }));
    const play = new PixelButton('Jugar', { w: 130, h: 44, size: 26, primary: true, onClick: () => this.start() });
    play.position.set(1090, 20);
    this.addChild(play);

    // Titular
    this.addChild(ptxt('CYBER RESILIENCE, ENGINEERED', { size: 24, color: SEK.green, x: 80, y: 176, spacing: 4 }));
    this.addChild(txt('Misión SEK:', { font: PIXEL, size: 104, color: SEK.text, x: 76, y: 196 }));
    this.addChild(txt('Contrarreloj', { font: PIXEL, size: 104, color: SEK.green, x: 76, y: 280, shadow: SEK.green }));
    this.addChild(
      ptxt('Escaperoom virtual de ciberseguridad. Tienes 15 minutos para descubrir qué está pasando en las oficinas de SEK... antes de que sea tarde.', {
        size: 28,
        color: 0xd4d4d4,
        x: 80,
        y: 398,
        wrap: 600,
        lineHeight: 30,
      })
    );

    // Botones principales
    this.save = loadGame();
    this.buttons = [];
    if (this.save) this.buttons.push(new PixelButton('Continuar', { w: 200, h: 62, size: 32, primary: true, onClick: () => this.continueGame() }));
    this.buttons.push(
      new PixelButton('Nueva partida', { w: 220, h: 62, size: 32, primary: !this.save, onClick: () => this.newGame() }),
      new PixelButton('Récords', { w: 140, h: 62, size: 30, onClick: () => this.showRecords() }),
      new PixelButton('Opciones', { w: 140, h: 62, size: 30, onClick: () => this.showOptions() })
    );
    let bx = 80;
    for (const b of this.buttons) {
      b.position.set(bx, 520);
      bx += b.w + 14;
      this.addChild(b);
    }
    if (this.save) {
      const room = MAPS[this.save.mapId]?.name ?? '';
      this.addChild(ptxt(`💾 Partida guardada · ${room} · quedan ${fmt(this.save.timeLeft)}`, { size: 22, color: SEK.green, x: 80, y: 590 }));
    }
    this.sel = 0;
    this.focus = new Graphics();
    this.addChild(this.focus);

    // Aviso de audífonos
    const phones = new Graphics().arc(0, 0, 16, Math.PI, 0).stroke({ width: 4, color: SEK.dim }).rect(-20, -2, 9, 18).fill(SEK.dim).rect(11, -2, 9, 18).fill(SEK.dim);
    phones.position.set(100, 640);
    this.addChild(phones, ptxt('Utiliza audífonos: la música cambia según lo que pase en el juego.', { size: 26, color: SEK.dim, x: 132, y: 628 }));
    this.addChild(ptxt('© SEK · Programa de concientización en ciberseguridad', { size: 20, color: 0x5a5a5a, anchor: [1, 0], x: W - 40, y: H - 36 }));
    this.pressAny = ptxt('♪ Presiona cualquier tecla para activar la música', { size: 22, color: SEK.green, anchor: [1, 0], x: W - 40, y: 100 });
    this.addChild(this.pressAny);

    // Música: los navegadores exigen un gesto del usuario para reproducir audio
    this.onGesture = () => {
      audio();
      music.start();
      music.mood('title');
      this.pressAny.visible = false;
    };
    if (music.running) {
      music.mood('title');
      this.pressAny.visible = false;
    }
    window.addEventListener('pointerdown', this.onGesture, { once: true });

    this.onKey = (e) => {
      this.onGesture();
      if (this.panel?.key) {
        this.panel.key(e);
        return;
      }
      if (this.panel) {
        if (this.panel.list) {
          if (e.key === 'Escape') this.closePanel();
          else this.panel.list.key(e);
        } else if (['Escape', 'Enter', ' ', 'e', 'E'].includes(e.key)) this.closePanel();
        return;
      }
      if (['ArrowLeft', 'a', 'ArrowUp', 'w'].includes(e.key)) this.move(-1);
      else if (['ArrowRight', 'd', 'ArrowDown', 's'].includes(e.key)) this.move(1);
      else if ([' ', 'Enter', 'e', 'E'].includes(e.key)) this.buttons[this.sel].emit('pointertap');
    };
    window.addEventListener('keydown', this.onKey);
  }

  destroy(o) {
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('pointerdown', this.onGesture);
    super.destroy(o);
  }

  move(d) {
    this.sel = (this.sel + d + this.buttons.length) % this.buttons.length;
    sfx.hover();
  }

  navLink(label, x, y, onClick) {
    const c = new Container();
    const t = ptxt(label, { size: 26, color: SEK.dim });
    const line = new Graphics().rect(0, 30, t.width, 2).fill(SEK.green);
    line.visible = false;
    c.addChild(t, line);
    c.position.set(x, y);
    c.eventMode = 'static';
    c.cursor = 'pointer';
    c.hitArea = new Rectangle(-6, -4, t.width + 12, 40);
    c.on('pointerover', () => {
      t.style.fill = SEK.text;
      line.visible = true;
      sfx.hover();
    });
    c.on('pointerout', () => {
      t.style.fill = SEK.dim;
      line.visible = false;
    });
    c.on('pointertap', () => {
      sfx.click();
      onClick();
    });
    return c;
  }

  /** Crea un panel emergente con título; `build(c, x, y, w)` agrega el contenido. */
  openPanel(title, w, h, build) {
    this.closePanel();
    const c = new Container();
    const b = blocker(0.7);
    b.on('pointertap', () => this.closePanel());
    c.addChild(b);
    const x = W / 2 - w / 2;
    const y = H / 2 - h / 2;
    const win = rpgWindow(w, h);
    win.position.set(x, y);
    win.eventMode = 'static';
    c.addChild(win, ptxt(title, { size: 30, color: SEK.green, x: x + 32, y: y + 22, spacing: 4 }));
    build(c, x + 32, y + 70, w - 64);
    const close = new PixelButton('Volver', { w: 150, h: 46, size: 26, onClick: () => this.closePanel() });
    close.position.set(x + w - 182, y + h - 66);
    c.addChild(close);
    this.panel = c;
    this.addChild(c);
    sfx.menu();
    return c;
  }

  closePanel() {
    if (!this.panel) return;
    this.panel.destroy({ children: true });
    this.panel = null;
  }

  showControls() {
    const keycap = (c, label, x, y, w = 56) => {
      c.addChild(new Graphics().rect(x, y, w, 44).fill(0x222222).rect(x, y + 38, w, 6).fill(0x111111).rect(x + 1, y + 1, w - 2, 42).stroke({ width: 2, color: 0xffffff, alpha: 0.25 }));
      c.addChild(ptxt(label, { size: 24, anchor: 0.5, x: x + w / 2, y: y + 20 }));
    };
    this.openPanel('CÓMO JUGAR', 900, 560, (c, x, y) => {
      const rows = [
        [['W', 'A', 'S', 'D'], 'Moverte (también con las flechas)'],
        [['E', 'ESPACIO'], 'Interactuar, hablar y avanzar diálogos'],
        [['TAB', 'I'], 'Abrir tus objetos y el diario de misiones'],
        [['H'], 'Mostrar una pista si estás atascado'],
        [['ESC'], 'Pausa'],
        [['ESPACIO'], 'En la red: golpe antivirus contra el malware'],
      ];
      rows.forEach(([keys, desc], i) => {
        let kx = x;
        for (const k of keys) {
          const w = k.length > 2 ? 120 : 56;
          keycap(c, k, kx, y + i * 62, w);
          kx += w + 8;
        }
        c.addChild(ptxt(desc, { size: 28, color: 0xd4d4d4, x: x + 300, y: y + 8 + i * 62 }));
      });
      c.addChild(ptxt('Las misiones aparecen a medida que exploras. Cada error resta tiempo; cada buena práctica lo suma.', { size: 24, color: SEK.dim, x, y: y + 386, wrap: 820 }));
    });
  }

  showGlossary() {
    this.openPanel('GLOSARIO DE CIBERSEGURIDAD', 1100, 600, (c, x, y) => {
      GLOSSARY.forEach(([term, def], i) => {
        const cx = x + (i % 2) * 520;
        const cy = y + Math.floor(i / 2) * 72;
        c.addChild(ptxt(term, { size: 28, color: SEK.green, x: cx, y: cy }));
        c.addChild(ptxt(def, { size: 22, color: 0xd4d4d4, x: cx, y: cy + 28, wrap: 490, lineHeight: 22 }));
      });
    });
  }

  showCredits() {
    this.openPanel('CRÉDITOS', 760, 440, (c, x, y, w) => {
      const lock = new Sprite(lockupTex(2));
      lock.position.set(x + w / 2 - lock.width / 2, y);
      c.addChild(lock);
      CREDITS.forEach(([role, name], i) => {
        c.addChild(ptxt(role, { size: 22, color: SEK.green, anchor: [0.5, 0], x: x + w / 2, y: y + 80 + i * 72, spacing: 3 }));
        c.addChild(txt(name, { font: PIXEL, size: i < 2 ? 40 : 30, color: SEK.text, anchor: [0.5, 0], x: x + w / 2, y: y + 104 + i * 72 }));
      });
    });
  }

  showRecords() {
    const recs = loadRecords();
    this.openPanel('RÉCORDS', 820, 520, (c, x, y) => {
      if (!recs.length) {
        c.addChild(ptxt('Todavía no hay récords.\n¡Completa la misión para registrar tu primer tiempo!', { size: 30, color: SEK.dim, x, y: y + 20, lineHeight: 34 }));
        return;
      }
      ['#', 'RANGO', 'TIEMPO RESTANTE', 'ERRORES', '★', 'FECHA'].forEach((h, i) => c.addChild(ptxt(h, { size: 22, color: SEK.green, x: x + [0, 50, 170, 390, 520, 580][i], y, spacing: 2 })));
      recs.forEach((r, i) => {
        const ry = y + 44 + i * 52;
        if (i === 0) c.addChild(new Graphics().rect(x - 12, ry - 6, 780, 44).fill({ color: SEK.green, alpha: 0.12 }));
        const vals = [String(i + 1), r.rank, fmt(r.timeLeft), String(r.errors), `${r.bonus}/5`, r.date];
        vals.forEach((v, k) => c.addChild(ptxt(v, { size: 30, color: k === 1 ? SEK.lime : SEK.text, x: x + [0, 50, 170, 390, 520, 580][k], y: ry })));
      });
    });
  }

  showOptions() {
    this.closePanel();
    sfx.menu();
    this.panel = new OptionsPanel({ onClose: () => this.closePanel() });
    this.addChild(this.panel);
  }

  continueGame() {
    this.onGesture();
    this.mgr.goto(EscapeScene, { continue: true });
  }

  /** Nueva partida: si hay una guardada, pide confirmación antes de borrarla. */
  newGame() {
    if (!this.save) return this.start();
    const c = this.openPanel('¿EMPEZAR DE CERO?', 620, 280, (c, x, y) => {
      c.addChild(ptxt('Se perderá la partida guardada. ¿Quieres comenzar una nueva misión?', { size: 28, color: 0xd4d4d4, x, y, wrap: 556, lineHeight: 30 }));
      const yes = new PixelButton('Sí, empezar', { w: 200, h: 50, size: 28, primary: true, onClick: () => {
        clearGame();
        this.start();
      } });
      yes.position.set(x, y + 110);
      c.addChild(yes);
    });
    return c;
  }

  /** Isotipo de SEK formado por partículas pixel que se ensamblan y titilan (como en sek.io). */
  buildParticles() {
    const layer = new Container();
    layer.position.set(930 - 34 * 6, 370 - 26 * 6 - 10);
    this.addChild(layer);
    const cols = [SEK.green, SEK.green, SEK.lime, 0x0a7a45];
    this.parts = [];
    for (const [x, y] of logoCells(0.5)) {
      if (Math.random() < 0.28) continue;
      const s = new Sprite(Texture.WHITE);
      const size = Math.random() < 0.3 ? 5 : 3;
      s.width = size;
      s.height = size;
      s.tint = cols[Math.floor(Math.random() * cols.length)];
      s.tx = x * 6;
      s.ty = y * 6;
      s.position.set(s.tx + (Math.random() - 0.5) * 900, s.ty + (Math.random() - 0.5) * 700);
      s.alpha = 0;
      s.phase = Math.random() * Math.PI * 2;
      s.delay = Math.random() * 0.8;
      layer.addChild(s);
      this.parts.push(s);
    }
  }

  start() {
    this.onGesture();
    this.mgr.goto(EscapeScene);
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    for (const p of this.parts) {
      const k = Math.min(1, Math.max(0, (t - p.delay) / 1.6));
      const e = ease.outCubic(k);
      p.x += (p.tx - p.x) * Math.min(1, dt * (1 + e * 5));
      p.y += (p.ty - p.y) * Math.min(1, dt * (1 + e * 5));
      p.alpha = e * (0.55 + Math.sin(t * 2.4 + p.phase) * 0.45);
    }
    this.halo.alpha = 0.8 + Math.sin(t * 1.2) * 0.2;
    if (this.pressAny.visible) this.pressAny.alpha = 0.5 + Math.sin(t * 4) * 0.5;
    const b = this.buttons[this.sel];
    this.focus.clear().rect(b.x - 6, b.y - 6, b.w + 12, b.h + 12).stroke({ width: 2, color: SEK.green, alpha: 0.5 + Math.sin(t * 6) * 0.5 });
  }
}
