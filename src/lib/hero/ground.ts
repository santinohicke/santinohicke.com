// Dónde se apoya el cohete: sobre la plataforma o, si toca fuera de ella, sobre el piso invisible (el mismo
// que usan las letras). Función pura de la geometría de la portada, sin DOM.
import type { Rect } from "./stageworld";

/** ¿El centro del cohete (x en px de la portada) está sobre la plataforma? */
export function overPad(x: number, pad: Rect): boolean {
  return x >= pad.left && x <= pad.left + pad.width;
}

/** Cuánto más abajo (px) queda el suelo bajo `x` respecto de la superficie de la plataforma. */
export function groundDropPx(x: number, pad: Rect): number {
  return overPad(x, pad) ? 0 : pad.height;
}

/**
 * Altura (m) del suelo bajo `x` respecto del suelo desde el que despegó el episodio (el vuelo asistido mide
 * todo desde ahí). `restDropPx` es cuánto más abajo que la plataforma estaba apoyado el cohete al despegar:
 * 0 si salió de la plataforma, `pad.height` si salió del piso.
 */
export function groundLevelM(restDropPx: number, x: number, pad: Rect, scale: number): number {
  return (restDropPx - groundDropPx(x, pad)) / scale;
}
