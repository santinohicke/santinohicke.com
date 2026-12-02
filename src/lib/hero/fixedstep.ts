/** Un frame no aporta más que esto: pestañas dormidas o breakpoints no se "adelantan" después. */
export const MAX_FRAME_MS = 100;

export interface Advance {
  /** Pasos fijos a correr en este frame. */
  steps: number;
  /** Tiempo sobrante (ms) que se arrastra al próximo frame. */
  accMs: number;
}

/**
 * Suma el tiempo real de un frame al acumulador y devuelve cuántos pasos fijos correr.
 * Si se llega a `maxSteps` con atraso, el resto se descarta: la simulación se enlentece, nunca se congela.
 */
export function advance(accMs: number, deltaMs: number, stepMs: number, maxSteps: number): Advance {
  const delta = Number.isFinite(deltaMs) ? Math.min(Math.max(deltaMs, 0), MAX_FRAME_MS) : 0;
  let acc = accMs + delta;
  const steps = Math.min(Math.floor(acc / stepMs), maxSteps);
  acc -= steps * stepMs;
  if (steps === maxSteps && acc >= stepMs) acc = 0;
  return { steps, accMs: acc };
}
