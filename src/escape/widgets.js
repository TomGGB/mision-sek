import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { W, H, C, PIXEL } from '../theme.js';
import { SEK } from '../theme.js';
import { txt } from '../ui.js';
import { tween } from '../tween.js';
import { sfx } from '../sfx.js';
import { rpgWindow, ptxt, blocker, PixelButton } from './ui.js';
import { L } from '../i18n.js';
import { callBgTex, carlosTex, carlosEyes, carlosMouth, selfViewTex } from './portraits.js';

const INK = 0x1b1e26;
const clear = (c) => c.removeChildren().forEach((x) => x.destroy({ children: true }));
const shake = (o) => {
  const x0 = o.x;
  tween(o, { x: x0 + 12 }, { dur: 50 }).then(() => tween(o, { x: x0 }, { dur: 120 }));
};

// ════════════════════════ Código MFA (TOTP) ════════════════════════
/** Código de 6 dígitos que cambia cada 30 s (como una app autenticadora). */
export function totp(now = Date.now()) {
  const slot = Math.floor(now / 30000);
  let h = (slot * 2654435761) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995) >>> 0;
  return String(100000 + (h % 900000));
}
export const totpLeft = (now = Date.now()) => 30 - Math.floor((now / 1000) % 30);

// ════════════════════════ Teclado numérico ════════════════════════
/**
 * Teclado de PIN / MFA / caja fuerte.
 * check(code) → true/false. phone: muestra el teléfono de Pedro con el código MFA en vivo.
 */
export class Keypad extends Container {
  constructor({ title, len = 4, check, onDone, phone = false, color = C.green }) {
    super();
    this.len = len;
    this.check = check;
    this.onDone = onDone;
    this.code = '';
    this.addChild(blocker(0.7));
    const cx = phone ? W / 2 - 170 : W / 2;
    this.cx = cx;
    const win = rpgWindow(470, 580);
    win.position.set(cx - 235, 60);
    this.addChild(win);
    this.addChild(ptxt(title, { size: 30, anchor: [0.5, 0], x: cx, y: 78, wrap: 440, align: 'center' }));
    const dispW = Math.max(340, len * 58);
    this.addChild(new Graphics().roundRect(cx - dispW / 2, 142, dispW, 80, 8).fill(0x0a0a0a).stroke({ width: 2, color: 0xd4d4d4 }));
    this.digits = ptxt('', { size: 60, color, anchor: 0.5, x: cx, y: 183 });
    this.color = color;
    this.addChild(this.digits);
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'OK'].forEach((k, i) => {
      const b = new PixelButton(k, { w: 112, h: 72, size: 40, color: k === 'OK' ? C.green : 0xffffff, onClick: () => this.press(k) });
      b.position.set(cx - 176 + (i % 3) * 120, 240 + Math.floor(i / 3) * 82);
      this.addChild(b);
    });
    const cancel = new PixelButton(L('Cancelar (Esc)', 'Cancel (Esc)', 'Cancelar (Esc)'), { w: 200, h: 34, size: 22, color: 0xa3a3a3, onClick: () => this.onDone?.(false) });
    cancel.position.set(cx - 100, 598);
    this.addChild(cancel);
    if (phone) this.buildPhone(W / 2 + 260);
    this.refresh();
  }

  buildPhone(x) {
    const p = new Container();
    p.position.set(x, 70);
    p.addChild(new Graphics().roundRect(-120, 0, 240, 470, 28).fill(0x111318).stroke({ width: 3, color: 0x5d6270 }));
    p.addChild(new Graphics().roundRect(-106, 40, 212, 390, 8).fill(0x0f2748));
    p.addChild(new Graphics().roundRect(-30, 16, 60, 8, 4).fill(0x2a2e39));
    p.addChild(ptxt('SEK Authenticator', { size: 26, color: 0xd4d4d4, anchor: 0.5, y: 70 }));
    p.addChild(ptxt('pedro.soto@sek.io', { size: 22, color: 0xa3a3a3, anchor: 0.5, y: 100 }));
    this.phoneCode = ptxt('', { size: 58, color: 0xffffff, anchor: 0.5, y: 190 });
    this.ring = new Graphics();
    this.ring.position.set(0, 290);
    this.phoneLeft = ptxt('', { size: 30, color: 0xffffff, anchor: 0.5, y: 290 });
    p.addChild(this.phoneCode, this.ring, this.phoneLeft);
    p.addChild(ptxt(L('El código cambia\ncada 30 segundos', 'The code changes\nevery 30 seconds', 'O código muda\na cada 30 segundos'), { size: 24, color: 0xa3a3a3, anchor: 0.5, y: 380, align: 'center' }));
    this.phone = p;
    this.addChild(p);
  }

  refresh() {
    this.digits.text = Array.from({ length: this.len }, (_, i) => this.code[i] ?? '_').join(' ');
  }

  press(k) {
    if (k === '←') this.code = this.code.slice(0, -1);
    else if (k === 'OK') return this.submit();
    else if (this.code.length < this.len) {
      this.code += k;
      sfx.click();
    }
    this.refresh();
  }

  submit() {
    if (this.code.length < this.len) return;
    const res = this.check(this.code);
    if (res === true) {
      sfx.good();
      this.digits.style.fill = C.cyan;
      setTimeout(() => this.onDone?.(true), 350);
      return;
    }
    sfx.bad();
    this.digits.style.fill = C.red;
    shake(this.digits);
    if (typeof res === 'string') this.flash(res);
    setTimeout(() => {
      if (this.destroyed) return;
      this.code = '';
      this.digits.style.fill = this.color;
      this.refresh();
    }, 500);
  }

  flash(msg) {
    this.msg?.destroy();
    this.msg = ptxt(msg, { size: 26, color: C.red, anchor: 0.5, x: this.cx, y: 232 });
    this.addChild(this.msg);
  }

  update() {
    if (!this.phone) return;
    const left = totpLeft();
    this.phoneCode.text = totp().replace(/(\d{3})(\d{3})/, '$1 $2');
    this.phoneLeft.text = String(left);
    this.ring.clear().circle(0, 0, 38).stroke({ width: 6, color: 0x2a3a5a });
    this.ring.arc(0, 0, 38, -Math.PI / 2, -Math.PI / 2 + (left / 30) * Math.PI * 2).stroke({ width: 6, color: left <= 5 ? C.red : C.cyan });
  }

  key(e) {
    if (/^[0-9]$/.test(e.key)) this.press(e.key);
    else if (e.key === 'Backspace') this.press('←');
    else if (e.key === 'Enter') this.submit();
    else if (e.key === 'Escape') this.onDone?.(false);
    return true;
  }
}

