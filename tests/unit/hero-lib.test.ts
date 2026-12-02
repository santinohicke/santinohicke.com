import { describe, expect, it } from "vitest";
import { advance, MAX_FRAME_MS } from "../../src/lib/hero/fixedstep";
import { exhaustField, exhaustPush, type ExhaustParams } from "../../src/lib/hero/exhaust";
import { indexByName } from "../../src/lib/hero/indices";
import { decideMode } from "../../src/lib/hero/modes";
import { pxPerMeter, worldToScreen } from "../../src/lib/hero/scale";
import { isScattered, springStep, wrapAngle } from "../../src/lib/hero/scatter";
import { CONTROL_KEYS, KeyIntent, NO_INTENT, minRunningLevel } from "../../src/lib/hero/controls";

describe("escala metros → px", () => {
  it("el cohete mide 30% del alto de la portada", () => {
    // Icarus: length = 42 m. Portada de 800 px → 240 px de cohete.
    expect(pxPerMeter(800, 42) * 42).toBeCloseTo(240, 9);
  });

  it("rechaza medidas inválidas", () => {
    expect(() => pxPerMeter(0, 42)).toThrow(RangeError);
    expect(() => pxPerMeter(800, 0)).toThrow(RangeError);
    expect(() => pxPerMeter(Number.NaN, 42)).toThrow(RangeError);
  });

  it("convierte con y hacia arriba en el mundo y hacia abajo en pantalla", () => {
    const frame = { originX: 500, groundY: 700, scale: 5 };
    expect(worldToScreen(frame, 0, 0)).toEqual({ x: 500, y: 700 });
    expect(worldToScreen(frame, 10, 20)).toEqual({ x: 550, y: 600 });
    expect(worldToScreen(frame, -4, 0)).toEqual({ x: 480, y: 700 });
  });
});

describe("acumulador de paso fijo", () => {
  const STEP = 1000 / 60;

  it("no da pasos hasta juntar un paso completo", () => {
    expect(advance(0, 10, STEP, 5)).toEqual({ steps: 0, accMs: 10 });
  });

  it("da un paso y conserva el resto", () => {
    const r = advance(10, 10, STEP, 5);
    expect(r.steps).toBe(1);
    expect(r.accMs).toBeCloseTo(20 - STEP, 9);
  });

  it("recorta frames largos a MAX_FRAME_MS", () => {
    const r = advance(0, 5000, STEP, 100);
    expect(r.steps).toBe(Math.floor(MAX_FRAME_MS / STEP));
  });

  it("al llegar al máximo de pasos descarta el atraso: se enlentece, no se congela", () => {
    const r = advance(0, 100, STEP, 3);
    expect(r.steps).toBe(3);
    expect(r.accMs).toBe(0);
  });

  it("ignora tiempos negativos o no finitos", () => {
    expect(advance(5, -10, STEP, 5)).toEqual({ steps: 0, accMs: 5 });
    expect(advance(5, Number.NaN, STEP, 5)).toEqual({ steps: 0, accMs: 5 });
  });

  it("suma el mismo tiempo total sin importar los fps", () => {
    let acc = 0;
    let total = 0;
    for (let i = 0; i < 120; i += 1) {
      const r = advance(acc, 1000 / 120, STEP, 5);
      acc = r.accMs;
      total += r.steps;
    }
    expect(total).toBeGreaterThanOrEqual(59);
    expect(total).toBeLessThanOrEqual(60);
  });
});

