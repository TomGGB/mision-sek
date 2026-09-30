import { settings, saveSettings } from './settings.js';

// Idioma del juego: 'es' (español) o 'en' (inglés).
// Los textos se escriben en ambos idiomas junto al código: L('Hola', 'Hello').
export const isEn = () => settings.lang === 'en';

/** Devuelve el texto (o arreglo de páginas) en el idioma actual. */
export const L = (es, en) => (settings.lang === 'en' ? en : es);

/** Cambia de idioma y recarga: los guiones se cargan al iniciar el juego. */
export function setLang(lang) {
  if (settings.lang === lang) return;
  settings.lang = lang;
  saveSettings();
  location.reload();
}
