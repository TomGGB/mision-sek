// Récords locales (localStorage, siempre con try/catch).
const KEY = 'sek-mision-records-v1';
const RANK_ORDER = { S: 0, A: 1, B: 2, C: 3 };

export function loadRecords() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(r) ? r : [];
  } catch {
    return [];
  }
}

/** Guarda una partida ganada y devuelve su posición (0 = mejor). */
export function saveRecord(rec) {
  const list = [...loadRecords(), rec].sort((a, b) => RANK_ORDER[a.rank] - RANK_ORDER[b.rank] || b.timeLeft - a.timeLeft).slice(0, 5);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
  return list.indexOf(rec);
}
