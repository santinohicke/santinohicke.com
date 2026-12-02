// Cuerpo cinemático del cohete en el mundo de planck. Sigue la posición y el ángulo de Icarus en cada paso:
// empuja las letras (dinámicas) y las letras no lo afectan (un cuerpo cinemático ignora las fuerzas).
// Acoplamiento de una sola vía: este módulo solo lee la pose que le pasan; nada vuelve a Icarus.
import type * as Planck from "planck";
import { PPM, toWorldY, type PlanckApi } from "./stageworld";

export interface RocketGeometry {
  /** Medidas en px (ya con la escala metros → px aplicada). */
  lengthPx: number;
  widthPx: number;
  legHalfSpanPx: number;
}

/** Tobera (cola) del cohete en px de pantalla y ángulo antihorario de Icarus (theta). */
export interface RocketPlacement {
  x: number;
  y: number;
  theta: number;
}

const LEG_THICKNESS_PX = 3;
/** Las patas arrancan a esta fracción del largo, sobre la cola (igual que el dibujo). */
const LEG_ROOT = 0.18;

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export class RocketBody {
  private readonly body: Planck.Body;

  /** El origen del cuerpo es la tobera: el cuerpo y las patas quedan fijos respecto de ese punto. */
  constructor(
    private readonly planck: PlanckApi,
    private readonly world: Planck.World,
    private readonly stageHeightPx: number,
    geometry: RocketGeometry,
  ) {
    const { Vec2, Box, Polygon } = planck;
    this.body = world.createBody({ type: "kinematic" });
    const m = (px: number): number => px / PPM;
    const { lengthPx, widthPx, legHalfSpanPx } = geometry;
    this.body.createFixture({
      shape: new Box(m(widthPx / 2), m(lengthPx / 2), new Vec2(0, m(lengthPx / 2)), 0),
    });
    for (const side of [-1, 1]) {
      const root = widthPx / 2;
      this.body.createFixture({
        shape: new Polygon([
          new Vec2(side * m(root), m(LEG_ROOT * lengthPx)),
          new Vec2(side * m(legHalfSpanPx), 0),
          new Vec2(side * m(legHalfSpanPx - LEG_THICKNESS_PX), 0),
          new Vec2(side * m(root - LEG_THICKNESS_PX), m(LEG_ROOT * lengthPx)),
        ]),
      });
    }
  }

  get planckBody(): Planck.Body {
    return this.body;
  }

  private target(p: RocketPlacement): { pos: Planck.Vec2; angle: number } {
    return {
      pos: new this.planck.Vec2(p.x / PPM, toWorldY(this.stageHeightPx, p.y)),
      angle: p.theta,
    };
  }

  /** Salto sin empujar a nadie (episodio nuevo): posición exacta y velocidad cero. */
  teleport(p: RocketPlacement): void {
    const t = this.target(p);
    this.body.setTransform(t.pos, t.angle);
    this.body.setLinearVelocity(new this.planck.Vec2(0, 0));
    this.body.setAngularVelocity(0);
  }

  /** Lo lleva a `p` durante el próximo paso de `dt`: la velocidad es la que empuja a las letras. */
  follow(p: RocketPlacement, dt: number): void {
    const t = this.target(p);
    const cur = this.body.getPosition();
    this.body.setLinearVelocity(
      new this.planck.Vec2((t.pos.x - cur.x) / dt, (t.pos.y - cur.y) / dt),
    );
    this.body.setAngularVelocity(wrap(t.angle - this.body.getAngle()) / dt);
  }

  /** Cuerpos (cinemáticos, p. ej. letras en su lugar) que el cohete está tocando ahora. */
  overlapping(bodies: readonly Planck.Body[]): Planck.Body[] {
    const xf = this.body.getTransform();
    const hits: Planck.Body[] = [];
    for (const other of bodies) {
      const oxf = other.getTransform();
      let hit = false;
      for (let a = this.body.getFixtureList(); a && !hit; a = a.getNext()) {
        for (let b = other.getFixtureList(); b && !hit; b = b.getNext()) {
          hit = this.planck.testOverlap(a.getShape(), 0, b.getShape(), 0, xf, oxf);
        }
      }
      if (hit) hits.push(other);
    }
    return hits;
  }

  dispose(): void {
    this.world.destroyBody(this.body);
  }
}
