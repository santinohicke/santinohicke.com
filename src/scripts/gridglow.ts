// Brillo de la grilla de fondo: mueve el centro de la máscara (--mx/--my) al puntero.
// Costo casi cero: un rAF por tanda de pointermove, sin loop. Solo con mouse (hover fino) y sin reduced
// motion; en touch queda la grilla fija.
const glow = document.querySelector<HTMLElement>("[data-grid-glow]");

if (glow) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");

  let active = false;
  let frame = 0;
  let px = 0;
  let py = 0;

  const draw = (): void => {
    frame = 0;
    glow.style.setProperty("--mx", `${px}px`);
    glow.style.setProperty("--my", `${py}px`);
    glow.classList.add("is-on");
  };

  // Algunos navegadores (Chromium en Linux) disparan un pointermove inicial sin movimiento real al cargar:
  // solo se enciende cuando el puntero cambió de lugar respecto del evento anterior.
  let lastX = Number.NaN;
  let lastY = Number.NaN;
  const onMove = (event: PointerEvent): void => {
    if (event.pointerType !== "mouse") return;
    const moved = !Number.isNaN(lastX) && (event.clientX !== lastX || event.clientY !== lastY);
    lastX = event.clientX;
    lastY = event.clientY;
    if (!moved) return;
    px = event.clientX;
    py = event.clientY;
    if (!frame) frame = requestAnimationFrame(draw);
  };

  const onLeave = (): void => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    glow.classList.remove("is-on");
  };

  const sync = (): void => {
    const should = fine.matches && !reduced.matches;
    if (should === active) return;
    active = should;
    glow.hidden = !should;
    if (should) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    } else {
      onLeave();
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    }
  };

  reduced.addEventListener("change", sync);
  fine.addEventListener("change", sync);
  sync();
}

export {};
