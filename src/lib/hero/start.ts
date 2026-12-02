// Arranque del vuelo automático «ya avanzado»: con `training` el PID de Icarus necesita ~16 s y casi la mitad
// son el tramo final, lento. Para que el cohete se vea apenas se abre la página y quede posado en pocos
// segundos, el episodio se adelanta (con el mismo autopilot, sin tocar la física) hasta que falten
// `budgetS` segundos de vuelo. Icarus es determinista por semilla, así que se sabe cuánto dura de antemano.

/** Segundos de vuelo que quedan a la vista desde el primer frame (objetivo del intent: posado en ≤ 8 s). */
export const LANDING_BUDGET_S = 6.5;

/** Ticks que hay que adelantar un episodio de `totalTicks` para que queden `budgetS` segundos (paso `dt`). */
export function skipTicks(
  totalTicks: number,
  dt: number,
  budgetS: number = LANDING_BUDGET_S,
): number {
  if (!(dt > 0) || !(totalTicks > 0)) return 0;
  return Math.max(0, totalTicks - Math.ceil(budgetS / dt));
}
