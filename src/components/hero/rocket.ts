// Envoltorio tipado del WASM de Icarus. No toca la física: corre `WasmSim` + `WasmController("pid")`
// a paso fijo y deja la telemetría lista, indexada por nombre.
import { indexByName } from "../../lib/hero/indices";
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
  "gimbal",
  "thrust",
  "thrust_fraction",
  "engine_on",
  "cm_height",
  "clearance",
] as const;
const INFO = [
  "length",
  "diameter",
  "leg_half_span",
  "dt",
  "throttle_cutoff",
  "initial_throttle_level",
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
  /** Último comando del autopilot (punto de partida del control manual). */
  lastAuto: Quantized = [127, 127, 127];
  outcome = 0;
  private readonly sim: InstanceType<Icarus["WasmSim"]>;
  private readonly controller: InstanceType<Icarus["WasmController"]>;

  constructor(
    private readonly rt: IcarusRuntime,
    seed: bigint,
  ) {
    this.sim = new rt.icarus.WasmSim(HERO_CONFIG, seed);
    this.controller = new rt.icarus.WasmController("pid", HERO_CONFIG);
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

  /** Un tick. El autopilot decide siempre (así su estado interno sigue al día); `manual` lo reemplaza. */
  tick(manual: Quantized | null): void {
    if (this.outcome !== 0) return;
    const auto = this.controller.act(this.sim);
    this.lastAuto = [auto[0] ?? 0, auto[1] ?? 127, auto[2] ?? 127];
    const [t, g, r] = manual ?? this.lastAuto;
    this.prev = this.cur;
    this.outcome = this.sim.step(t, g, r);
    this.cur = this.sim.telemetry();
  }

  /** Vuela de un tirón hasta el final (póster de reduced-motion). */
  runToEnd(maxTicks = 20_000): void {
    for (let i = 0; i < maxTicks && this.outcome === 0; i += 1) this.tick(null);
  }

  dispose(): void {
    this.sim.free();
    this.controller.free();
  }
}
