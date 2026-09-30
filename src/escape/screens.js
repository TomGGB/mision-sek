import { Container, Graphics, Sprite, Rectangle } from 'pixi.js';
import { W, H, C, SEK, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { tween, ease } from '../tween.js';
import { sfx, tone, noise } from '../sfx.js';
import { L } from '../i18n.js';
import { makeTex } from './pixel.js';
import { logoTex } from './logo.js';
import { ptxt, blocker, PixelButton } from './ui.js';

// ════════════════════════════════════════════════════════════════════
//  Pantallas animadas: el PC de Camila con el ransomware, el bloqueo del
//  PC de Pedro (PIN y MFA con su celular) y la laptop de Joaquín.
// ════════════════════════════════════════════════════════════════════

const T = (s, o) => txt(s, { font: PIXEL, ...o });
const pad2 = (n) => String(Math.floor(n)).padStart(2, '0');

/** Monitor de escritorio (marco, pantalla y pie). Devuelve el contenedor de la pantalla (recortado). */
function monitor(v, x, y, w, h) {
  const g = new Graphics();
  g.roundRect(x - 26, y - 24, w + 52, h + 58, 14).fill(0x0b0c0e);
  g.roundRect(x - 22, y - 20, w + 44, h + 50, 12).fill(0x1d2026);
  g.rect(x - 22, y - 20, w + 44, 3).fill(0x2e333b);
  g.rect(x + w / 2 - 36, y + h + 30, 72, 26).fill(0x16181c);
  g.roundRect(x + w / 2 - 130, y + h + 52, 260, 16, 6).fill(0x1d2026);
  g.circle(x + w - 6, y + h + 15, 3).fill(0x2bff88);
  v.addChild(g);
  const scr = new Container();
  scr.position.set(x, y);
  const mask = new Graphics().rect(0, 0, w, h).fill(0xffffff);
  scr.addChild(mask);
  scr.mask = mask;
  v.addChild(scr);
  // reflejo y líneas de barrido encima
  const over = new Graphics();
  for (let k = 0; k < h; k += 4) over.rect(x, y + k, w, 1).fill({ color: 0x000000, alpha: 0.12 });
  over.poly([x + w * 0.62, y, x + w * 0.74, y, x + w * 0.5, y + h, x + w * 0.38, y + h]).fill({ color: 0xffffff, alpha: 0.03 });
  v.addChild(over);
  return scr;
}

// Calavera pixel 20×20
const SKULL = [
  '.....XXXXXXXXXX.....',
  '...XXXXXXXXXXXXXX...',
  '..XXXXXXXXXXXXXXXX..',
  '.XXXXXXXXXXXXXXXXXX.',
  '.XXXXXXXXXXXXXXXXXX.',
  'XXXX....XXXX....XXXX',
  'XXX......XX......XXX',
  'XXX......XX......XXX',
  'XXXX....XXXX....XXXX',
  'XXXXXXXXX..XXXXXXXXX',
  '.XXXXXXXX..XXXXXXXX.',
  '..XXXXXXXXXXXXXXXX..',
  '...XXXXXXXXXXXXXX...',
  '....XX.XX.XX.XX.....',
  '....XXXXXXXXXXXX....',
  '....X.XX.XX.XX.X....',
  '.....XXXXXXXXXX.....',
];
const skullTex = () =>
  makeTex('scr:skull', 20, 17, (P) =>
    SKULL.forEach((row, y) => [...row].forEach((c, x) => c === 'X' && P('#ffe3e8', x, y, 1, 1))),
  );

const FILES = ['clientes_2025.xlsx', 'minuta_viernes.docx', 'contrato_SEK_v3.pdf', 'nomina_marzo.csv', 'presentacion_Q2.pptx', 'fotos_evento.zip', 'presupuesto.xlsx', 'propuesta_banco.docx', 'correo.pst', 'respaldo_local.bak', 'factura_0412.pdf', 'plan_seguridad.docx'];

// ─────────── PC de Camila: pantalla del ransomware ───────────
export function ransomScreen() {
  return (v) => {
    const sw = 860;
    const sh = 430;
    const scr = monitor(v, -sw / 2, -270, sw, sh);
    const bg = new Graphics();
    for (let k = 0; k < 12; k++) bg.rect(0, (k * sh) / 12, sw, sh / 12 + 1).fill([0x2a040b, 0x33060e, 0x3c0811, 0x460a14, 0x500d17, 0x5a0f1a][Math.min(5, Math.floor(k / 2))]);
    scr.addChild(bg);
    // barra superior
    scr.addChild(new Graphics().rect(0, 0, sw, 34).fill(0x16020a).rect(0, 33, sw, 2).fill(0xff2d55));
    scr.addChild(T('CRYPTOLOCK v3.1', { size: 22, color: 0xff8fa3, x: 14, y: 6 }));
    // calavera
    const skull = new Sprite(skullTex());
    skull.anchor.set(0.5);
    skull.scale.set(6);
    skull.position.set(110, 140);
    const eyes = new Graphics();
    eyes.position.set(110 - 60, 140 - 51);
    scr.addChild(skull, eyes);
    // título con fallas de imagen
    const title = L('¡TUS ARCHIVOS\nHAN SIDO CIFRADOS!', 'YOUR FILES HAVE\nBEEN ENCRYPTED!', 'SEUS ARQUIVOS FORAM\nCRIPTOGRAFADOS!');
    const tR = T(title, { size: 42, color: 0xff2d55, x: 232, y: 50, lineHeight: 42 });
    const tC = T(title, { size: 42, color: 0x00e5ff, x: 232, y: 50, lineHeight: 42 });
    const tW = T(title, { size: 42, color: 0xffffff, x: 232, y: 50, lineHeight: 42 });
    tR.alpha = tC.alpha = 0;
    scr.addChild(tR, tC, tW);
    scr.addChild(T(L('Todos los documentos de este equipo fueron cifrados. Extensión: .locked', 'Every document on this computer has been encrypted. Extension: .locked', 'Todos os documentos deste computador foram criptografados. Extensão: .locked'), { size: 22, color: 0xffc2cc, x: 232, y: 142, wrap: 600 }));
    // pista clave: equipo y origen
    const info = new Graphics().rect(20, 232, 400, 120).fill({ color: 0x000000, alpha: 0.35 }).rect(20, 232, 3, 120).fill(0xff2d55);
    scr.addChild(info);
    scr.addChild(T(L('> Equipo: PC-CAMILA', '> Device: PC-CAMILA', '> Equipamento: PC-CAMILA'), { size: 26, color: 0xffe3e8, x: 34, y: 240 }));
    scr.addChild(T(L('> Cifrado iniciado: 08:15', '> Encryption started: 08:15', '> Criptografia iniciada: 08:15'), { size: 26, color: 0xffe3e8, x: 34, y: 272 }));
    const origin = T(L('> Origen en la red: PC-PEDRO', '> Network origin: PC-PEDRO', '> Origem na rede: PC-PEDRO'), { size: 26, color: 0xffd23f, x: 34, y: 304 });
    scr.addChild(origin);
    // cuenta regresiva y contador de archivos
    scr.addChild(T(L('TIEMPO PARA PAGAR', 'TIME LEFT TO PAY', 'TEMPO PARA PAGAR'), { size: 20, color: 0xff8fa3, x: 450, y: 196 }));
    const timer = T('', { size: 54, color: 0xff2d55, x: 450, y: 214 });
    scr.addChild(timer);
    scr.addChild(T(L('ARCHIVOS CIFRADOS', 'FILES ENCRYPTED', 'ARQUIVOS CRIPTOGRAFADOS'), { size: 20, color: 0xff8fa3, x: 450, y: 282 }));
    const count = T('', { size: 30, color: 0xffffff, x: 450, y: 300 });
    scr.addChild(count);
    const bar = new Graphics();
    scr.addChild(bar);
    // lista de archivos que se van cifrando
    const listBg = new Graphics().rect(640, 196, 206, 160).fill({ color: 0x000000, alpha: 0.4 });
    scr.addChild(listBg);
    const lines = [];
    for (let k = 0; k < 7; k++) {
      const t = T('', { size: 17, color: 0xff8fa3, x: 648, y: 202 + k * 21 });
      lines.push(t);
      scr.addChild(t);
    }
    // pie: rescate
    scr.addChild(new Graphics().rect(0, sh - 62, sw, 62).fill({ color: 0x16020a, alpha: 0.9 }).rect(0, sh - 62, sw, 2).fill(0xff2d55));
    scr.addChild(T(L('Paga 2 BTC a:', 'Pay 2 BTC to:', 'Pague 2 BTC para:'), { size: 22, color: 0xffc2cc, x: 20, y: sh - 46 }));
    scr.addChild(T('bc1q9x7…f3kd0z', { size: 26, color: 0xffffff, x: 170, y: sh - 48 }));
    const pay = new Graphics();
    scr.addChild(pay, T(L('PAGAR AHORA', 'PAY NOW', 'PAGAR AGORA'), { size: 26, color: 0xffffff, anchor: 0.5, x: sw - 120, y: sh - 32 }));
    // animación
    let files = 12483;
    let fi = 0;
    let fileT = 0;
    let secs = 47 * 3600 + 59 * 60 + 58;
    const shown = [];
    v.onTick = (dt, t) => {
      const beat = Math.max(0, Math.sin(t * 5));
      skull.scale.set(6 + beat * 0.25);
      eyes.clear();
      const glow = 0.5 + Math.sin(t * 7) * 0.5;
      eyes.rect(26, 36, 20, 16).fill({ color: 0xff2d55, alpha: 0.4 + glow * 0.6 }).rect(74, 36, 20, 16).fill({ color: 0xff2d55, alpha: 0.4 + glow * 0.6 });
      const gl = Math.random() < 0.06;
      tR.alpha = tC.alpha = gl ? 0.8 : 0;
      tR.x = 232 - (gl ? 4 : 0);
      tC.x = 232 + (gl ? 4 : 0);
      tW.x = 232 + (gl ? (Math.random() - 0.5) * 6 : 0);
      secs -= dt;
      timer.text = `${pad2(secs / 3600)}:${pad2((secs % 3600) / 60)}:${pad2(secs % 60)}`;
      timer.alpha = Math.floor(t * 2) % 2 ? 1 : 0.75;
      origin.alpha = 0.6 + Math.sin(t * 4) * 0.4;
      fileT -= dt;
      if (fileT <= 0) {
        fileT = 0.28;
        files += 3 + Math.floor(Math.random() * 9);
        shown.unshift(FILES[fi++ % FILES.length] + '.locked');
        if (shown.length > lines.length) shown.pop();
        lines.forEach((l, k) => {
          l.text = shown[k] ?? '';
          l.alpha = 1 - k * 0.12;
          l.style.fill = k === 0 ? 0xffffff : 0xff8fa3;
        });
        if (Math.random() < 0.3) noise(0.02, 0.01, 'highpass', 6000);
      }
      count.text = files.toLocaleString(L('es-CL', 'en-US', 'pt-BR'));
      const p = (files % 4000) / 4000;
      bar.clear().rect(450, 342, 170, 10).fill(0x2a040b).rect(450, 342, 170 * p, 10).fill(0xff2d55);
      pay.clear().roundRect(sw - 210, sh - 52, 180, 40, 6).fill(Math.floor(t * 3) % 2 ? 0xd11f3a : 0xa3122b);
      bg.alpha = 0.92 + Math.random() * 0.08; // parpadeo
    };
    sfx.bad();
  };
}

// ─────────── Laptop de Joaquín ───────────
export function laptopSticker(contained = false) {
  return (v) => {
    // tapa y pantalla
    const lid = new Graphics();
    lid.roundRect(-380, -270, 760, 420, 16).fill(0x0b0c0e);
    lid.roundRect(-374, -264, 748, 408, 14).fill(0x24272d);
    lid.circle(0, -252, 3).fill(0x3a3f47);
    v.addChild(lid);
    const scr = new Container();
    scr.position.set(-350, -240);
    const sw = 700;
    const sh = 364;
    const mask = new Graphics().rect(0, 0, sw, sh).fill(0xffffff);
    scr.addChild(mask);
    scr.mask = mask;
    v.addChild(scr);
    // base con teclado
    const base = new Graphics();
    base.poly([-400, 150, 400, 150, 440, 206, -440, 206]).fill(0x0b0c0e);
    base.poly([-396, 152, 396, 152, 432, 200, -432, 200]).fill(0x2e3239);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 18; c++) base.rect(-330 + c * 36 + r * 6, 158 + r * 12, 30, 8).fill(0x1c1f24);
    base.rect(-60, 196, 120, 4).fill(0x1c1f24);
    base.rect(-440, 206, 880, 6).fill(0x08090b);
    v.addChild(base);
    // etiqueta con la MAC
    const tag = new Container();
    tag.position.set(210, 170);
    tag.rotation = -0.05;
    const tagBg = new Graphics();
    tag.addChild(tagBg);
    tag.addChild(T(L('ETIQUETA · BAJO LA LAPTOP', 'LABEL · UNDER THE LAPTOP', 'ETIQUETA · EMBAIXO DO NOTEBOOK'), { size: 16, color: 0x6d7482, x: 14, y: 8 }));
    tag.addChild(T('PC-GERENCIA', { size: 28, color: 0x1b1e26, x: 14, y: 26 }));
    tag.addChild(T('MAC 3C:52:82:1F:9A:3F', { size: 26, color: 0x1b1e26, x: 14, y: 54 }));
    const code = new Graphics();
    for (let k = 0; k < 22; k++) code.rect(228 + k * 3, 22, 1 + (k % 3 === 0 ? 1 : 0), 24).fill(0x1b1e26);
    tag.addChild(code);
    v.addChild(tag);
    const hl = new Graphics();
    v.addChild(hl);

    if (contained) {
      scr.addChild(new Graphics().rect(0, 0, sw, sh).fill(0x14171c));
      const ic = new Graphics();
      ic.rect(sw / 2 - 40, 70, 80, 50).stroke({ width: 6, color: 0x8a8f98 }).rect(sw / 2 - 10, 120, 20, 20).fill(0x8a8f98);
      ic.moveTo(sw / 2 - 60, 60).lineTo(sw / 2 + 60, 150).stroke({ width: 8, color: 0xff4d6d });
      scr.addChild(ic);
      scr.addChild(T(L('Sin conexión a la red', 'No network connection', 'Sem conexão com a rede'), { size: 40, color: 0xffffff, anchor: 0.5, x: sw / 2, y: 190 }));
      scr.addChild(T(L('El cifrado se detuvo al 64%. Aislar el equipo funcionó.', 'Encryption stopped at 64%. Isolating the machine worked.', 'A criptografia parou em 64%. Isolar a máquina funcionou.'), { size: 24, color: 0xa3a3a3, anchor: 0.5, x: sw / 2, y: 240 }));
      scr.addChild(new Graphics().rect(150, 280, 400, 14).fill(0x2a2e36).rect(150, 280, 256, 14).fill(0x8a8f98));
      v.onTick = (dt, t) => {
        hl.clear().roundRect(tag.x - 6, tag.y - 16, 312, 104, 8).stroke({ width: 3, color: 0xffd23f, alpha: 0.4 + Math.sin(t * 4) * 0.4 });
      };
    } else {
      const bg = new Graphics().rect(0, 0, sw, sh).fill(0x2a040b);
      scr.addChild(bg);
      scr.addChild(new Graphics().rect(0, 0, sw, 30).fill(0x16020a).rect(0, 29, sw, 2).fill(0xff2d55));
      scr.addChild(T(L('● Conectado a la red: SEK-CORP', '● Connected to network: SEK-CORP', '● Conectado à rede: SEK-CORP'), { size: 20, color: 0x2bff88, x: 12, y: 5 }));
      const title = T(L('☠ CIFRANDO ARCHIVOS...', '☠ ENCRYPTING FILES...', '☠ CRIPTOGRAFANDO ARQUIVOS...'), { size: 42, color: 0xffffff, anchor: [0.5, 0], x: sw / 2, y: 50 });
      scr.addChild(title);
      const pct = T('', { size: 64, color: 0xff2d55, anchor: [0.5, 0], x: sw / 2, y: 100 });
      scr.addChild(pct);
      const bar = new Graphics();
      scr.addChild(bar);
      const cur = T('', { size: 22, color: 0xff8fa3, anchor: [0.5, 0], x: sw / 2, y: 222 });
      scr.addChild(cur);
      scr.addChild(T(L('No apagues el equipo o perderás tus datos.', 'Do not shut down or you will lose your data.', 'Não desligue o computador ou perderá seus dados.'), { size: 26, color: 0xffd6dc, anchor: [0.5, 0], x: sw / 2, y: 270 }));
      const spin = new Graphics();
      spin.position.set(sw / 2, 330);
      scr.addChild(spin);
      let p = 61;
      let fi = 3;
      let ft = 0;
      v.onTick = (dt, t) => {
        p = Math.min(99, p + dt * 0.35);
        pct.text = `${p.toFixed(1)}%`;
        bar.clear().rect(100, 186, sw - 200, 22).fill(0x3a0a14).stroke({ width: 2, color: 0x6a1020 });
        bar.rect(102, 188, (sw - 204) * (p / 100), 18).fill(0xffc83d);
        for (let k = 0; k < 8; k++) bar.rect(102 + ((t * 120 + k * 60) % (sw - 204)) * (p / 100), 188, 6, 18).fill({ color: 0xffffff, alpha: 0.25 });
        ft -= dt;
        if (ft <= 0) {
          ft = 0.35;
          cur.text = `→ ${FILES[fi++ % FILES.length]}.locked`;
        }
        spin.clear();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + t * 5;
          spin.rect(Math.cos(a) * 16 - 3, Math.sin(a) * 16 - 3, 6, 6).fill({ color: 0xff2d55, alpha: (k + 1) / 8 });
        }
        title.alpha = 0.75 + Math.sin(t * 6) * 0.25;
        bg.alpha = 0.94 + Math.random() * 0.06;
        hl.clear().roundRect(tag.x - 6, tag.y - 16, 312, 104, 8).stroke({ width: 3, color: 0xffd23f, alpha: 0.4 + Math.sin(t * 4) * 0.4 });
      };
    }
    // fondo de la etiqueta (al final para que quede debajo del texto)
    tagBg.roundRect(0, 0, 300, 84, 6).fill(0xf7f5ee).stroke({ width: 2, color: 0xc9ced6 });
    tag.setChildIndex(tagBg, 0);
  };
}

