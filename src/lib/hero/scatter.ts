export interface LetterPlacement {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  /** rad */
  angle: number;
}

/** Lleva un ángulo a (-π, π]. */
export function wrapAngle(angle: number): number {
  const twoPi = Math.PI * 2;
  let a = angle % twoPi;
  if (a <= -Math.PI) a += twoPi;
  else if (a > Math.PI) a -= twoPi;
  return a;
}

/** ¿Hay alguna letra lejos de su lugar o girada? Con tolerancia para el temblor chico. */
export function isScattered(
  letters: readonly LetterPlacement[],
  thresholdPx = 24,
  thresholdAngle = 0.35,
): boolean {
  return letters.some(
    (l) =>
      Math.hypot(l.x - l.homeX, l.y - l.homeY) > thresholdPx ||
      Math.abs(wrapAngle(l.angle)) > thresholdAngle,
  );
}

export interface Spring {
  x: number;
  v: number;
}

/** Un paso de resorte amortiguado (Euler semi-implícito) hacia `target`. */
export function springStep(
  s: Spring,
  target: number,
  dt: number,
  stiffness: number,
  damping: number,
): Spring {
  const v = s.v + (stiffness * (target - s.x) - damping * s.v) * dt;
  return { x: s.x + v * dt, v };
}
