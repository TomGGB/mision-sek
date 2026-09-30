import { Container, Graphics, Sprite } from 'pixi.js';
import { W, H, SEK, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { tween, ease } from '../tween.js';
import { sfx } from '../sfx.js';
import { ptxt, rpgWindow } from './ui.js';
import { charFrames } from './chars.js';

// ════════════════════════════════════════════════════════════════════
//  "La red por dentro": minijuego de acción estilo Zelda.
//  Entras a la red de SEK, eliminas malware con tu antivirus y
//  escaneas los 3 nodos infectados. Tienes 3 corazones.
// ════════════════════════════════════════════════════════════════════

const ARENA = { x0: 70, y0: 120, x1: 1210, y1: 660 };
const PILLARS = [
  [300, 250, 70, 70], [910, 250, 70, 70], [300, 470, 70, 70], [910, 470, 70, 70], [605, 360, 70, 70],
];
const NODES = [
  { x: 190, y: 190, name: 'PC-PEDRO', mac: '3C:52:82:4B:10:A7' },
  { x: 1090, y: 190, name: 'PC-CAMILA', mac: '3C:52:82:77:C2:05' },
  { x: 640, y: 600, name: '???  (ala Gerencia)', mac: '3C:52:82:1F:9A:3F' },
];
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const KEYS = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
const WALK = [0, 1, 2, 1];

function bugGfx(color, legs) {
  const g = new Graphics();
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.moveTo(s * 8, -4 + k * 6).lineTo(s * (16 + (legs ? 2 : 0)), -8 + k * 7 + (legs ? 2 : -2)).stroke({ width: 3, color: 0x23202a });
  g.ellipse(0, 2, 12, 11).fill(color).stroke({ width: 2, color: 0x23202a });
  g.circle(0, -10, 7).fill(color).stroke({ width: 2, color: 0x23202a });
  g.rect(-4, -12, 3, 3).fill(0xffffff).rect(1, -12, 3, 3).fill(0xffffff);
  g.rect(-6, 0, 12, 2).fill(0x23202a);
  return g;
}

export class NetDungeon extends Container {
  constructor({ onWin, onLose }) {
    super();
    this.onWin = onWin;
    this.onLose = onLose;
    this.time = 0;
    this.held = [];
    this.hp = 6; // medios corazones
    this.inv = 0;
    this.cool = 0;
    this.done = false;

    // Ciberespacio: fondo, cuadrícula y muros de luz
    const bg = new Graphics().rect(0, 0, W, H).fill(0x030805);
    for (let x = ARENA.x0; x <= ARENA.x1; x += 30) bg.moveTo(x, ARENA.y0).lineTo(x, ARENA.y1);
    for (let y = ARENA.y0; y <= ARENA.y1; y += 30) bg.moveTo(ARENA.x0, y).lineTo(ARENA.x1, y);
    bg.stroke({ width: 1, color: SEK.green, alpha: 0.09 });
    bg.rect(ARENA.x0 - 8, ARENA.y0 - 8, ARENA.x1 - ARENA.x0 + 16, ARENA.y1 - ARENA.y0 + 16).stroke({ width: 6, color: SEK.green, alpha: 0.8 });
    for (const [x, y, w, h] of PILLARS) {
      bg.rect(x, y, w, h).fill(0x0b2a1a).rect(x, y, w, h).stroke({ width: 3, color: SEK.green, alpha: 0.7 });
      for (let k = 0; k < 3; k++) bg.rect(x + 10, y + 12 + k * 18, w - 20, 6).fill({ color: SEK.lime, alpha: 0.3 });
    }
    bg.eventMode = 'static';
    this.addChild(bg);
    this.bits = new Container();
    this.addChild(this.bits);
    for (let k = 0; k < 40; k++) {
      const t = txt(Math.random() < 0.5 ? '0' : '1', { font: PIXEL, size: 18 + Math.random() * 12, color: SEK.green });
      t.alpha = 0.08 + Math.random() * 0.12;
      t.position.set(ARENA.x0 + Math.random() * (ARENA.x1 - ARENA.x0), ARENA.y0 + Math.random() * (ARENA.y1 - ARENA.y0));
      t.v = 15 + Math.random() * 25;
      this.bits.addChild(t);
    }

    this.world = new Container();
    this.world.sortableChildren = true;
    this.addChild(this.world);

    // Nodos infectados (se desbloquean al eliminar a sus guardianes)
    this.nodes = NODES.map((n, i) => {
      const c = new Container();
      c.position.set(n.x, n.y);
      c.g = new Graphics();
      c.label = ptxt('BLOQUEADO', { size: 20, color: 0xf87171, anchor: 0.5, y: 44 });
      c.addChild(c.g, c.label);
      c.zIndex = n.y;
      this.world.addChild(c);
      return { ...n, i, view: c, guards: 3, scanned: false };
    });

    // Malware: 3 guardianes por nodo
    this.enemies = [];
    this.nodes.forEach((n) => {
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        const sx = Math.min(ARENA.x1 - 30, Math.max(ARENA.x0 + 30, n.x + Math.cos(a) * 90));
        const sy = Math.min(ARENA.y1 - 30, Math.max(ARENA.y0 + 40, n.y + Math.sin(a) * 80 + 30));
        this.spawn(sx, sy, n, k === 2 ? 'trojan' : 'worm');
      }
    });

    // Jugador
    this.frames = charFrames('agent');
    this.dir = 'up';
    this.px = W / 2;
    this.py = 600;
    this.player = new Sprite(this.frames.up[1]);
    this.player.anchor.set(0.5, 1);
    this.shadow = new Graphics().ellipse(0, 0, 14, 5).fill({ color: SEK.green, alpha: 0.35 });
    this.slash = new Graphics();
    this.world.addChild(this.shadow, this.player, this.slash);
    this.steps = 0;

    this.pickups = [];
    this.fx = new Container();
    this.addChild(this.fx);

    // HUD del minijuego
    const top = rpgWindow(W - 250, 70);
    top.position.set(20, 20);
    this.addChild(top);
    this.hearts = new Graphics();
    this.hearts.position.set(44, 40);
    this.addChild(this.hearts);
    this.addChild(ptxt('LA RED POR DENTRO · SW-CORE-01', { size: 32, color: SEK.green, anchor: [0.5, 0], x: 560, y: 36, spacing: 3 }));
    this.goal = ptxt('', { size: 26, color: SEK.text, x: 70, y: 672 });
    this.addChild(this.goal);
    this.addChild(ptxt('WASD: moverte · ESPACIO: antivirus · E: escanear', { size: 24, color: SEK.dim, anchor: [1, 0], x: 1210, y: 672 }));
    this.drawHearts();
    this.refreshGoal();

    this.onUp = (e) => {
      const d = KEYS[e.key];
      if (d) this.held = this.held.filter((h) => h !== d);
    };
    window.addEventListener('keyup', this.onUp);
    this.banner('¡Elimina el malware y escanea los 3 nodos infectados!');
  }

  destroy(o) {
    window.removeEventListener('keyup', this.onUp);
    super.destroy(o);
  }

  spawn(x, y, node, kind) {
    const c = new Container();
    const color = kind === 'trojan' ? 0xff8a3d : 0xf87171;
    c.frames = [bugGfx(color, false), bugGfx(color, true)];
    c.addChild(...c.frames);
    c.frames[1].visible = false;
    c.position.set(x, y);
    this.world.addChild(c);
    this.enemies.push({ view: c, x, y, node, kind, hp: kind === 'trojan' ? 3 : 2, speed: kind === 'trojan' ? 95 : 70, vx: 0, vy: 0, t: Math.random() * 2, hurt: 0, dash: 0 });
  }

  banner(msg) {
    const c = new Container();
    const t = ptxt(msg, { size: 34, color: SEK.text, anchor: 0.5, x: W / 2, y: 132 });
    const bg = rpgWindow(t.width + 60, 54);
    bg.position.set(W / 2 - t.width / 2 - 30, 105);
    c.addChild(bg, t);
    this.fx.addChild(c);
    tween(c, { alpha: 0 }, { dur: 600, delay: 2200 }).then(() => !c.destroyed && c.destroy({ children: true }));
  }

  drawHearts() {
    // corazones pixel: cada uno vale 2 medios; se rellena mitad izquierda y luego derecha
    const g = this.hearts.clear();
    const shape = [[2, 4, 10, 6], [18, 4, 10, 6], [0, 8, 30, 10], [4, 18, 22, 6], [9, 24, 12, 5]];
    for (let k = 0; k < 3; k++) {
      const x = k * 40;
      const v = Math.max(0, Math.min(2, this.hp - k * 2));
      for (const [rx, ry, rw, rh] of shape) {
        g.rect(x + rx, ry, rw, rh).fill(0x3a1a1a);
        const lw = Math.min(rx + rw, 15) - rx;
        if (v >= 1 && lw > 0) g.rect(x + rx, ry, lw, rh).fill(0xf87171);
        const rs = Math.max(rx, 15);
        if (v >= 2 && rx + rw > rs) g.rect(x + rs, ry, rx + rw - rs, rh).fill(0xf87171);
      }
    }
  }

  refreshGoal() {
    const n = this.nodes.filter((x) => x.scanned).length;
    this.goal.text = `Nodos escaneados: ${n}/3 · Malware: ${this.enemies.length}`;
  }

  blocked(x, y, r = 14) {
    if (x < ARENA.x0 + r || x > ARENA.x1 - r || y < ARENA.y0 + r + 10 || y > ARENA.y1 - 4) return true;
    return PILLARS.some(([px, py, w, h]) => x > px - r && x < px + w + r && y > py - 4 && y < py + h + r);
  }

  attack() {
    if (this.cool > 0 || this.done) return;
    this.cool = 0.35;
    this.slashT = 0.14;
    sfx.swing();
    const [dx, dy] = DIR[this.dir];
    const hx = this.px + dx * 40;
    const hy = this.py - 18 + dy * 40;
    for (const e of [...this.enemies]) {
      if (Math.hypot(e.x - hx, e.y - hy) > 52) continue;
      e.hp--;
      e.hurt = 0.2;
      e.vx = dx * 420;
      e.vy = dy * 420;
      sfx.hit();
      if (e.hp <= 0) this.kill(e);
    }
  }

  kill(e) {
    sfx.enemyDie();
    this.enemies = this.enemies.filter((x) => x !== e);
    for (let k = 0; k < 10; k++) {
      const p = new Graphics().rect(-3, -3, 6, 6).fill(k % 2 ? SEK.green : 0xf87171);
      p.position.set(e.x, e.y);
      this.fx.addChild(p);
      const a = Math.random() * Math.PI * 2;
      tween(p, { x: e.x + Math.cos(a) * 50, y: e.y + Math.sin(a) * 50, alpha: 0 }, { dur: 450, fn: ease.outCubic }).then(() => !p.destroyed && p.destroy());
    }
    e.view.destroy({ children: true });
    e.node.guards--;
    if (e.node.guards === 0) {
      sfx.good();
      this.banner(`Nodo ${e.node.name.split(' ')[0]} desbloqueado: acércate y escanéalo con E`);
    }
    if (Math.random() < 0.3 && this.hp < 6) {
      const h = new Graphics().rect(-8, -6, 7, 5).fill(0xf87171).rect(1, -6, 7, 5).fill(0xf87171).rect(-9, -2, 18, 6).fill(0xf87171).rect(-5, 4, 10, 4).fill(0xf87171);
      h.position.set(e.x, e.y);
      this.world.addChild(h);
      this.pickups.push(h);
    }
    this.refreshGoal();
  }

  scan() {
    const n = this.nodes.find((x) => !x.scanned && Math.hypot(x.x - this.px, x.y + 20 - this.py) < 80);
    if (!n) return;
    if (n.guards > 0) {
      sfx.bad();
      this.banner('El malware protege este nodo: elimínalo primero');
      return;
    }
    n.scanned = true;
    sfx.scan();
    this.banner(`Escaneado: ${n.name} · MAC ${n.mac}`);
    this.refreshGoal();
    if (this.nodes.every((x) => x.scanned)) this.win();
  }

  async win() {
    this.done = true;
    sfx.itemGet();
    await new Promise((r) => setTimeout(r, 2400));
    if (!this.destroyed) this.onWin?.();
  }

  hurt(e) {
    if (this.inv > 0 || this.done) return;
    this.hp--;
    this.inv = 1.1;
    sfx.hurt();
    const d = Math.hypot(this.px - e.x, this.py - e.y) || 1;
    this.kx = ((this.px - e.x) / d) * 380;
    this.ky = ((this.py - e.y) / d) * 380;
    this.drawHearts();
    if (this.hp <= 0) {
      this.done = true;
      this.banner('¡El malware te expulsó de la red!');
      setTimeout(() => !this.destroyed && this.onLose?.(), 1600);
    }
  }

  update(dt) {
    this.time += dt;
    this.cool = Math.max(0, this.cool - dt);
    this.inv = Math.max(0, this.inv - dt);
    for (const b of this.bits.children) {
      b.y += b.v * dt;
      if (b.y > ARENA.y1) b.y = ARENA.y0;
    }

    // Jugador (movimiento libre, no por casillas)
    const d = this.held[this.held.length - 1];
    let mx = 0;
    let my = 0;
    if (d && !this.done) {
      this.dir = d;
      [mx, my] = DIR[d];
    }
    const sp = 230;
    let nx = this.px + mx * sp * dt + (this.kx ?? 0) * dt;
    let ny = this.py + my * sp * dt + (this.ky ?? 0) * dt;
    this.kx = (this.kx ?? 0) * 0.85;
    this.ky = (this.ky ?? 0) * 0.85;
    if (!this.blocked(nx, this.py)) this.px = nx;
    if (!this.blocked(this.px, ny)) this.py = ny;
    const moving = mx || my;
    if (moving) this.steps += dt * 8;
    this.player.texture = this.frames[this.dir][moving ? WALK[Math.floor(this.steps) % 4] : 1];
    this.player.position.set(this.px, this.py);
    this.player.alpha = this.inv > 0 && Math.floor(this.time * 20) % 2 ? 0.3 : 1;
    this.player.zIndex = this.py;
    this.shadow.position.set(this.px, this.py - 2);
    this.shadow.zIndex = this.py - 1;

    // Golpe antivirus (arco verde)
    this.slash.clear();
    if (this.slashT > 0) {
      this.slashT -= dt;
      const [dx, dy] = DIR[this.dir];
      const a0 = Math.atan2(dy, dx);
      const cx = this.px;
      const cy = this.py - 20;
      this.slash.arc(cx, cy, 48, a0 - 1.1, a0 + 1.1).stroke({ width: 10, color: SEK.lime, alpha: 0.9 });
      this.slash.arc(cx, cy, 34, a0 - 0.8, a0 + 0.8).stroke({ width: 4, color: 0xffffff, alpha: 0.8 });
      this.slash.zIndex = this.py + 1;
    }

    // Malware: persigue al jugador si está cerca de su nodo
    for (const e of this.enemies) {
      e.t += dt;
      const dist = Math.hypot(this.px - e.x, this.py - 18 - e.y);
      let tx = 0;
      let ty = 0;
      if (dist < 280) {
        tx = (this.px - e.x) / dist;
        ty = (this.py - 18 - e.y) / dist;
        if (e.kind === 'trojan' && e.t % 2.2 < 0.35) {
          tx *= 3;
          ty *= 3;
        }
      } else {
        tx = Math.cos(e.t * 0.9 + e.node.i);
        ty = Math.sin(e.t * 1.3 + e.node.i);
      }
      const ex = e.x + (tx * e.speed + e.vx) * dt;
      const ey = e.y + (ty * e.speed + e.vy) * dt;
      e.vx *= 0.85;
      e.vy *= 0.85;
      if (!this.blocked(ex, e.y, 12)) e.x = ex;
      if (!this.blocked(e.x, ey, 12)) e.y = ey;
      e.view.position.set(e.x, e.y);
      e.view.zIndex = e.y;
      const f = Math.floor(e.t * 8) % 2;
      e.view.frames[0].visible = !f;
      e.view.frames[1].visible = !!f;
      e.view.alpha = e.hurt > 0 ? 0.4 : 1;
      e.hurt = Math.max(0, e.hurt - dt);
      if (dist < 26) this.hurt(e);
    }

    // Recoger corazones
    for (const h of [...this.pickups]) {
      if (Math.hypot(h.x - this.px, h.y - this.py + 16) < 30) {
        this.hp = Math.min(6, this.hp + 2);
        sfx.heart();
        this.drawHearts();
        this.pickups = this.pickups.filter((x) => x !== h);
        h.destroy();
      }
    }

    // Nodos
    for (const n of this.nodes) {
      const g = n.view.g.clear();
      const locked = n.guards > 0;
      const col = n.scanned ? SEK.lime : locked ? 0xf87171 : SEK.green;
      const pulse = 0.5 + Math.sin(this.time * 4 + n.i) * 0.5;
      g.circle(0, 0, 40 + pulse * 6).stroke({ width: 3, color: col, alpha: 0.5 });
      g.rect(-24, -20, 48, 34).fill(0x0a0a0a).stroke({ width: 3, color: col });
      g.rect(-18, -14, 36, 22).fill({ color: col, alpha: n.scanned ? 0.5 : 0.25 });
      g.rect(-6, 14, 12, 8).fill(col);
      n.view.label.text = n.scanned ? n.name : locked ? 'PROTEGIDO' : 'E: ESCANEAR';
      n.view.label.style.fill = col;
    }
  }

  key(e) {
    const d = KEYS[e.key];
    if (d) {
      if (!this.held.includes(d)) this.held.push(d);
    } else if (e.key === ' ') this.attack();
    else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') this.scan();
    return true;
  }
}