// ─────────── PC de Pedro: pantalla de bloqueo (PIN o verificación en dos pasos) ───────────
export class PcLogin extends Container {
  constructor({ len = 4, check, onDone, phone = false, totp, totpLeft }) {
    super();
    this.len = len;
    this.check = check;
    this.onDone = onDone;
    this.code = '';
    this.mfa = phone;
    this.totp = totp;
    this.totpLeft = totpLeft;
    this.time = 0;
    this.addChild(blocker(0.8));
    const cx = phone ? W / 2 - 170 : W / 2;
    this.cx = cx;
    const sw = 720;
    const sh = 420;
    const v = new Container();
    this.addChild(v);
    const scr = monitor(v, cx - sw / 2, 50, sw, sh);
    this.scr = scr;
    // fondo de pantalla con el isotipo de SEK
    const wall = new Graphics();
    for (let k = 0; k < 14; k++) wall.rect(0, (k * sh) / 14, sw, sh / 14 + 1).fill([0x04140d, 0x061a11, 0x082216, 0x0a2b1b, 0x0c3421, 0x0e3d27, 0x104630][Math.min(6, Math.floor(k / 2))]);
    scr.addChild(wall);
    const logo = new Sprite(logoTex(8, 1));
    logo.alpha = 0.08;
    logo.anchor.set(0.5);
    logo.position.set(sw - 120, sh - 90);
    scr.addChild(logo);
    this.clock = T('08:59', { size: 44, color: 0xffffff, x: 24, y: 14 });
    scr.addChild(this.clock, T(L('Lunes', 'Monday', 'Segunda-feira'), { size: 22, color: 0xa3d9bf, x: 26, y: 60 }));
    // contenido del bloqueo (se desliza al desbloquear)
    const lock = new Container();
    this.lock = lock;
    scr.addChild(lock);
    const av = new Graphics().circle(sw / 2, 128, 46).fill(0x0f3d27).stroke({ width: 3, color: SEK.green });
    lock.addChild(av, T('PS', { size: 42, color: SEK.lime, anchor: 0.5, x: sw / 2, y: 124 }));
    lock.addChild(T('Pedro Soto', { size: 34, color: 0xffffff, anchor: 0.5, x: sw / 2, y: 196 }));
    this.sub = T(phone ? L('Verificación en dos pasos · código de SEK Authenticator', 'Two-step verification · SEK Authenticator code', 'Verificação em duas etapas · código do SEK Authenticator') : L('Ingresa tu PIN', 'Enter your PIN', 'Digite seu PIN'), { size: 22, color: 0xa3d9bf, anchor: 0.5, x: sw / 2, y: 228 });
    lock.addChild(this.sub);
    // casillas del código
    this.field = new Container();
    this.field.position.set(sw / 2, 280);
    lock.addChild(this.field);
    this.boxes = [];
    const bw = phone ? 50 : 58;
    for (let i = 0; i < len; i++) {
      const b = new Container();
      b.position.set((i - (len - 1) / 2) * (bw + 10), 0);
      b.bg = new Graphics();
      b.ch = T('', { size: 40, color: 0xffffff, anchor: 0.5, y: 0 });
      b.addChild(b.bg, b.ch);
      this.field.addChild(b);
      this.boxes.push(b);
    }
    this.bw = bw;
    this.msg = T('', { size: 22, color: 0xff8fa3, anchor: 0.5, x: sw / 2, y: 322 });
    lock.addChild(this.msg);
    // teclado numérico en pantalla
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '←', 'OK'];
    keys.forEach((k, i) => {
      const b = new Container();
      const kw = 50;
      b.position.set(sw / 2 - (keys.length * (kw + 6)) / 2 + i * (kw + 6), 350);
      const g = new Graphics();
      const draw = (h) => g.clear().roundRect(0, 0, kw, 44, 6).fill({ color: k === 'OK' ? SEK.green : 0xffffff, alpha: k === 'OK' ? (h ? 1 : 0.8) : h ? 0.28 : 0.14 }).stroke({ width: 1, color: 0xffffff, alpha: 0.3 });
      draw(false);
      b.addChild(g, T(k, { size: 28, color: k === 'OK' ? 0x04140d : 0xffffff, anchor: 0.5, x: kw / 2, y: 20 }));
      b.eventMode = 'static';
      b.cursor = 'pointer';
      b.hitArea = new Rectangle(0, 0, kw, 44);
      b.on('pointerover', () => draw(true)).on('pointerout', () => draw(false));
      b.on('pointertap', () => this.press(k));
      lock.addChild(b);
    });
    const cancel = new PixelButton(L('Cancelar (Esc)', 'Cancel (Esc)', 'Cancelar (Esc)'), { w: 200, h: 40, size: 22, color: 0xa3a3a3, onClick: () => this.onDone?.(false) });
    cancel.position.set(cx - 100, 540);
    this.addChild(cancel);
    if (phone) this.buildPhone(W / 2 + 330);
    this.refresh();
    // entrada con animación
    v.alpha = 0;
    v.y = 16;
    tween(v, { alpha: 1, y: 0 }, { dur: 260, fn: ease.outCubic });
  }

  /** Celular de Pedro con la app de autenticación. */
  buildPhone(x) {
    const p = new Container();
    p.position.set(x, 60);
    const body = new Graphics();
    body.roundRect(-122, 0, 244, 480, 30).fill(0x0b0c0e);
    body.roundRect(-116, 6, 232, 468, 26).fill(0x1f2228);
    body.roundRect(-106, 44, 212, 400, 8).fill(0x0b1a2e);
    body.roundRect(-28, 18, 56, 8, 4).fill(0x0b0c0e);
    body.rect(118, 110, 4, 50).fill(0x0b0c0e);
    p.addChild(body);
    p.addChild(T('08:59', { size: 18, color: 0xd4d4d4, x: -98, y: 48 }));
    p.addChild(new Graphics().rect(70, 52, 4, 8).fill(0xd4d4d4).rect(76, 50, 4, 10).fill(0xd4d4d4).rect(82, 48, 4, 12).fill(0xd4d4d4));
    p.addChild(new Graphics().rect(-106, 72, 212, 48).fill(0x0f3d27));
    p.addChild(T('SEK Authenticator', { size: 24, color: 0xffffff, x: -94, y: 82 }));
    p.addChild(T('pedro.soto@sek.io', { size: 20, color: 0x8fb3d9, anchor: 0.5, y: 144 }));
    this.phoneCode = T('', { size: 60, color: 0xffffff, anchor: 0.5, y: 200 });
    this.codeFlash = new Graphics();
    this.ring = new Graphics();
    this.ring.position.set(0, 300);
    this.phoneLeft = T('', { size: 30, color: 0xffffff, anchor: 0.5, y: 298 });
    p.addChild(this.codeFlash, this.phoneCode, this.ring, this.phoneLeft);
    p.addChild(T(L('El código cambia\ncada 30 segundos', 'The code changes\nevery 30 seconds', 'O código muda\na cada 30 segundos'), { size: 22, color: 0x8fb3d9, anchor: 0.5, y: 390, align: 'center' }));
    this.phone = p;
    this.phoneX = x;
    this.addChild(p);
  }

  refresh() {
    this.boxes.forEach((b, i) => {
      const filled = i < this.code.length;
      const focus = i === this.code.length;
      b.bg.clear().roundRect(-this.bw / 2, -30, this.bw, 60, 8).fill({ color: 0x000000, alpha: 0.45 }).stroke({ width: 3, color: this.err ? 0xff4d6d : this.ok ? SEK.lime : focus ? SEK.green : 0xffffff, alpha: focus || this.err || this.ok ? 1 : 0.35 });
      b.ch.text = filled ? (this.mfa ? this.code[i] : '●') : '';
      b.ch.style.fill = this.err ? 0xff8fa3 : this.ok ? SEK.lime : 0xffffff;
    });
  }

  press(k) {
    if (this.busy) return;
    if (k === '←') {
      this.code = this.code.slice(0, -1);
      sfx.click();
    } else if (k === 'OK') return this.submit();
    else if (this.code.length < this.len) {
      this.code += k;
      tone(900 + this.code.length * 60, 0.03, 'square', 0.02);
      const b = this.boxes[this.code.length - 1];
      b.scale.set(1.25);
      tween(b.scale, { x: 1, y: 1 }, { dur: 160, fn: ease.outBack, owner: b });
      if (this.code.length === this.len) setTimeout(() => !this.destroyed && this.submit(), 180);
    }
    this.msg.text = '';
    this.refresh();
  }

  submit() {
    if (this.busy || this.code.length < this.len) return;
    const res = this.check(this.code);
    if (res === true) {
      this.busy = true;
      this.ok = true;
      this.refresh();
      sfx.good();
      this.msg.style.fill = SEK.lime;
      this.msg.text = this.mfa ? L('Identidad verificada', 'Identity verified', 'Identidade verificada') : L('¡Bienvenido, Pedro!', 'Welcome, Pedro!', 'Bem-vindo, Pedro!');
      // desbloqueo: el contenido sube y aparece el escritorio
      setTimeout(() => {
        if (this.destroyed) return;
        tween(this.lock, { y: -60, alpha: 0 }, { dur: 380, fn: ease.outCubic });
        const desk = new Graphics().rect(0, 0, 720, 420).fill(0xe9eef6).rect(0, 0, 720, 30).fill(0x2c64d8).rect(0, 390, 720, 30).fill(0x1b1e26);
        desk.alpha = 0;
        this.scr.addChild(desk);
        tween(desk, { alpha: 1 }, { dur: 380, delay: 150 });
      }, 420);
      setTimeout(() => this.onDone?.(true), 1150);
      return;
    }
    this.busy = true;
    this.err = true;
    this.refresh();
    sfx.bad();
    this.msg.style.fill = 0xff8fa3;
    this.msg.text = typeof res === 'string' ? res : L('Incorrecto', 'Incorrect', 'Incorreto');
    const x0 = this.field.x;
    let k = 0;
    const shakeIt = () => {
      if (this.destroyed) return;
      this.field.x = x0 + (k % 2 ? -10 : 10) * (1 - k / 8);
      if (++k <= 8) setTimeout(shakeIt, 35);
      else this.field.x = x0;
    };
    shakeIt();
    setTimeout(() => {
      if (this.destroyed) return;
      this.busy = false;
      this.err = false;
      this.code = '';
      this.refresh();
    }, 650);
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    // cursor parpadeante en la casilla activa
    const b = this.boxes[this.code.length];
    this.boxes.forEach((x) => (x.alpha = 1));
    if (b && !this.busy) b.alpha = 0.6 + Math.sin(t * 8) * 0.4;
    if (!this.phone) return;
    const left = this.totpLeft();
    const code = this.totp().replace(/(\d{3})(\d{3})/, '$1 $2');
    if (code !== this.phoneCode.text) {
      if (this.phoneCode.text) {
        // el código cambió: destello y vibración
        this.codeFlashT = 0.5;
        tone(1200, 0.05, 'triangle', 0.03);
      }
      this.phoneCode.text = code;
    }
    this.codeFlashT = Math.max(0, (this.codeFlashT ?? 0) - dt);
    this.codeFlash.clear().roundRect(-100, 164, 200, 70, 8).fill({ color: SEK.green, alpha: this.codeFlashT * 0.6 });
    this.phone.x = this.phoneX + (this.codeFlashT > 0.3 ? Math.sin(t * 90) * 3 : 0);
    this.phoneLeft.text = String(left);
    this.ring.clear().circle(0, 0, 40).stroke({ width: 7, color: 0x1c2c44 });
    this.ring.arc(0, 0, 40, -Math.PI / 2, -Math.PI / 2 + (left / 30) * Math.PI * 2).stroke({ width: 7, color: left <= 5 ? 0xff4d6d : SEK.green });
    this.phoneLeft.style.fill = left <= 5 ? 0xff8fa3 : 0xffffff;
  }

  key(e) {
    if (/^[0-9]$/.test(e.key)) this.press(e.key);
    else if (e.key === 'Backspace') this.press('←');
    else if (e.key === 'Enter') this.submit();
    else if (e.key === 'Escape') this.onDone?.(false);
    return true;
  }
}
