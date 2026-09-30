import { Application, Container, Graphics } from 'pixi.js';
import { W, H, C } from './theme.js';
import { txt } from './ui.js';
import { updateTweens, clearTweens, tween } from './tween.js';
import { TitleScene } from './scenes/TitleScene.js';

/** Fondo animado: cuadrícula + dígitos binarios cayendo. */
class Background extends Container {
  constructor() {
    super();
    const grid = new Graphics();
    for (let x = 0; x <= W; x += 40) grid.moveTo(x, 0).lineTo(x, H);
    for (let y = 0; y <= H; y += 40) grid.moveTo(0, y).lineTo(W, y);
    grid.stroke({ width: 1, color: 0xffffff, alpha: 0.03 });
    this.addChild(grid);
    this.bits = [];
    for (let i = 0; i < 46; i++) {
      const t = txt(Math.random() < 0.5 ? '0' : '1', { mono: true, size: 14 + Math.random() * 14, color: C.cyan });
      t.alpha = 0.05 + Math.random() * 0.15;
      t.position.set(Math.random() * W, Math.random() * H);
      t.speed = 10 + Math.random() * 30;
      this.bits.push(t);
      this.addChild(t);
    }
  }

  update(dt) {
    for (const b of this.bits) {
      b.y += b.speed * dt;
      if (b.y > H + 20) {
        b.y = -20;
        b.x = Math.random() * W;
      }
    }
  }
}

(async () => {
  // Espera las fuentes pixel (máx. 2,5 s: si no hay conexión se usa la fuente de respaldo)
  await Promise.race([
    Promise.all([document.fonts.load('32px "VT323"'), document.fonts.load('16px "Press Start 2P"')]).catch(() => {}),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
  const app = new Application();
  await app.init({
    resizeTo: window,
    background: C.bg,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
  });
  document.getElementById('app').appendChild(app.canvas);

  // `root` contiene todo el juego en coordenadas lógicas 1280x720 y se escala al tamaño de la ventana.
  const root = new Container();
  app.stage.addChild(root);
  const bg = new Background();
  const layer = new Container();
  root.addChild(bg, layer);

  const mask = new Graphics().rect(0, 0, W, H).fill(0xffffff);
  root.addChild(mask);
  root.mask = mask;

  function layout() {
    const s = Math.min(app.screen.width / W, app.screen.height / H);
    root.scale.set(s);
    root.position.set((app.screen.width - W * s) / 2, (app.screen.height - H * s) / 2);
  }
  app.renderer.on('resize', layout);
  layout();

  let current = null;
  const game = {
    app,
    goto(SceneClass, params) {
      clearTweens();
      if (current) {
        layer.removeChild(current);
        current.destroy({ children: true });
      }
      current = new SceneClass(game, params);
      current.alpha = 0;
      layer.addChild(current);
      tween(current, { alpha: 1 }, { dur: 250 });
    },
  };

  app.ticker.add((ticker) => {
    const dt = Math.min(ticker.deltaMS, 50) / 1000;
    updateTweens(ticker.deltaMS);
    bg.update(dt);
    current?.update?.(dt);
  });

  game.goto(TitleScene);
})();
