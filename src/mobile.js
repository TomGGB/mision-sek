import { L } from './i18n.js';

// Ajustes para celulares y tablets: sin zoom ni scroll accidental, aviso para
// girar el teléfono en vertical y pantalla completa horizontal al primer toque.

const isTouch = () => 'ontouchstart' in window || navigator.maxTouchPoints > 0;

export function initMobile() {
  const css = document.createElement('style');
  css.textContent = `
    html, body { overscroll-behavior: none; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
    canvas { touch-action: none; }
    #rotate-hint { position: fixed; inset: 0; z-index: 10; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
      background: #0a0a0a; color: #fafafa; font-family: 'VT323', monospace; font-size: 30px; text-align: center; padding: 24px; }
    #rotate-hint b { color: #00e77c; font-weight: normal; letter-spacing: 3px; }
    #rotate-hint .phone { width: 46px; height: 78px; border: 4px solid #00e77c; border-radius: 8px; animation: sek-rot 2s ease-in-out infinite; }
    @keyframes sek-rot { 0%, 30% { transform: rotate(0deg); } 60%, 100% { transform: rotate(-90deg); } }
    @media (orientation: portrait) and (max-width: 900px) { body.sek-touch #rotate-hint { display: flex; } }
  `;
  document.head.appendChild(css);
  if (!isTouch()) return;
  document.body.classList.add('sek-touch');

  const hint = document.createElement('div');
  hint.id = 'rotate-hint';
  hint.innerHTML = `<div class="phone"></div><b>${L('GIRA TU TELÉFONO', 'ROTATE YOUR PHONE', 'GIRE SEU CELULAR')}</b><span>${L('El juego se ve mejor en horizontal.', 'The game plays best in landscape.', 'O jogo fica melhor na horizontal.')}</span>`;
  document.body.appendChild(hint);

  // evita el zoom con doble toque y con pellizco (iOS ignora user-scalable=no)
  let lastTap = 0;
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now();
      if (now - lastTap < 320) e.preventDefault();
      lastTap = now;
    },
    { passive: false },
  );
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // pantalla completa horizontal al primer toque (Android; iOS no lo permite)
  const goFull = async () => {
    const el = document.documentElement;
    try {
      if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation?.lock?.('landscape');
    } catch {}
  };
  window.addEventListener('pointerup', goFull, { once: true });
}
