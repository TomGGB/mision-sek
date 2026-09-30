// Guardado automático de la partida en curso (localStorage, siempre con try/catch).
const KEY = 'sek-mision-save-v1';

export function saveGame(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...data, v: 1, savedAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s && s.v === 1 ? s : null;
  } catch {
    return null;
  }
}

export function clearGame() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
