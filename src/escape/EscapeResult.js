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
import { L } from '../i18n.js';

const fmt = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function rank(timeLeft, errors) {
  if (timeLeft >= 6 * 60 && errors === 0) return ['S', L('Experto en respuesta a incidentes', 'Incident response expert', 'Especialista em resposta a incidentes'), C.yellow];
  if (timeLeft >= 3.5 * 60 && errors <= 3) return ['A', L('Analista de ciberseguridad', 'Cybersecurity analyst', 'Analista de cibersegurança'), C.green];
  if (timeLeft >= 60) return ['B', L('Defensor en formación', 'Defender in training', 'Defensor em formação'), C.cyan];
  return ['C', L('Lo lograste por muy poco', 'You made it by a hair', 'Você conseguiu por um triz'), C.orange];
}

const STEPS = [
  ['intruder', L('Detener al falso técnico', 'Stop the fake technician', 'Deter o falso técnico')],
  ['usb', L('Neutralizar el USB señuelo', 'Neutralize the bait USB', 'Neutralizar o pendrive isca')],
  ['origin', L('Descubrir el origen', 'Find the origin', 'Descobrir a origem')],
  ['hosts', L('Identificar equipos infectados', 'Identify infected devices', 'Identificar os equipamentos infectados')],
  ['deepfake', L('Frenar el fraude del deepfake', 'Stop the deepfake fraud', 'Impedir a fraude do deepfake')],
  ['contain', L('Aislar los equipos', 'Isolate the devices', 'Isolar os equipamentos')],
  ['restored', L('Restaurar un respaldo verificado', 'Restore a verified backup', 'Restaurar um backup verificado')],
  ['recover', L('Informar al SOC', 'Report to the SOC', 'Informar o SOC')],
];

export class EscapeResult extends Container {
  constructor(mgr, { win, timeLeft, errors, flags }) {
    super();
    this.addChild(new Graphics().rect(0, 0, W, H).fill(0x0a0a0a));
    this.addChild(txt(win ? L('¡MISIÓN CUMPLIDA!', 'MISSION COMPLETE!', 'MISSÃO CUMPRIDA!') : L('¡TIEMPO AGOTADO!', 'TIME IS UP!', 'TEMPO ESGOTADO!'), { font: PIXEL, size: 72, color: win ? C.green : C.red, anchor: 0.5, x: W / 2, y: 50, shadow: win ? C.green : C.red }));

    const box = rpgWindow(1180, 200);
    box.position.set(50, 92);
    this.addChild(box);
    if (win) {
      const [r, label, col] = rank(timeLeft, errors);
      const badge = txt(r, { font: PIXEL_TITLE, size: 100, color: col, anchor: 0.5, x: 180, y: 192, shadow: col });
      badge.scale.set(0);
      tween(badge.scale, { x: 1, y: 1 }, { dur: 600, delay: 300, fn: ease.outBack, owner: badge });
      this.addChild(badge);
      this.addChild(ptxt(L(`RANGO ${r}: ${label}`, `RANK ${r}: ${label}`, `RANK ${r}: ${label}`), { size: 40, color: col, x: 320, y: 108 }));
      this.addChild(ptxt(L(`Tiempo restante: ${fmt(timeLeft)}   ·   Tiempo usado: ${fmt(TIME_LIMIT - timeLeft)}`, `Time left: ${fmt(timeLeft)}   ·   Time used: ${fmt(TIME_LIMIT - timeLeft)}`, `Tempo restante: ${fmt(timeLeft)}   ·   Tempo usado: ${fmt(TIME_LIMIT - timeLeft)}`), { size: 32, x: 320, y: 158 }));
      const nb = Object.keys(flags.bonus ?? {}).length;
      this.addChild(ptxt(L(`Errores (penalizaciones): ${errors}   ·   ★ Buenas prácticas: ${nb}/${BONUSES.length}`, `Mistakes (penalties): ${errors}   ·   ★ Good practices: ${nb}/${BONUSES.length}`, `Erros (penalidades): ${errors}   ·   ★ Boas práticas: ${nb}/${BONUSES.length}`), { size: 32, x: 320, y: 196 }));
      this.addChild(ptxt(L('Detuviste un intruso, un deepfake y un ransomware. ¡SEK está a salvo!', 'You stopped an intruder, a deepfake and ransomware. SEK is safe!', 'Você deteve um intruso, um deepfake e um ransomware. A SEK está a salvo!'), { size: 28, color: 0xa3a3a3, x: 320, y: 242 }));
      const pos = saveRecord({ rank: r, timeLeft: Math.floor(timeLeft), errors, bonus: nb, date: new Date().toLocaleDateString(L('es-CL', 'en-US', 'pt-BR')) });
      if (pos === 0) this.addChild(ptxt(L('★ ¡NUEVO RÉCORD!', '★ NEW RECORD!', '★ NOVO RECORDE!'), { size: 30, color: SEK.lime, anchor: [1, 0], x: 1200, y: 108, spacing: 2 }));
      music.mood('victory');
      setTimeout(() => sfx.win(), 300);
    } else {
      music.mood('silent');
      this.addChild(ptxt(L('El ransomware se propagó a toda la red de la empresa.', 'The ransomware spread across the whole company network.', 'O ransomware se espalhou por toda a rede da empresa.'), { size: 34, color: 0xffd6dc, x: 90, y: 104 }));
      STEPS.forEach(([id, label], i) => {
        const ok = flags[id];
        this.addChild(ptxt(`${ok ? '✓' : '✗'} ${label}`, { size: 28, color: ok ? C.green : C.red, x: 100 + (i % 2) * 560, y: 148 + Math.floor(i / 2) * 34 }));
      });
      setTimeout(() => sfx.bad(), 300);
    }

    this.addChild(ptxt(L('LO QUE APRENDISTE', 'WHAT YOU LEARNED', 'O QUE VOCÊ APRENDEU'), { size: 30, color: SEK.green, x: 60, y: 300, spacing: 3 }));
    LESSONS.forEach(([head, body], i) => {
      const x = 60 + (i % 2) * 600;
      const y = 334 + Math.floor(i / 2) * 54;
      this.addChild(ptxt(head, { size: 26, color: C.cyan, x, y }));
      this.addChild(ptxt(body, { size: 21, color: 0xe6f1ff, x, y: y + 25 }));
    });

    const menu = new MenuList(L(['Jugar de nuevo', 'Menú principal'], ['Play again', 'Main menu'], ['Jogar de novo', 'Menu principal']), {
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
