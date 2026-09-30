import { makeTex, makeFrames, rng } from './pixel.js';
import { logoCells, inLogo, pixelWord } from './logo.js';

// Arte adicional para Recepción y Gerencia (48 px por tile).
const OUT = '#23202a';

const TILES = {
  marble(P) {
    P('#d9dde4', 0, 0, 48, 48);
    P('#e3e6ec', 0, 0, 24, 24);
    P('#e3e6ec', 24, 24, 24, 24);
    const r = rng(5);
    for (let k = 0; k < 5; k++) {
      let x = Math.floor(r() * 48);
      let y = Math.floor(r() * 48);
      for (let s = 0; s < 14; s++) {
        P('#c5cad3', x, y);
        x += r() > 0.5 ? 1 : 0;
        y += 1;
      }
    }
    P('#bfc4cd', 0, 47, 48, 1);
    P('#bfc4cd', 47, 0, 1, 48);
    P('#f1f3f6', 0, 0, 48, 1);
  },
  carpetExec(P) {
    P('#5a2330', 0, 0, 48, 48);
    P.noise(0, 0, 48, 48, ['#4e1d29', '#652a38'], 160, 11);
    for (let k = 0; k < 48; k += 12) P('#6b3040', k, 0, 1, 48);
    P('#4a1b26', 0, 47, 48, 1);
  },
  exitMat(P) {
    P('#2c303b', 0, 0, 48, 48);
    P('#4a5060', 4, 0, 40, 48);
    P('#5a6172', 6, 2, 36, 44);
    for (let y = 6; y < 44; y += 4) P('#4a5060', 8, y, 32, 2);
    P('#ffc83d', 20, 30, 8, 3);
    P('#ffc83d', 22, 33, 4, 3);
  },
};

export const tileTex2 = (name) => makeTex('t2:' + name, 48, 48, TILES[name]);

function wood(P, x, y, w, h, top = '#6b4a2e', light = '#7e5936', dark = '#4d331d') {
  P(OUT, x - 1, y - 1, w + 2, h + 2);
  P(top, x, y, w, h);
  P(light, x, y, w, 3);
  P(dark, x, y + h - 3, w, 3);
  const r = rng(w + h);
  for (let k = 0; k < w / 8; k++) P(light, x + 2 + Math.floor(r() * (w - 20)), y + 5 + Math.floor(r() * (h - 10)), 10 + Math.floor(r() * 14), 1);
}

