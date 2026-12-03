// Orquestador de la portada. Un solo requestAnimationFrame con dos acumuladores de paso fijo (Icarus y
// planck), sin lecturas de layout dentro del loop. Une el cohete con las letras en una sola vía: el cuerpo
// cinemático y el escape del cohete empujan a las letras; las letras nunca vuelven a Icarus. Es el único
// módulo que conoce a las dos partes.
//
// Vida del cohete: baja y aterriza solo UNA vez con el autopilot `pid` y se queda posado (sin loop). Solo
// entonces aparece «Tomar el control». Cada despegue manual es un episodio nuevo de Icarus (la física
// termina el episodio al tocar el suelo) con una plataforma virtual a la altura inicial: ver `launch`.
import type * as Planck from "planck";
import { assistCommand, type AssistLimits } from "../../lib/hero/assist";
import { KeyIntent, NO_INTENT, capturesKey } from "../../lib/hero/controls";
import { exhaustField, exhaustPush, type ExhaustParams } from "../../lib/hero/exhaust";
import { MAX_FRAME_MS, advance } from "../../lib/hero/fixedstep";
import { groundDropPx, groundLevelM } from "../../lib/hero/ground";
import type { HeroMode } from "../../lib/hero/modes";
import { AUTOPILOT_RATE } from "../../lib/hero/start";
import { RocketBody, type RocketPlacement } from "../../lib/hero/rocketbody";
import { pxPerMeter, type Frame } from "../../lib/hero/scale";
import {
  POSITION_ITERATIONS,
  STEP,
  VELOCITY_ITERATIONS,
  createStageWorld,
  type Rect,
} from "../../lib/hero/stageworld";
import { FpsMeter } from "./fps";
import { Letters } from "./letters";
import { drawRocket, fitCanvas, poseAt, type Nozzle, type Palette, type Pose } from "./render";
import { Flight, loadIcarus, randomSeed, startAutopilotFlight, tipPose, type Tip } from "./rocket";

const PHYSICS_MS = STEP * 1000;
const MAX_STEPS = 5;
/** Cono del escape: alcance en largos de cohete, semiángulo y Δv máximo por paso de física. */
const REACH_IN_ROCKETS = 2;
const EXHAUST_HALF_ANGLE = 1.2;
const EXHAUST_MAX_DELTA_V = 1;
/**
 * Vuelo asistido: el toque virtual es cuando las patas llegan al suelo (altitud ≤ 0) bajando o casi quieto.
 * Sin margen de «imán» por encima ni tolerancia para atravesarlo: toca donde está, aunque toque rápido.
 */
const TOUCH_MAX_VY = 0.5;
/** Caída (s) del cohete del autopilot que tocó fuera de la plataforma hasta apoyarse en el piso. */
const FALL_S = 0.18;
const PROPELLANT_RESERVE_KG = 700;
const PROPELLANT_PER_METER_KG = 30;
const CEILING_MARGIN = 0.06;
const MAX_LAUNCH_TICKS = 600;

interface Refs {
  heading: HTMLElement;
  pad: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  reorder: HTMLButtonElement;
  dock: HTMLElement;
  control: HTMLButtonElement;
}

function refs(root: HTMLElement): Refs {
  const q = <T extends HTMLElement>(selector: string): T => {
    const el = root.querySelector<T>(selector);
    if (!el) throw new Error(`falta ${selector} en la portada`);
    return el;
  };
  const canvas = q<HTMLCanvasElement>("[data-canvas]");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D no disponible");
  return {
    heading: q("[data-name]"),
    pad: q("[data-pad]"),
    canvas,
    ctx,
    reorder: q<HTMLButtonElement>("[data-reorder]"),
    dock: q("[data-dock]"),
    control: q<HTMLButtonElement>("[data-control]"),
  };
}

interface Layout {
  width: number;
  height: number;
  frame: Frame;
  exhaust: ExhaustParams;
  pad: Rect;
}

