import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { W, H, SEK, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { ease } from '../tween.js';
import { sfx } from '../sfx.js';
import { rpgWindow, ptxt, MenuList, PixelButton, blocker } from '../escape/ui.js';
import { lockupTex, logoCells } from '../escape/logo.js';
import { EscapeScene } from '../escape/EscapeScene.js';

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

    // Resplandor verde detrás del isotipo
    const halo = new Graphics();
    for (let k = 10; k >= 1; k--) halo.circle(930, 400, k * 34).fill({ color: SEK.green, alpha: 0.018 });
    halo.blendMode = 'add';
    this.halo = halo;
    this.addChild(halo);
    this.buildParticles();

    // Barra de navegación
    const nav = new Graphics().rect(0, 0, W, 84).fill({ color: SEK.bg, alpha: 0.9 }).rect(0, 84, W, 1).fill({ color: 0xffffff, alpha: 0.1 });
    this.addChild(nav);
    const lock = new Sprite(lockupTex(2));
    lock.position.set(72, 22);
    this.addChild(lock);
    this.addChild(ptxt('Security\nEcosystem\nKnowledge', { size: 16, color: SEK.text, x: 72 + lock.width + 10, y: 24, lineHeight: 13 }));
    ['Misión', 'Controles', 'Créditos'].forEach((t, i) => this.addChild(ptxt(t, { size: 26, color: SEK.dim, x: 560 + i * 130, y: 28 })));
    this.addChild(new Graphics().roundRect(1010, 22, 70, 40, 20).stroke({ width: 1, color: 0xffffff, alpha: 0.25 }), ptxt('ES', { size: 24, anchor: 0.5, x: 1045, y: 42 }));
    const play = new PixelButton('Jugar', { w: 130, h: 44, size: 26, primary: true, onClick: () => this.start() });
    play.position.set(1090, 20);
    this.addChild(play);

    // Titular
    this.addChild(ptxt('CYBER RESILIENCE, ENGINEERED', { size: 24, color: SEK.green, x: 80, y: 176, spacing: 4 }));
    this.addChild(txt('Misión SEK:', { font: PIXEL, size: 104, color: SEK.text, x: 76, y: 196 }));
    this.addChild(txt('Contrarreloj', { font: PIXEL, size: 104, color: SEK.green, x: 76, y: 280, shadow: SEK.green }));
    this.addChild(
      ptxt('Escaperoom virtual de ciberseguridad. Tienes 25 minutos para detener a un intruso, un deepfake y un ransomware antes de que tomen la red de SEK.', {
        size: 28,
        color: 0xd4d4d4,
        x: 80,
        y: 398,
        wrap: 600,
        lineHeight: 30,
      })
    );

    // Botones principales
    this.btnNew = new PixelButton('Nueva partida', { w: 280, h: 62, size: 32, primary: true, onClick: () => this.start() });
    this.btnNew.position.set(80, 520);
    this.btnOpt = new PixelButton('Opciones', { w: 220, h: 62, size: 32, onClick: () => this.showOptions() });
    this.btnOpt.position.set(376, 520);
    this.addChild(this.btnNew, this.btnOpt);
    this.buttons = [this.btnNew, this.btnOpt];
    this.sel = 0;
    this.focus = new Graphics();
    this.addChild(this.focus);

    // Aviso de audífonos
    const phones = new Graphics()
      .arc(0, 0, 16, Math.PI, 0)
      .stroke({ width: 4, color: SEK.dim })
      .rect(-20, -2, 9, 18)
      .fill(SEK.dim)
      .rect(11, -2, 9, 18)
      .fill(SEK.dim);
    phones.position.set(100, 640);
    this.addChild(phones, ptxt('Utiliza audífonos para una mejor experiencia.', { size: 26, color: SEK.dim, x: 132, y: 628 }));
    this.addChild(ptxt('© SEK · Programa de concientización en ciberseguridad', { size: 20, color: 0x5a5a5a, anchor: [1, 0], x: W - 40, y: H - 36 }));

    this.onKey = (e) => {
      if (this.opts) {
        if (e.key === 'Escape') this.closeOptions();
        else this.opts.list.key(e);
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].includes(e.key)) {
        this.sel = 1 - this.sel;
        sfx.hover();
      } else if ([' ', 'Enter', 'e', 'E'].includes(e.key)) this.buttons[this.sel].emit('pointertap');
    };
    window.addEventListener('keydown', this.onKey);
  }

  destroy(o) {
    window.removeEventListener('keydown', this.onKey);
    super.destroy(o);
  }

  /** Isotipo de SEK formado por partículas pixel que se ensamblan y titilan (como en sek.io). */
  buildParticles() {
    const layer = new Container();
    layer.position.set(930 - 34 * 6, 400 - 26 * 6 - 10);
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
    this.mgr.goto(EscapeScene);
  }

  showOptions() {
    const c = new Container();
    c.addChild(blocker(0.6));
    const win = rpgWindow(520, 300);
    win.position.set(W / 2 - 260, 200);
    c.addChild(win, ptxt('OPCIONES', { size: 30, color: SEK.green, x: W / 2 - 230, y: 222, spacing: 4 }));
    c.addChild(ptxt('Controles: WASD / flechas para moverte · E, Espacio o Enter para interactuar · Esc para pausar', { size: 22, color: SEK.dim, x: W / 2 - 230, y: 262, wrap: 460 }));
    const label = () => `Sonido: ${sfx.muted ? 'NO' : 'SÍ'}`;
    c.list = new MenuList([label(), 'Volver'], {
      width: 460,
      onPick: (i) => {
        if (i === 0) {
          sfx.toggle();
          c.list.items[0].text = label();
        } else this.closeOptions();
      },
    });
    c.list.position.set(W / 2 - 230, 380);
    c.addChild(c.list);
    this.opts = c;
    this.addChild(c);
  }

  closeOptions() {
    this.opts?.destroy({ children: true });
    this.opts = null;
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
    // indicador de foco del teclado
    const b = this.buttons[this.sel];
    this.focus.clear().rect(b.x - 6, b.y - 6, b.w + 12, b.h + 12).stroke({ width: 2, color: SEK.green, alpha: 0.5 + Math.sin(t * 6) * 0.5 });
  }
}
