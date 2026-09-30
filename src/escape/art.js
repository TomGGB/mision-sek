import { makeTex, makeFrames, rng } from './pixel.js';
import { logoCells } from './logo.js';

// ════════════════════════════════════════════════════════════════════
//  Arte de la oficina a 48 px por tile (resolución nativa, sin escalar)
// ════════════════════════════════════════════════════════════════════

export const T = 48;
const OUT = '#23202a';

// ─────────────── Tiles ───────────────
const TILES = {
  floor(P) {
    P('#868a94', 0, 0, 48, 48);
    P('#8b8f99', 0, 0, 24, 24);
    P('#8b8f99', 24, 24, 24, 24);
    P.noise(0, 0, 48, 48, ['#7c808a', '#80848e'], 110, 7);
    P.noise(0, 0, 48, 48, ['#979ba5', '#939aa3'], 40, 9);
    P('#72767f', 0, 47, 48, 1);
    P('#72767f', 47, 0, 1, 48);
    P('#9a9ea8', 0, 0, 48, 1);
    P('#9a9ea8', 0, 0, 1, 48);
  },
  serverFloor(P) {
    P('#4f586a', 0, 0, 48, 48);
    P('#5b6477', 2, 2, 44, 44);
    P('#667085', 2, 2, 44, 2);
    P('#667085', 2, 2, 2, 44);
    P('#424a5b', 2, 44, 44, 2);
    P('#424a5b', 44, 2, 2, 44);
    for (let y = 10; y <= 38; y += 6) for (let x = 10; x <= 38; x += 6) P('#454d5f', x, y, 2, 2);
  },
  wallTop(P) {
    P('#292d38', 0, 0, 48, 48);
    P('#30353f', 2, 2, 44, 44);
    P('#3a3f4c', 2, 2, 44, 1);
    P.noise(2, 2, 44, 44, ['#2c313b'], 30, 3);
  },
  wallUpper(P) {
    P('#454b58', 0, 0, 48, 10);
    P('#5c6371', 0, 8, 48, 2);
    P('#c4c8d0', 0, 10, 48, 38);
    P('#ced2d9', 0, 10, 48, 3);
    P('#b3b8c2', 0, 30, 48, 2);
    P('#d6d9df', 0, 32, 48, 1);
    P('#b8bdc6', 47, 10, 1, 38);
  },
  wallLower(P) {
    P('#e1e4e9', 0, 0, 48, 48);
    for (const x of [0, 24]) {
      P('#d2d6dc', x + 3, 4, 18, 30);
      P('#eaecf0', x + 3, 4, 18, 2);
      P('#c3c7ce', x + 3, 32, 18, 2);
    }
    P('#b9bdc5', 23, 0, 1, 38);
    P('#9aa0ab', 0, 38, 48, 10);
    P('#b8bdc6', 0, 38, 48, 2);
    P('#7c828d', 0, 46, 48, 2);
  },
  // Ventanal: el vidrio es semitransparente para ver el cielo animado que hay detrás
  windowWall(P) {
    P('rgba(185,225,250,0.28)', 6, 0, 36, 48);
    P('rgba(255,255,255,0.35)', 12, 4, 3, 16);
    P('rgba(255,255,255,0.25)', 17, 4, 2, 10);
    P('rgba(255,255,255,0.18)', 28, 26, 3, 14);
    P('#565d6b', 0, 0, 6, 48);
    P('#6b7382', 1, 0, 2, 48);
    P('#565d6b', 42, 0, 6, 48);
    P('#6b7382', 43, 0, 2, 48);
    P('#565d6b', 0, 44, 48, 4);
    P('#6b7382', 0, 44, 48, 1);
  },
};

export const tileTex = (name) => makeTex('t48:' + name, T, T, TILES[name]);

// Puerta corrediza de la sala de servidores (3 cuadros: cerrada → abierta)
export const doorFrames = () =>
  makeFrames('door48', 48, 48, 4, (P, i) => {
    TILES.serverFloor(P);
    P('#3a3f4c', 0, 0, 48, 48);
    P('#5a6170', 0, 0, 4, 48);
    P('#5a6170', 44, 0, 4, 48);
    P('#868a94', 4, 0, 40, 48);
    P('#72767f', 4, 23, 40, 2);
    const open = [0, 16, 30, 40][i];
    // dos hojas que se deslizan hacia arriba y abajo
    P.box(4, 0, 40, 24 - open * 0.6, '#9aa1ae', '#b4bac5', '#7b8291');
    P.box(4, 24 + open * 0.6, 40, 24 - open * 0.6, '#9aa1ae', '#b4bac5', '#7b8291');
    if (i === 0) {
      P('#ffc83d', 8, 21, 32, 2);
      P('#23202a', 12, 21, 4, 2);
      P('#23202a', 22, 21, 4, 2);
      P('#23202a', 32, 21, 4, 2);
    }
  });

// ─────────────── Muebles ───────────────
// Cada objeto: [ancho, alto, dibujo]. El alto puede superar el tile (se ancla abajo).

function deskBody(P, w) {
  // superficie de madera + faldón frontal
  P(OUT, 0, 10, w, 38);
  P('#7a5a39', 1, 30, w - 2, 16);
  P('#8f6c47', 1, 30, w - 2, 2);
  P('#5f4428', 1, 44, w - 2, 2);
  P('#d8b88a', 1, 11, w - 2, 20);
  P('#e6caa0', 1, 11, w - 2, 3);
  const r = rng(w);
  for (let k = 0; k < w / 6; k++) P('#cfae80', 2 + Math.floor(r() * (w - 16)), 15 + Math.floor(r() * 13), 8 + Math.floor(r() * 10), 1);
  P('#c29f73', 1, 29, w - 2, 1);
  P('#4a3520', 4, 46, 4, 2);
  P('#4a3520', w - 8, 46, 4, 2);
}

