import { makeTex, makeFrames, rng } from './pixel.js';

// ════════════════════════════════════════════════════════════════════
//  Ilustraciones pixel para primeros planos: la foto del cumpleaños de
//  Pedro y la videollamada del (falso) gerente general.
//  Se dibujan pequeñas y se escalan ×3 o ×4 con píxeles nítidos.
// ════════════════════════════════════════════════════════════════════

const INK = '#1a1418';

// Dígitos 3×5 para las velas
const DIGITS = {
  1: ['.X.', 'XX.', '.X.', '.X.', 'XXX'],
  4: ['X.X', 'X.X', 'XXX', '..X', '..X'],
};

/** Foto del cumpleaños de Pedro (160×112). Las velas del pastel forman "14". */
export const birthdayPhotoTex = () =>
  makeTex('photo:bday', 160, 112, (P, ctx) => {
    // pared cálida con luz de ventana
    const g = ctx.createLinearGradient(0, 0, 0, 112);
    g.addColorStop(0, '#f4dcb8');
    g.addColorStop(1, '#e7c395');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 160, 112);
    P('rgba(255,255,255,0.18)', 108, 0, 30, 70);
    // guirnalda de banderines
    const flags = ['#ff5c8a', '#ffd23f', '#4fc3f7', '#7ee081', '#b388ff'];
    for (let k = 0; k < 11; k++) {
      const x = 4 + k * 15;
      const y = 6 + Math.round(Math.sin(k * 0.9) * 2) + (k % 2);
      P('#8b6b4b', x - 2, y - 1, 16, 1);
      for (let r = 0; r < 7; r++) P(flags[k % flags.length], x + r / 2, y + r, 10 - r, 1);
    }
    // letrero "FELIZ CUMPLE"
    P('#fff6e6', 38, 15, 84, 13);
    P('#d9b98f', 38, 27, 84, 1);
    // (el texto del letrero se escribe encima en el primer plano)
    // globos
    for (const [x, y, c, d] of [[18, 36, '#ff5c8a', '#c2185b'], [30, 30, '#4fc3f7', '#0288d1'], [138, 34, '#ffd23f', '#f9a825'], [148, 42, '#7ee081', '#2e9e4f']]) {
      P.ell(d, x, y, 7, 9, INK);
      P.ell(c, x - 1, y - 1, 6, 8);
      P('rgba(255,255,255,0.7)', x - 4, y - 5, 2, 3);
      P(INK, x, y + 9, 1, 2);
      for (let s = 0; s < 22; s++) P('#8b6b4b', x + Math.round(Math.sin(s * 0.5) * 1.5), y + 11 + s, 1, 1);
    }
    // Pedro (busto) con gorro de fiesta
    const cx = 80;
    P(INK, cx - 26, 78, 52, 34);
    P('#5b8fd9', cx - 25, 79, 50, 33); // camisa
    P('#7aa8ea', cx - 25, 79, 50, 3);
    P('#4574b8', cx - 3, 82, 6, 30);
    P('#ffffff', cx - 8, 78, 6, 6);
    P('#ffffff', cx + 2, 78, 6, 6);
    P(INK, cx - 5, 70, 10, 10); // cuello
    P('#e7ae84', cx - 4, 70, 8, 10);
    P.ell('#f2c49c', cx, 58, 17, 19, INK); // cara
    P('#e7ae84', cx + 9, 50, 7, 24);
    P.ell('#f2c49c', cx - 17, 60, 3, 5, INK); // orejas
    P.ell('#f2c49c', cx + 17, 60, 3, 5, INK);
    // pelo corto castaño
    P(INK, cx - 17, 38, 34, 12);
    P('#4a2e1c', cx - 16, 39, 32, 10);
    P('#6b4429', cx - 12, 40, 14, 3);
    P('#4a2e1c', cx - 17, 44, 4, 12);
    P('#4a2e1c', cx + 13, 44, 4, 12);
    // ojos felices, cejas, mejillas y gran sonrisa
    P(INK, cx - 10, 55, 6, 2);
    P(INK, cx + 4, 55, 6, 2);
    P(INK, cx - 11, 54, 2, 1);
    P(INK, cx + 9, 54, 2, 1);
    P('#4a2e1c', cx - 11, 50, 7, 2);
    P('#4a2e1c', cx + 4, 50, 7, 2);
    P('rgba(255,110,110,0.45)', cx - 14, 60, 5, 3);
    P('rgba(255,110,110,0.45)', cx + 9, 60, 5, 3);
    P(INK, cx - 8, 64, 16, 2);
    P('#b23a48', cx - 7, 66, 14, 4);
    P('#ffffff', cx - 5, 66, 10, 2);
    P(INK, cx - 7, 70, 14, 1);
    // gorro cónico a rayas con pompón
    for (let r = 0; r < 20; r++) {
      const w = Math.round(2 + r * 0.9);
      P(r % 6 < 3 ? '#ff5c8a' : '#ffd23f', cx + 3 - w / 2 + Math.round(r * 0.25), 20 + r, w, 1);
    }
    P(INK, cx - 8, 39, 20, 1);
    P.ell('#ffffff', cx + 3, 19, 3, 3, INK);
    // mesa y pastel con velas "1" y "4"
    P('#b07a4a', 0, 96, 160, 16);
    P('#c98f5a', 0, 96, 160, 2);
    P(INK, 102, 80, 42, 20);
    P('#fff3e0', 103, 81, 40, 18);
    P('#ff9ec1', 103, 81, 40, 5);
    for (let x = 105; x < 142; x += 6) P('#ff9ec1', x, 86, 3, 3);
    P('#ffd23f', 103, 92, 40, 2);
    P('#e8d6c2', 100, 99, 46, 2); // plato
    for (const [dx, d] of [[112, '1'], [126, '4']]) {
      DIGITS[d].forEach((row, y) => [...row].forEach((ch, x) => ch === 'X' && P('#4fc3f7', dx + x * 2, 64 + y * 3, 2, 3)));
      P('#ffd23f', dx + 1, 57, 3, 5); // llama
      P('#ff8a00', dx + 2, 59, 1, 3);
      P('rgba(255,210,63,0.35)', dx - 2, 54, 9, 10);
    }
    // regalo a la izquierda
    P(INK, 14, 80, 26, 20);
    P('#7ee081', 15, 81, 24, 18);
    P('#ff5c8a', 25, 81, 4, 18);
    P('#ff5c8a', 15, 88, 24, 4);
    P('#ff5c8a', 21, 75, 6, 6);
    P('#ff5c8a', 29, 75, 6, 6);
    // confeti
    const r = rng(314);
    for (let k = 0; k < 60; k++) P(flags[k % flags.length], Math.floor(r() * 160), Math.floor(r() * 96), 2, 1 + (k % 2));
  });

