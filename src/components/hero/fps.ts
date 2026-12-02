// Overlay de fps, solo con `?fps` en la URL: para que Santino mida en su notebook.
const WINDOW = 120;

export class FpsMeter {
  private readonly el: HTMLElement;
  private readonly deltas = new Float32Array(WINDOW);
  private count = 0;
  private last: number | null = null;
  private shownAt = 0;

  private constructor(host: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "hero__fps";
    this.el.setAttribute("aria-hidden", "true");
    host.append(this.el);
  }

  /** Crea el overlay si la URL trae `?fps`; si no, devuelve null (costo cero). */
  static fromLocation(host: HTMLElement): FpsMeter | null {
    return new URLSearchParams(location.search).has("fps") ? new FpsMeter(host) : null;
  }

  /** Corta la medición (la portada se pausó): evita contar el tiempo parado como un frame lento. */
  pause(): void {
    this.last = null;
  }

  frame(now: number): void {
    if (this.last !== null) {
      this.deltas[this.count % WINDOW] = now - this.last;
      this.count += 1;
    }
    this.last = now;
    if (now - this.shownAt < 500 || this.count < 5) return;
    this.shownAt = now;
    const n = Math.min(this.count, WINDOW);
    const sorted = Array.from(this.deltas.subarray(0, n)).sort((a, b) => a - b);
    const mean = sorted.reduce((s, d) => s + d, 0) / n;
    const p95 = sorted[Math.min(n - 1, Math.floor(n * 0.95))] ?? mean;
    const fps = 1000 / mean;
    this.el.textContent = `${fps.toFixed(0)} fps · ${mean.toFixed(1)} ms · p95 ${p95.toFixed(1)} ms`;
    this.el.dataset["fps"] = fps.toFixed(1);
  }

  dispose(): void {
    this.el.remove();
  }
}
