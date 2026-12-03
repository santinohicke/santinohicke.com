// Envoltorio tipado del WASM de Icarus. No toca la física: corre `WasmSim` a paso fijo, con el autopilot
// `WasmController("pid")` o con los comandos que le pasen (modo asistido), y deja la telemetría indexada
// por nombre.
import { indexByName } from "../../lib/hero/indices";
import type { AssistState, AssistVehicle } from "../../lib/hero/assist";
import type { Quantized } from "../../lib/hero/controls";
import { skipTicks } from "../../lib/hero/start";

export type Icarus = typeof import("../../vendor/icarus/icarus_wasm.js");

/** Configuración de la portada: `training` aterriza en ~16 s desde 178 m (`easy`: ~32 s desde 813 m). */
export const HERO_CONFIG = "training";

const TELEMETRY = [
  "time",
  "x",
  "y",
  "vx",
  "vy",
  "theta",
  "omega",
  "mass",
  "propellant",
  "gimbal",
  "thrust",
  "thrust_fraction",
  "engine_on",
  "ignitions_left",
  "cm_height",
  "clearance",
] as const;
const INFO = [
  "length",
  "diameter",
  "leg_half_span",
  "dt",
  "throttle_cutoff",
  "min_throttle",
  "max_thrust",
  "gimbal_max",
  "rcs_torque",
  "initial_propellant",
] as const;

export type TelemetryField = (typeof TELEMETRY)[number];
export type TelemetryIndex = Readonly<Record<TelemetryField, number>>;
export type VehicleInfo = Readonly<Record<(typeof INFO)[number], number>>;

export interface IcarusRuntime {
  readonly icarus: Icarus;
  readonly telemetryIndex: TelemetryIndex;
  readonly infoIndex: Readonly<Record<(typeof INFO)[number], number>>;
}

/** Descarga e inicia el WASM (módulo aparte, diferido). */
export async function loadIcarus(): Promise<IcarusRuntime> {
  const icarus = await import("../../vendor/icarus/icarus_wasm.js");
  await icarus.default();
  return runtimeOf(icarus);
}

export function runtimeOf(icarus: Icarus): IcarusRuntime {
  return {
    icarus,
    telemetryIndex: indexByName(icarus.telemetryFields(), TELEMETRY),
    infoIndex: indexByName(icarus.vehicleInfoFields(), INFO),
  };
}

export function randomSeed(): bigint {
  return BigInt(Math.floor(Math.random() * 2 ** 32));
}

/**
 * Vuelo automático «ya avanzado»: el mismo episodio que haría el autopilot desde arriba, adelantado hasta que
 * falten `budgetS` segundos para posarse (ver start.ts). Un ensayo en seco con la misma semilla mide cuánto dura.
 */
export function startAutopilotFlight(
  rt: IcarusRuntime,
  seed: bigint,
  budgetS?: number,
  startAltitudeM?: number,
): Flight {
  if (startAltitudeM !== undefined && startAltitudeM > 0) {
    // Arranque por altura: adelanta con el autopilot hasta que las patas queden a `startAltitudeM`
    // (el cohete entra en escena medio recortado por el borde superior). Mismo episodio, sin tocar la física.
    const flight = new Flight(rt, seed);
    let ticks = 0;
    while (ticks < 20_000 && flight.outcome === 0 && flight.altitude > startAltitudeM) {
      flight.fastForward(1);
      ticks += 1;
    }
    return flight;
  }
  const probe = new Flight(rt, seed);
  const total = probe.runToEnd();
  const skip = probe.outcome !== 0 ? skipTicks(total, probe.info.dt, budgetS) : 0;
  probe.dispose();
  const flight = new Flight(rt, seed);
  flight.fastForward(skip);
  return flight;
}

/** Pivote del apoyo inclinado: la pata que tocó (m, mundo con y hacia arriba) y el ángulo de partida. */
export interface Tip {
  footX: number;
  groundY: number;
  /** x de esa pata en coordenadas del cuerpo (±leg_half_span). */
  low: number;
  cm: number;
  theta: number;
}

/** Pose (m, rad) del cohete pivotando sobre la pata `tip` con ángulo `phi` (de `tip.theta` a 0). */
export function tipPose(tip: Tip, phi: number): { x: number; y: number } {
  return {
    x: tip.footX - tip.low * Math.cos(phi) - tip.cm * Math.sin(phi),
    y: tip.groundY - tip.low * Math.sin(phi) + tip.cm * Math.cos(phi),
  };
}

export class Flight {
  readonly info: VehicleInfo;
  /** Telemetría del tick anterior y del actual (para interpolar al dibujar). */
  prev: Float64Array;
  cur: Float64Array;
  outcome = 0;
  /**
   * Clearance (m) que cuenta como «la plataforma». 0 en un vuelo real; en un vuelo asistido es la
   * clearance inicial: el episodio nace en el aire y la plataforma es virtual (ver stage.ts).
   */
  groundClearance = 0;
  /**
   * Altura (m) del suelo bajo el cohete respecto del suelo de arranque (`groundClearance`). 0 mientras se
   * apoya donde despegó; negativo si el piso queda más abajo (toca fuera de la plataforma). La fija stage.ts.
   */
  groundLevel = 0;
  private readonly sim: InstanceType<Icarus["WasmSim"]>;
  private controller: InstanceType<Icarus["WasmController"]> | null = null;

  constructor(
    private readonly rt: IcarusRuntime,
    seed: bigint,
  ) {
    this.sim = new rt.icarus.WasmSim(HERO_CONFIG, seed);
    const raw = this.sim.vehicleInfo();
    const info = {} as Record<(typeof INFO)[number], number>;
    for (const key of INFO) info[key] = raw[rt.infoIndex[key]] ?? Number.NaN;
    this.info = info;
    this.cur = this.sim.telemetry();
    this.prev = this.cur;
  }

