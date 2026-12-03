// Menú del celu (<details>): se cierra al elegir un link, con Escape o al tocar fuera.
const menu = document.querySelector<HTMLDetailsElement>("[data-nav-menu]");

if (menu) {
  menu.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) menu.open = false;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary")?.focus();
  });
  document.addEventListener("click", (event) => {
    if (menu.open && event.target instanceof Node && !menu.contains(event.target))
      menu.open = false;
  });
}

// Barra: «suelta» arriba de todo; apenas se baja se forma la burbuja (data-scrolled).
const wrap = document.querySelector<HTMLElement>("[data-nav-wrap]");
if (wrap) {
  let frame = 0;
  const sync = (): void => {
    frame = 0;
    wrap.toggleAttribute("data-scrolled", window.scrollY > 8);
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!frame) frame = requestAnimationFrame(sync);
    },
    { passive: true },
  );
  sync();
}

export {};
