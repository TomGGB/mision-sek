import { Container, Graphics, Rectangle } from 'pixi.js';
import { W, H, SEK, PIXEL } from '../theme.js';
import { txt } from '../ui.js';
import { sfx } from '../sfx.js';
import { rpgWindow, ptxt, blocker } from './ui.js';
import { itemIcon } from './icons.js';
import { ITEM_INFO } from './story.js';
import { L } from '../i18n.js';

const SLOTS = 8;
const clear = (c) => c.removeChildren().forEach((x) => x.destroy({ children: true }));

/**
 * Menú estilo Zelda (Tab / I): objetos obtenidos y diario de misiones.
 * quests: [{ id, title, desc, main, status: 'active' | 'done' | 'failed' }]
 */
export class InventoryMenu extends Container {
  constructor({ items, quests, stats, onClose }) {
    super();
    this.items = items;
    this.quests = quests;
    this.onClose = onClose;
    this.tab = 0;
    this.sel = 0;
    this.qsel = 0;
    this.time = 0;

    const bg = blocker(0.94);
    bg.clear().rect(0, 0, W, H).fill({ color: SEK.bg, alpha: 0.96 });
    for (let x = 0; x <= W; x += 48) bg.moveTo(x, 0).lineTo(x, H);
    for (let y = 0; y <= H; y += 48) bg.moveTo(0, y).lineTo(W, y);
    bg.stroke({ width: 1, color: 0xffffff, alpha: 0.03 });
    this.addChild(bg);

    this.tabs = L(['OBJETOS', 'MISIONES'], ['ITEMS', 'MISSIONS'], ['OBJETOS', 'MISSÕES']).map((t, i) => {
      const c = new Container();
      c.eventMode = 'static';
      c.cursor = 'pointer';
      c.hitArea = new Rectangle(0, 0, 230, 52);
      c.on('pointertap', () => this.setTab(i));
      c.position.set(W / 2 - 240 + i * 250, 30);
      c.bg = new Graphics();
      c.label = ptxt(t, { size: 32, anchor: 0.5, x: 115, y: 26, spacing: 4 });
      c.addChild(c.bg, c.label);
      this.addChild(c);
      return c;
    });
    // botón para cerrar con mouse o táctil
    const close = new Container();
    close.eventMode = 'static';
    close.cursor = 'pointer';
    close.hitArea = new Rectangle(0, 0, 150, 52);
    close.position.set(60, 30);
    const cbg = new Graphics();
    const drawClose = (on) => cbg.clear().rect(0, 0, 150, 52).fill(on ? 0x262626 : 0x171717).stroke({ width: 2, color: on ? SEK.green : 0x3a3a3a });
    drawClose(false);
    close.addChild(cbg, ptxt(L('< VOLVER', '< BACK', '< VOLTAR'), { size: 28, anchor: 0.5, x: 75, y: 26, spacing: 2 }));
    close.on('pointerover', () => drawClose(true)).on('pointerout', () => drawClose(false));
    close.on('pointertap', () => {
      sfx.menu();
      this.onClose();
    });
    this.addChild(close);
    this.addChild(ptxt(L('Tab: cambiar pestaña · Flechas: navegar · Esc / I: cerrar', 'Tab: switch tab · Arrows: navigate · Esc / I: close', 'Tab: trocar aba · Setas: navegar · Esc / I: fechar'), { size: 22, color: SEK.dim, anchor: [0.5, 0], x: W / 2, y: 92 }));

    this.body = new Container();
    this.addChild(this.body);

    const foot = new Graphics().rect(0, H - 56, W, 56).fill({ color: 0x111111, alpha: 0.95 }).rect(0, H - 56, W, 2).fill(SEK.green);
    this.addChild(foot);
    this.addChild(
      ptxt(L(`⏱ ${stats.time}     ✗ Errores: ${stats.errors}     ★ Buenas prácticas: ${stats.bonus}/${stats.bonusMax}     ◆ Misiones completadas: ${quests.filter((q) => q.status === 'done').length}`, `⏱ ${stats.time}     ✗ Mistakes: ${stats.errors}     ★ Good practices: ${stats.bonus}/${stats.bonusMax}     ◆ Missions completed: ${quests.filter((q) => q.status === 'done').length}`, `⏱ ${stats.time}     ✗ Erros: ${stats.errors}     ★ Boas práticas: ${stats.bonus}/${stats.bonusMax}     ◆ Missões concluídas: ${quests.filter((q) => q.status === 'done').length}`), {
        size: 28,
        color: SEK.text,
        anchor: [0.5, 0.5],
        x: W / 2,
        y: H - 28,
      })
    );
    this.render();
  }

