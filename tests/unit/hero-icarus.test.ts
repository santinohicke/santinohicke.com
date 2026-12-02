import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import {
  WasmController,
  WasmSim,
  initSync,
  outcomeName,
  telemetryFields,
  vehicleInfoFields,
} from "../../src/vendor/icarus/icarus_wasm.js";
import { indexByName } from "../../src/lib/hero/indices";

const CONFIG = "training";

beforeAll(() => {
  initSync({
    module: readFileSync(new URL("../../src/vendor/icarus/icarus_wasm_bg.wasm", import.meta.url)),
  });
});

function fly(seed: bigint): { outcome: string; ticks: number; seconds: number } {
  const sim = new WasmSim(CONFIG, seed);
  const controller = new WasmController("pid", CONFIG);
  const time = indexByName(telemetryFields(), ["time"] as const).time;
  let ticks = 0;
  let code = 0;
  while (code === 0 && ticks < 20_000) {
    const [t = 0, g = 127, r = 127] = controller.act(sim);
    code = sim.step(t, g, r);
    ticks += 1;
  }
  const seconds = sim.telemetry()[time] ?? Number.NaN;
  const outcome = outcomeName(code);
  sim.free();
  controller.free();
  return { outcome, ticks, seconds };
}

describe("Icarus WASM commiteado (la física no se toca)", () => {
  it("expone los campos que usa la portada, por nombre", () => {
    const t = indexByName(telemetryFields(), [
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
    ] as const);
    expect(Object.keys(t)).toHaveLength(12);
    const v = indexByName(vehicleInfoFields(), [
      "length",
      "diameter",
      "leg_half_span",
      "dt",
      "throttle_cutoff",
      "initial_throttle_level",
    ] as const);
    expect(Object.keys(v)).toHaveLength(6);
  });

  it("el autopilot pid aterriza en 20 semillas de la configuración training", () => {
    const results = Array.from({ length: 20 }, (_, i) => fly(BigInt(i + 1)));
    const landed = results.filter((r) => r.outcome === "landed");
    expect(landed).toHaveLength(results.length);
    // Un aterrizaje dura entre 5 s y 40 s de simulación: sirve para el loop de ~4 s de espera.
    for (const r of landed) {
      expect(r.seconds).toBeGreaterThan(5);
      expect(r.seconds).toBeLessThan(40);
    }
  });
});
