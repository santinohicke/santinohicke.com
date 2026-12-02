import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import * as icarus from "../../src/vendor/icarus/icarus_wasm.js";
import { Flight, runtimeOf, type IcarusRuntime } from "../../src/components/hero/rocket";
import {
  assistCommand,
  quantizeThrottle,
  type AssistLimits,
  type AssistState,
  type AssistVehicle,
} from "../../src/lib/hero/assist";
import {
  minRunningLevel,
  NO_INTENT,
  Q_CENTER,
  Q_MAX,
  type Intent,
} from "../../src/lib/hero/controls";

const VEHICLE: AssistVehicle = {
  length: 42,
  maxThrust: 500_000,
  minThrottle: 0.4,
  throttleCutoff: -0.9,
  gimbalMax: 0.122,
  rcsTorque: 100_000,
};
const LIMITS: AssistLimits = { ceiling: 90, minX: -150, maxX: 150 };
const HOVER: AssistState = {
  altitude: 30,
  x: 0,
  vx: 0,
  vy: 0,
  theta: 0,
  omega: 0,
  mass: 30_000,
  cmHeight: 14,
};
const UP: Intent = { ...NO_INTENT, up: true };
const LEFT: Intent = { ...NO_INTENT, left: true };
const RIGHT: Intent = { ...NO_INTENT, right: true };

describe("modo asistido: intención → comandos cuantizados", () => {
  it("todos los comandos son enteros de 0 a 254 y el throttle no baja del mínimo encendido", () => {
    const floor = minRunningLevel(VEHICLE.throttleCutoff);
    for (const intent of [NO_INTENT, UP, LEFT, RIGHT, { up: true, left: true, right: false }]) {
      for (const altitude of [0, 0.5, 5, 40, 120]) {
        const cmd = assistCommand(VEHICLE, { ...HOVER, altitude }, intent, LIMITS);
        for (const q of cmd) {
          expect(Number.isInteger(q)).toBe(true);
          expect(q).toBeGreaterThanOrEqual(0);
          expect(q).toBeLessThanOrEqual(Q_MAX);
        }
        expect(cmd[0]).toBeGreaterThanOrEqual(floor);
      }
    }
  });

  it("subir pide más empuje que soltar, y soltar frena un descenso rápido", () => {
    const up = assistCommand(VEHICLE, HOVER, UP, LIMITS)[0];
    const released = assistCommand(VEHICLE, HOVER, NO_INTENT, LIMITS)[0];
    expect(up).toBeGreaterThan(released);
    // Cayendo a 12 m/s a 6 m de altura: tiene que empujar más que para sostenerse.
    const falling = assistCommand(
      VEHICLE,
      { ...HOVER, altitude: 6, vy: -12 },
      NO_INTENT,
      LIMITS,
    )[0];
    const holding = assistCommand(VEHICLE, { ...HOVER, altitude: 6, vy: -3 }, NO_INTENT, LIMITS)[0];
    expect(falling).toBeGreaterThan(holding);
  });

  it("izquierda y derecha inclinan hacia lados opuestos (gimbal), sin tocar el throttle mínimo", () => {
    const left = assistCommand(VEHICLE, HOVER, LEFT, LIMITS);
    const right = assistCommand(VEHICLE, HOVER, RIGHT, LIMITS);
    const none = assistCommand(VEHICLE, HOVER, NO_INTENT, LIMITS);
    expect(left[1]).toBeGreaterThan(Q_CENTER); // gimbal positivo: nariz a la izquierda
    expect(right[1]).toBeLessThan(Q_CENTER);
    expect(none[1]).toBe(Q_CENTER);
  });

  it("estabiliza la actitud: un cohete inclinado recibe el gimbal opuesto", () => {
    const tiltedLeft = assistCommand(VEHICLE, { ...HOVER, theta: 0.1 }, NO_INTENT, LIMITS)[1];
    const tiltedRight = assistCommand(VEHICLE, { ...HOVER, theta: -0.1 }, NO_INTENT, LIMITS)[1];
    expect(tiltedLeft).toBeLessThan(Q_CENTER);
    expect(tiltedRight).toBeGreaterThan(Q_CENTER);
  });

  it("no sube por encima del techo ni se sale por los costados", () => {
    const atCeiling = assistCommand(VEHICLE, { ...HOVER, altitude: 90, vy: 2 }, UP, LIMITS)[0];
    const belowCeiling = assistCommand(VEHICLE, { ...HOVER, altitude: 40, vy: 2 }, UP, LIMITS)[0];
    expect(atCeiling).toBeLessThan(belowCeiling);
    const atWall = assistCommand(VEHICLE, { ...HOVER, x: 149, vx: 5 }, RIGHT, LIMITS)[1];
    expect(atWall).toBeGreaterThan(Q_CENTER); // frena: inclina al lado contrario
  });

  it("cuantiza el empuje entre el mínimo y el máximo", () => {
    expect(quantizeThrottle(0, VEHICLE)).toBe(minRunningLevel(VEHICLE.throttleCutoff));
    expect(quantizeThrottle(0.4, VEHICLE)).toBe(minRunningLevel(VEHICLE.throttleCutoff));
    expect(quantizeThrottle(1, VEHICLE)).toBe(Q_MAX);
    expect(quantizeThrottle(0.7, VEHICLE)).toBeGreaterThan(quantizeThrottle(0.5, VEHICLE));
  });
});

