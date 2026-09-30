import { Graphics } from 'pixi.js';

export const ITEM_COLORS = { usb: 0xd11f3a, phone: 0x9ec9ff, card: 0x00e77c, envelope: 0xe8dcc0, paper: 0xf7f5ee };

/** Icono pixel de un objeto del inventario, centrado en (cx, cy) y escalado por s. */
export function itemIcon(id, cx = 0, cy = 0, s = 1) {
  const g = new Graphics();
  const c = ITEM_COLORS[id] ?? 0xffffff;
  if (id === 'usb') g.roundRect(-14, -6, 22, 12, 2).fill(c).rect(8, -4, 7, 8).fill(0xc9ced6).rect(-10, -2, 10, 3).fill(0xffffff);
  if (id === 'phone') g.roundRect(-9, -15, 18, 30, 3).fill(0x111318).rect(-6, -11, 12, 20).fill(0x0f3d27).rect(-4, -8, 8, 3).fill(0x64ff7c);
  if (id === 'card') g.roundRect(-15, -10, 30, 20, 3).fill(0xffffff).rect(-15, -10, 30, 6).fill(c).rect(-11, 0, 8, 7).fill(0x9aa0ab);
  if (id === 'envelope') g.rect(-16, -10, 32, 20).fill(c).poly([-16, -10, 0, 2, 16, -10]).fill(0xd9caa6).circle(0, 2, 4).fill(0xb3182f);
  if (id === 'paper') g.rect(-11, -13, 22, 26).fill(c).rect(-7, -7, 14, 2).fill(0x9aa0ab).rect(-7, -2, 10, 2).fill(0x9aa0ab).rect(-7, 3, 12, 2).fill(0x9aa0ab);
  g.scale.set(s);
  g.position.set(cx, cy);
  return g;
}
