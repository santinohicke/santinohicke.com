// Letras con física (planck). El <h1> real queda en el DOM; acá se crea un overlay `aria-hidden` con un
// <span> por letra, exactamente sobre cada glifo. No importa nada de rocket.ts ni de exhaust.ts: el
// escape llega como una función ya calculada (acoplamiento de una sola vía; lo conecta stage.ts).
// El mundo de planck lo crea stage.ts y lo comparte con el cuerpo cinemático del cohete.
import type * as Planck from "planck";
import {
  isScattered,
  springStep,
  wrapAngle,
  type LetterPlacement,
  type Spring,
} from "../../lib/hero/scatter";
import { PPM, STEP, fromWorldY, toWorldY, type PlanckApi } from "../../lib/hero/stageworld";

const MAX_THROW = 30; // m/s
const WAKE_DELTA_V = 0.02; // m/s por paso: debajo de esto el escape no despierta a una letra quieta
const SPRING_K = 140;
const SPRING_C = 20;

type State = "home" | "free" | "held" | "returning";

interface Letter {
  el: HTMLSpanElement;
  body: Planck.Body;
  state: State;
  /** Centro del collider en su lugar (px, coordenadas de la portada). */
  homeX: number;
  homeY: number;
  /** Pivote local (px): centro del collider dentro de la caja del span. */
  pivotX: number;
  pivotY: number;
  /** Masa 2D (densidad 1 × área en m²) para convertir Δv en impulso. */
  mass: number;
  sx: Spring;
  sy: Spring;
  sa: Spring;
  lastCss: string;
  /** Transform del span en su lugar. */
  homeCss: string;
}

/** Cambio de velocidad (m/s, ejes de pantalla) que el escape le da a un punto; null si no lo alcanza. */
export type PushAt = (x: number, y: number) => { dx: number; dy: number; magnitude: number } | null;

export interface LettersOptions {
  planck: PlanckApi;
  world: Planck.World;
  stage: HTMLElement;
  heading: HTMLElement;
  onScatteredChange: (scattered: boolean) => void;
}

interface Grab {
  letter: Letter;
  pointerId: number;
  offsetX: number;
  offsetY: number;
  targetX: number;
  targetY: number;
  samples: { t: number; x: number; y: number }[];
}

export class Letters {
  private readonly planck: PlanckApi;
  private readonly world: Planck.World;
  private readonly overlay: HTMLDivElement;
  private readonly letters: Letter[] = [];
  private readonly height: number;
  private grab: Grab | null = null;
  private scattered = false;
  private checkCountdown = 0;

  constructor(private readonly opts: LettersOptions) {
    const { planck, world, stage, heading } = opts;
    this.planck = planck;
    this.world = world;
    const stageRect = stage.getBoundingClientRect();
    this.height = stageRect.height;

    this.overlay = document.createElement("div");
    this.overlay.className = "hero__letters";
    this.overlay.setAttribute("aria-hidden", "true");
    this.buildLetters(stageRect, heading);
    stage.insertBefore(this.overlay, heading.nextSibling);
    this.overlay.addEventListener("pointerdown", this.onPointerDown);
    // Misma tarea que el overlay: el <h1> pasa a transparente sin que haya un frame intermedio.
    heading.classList.add("hero__name--live");
  }

  private vec(x: number, y: number): Planck.Vec2 {
    return new this.planck.Vec2(x, y);
  }

  private buildLetters(stageRect: DOMRect, heading: HTMLElement): void {
    const text = heading.firstChild;
    if (!text || text.nodeType !== Node.TEXT_NODE)
      throw new Error("el <h1> debe contener solo texto");
    const content = text.textContent ?? "";
    const style = getComputedStyle(heading);
    const probe = document.createElement("canvas").getContext("2d");
    if (!probe) throw new Error("Canvas 2D no disponible");
    probe.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const range = document.createRange();
    const frag = document.createDocumentFragment();

    for (let i = 0; i < content.length; i += 1) {
      const ch = content.charAt(i);
      if (ch.trim() === "") continue;
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const r = range.getBoundingClientRect();
      const m = probe.measureText(ch);
      const capHeight = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const baseline = m.fontBoundingBoxAscent; // desde el borde superior de la caja del glifo
      const pivotX = r.width / 2;
      const pivotY = baseline - m.actualBoundingBoxAscent + capHeight / 2;
      const boxLeft = r.left - stageRect.left;
      const boxTop = r.top - stageRect.top;

      const el = document.createElement("span");
      el.className = "hero__letter";
      el.textContent = ch;
      el.style.width = `${r.width}px`;
      el.style.height = `${r.height}px`;
      el.style.transformOrigin = `${pivotX}px ${pivotY}px`;
      const homeX = boxLeft + pivotX;
      const homeY = boxTop + pivotY;
      const homeCss = `translate3d(${boxLeft}px, ${boxTop}px, 0)`;
      el.style.transform = homeCss;

      const halfW = (r.width / 2) * 0.96;
      const halfH = capHeight / 2;
      // En su lugar, cinemática: no cae. Pasa a dinámica al agarrarla, soltarla o cuando algo la toca.
      const body = this.world.createBody({
        type: "kinematic",
        position: this.vec(homeX / PPM, toWorldY(this.height, homeY)),
        linearDamping: 0.15,
        angularDamping: 0.6,
      });
      body.createFixture({
        shape: new this.planck.Box(halfW / PPM, halfH / PPM),
        density: 1,
        restitution: 0.35,
        friction: 0.7,
      });
      this.letters.push({
        el,
        body,
        state: "home",
        homeX,
        homeY,
        pivotX,
        pivotY,
        mass: (2 * halfW * 2 * halfH) / (PPM * PPM),
        sx: { x: homeX, v: 0 },
        sy: { x: homeY, v: 0 },
        sa: { x: 0, v: 0 },
        lastCss: homeCss,
        homeCss,
      });
      frag.append(el);
    }
    this.overlay.append(frag);
  }

