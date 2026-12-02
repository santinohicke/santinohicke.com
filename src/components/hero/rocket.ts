// Envoltorio tipado del WASM de Icarus. No toca la física: corre `WasmSim` a paso fijo, con el autopilot
// `WasmController("pid")` o con los comandos que le pasen (modo asistido), y deja la telemetría indexada
// por nombre.
import { indexByName } from "../../lib/hero/indices";
import type { AssistState, AssistVehicle } from "../../lib/hero/assist";
import type { Quantized } from "../../lib/hero/controls";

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

  /** Altura de las patas sobre la plataforma (m). */
  get altitude(): number {
    return this.value(this.cur, "clearance") - this.groundClearance;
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
   * Aterrizaje virtual del vuelo asistido: el cohete queda posado en la plataforma virtual, derecho y
   * sin velocidad ni empuje. Solo cambia lo que se muestra; el simulador no se toca.
   */
  settle(): void {
    const next = Float64Array.from(this.cur);
    const zero = (f: TelemetryField): void => {
      next[this.rt.telemetryIndex[f]] = 0;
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
      zero(f);
    next[this.rt.telemetryIndex.clearance] = this.groundClearance;
    this.prev = next;
    this.cur = next;
  }

  /** Vuela de un tirón hasta el final (póster de reduced-motion). */
  runToEnd(maxTicks = 20_000): void {
    for (let i = 0; i < maxTicks && this.outcome === 0; i += 1) this.tick(null);
  }

  dispose(): void {
    this.sim.free();
    this.controller?.free();
  }
}