// ════════════════════════ Cliente de correo ════════════════════════
export class EmailClient extends Container {
  constructor({ emails, onChoose, onClose, onHeaders }) {
    super();
    this.emails = emails;
    this.onChoose = onChoose;
    this.onClose = onClose;
    this.onHeaders = onHeaders;
    this.sel = 0;
    this.showHeaders = false;
    this.addChild(blocker(0.7));
    const win = new Graphics().roundRect(40, 30, 1200, 650, 10).fill(0xe9edf3).stroke({ width: 3, color: 0xffffff });
    win.rect(40, 30, 1200, 50).fill(0x2c64d8);
    this.addChild(win);
    this.addChild(ptxt(L('📧 Correo — pedro.soto@sek.io', '📧 Mail — pedro.soto@sek.io', '📧 E-mail — pedro.soto@sek.io'), { size: 30, color: 0xffffff, x: 64, y: 40 }));
    this.addChild(new Graphics().rect(40, 80, 440, 600).fill(0xdde3ec).rect(480, 80, 2, 600).fill(0xb9c2d0));
    this.rows = new Container();
    this.pane = new Container();
    this.addChild(this.rows, this.pane);
    this.hdrBtn = new PixelButton(L('Ver encabezados', 'View headers', 'Ver cabeçalhos'), { w: 250, h: 50, size: 26, color: 0xd4d4d4, onClick: () => this.toggleHeaders() });
    this.hdrBtn.position.set(505, 614);
    const pick = new PixelButton(L('⚠ Este correo inició el ataque', '⚠ This email started the attack', '⚠ Este e-mail iniciou o ataque'), { w: 390, h: 50, size: 26, color: 0xffc83d, onClick: () => this.onChoose(this.emails[this.sel]) });
    pick.position.set(770, 614);
    const close = new PixelButton(L('Cerrar', 'Close', 'Fechar'), { w: 150, h: 50, size: 26, onClick: () => this.onClose() });
    close.position.set(930, 38);
    close.scale.set(0.8);
    this.addChild(this.hdrBtn, pick, close);
    this.render();
  }

  toggleHeaders() {
    this.showHeaders = !this.showHeaders;
    if (this.showHeaders) this.onHeaders?.(this.emails[this.sel]);
    this.render();
  }

