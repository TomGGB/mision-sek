import { makeTex } from './pixel.js';

/**
 * Personajes chibi de 48x48 (estilo RPG Maker MZ), dibujados por código con formas redondeadas.
 * 4 direcciones × 3 cuadros: [paso A, quieto, paso B].
 */
const OUT = '#2b1f27';

/** Oscurece un color (para contornos internos suaves entre piezas del mismo personaje). */
function shade(c, k = 0.68) {
  if (!c || c[0] !== '#') return OUT;
  const n = parseInt(c.slice(1), 16);
  const ch = (v, t) => Math.max(0, Math.min(255, Math.round(v * k + t)));
  const r = ch((n >> 16) & 255, 6);
  const g = ch((n >> 8) & 255, 0);
  const b = ch(n & 255, 10);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

/**
 * Contorno exterior único: pinta de OUT los píxeles transparentes que tocan la silueta.
 * Así el personaje se ve como una sola pieza, sin "costuras" negras entre pelo, cara y ropa.
 */
function silhouetteOutline(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 140;
  const edge = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) edge.push((y * w + x) * 4);
  for (const i of edge) {
    d[i] = 0x2b;
    d[i + 1] = 0x1f;
    d[i + 2] = 0x27;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

export const LOOKS = {
  agent: {
    hair: '#6b4128', hairDark: '#462a19', hairLight: '#94613d', skin: '#f7d2ae', skinDark: '#e0ad86',
    top: '#1d1d1d', topDark: '#0e0e0e', topLight: '#303030', shirt: '#eef3fa', pants: '#26282c', pantsDark: '#17181b',
    shoes: '#20202a', eyes: '#3d2b5c', badge: true, long: true, tie: '#00e77c', badgeColor: '#00e77c',
  },
  camila: {
    hair: '#231e2c', hairDark: '#120f18', hairLight: '#463f58', skin: '#e3ae80', skinDark: '#c48b5f',
    top: '#d4467d', topDark: '#a3305c', topLight: '#ef76a3', shirt: '#fde6ee', pants: '#394058', pantsDark: '#262a3c',
    shoes: '#4a2c1c', eyes: '#2b1f27', long: true, bun: true,
  },
  luis: {
    hair: '#1d1a24', hairDark: '#0f0d14', hairLight: '#3a3547', skin: '#c68642', skinDark: '#a56d33',
    top: '#2b3a55', topDark: '#1c2639', topLight: '#3d5178', shirt: '#cfe0f5', pants: '#1f2533', pantsDark: '#141821',
    shoes: '#111111', eyes: '#2b1f27', tie: '#141821', cap: '#2b3a55', capDark: '#1c2639', capBadge: '#ffc83d', mustache: true,
  },
  marco: {
    hair: '#6b4128', hairDark: '#462a19', hairLight: '#94613d', skin: '#f1c9a0', skinDark: '#d9a57a',
    top: '#e0702a', topDark: '#b3561c', topLight: '#f58e4a', shirt: '#f2e2c9', pants: '#c9601f', pantsDark: '#9e4a16',
    shoes: '#3b2417', eyes: '#2b1f27', cap: '#e0702a', capDark: '#b3561c', badge: true, badgeColor: '#d11f3a', straps: '#8a3d10',
  },
  joaquin: {
    hair: '#a9aeb8', hairDark: '#7d828d', hairLight: '#d0d4db', skin: '#efc7a1', skinDark: '#d4a47c',
    top: '#3a3f4c', topDark: '#272b35', topLight: '#525868', shirt: '#f5f7fa', pants: '#2b2f3a', pantsDark: '#1d2028',
    shoes: '#111111', eyes: '#2b1f27', tie: '#2c64d8', glasses: true, beard: '#8d929c',
  },
  // Cameo: Pablo Videla, hacker ético
  pablo: {
    hair: '#231915', hairDark: '#120c0a', hairLight: '#44332a', skin: '#e6b995', skinDark: '#c99471',
    top: '#1f1f1f', topDark: '#111111', topLight: '#333333', shirt: '#1f1f1f', pants: '#2c3547', pantsDark: '#1c2230',
    shoes: '#1a1a1a', eyes: '#2b1f27', glasses: true, beard: '#4a3024', fullBeard: true,
    shortHair: true, tee: true, lanyard: '#3a78d8',
  },
  paz: {
    hair: '#e9ecf1', hairDark: '#b9bec8', hairLight: '#ffffff', skin: '#e3ae80', skinDark: '#c48b5f',
    top: '#1b1e26', topDark: '#101217', topLight: '#2f333e', shirt: '#00b8d4', pants: '#1b1e26', pantsDark: '#101217',
    shoes: '#111111', eyes: '#2b1f27', long: true, glasses: true, badge: true,
  },
};

function drawChar(P, L, dir, frame) {
  const step = frame === 0 ? -1 : frame === 2 ? 1 : 0;
  const side = dir === 'left' || dir === 'right';
  const flip = dir === 'left';

  // Primitivas con espejo para la vista izquierda
  const R = (c, x, y, w = 1, h = 1) => P(c, flip ? 48 - x - w : x, y, w, h);
  const E = (c, cx, cy, rx, ry) => {
    for (let dy = -ry; dy <= ry; dy++) {
      const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.01))));
      if (hw > 0) R(c, cx - hw, cy + dy, hw * 2, 1);
    }
  };
  const EO = (c, cx, cy, rx, ry) => {
    E(shade(c), cx, cy, rx + 1, ry + 1);
    E(c, cx, cy, rx, ry);
  };
  const RB = (c, x, y, w, h) => {
    // rectángulo redondeado con un contorno suave de su propio color
    const o = shade(c);
    R(o, x, y - 1, w, h + 2);
    R(o, x - 1, y, w + 2, h);
    R(c, x, y, w, h);
  };

  // ── Piernas y zapatos ──
  const ly = 38;
  if (!side) {
    const a = step === -1 ? 1 : step === 1 ? -1 : 0;
    for (const [x, off] of [[18, a], [25, -a]]) {
      RB(L.pants, x, ly, 5, 5 + off);
      R(L.pantsDark, x + 4, ly, 1, 5 + off);
      EO(L.shoes, x + 2, ly + 6 + off, 3, 1);
    }
  } else {
    const a = step * 3;
    RB(L.pantsDark, 21 - a, ly, 5, 6);
    EO(L.shoes, 24 - a, ly + 7, 3, 1);
    RB(L.pants, 21 + a, ly, 5, 6);
    EO(L.shoes, 24 + a, ly + 7, 3, 1);
  }

  // ── Brazo trasero (vista lateral) ──
  const sw = step * 2;
  if (side) {
    RB(L.topDark, 20 + sw, 27, 5, 9);
    EO(L.skinDark, 22 + sw, 37, 2, 2);
  }

  // ── Torso ──
  RB(L.top, 15, 26, 18, 13);
  R(L.topLight, 16, 26, 16, 2);
  R(L.topDark, 15, 37, 18, 2);
  if (dir === 'down' && L.tee) {
    R(L.topDark, 20, 26, 8, 1); // cuello redondo
    if (L.lanyard) {
      R(L.lanyard, 19, 26, 2, 3);
      R(L.lanyard, 27, 26, 2, 3);
      R(L.lanyard, 20, 29, 2, 2);
      R(L.lanyard, 26, 29, 2, 2);
      R(L.lanyard, 22, 31, 4, 1);
      RB('#f2f6fb', 22, 32, 4, 5);
      R(L.lanyard, 22, 32, 4, 1);
    }
  } else if (dir === 'down') {
    R(L.shirt, 22, 26, 4, 5);
    R(L.shirt, 23, 31, 2, 2);
    R(L.topDark, 21, 27, 1, 10);
    R(L.topDark, 26, 27, 1, 10);
    if (L.tie) R(L.tie, 23, 29, 2, 5); // corbata
    if (L.badge) {
      R('#9aa4bf', 18, 26, 1, 5);
      RB('#f2f6fb', 17, 31, 4, 5);
      R(L.badgeColor ?? '#00b8d4', 17, 31, 4, 2);
    }
    if (L.straps) {
      R(L.straps, 17, 26, 2, 12);
      R(L.straps, 29, 26, 2, 12);
    }
  } else if (dir === 'up') {
    R(L.topDark, 23, 28, 2, 9);
  } else {
    R(L.topDark, 17, 27, 2, 11);
  }

  // ── Brazos delanteros ──
  if (!side) {
    for (const [x, s] of [[11, sw], [33, -sw]]) {
      RB(L.top, x, 27 + s, 4, 9);
      R(L.topDark, x < 24 ? x : x + 3, 27 + s, 1, 9);
      EO(L.skin, x + 2, 37 + s, 2, 2);
    }
  } else {
    RB(L.top, 25 - sw, 27, 5, 9);
    R(L.topLight, 25 - sw, 27, 5, 1);
    EO(L.skin, 27 - sw, 37, 2, 2);
  }

  // ── Cabeza ──
  const cy = 15;
  if (L.long && dir === 'down') {
    // pelo largo: mechones a ambos lados de la cara
    RB(L.hairDark, 9, cy, 5, 13);
    RB(L.hairDark, 34, cy, 5, 13);
  } else if (L.long && side) {
    RB(L.hairDark, 11, cy + 2, 8, 12);
  }
  if (L.bun) {
    EO(L.hair, side ? 17 : 24, cy - 11, 5, 4);
    R(L.hairLight, side ? 15 : 22, cy - 13, 3, 1);
  }
  EO(L.skin, 24, cy + 1, 12, 11);
  E(L.skinDark, 24, cy + 7, 10, 3);
  E(L.skin, 24, cy + 5, 11, 4);

  if (dir === 'down') {
    // casquete + flequillo (deja la cara despejada)
    E(shade(L.hair), 24, cy - 5, 14, 8);
    E(L.hair, 24, cy - 5, 13, 7);
    R(L.hair, 11, cy - 4, 3, 12); // mechones laterales
    R(L.hair, 34, cy - 4, 3, 12);
    R(shade(L.hair), 10, cy - 3, 1, 11);
    R(shade(L.hair), 37, cy - 3, 1, 11);
    for (const [x, w, h] of [[13, 5, 3], [18, 4, 2], [22, 5, 4], [27, 4, 2], [31, 5, 3]]) R(L.hair, x, cy + 1, w, h);
    R(L.hairDark, 21, cy + 1, 1, 3);
    R(L.hairDark, 27, cy + 1, 1, 2);
    R(L.hairLight, 17, cy - 10, 12, 2);
    R(L.hairLight, 15, cy - 8, 3, 2);
    R('#ffffff', 19, cy - 11, 3, 1);
    // ojos grandes con brillo
    for (const x of [16, 28]) {
      R(OUT, x - 1, cy + 4, 6, 1); // pestaña
      R(L.eyes, x, cy + 5, 4, 5);
      R(OUT, x, cy + 9, 4, 1);
      R('#ffffff', x, cy + 5, 2, 2);
      R('#8f7fc4', x + 2, cy + 8, 2, 1);
    }
    R('#f4a3a3', 13, cy + 10, 3, 1);
    R('#f4a3a3', 32, cy + 10, 3, 1);
    R('#b55e55', 23, cy + 11, 3, 1);
  } else if (dir === 'up') {
    E(shade(L.hair), 24, cy, 14, 13);
    E(L.hair, 24, cy, 13, 12);
    R(L.hairLight, 17, cy - 8, 12, 2);
    R(L.hairLight, 15, cy - 6, 3, 3);
    R(L.hairDark, 13, cy + 7, 22, 2);
    if (L.long) {
      R(L.hair, 13, cy + 8, 22, 6);
      R(L.hairDark, 13, cy + 12, 22, 2);
    }
  } else {
    // perfil mirando a la derecha
    E(shade(L.hair), 22, cy - 5, 13, 8);
    E(L.hair, 22, cy - 5, 12, 7);
    R(L.hair, 11, cy - 4, 9, 13);
    R(L.hair, 27, cy + 0, 8, 3);
    R(L.hair, 32, cy + 1, 3, 4);
    R(L.hairLight, 16, cy - 10, 10, 2);
    R(L.hairDark, 11, cy + 6, 9, 3);
    R(OUT, 28, cy + 4, 5, 1);
    R(L.eyes, 29, cy + 5, 3, 5);
    R(OUT, 29, cy + 9, 3, 1);
    R('#ffffff', 29, cy + 5, 2, 2);
    R('#f4a3a3', 30, cy + 10, 3, 1);
    R('#b55e55', 33, cy + 11, 2, 1);
    R(L.skin, 36, cy + 6, 1, 2);
  }

  // ── Accesorios ──
  if (L.glasses && dir !== 'up') {
    const eyesX = dir === 'down' ? [16, 28] : [29];
    for (const x of eyesX) {
      R(OUT, x - 2, cy + 4, 8, 1);
      R(OUT, x - 2, cy + 10, 8, 1);
      R(OUT, x - 2, cy + 4, 1, 7);
      R(OUT, x + 5, cy + 4, 1, 7);
      R('rgba(200,230,255,0.35)', x - 1, cy + 5, 6, 5);
    }
    if (dir === 'down') R(OUT, 21, cy + 6, 6, 1);
    else R(OUT, 22, cy + 6, 6, 1);
  }
  if (L.beard && dir === 'down') {
    if (L.fullBeard) {
      // barba completa: cubre mandíbula y mejillas bajas
      E(L.beard, 24, cy + 12, 10, 3);
      R(L.beard, 13, cy + 9, 3, 4);
      R(L.beard, 32, cy + 9, 3, 4);
      R(L.beard, 19, cy + 9, 10, 2); // bigote
      R('#9c5a50', 22, cy + 11, 4, 1); // boca
      R(L.hairLight, 20, cy + 13, 3, 1);
    } else {
      E(L.beard, 24, cy + 11, 9, 3);
      R(L.skin, 21, cy + 11, 6, 1);
      R('#b55e55', 23, cy + 11, 3, 1);
    }
  } else if (L.beard && side) {
    E(L.beard, 29, cy + 11, 6, 3);
    if (L.fullBeard) R(L.beard, 25, cy + 8, 3, 4);
  }
  if (L.shortHair && dir === 'down') {
    R(L.beard, 11, cy + 2, 3, 6); // patillas
    R(L.beard, 34, cy + 2, 3, 6);
    R(L.skin, 13, cy + 1, 22, 3); // despeja el flequillo corto
    for (const [x, w, h] of [[13, 7, 3], [20, 6, 2], [26, 5, 1]]) R(L.hair, x, cy + 1, w, h); // flequillo hacia la izquierda
    R(L.hairDark, 29, cy - 9, 1, 8); // partidura
    R(L.hairLight, 17, cy - 8, 8, 2);
  } else if (L.shortHair && side) {
    R(L.beard, 22, cy + 3, 4, 7); // patilla
    R(L.skin, 27, cy + 1, 8, 2);
  }
  if (L.wavy) {
    // ondas del pelo: mechones irregulares a los costados y en la nuca
    if (dir === 'down') {
      for (const [x, y] of [[9, cy + 12], [36, cy + 12], [10, cy + 16], [35, cy + 16]]) R(L.hair, x, y, 3, 3);
      R(L.hairLight, 14, cy - 3, 2, 2);
      R(L.hairLight, 31, cy - 3, 2, 2);
    } else if (dir === 'up') {
      for (let k = 0; k < 5; k++) R(k % 2 ? L.hairDark : L.hair, 13 + k * 4, cy + 13, 4, 3 + (k % 2) * 2);
    } else {
      R(L.hair, 10, cy + 12, 4, 5);
      R(L.hairDark, 12, cy + 16, 5, 3);
    }
  }
  if (L.mustache && dir === 'down') R(L.hairDark, 20, cy + 10, 8, 2);
  if (L.cap) {
    if (dir === 'up') {
      E(shade(L.cap), 24, cy - 6, 14, 8);
      E(L.cap, 24, cy - 6, 13, 7);
      R(L.capDark, 13, cy - 1, 22, 2);
    } else if (dir === 'down') {
      E(shade(L.cap), 24, cy - 6, 14, 7);
      E(L.cap, 24, cy - 6, 13, 6);
      R(shade(L.capDark), 12, cy - 1, 24, 4);
      R(L.capDark, 13, cy - 1, 22, 3);
      R('rgba(255,255,255,0.25)', 18, cy - 10, 8, 2);
      if (L.capBadge) R(L.capBadge, 22, cy - 7, 4, 4);
    } else {
      E(shade(L.cap), 22, cy - 6, 13, 7);
      E(L.cap, 22, cy - 6, 12, 6);
      R(shade(L.capDark), 22, cy - 1, 16, 4);
      R(L.capDark, 23, cy - 1, 14, 3);
      if (L.capBadge) R(L.capBadge, 24, cy - 7, 4, 4);
    }
  }
}

/** Devuelve { down:[3], up:[3], left:[3], right:[3] } texturas 48x48. */
export function charFrames(id) {
  const L = LOOKS[id];
  const out = {};
  for (const dir of ['down', 'up', 'left', 'right']) {
    out[dir] = [0, 1, 2].map((f) =>
      makeTex(`char2:${id}:${dir}:${f}`, 48, 48, (P, ctx) => {
        drawChar(P, L, dir, f);
        silhouetteOutline(ctx, 48, 48);
      }),
    );
  }
  return out;
}
