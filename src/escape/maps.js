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
    name: L('Recepción', 'Reception'),
    alarm: () => false,
    grid() {
      const g = base('m', { windowsLeft: true });
      for (let x = 10; x <= 13; x++) g[14][x] = 'V';
      g[2][19] = 'X';
      return g;
    },
    exits: [{ x: 19, y: 2, to: 'office', at: { x: 13, y: 13, dir: 'up' }, req: 'act1' }],
    props: [
      { tex: 'logoWall', x: 10, y: 1, w: 4, h: 2, act: 'logo', wall: true },
      { tex: 'cctv', x: 3, y: 1, w: 2, h: 2, act: 'cctv', wall: true, anim: 'cctv' },
      { tex: 'posterRed', x: 7, y: 2, w: 1, h: 1, act: 'lobbyPoster', wall: true },
      { tex: 'wallDoor', x: 19, y: 1, w: 1, h: 2, wall: true, noCell: true },
      { tex: 'poster', x: 16, y: 2, w: 1, h: 1, act: 'poster', wall: true },
      { tex: 'counter', x: 8, y: 5, w: 8, h: 1, act: 'luis', acts: { '9,5': 'logbook', '13,5': 'visitorPC', '14,5': 'receptionPhone' }, monitor: { id: 'visitor', x: 13, y: 5, state: 'on' } },
      { tex: 'deskPhoneSmall', x: 14, y: 5, decor: true, z: 6, dy: -18, ring: true },
      { tex: 'wifiSign', x: 21, y: 2, w: 1, h: 1, act: 'wifiSign', wall: true },
      { tex: 'plant', x: 1, y: 3, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 22, y: 3, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 1, y: 13, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 22, y: 13, w: 1, h: 1, act: 'plant' },
      { tex: 'sofa', x: 2, y: 9, w: 3, h: 1, act: 'sofa' },
      { tex: 'magazines', x: 3, y: 10, w: 1, h: 1, act: 'magazines' },
      { tex: 'usb', x: 6, y: 11, w: 1, h: 1, act: 'usb', sparkle: true, hideIf: 'usbTaken' },
      { tex: 'cooler', x: 21, y: 9, w: 1, h: 1, act: 'cooler', anim: 'bubbles' },
      { tex: 'sofa', x: 17, y: 12, w: 3, h: 1, act: 'sofa' },
    ],
    npcs: [
      { id: 'luis', x: 11, y: 4, dir: 'down', act: 'luis' },
      { id: 'marco', x: 18, y: 3, dir: 'left', act: 'marco', hideIf: 'intruder' },
    ],
  },

  // ═════════════════════════ OFICINA + SALA DE SERVIDORES ═════════════════════════
  office: {
    name: L('Oficina', 'Office'),
    alarm: (f) => !f.contain,
    grid() {
      const g = base('.', { windowsLeft: true });
      for (let y = 1; y < RH - 1; y++) {
        g[y][16] = 'T';
        for (let x = 17; x <= 22; x++) if (y > 2) g[y][x] = 's';
      }
      g[6][16] = 'D';
      g[14][13] = 'X';
      g[14][3] = 'X';
      return g;
    },
    exits: [
      { x: 13, y: 14, to: 'lobby', at: { x: 19, y: 3, dir: 'down' } },
      { x: 3, y: 14, to: 'gerencia', at: { x: 3, y: 3, dir: 'down' } },
    ],
    props: [
      { tex: 'whiteboard', x: 6, y: 1, w: 2, h: 2, act: 'whiteboard', wall: true },
      { tex: 'calendar', x: 9, y: 2, w: 1, h: 1, act: 'calendar', wall: true },
      { tex: 'poster', x: 12, y: 2, w: 1, h: 1, act: 'poster', wall: true },
      { tex: 'clockFace', x: 15, y: 2, w: 1, h: 1, act: 'clock', wall: true, clock: true },
      { tex: 'alarmLamp', x: 3, y: 2, w: 1, h: 1, act: 'alarm', wall: true, alarm: true },
      { tex: 'alarmLamp', x: 11, y: 1, w: 1, h: 1, act: 'alarm', wall: true, alarm: true },
      { tex: 'posterRed', x: 19, y: 2, w: 1, h: 1, act: 'poster2', wall: true },
      { tex: 'alarmLamp', x: 22, y: 2, w: 1, h: 1, act: 'alarm', wall: true, alarm: true },
      { tex: 'plant', x: 1, y: 3, w: 1, h: 1, act: 'plant' },
      { tex: 'cooler', x: 14, y: 3, w: 1, h: 1, act: 'cooler', anim: 'bubbles' },
      { tex: 'coffee', x: 13, y: 3, w: 1, h: 1, act: 'coffee' },
      { tex: 'sofa', x: 2, y: 5, w: 3, h: 1, act: 'sofa' },
      { tex: 'roundTable', x: 3, y: 8, w: 1, h: 1, act: 'flowers' },
      { tex: 'trash', x: 8, y: 5, w: 1, h: 1, act: 'trash' },
      { tex: 'deskPhoto', x: 9, y: 5, w: 2, h: 1, acts: { '9,5': 'pcPedro', '10,5': 'photo' }, monitor: { id: 'pedro', x: 9, y: 5 } },
      { tex: 'chair', x: 9, y: 6, w: 1, h: 1, solid: false },
      { tex: 'deskMug', x: 12, y: 5, w: 2, h: 1, acts: { '12,5': 'pcCamila', '13,5': 'mug' }, monitor: { id: 'camila', x: 12, y: 5 } },
      { tex: 'chair', x: 12, y: 6, w: 1, h: 1, solid: false },
      { tex: 'deskPapers', x: 9, y: 9, w: 2, h: 1, act: 'papers' },
      { tex: 'chair', x: 10, y: 10, w: 1, h: 1, solid: false },
      { tex: 'desk', x: 12, y: 9, w: 2, h: 1, acts: { '12,9': 'pcAndres', '13,9': 'stickyNote' }, monitor: { id: 'andres', x: 12, y: 9, state: 'off' } },
      { tex: 'stickyNote', x: 13, y: 9, decor: true, z: 10, hideIf: 'noteDone' },
      { tex: 'chair', x: 12, y: 10, w: 1, h: 1, solid: false },
      { tex: 'printer', x: 15, y: 9, w: 1, h: 1, act: 'printer', anim: 'printerLed' },
      { tex: 'coatRack', x: 15, y: 12, w: 1, h: 1, act: 'coat' },
      { tex: 'shredder', x: 14, y: 12, w: 1, h: 1, act: 'shredder' },
      { tex: 'plant', x: 1, y: 11, w: 1, h: 1, act: 'plant' },
      { tex: 'bigTable', x: 5, y: 12, w: 6, h: 1, act: 'boxes' },
      // Sala de servidores
      { tex: 'rackBase', x: 17, y: 3, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 1 },
      { tex: 'rackBase', x: 18, y: 3, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 2 },
      { tex: 'rogueDevice', x: 19, y: 3, w: 1, h: 1, act: 'rogue', hideIf: 'rogueDone' },
      { tex: 'acPanel', x: 21, y: 2, w: 1, h: 1, act: 'acPanel', wall: true },
      { tex: 'rackBase', x: 20, y: 3, w: 1, h: 1, act: 'switch', anim: 'switch', seed: 3 },
      { tex: 'rackBase', x: 21, y: 3, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 4 },
      { tex: 'rackBase', x: 22, y: 3, w: 1, h: 1, act: 'rack', anim: 'rack', seed: 5 },
      { tex: 'desk', x: 17, y: 9, w: 2, h: 1, act: 'siem', monitor: { id: 'siem', x: 17, y: 9, state: 'siem' } },
      { tex: 'chair', x: 17, y: 10, w: 1, h: 1, solid: false },
      { tex: 'desk', x: 21, y: 9, w: 2, h: 1, act: 'backup', monitor: { id: 'backup', x: 21, y: 9, state: 'terminal' } },
      { tex: 'chair', x: 21, y: 10, w: 1, h: 1, solid: false },
      { tex: 'phone', x: 17, y: 12, w: 1, h: 1, act: 'phone' },
      // Puesto de Pablo: silla detrás, escritorio y su laptop con stickers
      { tex: 'chair', x: 19, y: 10, decor: true, z: 10, dy: -8 },
      { tex: 'desk', x: 19, y: 11, w: 2, h: 1, act: 'pablo' },
      { tex: 'laptopBack', x: 19, y: 11, decor: true, z: 12, dy: -14 },
      { tex: 'plant', x: 22, y: 13, w: 1, h: 1, act: 'plant' },
    ],
    npcs: [
      { id: 'camila', x: 14, y: 6, dir: 'left', act: 'camila' },
      // Cameo: Pablo Videla, hacker ético
      { id: 'pablo', x: 19, y: 10, dir: 'down', act: 'pablo', seated: true },
    ],
  },

  // ═════════════════════════ GERENCIA ═════════════════════════
  gerencia: {
    name: L('Gerencia', 'Management'),
    alarm: (f) => !f.contain,
    grid() {
      const g = base('r', { windowsRight: true });
      g[2][3] = 'X';
      return g;
    },
    exits: [{ x: 3, y: 2, to: 'office', at: { x: 3, y: 13, dir: 'up' } }],
    props: [
      { tex: 'wallDoor', x: 3, y: 1, w: 1, h: 2, wall: true, noCell: true },
      { tex: 'bookshelf', x: 5, y: 1, w: 2, h: 2, act: 'books', wall: true },
      { tex: 'tvWall', x: 10, y: 1, w: 4, h: 2, act: 'tv', wall: true, tv: true },
      { tex: 'award', x: 15, y: 2, w: 1, h: 1, act: 'award', wall: true },
      { tex: 'whiteboard', x: 17, y: 1, w: 2, h: 2, act: 'cipherBoard', wall: true },
      { tex: 'award', x: 20, y: 2, w: 1, h: 1, act: 'award', wall: true },
      { tex: 'alarmLamp', x: 8, y: 2, w: 1, h: 1, act: 'alarm', wall: true, alarm: true },
      { tex: 'meetingTable', x: 7, y: 6, w: 8, h: 2, act: 'table', acts: { '9,6': 'laptop', '9,7': 'laptop', '12,6': 'joaquinPhone', '12,7': 'joaquinPhone' } },
      { tex: 'phoneOnTable', x: 12, y: 6, decor: true, z: 8, dy: 10 },
      { tex: 'execChair', x: 8, y: 5, w: 1, h: 1, solid: false },
      { tex: 'execChair', x: 13, y: 5, w: 1, h: 1, solid: false },
      { tex: 'execChair', x: 9, y: 8, w: 1, h: 1, solid: false },
      { tex: 'execChair', x: 12, y: 8, w: 1, h: 1, solid: false },
      { tex: 'safe', x: 21, y: 4, w: 1, h: 1, act: 'safe' },
      { tex: 'plant', x: 1, y: 3, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 1, y: 13, w: 1, h: 1, act: 'plant' },
      { tex: 'plant', x: 22, y: 13, w: 1, h: 1, act: 'plant' },
      { tex: 'sofa', x: 17, y: 12, w: 3, h: 1, act: 'sofa' },
    ],
    laptop: { x: 9, y: 6 },
    npcs: [{ id: 'joaquin', x: 12, y: 4, dir: 'up', act: 'joaquin' }],
  },
};