const PROPS = {
  counter: [384, 72, (P) => {
    P('rgba(0,0,0,0.2)', 6, 64, 372, 8);
    P(OUT, 0, 8, 384, 58);
    // mesón laqueado negro con franja de luz verde
    P('#2a2a2a', 1, 9, 382, 18);
    P('#3a3a3a', 1, 9, 382, 3);
    P('#101010', 1, 25, 382, 2);
    P('#161616', 1, 27, 382, 38);
    P('#00e77c', 1, 44, 382, 3);
    P('#0b4a2c', 1, 47, 382, 2);
    P('#0c0c0c', 1, 60, 382, 5);
    // libro de visitas
    P(OUT, 40, 12, 44, 12);
    P('#1f4580', 41, 13, 20, 10);
    P('#f7f5ee', 61, 13, 22, 10);
    for (let k = 0; k < 3; k++) P('#9aa0ab', 64, 15 + k * 3, 16, 1);
    // campanita
    P(OUT, 150, 12, 14, 10);
    P('#ffc83d', 151, 13, 12, 8);
    P('#ffe28a', 153, 14, 4, 2);
  }],
  logoWall: [192, 96, (P) => {
    P(OUT, 6, 10, 180, 76);
    P('#0a0a0a', 7, 11, 178, 74);
    P('#141414', 7, 11, 178, 4);
    // isotipo de SEK en pixel art + marca
    for (const [x, y] of logoCells(1)) P(!inLogo(x + 0.5, y - 0.5) ? '#64ff7c' : '#00e77c', 18 + x * 2, 24 + y * 2, 2, 2);
    pixelWord(P, 'SEK', 94, 34, 5, '#fafafa');
    P('#00e77c', 7, 83, 178, 2);
  }],
  magazines: [48, 48, (P) => {
    P('rgba(0,0,0,0.2)', 6, 40, 36, 6);
    wood(P, 5, 18, 38, 20, '#8a6a4a', '#a07c57', '#6e5234');
    P(OUT, 9, 14, 16, 12);
    P('#ff5cc8', 10, 15, 14, 10);
    P('#ffffff', 12, 17, 8, 2);
    P(OUT, 22, 16, 16, 12);
    P('#2c64d8', 23, 17, 14, 10);
    P('#ffe066', 25, 19, 6, 2);
  }],
  usb: [48, 48, (P) => {
    P('rgba(0,0,0,0.25)', 14, 32, 22, 4);
    P(OUT, 14, 22, 20, 10);
    P('#d11f3a', 15, 23, 14, 8);
    P('#ff5c74', 15, 23, 14, 2);
    P('#c9ced6', 29, 24, 5, 6);
    P('#8e95a3', 30, 25, 1, 1);
    P('#8e95a3', 32, 25, 1, 1);
    P('#ffffff', 17, 26, 8, 2);
  }],
  cctv: [96, 96, (P) => {
    P(OUT, 4, 8, 88, 64);
    P('#1b1e26', 5, 9, 86, 62);
    P('#3a3e4a', 44, 72, 8, 10);
  }],
  bookshelf: [96, 96, (P) => {
    wood(P, 4, 2, 88, 92, '#5a3e28', '#6e4c31', '#3e2a1a');
    const cols = ['#2c64d8', '#d11f3a', '#2e8a4a', '#ffc83d', '#a66bff', '#e6e9ee', '#ff8a3d', '#1f4580'];
    const r = rng(8);
    for (let row = 0; row < 3; row++) {
      const y = 8 + row * 28;
      P('#2e2014', 8, y, 80, 24);
      let x = 10;
      while (x < 84) {
        const w = 4 + Math.floor(r() * 5);
        const h = 16 + Math.floor(r() * 7);
        const c = cols[Math.floor(r() * cols.length)];
        P(c, x, y + 24 - h, w, h);
        P('rgba(255,255,255,0.25)', x, y + 24 - h, 1, h);
        x += w + 1;
      }
      P('#6e4c31', 8, y + 24, 80, 3);
    }
    // libro destacado (cifrado)
    P('#00e5ff', 40, 43, 6, 21);
    P('#ffffff', 41, 47, 4, 2);
  }],
  tvWall: [192, 96, (P) => {
    P(OUT, 4, 4, 184, 84);
    P('#15171d', 5, 5, 182, 82);
    P('#2a2e39', 5, 5, 182, 3);
    P('#3a3e4a', 80, 88, 32, 6);
  }],
  meetingTable: [384, 104, (P) => {
    P('rgba(0,0,0,0.25)', 10, 94, 364, 10);
    wood(P, 4, 10, 376, 80, '#4d331d', '#5f4128', '#36220f');
    P('#5f4128', 8, 14, 368, 70);
    P('#6e4c31', 8, 14, 368, 4);
    // documentos y tazas
    P(OUT, 250, 28, 40, 28);
    P('#f7f5ee', 251, 29, 38, 26);
    for (let k = 0; k < 4; k++) P('#9aa0ab', 256, 34 + k * 5, 26, 1);
    P(OUT, 320, 40, 12, 12);
    P('#f2f5f9', 321, 41, 10, 10);
    P('#6b3e26', 322, 42, 8, 3);
    P(OUT, 60, 50, 12, 12);
    P('#f2f5f9', 61, 51, 10, 10);
    P('#6b3e26', 62, 52, 8, 3);
  }],
  safe: [48, 72, (P) => {
    P('rgba(0,0,0,0.3)', 4, 64, 40, 8);
    P(OUT, 4, 8, 40, 60);
    P('#4a4f5c', 5, 9, 38, 58);
    P('#5d6371', 5, 9, 38, 3);
    P('#343844', 5, 62, 38, 5);
    P(OUT, 9, 14, 30, 44);
    P('#565c6a', 10, 15, 28, 42);
    P.ell('#8e95a3', 24, 32, 7, 7, OUT);
    P.ell('#b9bec8', 24, 32, 4, 4);
    P('#23202a', 23, 25, 2, 3);
    P('#c9ced6', 33, 40, 3, 10);
  }],
  award: [48, 48, (P) => {
    P(OUT, 8, 4, 32, 38);
    P('#c9a24a', 9, 5, 30, 36);
    P('#f7f5ee', 12, 8, 24, 30);
    P('#2c64d8', 16, 12, 16, 2);
    for (let k = 0; k < 3; k++) P('#9aa0ab', 15, 18 + k * 4, 18, 1);
    P.ell('#d11f3a', 24, 32, 4, 4);
  }],
  coatRack: [48, 96, (P) => {
    // perchero de pie: base de trípode, poste, perilla y ganchos curvos
    P('rgba(0,0,0,0.22)', 8, 90, 32, 6);
    P(OUT, 10, 88, 28, 4);
    P('#2b2f36', 11, 89, 26, 2);
    P(OUT, 12, 91, 4, 3);
    P(OUT, 32, 91, 4, 3);
    P(OUT, 22, 91, 4, 3);
    P(OUT, 22, 10, 5, 80);
    P('#3a3f47', 23, 10, 3, 80);
    P('#50565f', 23, 10, 1, 80);
    P.ell('#50565f', 24, 8, 3, 3, OUT);
    for (const s of [-1, 1]) {
      // ganchos: suben en curva hacia afuera
      P(OUT, 24 + s * 3 - (s < 0 ? 5 : 0), 13, 6, 3);
      P('#50565f', 24 + s * 3 - (s < 0 ? 4 : 0), 14, 4, 1);
      P(OUT, 24 + s * 8 - 1, 8, 3, 7);
      P('#50565f', 24 + s * 8, 9, 1, 5);
    }
    // chaqueta verde de Pedro colgando del gancho derecho
    P(OUT, 25, 14, 18, 40);
    P('#3c6e47', 26, 15, 16, 38);
    P('#4f8a5b', 26, 15, 16, 3);
    P('#2d5436', 33, 18, 2, 35); // cierre
    P('#2d5436', 26, 30, 4, 18); // manga
    P('#4f8a5b', 38, 20, 3, 30);
    P('#2d5436', 36, 40, 5, 3); // bolsillo
    P('#244531', 27, 51, 14, 2);
    // bufanda gris en el gancho izquierdo
    P(OUT, 12, 12, 9, 30);
    P('#8e95a3', 13, 13, 7, 28);
    P('#b0b6c0', 13, 13, 2, 28);
    for (let y = 36; y < 41; y += 2) P('#5f6571', 13, y, 7, 1);
    P('#c9ced6', 14, 41, 1, 3);
    P('#c9ced6', 17, 41, 1, 3);
  }],
  /** Teléfono de Pedro boca arriba, con la pantalla encendida (sobre un mueble). */
  pedroPhone: [48, 48, (P) => {
    P('rgba(0,0,0,0.3)', 15, 36, 20, 4);
    P(OUT, 16, 16, 16, 22);
    P('#262a33', 17, 17, 14, 20);
    P('#3a78d8', 18, 19, 12, 15);
    P('#9ec9ff', 19, 21, 10, 2);
    P('#ffffff', 21, 25, 6, 1);
    P('#ffffff', 22, 28, 4, 1);
    P('#64ff7c', 19, 31, 3, 2); // notificación
    P('#5d6270', 22, 35, 4, 1);
  }],
  execChair: [48, 48, (P) => {
    P('rgba(0,0,0,0.18)', 10, 40, 28, 6);
    P(OUT, 11, 4, 26, 22);
    P('#2b1d22', 12, 5, 24, 20);
    P('#402a31', 13, 6, 22, 3);
    P(OUT, 9, 24, 30, 12);
    P('#35242a', 10, 25, 28, 10);
    P('#1b1d24', 22, 36, 4, 6);
    P('#1b1d24', 12, 42, 24, 2);
  }],
  shredder: [48, 64, (P) => {
    P('rgba(0,0,0,0.25)', 8, 56, 32, 7);
    P(OUT, 8, 22, 32, 38);
    P('#2a2a2a', 9, 23, 30, 36);
    P('#3a3a3a', 9, 23, 30, 4);
    P('#0a0a0a', 13, 20, 22, 4); // ranura
    P('#00e77c', 30, 30, 4, 2);
    for (let x = 12; x < 36; x += 3) P('#1a1a1a', x, 40, 1, 16);
    P('#f7f5ee', 15, 14, 18, 8); // hoja entrando
    P('#9aa0ab', 17, 16, 12, 1);
  }],
  coffee: [48, 80, (P) => {
    P('rgba(0,0,0,0.25)', 8, 72, 32, 7);
    P(OUT, 8, 14, 32, 62);
    P('#1f1f1f', 9, 15, 30, 60);
    P('#2e2e2e', 9, 15, 30, 4);
    P('#0a0a0a', 13, 24, 22, 10); // panel
    P('#00e77c', 15, 26, 8, 2);
    P('#64ff7c', 26, 26, 3, 2);
    P('#0a0a0a', 15, 40, 18, 22); // hueco de la taza
    P('#6b3e26', 21, 42, 6, 4);
    P('#f2f5f9', 19, 52, 10, 9); // taza
    P('#d6dbe3', 19, 58, 10, 3);
    P('#f2f5f9', 29, 54, 2, 4);
  }],
  deskPhoneSmall: [48, 48, (P) => {
    P(OUT, 12, 14, 26, 15);
    P('#2a2a2a', 13, 15, 24, 13);
    P('#3a3a3a', 13, 15, 24, 3);
    P('#0a0a0a', 15, 12, 20, 5); // auricular
    P('#1b1b1b', 16, 12, 18, 3);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) P('#8e95a3', 17 + c * 5, 20 + r * 3, 3, 2);
    P('#0f3d27', 31, 20, 4, 5);
  }],
  rogueDevice: [48, 48, (P) => {
    P('rgba(0,0,0,0.3)', 12, 36, 26, 5);
    P(OUT, 13, 22, 22, 16);
    P('#141414', 14, 23, 20, 14);
    P('#2a2a2a', 14, 23, 20, 3);
    P('#d11f3a', 16, 29, 3, 3);
    P('#ffffff', 21, 28, 10, 2); // etiqueta "NO TOCAR"
    P('#ffc83d', 34, 26, 8, 2); // cable
    P('#ffc83d', 40, 14, 2, 14);
  }],
  acPanel: [48, 48, (P) => {
    P(OUT, 12, 10, 24, 28);
    P('#e9ecf1', 13, 11, 22, 26);
    P('#0a0a0a', 16, 14, 16, 10);
    P('#00e77c', 18, 16, 3, 6);
    P('#00e77c', 23, 16, 3, 6);
    P('#9aa0ab', 16, 28, 5, 5);
    P('#9aa0ab', 27, 28, 5, 5);
  }],
  wifiSign: [48, 48, (P) => {
    P(OUT, 7, 6, 34, 34);
    P('#0a0a0a', 8, 7, 32, 32);
    for (const [r, w] of [[0, 22], [1, 14], [2, 6]]) P('#00e77c', 24 - w / 2, 14 + r * 6, w, 2);
    P('#00e77c', 23, 32, 2, 2);
  }],
  stickyNote: [48, 48, (P) => {
    P('#ffe066', 30, 20, 12, 10);
    P('#e0b93a', 30, 28, 12, 2);
    P('#8a6a1e', 32, 22, 8, 1);
    P('#8a6a1e', 32, 25, 6, 1);
  }],
  phoneOnTable: [48, 48, (P) => {
    P(OUT, 18, 20, 12, 20);
    P('#111318', 19, 21, 10, 18);
    P('#0f3d27', 20, 23, 8, 13);
    P('#64ff7c', 21, 25, 6, 2);
  }],
  laptopBack: [48, 48, (P) => {
    // laptop vista desde atrás (la pantalla mira a Pablo): tapa oscura con stickers
    P(OUT, 8, 10, 32, 24);
    P('#1b1b1b', 9, 11, 30, 22);
    P('#2a2a2a', 9, 11, 30, 3);
    P('#00e77c', 20, 18, 8, 6); // sticker SEK
    P('#0a0a0a', 22, 20, 4, 2);
    P('#ff5cc8', 12, 14, 5, 5); // sticker rosado
    P('#ffd23d', 31, 25, 5, 4); // sticker amarillo
    P('#9ec9ff', 12, 26, 6, 3);
    P('rgba(0,231,124,0.25)', 6, 32, 36, 4); // brillo de la pantalla en la mesa
    P(OUT, 6, 33, 36, 4);
    P('#3a3a3a', 7, 33, 34, 3);
  }],
  wallDoor: [48, 96, (P) => {
    P('#23202a', 0, 0, 48, 96);
    P('#5a6170', 2, 4, 44, 92);
    P('rgba(170,215,245,0.55)', 6, 8, 17, 86);
    P('rgba(170,215,245,0.55)', 25, 8, 17, 86);
    P('rgba(255,255,255,0.4)', 9, 12, 3, 30);
    P('rgba(255,255,255,0.4)', 28, 12, 3, 30);
    P('#c9ced6', 20, 50, 2, 12);
    P('#c9ced6', 26, 50, 2, 12);
    P('#00b8d4', 2, 4, 44, 3);
  }],
};

