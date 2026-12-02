// Dibujo del cohete en el <canvas> superpuesto. Solo visual: nada de acá vuelve a la simulación.
import type { Frame } from "../../lib/hero/scale";
import type { Flight } from "./rocket";

export interface Palette {
  ink: string;
  bg: string;
}

export interface Pose {
  /** Centro de masa en px de la portada. */
  x: number;
  y: number;
  theta: number;
  gimbal: number;
  thrust: number;
  engineOn: boolean;
  /** Distancia centro de masa → cola (m). */
  cm: number;
}

export interface Nozzle {
  x: number;
  y: number;
  /** 0 = recto hacia abajo; positivo = horario en pantalla. */
  angle: number;
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Pose interpolada entre el tick anterior y el actual (`alpha` 0..1). */
export function poseAt(flight: Flight, frame: Frame, alpha: number): Pose {
  const a = Math.min(Math.max(alpha, 0), 1);
  const f = (field: Parameters<Flight["value"]>[1]): number =>
    lerp(flight.value(flight.prev, field), flight.value(flight.cur, field), a);
  return {
    x: frame.originX + f("x") * frame.scale,
    y: frame.groundY - f("y") * frame.scale,
    theta: f("theta"),
    gimbal: f("gimbal"),
    thrust: f("thrust_fraction"),
    engineOn: flight.value(flight.cur, "engine_on") > 0.5,
    cm: flight.value(flight.cur, "cm_height"),
  };
}

export function drawRocket(
  ctx: CanvasRenderingContext2D,
  pose: Pose,
  info: { length: number; diameter: number; leg_half_span: number },
  scale: number,
  palette: Palette,
): Nozzle {
  const len = info.length * scale;
  const width = Math.max(3, info.diameter * scale);
  const tail = pose.cm * scale;
  const nose = len - tail;
  const span = info.leg_half_span * scale;
  const flameAngle = -pose.theta + pose.gimbal;

  ctx.save();
  ctx.translate(pose.x, pose.y);
  // Antihorario en el mundo = rotación negativa del canvas (y hacia abajo).
  ctx.rotate(-pose.theta);

  if (pose.engineOn && pose.thrust > 0.01) {
    ctx.save();
    ctx.translate(0, tail);
    ctx.rotate(pose.gimbal);
    const flameLen = len * (0.25 + 0.55 * pose.thrust) * (0.9 + Math.random() * 0.2);
    const g = ctx.createLinearGradient(0, 0, 0, flameLen);
    g.addColorStop(0, "rgba(255, 245, 210, 0.95)");
    g.addColorStop(0.25, "rgba(255, 179, 71, 0.85)");
    g.addColorStop(1, "rgba(255, 90, 30, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-width * 0.32, 0);
    ctx.quadraticCurveTo(-width * 0.5, flameLen * 0.4, 0, flameLen);
    ctx.quadraticCurveTo(width * 0.5, flameLen * 0.4, width * 0.32, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Patas: de la parte baja del cuerpo a la altura de la cola.
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = Math.max(1.5, 0.5 * scale);
  ctx.beginPath();
  ctx.moveTo(-width / 2, tail - 0.18 * len);
  ctx.lineTo(-span, tail);
  ctx.moveTo(width / 2, tail - 0.18 * len);
  ctx.lineTo(span, tail);
  ctx.stroke();

  // Cuerpo, banda superior y aletas.
  ctx.fillStyle = palette.ink;
  ctx.fillRect(-width / 2, -nose, width, len);
  ctx.fillRect(-width * 0.7, -nose + 0.03 * len, width * 1.4, 0.035 * len);
  ctx.fillStyle = palette.bg;
  ctx.fillRect(-width / 2, -nose + 0.1 * len, width, Math.max(1, 0.012 * len));
  ctx.fillRect(-width / 2, tail - 0.1 * len, width, Math.max(1, 0.012 * len));
  ctx.restore();

  // Tobera en pantalla: la cola rotada con el cuerpo.
  return {
    x: pose.x + tail * Math.sin(pose.theta),
    y: pose.y + tail * Math.cos(pose.theta),
    angle: flameAngle,
  };
}

/** Ajusta el backing store del canvas al tamaño CSS y a la densidad de píxeles. Devuelve el ratio usado. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): number {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return dpr;
}
