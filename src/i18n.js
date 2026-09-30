import { settings, saveSettings } from './settings.js';

// Idioma del juego: 'es' (español), 'en' (inglés) o 'pt' (portugués de Brasil).
// Los textos se escriben junto al código: L('Hola', 'Hello', 'Olá').
export const LANGS = [
  { id: 'es', name: 'Español', short: 'ES' },
  { id: 'en', name: 'English', short: 'EN' },
  { id: 'pt', name: 'Português', short: 'PT' },
];
export const isEn = () => settings.lang === 'en';

/** Devuelve el texto (o arreglo de páginas) en el idioma actual. Si falta el portugués, usa el inglés. */
export const L = (es, en, pt) => (settings.lang === 'en' ? en : settings.lang === 'pt' ? (pt ?? en) : es);

/** Cambia de idioma y recarga: los guiones se cargan al iniciar el juego. */
export function setLang(lang) {
  if (settings.lang === lang || !LANGS.some((l) => l.id === lang)) return;
  settings.lang = lang;
  saveSettings();
  location.reload();
}