  render() {
    clear(this.rows);
    this.emails.forEach((m, i) => {
      const y = 88 + i * 104;
      const row = new Container();
      row.addChild(new Graphics().rect(46, y, 428, 98).fill(i === this.sel ? 0xbcd3f5 : 0xf4f6fa));
      row.addChild(ptxt(m.time, { size: 24, color: 0x6d7482, x: 60, y: y + 6 }));
      row.addChild(ptxt(m.fromName + (m.attachment ? '  📎' : ''), { size: 26, color: INK, x: 130, y: y + 4 }));
      row.addChild(ptxt(m.subject, { size: 22, color: 0x3b3f4a, x: 60, y: y + 40, wrap: 400, lineHeight: 24 }));
      row.eventMode = 'static';
      row.cursor = 'pointer';
      row.hitArea = new Rectangle(46, y, 428, 98);
      row.on('pointertap', () => {
        sfx.click();
        this.sel = i;
        if (this.showHeaders) this.onHeaders?.(this.emails[i]);
        this.render();
      });
      this.rows.addChild(row);
    });
    clear(this.pane);
    const m = this.emails[this.sel];
    this.pane.addChild(ptxt(m.subject, { size: 34, color: INK, x: 510, y: 94, wrap: 700 }));
    this.pane.addChild(ptxt(L(`De: ${m.fromName} <${m.fromAddr}>`, `From: ${m.fromName} <${m.fromAddr}>`, `De: ${m.fromName} <${m.fromAddr}>`), { size: 26, color: 0x2c64d8, x: 510, y: 160, wrap: 700 }));
    this.pane.addChild(ptxt(L(`Recibido: hoy ${m.time}`, `Received: today ${m.time}`, `Recebido: hoje ${m.time}`), { size: 24, color: 0x6d7482, x: 510, y: 190 }));
    this.pane.addChild(new Graphics().rect(510, 222, 700, 2).fill(0xb9c2d0));
    if (this.showHeaders) {
      this.pane.addChild(new Graphics().roundRect(510, 234, 700, 300, 6).fill(0x1b1e26));
      this.pane.addChild(ptxt(L('ENCABEZADOS TÉCNICOS', 'TECHNICAL HEADERS', 'CABEÇALHOS TÉCNICOS'), { size: 26, color: 0xffc83d, x: 530, y: 244 }));
      m.headers.forEach((h, k) => {
        const bad = /FAIL|none|protonmail|\.ru|abierto|opened|aberto/.test(h);
        this.pane.addChild(ptxt(h, { size: 28, color: bad ? 0xff6b80 : 0x9fffc8, x: 530, y: 284 + k * 36 }));
      });
      this.hdrBtn.label.text = L('Ver mensaje', 'View message', 'Ver mensagem');
    } else {
      this.pane.addChild(ptxt(m.body, { size: 26, color: INK, x: 510, y: 236, wrap: 700, lineHeight: 30 }));
      this.hdrBtn.label.text = L('Ver encabezados', 'View headers', 'Ver cabeçalhos');
    }
    if (m.attachment) {
      const at = ptxt(`📎 ${m.attachment}`, { size: 26, color: 0xb3541e, x: 526, y: 556 });
      this.pane.addChild(new Graphics().roundRect(510, 548, at.width + 36, 44, 6).fill(0xfff1e0).stroke({ width: 2, color: 0xb3541e }), at);
    }
  }

  key(e) {
    if (e.key === 'ArrowUp') this.sel = (this.sel + this.emails.length - 1) % this.emails.length;
    else if (e.key === 'ArrowDown') this.sel = (this.sel + 1) % this.emails.length;
    else if (e.key === 'h' || e.key === 'H') return this.toggleHeaders(), true;
    else if (e.key === 'Escape') return this.onClose(), true;
    else return true;
    sfx.hover();
    if (this.showHeaders) this.onHeaders?.(this.emails[this.sel]);
    this.render();
    return true;
  }
}

// ════════════════════════ Lista de verificación ════════════════════════
export class Checklist extends Container {
  constructor({ title, subtitle, items, onSubmit, onClose }) {
    super();
    this.sel = new Set();
    this.addChild(blocker(0.75));
    const h = 170 + items.length * 62;
    const win = rpgWindow(980, h);
    win.position.set(150, (H - h) / 2);
    this.addChild(win);
    const y0 = (H - h) / 2;
    this.addChild(ptxt(title, { size: 38, color: SEK.green, x: 190, y: y0 + 20 }));
    this.addChild(ptxt(subtitle, { size: 26, color: 0xa3a3a3, x: 190, y: y0 + 64 }));
    this.boxes = items.map((it, i) => {
      const row = new Container();
      const y = y0 + 108 + i * 62;
      const box = new Graphics();
      row.addChild(box, ptxt(it.text, { size: 30, x: 250, y: y + 8, wrap: 840 }));
      row.eventMode = 'static';
      row.cursor = 'pointer';
      row.hitArea = new Rectangle(180, y, 920, 56);
      row.on('pointerover', () => sfx.hover());
      row.on('pointertap', () => {
        sfx.click();
        this.sel.has(i) ? this.sel.delete(i) : this.sel.add(i);
        this.draw();
      });
      row.box = box;
      row.y0 = y;
      this.addChild(row);
      return row;
    });
    const ok = new PixelButton(L('Enviar reporte', 'Send report', 'Enviar relatório'), { w: 260, h: 52, size: 28, color: C.green, onClick: () => onSubmit([...this.sel]) });
    ok.position.set(690, y0 + h - 70);
    const close = new PixelButton(L('Cerrar', 'Close', 'Fechar'), { w: 150, h: 52, size: 28, onClick: () => onClose() });
    close.position.set(960, y0 + h - 70);
    this.addChild(ok, close);
    this.onClose = onClose;
    this.draw();
  }

