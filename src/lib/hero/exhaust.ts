// Cono del escape del motor. Acoplamiento de una sola vía: esto solo mira al cohete y devuelve un
// campo; quién lo aplica a las letras es `stage.ts`. Coordenadas en px de pantalla (y hacia abajo).

export interface ExhaustParams {
  /** Alcance del cono desde la tobera (px). */
  reachPx: number;
  /** Semiángulo del cono (rad). */
  halfAngle: number;
  /** Cambio de velocidad (m/s) por paso de física, a empuje máximo y pegado a la tobera. */
  maxDeltaV: number;
}

export interface ExhaustInput {
  nozzleX: number;
  nozzleY: number;
  /** 0 = recto hacia abajo; positivo = sentido horario en pantalla (como `ctx.rotate`). */
  angle: number;
  /** 0..1 */
  thrustFraction: number;
  engineOn: boolean;
}

export interface ExhaustField {
  active: boolean;
  originX: number;
  originY: number;
  /** Eje del cono (vector unitario, y hacia abajo). */
  axisX: number;
  axisY: number;
  reachPx: number;
  halfAngle: number;
  /** Empuje normalizado 0..1. */
  strength: number;
  maxDeltaV: number;
}

export function exhaustField(input: ExhaustInput, params: ExhaustParams): ExhaustField {
  const strength = Number.isFinite(input.thrustFraction)
    ? Math.min(Math.max(input.thrustFraction, 0), 1)
    : 0;
  return {
    active: input.engineOn && strength > 0,
    originX: input.nozzleX,
    originY: input.nozzleY,
    axisX: -Math.sin(input.angle),
    axisY: Math.cos(input.angle),
    reachPx: params.reachPx,
    halfAngle: params.halfAngle,
    strength,
    maxDeltaV: params.maxDeltaV,
  };
}

export interface Push {
  /** Cambio de velocidad (m/s) en ejes de pantalla (y hacia abajo). */
  dx: number;
  dy: number;
  magnitude: number;
}

/**
 * Empuje sobre un punto: radial desde la tobera, solo dentro del cono, proporcional al empuje y
 * decreciente con la distancia (cuadrática) y con el ángulo respecto del eje (lineal).
 */
export function exhaustPush(field: ExhaustField, x: number, y: number): Push | null {
  if (!field.active) return null;
  const rx = x - field.originX;
  const ry = y - field.originY;
  const d = Math.hypot(rx, ry);
  if (d >= field.reachPx) return null;
  const peak = field.maxDeltaV * field.strength;
  if (d < 1e-6) return { dx: field.axisX * peak, dy: field.axisY * peak, magnitude: peak };
  const cos = (rx * field.axisX + ry * field.axisY) / d;
  if (cos <= 0) return null;
  const angle = Math.acos(Math.min(cos, 1));
  if (angle >= field.halfAngle) return null;
  const radial = 1 - d / field.reachPx;
  const taper = 1 - angle / field.halfAngle;
  const magnitude = peak * radial * radial * taper;
  return { dx: (rx / d) * magnitude, dy: (ry / d) * magnitude, magnitude };
}
