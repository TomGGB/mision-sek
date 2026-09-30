import { Text } from 'pixi.js';
import { C, FONT, MONO } from './theme.js';

/** Crea un Text con opciones cortas. Solo pasa al estilo las claves definidas. */
export function txt(text, o = {}) {
  const style = {
    fontFamily: o.font ?? (o.mono ? MONO : FONT),
    fontSize: o.size ?? 20,
    fill: o.color ?? C.text,
    fontWeight: o.bold ? '700' : '400',
    align: o.align ?? 'left',
  };
  if (o.wrap) {
    style.wordWrap = true;
    style.wordWrapWidth = o.wrap;
    style.breakWords = true;
  }
  if (o.lineHeight) style.lineHeight = o.lineHeight;
  if (o.spacing) style.letterSpacing = o.spacing;
  if (o.italic) style.fontStyle = 'italic';
  if (o.shadow) style.dropShadow = { color: o.shadow, blur: 12, distance: 0, alpha: 0.9 };
  const t = new Text({ text, style, resolution: 2 });
  if (o.anchor !== undefined) Array.isArray(o.anchor) ? t.anchor.set(...o.anchor) : t.anchor.set(o.anchor);
  t.position.set(o.x ?? 0, o.y ?? 0);
  return t;
}