function keyboard(P, x, y) {
  P(OUT, x - 1, y - 1, 26, 10);
  P('#3a3e4a', x, y, 24, 8);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) P('#5d6270', x + 1 + c * 3, y + 1 + r * 2 + (r ? 0 : 0), 2, 1);
  P('#5d6270', x + 6, y + 7, 12, 1);
  P(OUT, x + 29, y + 1, 7, 9);
  P('#e6e9ee', x + 30, y + 2, 5, 7);
  P('#b9bec8', x + 32, y + 2, 1, 3);
}

const PROPS = {
  desk: [96, 48, (P) => {
    deskBody(P, 96);
    keyboard(P, 10, 19);
    P('#5d6270', 56, 18, 1, 10); // cable
  }],
  deskPhoto: [96, 48, (P) => {
    PROPS.desk[2](P);
    P(OUT, 66, 9, 18, 20);
    P('#5a3e28', 67, 10, 16, 18);
    P('#8fd0f7', 69, 12, 12, 13);
    P('#ffd9a8', 73, 15, 4, 4);
    P('#6b4128', 72, 13, 6, 2);
    P('#22457d', 72, 19, 6, 5);
    P('#ff5cc8', 78, 20, 2, 5);
    P('#ffe066', 79, 18, 1, 2);
  }],
  deskMug: [96, 48, (P) => {
    PROPS.desk[2](P);
    P(OUT, 70, 13, 12, 14);
    P('#f2f5f9', 71, 14, 10, 12);
    P('#d6dbe3', 71, 23, 10, 3);
    P('#6b3e26', 72, 15, 8, 2);
    P(OUT, 81, 17, 4, 7);
    P('#f2f5f9', 81, 18, 2, 5);
    P('#ec6f9c', 73, 19, 6, 2);
  }],
  deskPapers: [96, 48, (P) => {
    deskBody(P, 96);
    for (const [x, y, c] of [[14, 12, '#eceae3'], [18, 14, '#f7f5ee'], [22, 13, '#ffffff']]) {
      P(OUT, x - 1, y - 1, 30, 18);
      P(c, x, y, 28, 16);
    }
    for (let y = 17; y < 27; y += 3) P('#9aa0ab', 26, y, 18, 1);
    P('#2c64d8', 24, 16, 2, 11);
    P('#d11f3a', 42, 23, 8, 3); // sello
    P(OUT, 64, 13, 18, 14);
    P('#8a6a4a', 65, 14, 16, 12);
    P('#c8914f', 66, 15, 14, 10);
    P('#f2f5f9', 58, 22, 2, 7); // lápiz
    P('#ffc83d', 58, 22, 2, 5);
  }],
  chair: [48, 48, (P) => {
    P('rgba(0,0,0,0.18)', 10, 40, 28, 6);
    P(OUT, 11, 6, 26, 20);
    P('#4d5261', 12, 7, 24, 18);
    P('#626878', 13, 8, 22, 3);
    P(OUT, 9, 24, 30, 12);
    P('#565b6a', 10, 25, 28, 10);
    P('#6b7182', 10, 25, 28, 2);
    P('#3a3e4a', 22, 36, 4, 6);
    P('#2b2e38', 12, 41, 24, 2);
    P('#1b1d24', 11, 42, 3, 3);
    P('#1b1d24', 34, 42, 3, 3);
    P('#1b1d24', 22, 43, 4, 3);
  }],
  sofa: [144, 64, (P) => {
    P('rgba(0,0,0,0.18)', 6, 56, 132, 8);
    P(OUT, 2, 6, 140, 54);
    P('#6f7581', 3, 7, 138, 52);
    P('#8d939f', 3, 7, 138, 20);
    P('#a1a7b2', 3, 7, 138, 3);
    for (let k = 0; k < 3; k++) {
      const x = 12 + k * 42;
      P('#9ba1ad', x, 26, 38, 24);
      P('#b0b6c0', x, 26, 38, 4);
      P('#858b97', x, 47, 38, 3);
      P('#8d939f', x + 18, 30, 1, 18);
    }
    P('#5f6571', 3, 22, 10, 34);
    P('#5f6571', 131, 22, 10, 34);
    P('#7a808c', 3, 22, 10, 3);
    P('#7a808c', 131, 22, 10, 3);
  }],
  roundTable: [48, 64, (P) => {
    P('rgba(0,0,0,0.2)', 8, 56, 32, 7);
    P(OUT, 21, 44, 6, 14);
    P('#5f4428', 22, 44, 4, 14);
    P(OUT, 5, 30, 38, 18);
    P('#c29f73', 6, 31, 36, 16);
    P('#d8b88a', 6, 31, 36, 12);
    P('#e6caa0', 10, 32, 28, 2);
    // florero con flores azules
    P(OUT, 18, 22, 12, 14);
    P('#9ec9ff', 19, 23, 10, 12);
    P('#c9e2ff', 20, 24, 3, 8);
    P('#2e8a4a', 22, 10, 2, 14);
    P('#2e8a4a', 17, 14, 2, 10);
    P('#2e8a4a', 28, 12, 2, 12);
    for (const [x, y] of [[20, 6], [14, 10], [26, 8], [30, 12], [23, 2]]) {
      P('#2c64d8', x, y, 6, 5);
      P('#5b8cff', x + 1, y + 1, 3, 2);
      P('#ffe066', x + 2, y + 2, 2, 1);
    }
  }],
  plant: [48, 80, (P) => {
    P('rgba(0,0,0,0.2)', 10, 72, 28, 7);
    // hojas ovaladas en capas (atrás oscuras, adelante claras)
    const leaves = [
      [24, 10, 5, 10, 0], [14, 18, 8, 5, 0], [34, 17, 8, 5, 0], [10, 30, 8, 5, 1], [38, 29, 8, 5, 1],
      [18, 28, 6, 9, 1], [30, 27, 6, 9, 1], [24, 22, 5, 11, 2], [15, 40, 7, 4, 2], [33, 40, 7, 4, 2],
    ];
    const pal = [['#1a5e2e', '#2c8a47'], ['#217337', '#3aa55a'], ['#2a8a44', '#52c472']];
    for (const [x, y, rx, ry, l] of leaves) {
      P.ell(pal[l][0], x, y, rx, ry, OUT);
      P.ell(pal[l][1], x - 1, y - 2, Math.max(1, rx - 3), Math.max(1, ry - 4));
    }
    P('#1a5e2e', 23, 30, 2, 16);
    P(OUT, 11, 45, 26, 30);
    P('#e3e6eb', 12, 46, 24, 28);
    P('#f3f5f8', 12, 46, 24, 4);
    P('#c3c8d0', 12, 68, 24, 6);
    P('#b5bac3', 33, 50, 3, 18);
    P('#5a3e28', 13, 46, 22, 3);
  }],
  trash: [48, 48, (P) => {
    P('rgba(0,0,0,0.2)', 12, 42, 24, 5);
    P(OUT, 13, 14, 22, 30);
    P('#626a7a', 14, 15, 20, 28);
    P('#7a8394', 14, 15, 20, 3);
    for (let x = 17; x < 33; x += 4) P('#565d6c', x, 20, 1, 20);
    P(OUT, 16, 8, 10, 9);
    P('#f2f5f9', 17, 9, 8, 7);
    P('#d6dbe3', 19, 11, 4, 3);
    P(OUT, 24, 10, 8, 7);
    P('#fff3c4', 25, 11, 6, 5);
  }],
  bigTable: [288, 56, (P) => {
    P('rgba(0,0,0,0.18)', 4, 50, 280, 6);
    P.clear(0, 0, 288, 8);
    deskBody(P, 288);
    // lámpara de escritorio
    P(OUT, 22, 30, 20, 6);
    P('#3a3e4a', 23, 31, 18, 4);
    P('#5d6270', 30, 8, 3, 23);
    P(OUT, 18, 2, 24, 10);
    P('#e9ecf1', 19, 3, 22, 8);
    P('#fffbe0', 21, 9, 18, 2);
    // cajas de cartón
    for (const [x, y, w, h] of [[112, 0, 34, 30], [146, 8, 30, 22], [128, 16, 30, 16]]) {
      P(OUT, x - 1, y - 1, w + 2, h + 2);
      P('#c38b4a', x, y, w, h);
      P('#d9a360', x, y, w, 4);
      P('#a8743b', x + w / 2 - 1, y, 3, h);
      P('#e8e0cc', x + w / 2 - 1, y, 3, 6);
    }
    // teléfono IP
    P(OUT, 222, 14, 34, 18);
    P('#3a3e4a', 223, 15, 32, 16);
    P('#5d6270', 225, 17, 12, 5);
    P('#9ec9ff', 239, 17, 14, 7);
    for (let k = 0; k < 6; k++) P('#8e95a3', 226 + k * 5, 26, 3, 2);
  }],
  cooler: [48, 88, (P) => {
    P('rgba(0,0,0,0.2)', 10, 80, 28, 7);
    P(OUT, 13, 2, 22, 34);
    P('rgba(127,212,255,0.85)', 14, 3, 20, 32);
    P('rgba(191,233,255,0.9)', 16, 5, 5, 26);
    P('#3fa9e0', 14, 20, 20, 15);
    P(OUT, 9, 35, 30, 48);
    P('#e9ecf1', 10, 36, 28, 46);
    P('#f7f8fa', 10, 36, 28, 4);
    P('#c9ced6', 10, 76, 28, 6);
    P('#2a2e39', 15, 46, 18, 12);
    P('#d11f3a', 17, 50, 4, 3);
    P('#2c64d8', 27, 50, 4, 3);
  }],
  printer: [48, 64, (P) => {
    P('rgba(0,0,0,0.2)', 4, 56, 40, 7);
    P(OUT, 2, 22, 44, 36);
    P('#b9bec8', 3, 23, 42, 34);
    P('#dde1e7', 3, 23, 42, 14);
    P('#eef0f3', 3, 23, 42, 3);
    P('#3a3e4a', 8, 40, 32, 4);
    P('#9aa0ab', 3, 52, 42, 5);
    P(OUT, 9, 4, 30, 22);
    P('#ffffff', 10, 5, 28, 20);
    for (let y = 9; y < 22; y += 3) P('#b9c2d0', 13, y, 20, 1);
    P('#2c64d8', 13, 8, 8, 1);
    P('#3a3e4a', 32, 28, 8, 5);
  }],
  rackBase: [48, 96, (P) => {
    P('rgba(0,0,0,0.25)', 4, 88, 40, 8);
    P(OUT, 3, 2, 42, 92);
    P('#1d2029', 4, 3, 40, 90);
    P('#2c303b', 6, 5, 36, 86);
    P('#3a3f4c', 6, 5, 36, 2);
    for (let y = 9; y < 86; y += 11) {
      P('#15171d', 8, y, 32, 8);
      P('#262a34', 8, y, 32, 1);
      for (let x = 11; x < 28; x += 3) P('#20232c', x, y + 3, 2, 3);
    }
  }],
  phone: [48, 64, (P) => {
    P('rgba(0,0,0,0.2)', 8, 56, 32, 7);
    P(OUT, 22, 40, 5, 18);
    P('#5f4428', 23, 40, 3, 18);
    P(OUT, 4, 28, 40, 16);
    P('#d8b88a', 5, 29, 38, 14);
    P('#e6caa0', 5, 29, 38, 3);
    P(OUT, 11, 12, 26, 19);
    P('#2a2e39', 12, 13, 24, 17);
    P('#d11f3a', 13, 11, 22, 6);
    P('#ff5c74', 15, 12, 18, 2);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) P('#8e95a3', 15 + c * 6, 20 + r * 3, 4, 2);
  }],
  whiteboard: [96, 96, (P) => {
    P(OUT, 3, 8, 90, 70);
    P('#8e95a3', 4, 9, 88, 68);
    P('#a8aeba', 4, 9, 88, 2);
    P('#ffffff', 8, 13, 80, 58);
    P('#eef3fa', 8, 13, 80, 10);
    for (const [y, w, c] of [[20, 44, '#2c64d8'], [28, 52, '#2c64d8'], [36, 36, '#2c64d8'], [44, 48, '#2c64d8'], [54, 40, '#d11f3a']]) P(c, 14, y, w, 2);
    P(OUT, 62, 38, 22, 22);
    P('#ffe066', 63, 39, 20, 20);
    P('#e0b93a', 63, 55, 20, 4);
    P('#8a6a1e', 66, 43, 12, 1);
    P('#8a6a1e', 66, 47, 14, 1);
    P('#8a6a1e', 66, 51, 9, 1);
    P('#6d7482', 12, 78, 72, 4);
    P('#d11f3a', 20, 76, 8, 3);
    P('#2c64d8', 32, 76, 8, 3);
  }],
  calendar: [48, 48, (P) => {
    P(OUT, 8, 2, 32, 40);
    P('#ffffff', 9, 3, 30, 38);
    P('#d11f3a', 9, 3, 30, 9);
    P('#ff5c74', 9, 3, 30, 2);
    P('#6d7482', 14, 0, 2, 5);
    P('#6d7482', 32, 0, 2, 5);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) P('#b9bec8', 11 + c * 5, 15 + r * 5, 3, 2);
    P('#d11f3a', 25, 24, 7, 6);
    P('#ffffff', 27, 26, 3, 2);
  }],
  poster: [48, 48, (P) => {
    P(OUT, 7, 1, 34, 44);
    P('#17335f', 8, 2, 32, 42);
    P('#1f4580', 8, 2, 32, 4);
    P(OUT, 15, 9, 18, 20);
    P('#00e5ff', 16, 10, 16, 18);
    P('#17335f', 21, 14, 6, 6);
    P('#17335f', 23, 19, 2, 5);
    P('#e6f1ff', 12, 33, 24, 2);
    P('#9ec9ff', 14, 38, 20, 2);
  }],
  posterRed: [48, 48, (P) => {
    P(OUT, 7, 1, 34, 44);
    P('#5f1020', 8, 2, 32, 42);
    P('#7a1a2c', 8, 2, 32, 4);
    P('#ffc83d', 13, 10, 22, 18);
    P('#5f1020', 23, 13, 2, 9);
    P('#5f1020', 23, 24, 2, 2);
    P('#ffe7ea', 12, 33, 24, 2);
    P('#ffb3bf', 14, 38, 20, 2);
  }],
  clockFace: [48, 48, (P) => {
    const E = (c, cx, cy, r) => {
      for (let dy = -r; dy <= r; dy++) {
        const hw = Math.round(Math.sqrt(r * r - dy * dy));
        P(c, cx - hw, cy + dy, hw * 2, 1);
      }
    };
    E(OUT, 24, 22, 17);
    E('#565d6b', 24, 22, 16);
    E('#ffffff', 24, 22, 13);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      P('#23202a', 24 + Math.round(Math.sin(a) * 11) - 1, 22 - Math.round(Math.cos(a) * 11) - 1, 2, 2);
    }
  }],
  alarmLamp: [48, 48, (P) => {
    P(OUT, 16, 18, 16, 14);
    P('#5a6170', 17, 26, 14, 5);
    P('#b3182f', 18, 19, 12, 8);
    P('#ff5c74', 20, 20, 4, 3);
  }],
};