export const propTex2 = (name) => {
  const [w, h, draw] = PROPS[name];
  return makeTex('p2:' + name, w, h, draw);
};
export const hasProp2 = (name) => !!PROPS[name];

// ─────────── Animaciones ───────────

/** Monitor de cámaras de seguridad: 4 vistas con ruido. */
export const cctvFrames = () =>
  makeFrames('cctv', 96, 96, 3, (P, i) => {
    const r = rng(20 + i);
    for (let k = 0; k < 4; k++) {
      const x = 8 + (k % 2) * 41;
      const y = 12 + Math.floor(k / 2) * 29;
      P('#23303a', x, y, 39, 27);
      P('#3a4a58', x, y + 18, 39, 9);
      for (let n = 0; n < 40; n++) P('rgba(255,255,255,0.18)', x + Math.floor(r() * 39), y + Math.floor(r() * 27));
      P(k === 3 && i !== 1 ? '#ff3b5c' : '#2bff88', x + 2, y + 2, 3, 3);
      if (k === 1) {
        P('#e0702a', x + 18 + i * 2, y + 8, 6, 12); // el "técnico" en cámara
        P('#f1c9a0', x + 19 + i * 2, y + 5, 4, 4);
      }
    }
  });

/** Laptop de gerencia cifrándose (barra de progreso). */
export const laptopFrames = (encrypting) =>
  makeFrames('laptop' + encrypting, 48, 48, 4, (P, i) => {
    P('rgba(0,0,0,0.25)', 6, 38, 36, 5);
    P(OUT, 8, 6, 32, 24);
    P('#2a2e39', 9, 7, 30, 22);
    P(encrypting ? (i % 2 ? '#9a1028' : '#7a0d1f') : '#133b6b', 11, 9, 26, 18);
    if (encrypting) {
      P('#ffffff', 14, 13, 20, 2);
      P('#3a0a14', 14, 20, 20, 4);
      P('#ffc83d', 14, 20, 6 + i * 3, 4);
    } else {
      P('#2bff88', 14, 13, 8, 8);
      P('#e6f1ff', 24, 14, 10, 2);
    }
    P(OUT, 4, 29, 40, 9);
    P('#b9bec8', 5, 30, 38, 7);
    P('#8e95a3', 8, 31, 32, 3);
    P('#ffffff', 30, 34, 8, 2); // etiqueta MAC
  });

