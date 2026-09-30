import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { W, H, C, SEK } from '../theme.js';
import { tween, ease } from '../tween.js';
import { sfx, tone, noise } from '../sfx.js';
import { L } from '../i18n.js';
import { makeTex } from './pixel.js';
import { logoCells } from './logo.js';
import { rpgWindow, ptxt, blocker, PixelButton } from './ui.js';

// ════════════════════════════════════════════════════════════════════
//  Switch principal SW-CORE-01: panel frontal en pixel art con 8 puertos
//  RJ45, cables que cuelgan y se balancean, paquetes de datos que viajan,
//  LEDs de enlace/actividad y animación al desconectar o reconectar.
// ════════════════════════════════════════════════════════════════════

const S = 2; // escala del pixel art
const PANEL = { x: 140, y: 150 }; // posición en pantalla del chasis
const TW = 500; // ancho de la textura del chasis (px nativos)
const TH = 92;
const PORT_X0 = 150; // primer puerto (px nativos)
const PORT_DX = 40;
const PORT_Y = 44;
const CABLE_COLORS = [0xff3b5c, 0xffc83d, 0x2bff88, 0x00e5ff, 0xa66bff, 0xff8a3d, 0xff5cc8, 0xe6e9ee];
const pad2 = (n) => String(n).padStart(2, '0');

/** Chasis del switch (sin LEDs ni cables: esos se animan encima). */
const chassisTex = () =>
  makeTex('sw:chassis', TW, TH, (P) => {
    // cuerpo metálico
    P('#08090b', 0, 0, TW, TH);
    P('#2b2f36', 1, 1, TW - 2, TH - 2);
    P('#3a3f47', 1, 1, TW - 2, 2);
    P('#353a42', 1, 3, TW - 2, 1);
    P('#1c1f24', 1, TH - 4, TW - 2, 3);
    // orejas del rack con tornillos
    for (const ex of [0, TW - 22]) {
      P('#23262c', ex + 1, 1, 21, TH - 2);
      P('#31353c', ex + 1, 1, 21, 2);
      P('#08090b', ex + (ex ? 0 : 21), 1, 1, TH - 2);
      for (const sy of [14, TH - 22]) {
        P('#0e0f11', ex + 6, sy, 10, 8);
        P('#15171a', ex + 7, sy + 1, 8, 6);
        P('#4a5058', ex + 7, sy + 1, 8, 1);
        P('#6b727c', ex + 10, sy + 2, 2, 4);
      }
    }
    // placa de marca
    P('#101216', 30, 12, 92, TH - 24);
    P('#1a1d22', 31, 13, 90, 2);
    for (const [x, y] of logoCells(1)) P('#00e77c', 38 + x, 20 + y, 1, 1);
    // rejilla de ventilación
    for (let y = 16; y < TH - 16; y += 5) P('#15171a', 460, y, 14, 3);
    // bahía de puertos
    P('#15171a', PORT_X0 - 10, 22, 8 * PORT_DX + 12, 58);
    P('#0d0e10', PORT_X0 - 10, 22, 8 * PORT_DX + 12, 2);
    P('#262a31', PORT_X0 - 10, 78, 8 * PORT_DX + 12, 2);
    for (let i = 0; i < 8; i++) {
      const x = PORT_X0 + i * PORT_DX;
      // marco del conector RJ45
      P('#0a0b0d', x, PORT_Y, 32, 26);
      P('#3a3f47', x + 1, PORT_Y + 1, 30, 1);
      P('#050506', x + 3, PORT_Y + 3, 26, 17);
      P('#050506', x + 11, PORT_Y + 20, 10, 4); // muesca de la traba
      for (let k = 0; k < 8; k++) P('#c9a24a', x + 5 + k * 3, PORT_Y + 4, 1, 4); // pines dorados
      // bases de los LEDs
      P('#0a0b0d', x + 2, PORT_Y - 7, 7, 4);
      P('#0a0b0d', x + 23, PORT_Y - 7, 7, 4);
    }
    // LEDs de estado del equipo (bases)
    for (let k = 0; k < 3; k++) P('#0a0b0d', 128, 22 + k * 16, 6, 5);
  });

