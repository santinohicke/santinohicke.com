// Decide cómo vive el ESP32 3D según el dispositivo. Pura: el elemento junta las señales y acá se decide.
export interface Esp32Signals {
  /** `canvas.getContext("webgl2" | "webgl")` devolvió un contexto. */
  webgl: boolean;
  reducedMotion: boolean;
  /** Puntero táctil primario: se rota solo en horizontal para no pisar el scroll vertical. */
  coarsePointer: boolean;
}

export interface Esp32Mode {
  /** false: queda el póster y no se baja `three`. */
  render: boolean;
  /** Autorrotación lenta hasta que la persona toca la placa. Nunca con reduced motion. */
  autoRotate: boolean;
  /** Fija el ángulo vertical: en celu la rotación es solo horizontal. */
  lockPolar: boolean;
}

export function decideEsp32Mode(s: Esp32Signals): Esp32Mode {
  return {
    render: s.webgl,
    autoRotate: s.webgl && !s.reducedMotion,
    lockPolar: s.coarsePointer,
  };
}
