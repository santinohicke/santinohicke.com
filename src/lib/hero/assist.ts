// Modo asistido del control manual. Traduce la intención del teclado (subir / soltar / izquierda / derecha)
// a los tres comandos cuantizados de Icarus (throttle, gimbal, RCS) con estabilización de actitud.
// Solo usa la API pública del WASM: la física de Icarus no se toca.
//
// Límites de la física que condicionan el diseño (medidos, ver medicion.md §6):
//  - el motor nunca baja del 40 % de empuje mientras está encendido, y apagarlo gasta uno de sus 3
//    encendidos: la asistencia no baja del throttle mínimo encendido (nunca corta el motor);
//  - un episodio termina al primer contacto con el suelo: no hay despegue desde la plataforma. El
//    despegue lo resuelve stage.ts con un episodio nuevo y una plataforma virtual a la altura inicial.
import { minRunningLevel, Q_CENTER, Q_MAX, type Intent, type Quantized } from "./controls";

const G = 9.81;

export interface AssistVehicle {
  length: number;
  maxThrust: number;
  minThrottle: number;
  throttleCutoff: number;
  gimbalMax: number;
  rcsTorque: number;
}

export interface AssistState {
  /** Altura de las patas sobre la plataforma (virtual o real), m. */
  altitude: number;
  x: number;
  vx: number;
  vy: number;
  theta: number;
  omega: number;
  mass: number;
  /** Altura del centro de masa sobre la cola: brazo de palanca del gimbal (m). */
  cmHeight: number;
}

export interface AssistLimits {
  /** Altura máxima de las patas (m): el cohete no sale de la portada. */
  ceiling: number;
  /** Rango de x (m, mundo de Icarus) que mantiene el cohete dentro de la portada. */
  minX: number;
  maxX: number;
  /** Con esto definido y sin teclas laterales, el cohete vuelve a esa x mientras desciende. */
  homeX?: number | undefined;
}

export const TUNING = {
  /** Velocidad de ascenso con la tecla de subir (m/s). */
  climb: 9,
  /** Zona antes del techo donde el ascenso se frena (m). */
  ceilingSoft: 15,
  /** Descenso controlado: perfil de frenado y límites de velocidad (m/s, m/s²). */
  descentMax: 7,
  descentMin: 0.8,
  decel: 2.2,
  /** Con la tecla de bajar: descenso más rápido, con el mismo perfil de frenado pero más exigente. */
  fastDescentMax: 14,
  fastDecel: 4,
  kVertical: 2.2,
  /** Velocidad lateral máxima con izquierda/derecha y con el regreso a `homeX` (m/s). */
  vxMax: 18,
  vxHome: 8,
  kHome: 0.25,
  kLateral: 0.45,
  axMax: 3.2,
  axWall: 1.5,
  /** Cerca del suelo no se mueve de costado (m). */
  lowAltitude: 1.5,
  lowAltitudeBlend: 25,
  /** Tramo (m) sobre `lowAltitude` en el que la inclinación pedida baja a cero para tocar derecho. */
  uprightBlend: 6,
  tiltMax: 0.32,
  kTheta: 1.2,
  kOmega: 2.2,
  omegaMax: 0.4,
} as const;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Controlador de raíz cuadrada: lineal cerca del cero, frena con aceleración constante lejos. */
function sqrtController(error: number, kp: number, accel: number): number {
  const a = Math.abs(error);
  const linear = accel / (kp * kp);
  const out = a <= linear ? kp * a : Math.sqrt(2 * accel * (a - linear / 2));
  return Math.sign(error) * out;
}

const quantizeSigned = (unit: number): number =>
  clamp(Math.round(Q_CENTER + Q_CENTER * clamp(unit, -1, 1)), 0, Q_MAX);

/** Fracción de empuje (de `minThrottle` a 1) → nivel cuantizado, sin bajar del mínimo encendido. */
export function quantizeThrottle(
  fraction: number,
  v: Pick<AssistVehicle, "minThrottle" | "throttleCutoff">,
): number {
  const f = clamp(fraction, v.minThrottle, 1);
  const unit =
    v.minThrottle >= 1
      ? 1
      : v.throttleCutoff + ((f - v.minThrottle) / (1 - v.minThrottle)) * (1 - v.throttleCutoff);
  return clamp(Math.round(Q_CENTER + Q_CENTER * unit), minRunningLevel(v.throttleCutoff), Q_MAX);
}