// ─────────────── Muebles con otras orientaciones ───────────────
// Vista 3/4 de RPG Maker: sillas vistas de espalda o de lado, sofás verticales,
// escritorios del lado opuesto (monitor de espalda) y escritorios laterales.

/** Pincel espejado horizontalmente (para crear la versión izquierda/derecha). */
function mirror(P, w) {
  const M = (c, x, y, ww = 1, hh = 1) => P(c, w - x - ww, y, ww, hh);
  M.ell = (c, cx, cy, rx, ry, o) => P.ell(c, w - cx, cy, rx, ry, o);
  return M;
}

function chairBackDraw(P, pal) {
  // silla vista de espalda: el respaldo tapa casi todo el asiento
  const [base, light, seat, seatLight] = pal;
  P('rgba(0,0,0,0.18)', 10, 40, 28, 6);
  P(OUT, 9, 14, 30, 12);
  P(seat, 10, 15, 28, 10);
  P(seatLight, 10, 15, 28, 2);
  P(OUT, 11, 18, 26, 22);
  P(base, 12, 19, 24, 20);
  P(light, 13, 20, 22, 3);
  P('#3a3e4a', 22, 40, 4, 3);
  P('#2b2e38', 12, 42, 24, 2);
  P('#1b1d24', 11, 43, 3, 3);
  P('#1b1d24', 34, 43, 3, 3);
}