describe("cono del escape", () => {
  const params: ExhaustParams = { reachPx: 300, halfAngle: Math.PI / 4, maxDeltaV: 0.5 };
  // Tobera en (100, 100), apuntando recto hacia abajo en pantalla (ángulo 0).
  const field = exhaustField(
    { nozzleX: 100, nozzleY: 100, angle: 0, thrustFraction: 1, engineOn: true },
    params,
  );

  it("el eje apunta hacia abajo con ángulo 0 y se inclina con el ángulo", () => {
    expect(field.axisX).toBeCloseTo(0, 9);
    expect(field.axisY).toBeCloseTo(1, 9);
    const tilted = exhaustField(
      { nozzleX: 0, nozzleY: 0, angle: Math.PI / 2, thrustFraction: 1, engineOn: true },
      params,
    );
    expect(tilted.axisX).toBeCloseTo(-1, 9);
    expect(tilted.axisY).toBeCloseTo(0, 9);
  });

  it("empuja hacia afuera de la tobera dentro del cono", () => {
    const push = exhaustPush(field, 100, 200);
    expect(push).not.toBeNull();
    expect(push?.dx).toBeCloseTo(0, 9);
    expect(push?.dy ?? 0).toBeGreaterThan(0);
  });

  it("no empuja fuera del cono, detrás de la tobera ni más lejos que el alcance", () => {
    expect(exhaustPush(field, 100, 50)).toBeNull(); // arriba de la tobera
    expect(exhaustPush(field, 300, 110)).toBeNull(); // casi horizontal: fuera del ángulo
    expect(exhaustPush(field, 100, 100 + 301)).toBeNull(); // más allá del alcance
  });

  it("el impulso decae con la distancia y crece con el empuje", () => {
    const near = exhaustPush(field, 100, 150)?.magnitude ?? 0;
    const far = exhaustPush(field, 100, 350)?.magnitude ?? 0;
    expect(near).toBeGreaterThan(far);
    expect(far).toBeGreaterThan(0);
    const half = exhaustField(
      { nozzleX: 100, nozzleY: 100, angle: 0, thrustFraction: 0.5, engineOn: true },
      params,
    );
    expect(exhaustPush(half, 100, 150)?.magnitude ?? 0).toBeCloseTo(near / 2, 9);
  });

  it("es más débil hacia el borde del cono que sobre el eje", () => {
    const axis = exhaustPush(field, 100, 200)?.magnitude ?? 0;
    const edge = exhaustPush(field, 100 + 90, 200)?.magnitude ?? 0; // ~42° del eje
    expect(edge).toBeGreaterThan(0);
    expect(edge).toBeLessThan(axis);
  });

  it("sin motor o sin empuje no hay campo", () => {
    const off = exhaustField(
      { nozzleX: 100, nozzleY: 100, angle: 0, thrustFraction: 1, engineOn: false },
      params,
    );
    expect(off.active).toBe(false);
    expect(exhaustPush(off, 100, 150)).toBeNull();
    const idle = exhaustField(
      { nozzleX: 100, nozzleY: 100, angle: 0, thrustFraction: 0, engineOn: true },
      params,
    );
    expect(exhaustPush(idle, 100, 150)).toBeNull();
  });
});

describe("detección de letras desordenadas", () => {
  const home = { homeX: 100, homeY: 50 };

  it("letras en su lugar no están desordenadas", () => {
    expect(isScattered([{ ...home, x: 100, y: 50, angle: 0 }])).toBe(false);
    expect(isScattered([])).toBe(false);
  });

  it("tolera el temblor chico", () => {
    expect(isScattered([{ ...home, x: 103, y: 52, angle: 0.02 }])).toBe(false);
  });

  it("detecta desplazamiento grande", () => {
    expect(isScattered([{ ...home, x: 100, y: 120, angle: 0 }])).toBe(true);
  });

  it("detecta una letra girada aunque esté en su lugar", () => {
    expect(isScattered([{ ...home, x: 100, y: 50, angle: 1 }])).toBe(true);
    // Una vuelta completa equivale a estar derecha.
    expect(isScattered([{ ...home, x: 100, y: 50, angle: Math.PI * 2 }])).toBe(false);
  });

  it("basta una letra fuera de lugar", () => {
    const ok = { ...home, x: 100, y: 50, angle: 0 };
    expect(isScattered([ok, ok, { ...home, x: 400, y: 50, angle: 0 }])).toBe(true);
  });
});

