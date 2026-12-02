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

export {};