function chairSideDraw(P, pal) {
  // silla de perfil mirando a la izquierda: respaldo a la derecha
  const [base, light, seat, seatLight] = pal;
  P('rgba(0,0,0,0.18)', 8, 40, 30, 6);
  P(OUT, 7, 24, 28, 12);
  P(seat, 8, 25, 26, 10);
  P(seatLight, 8, 25, 26, 2);
  P(OUT, 29, 4, 11, 32);
  P(base, 30, 5, 9, 30);
  P(light, 30, 5, 3, 30);
  P('#3a3e4a', 20, 36, 4, 6);
  P('#2b2e38', 10, 41, 26, 2);
  P('#1b1d24', 9, 42, 3, 3);
  P('#1b1d24', 33, 42, 3, 3);
}

const CHAIR = ['#4d5261', '#626878', '#565b6a', '#6b7182'];
const EXEC = ['#2b1d22', '#402a31', '#35242a', '#402a31'];

function sofaSideDraw(P, h) {
  // sofá vertical que mira a la izquierda: respaldo a la derecha, brazos arriba y abajo
  P('rgba(0,0,0,0.18)', 6, h - 8, 40, 8);
  P(OUT, 4, 4, 42, h - 10);
  P('#6f7581', 5, 5, 40, h - 12);
  P('#8d939f', 28, 5, 17, h - 12);
  P('#a1a7b2', 28, 5, 3, h - 12);
  const seats = Math.round((h - 40) / 42);
  for (let k = 0; k < seats; k++) {
    const y = 18 + k * 42;
    P('#9ba1ad', 8, y, 22, 38);
    P('#b0b6c0', 8, y, 4, 38);
    P('#858b97', 8, y + 35, 22, 3);
  }
  P('#5f6571', 5, 5, 40, 12);
  P('#7a808c', 5, 5, 40, 3);
  P('#5f6571', 5, h - 20, 40, 12);
  P('#7a808c', 5, h - 20, 40, 3);
}

