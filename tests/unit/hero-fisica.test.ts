import * as planck from "planck";
import { describe, expect, it } from "vitest";
import { RocketBody } from "../../src/lib/hero/rocketbody";
import { PPM, STEP, createStageWorld, fromWorldY, toWorldY } from "../../src/lib/hero/stageworld";

const WIDTH = 1200;
const HEIGHT = 700;
const PAD = { left: 700, top: HEIGHT - 12, width: 280, height: 12 };
/** Cohete de ~210 px (30 % de 700) con patas de ±58 px, como en la portada. */
const GEOMETRY = { lengthPx: 210, widthPx: 18.5, legHalfSpanPx: 45 };

function setup() {
  const world = createStageWorld(planck, WIDTH, HEIGHT, PAD);
  const rocket = new RocketBody(planck, world, HEIGHT, GEOMETRY);
  return { world, rocket };
}

/** Letra de ~90×110 px en (x, y) de la portada: dinámica, como las que ya fueron tocadas. */
function letterAt(world: planck.World, x: number, y: number, type: planck.BodyType = "dynamic") {
  const body = world.createBody({
    type,
    position: new planck.Vec2(x / PPM, toWorldY(HEIGHT, y)),
  });
  body.createFixture({
    shape: new planck.Box(0.45, 0.55),
    density: 1,
    friction: 0.7,
    restitution: 0.35,
  });
  return body;
}

const screenX = (b: planck.Body): number => b.getPosition().x * PPM;
const screenY = (b: planck.Body): number => fromWorldY(HEIGHT, b.getPosition().y);

describe("cuerpo cinemático del cohete (planck)", () => {
  it("empuja una letra que está en su camino", () => {
    const { world, rocket } = setup();
    const letter = letterAt(world, 400, 560);
    // Deja que la letra se asiente sobre el piso.
    for (let i = 0; i < 120; i += 1) world.step(STEP, 8, 3);
    const restX = screenX(letter);
    // Tobera del cohete a la izquierda de la letra, a la altura del piso, avanzando 120 px/s hacia ella.
    let x = 250;
    const y = HEIGHT - 4;
    rocket.teleport({ x, y, theta: 0 });
    for (let i = 0; i < 360; i += 1) {
      x += 2;
      rocket.follow({ x, y, theta: 0 }, STEP);
      world.step(STEP, 8, 3);
    }
    expect(screenX(letter)).toBeGreaterThan(restX + 80);
  });

  it("las letras no afectan al cohete: queda exactamente donde Icarus lo pone", () => {
    const { world, rocket } = setup();
    const letter = letterAt(world, 400, 500);
    letter.setLinearVelocity(new planck.Vec2(-8, 0)); // la letra se lanza contra el cohete
    rocket.teleport({ x: 340, y: HEIGHT - 4, theta: 0 });
    for (let i = 0; i < 90; i += 1) {
      rocket.follow({ x: 340, y: HEIGHT - 4, theta: 0 }, STEP);
      world.step(STEP, 8, 3);
    }
    const p = rocket.planckBody.getPosition();
    expect(p.x * PPM).toBeCloseTo(340, 3);
    expect(fromWorldY(HEIGHT, p.y)).toBeCloseTo(HEIGHT - 4, 3);
    expect(rocket.planckBody.getAngle()).toBeCloseTo(0, 6);
    expect(rocket.planckBody.getType()).toBe("kinematic");
  });

  it("sigue el ángulo de Icarus (antihorario positivo)", () => {
    const { world, rocket } = setup();
    rocket.teleport({ x: 300, y: 400, theta: 0 });
    for (let i = 0; i < 30; i += 1) {
      rocket.follow({ x: 300, y: 400, theta: 0.3 }, STEP);
      world.step(STEP, 8, 3);
    }
    expect(rocket.planckBody.getAngle()).toBeCloseTo(0.3, 3);
  });

  it("aterrizando sobre letras en la plataforma las despeja: ninguna queda dentro del cuerpo", () => {
    const { world, rocket } = setup();
    const padCenter = PAD.left + PAD.width / 2;
    // Tres letras sobre la plataforma, debajo de donde va a bajar el cohete.
    const letters = [padCenter - 60, padCenter, padCenter + 70].map((x) =>
      letterAt(world, x, PAD.top - 56),
    );
    for (let i = 0; i < 120; i += 1) world.step(STEP, 8, 3);
    // El cohete baja desde arriba a ~25 px/s sobre el centro y se posa con la tobera en la superficie.
    let y = PAD.top - 320;
    rocket.teleport({ x: padCenter, y, theta: 0 });
    for (let i = 0; i < 1400; i += 1) {
      y = Math.min(PAD.top, y + 25 / 60);
      rocket.follow({ x: padCenter, y, theta: 0 }, STEP);
      world.step(STEP, 8, 3);
    }
    for (const l of letters) {
      expect(Number.isFinite(l.getPosition().x) && Number.isFinite(l.getPosition().y)).toBe(true);
      // Ninguna letra con su centro dentro del cuerpo del cohete (ancho 18,5 px, de la tobera hacia arriba).
      const insideBody =
        Math.abs(screenX(l) - padCenter) < GEOMETRY.widthPx / 2 &&
        screenY(l) < PAD.top &&
        screenY(l) > PAD.top - GEOMETRY.lengthPx;
      expect(insideBody).toBe(false);
    }
    expect(y).toBe(PAD.top);
  });

  it("overlapping detecta lo que el cohete toca y nada más", () => {
    const { world, rocket } = setup();
    const near = letterAt(world, 330, 560, "kinematic");
    const far = letterAt(world, 900, 560, "kinematic");
    rocket.teleport({ x: 300, y: 600, theta: 0 });
    expect(rocket.overlapping([near, far])).toEqual([near]);
  });
});

describe("mundo de la portada (planck)", () => {
  it("una letra tirada al máximo hacia arriba no pasa por encima de las paredes", () => {
    const world = createStageWorld(planck, WIDTH, HEIGHT, PAD);
    // ~30 m/s es MAX_THROW de letters.ts: sube ~6000 px, mucho más que la portada.
    const throws: [number, number, number][] = [
      [600, 2, 30],
      [600, 6, 29],
      [300, -4, 30],
    ];
    const letters = throws.map(([x, vx, vy]) => {
      const b = letterAt(world, x, 200);
      b.setLinearVelocity(new planck.Vec2(vx, vy));
      return b;
    });
    for (let i = 0; i < 60 * 25; i += 1) world.step(STEP, 8, 3);
    for (const b of letters) {
      expect(screenX(b)).toBeGreaterThan(0);
      expect(screenX(b)).toBeLessThan(WIDTH);
      expect(screenY(b)).toBeGreaterThan(0);
      expect(screenY(b)).toBeLessThan(HEIGHT);
    }
  });
});