/** Fondo de la videollamada: la "oficina" del falso gerente (220×95). */
export const callBgTex = () =>
  makeTex('call:bg', 220, 95, (P, ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 95);
    g.addColorStop(0, '#34485e');
    g.addColorStop(1, '#263647');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 220, 95);
    // ventanal con ciudad
    P('#1a2330', 12, 8, 62, 50);
    P('#6f9fcf', 14, 10, 58, 46);
    P('#9cc3e6', 14, 10, 58, 14);
    const r = rng(21);
    for (let x = 14; x < 72; x += 7) {
      const h = 10 + Math.floor(r() * 22);
      P('#4a6f95', x, 56 - h, 6, h);
      for (let y = 58 - h; y < 54; y += 4) if (r() > 0.5) P('#d7e8f7', x + 2, y, 2, 2);
    }
    P('#1a2330', 42, 10, 2, 46);
    P('#1a2330', 14, 32, 58, 2);
    // estantería con libros
    P('#3a2a20', 150, 6, 56, 60);
    for (let row = 0; row < 3; row++) {
      P('#2a1d16', 152, 24 + row * 20, 52, 2);
      let x = 153;
      while (x < 202) {
        const w = 3 + Math.floor(r() * 3);
        P(['#b3182f', '#2f6db3', '#e0a030', '#3e9e5c', '#8a5bb8', '#d8d0c0'][Math.floor(r() * 6)], x, 10 + row * 20, w, 14);
        x += w + 1;
      }
    }
    // planta y lámpara
    P('#2a1d16', 118, 62, 12, 14);
    for (const [x, y] of [[120, 50], [114, 56], [128, 54], [124, 46]]) P.ell('#3e8e5a', x, y, 5, 3);
    P('#fff0c4', 88, 14, 14, 8);
    P('#c9b27a', 94, 22, 2, 12);
    P('rgba(255,240,196,0.12)', 80, 20, 30, 40);
    // escritorio al frente
    P('#1d242e', 0, 82, 220, 13);
    P('#2a3441', 0, 82, 220, 2);
  });

