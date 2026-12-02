// Brillo de la grilla de fondo: las líneas se encienden en el acento alrededor del puntero.
// Costo cero sin movimiento: no hay loop, se dibuja un solo frame (rAF) por tanda de pointermove y la
// zona dibujada es chica. Solo con mouse (hover fino) y sin reduced motion; en touch queda la grilla fija.
const canvas = document.querySelector<HTMLCanvasElement>("[data-grid-glow]");
const ctx = canvas?.getContext("2d");

if (canvas && ctx) {
  const RADIUS = 240;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const cell = (): number =>
    Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--grid-cell")) ||
    56;

  let active = false;
  let frame = 0;
  let px = 0;
  let py = 0;
  let rgb = "30, 64, 175";

  const readColor = (): void => {
    // `color` de un elemento ya viene resuelto a rgb(), aunque el token use light-dark().
    const m = getComputedStyle(canvas).color.match(/\d+(\.\d+)?/g);
    if (m && m.length >= 3) rgb = `${m[0]}, ${m[1]}, ${m[2]}`;
  };

  const fit = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const clear = (): void => ctx.clearRect(0, 0, canvas.width, canvas.height);

  const draw = (): void => {
    frame = 0;
    clear();
    const size = cell();
    const gradient = ctx.createRadialGradient(px, py, 0, px, py, RADIUS);
    gradient.addColorStop(0, `rgba(${rgb}, 0.55)`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1;
    ctx.beginPath();
    // Las líneas caen en múltiplos de la celda, igual que la grilla CSS (línea de 1 px al inicio de cada celda).
    for (let x = Math.ceil((px - RADIUS) / size) * size; x <= px + RADIUS; x += size) {
      ctx.moveTo(x + 0.5, py - RADIUS);
      ctx.lineTo(x + 0.5, py + RADIUS);
    }
    for (let y = Math.ceil((py - RADIUS) / size) * size; y <= py + RADIUS; y += size) {
      ctx.moveTo(px - RADIUS, y + 0.5);
      ctx.lineTo(px + RADIUS, y + 0.5);
    }
    ctx.stroke();
  };

  // Algunos navegadores (Chromium en Linux) disparan un pointermove inicial sin movimiento real al cargar:
  // solo se dibuja cuando el puntero cambió de lugar respecto del evento anterior.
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
    clear();
  };

  const sync = (): void => {
    const should = fine.matches && !reduced.matches;
    if (should === active) return;
    active = should;
    canvas.hidden = !should;
    if (should) {
      fit();
      readColor();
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
  addEventListener("resize", () => {
    if (active) fit();
  });
  // El color del acento cambia con el tema (toggle o sistema).
  new MutationObserver(readColor).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readColor);
  sync();
}

export {};
