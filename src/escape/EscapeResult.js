import { Container, Graphics } from 'pixi.js';
import { W, H, C, PIXEL, PIXEL_TITLE } from '../theme.js';
import { SEK } from '../theme.js';
import { txt } from '../ui.js';
import { tween, ease } from '../tween.js';
import { sfx } from '../sfx.js';
import { rpgWindow, ptxt, MenuList } from './ui.js';
import { LESSONS, TIME_LIMIT, BONUSES } from './story.js';
import { saveRecord } from './records.js';
import { music } from '../music.js';

const fmt = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function rank(timeLeft, errors) {
  if (timeLeft >= 10 * 60 && errors === 0) return ['S', 'Experto en respuesta a incidentes', C.yellow];
  if (timeLeft >= 6 * 60 && errors <= 3) return ['A', 'Analista de ciberseguridad', C.green];
  if (timeLeft >= 2 * 60) return ['B', 'Defensor en formación', C.cyan];
  return ['C', 'Lo lograste por muy poco', C.orange];
}

const STEPS = [
  ['intruder', 'Detener al falso técnico'],
  ['usb', 'Neutralizar el USB señuelo'],
  ['origin', 'Descubrir el origen'],
  ['hosts', 'Identificar equipos infectados'],
  ['deepfake', 'Frenar el fraude del deepfake'],
  ['contain', 'Aislar los equipos'],
  ['restored', 'Restaurar un respaldo verificado'],
  ['recover', 'Informar al SOC'],
];

export class EscapeResult extends Container {
  constructor(mgr, { win, timeLeft, errors, flags }) {
    super();
    this.addChild(new Graphics().rect(0, 0, W, H).fill(0x0a0a0a));
    this.addChild(txt(win ? '¡MISIÓN CUMPLIDA!' : '¡TIEMPO AGOTADO!', { font: PIXEL, size: 72, color: win ? C.green : C.red, anchor: 0.5, x: W / 2, y: 50, shadow: win ? C.green : C.red }));

    const box = rpgWindow(1180, 200);
    box.position.set(50, 92);
    this.addChild(box);
    if (win) {
      const [r, label, col] = rank(timeLeft, errors);
      const badge = txt(r, { font: PIXEL_TITLE, size: 100, color: col, anchor: 0.5, x: 180, y: 192, shadow: col });
      badge.scale.set(0);
      tween(badge.scale, { x: 1, y: 1 }, { dur: 600, delay: 300, fn: ease.outBack, owner: badge });
      this.addChild(badge);
      this.addChild(ptxt(`RANGO ${r}: ${label}`, { size: 40, color: col, x: 320, y: 108 }));
      this.addChild(ptxt(`Tiempo restante: ${fmt(timeLeft)}   ·   Tiempo usado: ${fmt(TIME_LIMIT - timeLeft)}`, { size: 32, x: 320, y: 158 }));
      const nb = Object.keys(flags.bonus ?? {}).length;
      this.addChild(ptxt(`Errores (penalizaciones): ${errors}   ·   ★ Buenas prácticas: ${nb}/${BONUSES.length}`, { size: 32, x: 320, y: 196 }));
      this.addChild(ptxt('Detuviste un intruso, un deepfake y un ransomware. ¡SEK está a salvo!', { size: 28, color: 0xa3a3a3, x: 320, y: 242 }));
      const pos = saveRecord({ rank: r, timeLeft: Math.floor(timeLeft), errors, bonus: nb, date: new Date().toLocaleDateString('es-CL') });
      if (pos === 0) this.addChild(ptxt('★ ¡NUEVO RÉCORD!', { size: 30, color: SEK.lime, anchor: [1, 0], x: 1200, y: 108, spacing: 2 }));
      music.mood('victory');
      setTimeout(() => sfx.win(), 300);
    } else {
      music.mood('silent');
      this.addChild(ptxt('El ransomware se propagó a toda la red de la empresa.', { size: 34, color: 0xffd6dc, x: 90, y: 104 }));
      STEPS.forEach(([id, label], i) => {
        const ok = flags[id];
        this.addChild(ptxt(`${ok ? '✓' : '✗'} ${label}`, { size: 28, color: ok ? C.green : C.red, x: 100 + (i % 2) * 560, y: 148 + Math.floor(i / 2) * 34 }));
      });
      setTimeout(() => sfx.bad(), 300);
    }

    this.addChild(ptxt('LO QUE APRENDISTE', { size: 30, color: SEK.green, x: 60, y: 300, spacing: 3 }));
    LESSONS.forEach(([head, body], i) => {
      const x = 60 + (i % 2) * 600;
      const y = 334 + Math.floor(i / 2) * 54;
      this.addChild(ptxt(head, { size: 26, color: C.cyan, x, y }));
      this.addChild(ptxt(body, { size: 21, color: 0xe6f1ff, x, y: y + 25 }));
    });

    const menu = new MenuList(['Jugar de nuevo', 'Menú principal'], {
      width: 280,
      size: 30,
      lineH: 40,
      onPick: (i) =>
        i === 0
          ? import('./EscapeScene.js').then((m) => mgr.goto(m.EscapeScene))
          : import('../scenes/TitleScene.js').then((m) => mgr.goto(m.TitleScene)),
    });
    const mw = rpgWindow(310, 100);
    mw.position.set(W / 2 - 155, H - 108);
    menu.position.set(W / 2 - 140, H - 98);
    this.addChild(mw, menu);
    this.onKey = (e) => menu.key(e) && e.preventDefault();
    window.addEventListener('keydown', this.onKey);
  }

  destroy(o) {
    window.removeEventListener('keydown', this.onKey);
    super.destroy(o);
  }
}
