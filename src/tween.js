const tweens = new Set();

export const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outBack: (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};

/**
 * Anima propiedades numéricas de `target`. `owner` es el display object dueño
 * (p. ej. el sprite cuando target es sprite.scale) para no tocar objetos destruidos.
 */
export function tween(target, props, { dur = 300, delay = 0, fn = ease.outCubic, owner = target } = {}) {
  return new Promise((resolve) => {
    tweens.add({ target, owner, props, from: null, dur, t: -delay, fn, resolve });
  });
}

export function wait(ms) {
  return tween({}, {}, { dur: ms });
}

export function updateTweens(ms) {
  for (const tw of tweens) {
    if (tw.owner?.destroyed) {
      tweens.delete(tw);
      continue;
    }
    tw.t += ms;
    if (tw.t < 0) continue;
    if (!tw.from) {
      tw.from = {};
      for (const k in tw.props) tw.from[k] = tw.target[k];
    }
    const p = Math.min(1, tw.t / tw.dur);
    const e = tw.fn(p);
    for (const k in tw.props) tw.target[k] = tw.from[k] + (tw.props[k] - tw.from[k]) * e;
    if (p >= 1) {
      tweens.delete(tw);
      tw.resolve();
    }
  }
}

export function clearTweens() {
  tweens.clear();
}