function measure(root: HTMLElement, r: Refs, lengthM: number): Layout {
  const box = root.getBoundingClientRect();
  const pad = r.pad.getBoundingClientRect();
  const scale = pxPerMeter(box.height, lengthM);
  return {
    width: box.width,
    height: box.height,
    frame: { originX: pad.left - box.left + pad.width / 2, groundY: pad.top - box.top, scale },
    exhaust: {
      reachPx: REACH_IN_ROCKETS * lengthM * scale,
      halfAngle: EXHAUST_HALF_ANGLE,
      maxDeltaV: EXHAUST_MAX_DELTA_V,
    },
    pad: {
      left: pad.left - box.left,
      top: pad.top - box.top,
      width: pad.width,
      height: pad.height,
    },
  };
}

/** Tinta del cohete = color del texto de la portada; papel = fondo del sitio (la portada es transparente). */
function palette(root: HTMLElement): Palette {
  return { ink: getComputedStyle(root).color, bg: getComputedStyle(document.body).backgroundColor };
}

/** Avisa cuando cambia el tema (toggle del sitio o preferencia del sistema) para repintar con los colores nuevos. */
function watchTheme(onChange: () => void): () => void {
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  scheme.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    scheme.removeEventListener("change", onChange);
  };
}

async function fontsReady(heading: HTMLElement): Promise<void> {
  const s = getComputedStyle(heading);
  await document.fonts.load(
    `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,
    heading.textContent ?? "",
  );
  await document.fonts.ready;
}

const lerpPlacement = (a: RocketPlacement, b: RocketPlacement, t: number): RocketPlacement => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  theta: a.theta + (b.theta - a.theta) * t,
});

export interface HeroHandle {
  dispose(): void;
}

/** Composición estática (reduced-motion): letras en su lugar y el cohete posado, sin loop ni física. */
export async function mountPoster(root: HTMLElement): Promise<HeroHandle> {
  const r = refs(root);
  const rt = await loadIcarus();
  const flight = new Flight(rt, 1n);
  flight.runToEnd();
  const draw = (): void => {
    const layout = measure(root, r, flight.info.length);
    fitCanvas(r.canvas, r.ctx, layout.width, layout.height);
    r.ctx.clearRect(0, 0, layout.width, layout.height);
    drawRocket(
      r.ctx,
      poseAt(flight, layout.frame, 1),
      flight.info,
      layout.frame.scale,
      palette(root),
    );
  };
  draw();
  // El canvas ya muestra el cohete posado: el póster SVG del HTML deja de hacer falta.
  root.dataset["poster"] = "canvas";
  window.addEventListener("resize", draw);
  const stopTheme = watchTheme(draw);
  return {
    dispose(): void {
      window.removeEventListener("resize", draw);
      stopTheme();
      delete root.dataset["poster"];
      flight.dispose();
    },
  };
}

type Pilot = "autopilot" | "assisted";

/** Portada viva: letras con física, cohete con autopilot y control manual (solo desktop). */
export async function mountHero(
  root: HTMLElement,
  mode: Exclude<HeroMode, "static">,
): Promise<HeroHandle> {
  const r = refs(root);
  const [planck, rt] = await Promise.all([import("planck"), loadIcarus()]);
  await fontsReady(r.heading);

  // Altura publicada en `data-alt` (~15 Hz) para tests y depuración; no hay panel visible.
  let altMs = Number.NEGATIVE_INFINITY;
  const publishAlt = (now: number): void => {
    if (now - altMs < 1000 / 15) return;
    altMs = now;
    const alt = Math.max(0, flight.altitude).toFixed(1);
    if (root.dataset["alt"] !== alt) root.dataset["alt"] = alt;
  };
  const fps = FpsMeter.fromLocation(root);
  const keys = new KeyIntent();

  // Vuelo automático: arranca con el cohete medio recortado por el borde superior y baja a posarse.
  // El primer vuelo solo da el largo del vehículo para medir la portada; el de verdad se arma con esa escala.
  let flight = new Flight(rt, randomSeed());
  let layout = measure(root, r, flight.info.length);
  /** Altura (m) de las patas para que el centro del cohete quede en el borde superior de la portada. */
  const entryAltitude = (): number =>
    Math.max(1, layout.frame.groundY / layout.frame.scale - flight.info.length / 2);
  flight.dispose();
  flight = startAutopilotFlight(rt, randomSeed(), undefined, entryAltitude());
  let colors = palette(root);
  let frame: Frame = layout.frame;
  let pilot: Pilot = "autopilot";
  let parked = false;
  let manual = false;
  let episode = 1;
  /** Cuánto más abajo que la plataforma (px) se apoya el cohete posado: 0 sobre ella, `pad.height` en el piso. */
  let restDrop = 0;
  /** Apoyo inclinado en curso: cae sobre la pata que tocó hasta quedar derecho (ver Flight.settle). */
  let tip: { pivot: Tip; t: number; duration: number } | null = null;
  /** Segundos desde que el autopilot se posó (anima la caída al piso si tocó fuera de la plataforma). */
  let fallS = FALL_S;

  let world!: Planck.World;
  let rocketBody!: RocketBody;
  let letters!: Letters;
  let built = false;
  let bodyAt: RocketPlacement | null = null;

  let running = false;
  let rafId = 0;
  let last: number | null = null;
  let rocketAcc = 0;
  let lettersAcc = 0;
  let disposed = false;

  /** Estado visible: lo leen los tests y la interfaz. */
  const publish = (): void => {
    root.dataset["rocket"] = parked ? "posado" : pilot === "assisted" ? "volando" : "descendiendo";
    root.dataset["episode"] = String(episode);
    root.dataset["control"] = manual ? "manual" : "autopilot";
    r.control.textContent =
      (manual ? root.dataset["labelRelease"] : root.dataset["labelTake"]) ??
      (manual ? "Soltar" : "Tomar el control");
    r.control.dataset["active"] = String(manual);
    // «Tomar el control» aparece recién cuando el cohete aterrizó (o mientras se lo maneja).
    r.dock.hidden = mode !== "live-desktop" || !(parked || manual);
    root.dataset["ground"] = !parked ? "aire" : restDrop > 0 ? "piso" : "plataforma";
  };

  const screenX = (f: Flight, fr: Frame): number => fr.originX + f.value(f.cur, "x") * fr.scale;

  /** El vuelo asistido mide desde el suelo de despegue: se le dice a qué altura está el suelo bajo el cohete. */
  const syncGround = (f: Flight, fr: Frame, rest: number): void => {
    f.groundLevel = groundLevelM(rest, screenX(f, fr), layout.pad, fr.scale);
  };

  const buildWorld = (): void => {
    if (built) {
      letters.dispose();
      rocketBody.dispose();
    }
    built = true;
    const sceneLength = flight.info.length * layout.frame.scale;
    world = createStageWorld(planck, layout.width, layout.height, layout.pad);
    rocketBody = new RocketBody(planck, world, layout.height, {
      lengthPx: sceneLength,
      widthPx: Math.max(3, flight.info.diameter * layout.frame.scale),
      legHalfSpanPx: flight.info.leg_half_span * layout.frame.scale,
    });
    letters = new Letters({
      planck,
      world,
      stage: root,
      heading: r.heading,
      onScatteredChange: (scattered) => {
        r.reorder.hidden = !scattered;
      },
    });
    bodyAt = null; // el cuerpo del cohete salta a la pose dibujada en el próximo frame
  };

  /** Vuelo automático nuevo: el autopilot baja y aterriza una sola vez. */
  const startAutopilot = (): void => {
    flight.dispose();
    flight = startAutopilotFlight(rt, randomSeed(), undefined, entryAltitude());
    frame = layout.frame;
    pilot = "autopilot";
    parked = false;
    manual = false;
    restDrop = 0;
    fallS = 0;
    tip = null;
    keys.releaseAll();
    rocketAcc = 0;
    episode += 1;
    bodyAt = null;
    altMs = Number.NEGATIVE_INFINITY;
    publish();
  };

  const layoutAll = (): void => {
    layout = measure(root, r, flight.info.length);
    colors = palette(root);
    fitCanvas(r.canvas, r.ctx, layout.width, layout.height);
    r.reorder.hidden = true;
    buildWorld();
    // El vuelo asistido depende de la escala y de dónde quedó posado: tras un cambio de tamaño se reinicia.
    if (pilot === "assisted") {
      startAutopilot();
    } else {
      frame = layout.frame;
      if (parked) {
        restDrop = groundDropPx(screenX(flight, frame), layout.pad);
        fallS = FALL_S;
        publish();
      }
    }
  };

  /** Límites del vuelo asistido en metros del episodio `f` (techo y costados de la portada). */
  const limitsFor = (f: Frame, info: Flight["info"], returnHome: boolean): AssistLimits => {
    const margin = info.leg_half_span * f.scale + 12;
    return {
      ceiling: Math.max(
        10,
        (layout.frame.groundY - info.length * f.scale - layout.height * CEILING_MARGIN) / f.scale,
      ),
      minX: (margin - f.originX) / f.scale,
      maxX: (layout.width - margin - f.originX) / f.scale,
      homeX: returnHome
        ? (layout.pad.left + layout.pad.width / 2 - f.originX) / f.scale
        : undefined,
    };
  };

  /**
   * Despegue. Icarus termina el episodio al tocar el suelo y todos arrancan en el aire, así que desde la
   * plataforma no se puede «despegar»: se abre un episodio nuevo y se dibuja desplazado para que su punto de
   * partida coincida con donde está posado el cohete. Lo que cae mientras el motor vuelve a empujar (la
   * velocidad inicial es de −10 m/s) se salta de una vez, sin dibujarlo, y el cohete sale de la plataforma.
   */
  const launch = (): void => {
    const restX = poseAt(flight, frame, 1).x;
    const next = new Flight(rt, randomSeed());
    next.groundClearance = next.value(next.cur, "clearance");
    const x0 = next.value(next.cur, "x");
    // La partida coincide con donde está apoyado: sobre la plataforma o, si había tocado fuera, en el piso.
    const f: Frame = {
      originX: restX - x0 * layout.frame.scale,
      groundY: layout.frame.groundY + restDrop + next.groundClearance * layout.frame.scale,
      scale: layout.frame.scale,
    };
    const limits = limitsFor(f, next.info, false);
    const up = { ...NO_INTENT, up: true };
    next.liftOff((fl) => {
      syncGround(fl, f, restDrop);
      return assistCommand(fl.vehicle, fl.assistState(), up, limits);
    }, MAX_LAUNCH_TICKS);
    flight.dispose();
    flight = next;
    frame = f;
    pilot = "assisted";
    parked = false;
    rocketAcc = 0;
    fallS = 0;
    tip = null;
    episode += 1;
    altMs = Number.NEGATIVE_INFINITY;
    publish();
  };

  const setManual = (on: boolean): void => {
    manual = on;
    keys.releaseAll();
    publish();
  };

  /**
   * El cohete queda posado: fin del vuelo automático o toque virtual del vuelo asistido. Se apoya en la
   * plataforma si su centro está sobre ella y, si no, en el piso (el mismo piso invisible de las letras).
   */
  const park = (): void => {
    parked = true;
    restDrop = groundDropPx(screenX(flight, frame), layout.pad);
    fallS = pilot === "autopilot" ? 0 : FALL_S;
    publish();
  };

  /** Un tick de Icarus. */
  const stepRocket = (): void => {
    if (pilot === "autopilot") {
      flight.tick(null);
      if (flight.outcome !== 0) park();
      return;
    }
    // Sin el control en las manos (o con poco combustible) el cohete se maneja solo hasta la plataforma.
    syncGround(flight, frame, restDrop);
    const low =
      flight.propellant <
      PROPELLANT_RESERVE_KG + PROPELLANT_PER_METER_KG * Math.max(flight.altitude, 0);
    const assisted = manual && !low;
    const intent = assisted ? keys.sample() : NO_INTENT;
    flight.tick(
      assistCommand(
        flight.vehicle,
        flight.assistState(),
        intent,
        limitsFor(frame, flight.info, !assisted),
      ),
    );
    const vy = flight.value(flight.cur, "vy");
    const touching = flight.altitude <= 0 && vy <= TOUCH_MAX_VY;
    if (flight.outcome !== 0 || touching) {
      const pivot = flight.settle();
      // Cuanto más inclinado, más tarda en caer sobre las patas (0,1 s + ~0,8 s por radián).
      tip = pivot ? { pivot, t: 0, duration: 0.1 + 0.8 * Math.abs(pivot.theta) } : null;
      if (!manual) keys.releaseAll();
      park();
    }
  };

  // Con el control en las manos, flechas, WASD y espacio no hacen scroll (la barra espaciadora sobre un botón
  // sigue activándolo). Al «Soltar», el teclado vuelve a la página.
  const onKeyDown = (e: KeyboardEvent): void => {
    const target = e.target instanceof Element ? e.target : null;
    const onInteractive = target?.closest("button, a[href], input, select, textarea") != null;
    if (!capturesKey(e, manual, onInteractive)) return;
    e.preventDefault();
    keys.press(e.code);
  };
  const onKeyUp = (e: KeyboardEvent): void => keys.release(e.code);
  const onBlur = (): void => keys.releaseAll();

  /** Dibuja el cohete en el canvas. Si el autopilot tocó fuera de la plataforma, anima su caída al piso. */
  const paintRocket = (alpha: number, deltaMs: number): { pose: Pose; nozzle: Nozzle } => {
    if (parked && pilot === "autopilot") fallS += deltaMs / 1000;
    const pose = poseAt(flight, frame, alpha);
    if (parked && pilot === "autopilot") {
      const t = Math.min(1, fallS / FALL_S);
      pose.y += restDrop * t * t;
    }
    // Posado, el motor está apagado: el último tick de Icarus puede traer el empuje del frenado final,
    // y dibujarlo dejaba una llamita «quemando» la plataforma.
    if (parked) pose.engineOn = false;
    if (parked && tip) {
      // Cae como un cuerpo que se vence: arranca lento y se acelera hasta apoyar la otra pata.
      tip.t = Math.min(1, tip.t + deltaMs / 1000 / tip.duration);
      const phi = tip.pivot.theta * (1 - tip.t * tip.t);
      const p = tipPose(tip.pivot, phi);
      pose.x = frame.originX + p.x * frame.scale;
      pose.y = frame.groundY - p.y * frame.scale;
      pose.theta = phi;
      if (tip.t >= 1) tip = null;
    }
    r.ctx.clearRect(0, 0, layout.width, layout.height);
    return { pose, nozzle: drawRocket(r.ctx, pose, flight.info, layout.frame.scale, colors) };
  };

  const frameLoop = (now: number): void => {
    rafId = 0;
    if (!running || disposed) return;
    const delta = last === null ? 0 : Math.min(now - last, MAX_FRAME_MS);
    last = now;

    // Cohete: pasos fijos de `dt` de Icarus. Posado no avanza; con el control en mano, W despega.
    const rocketStepMs = flight.info.dt * 1000;
    if (parked && manual && keys.wantsUp()) launch();
    if (!parked) {
      // El autopilot se reproduce un poco más rápido (mismos pasos de Icarus, solo se consumen antes).
      const rate = pilot === "autopilot" ? AUTOPILOT_RATE : 1;
      const a = advance(rocketAcc, delta * rate, rocketStepMs, MAX_STEPS);
      rocketAcc = a.accMs;
      for (let i = 0; i < a.steps && !parked; i += 1) stepRocket();
    }

    // Dibujo del cohete y campo del escape (ejes de pantalla).
    const { pose, nozzle } = paintRocket(parked ? 1 : rocketAcc / rocketStepMs, delta);
    const field = exhaustField(
      {
        nozzleX: nozzle.x,
        nozzleY: nozzle.y,
        angle: nozzle.angle,
        thrustFraction: pose.engineOn ? pose.thrust : 0,
        engineOn: pose.engineOn,
      },
      layout.exhaust,
    );

    // Letras y cuerpo cinemático del cohete: pasos fijos de 1/60 s.
    const target: RocketPlacement = { x: nozzle.x, y: nozzle.y, theta: pose.theta };
    if (!bodyAt) {
      rocketBody.teleport(target);
      bodyAt = target;
    }
    const b = advance(lettersAcc, delta, PHYSICS_MS, MAX_STEPS);
    lettersAcc = b.accMs;
    const from = bodyAt;
    for (let i = 0; i < b.steps; i += 1) {
      bodyAt = lerpPlacement(from, target, (i + 1) / b.steps);
      rocketBody.follow(bodyAt, STEP);
      letters.wake(rocketBody.overlapping(letters.homeBodies()));
      // El «viento» del escape desacomoda las letras, salvo en el primer aterrizaje automático al cargar la
      // página: ahí no despierta letras quietas (antes a veces tiraba la «R» de al lado de la plataforma sin
      // que nadie hiciera nada). Si el cohete las toca, sí caen.
      letters.applyPush(
        (x, y) => exhaustPush(field, x, y),
        !(pilot === "autopilot" && episode === 1),
      );
      letters.beforeStep();
      world.step(STEP, VELOCITY_ITERATIONS, POSITION_ITERATIONS);
      letters.afterStep();
    }
    letters.render();

    publishAlt(now);
    fps?.frame(now);
    rafId = requestAnimationFrame(frameLoop);
  };

  const setRunning = (value: boolean): void => {
    if (value === running || disposed) return;
    running = value;
    root.dataset["running"] = String(value);
    if (value) {
      last = null;
      rafId = requestAnimationFrame(frameLoop);
    } else {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      fps?.pause();
    }
  };

  // Pausa fuera de pantalla y con la pestaña oculta.
  let onScreen = false;
  const sync = (): void => setRunning(onScreen && document.visibilityState === "visible");
  const observer = new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    sync();
  });
  document.addEventListener("visibilitychange", sync);

  // Reordenar (letras a su lugar y cohete de nuevo desde arriba) y control manual.
  r.reorder.addEventListener("click", () => {
    letters.reorder();
    startAutopilot();
  });
  r.control.addEventListener("click", () => setManual(!manual));
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);

  // El color de la portada sigue al tema (el toggle del sitio o el del sistema).
  const stopTheme = watchTheme(() => {
    colors = palette(root);
  });

  // Cambio de tamaño: se rearman letras, escala y canvas.
  let resizeTimer = 0;
  let firstResize = true;
  const resizeObserver = new ResizeObserver(() => {
    if (firstResize) {
      firstResize = false;
      return;
    }
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!disposed) layoutAll();
    }, 250);
  });

  fitCanvas(r.canvas, r.ctx, layout.width, layout.height);
  buildWorld();
  publish();
  paintRocket(0, 0); // el cohete ya se ve en el primer frame en vivo, antes de que arranque el loop
  resizeObserver.observe(root);
  observer.observe(root);

  return {
    dispose(): void {
      disposed = true;
      setRunning(false);
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      resizeObserver.disconnect();
      stopTheme();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      letters.dispose();
      rocketBody.dispose();
      flight.dispose();
      fps?.dispose();
      r.ctx.clearRect(0, 0, layout.width, layout.height);
    },
  };
}
