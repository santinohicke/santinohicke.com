// Teclado → intención (subir / izquierda / derecha). La intención no manda comandos a Icarus: la traduce
// `assist.ts` a throttle, gimbal y RCS cuantizados (0..254, 127 = neutro).

export const Q_MAX = 254;
export const Q_CENTER = 127;

export type Quantized = readonly [throttle: number, gimbal: number, rcs: number];

const UP = ["ArrowUp", "KeyW"];
const DOWN = ["ArrowDown", "KeyS"];
const LEFT = ["ArrowLeft", "KeyA"];
const RIGHT = ["ArrowRight", "KeyD"];

/** Teclas que manejan el cohete (flechas y WASD). */
export const FLIGHT_KEYS: ReadonlySet<string> = new Set([...UP, ...DOWN, ...LEFT, ...RIGHT]);

/**
 * Teclas del control manual: mientras está activo se les quita la acción por defecto, o sea el scroll de la
 * página. Además de las de vuelo, la barra espaciadora (que también hace scroll).
 */
export const CONTROL_KEYS: ReadonlySet<string> = new Set([...FLIGHT_KEYS, "Space"]);

/**
 * ¿Hay que hacer `preventDefault` a esta tecla? Solo con el control manual activo, sin Ctrl/Cmd/Alt (atajos
 * del navegador) y, para la barra espaciadora, salvo sobre un botón o enlace: ahí activa el control y no
 * hace scroll.
 */
export function capturesKey(
  e: Readonly<{ code: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean }>,
  manual: boolean,
  onInteractive: boolean,
): boolean {
  if (!manual || e.ctrlKey || e.metaKey || e.altKey || !CONTROL_KEYS.has(e.code)) return false;
  return !(e.code === "Space" && onInteractive);
}

export interface Intent {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export const NO_INTENT: Intent = { up: false, down: false, left: false, right: false };

/** Nivel más bajo que mantiene el motor encendido para un umbral de corte normalizado. */
export function minRunningLevel(cutoff: number): number {
  for (let q = 0; q <= Q_MAX; q += 1) if ((q - Q_CENTER) / Q_CENTER >= cutoff) return q;
  return Q_MAX;
}

export class KeyIntent {
  private readonly held = new Set<string>();
  /** Teclas apretadas desde la última muestra, aunque ya estén sueltas (toques cortos). */
  private readonly tapped = new Set<string>();

  press(code: string): void {
    this.held.add(code);
    this.tapped.add(code);
  }

  release(code: string): void {
    this.held.delete(code);
  }

  releaseAll(): void {
    this.held.clear();
    this.tapped.clear();
  }

  private active(codes: readonly string[], includeTaps: boolean): boolean {
    return codes.some((c) => this.held.has(c) || (includeTaps && this.tapped.has(c)));
  }

  /** ¿Hay una tecla de subir apretada o tocada y todavía sin leer? */
  wantsUp(): boolean {
    return this.active(UP, true);
  }

  /** Intención de este tick. Llamar una vez por tick: consume los toques cortos. */
  sample(): Intent {
    const intent: Intent = {
      up: this.active(UP, true),
      down: this.active(DOWN, true),
      left: this.active(LEFT, true),
      right: this.active(RIGHT, true),
    };
    this.tapped.clear();
    return intent;
  }
}