  draw() {
    this.boxes.forEach((r, i) => {
      r.box.clear().roundRect(195, r.y0 + 10, 36, 36, 6).fill(0x0a0a0a).stroke({ width: 2, color: 0xffffff });
      if (this.sel.has(i)) r.box.moveTo(203, r.y0 + 28).lineTo(211, r.y0 + 37).lineTo(225, r.y0 + 17).stroke({ width: 5, color: C.green });
    });
  }

  key(e) {
    if (e.key === 'Escape') this.onClose();
    return true;
  }
}

// ════════════════════════ Switch de red ════════════════════════
export class PatchPanel extends Container {
  constructor({ ports, onConfirm, onClose }) {
    super();
    this.unplugged = new Set();
    this.addChild(blocker(0.75));
    const win = rpgWindow(1100, 560);
    win.position.set(90, 70);
    this.addChild(win);
    this.addChild(ptxt(L('SWITCH PRINCIPAL · SW-CORE-01', 'CORE SWITCH · SW-CORE-01', 'SWITCH PRINCIPAL · SW-CORE-01'), { size: 36, color: SEK.green, x: 130, y: 90 }));
    this.addChild(ptxt(L('Pasa el mouse sobre un puerto para ver su MAC y tráfico. Clic para desconectar.', 'Hover over a port to see its MAC and traffic. Click to unplug it.', 'Passe o mouse sobre uma porta para ver o MAC e o tráfego. Clique para desconectar.'), { size: 26, color: 0xa3a3a3, x: 130, y: 134 }));
    this.addChild(new Graphics().roundRect(130, 180, 1020, 230, 10).fill(0x1b1e26).stroke({ width: 3, color: 0x5d6472 }));
    this.info = ptxt('', { size: 32, color: 0x9fffc8, x: 150, y: 430 });
    this.addChild(new Graphics().roundRect(130, 422, 1020, 50, 6).fill(0x0a0a0a), this.info);
    const colors = [0xff3b5c, 0xffc83d, 0x2bff88, 0x00e5ff, 0xa66bff, 0xff8a3d, 0xff5cc8, 0xe6e9ee];
    this.ports = ports.map((pt, i) => {
      const x = 184 + i * 122;
      const port = new Container();
      const led = new Graphics();
      const cable = new Graphics().rect(x + 16, 220, 28, 60).fill(colors[i]).rect(x + 22, 220, 16, 150).fill(colors[i]);
      port.addChild(new Graphics().rect(x, 270, 60, 50).fill(0x0a0a0a).stroke({ width: 2, color: 0x8e95a3 }), cable, led);
      port.addChild(ptxt(String(i + 1).padStart(2, '0'), { size: 30, anchor: 0.5, x: x + 30, y: 348 }));
      port.eventMode = 'static';
      port.cursor = 'pointer';
      port.hitArea = new Rectangle(x - 10, 200, 80, 180);
      const show = () => (this.info.text = L(`Puerto ${String(i + 1).padStart(2, '0')} · MAC ${pt.mac} · tráfico ${pt.mbps} Mb/s${pt.mbps > 80 ? '  ⚠ ALTO' : ''}`, `Port ${String(i + 1).padStart(2, '0')} · MAC ${pt.mac} · traffic ${pt.mbps} Mb/s${pt.mbps > 80 ? '  ⚠ HIGH' : ''}`, `Porta ${String(i + 1).padStart(2, '0')} · MAC ${pt.mac} · tráfego ${pt.mbps} Mb/s${pt.mbps > 80 ? '  ⚠ ALTO' : ''}`));
      port.on('pointerover', show);
      port.on('pointertap', () => {
        sfx.block();
        this.unplugged.has(i) ? this.unplugged.delete(i) : this.unplugged.add(i);
        show();
        this.draw();
      });
      Object.assign(port, { cable, led, x0: x, pt });
      this.addChild(port);
      return port;
    });
    const ok = new PixelButton(L('Confirmar aislamiento', 'Confirm isolation', 'Confirmar isolamento'), { w: 340, h: 56, size: 30, color: C.green, onClick: () => onConfirm([...this.unplugged].map((i) => i + 1).sort((a, b) => a - b)) });
    ok.position.set(560, 548);
    const close = new PixelButton(L('Cerrar', 'Close', 'Fechar'), { w: 160, h: 56, size: 30, onClick: () => onClose() });
    close.position.set(930, 548);
    this.addChild(ok, close);
    this.onClose = onClose;
    this.time = 0;
    this.info.text = L('Selecciona un puerto...', 'Select a port...', 'Selecione uma porta...');
    this.draw();
  }

  draw() {
    this.ports.forEach((p, i) => {
      p.cable.visible = !this.unplugged.has(i);
      p.led.clear().circle(p.x0 + 30, 260, 6).fill(this.unplugged.has(i) || !p.pt.mbps ? 0x5d6472 : 0x2bff88);
    });
  }

