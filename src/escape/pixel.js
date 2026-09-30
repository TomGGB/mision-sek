import { Texture, CanvasSource } from 'pixi.js';
import { SEK_REMAP } from './palette.js';

// Utilidades de pixel art de alta resolución (48 px por tile, estilo RPG Maker MZ).
const cache = new Map();

/** Crea (y cachea) una textura dibujando con un "pincel" de rectángulos enteros. */
export function makeTex(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const P = pen(ctx);
  draw(P, ctx);
  const t = new Texture({ source: new CanvasSource({ resource: canvas, scaleMode: 'nearest' }) });
  cache.set(key, t);
  return t;
}

/** Varias texturas (cuadros de animación) generadas con la misma función. */
export function makeFrames(key, w, h, n, draw) {
  return Array.from({ length: n }, (_, i) => makeTex(`${key}#${i}`, w, h, (P, ctx) => draw(P, i, ctx)));
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pen(ctx) {
  const P = (c, x, y, w = 1, h = 1) => {
    ctx.fillStyle = SEK_REMAP[c] ?? c; // paleta SEK
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  /** Rectángulo con bisel: luz arriba/izquierda, sombra abajo/derecha y contorno opcional. */
  P.box = (x, y, w, h, base, light, dark, outline) => {
    if (outline) P(outline, x - 1, y - 1, w + 2, h + 2);
    P(base, x, y, w, h);
    if (light) {
      P(light, x, y, w, 2);
      P(light, x, y, 2, h);
    }
    if (dark) {
      P(dark, x, y + h - 2, w, 2);
      P(dark, x + w - 2, y, 2, h);
    }
  };
  /** Rectángulo con esquinas redondeadas de 1 px. */
  P.round = (c, x, y, w, h) => {
    P(c, x + 1, y, w - 2, h);
    P(c, x, y + 1, w, h - 2);
  };
  /** Motas deterministas para dar textura. */
  P.noise = (x, y, w, h, colors, n, seed = 1) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) P(colors[Math.floor(r() * colors.length)], x + Math.floor(r() * w), y + Math.floor(r() * h));
  };
  /** Elipse rellena (con contorno opcional de 1 px). */
  P.ell = (c, cx, cy, rx, ry, outline) => {
    const row = (col, rrx, rry) => {
      for (let dy = -rry; dy <= rry; dy++) {
        const hw = Math.round(rrx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (rry * rry + 0.01))));
        if (hw > 0) P(col, cx - hw, cy + dy, hw * 2, 1);
      }
    };
    if (outline) row(outline, rx + 1, ry + 1);
    row(c, rx, ry);
  };
  P.clear = (x, y, w = 1, h = 1) => ctx.clearRect(x, y, w, h);
  return P;
}
