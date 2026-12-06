// Mundo de planck de la portada: piso, paredes y plataforma como cuerpos estáticos. Sin DOM, así se prueba
// en Node. Unidades de planck: metros, y hacia arriba; la portada está en px con y hacia abajo (100 px = 1 m).
import type * as Planck from "planck";

export type PlanckApi = typeof Planck;

/** Píxeles por metro del mundo de planck (letras de ~0.7–1.2 m). */
export const PPM = 100;
/** Gravedad suave (m/s²). */
export const GRAVITY = 7;
/** Paso fijo de las letras y el cohete cinemático (s). */
export const STEP = 1 / 60;
export const VELOCITY_ITERATIONS = 8;
export const POSITION_ITERATIONS = 3;
/** Media altura extra de las paredes (px): bastante más que lo que sube una letra lanzada al máximo. */
const WALL_HALF_PX = 10000;

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** y de la portada (px, hacia abajo) → y del mundo (m, hacia arriba). */
export function toWorldY(stageHeightPx: number, py: number): number {
  return (stageHeightPx - py) / PPM;
}

/** y del mundo (m) → y de la portada (px). */
export function fromWorldY(stageHeightPx: number, wy: number): number {
  return stageHeightPx - wy * PPM;
}

/** Piso invisible bajo el borde inferior, paredes en los costados y la plataforma de aterrizaje. */
export function createStageWorld(
  planck: PlanckApi,
  width: number,
  height: number,
  pad: Rect,
): Planck.World {
  const world = new planck.World({ gravity: new planck.Vec2(0, -GRAVITY) });
  const fixed = world.createBody({ type: "static" });
  const slab = (cx: number, cy: number, hx: number, hy: number): void => {
    fixed.createFixture({
      shape: new planck.Box(hx / PPM, hy / PPM, new planck.Vec2(cx / PPM, toWorldY(height, cy)), 0),
      friction: 0.8,
    });
  };
  // Paredes muy altas: una letra tirada a la velocidad máxima sube ~65 m (6500 px) y no debe pasar por
  // encima de una pared y caer afuera, donde no hay piso.
  slab(width / 2, height + 100, width, 100);
  slab(-100, height / 2 - WALL_HALF_PX, 100, WALL_HALF_PX + height * 3);
  slab(width + 100, height / 2 - WALL_HALF_PX, 100, WALL_HALF_PX + height * 3);
  slab(pad.left + pad.width / 2, pad.top + pad.height / 2, pad.width / 2, pad.height / 2);
  return world;
}