  get landed(): boolean {
    return this.outcome !== 0 && this.rt.icarus.outcomeName(this.outcome) === "landed";
  }

  value(state: Float64Array, field: TelemetryField): number {
    return state[this.rt.telemetryIndex[field]] ?? Number.NaN;
  }

  /** Altura de las patas sobre el suelo que tienen debajo (m). */
  get altitude(): number {
    return this.value(this.cur, "clearance") - this.groundClearance - this.groundLevel;
  }

  get propellant(): number {
    return this.value(this.cur, "propellant");
  }

  get vehicle(): AssistVehicle {
    const i = this.info;
    return {
      length: i.length,
      maxThrust: i.max_thrust,
      minThrottle: i.min_throttle,
      throttleCutoff: i.throttle_cutoff,
      gimbalMax: i.gimbal_max,
      rcsTorque: i.rcs_torque,
    };
  }

  /** Lecturas reales del simulador (no las ruidosas del sensor) para el modo asistido. */
  assistState(): AssistState {
    const v = (f: TelemetryField): number => this.value(this.cur, f);
    return {
      altitude: this.altitude,
      x: v("x"),
      vx: v("vx"),
      vy: v("vy"),
      theta: v("theta"),
      omega: v("omega"),
      mass: v("mass"),
      cmHeight: v("cm_height"),
    };
  }

  /** Un tick. Con `command` vuela esos comandos; sin él decide el autopilot `pid` (vuelo automático). */
  tick(command: Quantized | null): void {
    if (this.outcome !== 0) return;
    let t: number;
    let g: number;
    let r: number;
    if (command) {
      [t, g, r] = command;
    } else {
      this.controller ??= new this.rt.icarus.WasmController("pid", HERO_CONFIG);
      const auto = this.controller.act(this.sim);
      [t, g, r] = [auto[0] ?? 0, auto[1] ?? 127, auto[2] ?? 127];
    }
    this.prev = this.cur;
    this.outcome = this.sim.step(t, g, r);
    this.cur = this.sim.telemetry();
  }

  /**
   * Aterrizaje virtual del vuelo asistido: el cohete queda posado, derecho y sin velocidad ni empuje.
   * Solo cambia lo que se muestra; el simulador no se toca.
   *
   * Si toca inclinado, no se endereza en el lugar: apoya la pata más baja y cae sobre ella hasta quedar
   * derecho (como un cohete real sobre sus patas). Por eso la posición final es la que resulta de pivotar
   * sobre esa pata, y devuelve el pivote para que stage.ts anime la caída. `null` si ya tocó derecho.
   */
  settle(): Tip | null {
    const v = (f: TelemetryField): number => this.value(this.cur, f);
    const theta = v("theta");
    const cm = v("cm_height");
    const x = v("x");
    const y = v("y");
    // Pata más baja, en coordenadas del cuerpo (m): con θ > 0 la nariz va a la izquierda y baja la izquierda.
    const low = theta >= 0 ? -this.info.leg_half_span : this.info.leg_half_span;
    // Mundo con y hacia arriba: punto del cuerpo (bx, −cm) rotado θ antihorario.
    const footX = x + low * Math.cos(theta) + cm * Math.sin(theta);
    const footOffsetY = low * Math.sin(theta) - cm * Math.cos(theta);
    // Suelo que tiene debajo (la plataforma o el piso), en la misma y del simulador.
    const rest = this.groundClearance + this.groundLevel;
    const groundY = y + footOffsetY - (v("clearance") - rest);

    const next = Float64Array.from(this.cur);
    const set = (f: TelemetryField, value: number): void => {
      next[this.rt.telemetryIndex[f]] = value;
    };
    for (const f of [
      "vx",
      "vy",
      "theta",
      "omega",
      "gimbal",
      "thrust",
      "thrust_fraction",
      "engine_on",
    ] as const)
      set(f, 0);
    // Derecho, con la pata que apoyó en el mismo lugar.
    set("x", footX - low);
    set("y", groundY + cm);
    set("clearance", rest);
    this.prev = next;
    this.cur = next;
    return Math.abs(theta) < 0.005 ? null : { footX, groundY, low, cm, theta };
  }

  /**
   * Despegue del vuelo asistido: tick con los comandos de `commandFor` hasta que la nave vuelve a la altura
   * del suelo subiendo (o hasta `maxTicks`). Devuelve los ticks usados; `maxTicks` si no llegó a despegar.
   */
  liftOff(commandFor: (flight: Flight) => Quantized, maxTicks: number): number {
    let ticks = 0;
    while (ticks < maxTicks) {
      this.tick(commandFor(this));
      ticks += 1;
      if (this.outcome !== 0 || (this.altitude >= 0.5 && this.value(this.cur, "vy") > 0)) break;
    }
    this.prev = this.cur;
    return ticks;
  }

  /** Vuela de un tirón hasta el final (póster de reduced-motion). Devuelve los ticks usados. */
  runToEnd(maxTicks = 20_000): number {
    let ticks = 0;
    while (ticks < maxTicks && this.outcome === 0) {
      this.tick(null);
      ticks += 1;
    }
    return ticks;
  }

  /** Adelanta `ticks` pasos con el autopilot, sin dibujar: el próximo frame ya parte de ahí. */
  fastForward(ticks: number): void {
    for (let i = 0; i < ticks && this.outcome === 0; i += 1) this.tick(null);
    this.prev = this.cur;
  }

  dispose(): void {
    this.sim.free();
    this.controller?.free();
  }
}