/** Destello sobre objetos en el suelo. */
export const sparkleFrames = () =>
  makeFrames('sparkle', 48, 48, 4, (P, i) => {
    const s = [0, 2, 3, 1][i];
    if (!s) return;
    P('#ffffff', 34, 14 - s, 1, s * 2 + 1);
    P('#ffffff', 34 - s, 14, s * 2 + 1, 1);
  });

// ─────────── Puertas animadas ───────────

/** Puerta corrediza de vidrio empotrada en el muro superior (48×96, 6 cuadros: 0 cerrada → 5 abierta). */
export const exitDoorFrames = () =>
  makeFrames('exitDoor', 48, 96, 6, (P, i) => {
    const open = i / 5;
    P('#0b0c0e', 0, 0, 48, 96);
    P('#23262b', 1, 1, 46, 95);
    P('#31353c', 1, 1, 46, 2);
    // dintel (el letrero y el LED se dibujan encima)
    P('#0e0f11', 3, 3, 42, 14);
    P('#1a1c20', 3, 15, 42, 2);
    // interior iluminado que aparece al abrir
    P('#07140e', 4, 18, 40, 76);
    P('#0d2a1c', 4, 70, 40, 24);
    P('#14432d', 4, 86, 40, 8);
    P('rgba(100,255,124,0.10)', 10, 18, 28, 76);
    // hojas de vidrio que se esconden en los costados
    const w = Math.round(20 * (1 - open));
    for (const side of [0, 1]) {
      if (w <= 0) continue;
      const x = side ? 44 - w : 4;
      P('#2e3238', x, 18, w, 76);
      P('rgba(150,215,190,0.45)', x + 1, 20, Math.max(0, w - 2), 72);
      P('rgba(255,255,255,0.30)', x + 3, 24, Math.min(3, Math.max(0, w - 4)), 30);
      const hx = side ? x + 1 : x + w - 3;
      if (w > 4) P('#c9ced6', hx, 52, 2, 12);
    }
    // marcos laterales y umbral
    P('#3a3f47', 2, 17, 2, 79);
    P('#3a3f47', 44, 17, 2, 79);
    P('#1a1c20', 3, 93, 42, 3);
  });