/** Conector RJ45 del cable (vista frontal, bota translúcida del color del cable). */
function drawPlug(g, x, y, color, s = S) {
  const r = (px, py, w, h, c, a = 1) => g.rect(x + px * s, y + py * s, w * s, h * s).fill({ color: c, alpha: a });
  r(-1, -1, 28, 20, 0x08090b);
  r(0, 0, 26, 18, 0xdfe6ea, 0.92); // cuerpo transparente
  r(2, 2, 22, 4, 0xffffff, 0.35);
  for (let k = 0; k < 8; k++) r(3 + k * 3, 1, 1, 4, 0xc9a24a); // contactos
  r(9, 14, 8, 6, 0xb9c2c8); // traba
  r(-2, 18, 30, 12, color); // bota del cable
  r(-2, 18, 30, 2, 0xffffff, 0.25);
  r(-2, 28, 30, 2, 0x000000, 0.25);
}

export class PatchPanel extends Container {
  constructor({ ports, onConfirm, onClose }) {
    super();
    this.portsData = ports;
    this.onConfirm = onConfirm;
    this.onClose = onClose;
    this.unplugged = new Set();
    this.focus = 0;
    this.hover = -1;
    this.time = 0;
    this.addChild(blocker(0.78));
    const win = rpgWindow(1100, 560);
    win.position.set(90, 70);
    this.addChild(win);
    this.addChild(ptxt(L('SWITCH PRINCIPAL · SW-CORE-01', 'CORE SWITCH · SW-CORE-01', 'SWITCH PRINCIPAL · SW-CORE-01'), { size: 34, color: SEK.green, x: 130, y: 88, spacing: 2 }));
    this.addChild(ptxt(L('Revisa cada puerto (MAC y tráfico) y desconecta solo los equipos infectados.', 'Check each port (MAC and traffic) and unplug only the infected machines.', 'Verifique cada porta (MAC e tráfego) e desconecte só as máquinas infectadas.'), { size: 24, color: 0xa3a3a3, x: 130, y: 124 }));

    // chasis
    this.chassis = new Sprite(chassisTex());
    this.chassis.scale.set(S);
    this.chassis.position.set(PANEL.x, PANEL.y);
    this.addChild(this.chassis);
    this.addChild(ptxt('SEK', { size: 22, color: SEK.text, x: PANEL.x + 80 * S, y: PANEL.y + 20 * S, spacing: 2 }));
    this.addChild(ptxt('SW-CORE-01', { size: 16, color: 0x8a8f98, x: PANEL.x + 34 * S, y: PANEL.y + 52 * S, spacing: 1 }));
    ['PWR', 'SYS', 'FAN'].forEach((t, k) => this.addChild(ptxt(t, { size: 14, color: 0x8a8f98, anchor: [1, 0.5], x: PANEL.x + 126 * S, y: PANEL.y + (24 + k * 16) * S })));
    // números de puerto sobre el chasis
    for (let i = 0; i < 8; i++) this.addChild(ptxt(pad2(i + 1), { size: 18, color: 0xc9ced6, anchor: 0.5, x: this.portX(i) + 16 * S, y: PANEL.y + 30 * S }));

    // capas animadas: cables (detrás de los conectores), LEDs y resaltados
    this.cables = new Graphics();
    this.plugs = new Graphics();
    this.leds = new Graphics();
    this.focusG = new Graphics();
    // canaleta donde entran los cables (tapa sus extremos)
    const duct = new Graphics().rect(150, 378, 980, 22).fill(0x0b0c0e).rect(152, 380, 976, 18).fill(0x23262c).rect(152, 380, 976, 3).fill(0x3a3f47);
    for (let x = 170; x < 1120; x += 34) duct.rect(x, 386, 20, 6).fill(0x121418);
    this.addChild(this.cables, duct, this.plugs, this.leds, this.focusG);

    // estado animado de cada puerto (0 = enchufado, 1 = desconectado)
    this.state = ports.map((pt, i) => ({ pull: 0, target: 0, sway: Math.random() * 6, hist: Array.from({ length: 24 }, () => pt.mbps), packets: [] }));

    // zonas de clic por puerto
    ports.forEach((pt, i) => {
      const hit = new Container();
      hit.eventMode = 'static';
      hit.cursor = 'pointer';
      hit.hitArea = new Rectangle(this.portX(i) - 6, PANEL.y + 30, 32 * S + 12, 230);
      hit.on('pointerover', () => {
        this.hover = i;
        this.focus = i;
        sfx.hover();
        this.refreshInfo();
      });
      hit.on('pointerout', () => this.hover === i && (this.hover = -1));
      hit.on('pointertap', () => {
        this.focus = i;
        this.toggle(i);
      });
      this.addChild(hit);
    });

    // tarjeta de información del puerto
    this.card = new Container();
    this.cardBg = new Graphics();
    this.cardTitle = ptxt('', { size: 26, color: SEK.green, x: 16, y: 10, spacing: 1 });
    this.cardMac = ptxt('', { size: 24, color: SEK.text, x: 16, y: 40 });
    this.cardTraffic = ptxt('', { size: 22, color: 0xa3a3a3, x: 16, y: 68 });
    this.spark = new Graphics();
    this.card.addChild(this.cardBg, this.cardTitle, this.cardMac, this.cardTraffic, this.spark);
    this.card.position.set(130, 404);
    this.addChild(this.card);

    // estado de la selección
    this.summary = ptxt('', { size: 24, color: 0xa3a3a3, x: 130, y: 530 });
    this.addChild(this.summary);
    this.addChild(ptxt(L('←→ elegir puerto · Espacio desconectar · Enter confirmar', '←→ pick port · Space unplug · Enter confirm', '←→ escolher porta · Espaço desconectar · Enter confirmar'), { size: 20, color: 0x6a6a6a, x: 130, y: 590 }));
    const ok = new PixelButton(L('Confirmar aislamiento', 'Confirm isolation', 'Confirmar isolamento'), { w: 320, h: 56, size: 28, primary: true, onClick: () => this.confirm() });
    ok.position.set(640, 556);
    const close = new PixelButton(L('Cerrar', 'Close', 'Fechar'), { w: 160, h: 56, size: 28, onClick: () => this.onClose() });
    close.position.set(990, 556);
    this.addChild(ok, close);
    this.refreshInfo();
  }