  update(dt) {
    this.time += dt;
    this.ports.forEach((p, i) => {
      if (this.unplugged.has(i) || !p.pt.mbps) return;
      const speed = p.pt.mbps > 80 ? 30 : 8;
      p.led.alpha = Math.sin(this.time * speed + i * 1.7) > 0 ? 1 : 0.35;
    });
  }

  key(e) {
    if (e.key === 'Escape') this.onClose();
    return true;
  }
}

// ════════════════════════ Terminal de respaldos ════════════════════════
export class BackupTerminal extends Container {
  constructor({ backups, onRestore, onClose }) {
    super();
    this.verified = new Set();
    this.backups = backups;
    this.addChild(blocker(0.75));
    this.addChild(new Graphics().roundRect(70, 60, 1140, 600, 10).fill(0x050c08).stroke({ width: 3, color: 0x2bff88 }));
    const g = (s, o) => txt(s, { font: PIXEL, size: 30, color: 0x2bff88, ...o });
    this.addChild(g(L('backup-admin@BACKUP-SRV:~$ ./restaurar.sh', 'backup-admin@BACKUP-SRV:~$ ./restore.sh', 'backup-admin@BACKUP-SRV:~$ ./restaurar.sh'), { x: 100, y: 80 }));
    this.addChild(g(L('Verifica la integridad (hash) de un respaldo ANTES de restaurarlo.', 'Verify the integrity (hash) of a backup BEFORE restoring it.', 'Verifique a integridade (hash) de um backup ANTES de restaurá-lo.'), { x: 100, y: 120, color: 0x9fffc8 }));
    this.rows = backups.map((b, i) => {
      const y = 176 + i * 104;
      const row = new Container();
      row.addChild(new Graphics().rect(100, y, 1080, 92).fill({ color: 0x2bff88, alpha: 0.06 }).stroke({ width: 1, color: 0x2bff88, alpha: 0.5 }));
      row.addChild(g(`[${i + 1}] ${b.name}`, { x: 120, y: y + 6 }), g(b.info, { size: 26, color: 0x9fffc8, x: 120, y: y + 38 }));
      row.status = g(L('estado: sin verificar', 'status: not verified', 'status: não verificado'), { size: 26, color: 0x6d8a78, x: 120, y: y + 62 });
      row.addChild(row.status);
      const v = new PixelButton(L('Verificar', 'Verify', 'Verificar'), { w: 170, h: 44, size: 26, color: 0xd4d4d4, onClick: () => this.verify(i) });
      v.position.set(800, y + 24);
      const r = new PixelButton(L('Restaurar', 'Restore', 'Restaurar'), { w: 170, h: 44, size: 26, color: 0x2bff88, onClick: () => onRestore(i, this.verified.has(i)) });
      r.position.set(990, y + 24);
      row.addChild(v, r);
      this.addChild(row);
      return row;
    });
    const close = new PixelButton(L('Cerrar', 'Close', 'Fechar'), { w: 160, h: 48, size: 28, color: 0x2bff88, onClick: () => onClose() });
    close.position.set(1020, 72);
    this.addChild(close);
    this.onClose = onClose;
  }

  verify(i) {
    sfx.click();
    this.verified.add(i);
    const ok = this.backups[i].hash.startsWith('OK');
    this.rows[i].status.text = L(`estado: ${this.backups[i].hash}`, `status: ${this.backups[i].hash}`, `status: ${this.backups[i].hash}`);
    this.rows[i].status.style.fill = ok ? 0x2bff88 : 0xff6b80;
  }

  key(e) {
    if (e.key === 'Escape') this.onClose();
    return true;
  }
}

// ════════════════════════ Descifrador César ════════════════════════
const caesar = (s, k) => s.replace(/[A-Z]/g, (ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + k + 260) % 26) + 65));

export class CipherBoard extends Container {
  constructor({ words, onClose }) {
    super();
    this.words = words;
    this.shift = 0;
    this.onClose = onClose;
    this.addChild(blocker(0.75));
    this.addChild(new Graphics().rect(90, 50, 1100, 600).fill(0x8e95a3).rect(106, 66, 1068, 568).fill(0xffffff));
    this.addChild(txt(L('COMBINACIÓN DE LA CAJA FUERTE (cifrada)', 'SAFE COMBINATION (encrypted)', 'COMBINAÇÃO DO COFRE (cifrada)'), { font: PIXEL, size: 40, color: 0x2c64d8, anchor: [0.5, 0], x: W / 2, y: 84 }));
    this.addChild(txt(words.join('  ·  '), { font: PIXEL, size: 64, color: 0xd11f3a, anchor: [0.5, 0], x: W / 2, y: 140 }));
    this.addChild(txt(L('Descifrador: desplaza las letras hasta que el mensaje tenga sentido', 'Decoder: shift the letters until the message makes sense', 'Decifrador: desloque as letras até a mensagem fazer sentido'), { font: PIXEL, size: 28, color: 0x6d7482, anchor: [0.5, 0], x: W / 2, y: 236 }));
    this.strip = new Container();
    this.addChild(this.strip);
    const minus = new PixelButton('−', { w: 70, h: 60, size: 44, color: 0x2c64d8, onClick: () => this.move(-1) });
    minus.position.set(W / 2 - 250, 400);
    const plus = new PixelButton('+', { w: 70, h: 60, size: 44, color: 0x2c64d8, onClick: () => this.move(1) });
    plus.position.set(W / 2 + 180, 400);
    this.shiftTxt = txt('', { font: PIXEL, size: 40, color: INK, anchor: 0.5, x: W / 2, y: 430 });
    this.addChild(minus, plus, this.shiftTxt);
    this.result = txt('', { font: PIXEL, size: 68, color: 0x1f7a3c, anchor: [0.5, 0], x: W / 2, y: 490 });
    this.addChild(this.result);
    this.addChild(txt(L('← → para desplazar · Esc para cerrar', '← → to shift · Esc to close', '← → para deslocar · Esc para fechar'), { font: PIXEL, size: 24, color: 0x9aa0ab, anchor: [0, 0.5], x: 130, y: 606 }));
    const close = new PixelButton(L('Cerrar', 'Close', 'Fechar'), { w: 150, h: 44, size: 26, color: 0x2c64d8, onClick: () => this.onClose() });
    close.position.set(1010, 584);
    this.addChild(close);
    this.refresh();
  }

