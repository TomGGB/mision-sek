import { Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { charFrames } from './chars.js';
import { W, H, C, SEK, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { sfx } from '../sfx.js';
import { tween, ease } from '../tween.js';
import { settings, TEXT_SPEEDS } from '../settings.js';

export const WIN_BG = SEK.card;

/**
 * Ventana con la estética de las tarjetas de sek.io: grafito, borde fino,
 * línea verde superior y esquinas en escuadra (toque pixel/cyber).
 */
export function rpgWindow(w, h, alpha = 0.94) {
  const g = new Graphics()
    .rect(0, 0, w, h)
    .fill({ color: 0x111111, alpha })
    .rect(0, 0, w, Math.min(h, 60))
    .fill({ color: SEK.green, alpha: 0.05 })
    .rect(1, 1, w - 2, h - 2)
    .stroke({ width: 2, color: 0xffffff, alpha: 0.14 })
    .rect(0, 0, w, 3)
    .fill(SEK.green);
  const k = Math.min(14, w / 6, h / 4);
  for (const [x, y, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) {
    g.rect(sx > 0 ? x : x - k, sy > 0 ? y : y - 3, k, 3).fill(SEK.green);
    g.rect(sx > 0 ? x : x - 3, sy > 0 ? y : y - k, 3, k).fill(SEK.green);
  }
  return g;
}

export const ptxt = (s, o = {}) => txt(s, { font: PIXEL, size: 30, ...o });

/** Bloquea los clics hacia lo que está debajo. */
export function blocker(alpha = 0.6) {
  const g = new Graphics().rect(0, 0, W, H).fill({ color: 0x000000, alpha });
  g.eventMode = 'static';
  g.hitArea = new Rectangle(0, 0, W, H);
  return g;
}

/** Opción seleccionable con resaltado (como el menú de RPG Maker). */
export class MenuList extends Container {
  constructor(options, { width = 360, lineH = 44, size = 32, onPick, color = 0xffffff }) {
    super();
    this.options = options;
    this.onPick = onPick;
    this.sel = 0;
    this.lineH = lineH;
    this.width_ = width;
    this.hl = new Graphics();
    this.addChild(this.hl);
    this.rows = [];
    let y = 0;
    this.items = options.map((label, i) => {
      const t = ptxt(label, { size, color, wrap: width - 28, x: 14, y: y + 4, lineHeight: size });
      const h = Math.max(lineH, t.height + 10);
      this.rows.push({ y, h });
      const hit = new Graphics().rect(0, y, width, h).fill({ color: 0, alpha: 0.001 });
      hit.eventMode = 'static';
      hit.cursor = 'pointer';
      hit.on('pointerover', () => this.select(i));
      hit.on('pointertap', () => this.pick());
      this.addChild(hit, t);
      y += h;
      return t;
    });
    this.totalH = y;
    this.select(0, true);
    // cursor que late, como en RPG Maker
    this.onRender = () => (this.hl.alpha = 0.65 + Math.sin(performance.now() / 160) * 0.35);
  }

  select(i, silent) {
    if (i !== this.sel && !silent) sfx.hover();
    this.sel = (i + this.options.length) % this.options.length;
    const r = this.rows[this.sel];
    this.hl.clear().rect(0, r.y, this.width_, r.h).fill({ color: SEK.green, alpha: 0.16 }).rect(0, r.y, 4, r.h).fill(SEK.green);
  }

  pick() {
    sfx.click();
    this.onPick?.(this.sel);
  }

  key(e) {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') this.select(this.sel - 1);
    else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') this.select(this.sel + 1);
    else if ([' ', 'Enter', 'e', 'E'].includes(e.key)) this.pick();
    else return false;
    return true;
  }
}

/**
 * Caja de diálogo con efecto de escritura. Puede terminar en una elección.
 * pages: string[]; choices?: string[] → onDone(índiceElegido | undefined)
 */
// ─────────── Retratos de los personajes en los diálogos ───────────
// También reconoce los nombres genéricos que se usan antes de conocer a cada personaje
const PORTRAIT_IDS = [
  [/^(luis|guardia|guard|segurança)/i, 'luis'],
  [/^(marco|técnico|technician)/i, 'marco'],
  [/^(camila|compañera|coworker|colega)/i, 'camila'],
  [/^(joaqu|gerente|manager)/i, 'joaquin'],
  [/^(pablo|especialista|it specialist)/i, 'pablo'],
  [/^(directora |director |diretora )?paz/i, 'paz'],
];
const portraitCache = new Map();

/** Recorta la cabeza del sprite del personaje (mirando al frente) para usarla como retrato. */
function portraitTex(id) {
  if (!portraitCache.has(id)) {
    const base = charFrames(id).down[1];
    portraitCache.set(id, new Texture({ source: base.source, frame: new Rectangle(6, 0, 36, 34) }));
  }
  return portraitCache.get(id);
}

/** ¿Quién habla? Por el nombre del hablante o por un prefijo "Luis: ..." en la página. Los pensamientos "(...)" son de la agente. */
function portraitFor(speaker, page) {
  const who = speaker ?? (/^([A-ZÁÉÍÓÚÑa-záéíóúñ ]{3,20}):\s*"/.exec(page ?? '')?.[1] ?? '');
  for (const [re, id] of PORTRAIT_IDS) if (re.test(who.trim())) return id;
  if (!speaker && /^\(/.test(page ?? '')) return 'agent';
  return null;
}

export class DialogBox extends Container {
  constructor(pages, { speaker, choices, onDone }) {
    super();
    this.pages = pages;
    this.choices = choices;
    this.onDone = onDone;
    this.i = 0;
    const hit = blocker(0.001);
    hit.on('pointertap', () => this.advance());
    this.addChild(hit);
    this.box = rpgWindow(1160, 170);
    // la ventana se abre desde el centro y sube un poco (animación típica de RPG Maker)
    this.box.pivot.y = 85;
    this.box.position.set(60, 635);
    this.box.scale.y = 0.05;
    this.box.alpha = 0.4;
    tween(this.box.scale, { y: 1 }, { dur: 170, fn: ease.outCubic, owner: this.box });
    tween(this.box, { y: 615, alpha: 1 }, { dur: 200, fn: ease.outCubic });
    this.addChild(this.box);
    // retrato del hablante dentro de la caja
    this.face = new Container();
    this.face.position.set(84, 548);
    this.faceBg = new Graphics().roundRect(0, 0, 128, 124, 8).fill(0x0d0d0d).stroke({ width: 2, color: SEK.green, alpha: 0.7 });
    this.faceBg.rect(4, 98, 120, 22).fill({ color: SEK.green, alpha: 0.08 });
    this.faceSprite = new Sprite();
    this.faceSprite.scale.set(3.4);
    this.faceSprite.anchor.set(0.5, 1);
    this.faceSprite.position.set(64, 120);
    const faceMask = new Graphics().roundRect(2, 2, 124, 120, 7).fill(0xffffff);
    this.faceSprite.mask = faceMask;
    this.face.addChild(this.faceBg, faceMask, this.faceSprite);
    this.face.visible = false;
    this.addChild(this.face);
    this.speaker = speaker;
    if (speaker) {
      const name = ptxt(speaker.toUpperCase(), { size: 26, color: SEK.green, spacing: 2 });
      const nb = rpgWindow(name.width + 36, 46);
      nb.position.set(60, 480);
      name.position.set(78, 486);
      this.addChild(nb, name);
    }
    this.text = ptxt('', { size: 32, x: 90, y: 552, wrap: 1100, lineHeight: 38 });
    this.talkT = 0;
    this.arrow = ptxt('▼', { size: 24, color: SEK.green, anchor: 0.5, x: W / 2, y: 682 });
    this.addChild(this.text, this.arrow);
    this.show();
  }

  show() {
    this.full = this.pages[this.i];
    this.shown = 0;
    this.text.text = '';
    // retrato según quién habla en esta página
    const id = portraitFor(this.speaker, this.full);
    const had = this.face.visible;
    this.face.visible = !!id;
    if (id) {
      this.faceSprite.texture = portraitTex(id);
      if (!had || this.faceId !== id) {
        this.face.alpha = 0;
        this.face.x = 60;
        tween(this.face, { alpha: 1, x: 84 }, { dur: 220, fn: ease.outCubic });
      }
    }
    this.faceId = id;
    this.text.x = id ? 234 : 90;
    this.text.style.wordWrapWidth = id ? 960 : 1100;
  }

  advance() {
    if (this.list) return;
    if (this.shown < this.full.length) {
      this.shown = this.full.length;
      this.text.text = this.full;
      return;
    }
    if (this.i < this.pages.length - 1) {
      sfx.click();
      this.i++;
      this.show();
      return;
    }
    if (this.choices) return this.showChoices();
    sfx.click();
    this.onDone?.();
  }

  showChoices() {
    const width = Math.min(1100, Math.max(360, ...this.choices.map((c) => c.length * 15 + 60)));
    this.list = new MenuList(this.choices, { width, lineH: 44, size: 28, onPick: (i) => this.onDone?.(i) });
    const h = this.list.totalH + 24;
    const bottom = this.speaker ? 470 : 520;
    const x = W - 60 - width - 24;
    const win = rpgWindow(width + 24, h);
    win.position.set(x, bottom - h);
    this.list.position.set(x + 12, bottom - h + 12);
    this.addChild(win, this.list);
    this.arrow.visible = false;
  }

  key(e) {
    if (this.list) return this.list.key(e);
    if ([' ', 'Enter', 'e', 'E'].includes(e.key)) {
      this.advance();
      return true;
    }
    return false;
  }

  update(dt) {
    this.arrow.alpha = this.list ? 0 : 0.5 + Math.sin(performance.now() / 180) * 0.5;
    this.arrow.y = 682 + Math.round(Math.sin(performance.now() / 180) * 2);
    if (this.face.visible) {
      const talking = this.shown < this.full.length;
      this.talkT += dt;
      const bob = talking ? Math.abs(Math.sin(this.talkT * 14)) * 3 : Math.sin(this.talkT * 2) * 1;
      this.faceSprite.y = 120 - Math.round(bob);
      this.faceSprite.scale.y = 3.4 * (talking ? 1 + Math.abs(Math.sin(this.talkT * 14)) * 0.025 : 1);
    }
    if (this.shown < this.full.length) {
      const before = Math.floor(this.shown);
      this.shown = Math.min(this.full.length, this.shown + dt * 55 * TEXT_SPEEDS[settings.textSpeed]);
      const now = Math.floor(this.shown);
      this.text.text = this.full.slice(0, now);
      // voz pixel: un "bip" cada 2 letras con el tono de cada personaje
      if (Math.floor(now / 2) !== Math.floor(before / 2) && /\S/.test(this.full[now - 1] ?? '')) sfx.voice(this.speaker);
    }
  }
}

/** Botón al estilo sek.io: primario (verde relleno) o con contorno. */
export class PixelButton extends Container {
  constructor(label, { w = 220, h = 50, color = 0xffffff, size = 28, onClick, primary = false }) {
    super();
    this.w = w;
    this.h = h;
    this.color = color;
    this.primary = primary;
    this.bg = new Graphics();
    this.label = ptxt(label, { size, color: primary ? SEK.deep : color, anchor: 0.5, x: w / 2, y: h / 2 });
    this.addChild(this.bg, this.label);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.hitArea = new Rectangle(0, 0, w, h);
    this.on('pointerover', () => this.draw(true)).on('pointerout', () => this.draw(false));
    this.on('pointertap', () => {
      sfx.click();
      onClick?.();
    });
    this.draw(false);
  }

  draw(hover) {
    const g = this.bg.clear();
    if (this.primary) {
      if (hover) g.rect(-4, -4, this.w + 8, this.h + 8).fill({ color: SEK.green, alpha: 0.25 });
      g.rect(0, 0, this.w, this.h).fill(hover ? SEK.lime : SEK.green);
      return;
    }
    const accent = this.color === 0xffffff ? SEK.green : this.color;
    g.rect(0, 0, this.w, this.h).fill({ color: hover ? accent : 0x111111, alpha: hover ? 0.16 : 0.96 });
    g.rect(1, 1, this.w - 2, this.h - 2).stroke({ width: 2, color: hover ? accent : this.color, alpha: hover ? 1 : this.color === 0xffffff ? 0.3 : 0.8 });
  }
}