  portX(i) {
    return PANEL.x + (PORT_X0 + i * PORT_DX) * S;
  }

  /** Desconecta o reconecta un puerto (con animación del conector). */
  toggle(i) {
    const st = this.state[i];
    if (this.unplugged.has(i)) {
      this.unplugged.delete(i);
      st.target = 0;
      tone(300, 0.05, 'square', 0.03, 200);
      setTimeout(() => !this.destroyed && (sfx.click(), noise(0.04, 0.05, 'highpass', 3000)), 160);
    } else {
      this.unplugged.add(i);
      st.target = 1;
      st.packets = [];
      noise(0.06, 0.06, 'highpass', 2500);
      tone(420, 0.08, 'square', 0.03, -250);
      this.shakeT = 0.12;
    }
    this.refreshInfo();
  }

  confirm() {
    sfx.click();
    this.onConfirm([...this.unplugged].map((i) => i + 1).sort((a, b) => a - b));
  }

  refreshInfo() {
    const i = this.hover >= 0 ? this.hover : this.focus;
    const pt = this.portsData[i];
    const off = this.unplugged.has(i);
    const high = pt.mbps > 80;
    this.cardTitle.text = L(`PUERTO ${pad2(i + 1)}`, `PORT ${pad2(i + 1)}`, `PORTA ${pad2(i + 1)}`) + (off ? L('  ·  DESCONECTADO', '  ·  UNPLUGGED', '  ·  DESCONECTADA') : '');
    this.cardTitle.style.fill = off ? 0xf87171 : SEK.green;
    this.cardMac.text = `MAC ${pt.mac}`;
    this.cardTraffic.text = off
      ? L('Sin tráfico: el cable está desconectado.', 'No traffic: the cable is unplugged.', 'Sem tráfego: o cabo está desconectado.')
      : L(`Tráfico: ${pt.mbps} Mb/s${high ? '  ⚠ ALTO' : ''}`, `Traffic: ${pt.mbps} Mb/s${high ? '  ⚠ HIGH' : ''}`, `Tráfego: ${pt.mbps} Mb/s${high ? '  ⚠ ALTO' : ''}`);
    this.cardTraffic.style.fill = high && !off ? 0xffc83d : 0xa3a3a3;
    this.cardBg.clear().roundRect(0, 0, 1020, 104, 8).fill({ color: 0x0a0b0d, alpha: 0.95 }).stroke({ width: 2, color: off ? 0xf87171 : SEK.green, alpha: 0.5 });
    const list = [...this.unplugged].sort((a, b) => a - b).map((k) => pad2(k + 1));
    this.summary.text = list.length ? L(`Desconectados: ${list.join(' · ')}`, `Unplugged: ${list.join(' · ')}`, `Desconectadas: ${list.join(' · ')}`) : L('Ningún puerto desconectado todavía.', 'No ports unplugged yet.', 'Nenhuma porta desconectada ainda.');
    this.summary.style.fill = list.length ? 0xf87171 : 0xa3a3a3;
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    const cg = this.cables.clear();
    const pg = this.plugs.clear();
    const lg = this.leds.clear();
    // sacudida breve al desconectar
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      this.chassis.x = PANEL.x + (Math.random() - 0.5) * 3;
    } else this.chassis.x = PANEL.x;

