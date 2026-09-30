import { makeTex } from './pixel.js';

// Logo de SEK en pixel art, rasterizado desde la geometría del SVG oficial (viewBox del isotipo: 34x26):
// arco (anillo exterior r=16.875, interior r=12.01) + esfera (r=5.76) + base (x 5.74–28.01, y 21.13–26).
const CX = 16.875;
const CY = 16.643;

export function inLogo(x, y) {
  const d = Math.hypot(x - CX, y - CY);
  if (y <= 21.125 && d <= 16.875 && d >= 12.01) return true; // arco
  if (d <= 5.76) return true; // esfera
  return x >= 5.74 && x <= 28.01 && y >= 21.125 && y <= 26; // base
}

/** Celdas (x, y) del logo en una cuadrícula de `cell` unidades del SVG. */
export function logoCells(cell = 1) {
  const out = [];
  for (let y = 0; y < 26; y += cell) for (let x = 0; x < 34; x += cell) if (inLogo(x + cell / 2, y + cell / 2)) out.push([x / cell, y / cell]);
  return out;
}

/** Isotipo pixel art (1 px = `cell` unidades) con sombreado y brillo. */
export function logoTex(px = 1, cell = 1, color = '#00e77c', edge = '#64ff7c') {
  const w = Math.ceil(34 / cell);
  const h = Math.ceil(26 / cell);
  return makeTex(`sekLogo${px}:${cell}:${color}:${edge}`, w * px, h * px, (P) => {
    for (const [x, y] of logoCells(cell)) {
      const top = !inLogo((x + 0.5) * cell, (y - 0.5) * cell);
      P(top ? edge : color, x * px, y * px, px, px);
    }
  });
}

// Letras pixel 5x7 para la marca
const GLYPHS = {
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
};

export function pixelWord(P, str, x, y, s, color, shadow) {
  [...str].forEach((ch, i) =>
    GLYPHS[ch].forEach((row, r) =>
      [...row].forEach((b, c) => {
        if (b !== '1') return;
        if (shadow) P(shadow, x + i * 6 * s + c * s + s, y + r * s + s, s, s);
        P(color, x + i * 6 * s + c * s, y + r * s, s, s);
      })
    )
  );
}

/** Logotipo completo (isotipo + "SEK") en pixel art. */
export function lockupTex(s = 2) {
  const g = Math.max(1, Math.round((s * 18) / 7)); // escala de las letras (≈ 70% del alto del isotipo)
  return makeTex('sekLockup' + s, 38 * s + 18 * g, 26 * s, (P) => {
    for (const [x, y] of logoCells(1)) P(!inLogo(x + 0.5, y - 0.5) ? '#64ff7c' : '#00e77c', x * s, y * s, s, s);
    pixelWord(P, 'SEK', 38 * s, 26 * s - 7 * g - s, g, '#fafafa');
  });
}
