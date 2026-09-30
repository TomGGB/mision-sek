// Mapas del escape room (24x15 tiles de 48 px, caben completos en pantalla).
// Tiles: T muro superior · U muro alto · L muro bajo · V ventanal · . piso · s piso técnico
//        m mármol · r alfombra ejecutiva · X salida · D puerta de la sala de servidores

import { L } from '../i18n.js';

export const RW = 24;
export const RH = 15;

function base(floor, { windowsLeft = false, windowsRight = false } = {}) {
  const g = Array.from({ length: RH }, () => Array(RW).fill('T'));
  for (let y = 1; y < RH - 1; y++) {
    for (let x = 1; x <= 22; x++) g[y][x] = y === 1 ? 'U' : y === 2 ? 'L' : floor;
    if (windowsLeft) g[y][0] = 'V';
    if (windowsRight) g[y][23] = 'V';
  }
  return g;
}

export const MAPS = {
  // ═════════════════════════ RECEPCIÓN ═════════════════════════
  lobby: {
    name: L('Recepción', 'Reception', 'Recepção'),
    alarm: () => false,
    grid() {
      const g = base('m', { windowsLeft: true });
      for (let x = 10; x <= 13; x++) g[14][x] = 'V';
      g[2][19] = 'X';
      return g;
    },
    exits: [{ x: 19, y: 2, to: 'office', at: { x: 13, y: 13, dir: 'up' }, req: 'act1', sign: L('OFICINA', 'OFFICE', 'ESCRITÓRIO'), label: L('Puerta a la oficina', 'Door to the office', 'Porta para o escritório') }],
    props: [
      // Muro: afiche, logo, cámaras detrás del mesón (las mira Luis), acceso a la oficina y Wi-Fi
      { tex: 'posterRed', x: 7, y: 2, w: 1, h: 1, act: 'lobbyPoster', wall: true },
      { tex: 'logoWall', x: 10, y: 1, w: 4, h: 2, act: 'logo', wall: true },
      { tex: 'cctv', x: 14, y: 1, w: 2, h: 2, act: 'cctv', wall: true, anim: 'cctv' },
      { tex: 'poster', x: 17, y: 2, w: 1, h: 1, act: 'poster', wall: true },
      { tex: 'wifiSign', x: 21, y: 2, w: 1, h: 1, act: 'wifiSign', wall: true },
      // Mesón de recepción frente a la entrada, con la silla de Luis detrás
      { tex: 'chair', x: 12, y: 4, w: 1, h: 1 },
      { tex: 'counter', x: 8, y: 5, w: 8, h: 1, act: 'luis', acts: { '9,5': 'logbook', '13,5': 'visitorPC', '14,5': 'receptionPhone' }, monitor: { id: 'visitor', x: 13, y: 5, state: 'on' } },
      { tex: 'deskPhoneSmall', x: 14, y: 5, decor: true, z: 6, dy: -18, ring: true },
      // Sala de espera: sofás en L alrededor de la mesa de centro, sobre una alfombra
      { rug: 'lobby', x: 1, y: 8, w: 5, h: 5 },
      { tex: 'sofa', x: 2, y: 8, w: 3, h: 1, act: 'sofa' },
      { tex: 'sofaR', x: 1, y: 9, w: 1, h: 3, act: 'sofa' },
      { tex: 'lowTable', x: 3, y: 10, w: 2, h: 1, act: 'magazines' },
      { tex: 'armchairL', x: 5, y: 10, w: 1, h: 1, act: 'armchair' },
      // el pendrive quedó en el suelo, entre los dos sofás
      { tex: 'usb', x: 2, y: 9, w: 1, h: 1, act: 'usb', sparkle: true, hideIf: 'usbTaken' },
      { tex: 'cooler', x: 6, y: 8, w: 1, h: 1, act: 'cooler', anim: 'bubbles' },
      // Logo de SEK en el piso, entre la entrada y el mesón
      { rug: 'logo', x: 9, y: 8, w: 6, h: 4 },
      // Segundo rincón de espera, frente al primero
      { rug: 'lobby', x: 19, y: 8, w: 4, h: 3 },
      { tex: 'armchairR', x: 19, y: 9, w: 1, h: 1, act: 'armchair' },
      { tex: 'lowTable', x: 20, y: 9, w: 2, h: 1, act: 'magazines' },
      { tex: 'sofaL', x: 22, y: 8, w: 1, h: 3, act: 'sofa' },
      { tex: 'sideTable', x: 22, y: 11, w: 1, h: 1, act: 'lamp' },
      { tex: 'plant', x: 1, y: 3, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 22, y: 3, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 8, y: 13, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 15, y: 13, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 22, y: 13, w: 1, h: 1, act: 'plant' },
    ],
    npcs: [
      { id: 'luis', x: 11, y: 4, dir: 'down', act: 'luis' },
      // Marco espera junto a la puerta de la oficina
      { id: 'marco', x: 18, y: 3, dir: 'left', act: 'marco', hideIf: 'intruder' },
    ],
  },

  // ═════════════════════════ OFICINA + SALA DE SERVIDORES ═════════════════════════
  office: {
    name: L('Oficina', 'Office', 'Escritório'),
    alarm: (f) => !f.contain,
    grid() {
      const g = base('.', { windowsLeft: true });
      for (let y = 1; y < RH - 1; y++) {
        g[y][16] = 'T';
        for (let x = 17; x <= 22; x++) if (y > 2) g[y][x] = 's';
      }
      g[6][16] = 'D';
      g[14][13] = 'X';
      g[2][8] = 'X'; // puerta a Gerencia en el muro, entre la pizarra y el calendario
      return g;
    },
    exits: [
      { x: 13, y: 14, to: 'lobby', at: { x: 19, y: 3, dir: 'down' }, sign: L('RECEPCIÓN', 'RECEPTION', 'RECEPÇÃO'), label: L('Salida a recepción', 'Exit to reception', 'Saída para a recepção') },
      { x: 8, y: 2, to: 'gerencia', at: { x: 3, y: 3, dir: 'down' }, sign: L('GERENCIA', 'MANAGEMENT', 'GERÊNCIA'), label: L('Puerta a Gerencia', 'Door to Management', 'Porta para a Gerência') },
    ],
    props: [
      // Muro de la oficina
      { tex: 'alarmLamp', x: 3, y: 2, w: 1, h: 1, act: 'alarm', wall: true, alarm: true },
      { tex: 'whiteboard', x: 6, y: 1, w: 2, h: 2, act: 'whiteboard', wall: true },
      { tex: 'calendar', x: 9, y: 2, w: 1, h: 1, act: 'calendar', wall: true },
      { tex: 'alarmLamp', x: 11, y: 1, w: 1, h: 1, act: 'alarm', wall: true, alarm: true },
      { tex: 'poster', x: 12, y: 2, w: 1, h: 1, act: 'poster', wall: true },
      { tex: 'clockFace', x: 15, y: 2, w: 1, h: 1, act: 'clock', wall: true, clock: true },
      // Archivadores y cocinita junto al muro
      { tex: 'plant', x: 1, y: 3, w: 1, h: 1, act: 'plant' },
      { tex: 'cabinet', x: 4, y: 3, w: 1, h: 1, act: 'cabinet' },
      { tex: 'cabinet', x: 5, y: 3, w: 1, h: 1, act: 'phoneSpot' },
      // Pedro dejó su teléfono sobre el archivador
      { tex: 'pedroPhone', x: 5, y: 3, decor: true, z: 4.2, dy: -46, sparkle: true, hideIf: 'hasPhone' },
      { tex: 'coffee', x: 13, y: 3, w: 1, h: 1, act: 'coffee' },
      { tex: 'cooler', x: 14, y: 3, w: 1, h: 1, act: 'cooler', anim: 'bubbles' },
      // Rincón de descanso junto al ventanal
      { rug: 'office', x: 1, y: 5, w: 3, h: 4 },
      { tex: 'sofaR', x: 1, y: 5, w: 1, h: 3, act: 'sofa' },
      { tex: 'roundTable', x: 2, y: 6, w: 1, h: 1, act: 'flowers' },
      { tex: 'armchairL', x: 3, y: 6, w: 1, h: 1, act: 'armchair' },
      // Isla 1: Pedro y Camila frente a dos compañeros (monitores de espalda)
      { tex: 'chair', x: 10, y: 4, w: 1, h: 1, solid: false },
      { tex: 'chair', x: 13, y: 4, w: 1, h: 1, solid: false },
      { tex: 'deskFar', x: 9, y: 5, w: 2, h: 1, act: 'workDesk' },
      { tex: 'deskFar', x: 12, y: 5, w: 2, h: 1, act: 'workDesk' },
      { tex: 'trash', x: 8, y: 6, w: 1, h: 1, act: 'trash' },
      { tex: 'deskPhoto', x: 9, y: 6, w: 2, h: 1, acts: { '9,6': 'pcPedro', '10,6': 'photo' }, monitor: { id: 'pedro', x: 9, y: 6 } },
      { tex: 'deskMug', x: 12, y: 6, w: 2, h: 1, acts: { '12,6': 'pcCamila', '13,6': 'mug' }, monitor: { id: 'camila', x: 12, y: 6 } },
      { tex: 'chairBack', x: 9, y: 7, w: 1, h: 1, solid: false },
      { tex: 'chairBack', x: 12, y: 7, w: 1, h: 1, solid: false },
      // Puesto individual contra la pared (escritorio lateral)
      { tex: 'deskV', x: 4, y: 9, w: 1, h: 2, act: 'workDesk' },
      { tex: 'monitorR', x: 4, y: 9, decor: true, z: 11, dy: 6 },
      { tex: 'chairL', x: 5, y: 9, w: 1, h: 1, solid: false },
      { tex: 'plant', x: 7, y: 9, w: 1, h: 1, act: 'plant' },
      // Isla 2: el puesto vacío de Andrés y los papeles
      { tex: 'chair', x: 10, y: 8, w: 1, h: 1, solid: false },
      { tex: 'chair', x: 13, y: 8, w: 1, h: 1, solid: false },
      { tex: 'deskFar', x: 9, y: 9, w: 2, h: 1, act: 'workDesk' },
      { tex: 'deskFar', x: 12, y: 9, w: 2, h: 1, act: 'workDesk' },
      { tex: 'deskPapers', x: 9, y: 10, w: 2, h: 1, act: 'papers' },
      { tex: 'desk', x: 12, y: 10, w: 2, h: 1, acts: { '12,10': 'pcAndres', '13,10': 'stickyNote' }, monitor: { id: 'andres', x: 12, y: 10, state: 'off' } },
      { tex: 'stickyNote', x: 13, y: 10, decor: true, z: 11, hideIf: 'noteDone' },
      { tex: 'chairBack', x: 10, y: 11, w: 1, h: 1, solid: false },
      { tex: 'chairBack', x: 12, y: 11, w: 1, h: 1, solid: false },
      // Junto a la entrada: impresora, trituradora y el perchero (con la chaqueta de Pedro)
      { tex: 'printer', x: 15, y: 9, w: 1, h: 1, act: 'printer', anim: 'printerLed' },
      { tex: 'shredder', x: 15, y: 11, w: 1, h: 1, act: 'shredder' },
      { tex: 'coatRack', x: 14, y: 13, w: 1, h: 1, act: 'coat' },
      // Mesa de bodega con cajas (camino a Gerencia)
      { tex: 'bigTable', x: 4, y: 12, w: 6, h: 1, act: 'boxes' },
      { tex: 'plant', x: 1, y: 13, w: 1, h: 1, act: 'plant' },
      // ── Sala de servidores ──
      { tex: 'alarmLamp', x: 18, y: 2, w: 1, h: 1, act: 'alarm', wall: true, alarm: true },
      { tex: 'posterRed', x: 19, y: 2, w: 1, h: 1, act: 'poster2', wall: true },
      { tex: 'acPanel', x: 22, y: 2, w: 1, h: 1, act: 'acPanel', wall: true },
      { tex: 'rackBase', x: 17, y: 3, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 1 },
      { tex: 'rackBase', x: 18, y: 3, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 2 },
      { tex: 'rogueDevice', x: 19, y: 3, w: 1, h: 1, act: 'rogue', hideIf: 'rogueDone' },
      { tex: 'rackBase', x: 20, y: 3, w: 1, h: 1, act: 'switch', anim: 'switch', seed: 3 },
      { tex: 'rackBase', x: 21, y: 3, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 4 },
      // Al entrar: el teléfono junto a la puerta y la consola del SIEM enfrente
      { tex: 'phone', x: 17, y: 5, w: 1, h: 1, act: 'phone' },
      { rug: 'server', x: 18, y: 6, w: 5, h: 3 },
      { tex: 'desk', x: 19, y: 7, w: 2, h: 1, act: 'siem', monitor: { id: 'siem', x: 19, y: 7, state: 'siem' } },
      { tex: 'desk', x: 21, y: 7, w: 2, h: 1, act: 'backup', monitor: { id: 'backup', x: 21, y: 7, state: 'terminal' } },
      { tex: 'chairBack', x: 19, y: 8, w: 1, h: 1, solid: false },
      { tex: 'chairBack', x: 21, y: 8, w: 1, h: 1, solid: false },
      // Pasillo de racks y el rincón de Pablo (escritorio lateral, mira a la izquierda)
      { tex: 'rackBase', x: 17, y: 11, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 6 },
      { tex: 'rackBase', x: 18, y: 11, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 7 },
      { tex: 'cabinet', x: 17, y: 13, w: 1, h: 1, act: 'cabinet' },
      { tex: 'deskV', x: 21, y: 11, w: 1, h: 2, act: 'pablo' },
      { tex: 'laptopR', x: 21, y: 11, decor: true, z: 13, dy: 12 },
      { tex: 'chairL', x: 22, y: 11, decor: true, z: 11.5, dy: 4 },
      { tex: 'plant', x: 22, y: 13, w: 1, h: 1, act: 'plant' },
    ],
    npcs: [
      { id: 'camila', x: 14, y: 6, dir: 'left', act: 'camila' },
      // Cameo: Pablo Videla, hacker ético, en su rincón de la sala de servidores
      { id: 'pablo', x: 22, y: 11, dir: 'left', act: 'pablo', seated: true, seatDy: 4 },
    ],
  },

  // ═════════════════════════ GERENCIA ═════════════════════════
  gerencia: {
    name: L('Gerencia', 'Management', 'Gerência'),
    alarm: (f) => !f.contain,
    grid() {
      const g = base('r', { windowsRight: true });
      g[2][3] = 'X';
      return g;
    },
    exits: [{ x: 3, y: 2, to: 'office', at: { x: 8, y: 3, dir: 'down' }, sign: L('OFICINA', 'OFFICE', 'ESCRITÓRIO'), label: L('Puerta a la oficina', 'Door to the office', 'Porta para o escritório') }],
    props: [
      // Muro: acceso, estantería, pantalla de videollamadas, diplomas y pizarra
      { tex: 'bookshelf', x: 5, y: 1, w: 2, h: 2, act: 'books', wall: true },
      { tex: 'alarmLamp', x: 8, y: 2, w: 1, h: 1, act: 'alarm', wall: true, alarm: true },
      { tex: 'tvWall', x: 10, y: 1, w: 4, h: 2, act: 'tv', wall: true, tv: true },
      { tex: 'award', x: 15, y: 2, w: 1, h: 1, act: 'award', wall: true },
      { tex: 'whiteboard', x: 17, y: 1, w: 2, h: 2, act: 'cipherBoard', wall: true },
      { tex: 'award', x: 20, y: 2, w: 1, h: 1, act: 'award', wall: true },
      // Mesa de reuniones frente a la pantalla, con sillones mirando hacia la mesa
      { rug: 'exec', x: 6, y: 5, w: 10, h: 4 },
      { tex: 'execChair', x: 8, y: 5, w: 1, h: 1, solid: false },
      { tex: 'execChair', x: 13, y: 5, w: 1, h: 1, solid: false },
      { tex: 'execChairR', x: 6, y: 6, w: 1, h: 1, solid: false },
      { tex: 'meetingTable', x: 7, y: 6, w: 8, h: 2, act: 'table', acts: { '9,6': 'laptop', '9,7': 'laptop', '12,6': 'joaquinPhone', '12,7': 'joaquinPhone' } },
      { tex: 'phoneOnTable', x: 12, y: 6, decor: true, z: 8, dy: 10 },
      { tex: 'execChairL', x: 15, y: 7, w: 1, h: 1, solid: false },
      { tex: 'execChairBack', x: 9, y: 8, w: 1, h: 1, solid: false },
      { tex: 'execChairBack', x: 12, y: 8, w: 1, h: 1, solid: false },
      // Escritorio del gerente junto al ventanal, con la caja fuerte en el rincón
      { tex: 'safe', x: 22, y: 3, w: 1, h: 1, act: 'safe' },
      { tex: 'deskV', x: 21, y: 6, w: 1, h: 2, act: 'execDesk' },
      { tex: 'monitorR', x: 21, y: 6, decor: true, z: 8, dy: 6 },
      { tex: 'execChairL', x: 22, y: 6, w: 1, h: 1, solid: false },
      // Mesita redonda para conversaciones privadas
      { rug: 'exec', x: 3, y: 10, w: 3, h: 3 },
      { tex: 'execChairR', x: 3, y: 11, w: 1, h: 1, solid: false },
      { tex: 'roundTable', x: 4, y: 11, w: 1, h: 1, act: 'flowers' },
      { tex: 'execChairL', x: 5, y: 11, w: 1, h: 1, solid: false },
      // Archivadores y lámpara al otro lado
      { tex: 'cabinet', x: 1, y: 6, w: 1, h: 1, act: 'cabinet' },
      { tex: 'cabinet', x: 1, y: 7, w: 1, h: 1, act: 'cabinet' },
      { tex: 'sideTable', x: 1, y: 9, w: 1, h: 1, act: 'lamp' },
      // Sala de estar junto al ventanal
      { rug: 'exec', x: 18, y: 10, w: 5, h: 3 },
      { tex: 'armchairR', x: 18, y: 11, w: 1, h: 1, act: 'armchair' },
      { tex: 'lowTable', x: 19, y: 11, w: 2, h: 1, act: 'magazines' },
      { tex: 'sofaL', x: 22, y: 10, w: 1, h: 3, act: 'sofa' },
      { tex: 'plant', x: 1, y: 3, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 1, y: 13, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 22, y: 13, w: 1, h: 1, act: 'plant' },
    ],
    laptop: { x: 9, y: 6 },
    npcs: [{ id: 'joaquin', x: 12, y: 4, dir: 'up', act: 'joaquin' }],
  },
};