    // LEDs del equipo: PWR fijo, SYS parpadeo lento, FAN pulso
    const sx = PANEL.x + 128 * S;
    lg.rect(sx, PANEL.y + 22 * S, 6 * S, 5 * S).fill(0x2bff88);
    lg.rect(sx, PANEL.y + 38 * S, 6 * S, 5 * S).fill(Math.sin(t * 2) > 0 ? 0x2bff88 : 0x0d4a2a);
    lg.rect(sx, PANEL.y + 54 * S, 6 * S, 5 * S).fill({ color: 0xffc83d, alpha: 0.5 + Math.sin(t * 5) * 0.4 });

    this.portsData.forEach((pt, i) => {
      const st = this.state[i];
      st.pull += (st.target - st.pull) * Math.min(1, dt * 9);
      const px = this.portX(i);
      const jackY = PANEL.y + PORT_Y * S;
      const color = CABLE_COLORS[i];
      const linked = pt.mbps > 0;
      // historial de tráfico (para el gráfico)
      if (Math.floor(t * 8) !== st.tick) {
        st.tick = Math.floor(t * 8);
        st.hist.push(this.unplugged.has(i) || !linked ? 0 : Math.max(0, pt.mbps + (Math.random() - 0.5) * pt.mbps * 0.35));
        st.hist.shift();
      }
      // cable: desde el conector baja en curva y se balancea (más suelto si está desconectado)
      const pull = st.pull;
      const plugX = px + 3 * S;
      const plugY = jackY + 1 * S + pull * 46;
      const sway = Math.sin(t * (1.1 + i * 0.13) + st.sway) * (3 + pull * 9);
      const x0 = plugX + 13 * S;
      const y0 = plugY + 30 * S;
      const x3 = x0 + (i - 3.5) * 10 + sway;
      const y3 = 392;
      const cx1 = x0 + sway * 0.3;
      const cy1 = y0 + 30 + pull * 20;
      const cx2 = x3 - (i - 3.5) * 14;
      const cy2 = y3 - 40;
      const bez = (u) => {
        const a = 1 - u;
        return [a * a * a * x0 + 3 * a * a * u * cx1 + 3 * a * u * u * cx2 + u * u * u * x3, a * a * a * y0 + 3 * a * a * u * cy1 + 3 * a * u * u * cy2 + u * u * u * y3];
      };
      if (linked || pull > 0.01) {
        cg.moveTo(x0, y0).bezierCurveTo(cx1, cy1, cx2, cy2, x3, y3).stroke({ width: 14, color: 0x08090b });
        cg.moveTo(x0, y0).bezierCurveTo(cx1, cy1, cx2, cy2, x3, y3).stroke({ width: 10, color });
        cg.moveTo(x0 - 2, y0).bezierCurveTo(cx1 - 2, cy1, cx2 - 2, cy2, x3 - 2, y3).stroke({ width: 2, color: 0xffffff, alpha: 0.25 });
        drawPlug(pg, plugX, plugY, color);
      }
      // paquetes de datos subiendo por el cable (densidad según el tráfico)
      if (linked && !this.unplugged.has(i) && pull < 0.2) {
        const rate = pt.mbps / 18;
        st.acc = (st.acc ?? 0) + dt * rate;
        while (st.acc > 1) {
          st.acc -= 1;
          st.packets.push({ u: 1, v: 0.35 + Math.random() * 0.25 + pt.mbps / 160 });
        }
        for (const pk of st.packets) pk.u -= dt * pk.v;
        st.packets = st.packets.filter((pk) => pk.u > 0.02);
        for (const pk of st.packets) {
          const [bx, by] = bez(pk.u);
          cg.rect(bx - 3, by - 3, 6, 6).fill({ color: 0xffffff, alpha: 0.85 }).rect(bx - 2, by - 2, 4, 4).fill(color);
        }
      }
      // LEDs del puerto: enlace (verde) y actividad (ámbar, parpadea según el tráfico)
      const on = linked && !this.unplugged.has(i) && pull < 0.5;
      const ledY = jackY - 7 * S;
      lg.rect(px + 2 * S, ledY, 7 * S, 4 * S).fill(on ? 0x2bff88 : 0x14301f);
      const blink = on && Math.sin(t * (4 + pt.mbps / 4) + i * 1.7) > 0.1 - pt.mbps / 200;
      lg.rect(px + 23 * S, ledY, 7 * S, 4 * S).fill(blink ? 0xffc83d : 0x3a3210);
      if (on) lg.rect(px + 2 * S - 2, ledY - 2, 7 * S + 4, 4 * S + 4).fill({ color: 0x2bff88, alpha: 0.12 });
      // puerto vacío: brillo tenue del hueco
      if (!linked) lg.rect(px + 3 * S, jackY + 3 * S, 26 * S, 17 * S).fill({ color: 0x000000, alpha: 0.2 });
    });