describe("resorte y ángulos", () => {
  it("wrapAngle lleva a (-π, π]", () => {
    expect(wrapAngle(Math.PI * 2)).toBeCloseTo(0, 9);
    expect(wrapAngle(Math.PI * 3)).toBeCloseTo(Math.PI, 9);
    expect(wrapAngle(-Math.PI * 2.5)).toBeCloseTo(-Math.PI / 2, 9);
  });

  it("el resorte amortiguado converge al destino", () => {
    let s = { x: 300, v: 0 };
    for (let i = 0; i < 180; i += 1) s = springStep(s, 0, 1 / 60, 140, 20);
    expect(Math.abs(s.x)).toBeLessThan(0.5);
    expect(Math.abs(s.v)).toBeLessThan(0.5);
  });
});

describe("índices por nombre", () => {
  it("resuelve por nombre, no por posición", () => {
    const ix = indexByName(["b", "a", "c"], ["a", "c"] as const);
    expect(ix).toEqual({ a: 1, c: 2 });
  });

  it("falla si falta un campo", () => {
    expect(() => indexByName(["a"], ["a", "z"] as const)).toThrow(/z/);
  });
});

describe("modo de la portada", () => {
  it("reduced-motion manda sobre todo", () => {
    expect(decideMode({ reducedMotion: true, narrow: false, coarsePointer: false })).toBe("static");
    expect(decideMode({ reducedMotion: true, narrow: true, coarsePointer: true })).toBe("static");
  });

  it("celu o touch → live-touch; desktop → live-desktop", () => {
    expect(decideMode({ reducedMotion: false, narrow: true, coarsePointer: false })).toBe(
      "live-touch",
    );
    expect(decideMode({ reducedMotion: false, narrow: false, coarsePointer: true })).toBe(
      "live-touch",
    );
    expect(decideMode({ reducedMotion: false, narrow: false, coarsePointer: false })).toBe(
      "live-desktop",
    );
  });
});

describe("control manual (teclas → intención)", () => {
  it("sin teclas no hay intención", () => {
    expect(new KeyIntent().sample()).toEqual(NO_INTENT);
  });

  it("W y flecha arriba suben; A/D y las flechas izquierda/derecha mueven", () => {
    const keys = new KeyIntent();
    keys.press("KeyW");
    expect(keys.sample()).toEqual({ up: true, left: false, right: false });
    keys.release("KeyW");
    keys.press("ArrowUp");
    keys.press("ArrowLeft");
    expect(keys.sample()).toEqual({ up: true, left: true, right: false });
    keys.releaseAll();
    keys.press("KeyD");
    expect(keys.sample()).toEqual({ up: false, left: false, right: true });
  });

  it("al soltar la tecla deja de haber intención", () => {
    const keys = new KeyIntent();
    keys.press("KeyW");
    keys.sample();
    keys.release("KeyW");
    expect(keys.sample().up).toBe(false);
  });

  it("un toque corto entre dos muestras cuenta una vez", () => {
    const keys = new KeyIntent();
    keys.press("ArrowRight");
    keys.release("ArrowRight");
    expect(keys.wantsUp()).toBe(false);
    expect(keys.sample().right).toBe(true);
    expect(keys.sample().right).toBe(false);
  });

  it("wantsUp mira sin consumir", () => {
    const keys = new KeyIntent();
    keys.press("KeyW");
    keys.release("KeyW");
    expect(keys.wantsUp()).toBe(true);
    expect(keys.wantsUp()).toBe(true);
    keys.sample();
    expect(keys.wantsUp()).toBe(false);
  });

  it("solo W A D y las flechas tienen acción por defecto bloqueada; S y abajo no", () => {
    expect(CONTROL_KEYS.has("KeyW") && CONTROL_KEYS.has("ArrowLeft")).toBe(true);
    expect(CONTROL_KEYS.has("KeyS") || CONTROL_KEYS.has("ArrowDown")).toBe(false);
  });

  it("minRunningLevel respeta el corte normalizado", () => {
    expect(minRunningLevel(-0.9)).toBe(13);
    expect(minRunningLevel(-2)).toBe(0);
  });
});
