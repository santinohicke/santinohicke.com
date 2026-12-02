// <esp32-model>: el póster va en el HTML; `three` y el .glb se bajan solo cuando la sección se acerca.
// Estados en `data-state`: poster (por defecto, sin JS o con cualquier fallo) → loading → live.
import { decideEsp32Mode } from "../../lib/esp32/mode";

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

class Esp32Model extends HTMLElement {
  #io: IntersectionObserver | undefined;
  #dispose: (() => void) | undefined;

  connectedCallback(): void {
    if (this.dataset["state"]) return;
    this.dataset["state"] = "poster";
    // Margen amplio: arranca la carga antes de que la sección entre en pantalla.
    this.#io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        this.#io?.disconnect();
        void this.#start();
      },
      { rootMargin: "600px 0px" },
    );
    this.#io.observe(this);
  }

  disconnectedCallback(): void {
    this.#io?.disconnect();
    this.#dispose?.();
  }

  async #start(): Promise<void> {
    const mode = decideEsp32Mode({
      webgl: hasWebGL(),
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      coarsePointer: matchMedia("(pointer: coarse)").matches,
    });
    if (!mode.render) return;
    this.dataset["state"] = "loading";
    try {
      const { mountEsp32 } = await import("./scene");
      const live = await mountEsp32(this, mode, this.dataset["glb"] ?? "/models/esp32.glb", () =>
        this.#fallback(),
      );
      this.#dispose = live.dispose;
      this.dataset["state"] = "live";
    } catch (error) {
      console.warn("esp32: queda el póster", error);
      this.#fallback();
    }
  }

  #fallback(): void {
    this.#dispose?.();
    this.#dispose = undefined;
    this.dataset["state"] = "poster";
  }
}

if (!customElements.get("esp32-model")) customElements.define("esp32-model", Esp32Model);