    // resaltado del puerto enfocado
    const fx = this.portX(this.focus);
    const a = 0.55 + Math.sin(t * 6) * 0.35;
    this.focusG.clear().roundRect(fx - 6, PANEL.y + 30, 32 * S + 12, 64 * S - 26, 6).stroke({ width: 3, color: this.unplugged.has(this.focus) ? 0xf87171 : SEK.lime, alpha: a });

    // gráfico de tráfico del puerto en la tarjeta
    const st = this.state[this.hover >= 0 ? this.hover : this.focus];
    const g = this.spark.clear();
    const gx = 700;
    const gy = 14;
    const gw = 300;
    const gh = 76;
    g.rect(gx, gy, gw, gh).fill(0x050607).stroke({ width: 1, color: 0x2a2e36 });
    for (let k = 1; k < 4; k++) g.rect(gx, gy + (gh * k) / 4, gw, 1).fill({ color: 0xffffff, alpha: 0.05 });
    const n = st.hist.length;
    st.hist.forEach((v, k) => {
      const h = Math.min(gh - 4, (v / 110) * gh);
      const col = v > 80 ? 0xffc83d : SEK.green;
      g.rect(gx + 4 + k * ((gw - 8) / n), gy + gh - 2 - h, (gw - 8) / n - 2, h).fill({ color: col, alpha: 0.35 + (k / n) * 0.65 });
    });
  }

  key(e) {
    const k = e.key;
    if (k === 'Escape') this.onClose();
    else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
      this.focus = (this.focus + 7) % 8;
      this.hover = -1;
      sfx.hover();
      this.refreshInfo();
    } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
      this.focus = (this.focus + 1) % 8;
      this.hover = -1;
      sfx.hover();
      this.refreshInfo();
    } else if ((k === ' ' || k === 'e' || k === 'E') && !e.repeat) this.toggle(this.focus);
    else if (k === 'Enter' && !e.repeat) this.confirm();
    return true;
  }
}