/** Salida por el borde inferior: umbral con flechas que se animan (48×48, 4 cuadros). */
export const bottomExitFrames = () =>
  makeFrames('bottomExit', 48, 48, 4, (P, i) => {
    P('#0b0c0e', 0, 0, 48, 48);
    P('#1d2024', 3, 0, 42, 48);
    P('#262a30', 5, 0, 38, 46);
    P('#3a3f47', 3, 0, 2, 48);
    P('#3a3f47', 43, 0, 2, 48);
    P('rgba(0,231,124,0.10)', 5, 0, 38, 46);
    for (let k = 0; k < 3; k++) {
      const a = (k + 4 - i) % 4 === 0 ? '#64ff7c' : k === (3 - i) % 3 ? '#00b060' : '#0f3d27';
      const y = 6 + k * 13;
      for (let d = 0; d < 7; d++) {
        P(a, 10 + d * 2, y + d, 3, 3);
        P(a, 35 - d * 2, y + d, 3, 3);
      }
    }
  });

/** Puerta de la sala de servidores (en el tabique): hojas metálicas que se deslizan (48×48, 6 cuadros). */
export const serverDoorFrames = () =>
  makeFrames('serverDoor', 48, 48, 6, (P, i) => {
    const open = i / 5;
    P('#0b0c0e', 0, 0, 48, 48);
    P('#23262b', 0, 0, 48, 48);
    P('#07140e', 6, 2, 36, 44);
    P('#0d2a1c', 6, 30, 36, 16);
    P('rgba(100,255,124,0.12)', 6, 2, 36, 44);
    const h = Math.round(22 * (1 - open));
    if (h > 0) {
      // hoja superior e inferior
      P('#2e3238', 6, 2, 36, h);
      P('#3a3f47', 6, 2, 36, 2);
      P('#2e3238', 6, 46 - h, 36, h);
      P('#1a1c20', 6, 44, 36, 2);
      if (h > 6) {
        P('rgba(150,215,190,0.35)', 16, Math.max(4, h - 12), 16, 6); // mirilla
        P('#00e77c', 6, h - 2, 36, 2); // franja de luz
        P('#00e77c', 6, 46 - h, 36, 2);
      }
      if (i === 0) {
        for (let x = 8; x < 40; x += 8) P('#ffc83d', x, 22, 4, 4);
        for (let x = 12; x < 40; x += 8) P('#1a1c20', x, 22, 4, 4);
      }
    }
    P('#3a3f47', 4, 0, 2, 48);
    P('#3a3f47', 42, 0, 2, 48);
  });
