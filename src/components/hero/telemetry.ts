// Panel de telemetría (JetBrains Mono): cuatro valores, sin gráfica.
// «Error del PID»: no se muestra. La API del WASM no lo expone (ver medicion.md).
import type { Flight } from "./rocket";

const REFRESH_MS = 1000 / 15;

export class TelemetryPanel {
  private readonly cells: Record<"alt" | "vy" | "thrust" | "angle", HTMLElement>;
  private lastMs = Number.NEGATIVE_INFINITY;

  constructor(root: HTMLElement) {
    const cell = (key: string): HTMLElement => {
      const el = root.querySelector<HTMLElement>(`[data-t="${key}"]`);
      if (!el) throw new Error(`falta [data-t="${key}"] en el panel`);
      return el;
    };
    this.cells = { alt: cell("alt"), vy: cell("vy"), thrust: cell("thrust"), angle: cell("angle") };
  }

  /** Episodio nuevo: refresca en el próximo frame. */
  reset(): void {
    this.lastMs = Number.NEGATIVE_INFINITY;
  }

  /** A ~15 Hz escribe los números. */
  update(nowMs: number, flight: Flight): void {
    if (nowMs - this.lastMs < REFRESH_MS) return;
    this.lastMs = nowMs;
    const v = (f: Parameters<Flight["value"]>[1]): number => flight.value(flight.cur, f);
    this.set(this.cells.alt, `${Math.max(0, flight.altitude).toFixed(1)} m`);
    this.set(this.cells.vy, `${v("vy").toFixed(1)} m/s`);
    this.set(this.cells.thrust, `${(v("thrust") / 1000).toFixed(0)} kN`);
    this.set(this.cells.angle, `${((v("theta") * 180) / Math.PI).toFixed(1)}°`);
  }

  private set(el: HTMLElement, text: string): void {
    if (el.textContent !== text) el.textContent = text;
  }
}