function monitorBackDraw(P, x, y) {
  // monitor visto por detrás, sobre la superficie del escritorio
  P(OUT, x - 1, y - 1, 38, 24);
  P('#1b1e26', x, y, 36, 22);
  P('#2c303b', x, y, 36, 2);
  P('#15171d', x + 12, y + 6, 12, 8);
  P('#3a3e4a', x + 14, y + 22, 8, 5);
  P('#5d6270', x + 8, y + 26, 20, 2);
}

function deskVDraw(P) {
  // escritorio lateral (1×2 casillas) visto desde arriba, con faldón al frente
  P('rgba(0,0,0,0.18)', 4, 90, 42, 6);
  P(OUT, 3, 6, 42, 86);
  P('#d8b88a', 4, 7, 40, 70);
  P('#e6caa0', 4, 7, 3, 70);
  P('#c29f73', 41, 7, 3, 70);
  const r = rng(77);
  for (let k = 0; k < 10; k++) P('#cfae80', 9 + Math.floor(r() * 26), 12 + Math.floor(r() * 58), 1, 6 + Math.floor(r() * 8));
  P('#7a5a39', 4, 77, 40, 14);
  P('#8f6c47', 4, 77, 40, 2);
  P('#5f4428', 4, 89, 40, 2);
}

const NEW_PROPS = {
  chairBack: [48, 48, (P) => chairBackDraw(P, CHAIR)],
  chairL: [48, 48, (P) => chairSideDraw(P, CHAIR)],
  chairR: [48, 48, (P) => chairSideDraw(mirror(P, 48), CHAIR)],
  execChairBack: [48, 48, (P) => chairBackDraw(P, EXEC)],
  execChairL: [48, 48, (P) => chairSideDraw(P, EXEC)],
  execChairR: [48, 48, (P) => chairSideDraw(mirror(P, 48), EXEC)],
  sofaL: [48, 144, (P) => sofaSideDraw(P, 144)],
  sofaR: [48, 144, (P) => sofaSideDraw(mirror(P, 48), 144)],
  armchairL: [48, 64, (P) => sofaSideDraw(P, 64)],
  armchairR: [48, 64, (P) => sofaSideDraw(mirror(P, 48), 64)],
  /** Escritorio del lado opuesto de una isla: se ve la espalda del monitor. */
  deskFar: [96, 48, (P) => {
    deskBody(P, 96);
    monitorBackDraw(P, 30, 0);
    P('#f7f5ee', 70, 16, 16, 10); // papeles
    P('#9aa0ab', 72, 19, 11, 1);
  }],
  deskV: [48, 96, (P) => deskVDraw(P)],
  /** Monitor de perfil sobre un escritorio lateral: la pantalla mira a la derecha. */
  monitorR: [48, 48, (P) => {
    P('rgba(0,0,0,0.2)', 14, 40, 24, 4);
    P(OUT, 20, 4, 9, 32);
    P('#1b1e26', 21, 5, 7, 30);
    P('#2c303b', 21, 5, 2, 30);
    P('#2bff88', 28, 7, 2, 26);
    P(OUT, 15, 34, 18, 6);
    P('#3a3e4a', 16, 35, 16, 4);
  }],
  /** Laptop de perfil: la pantalla mira a la derecha (hacia quien la usa). */
  laptopR: [48, 48, (P) => {
    P('rgba(0,0,0,0.2)', 10, 38, 30, 4);
    P(OUT, 12, 30, 28, 8);
    P('#3a3a3a', 13, 31, 26, 6);
    P('#2a2a2a', 13, 35, 26, 2);
    P(OUT, 11, 6, 8, 28);
    P('#1b1b1b', 12, 7, 6, 26);
    P('#00e77c', 12, 12, 6, 5); // sticker SEK
    P('#ff5cc8', 12, 22, 6, 4);
    P('rgba(0,231,124,0.35)', 19, 8, 18, 22); // luz de la pantalla
  }],
  /** Mesa de centro con revistas. */
  lowTable: [96, 48, (P) => {
    P('rgba(0,0,0,0.22)', 6, 40, 84, 7);
    P(OUT, 4, 12, 88, 26);
    P('#1d1f23', 5, 13, 86, 24);
    P('#2d3036', 5, 13, 86, 3);
    P('#121315', 5, 32, 86, 5);
    P('#121315', 8, 37, 4, 6);
    P('#121315', 84, 37, 4, 6);
    for (const [x, y, c, s] of [[16, 15, '#e84a5f', '#ffd6dc'], [24, 18, '#3a78d8', '#cfe0ff'], [58, 15, '#f2c14e', '#fff3c4']]) {
      P(OUT, x - 1, y - 1, 22, 14);
      P(c, x, y, 20, 12);
      P(s, x + 2, y + 2, 10, 2);
      P(s, x + 2, y + 6, 14, 1);
    }
  }],
  /** Mesita auxiliar con lámpara. */
  sideTable: [48, 64, (P) => {
    P('rgba(0,0,0,0.2)', 10, 56, 28, 6);
    P(OUT, 9, 36, 30, 22);
    P('#1d1f23', 10, 37, 28, 20);
    P('#2d3036', 10, 37, 28, 3);
    P(OUT, 22, 18, 4, 20);
    P('#3a3e4a', 23, 18, 2, 20);
    P(OUT, 13, 4, 22, 16);
    P('#fff3c4', 14, 5, 20, 14);
    P('#ffe9a8', 14, 15, 20, 4);
  }],
  /** Archivador metálico. */
  cabinet: [48, 72, (P) => {
    P('rgba(0,0,0,0.22)', 6, 64, 36, 7);
    P(OUT, 6, 8, 36, 58);
    P('#262a30', 7, 9, 34, 56);
    P('#31363e', 7, 9, 34, 3);
    for (let k = 0; k < 3; k++) {
      const y = 14 + k * 17;
      P('#1c1f24', 10, y, 28, 14);
      P('#31363e', 10, y, 28, 1);
      P('#8e95a3', 20, y + 5, 8, 3);
      P('#f7f5ee', 12, y + 2, 6, 3);
    }
  }],
};
Object.assign(PROPS, NEW_PROPS);

