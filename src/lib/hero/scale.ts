/** Fracción del alto de la portada que mide el cohete (brief §5 pedía ~0,3; Santino lo pidió más grande el 2026-12-02). */
export const ROCKET_HEIGHT_FRACTION = 0.4;

/** Píxeles por metro para que un vehículo de `vehicleLengthM` mida `fraction` del alto de la portada. */
export function pxPerMeter(
  stageHeightPx: number,
  vehicleLengthM: number,
  fraction: number = ROCKET_HEIGHT_FRACTION,
): number {
  if (!(stageHeightPx > 0) || !(vehicleLengthM > 0) || !(fraction > 0)) {
    throw new RangeError(
      `escala inválida: alto=${stageHeightPx}, largo=${vehicleLengthM}, fracción=${fraction}`,
    );
  }
  return (fraction * stageHeightPx) / vehicleLengthM;
}

/** Cómo se ubica el mundo de Icarus (metros, y hacia arriba, x=0 en el centro de la plataforma) en la portada. */
export interface Frame {
  /** x en px (coordenadas de la portada) del centro de la plataforma. */
  originX: number;
  /** y en px de la superficie de la plataforma (y=0 de Icarus). */
  groundY: number;
  /** Píxeles por metro. */
  scale: number;
}

/** Metros de Icarus (y hacia arriba) → px de pantalla (y hacia abajo). */
export function worldToScreen(frame: Frame, x: number, y: number): { x: number; y: number } {
  return { x: frame.originX + x * frame.scale, y: frame.groundY - y * frame.scale };
}