/** Busto del "gerente general" (72×70). La boca y los ojos se animan aparte. */
export const carlosTex = () =>
  makeTex('call:carlos', 72, 70, (P) => {
    const cx = 36;
    // traje, camisa y corbata
    P(INK, cx - 30, 48, 60, 22);
    P('#262c38', cx - 29, 49, 58, 21);
    P('#353d4d', cx - 29, 49, 58, 2);
    P('#f4f6f9', cx - 8, 48, 16, 22);
    P('#1f2530', cx - 12, 50, 5, 20);
    P('#1f2530', cx + 7, 50, 5, 20);
    P('#b3182f', cx - 3, 52, 6, 18);
    P('#d62d45', cx - 2, 52, 2, 18);
    P('#8e1325', cx - 3, 50, 6, 3);
    // cuello
    P(INK, cx - 7, 40, 14, 10);
    P('#cf9670', cx - 6, 40, 12, 10);
    // cabeza
    P.ell('#e3ad86', cx, 26, 16, 18, INK);
    P('#d39a73', cx + 8, 16, 7, 22);
    P.ell('#e3ad86', cx - 16, 27, 3, 5, INK);
    P.ell('#e3ad86', cx + 16, 27, 3, 5, INK);
    // pelo canoso peinado hacia atrás
    P(INK, cx - 16, 7, 32, 9);
    P('#a9adb3', cx - 15, 8, 30, 7);
    P('#c8ccd1', cx - 11, 8, 16, 2);
    P('#a9adb3', cx - 16, 12, 4, 10);
    P('#a9adb3', cx + 12, 12, 4, 10);
    // cejas y nariz
    P('#8d9197', cx - 12, 19, 8, 2);
    P('#8d9197', cx + 4, 19, 8, 2);
    P('#c98f6a', cx - 1, 25, 3, 8);
    P('#b57d5b', cx - 3, 32, 6, 1);
    // barba corta
    P('rgba(120,110,105,0.35)', cx - 12, 34, 24, 8);
  });

/** Ojos (abiertos / cerrados) sobre la cara de Carlos. */
export const carlosEyes = () =>
  makeFrames('call:eyes', 72, 70, 2, (P, i) => {
    const cx = 36;
    for (const dx of [-8, 8]) {
      if (i) P('#8a5a44', cx + dx - 4, 24, 8, 1);
      else {
        P('#ffffff', cx + dx - 4, 22, 8, 4);
        P('#3b2a20', cx + dx - 1, 22, 3, 4);
        P('#ffffff', cx + dx, 22, 1, 1);
      }
    }
  });

/** Boca: cerrada, entreabierta y abierta. */
export const carlosMouth = () =>
  makeFrames('call:mouth', 72, 70, 3, (P, i) => {
    const cx = 36;
    const h = [1, 3, 5][i];
    P('#7a2f2f', cx - 5, 37, 10, h);
    if (i) P('#f4f6f9', cx - 4, 37, 8, 1);
    P('#b0675a', cx - 6, 36, 12, 1);
  });

/** Miniatura de Joaquín en la cámara propia (40×24). */
export const selfViewTex = () =>
  makeTex('call:self', 40, 24, (P) => {
    P('#20262f', 0, 0, 40, 24);
    P('#2d3642', 0, 0, 40, 8);
    P.ell('#e0b08a', 20, 11, 6, 7, INK);
    P('#3b2a20', 14, 3, 12, 4);
    P('#2a2f3a', 10, 18, 20, 6);
    P('#ffffff', 18, 18, 4, 6);
    P('#1b1e26', 15, 10, 4, 2);
    P('#1b1e26', 21, 10, 4, 2);
  });
