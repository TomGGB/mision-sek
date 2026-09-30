import { Container, Graphics, Rectangle } from 'pixi.js';
import { SEK } from '../theme.js';
import { sfx } from '../sfx.js';
import { settings } from '../settings.js';
import { LANGS, setLang } from '../i18n.js';
import { ptxt } from './ui.js';

/**
 * Selector de idioma desplegable: muestra el idioma actual y, al hacer clic,
 * la lista completa para elegir uno directamente (en vez de ir alternando).
 */
export class LangSelect extends Container {
  constructor({ width = 86, listWidth = 200, up = false } = {}) {
    super();
    this.w = width;
    this.up = up;
    this.isOpen = false;
    const cur = LANGS.find((l) => l.id === settings.lang) ?? LANGS[0];

    // capa invisible que cierra la lista al tocar fuera de ella
    this.catcher = new Graphics().rect(-4000, -4000, 8000, 8000).fill({ color: 0x000000, alpha: 0.001 });
    this.catcher.eventMode = 'static';
    this.catcher.visible = false;
    this.catcher.on('pointertap', () => this.close());
    this.addChild(this.catcher);

    // botón con el idioma actual
    this.btn = new Container();
    this.btn.eventMode = 'static';
    this.btn.cursor = 'pointer';
    this.btn.hitArea = new Rectangle(0, 0, width, 40);
    this.btnBg = new Graphics();
    const label = ptxt(cur.short, { size: 24, anchor: [0, 0.5], x: 18, y: 20, spacing: 1 });
    this.arrow = new Graphics();
    this.btn.addChild(this.btnBg, label, this.arrow);
    this.addChild(this.btn);
    this.drawBtn(false);
    this.btn.on('pointerover', () => this.drawBtn(true)).on('pointerout', () => this.drawBtn(this.isOpen));
    this.btn.on('pointertap', (e) => {
      e.stopPropagation();
      this.toggle();
    });

    // lista desplegable con todos los idiomas
    this.list = new Container();
    this.list.visible = false;
    const rowH = 40;
    const h = LANGS.length * rowH + 8;
    const y0 = up ? -h - 6 : 46;
    const lx = width - listWidth; // la lista se alinea al borde derecho del botón
    this.list.addChild(new Graphics().roundRect(lx, y0, listWidth, h, 8).fill({ color: 0x0f0f0f, alpha: 0.97 }).stroke({ width: 2, color: SEK.green, alpha: 0.7 }));
    LANGS.forEach((l, i) => {
      const row = new Container();
      row.position.set(lx, y0 + 4 + i * rowH);
      row.eventMode = 'static';
      row.cursor = 'pointer';
      row.hitArea = new Rectangle(4, 0, listWidth - 8, rowH);
      const bg = new Graphics();
      const draw = (hover) => bg.clear().roundRect(4, 2, listWidth - 8, rowH - 4, 6).fill({ color: SEK.green, alpha: l.id === cur.id ? 0.22 : hover ? 0.12 : 0 });
      draw(false);
      row.addChild(bg, ptxt(l.short, { size: 20, color: SEK.green, anchor: [0, 0.5], x: 14, y: rowH / 2, spacing: 1 }), ptxt(l.name, { size: 24, anchor: [0, 0.5], x: 50, y: rowH / 2 }));
      if (l.id === cur.id) {
        const check = new Graphics().moveTo(listWidth - 30, rowH / 2).lineTo(listWidth - 25, rowH / 2 + 5).lineTo(listWidth - 16, rowH / 2 - 5).stroke({ width: 3, color: SEK.lime });
        row.addChild(check);
      }
      row.on('pointerover', () => {
        draw(true);
        sfx.hover();
      });
      row.on('pointerout', () => draw(false));
      row.on('pointertap', (e) => {
        e.stopPropagation();
        sfx.click();
        if (l.id === settings.lang) return this.close();
        setLang(l.id);
      });
      this.list.addChild(row);
    });
    this.addChild(this.list);

  }

  drawBtn(on) {
    this.btnBg.clear().roundRect(0, 0, this.w, 40, 20).fill({ color: on ? 0x1f1f1f : 0x111111 }).stroke({ width: 1, color: on ? SEK.green : 0xffffff, alpha: on ? 0.9 : 0.25 });
    const x = this.w - 22;
    const y = 20;
    const d = this.isOpen !== this.up ? -1 : 1;
    this.arrow.clear().poly([x - 6, y - 3 * d, x + 6, y - 3 * d, x, y + 4 * d]).fill(on ? SEK.green : 0xd4d4d4);
  }

  toggle() {
    this.isOpen ? this.close() : this.open();
  }

  open() {
    this.parent?.addChild(this); // queda por encima del resto de la pantalla
    this.isOpen = true;
    this.catcher.visible = true;
    this.list.visible = true;
    this.list.alpha = 0;
    this.list.y = this.up ? 6 : -6;
    sfx.click();
    const t0 = performance.now();
    const step = () => {
      if (this.destroyed || !this.isOpen) return;
      const k = Math.min(1, (performance.now() - t0) / 140);
      this.list.alpha = k;
      this.list.y = (this.up ? 6 : -6) * (1 - k);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    this.drawBtn(true);
  }

  close() {
    this.isOpen = false;
    this.catcher.visible = false;
    this.list.visible = false;
    this.drawBtn(false);
  }

}