  setTab(i) {
    if (this.tab === i) return;
    this.tab = i;
    sfx.menu();
    this.render();
  }

  render() {
    this.tabs.forEach((t, i) => {
      const on = i === this.tab;
      t.bg.clear().rect(0, 0, 230, 52).fill({ color: on ? SEK.green : 0x111111, alpha: on ? 1 : 0.9 });
      if (!on) t.bg.rect(1, 1, 228, 50).stroke({ width: 2, color: 0xffffff, alpha: 0.2 });
      t.label.style.fill = on ? SEK.deep : SEK.text;
    });
    clear(this.body);
    this.tab === 0 ? this.renderItems() : this.renderQuests();
  }

  renderItems() {
    const b = this.body;
    const panel = rpgWindow(600, 440);
    panel.position.set(60, 140);
    b.addChild(panel, ptxt(L('MOCHILA', 'BACKPACK', 'MOCHILA'), { size: 26, color: SEK.green, x: 88, y: 156, spacing: 3 }));
    this.slotGfx = [];
    for (let i = 0; i < SLOTS; i++) {
      const x = 88 + (i % 4) * 138;
      const y = 200 + Math.floor(i / 4) * 170;
      const slot = new Container();
      slot.position.set(x, y);
      const g = new Graphics();
      slot.addChild(g);
      const id = this.items[i];
      if (id) {
        slot.addChild(itemIcon(id, 62, 62, 3));
        slot.eventMode = 'static';
        slot.cursor = 'pointer';
        slot.hitArea = new Rectangle(0, 0, 124, 124);
        slot.on('pointertap', () => {
          this.sel = i;
          sfx.menu();
          this.render();
        });
      }
      this.slotGfx.push({ g, id });
      b.addChild(slot);
    }
    this.drawSlots();

    const info = rpgWindow(540, 440);
    info.position.set(690, 140);
    b.addChild(info);
    const id = this.items[this.sel];
    if (!id) {
      b.addChild(ptxt(this.items.length ? L('Selecciona un objeto.', 'Select an item.', 'Selecione um objeto.') : L('Tu mochila está vacía.\nExplora y revisa todo con E.', 'Your backpack is empty.\nExplore and check everything with E.', 'Sua mochila está vazia.\nExplore e examine tudo com E.'), { size: 32, color: SEK.dim, x: 720, y: 200, lineHeight: 34 }));
      return;
    }
    const [name, desc] = ITEM_INFO[id];
    const halo = new Graphics();
    for (let k = 6; k >= 1; k--) halo.circle(960, 290, k * 16).fill({ color: SEK.green, alpha: 0.04 });
    b.addChild(halo, itemIcon(id, 960, 290, 5));
    b.addChild(txt(name, { font: PIXEL, size: 46, color: SEK.text, anchor: [0.5, 0], x: 960, y: 390 }));
    b.addChild(ptxt(desc, { size: 28, color: 0xd4d4d4, x: 720, y: 450, wrap: 480, lineHeight: 30 }));
  }

  drawSlots() {
    if (this.tab !== 0 || !this.slotGfx) return;
    const pulse = 0.55 + Math.sin(this.time * 6) * 0.45;
    this.slotGfx.forEach(({ g, id }, i) => {
      g.clear().rect(0, 0, 124, 124).fill({ color: id ? 0x1a1a1a : 0x0e0e0e, alpha: 1 });
      if (i === this.sel) {
        g.rect(-4, -4, 132, 132).stroke({ width: 3, color: SEK.green, alpha: pulse });
        g.rect(0, 0, 124, 124).fill({ color: SEK.green, alpha: 0.08 });
      } else g.rect(1, 1, 122, 122).stroke({ width: 2, color: 0xffffff, alpha: id ? 0.22 : 0.08 });
    });
  }