// Alfombras (se dibujan sobre el piso, debajo de todo)
const RUGS = {
  lobby: ['#16181b', '#1c1f23', 'rgba(0,231,124,0.28)'],
  office: ['#22262c', '#272b32', 'rgba(250,250,250,0.10)'],
  exec: ['#0c2419', '#10301f', 'rgba(100,255,124,0.22)'],
  server: ['#0b120e', '#101a14', 'rgba(0,231,124,0.22)'],
};
export const rugTex = (w, h, style = 'lobby') =>
  makeTex(`rug:${style}:${w}x${h}`, w * T, h * T, (P) => {
    if (style === 'logo') {
      // isotipo de SEK incrustado en el mármol
      const cell = 5;
      const ox = Math.round((w * T - 34 * cell) / 2);
      const oy = Math.round((h * T - 26 * cell) / 2);
      for (const [x, y] of logoCells(1)) P('rgba(0,231,124,0.16)', ox + x * cell, oy + y * cell, cell, cell);
      for (const [x, y] of logoCells(1)) P('rgba(0,231,124,0.10)', ox + x * cell, oy + y * cell + cell - 1, cell, 1);
      return;
    }
    const [base, inner, edge] = RUGS[style];
    const W2 = w * T;
    const H2 = h * T;
    P('rgba(0,0,0,0.25)', 6, 8, W2 - 8, H2 - 8);
    P(base, 4, 4, W2 - 8, H2 - 8);
    P(inner, 12, 12, W2 - 24, H2 - 24);
    P(edge, 8, 8, W2 - 16, 2);
    P(edge, 8, H2 - 10, W2 - 16, 2);
    P(edge, 8, 8, 2, H2 - 16);
    P(edge, W2 - 10, 8, 2, H2 - 16);
    for (let x = 20; x < W2 - 20; x += 12) P(base, x, 16, 4, H2 - 32);
    for (let x = 4; x < W2 - 4; x += 6) {
      P(inner, x, 1, 2, 3);
      P(inner, x, H2 - 4, 2, 3);
    }
  });

