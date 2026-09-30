import { Container, Graphics } from 'pixi.js';
import { SEK } from '../theme.js';
import { ptxt } from './ui.js';

// Controles táctiles: joystick flotante de 8 direcciones (aparece donde tocas,
// en la mitad izquierda) y botones grandes con respuesta visual. Multitáctil.

const ZONE = { x: 0, y: 200, w: 560, h: 520 };
const HOME = { x: 150, y: 580 };
const RADIUS = 62;
const DEAD = 16;

export class TouchPad extends Container {
  /**
   * @param {object} o
   * @param {(dirs: string[]) => void} o.onDirs  direcciones presionadas (p. ej. ['up', 'right'])
   * @param {Array<{label: string, x: number, y: number, r?: number, down: Function, up?: Function, primary?: boolean}>} o.buttons
   */
  constructor({ onDirs, buttons = [] }) {
    super();
    this.onDirs = onDirs;
    this.dirs = [];
    this.pid = null;

    // zona invisible del joystick
    const zone = new Graphics().rect(ZONE.x, ZONE.y, ZONE.w, ZONE.h).fill({ color: 0x000000, alpha: 0.001 });
    zone.eventMode = 'static';
    this.addChild(zone);

    this.base = new Graphics().circle(0, 0, RADIUS + 10).fill({ color: SEK.card, alpha: 0.45 }).stroke({ width: 3, color: 0xffffff, alpha: 0.35 });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      this.base.rect(Math.cos(a) * (RADIUS - 6) - 3, Math.sin(a) * (RADIUS - 6) - 3, 6, 6).fill({ color: 0xffffff, alpha: k % 2 ? 0.2 : 0.45 });
    }
    this.knob = new Graphics().circle(0, 0, 30).fill({ color: SEK.green, alpha: 0.55 }).stroke({ width: 3, color: SEK.lime, alpha: 0.9 });
    this.stick = new Container();
    this.stick.addChild(this.base, this.knob);
    this.stick.position.set(HOME.x, HOME.y);
    this.stick.alpha = 0.55;
    this.stick.eventMode = 'none';
    this.addChild(this.stick);

    zone.on('pointerdown', (e) => {
      if (this.pid !== null) return;
      this.pid = e.pointerId;
      const p = e.getLocalPosition(this);
      this.stick.position.set(p.x, p.y);
      this.stick.alpha = 1;
      this.move(p);
    });
    this.eventMode = 'static';
    this.on('globalpointermove', (e) => e.pointerId === this.pid && this.move(e.getLocalPosition(this)));
    const end = (e) => e.pointerId === this.pid && this.release();
    zone.on('pointerup', end).on('pointerupoutside', end).on('pointercancel', end);

    for (const b of buttons) this.addButton(b);
  }

  move(p) {
    const dx = p.x - this.stick.x;
    const dy = p.y - this.stick.y;
    const d = Math.hypot(dx, dy);
    const k = d > RADIUS ? RADIUS / d : 1;
    this.knob.position.set(dx * k, dy * k);
    let dirs = [];
    if (d > DEAD) {
      const s = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
      const h = [1, 1, 0, -1, -1, -1, 0, 1][s];
      const v = [0, 1, 1, 1, 0, -1, -1, -1][s];
      if (v) dirs.push(v > 0 ? 'down' : 'up');
      if (h) dirs.push(h > 0 ? 'right' : 'left');
    }
    this.setDirs(dirs);
  }

  release() {
    this.pid = null;
    this.knob.position.set(0, 0);
    this.stick.position.set(HOME.x, HOME.y);
    this.stick.alpha = 0.55;
    this.setDirs([]);
  }

  setDirs(dirs) {
    if (dirs.join() === this.dirs.join()) return;
    this.dirs = dirs;
    this.onDirs?.([...dirs]);
  }

  addButton({ label, x, y, r = 40, down, up, primary }) {
    const b = new Container();
    const g = new Graphics();
    const draw = (on) =>
      g
        .clear()
        .circle(0, 0, r)
        .fill({ color: primary ? SEK.green : SEK.card, alpha: on ? 0.9 : primary ? 0.45 : 0.55 })
        .stroke({ width: 3, color: primary ? SEK.lime : 0xffffff, alpha: on ? 1 : 0.6 });
    draw(false);
    b.addChild(g, ptxt(label, { size: r > 34 ? 30 : 24, anchor: 0.5, color: primary ? 0x04140d : SEK.text }));
    b.position.set(x, y);
    b.eventMode = 'static';
    b.hitArea = { contains: (px, py) => px * px + py * py <= (r + 10) * (r + 10) };
    const press = () => {
      draw(true);
      b.scale.set(0.92);
      down?.();
    };
    const lift = () => {
      draw(false);
      b.scale.set(1);
      up?.();
    };
    b.on('pointerdown', press).on('pointerup', lift).on('pointerupoutside', lift).on('pointercancel', lift);
    this.addChild(b);
    return b;
  }

  destroy(o) {
    this.onDirs = null;
    super.destroy(o);
  }
}
