// Panel de telemetría (JetBrains Mono): cuatro valores y una mini gráfica que se desplaza.
// «Error del PID»: no se muestra. La API del WASM no lo expone (ver medicion.md).
import type { Flight } from "./rocket";

const SAMPLES = 150;
const REFRESH_MS = 1000 / 15;

export class TelemetryPanel {
  private readonly cells: Record<"alt" | "vy" | "thrust" | "angle", HTMLElement>;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly vy = new Float32Array(SAMPLES);
  private readonly thrust = new Float32Array(SAMPLES);
  private count = 0;
  private lastMs = Number.NEGATIVE_INFINITY;
  private ink = "currentColor";
  private accent = "currentColor";

  constructor(private readonly root: HTMLElement) {
    const cell = (key: string): HTMLElement => {
      const el = root.querySelector<HTMLElement>(`[data-t="${key}"]`);
      if (!el) throw new Error(`falta [data-t="${key}"] en el panel`);
      return el;
    };
    this.cells = { alt: cell("alt"), vy: cell("vy"), thrust: cell("thrust"), angle: cell("angle") };
    const canvas = root.querySelector<HTMLCanvasElement>("[data-t-chart]");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) throw new Error("falta el canvas de la gráfica");
    this.canvas = canvas;
    this.ctx = ctx;
    this.refreshColors();
  }

  private refreshColors(): void {
    const style = getComputedStyle(this.root);
    this.ink = style.color;
    this.accent = style.accentColor;
  }

  /** Episodio nuevo: la gráfica empieza de cero. */
  reset(): void {
    this.count = 0;
    this.lastMs = Number.NEGATIVE_INFINITY;
  }

  /** A ~15 Hz: escribe los números y redibuja la gráfica. */
  update(nowMs: number, flight: Flight): void {
    if (nowMs - this.lastMs < REFRESH_MS) return;
    this.lastMs = nowMs;
    const v = (f: Parameters<Flight["value"]>[1]): number => flight.value(flight.cur, f);
    const vy = v("vy");
    const thrustFraction = v("thrust_fraction");
    this.set(this.cells.alt, `${Math.max(0, v("clearance")).toFixed(1)} m`);
    this.set(this.cells.vy, `${vy.toFixed(1)} m/s`);
    this.set(this.cells.thrust, `${(v("thrust") / 1000).toFixed(0)} kN`);
    this.set(this.cells.angle, `${((v("theta") * 180) / Math.PI).toFixed(1)}°`);

    const i = this.count % SAMPLES;
    this.vy[i] = vy;
    this.thrust[i] = thrustFraction;
    this.count += 1;
    this.draw();
  }

  private set(el: HTMLElement, text: string): void {
    if (el.textContent !== text) el.textContent = text;
  }

  private draw(): void {
    const { canvas, ctx } = this;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      this.refreshColors();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const n = Math.min(this.count, SAMPLES);
    if (n < 2) return;
    const at = (buf: Float32Array, k: number): number => buf[(this.count - n + k) % SAMPLES] ?? 0;

    let lo = 0;
    let hi = 0;
    for (let k = 0; k < n; k += 1) {
      lo = Math.min(lo, at(this.vy, k));
      hi = Math.max(hi, at(this.vy, k));
    }
    const span = Math.max(hi - lo, 10);
    const step = w / (SAMPLES - 1);
    const x0 = w - (n - 1) * step; // la gráfica entra por la derecha y se desplaza hacia la izquierda

    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = this.ink;
    const zero = h - ((0 - lo) / span) * (h - 4) - 2;
    ctx.beginPath();
    ctx.moveTo(0, zero);
    ctx.lineTo(w, zero);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const line = (value: (k: number) => number, color: string, width: number): void => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let k = 0; k < n; k += 1) {
        const x = x0 + k * step;
        const y = value(k);
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    line((k) => h - 2 - at(this.thrust, k) * (h - 4), this.accent, 1.25);
    line((k) => h - ((at(this.vy, k) - lo) / span) * (h - 4) - 2, this.ink, 1.5);
  }
}
