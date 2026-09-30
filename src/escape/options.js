import { Container, Graphics, Rectangle } from 'pixi.js';
import { W, H, SEK } from '../theme.js';
import { sfx, applyVolumes } from '../sfx.js';
import { settings, saveSettings } from '../settings.js';
import { rpgWindow, ptxt, blocker, PixelButton } from './ui.js';

// Filas del menú de opciones. Los volúmenes van de 0 a 10; el resto son listas de valores.
const ROWS = [
  { key: 'master', label: 'Volumen general', slider: true },
  { key: 'music', label: 'Música', slider: true },
  { key: 'sfx', label: 'Efectos y voces', slider: true },
  { key: 'textSpeed', label: 'Velocidad del texto', values: ['Lenta', 'Normal', 'Rápida', 'Instantánea'] },
  { key: 'run', label: 'Correr', values: ['Mantener Shift', 'Siempre'] },
  { key: 'touch', label: 'Controles táctiles', values: ['Automático', 'Siempre', 'Nunca'], note: 'se aplica al volver a entrar' },
  { key: 'fullscreen', label: 'Pantalla completa', values: ['No', 'Sí'], action: true },
];

/** Panel de opciones (portada y pausa). Flechas ↑↓ elegir, ←→ cambiar, Esc volver. */
export class OptionsPanel extends Container {
  constructor({ onClose }) {
    super();
    this.onClose = onClose;
    this.sel = 0;
    const b = blocker(0.75);
    b.on('pointertap', () => this.close());
    this.addChild(b);
    const w = 820;
    const h = 600;
    this.x0 = W / 2 - w / 2;
    this.y0 = H / 2 - h / 2;
    const win = rpgWindow(w, h);
    win.position.set(this.x0, this.y0);
    win.eventMode = 'static';
    this.addChild(win, ptxt('OPCIONES', { size: 32, color: SEK.green, x: this.x0 + 32, y: this.y0 + 22, spacing: 4 }));
    this.addChild(ptxt('↑↓ elegir · ←→ cambiar · Esc volver', { size: 22, color: SEK.dim, anchor: [1, 0], x: this.x0 + w - 32, y: this.y0 + 30 }));
    this.rows = new Container();
    this.addChild(this.rows);
    const back = new PixelButton('Volver', { w: 160, h: 50, size: 28, primary: true, onClick: () => this.close() });
    back.position.set(this.x0 + w - 192, this.y0 + h - 74);
    this.addChild(back);
    this.render();
  }

  value(r) {
    if (r.key === 'fullscreen') return document.fullscreenElement ? 1 : 0;
    return settings[r.key];
  }

  change(i, d) {
    const r = ROWS[i];
    if (r.key === 'fullscreen') {
      try {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      } catch {}
      setTimeout(() => !this.destroyed && this.render(), 250);
      sfx.click();
      return;
    }
    const max = r.slider ? 10 : r.values.length - 1;
    const v = settings[r.key];
    settings[r.key] = r.slider ? Math.max(0, Math.min(10, v + d)) : (v + d + max + 1) % (max + 1);
    saveSettings();
    applyVolumes();
    sfx.click(); // sirve de prueba del volumen
    this.render();
  }

  render() {
    this.rows.removeChildren().forEach((c) => c.destroy({ children: true }));
    ROWS.forEach((r, i) => {
      const y = this.y0 + 84 + i * 64;
      const x = this.x0 + 32;
      const on = i === this.sel;
      const row = new Container();
      if (on) row.addChild(new Graphics().rect(x - 8, y - 6, 756, 54).fill({ color: SEK.green, alpha: 0.14 }).rect(x - 8, y - 6, 4, 54).fill(SEK.green));
      row.addChild(ptxt(r.label, { size: 30, color: on ? SEK.text : 0xd4d4d4, x, y: y + 4 }));
      if (r.note) row.addChild(ptxt(r.note, { size: 18, color: 0x6a6a6a, x, y: y + 32 }));
      const vx = x + 380;
      const arrow = (label, ax, d) => {
        const a = new Container();
        a.addChild(new Graphics().rect(0, 0, 40, 40).fill(0x1a1a1a).rect(1, 1, 38, 38).stroke({ width: 2, color: 0xffffff, alpha: 0.2 }), ptxt(label, { size: 26, anchor: 0.5, x: 20, y: 19 }));
        a.position.set(ax, y);
        a.eventMode = 'static';
        a.cursor = 'pointer';
        a.hitArea = new Rectangle(0, 0, 40, 40);
        a.on('pointertap', () => {
          this.sel = i;
          this.change(i, d);
        });
        row.addChild(a);
      };
      arrow('◀', vx, -1);
      arrow('▶', vx + 310, 1);
      const v = this.value(r);
      if (r.slider) {
        for (let k = 0; k < 10; k++) row.addChild(new Graphics().rect(vx + 52 + k * 25, y + 8, 20, 24).fill(k < v ? SEK.green : 0x2a2a2a));
      } else {
        row.addChild(ptxt(r.values[v], { size: 28, color: SEK.green, anchor: [0.5, 0], x: vx + 175, y: y + 4 }));
      }
      const hit = new Graphics().rect(x - 8, y - 6, 370, 54).fill({ color: 0, alpha: 0.001 });
      hit.eventMode = 'static';
      hit.cursor = 'pointer';
      hit.on('pointertap', () => {
        this.sel = i;
        sfx.hover();
        this.render();
      });
      row.addChild(hit);
      this.rows.addChild(row);
    });
  }

  close() {
    sfx.menu();
    this.onClose?.();
  }

  key(e) {
    const k = e.key;
    if (k === 'Escape') this.close();
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') {
      this.sel = (this.sel + ROWS.length - 1) % ROWS.length;
      sfx.hover();
      this.render();
    } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
      this.sel = (this.sel + 1) % ROWS.length;
      sfx.hover();
      this.render();
    } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') this.change(this.sel, -1);
    else if (k === 'ArrowRight' || k === 'd' || k === 'D' || k === 'Enter' || k === ' ') this.change(this.sel, 1);
    return true;
  }
}
