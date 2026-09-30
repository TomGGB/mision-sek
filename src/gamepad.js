// Soporte de control (gamepad estándar: Xbox, PlayStation, Switch Pro…).
// Traduce botones y sticks a eventos de teclado sintéticos, así todo el juego
// (menús, diálogos, puzles y minijuego) funciona con control sin cambios.
//
//   Stick izquierdo / cruceta → flechas (con diagonales)
//   A / Cruz      → Espacio (interactuar, confirmar, tajo)
//   B / Círculo   → Escape (volver)
//   X / Cuadrado  → E (interactuar, escanear)
//   Y / Triángulo → H (pista)
//   LB / RB / RT  → Shift (correr, esquivar)
//   Select / View → Tab (mochila y misiones)
//   Start / Menu  → Escape (pausa)

const BUTTONS = { 0: ' ', 1: 'Escape', 2: 'e', 3: 'h', 4: 'Shift', 5: 'Shift', 7: 'Shift', 8: 'Tab', 9: 'Escape' };
const DPAD = { 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' };
const DEAD = 0.45;
const REPEAT_DELAY = 380; // ms antes de repetir una dirección (para menús)
const REPEAT_EVERY = 110;

const down = new Map(); // key → { since, last }
let running = false;
let listeners = [];

const shiftOn = () => down.has('Shift');

function send(type, key, repeat = false) {
  const code = key === ' ' ? 'Space' : key.length === 1 ? 'Key' + key.toUpperCase() : key;
  window.dispatchEvent(new KeyboardEvent(type, { key, code, repeat, shiftKey: shiftOn() || (key === 'Shift' && type === 'keydown'), bubbles: true }));
}

function poll() {
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
  if (!pads.length) {
    for (const k of [...down.keys()]) release(k);
    running = false;
    return;
  }
  const want = new Set();
  for (const gp of pads) {
    gp.buttons.forEach((b, i) => {
      if (!b.pressed) return;
      if (BUTTONS[i]) want.add(BUTTONS[i]);
      if (DPAD[i]) want.add(DPAD[i]);
    });
    const [x = 0, y = 0] = gp.axes;
    if (Math.hypot(x, y) > DEAD) {
      // 8 direcciones: cada eje se activa si el ángulo cae en su sector
      const a = Math.atan2(y, x);
      const s = Math.round(a / (Math.PI / 4));
      const dx = [1, 1, 0, -1, -1, -1, 0, 1][(s + 8) % 8];
      const dy = [0, 1, 1, 1, 0, -1, -1, -1][(s + 8) % 8];
      if (dx > 0) want.add('ArrowRight');
      if (dx < 0) want.add('ArrowLeft');
      if (dy > 0) want.add('ArrowDown');
      if (dy < 0) want.add('ArrowUp');
    }
  }
  const now = performance.now();
  for (const k of [...down.keys()]) if (!want.has(k)) release(k);
  // Shift primero, para que las flechas ya lleven shiftKey
  for (const k of [...want].sort((a, b) => (b === 'Shift') - (a === 'Shift'))) {
    const st = down.get(k);
    if (!st) {
      down.set(k, { since: now, last: now });
      send('keydown', k);
    } else if (k.startsWith('Arrow') && now - st.since > REPEAT_DELAY && now - st.last > REPEAT_EVERY) {
      st.last = now;
      send('keydown', k, true);
    }
  }
  requestAnimationFrame(poll);
}

function release(k) {
  down.delete(k);
  send('keyup', k);
}

function start() {
  if (running) return;
  running = true;
  requestAnimationFrame(poll);
}

/** Activa el soporte de control. `onConnect(nombre)` avisa cuando se conecta uno. */
export function initGamepad(onConnect) {
  if (onConnect) listeners.push(onConnect);
  if (initGamepad.done) return;
  initGamepad.done = true;
  window.addEventListener('gamepadconnected', (e) => {
    start();
    listeners.forEach((f) => f(e.gamepad.id));
  });
  // si ya había uno conectado (y el navegador lo expone), empezar de inmediato
  if (navigator.getGamepads && [...navigator.getGamepads()].some(Boolean)) start();
}

export const gamepadActive = () => running;