export function propSize(name) {
  const [w, h] = PROPS[name];
  return { w, h };
}

export const propTex = (name) => {
  const [w, h, draw] = PROPS[name];
  return makeTex('p48:' + name, w, h, draw);
};

// LEDs parpadeantes de los racks (cuadros superpuestos al rack base)
export const rackLedFrames = (seed = 1, cables = false) =>
  makeFrames(`rackLed${seed}${cables}`, 48, 96, 4, (P, i) => {
    const r = rng(seed * 31 + i * 7);
    for (let y = 9; y < 86; y += 11) {
      P(r() > 0.25 ? '#2bff88' : '#0d4a2a', 31, y + 2, 2, 2);
      P(r() > 0.5 ? '#00e5ff' : '#08434d', 35, y + 2, 2, 2);
      P(r() > 0.8 ? '#ffc83d' : '#3d3210', 31, y + 5, 2, 1);
    }
    if (cables) {
      const cols = ['#ff3b5c', '#ffc83d', '#2bff88', '#00e5ff', '#a66bff', '#ff8a3d', '#ff5cc8', '#e6e9ee'];
      cols.forEach((c, k) => {
        const x = 9 + k * 4;
        P(c, x, 22, 2, 30 + (k % 3) * 8);
        P(r() > 0.3 ? '#2bff88' : '#0d4a2a', x, 19, 2, 2);
      });
    }
  });

// Burbujas del dispensador
export const bubbleFrames = () =>
  makeFrames('bubbles', 48, 88, 4, (P, i) => {
    for (let k = 0; k < 3; k++) {
      const y = 30 - ((i * 6 + k * 9) % 26);
      P('rgba(255,255,255,0.85)', 18 + k * 5, y, 2, 2);
    }
  });

// LED de la impresora
export const printerLedFrames = () => makeFrames('printLed', 48, 64, 2, (P, i) => P(i ? '#2bff88' : '#0d4a2a', 34, 29, 3, 3));

// ─────────────── Monitores animados ───────────────
// Cada estado tiene varios cuadros; el monitor se dibuja sobre el escritorio.
function monitorShell(P) {
  P('rgba(0,0,0,0.2)', 8, 42, 34, 4);
  P(OUT, 3, 1, 42, 32);
  P('#1b1e26', 4, 2, 40, 30);
  P('#2c303b', 4, 2, 40, 2);
  P(OUT, 20, 32, 9, 8);
  P('#3a3e4a', 21, 32, 7, 8);
  P(OUT, 13, 39, 23, 5);
  P('#3a3e4a', 14, 40, 21, 3);
  P('#5d6270', 14, 40, 21, 1);
}

const SCREEN = { x: 7, y: 5, w: 34, h: 24 };

const SCREENS = {
  off: [1, (P) => {
    P('#0e1016', SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h);
    P('#262a35', SCREEN.x + 3, SCREEN.y + 2, 10, 2);
    P('#1b1e28', SCREEN.x + 3, SCREEN.y + 4, 5, 2);
  }],
  locked: [2, (P, i) => {
    P('#1a3a6e', SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h);
    P('#244d8f', SCREEN.x, SCREEN.y, SCREEN.w, 8);
    P('#ffc83d', 20, 12, 8, 7);
    P('#ffc83d', 21, 8, 1, 4);
    P('#ffc83d', 26, 8, 1, 4);
    P('#ffc83d', 22, 7, 4, 1);
    P('#1a3a6e', 23, 14, 2, 3);
    P('#e6f1ff', 14, 22, 20, 3);
    if (i) P('#1a3a6e', 16, 23, 2, 1);
  }],
  ransom: [2, (P, i) => {
    P(i ? '#9a1028' : '#7a0d1f', SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h);
    const c = i ? '#ffffff' : '#ff9aab';
    P(c, 18, 8, 12, 9);
    P(c, 20, 17, 8, 3);
    P('#23202a', 20, 11, 3, 3);
    P('#23202a', 25, 11, 3, 3);
    P('#23202a', 23, 15, 2, 1);
    for (let k = 0; k < 3; k++) P(c, 21 + k * 2, 19, 1, 2);
    P(i ? '#ffd23d' : '#ffffff', 10, 24, 28, 2);
  }],
  unlocked: [2, (P, i) => {
    P('#e9eef6', SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h);
    P('#2c64d8', SCREEN.x, SCREEN.y, SCREEN.w, 4);
    P('#ffffff', 10, 11, 18, 14);
    P('#c9d3e3', 10, 11, 18, 2);
    for (let y = 15; y < 24; y += 3) P('#9aa6ba', 12, y, 12, 1);
    P('#ffd23d', 31, 11, 7, 6);
    P('#2bff88', 31, 19, 7, 6);
    if (i) P('#23202a', 25, 20, 1, 4);
  }],
  on: [2, (P, i) => {
    P('#133b6b', SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h);
    P('#1d5292', SCREEN.x, SCREEN.y, SCREEN.w, 10);
    P('#2bff88', 12, 13, 10, 10);
    P('#133b6b', 14, 17, 6, 1);
    P('#133b6b', 16, 15, 1, 5);
    P('#e6f1ff', 25, 14, 12, 2);
    P('#9ec9ff', 25, 18, 9, 2);
    if (i) P('#9ec9ff', 25, 22, 6, 2);
  }],
  siem: [4, (P, i) => {
    P('#0b0f1c', SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h);
    P('#1f2a4a', SCREEN.x, SCREEN.y, SCREEN.w, 4);
    const cols = ['#ff3b5c', '#ffc83d', '#2bff88', '#ff3b5c', '#9ec9ff', '#ff3b5c'];
    for (let k = 0; k < 5; k++) {
      const c = cols[(k + i) % cols.length];
      P(c, 9, 11 + k * 4, 3, 2);
      P('#9aa6ba', 14, 11 + k * 4, 12 + ((k * 7 + i * 3) % 12), 2);
    }
  }],
  terminal: [4, (P, i) => {
    P('#06140c', SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h);
    const r = rng(13);
    const lines = Array.from({ length: 12 }, () => 4 + Math.floor(r() * 24));
    for (let k = 0; k < 6; k++) P(k === 5 ? '#9fffc8' : '#2bff88', 9, 7 + k * 4, lines[(k + i) % lines.length], 2);
    if (i % 2) P('#9fffc8', 9 + lines[(5 + i) % lines.length] + 2, 27, 3, 2);
  }],
};

