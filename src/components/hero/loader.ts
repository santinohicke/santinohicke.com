// Carga diferida de la portada: después de `load` y en idle, importa `stage` (planck + WASM de Icarus).
// Nunca bloquea el LCP: el LCP es el <h1> del HTML. Cualquier fallo vuelve a `static`.
import { decideMode } from "../../lib/hero/modes";

const root = document.querySelector<HTMLElement>("[data-hero]");

function whenIdle(task: () => void): void {
  const run = (): void => {
    if (typeof window.requestIdleCallback === "function")
      window.requestIdleCallback(task, { timeout: 2000 });
    else window.setTimeout(task, 200);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
}

async function start(host: HTMLElement): Promise<void> {
  const mode = decideMode({
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    narrow: matchMedia("(max-width: 767px)").matches,
    coarsePointer: matchMedia("(pointer: coarse)").matches,
  });
  host.dataset["heroState"] = mode === "static" ? "static" : "loading";
  try {
    const stage = await import("./stage");
    if (mode === "static") {
      await stage.mountPoster(host);
      return;
    }
    await stage.mountHero(host, mode);
    host.dataset["heroState"] = mode;
  } catch (error) {
    console.warn("hero: la portada no pasó a modo vivo, queda la versión estática", error);
    host.dataset["heroState"] = "static";
    delete host.dataset["poster"];
  }
}

if (root) whenIdle(() => void start(root));