  /** Posición del centro de la letra en px de la portada y su ángulo (sentido horario, como CSS). */
  private placement(l: Letter): LetterPlacement {
    const t = l.body.getPosition();
    return {
      homeX: l.homeX,
      homeY: l.homeY,
      x: t.x * PPM,
      y: fromWorldY(this.height, t.y),
      angle: -l.body.getAngle(),
    };
  }

  // --- Arrastre ---------------------------------------------------------------------------------

  private readonly onPointerDown = (e: PointerEvent): void => {
    if (this.grab || (e.pointerType === "mouse" && e.button !== 0)) return;
    const el = (e.target as HTMLElement).closest<HTMLSpanElement>(".hero__letter");
    const letter = this.letters.find((l) => l.el === el);
    if (!el || !letter) return;
    e.preventDefault();
    window.getSelection()?.removeAllRanges(); // un arrastre nunca deja texto seleccionado
    el.setPointerCapture(e.pointerId);
    const p = this.pointerToStage(e);
    const c = this.placement(letter);
    letter.state = "held";
    letter.body.setType("kinematic");
    letter.body.setLinearVelocity(this.vec(0, 0));
    letter.body.setAngularVelocity(0);
    el.classList.add("hero__letter--held");
    this.grab = {
      letter,
      pointerId: e.pointerId,
      offsetX: c.x - p.x,
      offsetY: c.y - p.y,
      targetX: c.x,
      targetY: c.y,
      samples: [{ t: e.timeStamp, x: p.x, y: p.y }],
    };
    el.addEventListener("pointermove", this.onPointerMove);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("pointercancel", this.onPointerUp);
  };

