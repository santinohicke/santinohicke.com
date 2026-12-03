import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import * as icarus from "../../src/vendor/icarus/icarus_wasm.js";
import { Flight, runtimeOf, tipPose, type IcarusRuntime } from "../../src/components/hero/rocket";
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
const DOWN: Intent = { ...NO_INTENT, down: true };

describe("modo asistido: intención → comandos cuantizados", () => {
  it("todos los comandos son enteros de 0 a 254 y el throttle no baja del mínimo encendido", () => {
    const floor = minRunningLevel(VEHICLE.throttleCutoff);
    for (const intent of [
      NO_INTENT,
      UP,
      LEFT,
      RIGHT,
      { up: true, down: false, left: true, right: false },
    ]) {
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

  it("abajo pide una velocidad de descenso mayor que soltar: pide menos empuje a 10 m/s", () => {
    const state = { ...HOVER, altitude: 60, vy: -10 };
    const released = assistCommand(VEHICLE, state, NO_INTENT, LIMITS)[0];
    const down = assistCommand(VEHICLE, state, DOWN, LIMITS)[0];
    expect(down).toBeLessThan(released);
    // Arriba gana si se aprietan las dos.
    const both = assistCommand(VEHICLE, state, { ...UP, down: true }, LIMITS)[0];
    expect(both).toBe(assistCommand(VEHICLE, state, UP, LIMITS)[0]);
    // Cerca del suelo frena igual: el perfil lleva la velocidad a ~1 m/s, no al máximo.
    const nearGround = assistCommand(VEHICLE, { ...HOVER, altitude: 8, vy: -9 }, DOWN, LIMITS)[0];
    const cruising = assistCommand(VEHICLE, { ...HOVER, altitude: 8, vy: -3 }, DOWN, LIMITS)[0];
    expect(nearGround).toBeGreaterThan(cruising);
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
    descentTicks: number;
    /** Altura (m) de las patas sobre el suelo de despegue cuando quedó posado. */
    restAltitude: number;
    touchTilt: number;
  }

  /** Vuela `script` (intención por segundo de vuelo) y después suelta hasta tocar la plataforma virtual. */
  function fly(
    seed: bigint,
    script: readonly { seconds: number; intent: Intent }[],
    homeX?: number | undefined,
    descent: Intent = NO_INTENT,
    groundLevel = 0,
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
      descentTicks: 0,
      restAltitude: 0,
      touchTilt: 0,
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
    // Suelta (o aprieta «bajar»): el suelo puede estar más abajo que la plataforma (toque fuera de ella).
    flight.groundLevel = groundLevel;
    for (let i = 0; i < 6000 && !log.touched && flight.outcome === 0; i += 1) {
      step(descent);
      log.descentTicks += 1;
      if (flight.altitude <= 0 && flight.value(flight.cur, "vy") <= 0.5) {
        log.touched = true;
        log.touchdownSpeed = Math.abs(flight.value(flight.cur, "vy"));
        log.touchTilt = Math.abs(flight.value(flight.cur, "theta"));
        flight.settle();
        log.restAltitude = flight.value(flight.cur, "clearance") - flight.groundClearance;
      }
    }
    log.x = flight.value(flight.cur, "x");
    return { flight, log };
  }

  it("tocando con una flecha apretada llega casi derecho y el apoyo pivota sobre la pata, sin salto", () => {
    const { flight, log } = fly(11n, [{ seconds: 4, intent: UP }], undefined, RIGHT);
    expect(log.touched).toBe(true);
    expect(log.touchTilt).toBeLessThan(0.05);
    flight.dispose();

    // Apoyo inclinado a mano: la pose del pivote empieza donde estaba el cohete y termina en la posada.
    const f = new Flight(rt, 3n);
    f.groundClearance = f.value(f.cur, "clearance");
    const before = { x: f.value(f.cur, "x"), y: f.value(f.cur, "y") };
    f.cur[runtimeOf(icarus).telemetryIndex.theta] = 0.25;
    const gap = f.value(f.cur, "clearance") - f.groundClearance;
    const pivot = f.settle();
    expect(pivot).not.toBeNull();
    const start = tipPose(pivot!, pivot!.theta);
    expect(start.x).toBeCloseTo(before.x, 6);
    expect(start.y).toBeCloseTo(before.y - gap, 6);
    const end = tipPose(pivot!, 0);
    expect(end.x).toBeCloseTo(f.value(f.cur, "x"), 6);
    expect(end.y).toBeCloseTo(f.value(f.cur, "y"), 6);
    expect(f.value(f.cur, "theta")).toBe(0);
    f.dispose();
  });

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
      { seconds: 6, intent: { up: true, down: false, left: true, right: false } },
    ]);
    const right = fly(11n, [
      { seconds: 4, intent: UP },
      { seconds: 6, intent: { up: true, down: false, left: false, right: true } },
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

  it("abajo (S o flecha abajo) baja más rápido que soltar y aterriza igual de controlado", () => {
    const script = [{ seconds: 6, intent: UP }];
    const slow = fly(7n, script);
    const fast = fly(7n, script, undefined, DOWN);
    expect(fast.log.touched).toBe(true);
    expect(fast.log.descentTicks).toBeLessThan(slow.log.descentTicks * 0.8);
    expect(fast.log.touchdownSpeed).toBeLessThan(2.5);
    expect(fast.log.maxTilt).toBeLessThan(0.35);
    expect(fast.log.engineAlways).toBe(true);
    expect(fast.flight.outcome).toBe(0);
    for (const r of [slow, fast]) r.flight.dispose();
  });

  it("si toca fuera de la plataforma sigue bajando hasta el piso y se apoya ahí, no a la altura de la plataforma", () => {
    const FLOOR = -4; // el piso está 4 m más abajo que la plataforma
    const onPad = fly(7n, [{ seconds: 6, intent: UP }]);
    const onFloor = fly(7n, [{ seconds: 6, intent: UP }], undefined, NO_INTENT, FLOOR);
    expect(onPad.log.touched && onFloor.log.touched).toBe(true);
    // Apoyado en la plataforma: altura 0. En el piso: 4 m más abajo, con el mismo toque suave.
    expect(onPad.log.restAltitude).toBeCloseTo(0, 6);
    expect(onFloor.log.restAltitude).toBeCloseTo(FLOOR, 6);
    expect(onFloor.log.touchdownSpeed).toBeLessThan(2.5);
    expect(onFloor.log.descentTicks).toBeGreaterThan(onPad.log.descentTicks);
    expect(onFloor.flight.outcome).toBe(0);
    // Quedó apoyado derecho y la y bajó lo que bajó la clearance.
    expect(onFloor.flight.value(onFloor.flight.cur, "theta")).toBe(0);
    const dy =
      onPad.flight.value(onPad.flight.cur, "y") - onFloor.flight.value(onFloor.flight.cur, "y");
    expect(dy).toBeGreaterThan(3.5);
    expect(dy).toBeLessThan(4.5);
    for (const r of [onPad, onFloor]) r.flight.dispose();
  });

  it("el despegue se corta en MAX ticks si el cohete no llega a subir", () => {
    const flight = new Flight(rt, 1n);
    flight.groundClearance = flight.value(flight.cur, "clearance");
    const floor = minRunningLevel(flight.vehicle.throttleCutoff);
    // Empuje mínimo, sin subir: nunca vuelve a la altura de la plataforma subiendo.
    const used = flight.liftOff(() => [floor, Q_CENTER, Q_CENTER], 40);
    expect(used).toBe(40);
    flight.dispose();
    // Con la asistencia pidiendo subir, despega antes del límite real de la portada (600).
    const up = new Flight(rt, 1n);
    up.groundClearance = up.value(up.cur, "clearance");
    const limits: AssistLimits = { ceiling: 90, minX: -150, maxX: 150 };
    const ticks = up.liftOff((f) => assistCommand(f.vehicle, f.assistState(), UP, limits), 600);
    expect(ticks).toBeLessThan(600);
    expect(up.altitude).toBeGreaterThanOrEqual(0.5);
    up.dispose();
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
        { seconds: 5, intent: { up: true, down: false, left: false, right: true } },
      ],
      0,
    );
    expect(log.touched).toBe(true);
    expect(Math.abs(log.x)).toBeLessThan(40);
    flight.dispose();
  });
});
