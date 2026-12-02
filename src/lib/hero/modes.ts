export type HeroMode = "static" | "live-touch" | "live-desktop";

export interface ModeInput {
  reducedMotion: boolean;
  /** Viewport angosto (< 768 px). */
  narrow: boolean;
  coarsePointer: boolean;
}

/** Qué versión de la portada corresponde (brief §5, «Fallbacks»). */
export function decideMode(input: ModeInput): HeroMode {
  if (input.reducedMotion) return "static";
  return input.narrow || input.coarsePointer ? "live-touch" : "live-desktop";
}
