// Preferencias del jugador (persisten en localStorage).
const KEY = 'sek-mision-settings-v1';

const DEFAULTS = {
  master: 8, // 0..10
  music: 6,
  sfx: 8,
  textSpeed: 1, // 0 lenta · 1 normal · 2 rápida · 3 instantánea
  run: 0, // 0 mantener Shift · 1 correr siempre
  touch: 0, // 0 automático · 1 siempre · 2 nunca
  lang: ((l) => (l.startsWith('es') ? 'es' : l.startsWith('pt') ? 'pt' : 'en'))((navigator.language || 'es').toLowerCase()), // idioma de la interfaz
};

function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { ...DEFAULTS };
  }
}

export const settings = load();

export function saveSettings() {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {}
}

export const TEXT_SPEEDS = [0.55, 1, 1.9, 1000];

export function wantsTouch() {
  if (settings.touch === 1) return true;
  if (settings.touch === 2) return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}
