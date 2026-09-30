// Tamaño lógico del juego: todo se diseña a 1280x720 y se escala a la ventana.
export const W = 1280;
export const H = 720;

// Identidad visual de SEK (sek.io): fondo casi negro, tarjetas grafito y verde SEK.
export const SEK = {
  bg: 0x0a0a0a,
  card: 0x171717,
  muted: 0x262626,
  line: 0x383838,
  green: 0x00e77c,
  lime: 0x64ff7c,
  deep: 0x04140d,
  text: 0xfafafa,
  dim: 0xa3a3a3,
};

export const C = {
  bg: SEK.bg,
  panel: SEK.card,
  panel2: SEK.muted,
  line: SEK.line,
  cyan: SEK.green, // acento principal = verde SEK
  green: SEK.lime,
  red: 0xf87171,
  yellow: 0xffd23d,
  purple: 0xa66bff,
  orange: 0xff8a3d,
  pink: 0xff5cc8,
  text: SEK.text,
  dim: SEK.dim,
};

export const FONT = 'Inter, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
export const MONO = '"JetBrains Mono", Consolas, "Cascadia Mono", Menlo, monospace';
// Fuentes pixel (Google Fonts, con respaldo monoespaciado si no hay conexión)
export const PIXEL = '"VT323", Consolas, monospace';
export const PIXEL_TITLE = '"Press Start 2P", "VT323", monospace';
