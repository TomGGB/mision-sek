import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { W, H, C, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { tween } from '../tween.js';
import { sfx } from '../sfx.js';
import { ptxt, blocker } from './ui.js';
import { L } from '../i18n.js';
import { birthdayPhotoTex } from './portraits.js';

const INK = 0x1b1e26;

// ════════════════════════ Primeros planos ════════════════════════

/** Vista ampliada de un objeto. Se cierra con clic o Enter/Espacio/Esc. */
export class Closeup extends Container {
  constructor(build, onDone) {
    super();
    this.onDone = onDone;
    const b = blocker(0.7);
    b.on('pointertap', () => this.close());
    this.addChild(b);
    const view = new Container();
    this.view = view;
    build(view);
    view.position.set(W / 2, H / 2 - 20);
    view.scale.set(0.9);
    view.alpha = 0;
    tween(view, { alpha: 1 }, { dur: 200 });
    tween(view.scale, { x: 1, y: 1 }, { dur: 250, owner: view });
    this.addChild(view);
    this.addChild(ptxt(L('[ clic o Enter para cerrar ]', '[ click or Enter to close ]', '[ clique ou Enter para fechar ]'), { size: 24, color: 0xa3a3a3, anchor: 0.5, x: W / 2, y: H - 26 }));
    sfx.click();
  }

  close() {
    sfx.click();
    this.onDone?.();
  }

  /** Las vistas animadas registran view.onTick(dt, t). */
  update(dt) {
    this.t = (this.t ?? 0) + dt;
    this.view.onTick?.(dt, this.t);
  }

  key(e) {
    if ([' ', 'Enter', 'e', 'E', 'Escape'].includes(e.key)) this.close();
    return true;
  }
}

const inkTxt = (s, o = {}) => txt(s, { font: PIXEL, size: 28, color: INK, ...o });

export function paper(title, lines, { w = 620, h = 520, rot = -0.02, stamp } = {}) {
  return (v) => {
    const sheet = new Container();
    sheet.rotation = rot;
    sheet.addChild(new Graphics().rect(-w / 2 + 8, -h / 2 + 8, w, h).fill({ color: 0x000000, alpha: 0.35 }));
    sheet.addChild(new Graphics().rect(-w / 2, -h / 2, w, h).fill(0xf7f5ee).stroke({ width: 2, color: 0xc9c4b5 }));
    sheet.addChild(inkTxt(title, { size: 34, x: -w / 2 + 36, y: -h / 2 + 28, wrap: w - 72 }));
    sheet.addChild(new Graphics().rect(-w / 2 + 36, -h / 2 + 72, w - 72, 2).fill(0x2c64d8));
    sheet.addChild(inkTxt(lines.join('\n'), { size: 27, x: -w / 2 + 36, y: -h / 2 + 88, wrap: w - 72, lineHeight: 32 }));
    if (stamp) {
      const s = inkTxt(stamp, { size: 34, color: 0xd11f3a, anchor: 0.5, x: w / 2 - 120, y: h / 2 - 60 });
      s.rotation = -0.25;
      sheet.addChild(new Graphics().roundRect(w / 2 - 230, h / 2 - 90, 220, 60, 6).stroke({ width: 3, color: 0xd11f3a }), s);
    }
    v.addChild(sheet);
  };
}

export function whiteboard() {
  return (v) => {
    v.addChild(new Graphics().rect(-440, -250, 880, 470).fill(0x8e95a3).rect(-425, -235, 850, 440).fill(0xffffff));
    v.addChild(txt(L('POLÍTICA DE CONTRASEÑAS', 'PASSWORD POLICY', 'POLÍTICA DE SENHAS'), { font: PIXEL, size: 40, color: 0x2c64d8, x: -395, y: -215 }));
    v.addChild(
      txt(L('• Mínimo 12 caracteres (mejor: una frase)\n• Una contraseña distinta por sistema\n• MFA obligatorio en correo y VPN\n• Nunca uses datos personales:\n  nombres, fechas, cumpleaños...', '• At least 12 characters (better: a phrase)\n• A different password for each system\n• MFA required for email and VPN\n• Never use personal data:\n  names, dates, birthdays...', '• Mínimo de 12 caracteres (melhor: uma frase)\n• Uma senha diferente para cada sistema\n• MFA obrigatório no e-mail e na VPN\n• Nunca use dados pessoais:\n  nomes, datas, aniversários...'), {
        font: PIXEL,
        size: 30,
        color: 0x2c64d8,
        x: -395,
        y: -160,
        lineHeight: 36,
      })
    );
    const note = new Container();
    note.addChild(new Graphics().rect(0, 0, 250, 220).fill(0xffe066).rect(0, 200, 250, 20).fill(0xe0b93a));
    note.addChild(inkTxt(L('Pedro:\n¡Deja de usar\ntu CUMPLEAÑOS\ncomo PIN del PC!\n        — TI', 'Pedro:\nStop using\nyour BIRTHDAY\nas your PC PIN!\n        — IT', 'Pedro:\nPare de usar\nseu ANIVERSÁRIO\ncomo PIN do PC!\n        — TI'), { size: 28, x: 18, y: 16, lineHeight: 32 }));
    note.position.set(140, -120);
    note.rotation = 0.06;
    v.addChild(note);
  };
}

export function calendar() {
  return (v) => {
    v.addChild(new Graphics().rect(-330, -250, 660, 500).fill(0xffffff).stroke({ width: 3, color: 0xc9cdd5 }));
    v.addChild(new Graphics().rect(-330, -250, 660, 80).fill(0xd11f3a));
    v.addChild(txt(L('MARZO', 'MARCH', 'MARÇO'), { font: PIXEL, size: 54, color: 0xffffff, anchor: 0.5, y: -210 }));
    const days = L(['L', 'M', 'M', 'J', 'V', 'S', 'D'], ['M', 'T', 'W', 'T', 'F', 'S', 'S'], ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']);
    days.forEach((d, i) => v.addChild(inkTxt(d, { size: 26, color: 0x6d7482, anchor: 0.5, x: -270 + i * 90, y: -145 })));
    for (let n = 1; n <= 31; n++) {
      const col = (n + 5) % 7;
      const row = Math.floor((n + 5) / 7);
      const x = -270 + col * 90;
      const y = -100 + row * 62;
      v.addChild(inkTxt(String(n), { size: 28, anchor: 0.5, x, y }));
      if (n === 14) {
        v.addChild(new Graphics().circle(x, y, 26).stroke({ width: 4, color: 0xd11f3a }));
        v.addChild(txt(L('● 14: ¡Cumpleaños de Pedro! 🎂', "● 14: Pedro's birthday! 🎂", '● 14: Aniversário do Pedro! 🎂'), { font: PIXEL, size: 30, color: 0xd11f3a, x: -300, y: 196 }));
      }
    }
  };
}

export function photo() {
  return (v) => {
    // polaroid levemente girada, con cinta adhesiva en las esquinas
    const card = new Container();
    card.rotation = -0.035;
    card.addChild(new Graphics().rect(-262, -222, 532, 470).fill({ color: 0x000000, alpha: 0.35 }));
    card.addChild(new Graphics().rect(-270, -230, 540, 468).fill(0xfbf8f1).stroke({ width: 2, color: 0xd9d2c3 }));
    const pic = new Sprite(birthdayPhotoTex());
    pic.scale.set(3);
    pic.position.set(-240, -200);
    card.addChild(pic);
    card.addChild(new Graphics().rect(-240, -200, 480, 336).stroke({ width: 2, color: 0x2a2320, alpha: 0.4 }));
    // letrero de la foto
    card.addChild(txt(L('¡FELIZ CUMPLE, PEDRO!', 'HAPPY BIRTHDAY, PEDRO!', 'PARABÉNS, PEDRO!'), { font: PIXEL, size: 30, color: 0xd6336c, anchor: 0.5, x: 0, y: -135 }));
    // pie escrito a mano
    card.addChild(txt(L('¡Mi cumple! 14/03', 'My birthday! March 14', 'Meu aniversário! 14/03'), { font: PIXEL, size: 44, color: 0x2c3e8f, anchor: 0.5, x: 0, y: 176 }));
    card.addChild(new Graphics().rect(-150, 200, 300, 2).fill({ color: 0x2c3e8f, alpha: 0.35 }));
    for (const [x, y, r] of [[-250, -232, -0.5], [210, -232, 0.45]]) {
      const tape = new Graphics().rect(-34, -12, 68, 24).fill({ color: 0xfff3b0, alpha: 0.75 });
      tape.position.set(x + 20, y + 8);
      tape.rotation = r;
      card.addChild(tape);
    }
    v.addChild(card);
  };
}

export function ransomScreen() {
  return (v) => {
    v.addChild(new Graphics().roundRect(-450, -260, 900, 480, 12).fill(0x1b1e26).rect(-425, -235, 850, 430).fill(0x7a0d1f));
    v.addChild(txt(L('☠ ¡TUS ARCHIVOS HAN SIDO CIFRADOS! ☠', '☠ YOUR FILES HAVE BEEN ENCRYPTED! ☠', '☠ SEUS ARQUIVOS FORAM CRIPTOGRAFADOS! ☠'), { font: PIXEL, size: 42, color: 0xffffff, anchor: 0.5, y: -195 }));
    v.addChild(
      txt(
        L(
          'Todos los documentos de este equipo fueron cifrados\ncon un algoritmo militar. Extensión: .locked\n\nPaga 2 BTC en 48 horas o tus datos serán publicados.\n\n> Equipo: PC-CAMILA\n> Cifrado iniciado: 08:15\n> Origen detectado en la red: PC-PEDRO',
          'All documents on this computer have been encrypted\nwith a military-grade algorithm. Extension: .locked\n\nPay 2 BTC within 48 hours or we publish your data.\n\n> Device: PC-CAMILA\n> Encryption started: 08:15\n> Origin detected on the network: PC-PEDRO',
          'Todos os documentos deste computador foram criptografados\ncom um algoritmo militar. Extensão: .locked\n\nPague 2 BTC em 48 horas ou seus dados serão publicados.\n\n> Equipamento: PC-CAMILA\n> Criptografia iniciada: 08:15\n> Origem detectada na rede: PC-PEDRO'
        ),
        { font: PIXEL, size: 30, color: 0xffd6dc, x: -395, y: -145, lineHeight: 34 }
      )
    );
    v.addChild(new Graphics().rect(-80, 175, 160, 50).fill(0x1b1e26).rect(-78, 177, 156, 46).fill(0xd11f3a));
  };
}

/** Terminal verde (consolas SIEM y similares). */
export function terminal(title, lines, { color = 0x2bff88, alert = 0xff3b5c } = {}) {
  return (v) => {
    v.addChild(new Graphics().roundRect(-520, -270, 1040, 520, 12).fill(0x1b1e26).rect(-500, -250, 1000, 480).fill(0x050c10));
    v.addChild(txt(title, { font: PIXEL, size: 32, color, x: -470, y: -236 }));
    v.addChild(new Graphics().rect(-470, -196, 940, 2).fill(color));
    lines.forEach((l, k) => {
      const crit = /CRÍTICO|DESCONOCIDO|DESCONHECIDO|CRITICAL|UNKNOWN/.test(l);
      v.addChild(txt(l, { font: PIXEL, size: 30, color: crit ? alert : color, x: -470, y: -184 + k * 38 }));
    });
  };
}

/** Credencial del visitante (falsa). */
export function fakeBadge() {
  return (v) => {
    v.addChild(new Graphics().roundRect(-230, -150, 460, 300, 16).fill(0xffffff).stroke({ width: 4, color: 0xc9ced6 }));
    v.addChild(new Graphics().roundRect(-230, -150, 460, 70, 16).fill(0xe0702a).rect(-230, -100, 460, 20).fill(0xe0702a));
    v.addChild(inkTxt(L('PrintFix Servicios', 'PrintFix Services', 'PrintFix Serviços'), { size: 40, color: 0xffffff, anchor: 0.5, y: -115 }));
    v.addChild(new Graphics().rect(-200, -60, 130, 160).fill(0xd9dde4));
    v.addChild(new Graphics().rect(-165, -40, 60, 60).fill(0xf1c9a0).rect(-175, -50, 80, 18).fill(0xe0702a).rect(-185, 30, 100, 70).fill(0xe0702a));
    v.addChild(inkTxt(L('TÉCNICO\nMarco R.\n\nID: PF-0000\nVálida hasta: —', 'TECHNICIAN\nMarco R.\n\nID: PF-0000\nValid until: —', 'TÉCNICO\nMarco R.\n\nID: PF-0000\nVálido até: —'), { size: 30, x: -40, y: -60, lineHeight: 34 }));
    v.addChild(inkTxt(L('(la foto está pegada con cinta adhesiva)', '(the photo is stuck on with tape)', '(a foto está colada com fita adesiva)'), { size: 24, color: 0x9aa0ab, anchor: 0.5, y: 125 }));
  };
}

/** Etiqueta de la laptop de gerencia. */
export function laptopSticker() {
  return (v) => {
    v.addChild(new Graphics().roundRect(-440, -220, 880, 400, 14).fill(0x2a2e39).rect(-410, -195, 820, 250).fill(0x7a0d1f));
    v.addChild(txt(L('☠ CIFRANDO ARCHIVOS... 61%', '☠ ENCRYPTING FILES... 61%', '☠ CRIPTOGRAFANDO ARQUIVOS... 61%'), { font: PIXEL, size: 44, color: 0xffffff, anchor: 0.5, y: -130 }));
    v.addChild(new Graphics().rect(-330, -80, 660, 30).fill(0x3a0a14).rect(-330, -80, 400, 30).fill(0xffc83d));
    v.addChild(txt(L('No apagues el equipo o perderás tus datos.', 'Do not shut down or you will lose your data.', 'Não desligue o computador ou perderá seus dados.'), { font: PIXEL, size: 30, color: 0xffd6dc, anchor: 0.5, y: 0 }));
    v.addChild(new Graphics().roundRect(-230, 90, 460, 110, 8).fill(0xffffff).stroke({ width: 3, color: 0xc9ced6 }));
    v.addChild(inkTxt(L('Equipo: PC-GERENCIA\nMAC: 3C:52:82:1F:9A:3F', 'Device: PC-GERENCIA\nMAC: 3C:52:82:1F:9A:3F', 'Equipamento: PC-GERENCIA\nMAC: 3C:52:82:1F:9A:3F'), { size: 34, anchor: 0.5, y: 145, lineHeight: 38, align: 'center' }));
  };
}

/** Sobre sellado con la credencial de emergencia. */
export function envelope() {
  return (v) => {
    v.addChild(new Graphics().rect(-300, -180, 600, 360).fill(0xe8dcc0).stroke({ width: 3, color: 0xb5a47c }));
    v.addChild(new Graphics().poly([-300, -180, 0, 20, 300, -180]).fill(0xd9caa6).stroke({ width: 2, color: 0xb5a47c }));
    v.addChild(new Graphics().circle(0, 20, 34).fill(0xb3182f));
    v.addChild(inkTxt(L('CONFIDENCIAL · CUENTA DE EMERGENCIA\n"break-glass" · BACKUP-SRV', 'CONFIDENTIAL · EMERGENCY ACCOUNT\n"break-glass" · BACKUP-SRV', 'CONFIDENCIAL · CONTA DE EMERGÊNCIA\n"break-glass" · BACKUP-SRV'), { size: 30, anchor: 0.5, y: 110, align: 'center', lineHeight: 34 }));
  };
}