  move(d) {
    this.shift = (this.shift + d + 26) % 26;
    sfx.click();
    this.refresh();
  }

  refresh() {
    clear(this.strip);
    for (let k = 0; k < 26; k++) {
      const x = 170 + k * 36;
      this.strip.addChild(txt(String.fromCharCode(65 + k), { font: PIXEL, size: 30, color: 0xd11f3a, anchor: 0.5, x, y: 296 }));
      this.strip.addChild(txt(String.fromCharCode(((k - this.shift + 26) % 26) + 65), { font: PIXEL, size: 30, color: 0x1f7a3c, anchor: 0.5, x, y: 340 }));
    }
    this.shiftTxt.text = L(`Retroceder: ${this.shift}`, `Shift back: ${this.shift}`, `Recuar: ${this.shift}`);
    this.result.text = this.words.map((w) => caesar(w, -this.shift)).join('  ·  ');
  }

  key(e) {
    if (e.key === 'ArrowLeft') this.move(-1);
    else if (e.key === 'ArrowRight') this.move(1);
    else if (e.key === 'Escape' || e.key === 'Enter') this.onClose();
    return true;
  }
}

// ════════════════════════ Videollamada (deepfake) ════════════════════════
/** Pantalla grande con el "gerente general" animado. Queda debajo de los diálogos. */
export class VideoCall extends Container {
  constructor() {
    super();
    this.time = 0;
    this.nextBlink = 6; // un deepfake casi no parpadea
    this.addChild(blocker(0.6));
    // Ventana de la app de videollamadas
    const X = 190;
    const Y = 26;
    const win = new Graphics().roundRect(X, Y, 900, 484, 12).fill(0x0f1114).stroke({ width: 2, color: 0x2a2e36 });
    win.rect(X, Y + 12, 900, 30).fill(0x16191e).roundRect(X, Y, 900, 30, 12).fill(0x16191e);
    this.addChild(win);
    this.addChild(ptxt('SEK Meet', { size: 24, color: SEK.green, x: X + 18, y: Y + 6, spacing: 1 }));
    this.addChild(ptxt(L('Llamada urgente · Gerencia', 'Urgent call · Management', 'Chamada urgente · Gerência'), { size: 22, color: 0xa3a3a3, x: X + 120, y: Y + 8 }));
    this.clock = ptxt('00:00', { size: 22, color: 0xa3a3a3, anchor: [1, 0], x: X + 880, y: Y + 8 });
    this.addChild(this.clock);
    // Video: fondo, busto con ojos/boca animados y artefactos
    this.video = new Container();
    this.video.position.set(X + 10, Y + 40);
    const mask = new Graphics().rect(0, 0, 880, 380).fill(0xffffff);
    this.video.addChild(mask);
    this.video.mask = mask;
    const bg = new Sprite(callBgTex());
    bg.scale.set(4);
    this.video.addChild(bg);
    this.head = new Container();
    this.head.position.set(440 - 144, 380 - 280 + 12);
    const bust = new Sprite(carlosTex());
    this.eyes = new Sprite(carlosEyes()[0]);
    this.mouth = new Sprite(carlosMouth()[0]);
    for (const s of [bust, this.eyes, this.mouth]) s.scale.set(4);
    // "máscara" desplazada: los bordes de la cara del deepfake a veces no calzan
    this.ghostR = new Sprite(carlosTex());
    this.ghostC = new Sprite(carlosTex());
    for (const [g, tint] of [[this.ghostR, 0xff3060], [this.ghostC, 0x30e0ff]]) {
      g.scale.set(4);
      g.tint = tint;
      g.alpha = 0;
      g.blendMode = 'add';
    }
    this.head.addChild(this.ghostR, this.ghostC, bust, this.eyes, this.mouth);
    this.video.addChild(this.head);
    this.blocks = new Graphics(); // compresión en bloques
    this.video.addChild(this.blocks);
    this.scan = new Graphics();
    for (let y = 0; y < 380; y += 4) this.scan.rect(0, y, 880, 1).fill({ color: 0x000000, alpha: 0.12 });
    this.video.addChild(this.scan);
    this.addChild(this.video);
    // Nombre del participante y barras de audio
    this.addChild(new Graphics().roundRect(X + 22, Y + 372, 420, 38, 6).fill({ color: 0x000000, alpha: 0.6 }));
    this.addChild(ptxt(L('Carlos Méndez · Gerente General', 'Carlos Méndez · General Manager', 'Carlos Méndez · Gerente Geral'), { size: 26, x: X + 62, y: Y + 377 }));
    this.bars = new Graphics();
    this.bars.position.set(X + 34, Y + 380);
    this.addChild(this.bars);
    // Conexión inestable
    this.net = ptxt(L('● conexión inestable', '● unstable connection', '● conexão instável'), { size: 24, color: 0xffc83d, anchor: [1, 0], x: X + 872, y: Y + 50 });
    this.addChild(new Graphics().roundRect(X + 660, Y + 46, 222, 32, 6).fill({ color: 0x000000, alpha: 0.55 }), this.net);
    // Cámara propia (Joaquín)
    const self = new Container();
    self.position.set(X + 716, Y + 290);
    const sv = new Sprite(selfViewTex());
    sv.scale.set(4);
    self.addChild(new Graphics().roundRect(-3, -3, 166, 102, 6).fill(0x2a2e36), sv, new Graphics().rect(0, 76, 160, 20).fill({ color: 0x000000, alpha: 0.55 }));
    self.addChild(ptxt(L('Joaquín (tú)', 'Joaquín (you)', 'Joaquín (você)'), { size: 20, x: 8, y: 76 }));
    this.addChild(self);
    // Barra de controles
    const bar = new Graphics();
    const by = Y + 450;
    for (const [dx, col] of [[-120, 0x2a2e36], [-60, 0x2a2e36], [0, 0x2a2e36], [70, 0xd11f3a]]) bar.circle(640 + dx, by, 20).fill(col);
    bar.rect(640 - 126, by - 8, 12, 14).fill(0xd4d4d4).rect(640 - 123, by + 7, 6, 4).fill(0xd4d4d4); // micrófono
    bar.rect(640 - 70, by - 7, 16, 14).fill(0xd4d4d4).poly([640 - 54, by - 3, 640 - 46, by - 8, 640 - 46, by + 8, 640 - 54, by + 3]).fill(0xd4d4d4); // cámara
    bar.rect(640 - 9, by - 8, 18, 13).stroke({ width: 2, color: 0xd4d4d4 }).rect(640 - 2, by + 5, 4, 4).fill(0xd4d4d4); // compartir
    bar.roundRect(640 + 58, by - 4, 24, 8, 3).fill(0xffffff); // colgar
    this.addChild(bar);
    this.talking = true;
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    const s = Math.floor(t);
    this.clock.text = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    // leve vaivén de la cabeza
    this.head.x = 440 - 144 + Math.round(Math.sin(t * 0.7) * 2) * 4;
    this.head.y = 380 - 280 + 12 + Math.round(Math.sin(t * 0.45) * 1) * 4;
    // boca (a veces desfasada de la voz) y parpadeo muy escaso
    const speaking = this.talking && Math.sin(t * 1.3) > -0.6;
    this.mouth.texture = carlosMouth()[speaking ? Math.floor(t * 9 + Math.sin(t * 3) * 2) % 3 : 0];
    this.nextBlink -= dt;
    this.eyes.texture = carlosEyes()[this.nextBlink < 0.12 && this.nextBlink > 0 ? 1 : 0];
    if (this.nextBlink <= 0) this.nextBlink = 5 + Math.random() * 5;
    // barras de audio
    const b = this.bars.clear();
    for (let k = 0; k < 4; k++) {
      const h = speaking ? 4 + Math.abs(Math.sin(t * 12 + k * 1.7)) * 16 : 3;
      b.rect(k * 5, 22 - h, 3, h).fill(SEK.green);
    }
    // artefactos del deepfake: la "máscara" se corre, desfase de color y bloques de compresión
    const glitch = Math.random() < 0.07;
    const off = glitch ? (Math.random() < 0.5 ? -8 : 8) : 0;
    this.eyes.x = this.mouth.x = off * 0.5;
    this.ghostR.alpha = glitch ? 0.5 : 0.12;
    this.ghostC.alpha = glitch ? 0.5 : 0.12;
    this.ghostR.x = glitch ? -10 : -3;
    this.ghostC.x = glitch ? 10 : 3;
    const bl = this.blocks.clear();
    if (glitch) {
      for (let k = 0; k < 6; k++) {
        const bx = this.head.x + 90 + Math.floor(Math.random() * 12) * 8;
        const byy = this.head.y + 20 + Math.floor(Math.random() * 16) * 8;
        bl.rect(bx, byy, 16 + Math.random() * 24, 8 + Math.random() * 16).fill({ color: [0xe3ad86, 0xa9adb3, 0x7a2f2f, 0x34485e][k % 4], alpha: 0.85 });
      }
      bl.rect(0, 40 + Math.random() * 300, 880, 3 + Math.random() * 8).fill({ color: 0xff00ff, alpha: 0.25 });
    }
    this.net.alpha = 0.55 + Math.sin(t * 6) * 0.45;
  }

