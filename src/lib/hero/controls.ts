// Teclado → comandos cuantizados de Icarus (0..254, 127 = neutro), muestreados una vez por tick.
// Mismo esquema que el juego de Icarus: arriba/abajo suben o bajan el empuje de a THROTTLE_STEP por tick.

export const Q_MAX = 254;
export const Q_CENTER = 127;
export const THROTTLE_STEP = 3;

export type Quantized = readonly [throttle: number, gimbal: number, rcs: number];

const UP = ["ArrowUp", "KeyW"];
const DOWN = ["ArrowDown", "KeyS"];
const LEFT = ["ArrowLeft", "KeyA"];
const RIGHT = ["ArrowRight", "KeyD"];

/** Teclas que maneja el control manual: mientras está activo se les quita la acción por defecto (scroll). */
export const CONTROL_KEYS: ReadonlySet<string> = new Set([...UP, ...DOWN, ...LEFT, ...RIGHT]);

const clamp = (v: number): number => Math.min(Q_MAX, Math.max(0, Math.round(v)));

/** Nivel más bajo que mantiene el motor encendido para un umbral de corte normalizado. */
export function minRunningLevel(cutoff: number): number {
  for (let q = 0; q <= Q_MAX; q += 1) if ((q - Q_CENTER) / Q_CENTER >= cutoff) return q;
  return Q_MAX;
}

export class InputState {
  private readonly held = new Set<string>();
  /** Teclas apretadas desde la última muestra, aunque ya estén sueltas (toques cortos). */
  private readonly tapped = new Set<string>();
  private throttle: number;

  constructor(
    initialThrottle: number,
    private readonly minRunning: number,
  ) {
    this.throttle = clamp(initialThrottle);
  }

  press(code: string): void {
    this.held.add(code);
    this.tapped.add(code);
  }

  release(code: string): void {
    this.held.delete(code);
  }

  releaseAll(): void {
    this.held.clear();
  }

  /** Episodio nuevo o toma de control: parte de `throttle` y olvida toques pendientes. */
  reset(throttle: number): void {
    this.throttle = clamp(throttle);
    this.tapped.clear();
  }

  private active(codes: readonly string[]): boolean {
    return codes.some((c) => this.held.has(c) || this.tapped.has(c));
  }

  /** Comandos de este tick. Llamar una vez por tick. */
  sample(): Quantized {
    const up = this.active(UP);
    const down = this.active(DOWN);
    if (up && !down) this.throttle = clamp(this.throttle + THROTTLE_STEP);
    // Bajar el empuje se frena en el mínimo encendido: apagar el motor sin querer termina el vuelo.
    if (down && !up)
      this.throttle = Math.max(this.minRunning, clamp(this.throttle - THROTTLE_STEP));
    // Flecha izquierda → gimbal positivo → torque antihorario (nariz a la izquierda).
    const left = this.active(LEFT);
    const right = this.active(RIGHT);
    const gimbal = left === right ? Q_CENTER : left ? Q_MAX : 0;
    this.tapped.clear();
    return [this.throttle, gimbal, Q_CENTER];
  }
}
