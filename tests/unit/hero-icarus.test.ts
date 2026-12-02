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
import * as icarus from "../../src/vendor/icarus/icarus_wasm.js";
import { Flight, runtimeOf, startAutopilotFlight } from "../../src/components/hero/rocket";
import { indexByName } from "../../src/lib/hero/indices";
import { AUTOPILOT_RATE, LANDING_BUDGET_S } from "../../src/lib/hero/start";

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

  it("el vuelo ya avanzado se posa en ≤ 8 s con el mismo autopilot y arranca a la vista", () => {
    const rt = runtimeOf(icarus);
    for (let seed = 1n; seed <= 30n; seed += 1n) {
      const flight = startAutopilotFlight(rt, seed);
      const dt = flight.info.dt;
      // Arranca en el aire, por debajo de los ~150 m de `training` y sin haber aterrizado ya.
      expect(flight.outcome).toBe(0);
      expect(flight.altitude).toBeGreaterThan(5);
      expect(flight.altitude).toBeLessThan(40);
      expect(flight.value(flight.cur, "vy")).toBeLessThan(0);
      // Lo que falta es lo que se midió con el ensayo en seco: ≤ presupuesto, y el PID sigue aterrizando.
      const left = flight.runToEnd();
      expect(left * dt).toBeLessThanOrEqual(LANDING_BUDGET_S + 2 * dt);
      expect(left * dt).toBeLessThanOrEqual(8);
      expect(flight.landed).toBe(true);
      flight.dispose();
    }
  });

  it("entrando por el borde superior (~80 m) el PID aterriza y, a AUTOPILOT_RATE, se posa en < 12 s", () => {
    const rt = runtimeOf(icarus);
    let worst = 0;
    for (let seed = 1n; seed <= 30n; seed += 1n) {
      const flight = startAutopilotFlight(rt, seed, undefined, 81);
      expect(flight.outcome).toBe(0);
      expect(flight.altitude).toBeLessThanOrEqual(81);
      expect(flight.altitude).toBeGreaterThan(60);
      expect(flight.value(flight.cur, "vy")).toBeLessThan(0);
      const seconds = flight.runToEnd() * flight.info.dt;
      expect(flight.landed).toBe(true);
      worst = Math.max(worst, seconds / AUTOPILOT_RATE);
      flight.dispose();
    }
    expect(worst).toBeLessThan(12);
  });

  it("adelantar el episodio no cambia el resultado: el mismo vuelo, desde más abajo", () => {
    const rt = runtimeOf(icarus);
    const full = new Flight(rt, 9n);
    const ticks = full.runToEnd();
    const x = full.value(full.cur, "x");
    const skipped = startAutopilotFlight(rt, 9n);
    skipped.runToEnd();
    expect(skipped.value(skipped.cur, "x")).toBeCloseTo(x, 9);
    expect(skipped.value(skipped.cur, "time")).toBeCloseTo(full.value(full.cur, "time"), 9);
    expect(ticks).toBeGreaterThan(600);
    full.dispose();
    skipped.dispose();
  });
});