describe("modo asistido sobre el simulador real (episodios de Icarus)", () => {
  let rt: IcarusRuntime;
  beforeAll(() => {
    icarus.initSync({
      module: readFileSync(new URL("../../src/vendor/icarus/icarus_wasm_bg.wasm", import.meta.url)),
    });
    rt = runtimeOf(icarus);
  });

  interface Log {
    maxAltitude: number;
    maxTilt: number;
    minThrottleOk: boolean;
    engineAlways: boolean;
    touched: boolean;
    touchdownSpeed: number;
    x: number;
    ticks: number;
  }

  /** Vuela `script` (intención por segundo de vuelo) y después suelta hasta tocar la plataforma virtual. */
  function fly(
    seed: bigint,
    script: readonly { seconds: number; intent: Intent }[],
    homeX?: number | undefined,
  ): { flight: Flight; log: Log } {
    const flight = new Flight(rt, seed);
    flight.groundClearance = flight.value(flight.cur, "clearance");
    const limits: AssistLimits = { ceiling: 90, minX: -150, maxX: 150, homeX };
    const dt = flight.info.dt;
    const log: Log = {
      maxAltitude: 0,
      maxTilt: 0,
      minThrottleOk: true,
      engineAlways: true,
      touched: false,
      touchdownSpeed: 0,
      x: 0,
      ticks: 0,
    };
    const step = (intent: Intent): void => {
      flight.tick(assistCommand(flight.vehicle, flight.assistState(), intent, limits));
      log.ticks += 1;
      log.maxAltitude = Math.max(log.maxAltitude, flight.altitude);
      log.maxTilt = Math.max(log.maxTilt, Math.abs(flight.value(flight.cur, "theta")));
      log.engineAlways &&= flight.value(flight.cur, "engine_on") > 0.5;
    };
    // Arranque: como en stage.ts, tick hasta que la nave vuelve a la altura de la plataforma subiendo.
    for (
      let i = 0;
      i < 600 && !(i > 0 && flight.altitude >= 0.5 && flight.value(flight.cur, "vy") > 0);
      i += 1
    )
      step(UP);
    for (const part of script) for (let i = 0; i < part.seconds / dt; i += 1) step(part.intent);
    for (let i = 0; i < 6000 && !log.touched && flight.outcome === 0; i += 1) {
      step(NO_INTENT);
      if (flight.altitude <= 0.05 && flight.value(flight.cur, "vy") <= 0.5) {
        log.touched = true;
        log.touchdownSpeed = Math.abs(flight.value(flight.cur, "vy"));
      }
    }
    log.x = flight.value(flight.cur, "x");
    return { flight, log };
  }

  it("W despega y soltar baja solo hasta la plataforma, suave y con el motor siempre encendido", () => {
    const { flight, log } = fly(7n, [{ seconds: 6, intent: UP }]);
    expect(log.maxAltitude).toBeGreaterThan(20);
    expect(log.touched).toBe(true);
    expect(log.touchdownSpeed).toBeLessThan(2.5);
    expect(log.maxTilt).toBeLessThan(0.35);
    expect(log.engineAlways).toBe(true);
    // Sin cortar el motor: no se gastó ningún encendido (training arranca con 3).
    expect(flight.value(flight.cur, "ignitions_left")).toBe(3);
    expect(flight.outcome).toBe(0);
    flight.dispose();
  });

  it("izquierda y derecha mueven el cohete de costado y suelta con estabilidad", () => {
    const base = fly(11n, [{ seconds: 4, intent: UP }]);
    const left = fly(11n, [
      { seconds: 4, intent: UP },
      { seconds: 6, intent: { up: true, left: true, right: false } },
    ]);
    const right = fly(11n, [
      { seconds: 4, intent: UP },
      { seconds: 6, intent: { up: true, left: false, right: true } },
    ]);
    expect(left.log.x).toBeLessThan(base.log.x - 15);
    expect(right.log.x).toBeGreaterThan(base.log.x + 15);
    for (const r of [left, right]) {
      expect(r.log.maxTilt).toBeLessThan(0.45);
      expect(r.log.touched).toBe(true);
      expect(r.log.touchdownSpeed).toBeLessThan(2.5);
      expect(r.log.engineAlways).toBe(true);
    }
    for (const r of [base, left, right]) r.flight.dispose();
  });

  it("se puede despegar varias veces: cada episodio nuevo arranca con 3 encendidos y combustible lleno", () => {
    for (const seed of [1n, 2n, 3n]) {
      const { flight, log } = fly(seed, [{ seconds: 3, intent: UP }]);
      expect(log.touched).toBe(true);
      expect(flight.value(flight.cur, "ignitions_left")).toBe(3);
      expect(flight.propellant).toBeGreaterThan(flight.info.initial_propellant * 0.6);
      flight.dispose();
    }
  });

  it("«Soltar» en vuelo: vuelve a la x de la plataforma mientras baja", () => {
    const { log, flight } = fly(
      5n,
      [
        { seconds: 4, intent: UP },
        { seconds: 5, intent: { up: true, left: false, right: true } },
      ],
      0,
    );
    expect(log.touched).toBe(true);
    expect(Math.abs(log.x)).toBeLessThan(40);
    flight.dispose();
  });
});