  /** Efecto de desconexión al descubrir el engaño. */
  async disconnect() {
    this.talking = false;
    for (let k = 0; k < 14; k++) {
      const bl = this.blocks.clear();
      for (let n = 0; n < 8; n++) bl.rect(0, Math.random() * 380, 880, 4 + Math.random() * 30).fill({ color: [0xff00ff, 0x00ffff, 0xffffff, 0x000000][n % 4], alpha: 0.6 });
      this.head.x += (Math.random() - 0.5) * 30;
      this.ghostR.alpha = this.ghostC.alpha = 0.7;
      await new Promise((r) => setTimeout(r, 70));
    }
    this.head.visible = false;
    this.blocks.clear().rect(0, 0, 880, 380).fill(0x050608);
    this.video.addChild(ptxt(L('Carlos Méndez abandonó la llamada', 'Carlos Méndez left the call', 'Carlos Méndez saiu da chamada'), { size: 30, color: 0xa3a3a3, anchor: 0.5, x: 440, y: 190 }));
    this.net.text = L('● LLAMADA FINALIZADA', '● CALL ENDED', '● CHAMADA ENCERRADA');
    this.net.style.fill = C.red;
    this.update = () => {};
  }

  key() {
    return false;
  }
}

// ════════════════════════ Informe al SOC ════════════════════════
export class ReportForm extends Container {
  constructor({ fields, onSubmit, onClose }) {
    super();
    this.fields = fields;
    this.values = fields.map(() => 0);
    this.addChild(blocker(0.75));
    const win = rpgWindow(1160, 640);
    win.position.set(60, 40);
    this.addChild(win);
    this.addChild(ptxt(L('INFORME DE INCIDENTE PARA EL SOC', 'INCIDENT REPORT FOR THE SOC', 'RELATÓRIO DE INCIDENTE PARA O SOC'), { size: 40, color: SEK.green, x: 100, y: 60 }));
    this.addChild(ptxt(L('Usa ◀ ▶ para elegir la opción correcta de cada campo.', 'Use ◀ ▶ to choose the correct option for each field.', 'Use ◀ ▶ para escolher a opção correta de cada campo.'), { size: 26, color: 0xa3a3a3, x: 100, y: 104 }));
    this.rows = fields.map((f, i) => {
      const y = 150 + i * 92;
      const row = new Container();
      row.addChild(ptxt(f.label.toUpperCase(), { size: 26, color: 0xd4d4d4, x: 100, y }));
      row.addChild(new Graphics().roundRect(100, y + 30, 1080, 54, 6).fill(0x0a0a0a).stroke({ width: 2, color: 0x5d6472 }));
      row.value = ptxt('', { size: 28, x: 180, y: y + 42, wrap: 920 });
      const l = new PixelButton('◀', { w: 56, h: 46, size: 28, onClick: () => this.cycle(i, -1) });
      l.position.set(108, y + 34);
      const r = new PixelButton('▶', { w: 56, h: 46, size: 28, onClick: () => this.cycle(i, 1) });
      r.position.set(1116, y + 34);
      row.addChild(row.value, l, r);
      this.addChild(row);
      return row;
    });
    const ok = new PixelButton(L('Enviar al SOC', 'Send to SOC', 'Enviar ao SOC'), { w: 260, h: 52, size: 28, color: C.green, onClick: () => onSubmit([...this.values]) });
    ok.position.set(740, 614);
    const close = new PixelButton(L('Cerrar', 'Close', 'Fechar'), { w: 160, h: 52, size: 28, onClick: () => onClose() });
    close.position.set(1020, 614);
    this.addChild(ok, close);
    this.onClose = onClose;
    this.refresh();
  }

  cycle(i, d) {
    const n = this.fields[i].options.length;
    this.values[i] = (this.values[i] + d + n) % n;
    sfx.click();
    this.refresh();
  }

  mark(wrong) {
    this.rows.forEach((r, i) => (r.value.style.fill = wrong.includes(i) ? C.red : 0xffffff));
  }

  refresh() {
    this.rows.forEach((r, i) => {
      r.value.text = this.fields[i].options[this.values[i]];
      r.value.style.fill = 0xffffff;
    });
  }

  key(e) {
    if (e.key === 'Escape') this.onClose();
    return true;
  }
}
