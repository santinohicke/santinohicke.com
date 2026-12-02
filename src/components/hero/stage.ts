// Orquestador de la portada. Un solo requestAnimationFrame con dos acumuladores de paso fijo (Icarus y
// Rapier), sin lecturas de layout dentro del loop. Une el escape del cohete con las letras: es el único
// módulo que conoce a los dos (acoplamiento de una sola vía).
import { exhaustField, exhaustPush, type ExhaustParams } from "../../lib/hero/exhaust";
import { CONTROL_KEYS, InputState, minRunningLevel } from "../../lib/hero/controls";
import { advance } from "../../lib/hero/fixedstep";
import type { HeroMode } from "../../lib/hero/modes";
import { pxPerMeter, type Frame } from "../../lib/hero/scale";
import { FpsMeter } from "./fps";
import { Letters } from "./letters";
import { drawRocket, fitCanvas, poseAt, type Palette } from "./render";
import { Flight, loadIcarus, randomSeed } from "./rocket";
import { TelemetryPanel } from "./telemetry";

const PHYSICS_MS = 1000 / 60;
const MAX_STEPS = 5;
/** Espera tras aterrizar antes de reiniciar con otra semilla (brief §5). */
const RESTART_DELAY_MS = 4000;
/** Cono del escape: alcance en largos de cohete, semiángulo y Δv máximo por paso de física. */
const REACH_IN_ROCKETS = 2;
const EXHAUST_HALF_ANGLE = 1.2;
const EXHAUST_MAX_DELTA_V = 1;

interface Refs {
  heading: HTMLElement;
  pad: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  panel: HTMLElement;
  reorder: HTMLButtonElement;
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
    panel: q("[data-panel]"),
    reorder: q<HTMLButtonElement>("[data-reorder]"),
    control: q<HTMLButtonElement>("[data-control]"),
  };
}

interface Layout {
  width: number;
  height: number;
  frame: Frame;
  exhaust: ExhaustParams;
  pad: { left: number; top: number; width: number; height: number };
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

function palette(root: HTMLElement): Palette {
  const s = getComputedStyle(root);
  return { ink: s.color, bg: s.backgroundColor };
}

async function loadRapier(): Promise<typeof import("@dimforge/rapier2d-compat").default> {
  const mod = await import("@dimforge/rapier2d-compat");
  await mod.default.init();
  return mod.default;
}

async function fontsReady(heading: HTMLElement): Promise<void> {
  const s = getComputedStyle(heading);
  await document.fonts.load(
    `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,
    heading.textContent ?? "",
  );
  await document.fonts.ready;
}

export interface HeroHandle {
  dispose(): void;
}

/** Composición estática (reduced-motion): letras en su lugar y el cohete posado, sin loop ni física. */
export async function mountPoster(root: HTMLElement): Promise<void> {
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
  window.addEventListener("resize", draw);
}

/** Portada viva: letras con física, cohete con autopilot, telemetría y control manual (solo desktop). */
export async function mountHero(
  root: HTMLElement,
  mode: Exclude<HeroMode, "static">,
): Promise<HeroHandle> {
  const r = refs(root);
  const [rapier, rt] = await Promise.all([loadRapier(), loadIcarus()]);
  await fontsReady(r.heading);

  const panel = new TelemetryPanel(r.panel);
  const fps = FpsMeter.fromLocation(root);

  let flight = new Flight(rt, randomSeed());
  let layout = measure(root, r, flight.info.length);
  let colors = palette(root);
  let letters: Letters | null = null;
  let manual = false;
  let running = false;
  let rafId = 0;
  let last: number | null = null;
  let rocketAcc = 0;
  let lettersAcc = 0;
  let endedMs = 0;
  let disposed = false;

  const newInput = (f: Flight): InputState =>
    new InputState(f.info.initial_throttle_level, minRunningLevel(f.info.throttle_cutoff));
  let keys = newInput(flight);

  const buildLetters = (): void => {
    letters?.dispose();
    letters = new Letters({
      rapier,
      stage: root,
      heading: r.heading,
      pad: layout.pad,
      onScatteredChange: (scattered) => {
        r.reorder.hidden = !scattered;
      },
    });
  };

  const layoutAll = (): void => {
    layout = measure(root, r, flight.info.length);
    colors = palette(root);
    fitCanvas(r.canvas, r.ctx, layout.width, layout.height);
    r.reorder.hidden = true;
    buildLetters();
  };

  const newEpisode = (): void => {
    flight.dispose();
    flight = new Flight(rt, randomSeed());
    keys = newInput(flight);
    rocketAcc = 0;
    endedMs = 0;
    panel.reset();
  };

  const setManual = (on: boolean): void => {
    manual = on;
    if (on) keys.reset(flight.lastAuto[0]);
    else keys.releaseAll();
    r.control.textContent = on ? "Soltar" : "Tomar el control";
    r.control.dataset["active"] = String(on);
    root.dataset["control"] = on ? "manual" : "autopilot";
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (!manual || e.ctrlKey || e.metaKey || e.altKey || !CONTROL_KEYS.has(e.code)) return;
    e.preventDefault();
    keys.press(e.code);
  };
  const onKeyUp = (e: KeyboardEvent): void => keys.release(e.code);
  const onBlur = (): void => keys.releaseAll();

  const frame = (now: number): void => {
    rafId = 0;
    if (!running || disposed) return;
    const delta = last === null ? 0 : now - last;
    last = now;

    // Cohete: pasos fijos de `dt` de Icarus.
    const rocketStepMs = flight.info.dt * 1000;
    const a = advance(rocketAcc, delta, rocketStepMs, MAX_STEPS);
    rocketAcc = a.accMs;
    for (let i = 0; i < a.steps; i += 1) flight.tick(manual ? keys.sample() : null);
    if (flight.outcome !== 0) {
      endedMs += delta;
      if (endedMs >= RESTART_DELAY_MS) newEpisode();
    }

    // Dibujo del cohete y campo del escape (ejes de pantalla).
    const pose = poseAt(flight, layout.frame, flight.outcome !== 0 ? 1 : rocketAcc / rocketStepMs);
    r.ctx.clearRect(0, 0, layout.width, layout.height);
    const nozzle = drawRocket(r.ctx, pose, flight.info, layout.frame.scale, colors);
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

    // Letras: pasos fijos de 1/60 s, con el escape aplicado en cada uno.
    const b = advance(lettersAcc, delta, PHYSICS_MS, MAX_STEPS);
    lettersAcc = b.accMs;
    for (let i = 0; i < b.steps; i += 1) {
      letters?.applyPush((x, y) => exhaustPush(field, x, y));
      letters?.step();
    }
    letters?.render();

    panel.update(now, flight);
    fps?.frame(now);
    rafId = requestAnimationFrame(frame);
  };

  const setRunning = (value: boolean): void => {
    if (value === running || disposed) return;
    running = value;
    root.dataset["running"] = String(value);
    if (value) {
      last = null;
      rafId = requestAnimationFrame(frame);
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

  // Reordenar y control manual.
  r.reorder.addEventListener("click", () => letters?.reorder());
  r.control.addEventListener("click", () => setManual(!manual));
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  r.control.hidden = mode !== "live-desktop";

  // Cambio de tamaño: se rearman letras, escala y canvas; el vuelo sigue.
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
  buildLetters();
  resizeObserver.observe(root);
  observer.observe(root);

  return {
    dispose(): void {
      disposed = true;
      setRunning(false);
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      letters?.dispose();
      flight.dispose();
      fps?.dispose();
      r.ctx.clearRect(0, 0, layout.width, layout.height);
    },
  };
}