/** Comandos de este tick para una intención. Llamar una vez por tick de Icarus. */
export function assistCommand(
  v: AssistVehicle,
  s: AssistState,
  intent: Intent,
  limits: AssistLimits,
): Quantized {
  const t = TUNING;

  // Vertical: velocidad objetivo → aceleración → empuje. Sin tecla de subir, baja con un perfil de frenado;
  // con la de bajar (y sin la de subir) el perfil es más rápido, pero igual llega al suelo frenado.
  const fast = intent.down && !intent.up;
  const decel = fast ? t.fastDecel : t.decel;
  const descentMax = fast ? t.fastDescentMax : t.descentMax;
  const room = Math.max(0, limits.ceiling - s.altitude);
  const profile = Math.sqrt(2 * decel * Math.max(s.altitude, 0));
  const vyTarget = intent.up
    ? t.climb * Math.min(1, room / t.ceilingSoft)
    : -clamp(profile, t.descentMin, descentMax);
  // Mientras el perfil de frenado manda, su velocidad objetivo cambia a `decel` m/s por segundo: se
  // suma como adelanto para que el control no llegue tarde.
  const feedForward = !intent.up && profile > t.descentMin && profile < descentMax ? decel : 0;
  const tilt = Math.max(Math.cos(s.theta), 0.5);
  const accelCmd = G + feedForward + t.kVertical * (vyTarget - s.vy);
  const fraction = clamp((s.mass * accelCmd) / (v.maxThrust * tilt), v.minThrottle, 1);
  const thrust = fraction * v.maxThrust;

  // Lateral: velocidad objetivo → aceleración horizontal → inclinación pedida.
  let vxTarget = 0;
  if (intent.left !== intent.right) vxTarget = (intent.right ? 1 : -1) * t.vxMax;
  else if (limits.homeX !== undefined)
    vxTarget = clamp(t.kHome * (limits.homeX - s.x), -t.vxHome, t.vxHome);
  vxTarget = Math.min(vxTarget, Math.sqrt(2 * t.axWall * Math.max(0, limits.maxX - s.x)));
  vxTarget = Math.max(vxTarget, -Math.sqrt(2 * t.axWall * Math.max(0, s.x - limits.minX)));
  vxTarget *= clamp((s.altitude - t.lowAltitude) / t.lowAltitudeBlend, 0, 1);
  const axCmd = clamp(t.kLateral * (vxTarget - s.vx), -t.axMax, t.axMax);
  // ax = −T·sin(θ)/m: ir a la izquierda (ax < 0) es inclinar la nariz a la izquierda (θ > 0).
  // Cerca del suelo la inclinación pedida se va a cero: llega derecho y apoya las dos patas (sin enderezarse
  // de golpe al posarse).
  const upright = clamp((s.altitude - t.lowAltitude) / t.uprightBlend, 0, 1);
  const thetaCmd = clamp(-Math.atan(axCmd / G), -t.tiltMax, t.tiltMax) * upright;

  // Actitud: ángulo → velocidad angular pedida → torque. Gimbal primero, RCS con lo que falte.
  const inertia = (s.mass * v.length * v.length) / 14;
  const gimbalArm = Math.max(s.cmHeight * thrust, 1);
  const gimbalTorqueMax = gimbalArm * Math.sin(v.gimbalMax);
  const alphaCap = (gimbalTorqueMax + v.rcsTorque) / inertia;
  const omegaCmd = clamp(
    sqrtController(thetaCmd - s.theta, t.kTheta, 0.5 * alphaCap),
    -t.omegaMax,
    t.omegaMax,
  );
  const torque = t.kOmega * (omegaCmd - s.omega) * inertia;
  const gimbalTorque = clamp(torque, -gimbalTorqueMax, gimbalTorqueMax);
  const gimbal = Math.asin(clamp(gimbalTorque / gimbalArm, -1, 1));
  const rcs = clamp(torque - gimbalTorque, -v.rcsTorque, v.rcsTorque) / v.rcsTorque;

  return [quantizeThrottle(fraction, v), quantizeSigned(gimbal / v.gimbalMax), quantizeSigned(rcs)];
}