export function monitorFrames(state) {
  const [n, draw] = SCREENS[state];
  return makeFrames('mon48:' + state, 48, 48, n, (P, i) => {
    monitorShell(P);
    draw(P, i);
    P('rgba(255,255,255,0.08)', SCREEN.x, SCREEN.y, SCREEN.w, 2); // reflejo
  });
}

// ─────────────── Cielo del ventanal ───────────────
export const skyTex = () =>
  makeTex('sky', 48, 720, (P, ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#050806');
    g.addColorStop(1, '#0b2a1c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 48, 720);
    const r = rng(77);
    for (let k = 0; k < 40; k++) P(r() > 0.7 ? '#64ff7c' : '#fafafa', Math.floor(r() * 48), Math.floor(r() * 720), 1, 1);
  });

export const cloudTex = (seed) =>
  makeTex('cloud' + seed, 96, 40, (P) => {
    const r = rng(seed);
    for (let k = 0; k < 6; k++) {
      const x = 8 + Math.floor(r() * 56);
      const y = 8 + Math.floor(r() * 14);
      const w = 22 + Math.floor(r() * 26);
      const h = 10 + Math.floor(r() * 10);
      P('rgba(0,231,124,0.10)', x, y + 4, w, h);
      P('rgba(250,250,250,0.10)', x + 2, y, w - 4, h);
    }
  });

// ─────────────── Título: ciudad en alta resolución (640x360) ───────────────
export function titleSkyTex() {
  return makeTex('titleSky', 640, 360, (P, ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, '#15508c');
    g.addColorStop(0.6, '#4b95d1');
    g.addColorStop(1, '#8cc8ee');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 640, 360);
  });
}

/** Ciudad y torre con fondo transparente (las nubes pasan por detrás). */
export function titleBgTex() {
  return makeTex('title48', 640, 360, (P, ctx) => {
    // edificios de fondo
    const r = rng(42);
    for (let x = 0; x < 640; x += 24 + Math.floor(r() * 30)) {
      const h = 60 + Math.floor(r() * 120);
      const w = 30 + Math.floor(r() * 40);
      P('#3a73a8', x, 360 - h, w, h);
      for (let y = 360 - h + 6; y < 356; y += 8) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (r() > 0.35) P('#5c93c6', wx, y, 3, 4);
    }
    // torre principal en perspectiva
    ctx.fillStyle = '#163b63';
    ctx.beginPath();
    ctx.moveTo(190, 360);
    ctx.lineTo(282, 0);
    ctx.lineTo(412, 0);
    ctx.lineTo(482, 360);
    ctx.fill();
    ctx.fillStyle = '#23548a';
    ctx.beginPath();
    ctx.moveTo(338, 360);
    ctx.lineTo(344, 0);
    ctx.lineTo(412, 0);
    ctx.lineTo(482, 360);
    ctx.fill();
    for (let y = 2; y < 360; y += 7) {
      const t = y / 360;
      const xl = 282 - 92 * t;
      const xr = 412 + 70 * t;
      const mid = 344 - 6 * t;
      const cw = 6 + t * 5;
      for (let x = xl + 3; x < xr - 3; x += cw + 2) {
        const right = x > mid;
        const lit = r() > 0.93;
        P(lit ? '#ffe9a8' : right ? (y % 21 < 7 ? '#6fa8dd' : '#4f86bf') : y % 21 < 7 ? '#3f74aa' : '#2f5f93', Math.round(x), y, Math.round(cw), 4);
      }
    }
    P('#0f2a47', 342, 0, 3, 360);
    // reflejo diagonal en el vidrio
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(360, 0);
    ctx.lineTo(392, 0);
    ctx.lineTo(452, 360);
    ctx.lineTo(420, 360);
    ctx.fill();
  });
}

export const bigCloudTex = (seed) =>
  makeTex('bigcloud' + seed, 200, 70, (P) => {
    const r = rng(seed);
    for (let k = 0; k < 9; k++) {
      const x = 10 + Math.floor(r() * 120);
      const y = 14 + Math.floor(r() * 20);
      const w = 40 + Math.floor(r() * 50);
      const h = 16 + Math.floor(r() * 16);
      P('#c7d9e8', x, y + 8, w, h);
      P('#eef5fb', x + 3, y, w - 6, h);
      P('#ffffff', x + 6, y, w - 16, 4);
    }
  });
