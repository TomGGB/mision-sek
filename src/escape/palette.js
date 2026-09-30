// Remapeo de colores del pixel art hacia la identidad de SEK (sek.io):
// grafito y negro para superficies, verde SEK (#00e77c) para acentos y luces.
export const SEK_REMAP = {
  // Piso de oficina: alfombra grafito
  '#868a94': '#2c2e33', '#8b8f99': '#303237', '#7c808a': '#28292e', '#80848e': '#2a2c31',
  '#979ba5': '#36383e', '#939aa3': '#34363b', '#72767f': '#1f2024', '#9a9ea8': '#3a3c42',
  // Piso técnico de la sala de servidores (verde muy oscuro)
  '#4f586a': '#0f1813', '#5b6477': '#142019', '#667085': '#1b2c22', '#424a5b': '#0a120d', '#454d5f': '#0f4a2d',
  // Muros: grafito con líneas de luz verde
  '#292d38': '#0a0a0a', '#30353f': '#101010', '#3a3f4c': '#181818', '#2c313b': '#0d0d0d',
  '#454b58': '#0e0e0e', '#5c6371': '#00e77c', '#c4c8d0': '#1f1f1f', '#ced2d9': '#262626',
  '#b3b8c2': '#141414', '#d6d9df': '#0b4a2c', '#b8bdc6': '#181818',
  '#e1e4e9': '#222222', '#d2d6dc': '#1c1c1c', '#eaecf0': '#2b2b2b', '#c3c7ce': '#151515',
  '#b9bdc5': '#151515', '#7c828d': '#00e77c',
  '#565d6b': '#1a1a1a', '#6b7382': '#2a2a2a',
  // Escritorios y mesas: grafito mate con filo verde
  '#7a5a39': '#1b1b1b', '#8f6c47': '#00e77c', '#5f4428': '#0f0f0f', '#d8b88a': '#3b3b3b',
  '#e6caa0': '#4a4a4a', '#cfae80': '#363636', '#c29f73': '#2e2e2e', '#4a3520': '#0a0a0a',
  '#4d331d': '#161616', '#5f4128': '#1e1e1e', '#36220f': '#0a0a0a', '#6e4c31': '#2a2a2a',
  '#5a3e28': '#1a1a1a', '#3e2a1a': '#0e0e0e', '#2e2014': '#0a0a0a', '#6b4a2e': '#1c1c1c', '#7e5936': '#2a2a2a',
  '#8a6a4a': '#2a2a2a', '#a07c57': '#3a3a3a', '#6e5234': '#1a1a1a',
  // Sillas y sofás (incluye sillones ejecutivos)
  '#2b1d22': '#1a1a1a', '#402a31': '#2c2c2c', '#35242a': '#222222',
  '#4d5261': '#232323', '#626878': '#303030', '#565b6a': '#2a2a2a', '#6b7182': '#3a3a3a',
  '#6f7581': '#1e1e1e', '#8d939f': '#2a2a2a', '#a1a7b2': '#363636', '#9ba1ad': '#2f2f2f',
  '#b0b6c0': '#3d3d3d', '#858b97': '#242424', '#5f6571': '#1a1a1a', '#7a808c': '#2c2c2c',
  // Maceteros, basurero, impresora
  '#e3e6eb': '#222222', '#f3f5f8': '#2e2e2e', '#c3c8d0': '#161616',
  '#626a7a': '#1e1e1e', '#7a8394': '#2a2a2a', '#565d6c': '#141414',
  '#dde1e7': '#2a2a2a', '#eef0f3': '#363636',
  // Recepción: mármol negro y mesón laqueado
  '#d9dde4': '#1a1a1a', '#e3e6ec': '#151515', '#c5cad3': '#2a2a2a', '#bfc4cd': '#0f0f0f', '#f1f3f6': '#2a2a2a',
  '#eef1f5': '#1c1c1c',
  // Gerencia: alfombra verde profundo
  '#5a2330': '#0d1f16', '#4e1d29': '#0a1911', '#652a38': '#11291c', '#6b3040': '#14402a', '#4a1b26': '#08140e',
  '#4a5060': '#1a1a1a', '#5a6172': '#222222', '#5a6170': '#1a1a1a',
  // Acentos: cian/azul → verde SEK
  '#00b8d4': '#00e77c', '#00e5ff': '#00e77c', '#7fe9ff': '#64ff7c', '#1f4580': '#0f3d27',
  '#17335f': '#101010', '#2c64d8': '#00b060', '#5b8cff': '#64ff7c',
  // Pantallas
  '#1a3a6e': '#0b1f15', '#244d8f': '#0f3d27', '#133b6b': '#0b1f15', '#1d5292': '#0f3d27',
};