  private pointerToStage(e: PointerEvent): { x: number; y: number } {
    const r = this.opts.stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private readonly onPointerMove = (e: PointerEvent): void => {
    const g = this.grab;
    if (!g || e.pointerId !== g.pointerId) return;
    const p = this.pointerToStage(e);
    g.targetX = p.x + g.offsetX;
    g.targetY = p.y + g.offsetY;
    g.samples.push({ t: e.timeStamp, x: p.x, y: p.y });
    while (g.samples.length > 2 && e.timeStamp - (g.samples[0]?.t ?? 0) > 100) g.samples.shift();
  };

  private readonly onPointerUp = (e: PointerEvent): void => {
    const g = this.grab;
    if (!g || e.pointerId !== g.pointerId) return;
    this.grab = null;
    const el = g.letter.el;
    el.releasePointerCapture?.(e.pointerId);
    el.removeEventListener("pointermove", this.onPointerMove);
    el.removeEventListener("pointerup", this.onPointerUp);
    el.removeEventListener("pointercancel", this.onPointerUp);
    el.classList.remove("hero__letter--held");

    // Velocidad del puntero: promedio de las últimas muestras (~100 ms). Si se quedó quieto antes de soltar, 0.
    const first = g.samples[0];
    const last = g.samples[g.samples.length - 1];
    let vx = 0;
    let vy = 0;
    if (first && last && last.t > first.t && e.timeStamp - last.t < 80) {
      const dt = (last.t - first.t) / 1000;
      vx = (last.x - first.x) / dt;
      vy = (last.y - first.y) / dt;
    }
    const speed = Math.hypot(vx, vy) / PPM;
    const k = speed > MAX_THROW ? MAX_THROW / speed : 1;
    const body = g.letter.body;
    g.letter.state = "free";
    body.setType("dynamic");
    body.setLinearVelocity(this.vec((vx / PPM) * k, (-vy / PPM) * k));
    body.setAngularVelocity(0);
    body.setAwake(true);
  };

  // --- Escape del motor y cuerpo del cohete -----------------------------------------------------

  private wakeLetter(l: Letter): void {
    l.state = "free";
    l.body.setType("dynamic");
    l.body.setAwake(true);
  }

  /**
   * Aplica un paso de empuje del escape a las letras que alcanza. Una sola vía: nada vuelve al cohete.
   * Con `canWake` en false, el escape solo empuja letras ya sueltas: no despierta a las que están en su lugar.
   */
  applyPush(pushAt: PushAt, canWake = true): void {
    for (const l of this.letters) {
      if (l.state === "held" || l.state === "returning") continue;
      const c = this.placement(l);
      const push = pushAt(c.x, c.y);
      if (!push) continue;
      if (l.state === "home") {
        if (!canWake || push.magnitude < WAKE_DELTA_V) continue;
        this.wakeLetter(l);
      }
      // Δv (m/s, pantalla) → impulso (masa × Δv, mundo con y hacia arriba).
      l.body.applyLinearImpulse(
        this.vec(l.mass * push.dx, -l.mass * push.dy),
        l.body.getWorldCenter(),
        true,
      );
    }
  }

  /** Cuerpos de las letras que siguen en su lugar (cinemáticas): el cohete las despierta si las toca. */
  homeBodies(): Planck.Body[] {
    return this.letters.filter((l) => l.state === "home").map((l) => l.body);
  }

  /** Pasa a dinámicas las letras en su lugar cuyo cuerpo está en `touched`. */
  wake(touched: readonly Planck.Body[]): void {
    for (const body of touched) {
      const l = this.letters.find((x) => x.body === body);
      if (l?.state === "home") this.wakeLetter(l);
    }
  }

  // --- Reordenar --------------------------------------------------------------------------------

  /** Las letras pasan a cinemáticas y vuelven a su lugar con un resorte amortiguado. */
  reorder(): void {
    for (const l of this.letters) {
      if (l.state === "home" || l.state === "held") continue;
      const p = this.placement(l);
      const v = l.body.getLinearVelocity();
      l.sx = { x: p.x, v: v.x * PPM };
      l.sy = { x: p.y, v: -v.y * PPM };
      l.sa = { x: wrapAngle(p.angle), v: -l.body.getAngularVelocity() };
      l.state = "returning";
      l.body.setType("kinematic");
    }
  }

  // --- Paso fijo y dibujo -----------------------------------------------------------------------

  /** Antes de `world.step`: mueve la letra agarrada y las que vuelven (cinemáticas, por velocidad). */
  beforeStep(): void {
    const g = this.grab;
    if (g) this.driveTo(g.letter, g.targetX, g.targetY, 0);
    for (const l of this.letters) {
      if (l.state !== "returning") continue;
      l.sx = springStep(l.sx, l.homeX, STEP, SPRING_K, SPRING_C);
      l.sy = springStep(l.sy, l.homeY, STEP, SPRING_K, SPRING_C);
      l.sa = springStep(l.sa, 0, STEP, SPRING_K, SPRING_C);
      const done =
        Math.hypot(l.sx.x - l.homeX, l.sy.x - l.homeY) < 0.5 &&
        Math.abs(l.sa.x) < 0.005 &&
        Math.hypot(l.sx.v, l.sy.v) < 2 &&
        Math.abs(l.sa.v) < 0.05;
      if (done) {
        l.state = "home";
        l.body.setTransform(this.vec(l.homeX / PPM, toWorldY(this.height, l.homeY)), 0);
        l.body.setLinearVelocity(this.vec(0, 0));
        l.body.setAngularVelocity(0);
      } else {
        this.driveTo(l, l.sx.x, l.sy.x, -l.sa.x);
      }
    }
  }

  /** Cuerpo cinemático hacia (x, y, ángulo) en el próximo paso: la velocidad empuja a las vecinas. */
  private driveTo(l: Letter, x: number, y: number, angle: number): void {
    const pos = l.body.getPosition();
    l.body.setLinearVelocity(
      this.vec((x / PPM - pos.x) / STEP, (toWorldY(this.height, y) - pos.y) / STEP),
    );
    l.body.setAngularVelocity(wrapAngle(angle - l.body.getAngle()) / STEP);
  }

  /** Después de `world.step`. «Desordenadas» se evalúa unas veces por segundo, no en cada paso. */
  afterStep(): void {
    this.checkCountdown -= 1;
    if (this.checkCountdown <= 0) {
      this.checkCountdown = 6;
      const now = isScattered(this.letters.map((l) => this.placement(l)));
      if (now !== this.scattered) {
        this.scattered = now;
        this.opts.onScatteredChange(now);
      }
    }
  }

  /** Escribe los transforms de las letras que se mueven (un solo bloque, sin lecturas de layout). */
  render(): void {
    for (const l of this.letters) {
      if (l.state === "home") {
        // Al terminar de volver, el cuerpo salta a su lugar (setTransform): el span tiene que seguirlo,
        // aunque en el último frame lo hayamos dibujado lejos (una letra que venía de muy lejos).
        if (l.lastCss !== l.homeCss) {
          l.el.style.transform = l.homeCss;
          l.lastCss = l.homeCss;
        }
        continue;
      }
      const p = this.placement(l);
      const css = `translate3d(${(p.x - l.pivotX).toFixed(2)}px, ${(p.y - l.pivotY).toFixed(2)}px, 0) rotate(${p.angle.toFixed(4)}rad)`;
      if (css !== l.lastCss) {
        l.el.style.transform = css;
        l.lastCss = css;
      }
    }
  }

  dispose(): void {
    this.overlay.removeEventListener("pointerdown", this.onPointerDown);
    this.overlay.remove();
    this.opts.heading.classList.remove("hero__name--live");
    for (const l of this.letters) this.world.destroyBody(l.body);
  }
}