  renderQuests() {
    const b = this.body;
    const panel = rpgWindow(600, 480);
    panel.position.set(60, 130);
    b.addChild(panel);
    const rows = [];
    let y = 146;
    const section = (title, list) => {
      b.addChild(ptxt(title, { size: 24, color: SEK.green, x: 88, y, spacing: 3 }));
      y += 32;
      if (!list.length) {
        b.addChild(ptxt(L('— por descubrir —', '— to be discovered —', '— a descobrir —'), { size: 24, color: 0x5a5a5a, x: 100, y }));
        y += 32;
      }
      for (const q of list) {
        rows.push({ q, y });
        y += 36;
      }
      y += 10;
    };
    section(L('◆ PRINCIPALES', '◆ MAIN', '◆ PRINCIPAIS'), this.quests.filter((q) => q.main));
    section(L('◇ SECUNDARIAS', '◇ SIDE', '◇ SECUNDÁRIAS'), this.quests.filter((q) => !q.main));
    this.qsel = Math.min(this.qsel, Math.max(0, rows.length - 1));
    rows.forEach(({ q, y: ry }, i) => {
      const icon = q.status === 'done' ? '✓' : q.status === 'failed' ? '✗' : q.main ? '◆' : '◇';
      const col = q.status === 'done' ? SEK.lime : q.status === 'failed' ? 0xf87171 : SEK.text;
      if (i === this.qsel) b.addChild(new Graphics().rect(76, ry - 2, 568, 34).fill({ color: SEK.green, alpha: 0.16 }).rect(76, ry - 2, 4, 34).fill(SEK.green));
      b.addChild(ptxt(`${icon}  ${q.title}`, { size: 28, color: col, x: 96, y: ry }));
      const hit = new Graphics().rect(76, ry - 2, 568, 34).fill({ color: 0, alpha: 0.001 });
      hit.eventMode = 'static';
      hit.cursor = 'pointer';
      hit.on('pointertap', () => {
        this.qsel = i;
        sfx.menu();
        this.render();
      });
      b.addChild(hit);
    });
    this.rowCount = rows.length;

    const info = rpgWindow(540, 480);
    info.position.set(690, 130);
    b.addChild(info);
    const q = rows[this.qsel]?.q;
    if (!q) {
      b.addChild(ptxt(L('Aún no descubres ninguna misión.\nHabla con la gente y explora.', 'You have not found any missions yet.\nTalk to people and explore.', 'Você ainda não encontrou nenhuma missão.\nConverse com as pessoas e explore.'), { size: 30, color: SEK.dim, x: 720, y: 180, lineHeight: 32 }));
      return;
    }
    b.addChild(ptxt(q.main ? L('MISIÓN PRINCIPAL', 'MAIN MISSION', 'MISSÃO PRINCIPAL') : L('MISIÓN SECUNDARIA', 'SIDE MISSION', 'MISSÃO SECUNDÁRIA'), { size: 22, color: SEK.green, x: 720, y: 156, spacing: 3 }));
    b.addChild(txt(q.title, { font: PIXEL, size: 42, color: SEK.text, x: 720, y: 186, wrap: 490, lineHeight: 40 }));
    const desc = ptxt(q.desc, { size: 30, color: 0xd4d4d4, x: 720, y: 290, wrap: 480, lineHeight: 32 });
    b.addChild(desc);
    // sub-tareas de la misión principal, marcadas a medida que se cumplen
    let sy = 290 + desc.height + 18;
    for (const st of q.stepList ?? []) {
      if (sy > 530) break;
      const box = new Graphics().rect(722, sy + 7, 14, 14).stroke({ width: 2, color: st.done ? SEK.lime : 0x8a8a8a });
      if (st.done) box.moveTo(725, sy + 14).lineTo(729, sy + 18).lineTo(735, sy + 9).stroke({ width: 2, color: SEK.lime });
      const t = ptxt(st.label, { size: 26, color: st.done ? 0x6f8f7a : SEK.text, x: 746, y: sy, wrap: 450 });
      b.addChild(box, t);
      sy += t.height + 4;
    }
    const st = { active: [L('EN CURSO', 'IN PROGRESS', 'EM ANDAMENTO'), SEK.green], done: [L('COMPLETADA', 'COMPLETED', 'CONCLUÍDA'), SEK.lime], failed: [L('RESUELTA CON ERRORES', 'SOLVED WITH ERRORS', 'RESOLVIDA COM ERROS'), 0xf87171] }[q.status];
    b.addChild(new Graphics().rect(720, 560, 280, 36).fill({ color: st[1], alpha: 0.15 }).rect(720, 560, 4, 36).fill(st[1]));
    b.addChild(ptxt(st[0], { size: 26, color: st[1], x: 736, y: 564, spacing: 2 }));
  }

  update(dt) {
    this.time += dt;
    this.drawSlots();
  }

  key(e) {
    const k = e.key;
    if (k === 'Escape' || k === 'i' || k === 'I') {
      sfx.menu();
      this.onClose();
    } else if (k === 'Tab') this.setTab(1 - this.tab);
    else if (this.tab === 0) {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4, a: -1, d: 1, w: -4, s: 4 }[k];
      if (d) {
        this.sel = (this.sel + d + SLOTS) % SLOTS;
        sfx.hover();
        this.render();
      }
    } else {
      const d = { ArrowUp: -1, ArrowDown: 1, w: -1, s: 1 }[k];
      if (d && this.rowCount) {
        this.qsel = (this.qsel + d + this.rowCount) % this.rowCount;
        sfx.hover();
        this.render();
      }
    }
    return true;
  }
}
