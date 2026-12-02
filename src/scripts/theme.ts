// Toggle de tema: único comportamiento que necesita JS (el tema sin JS lo resuelve prefers-color-scheme).
// Delegado en `document`: no depende de que el botón exista al cargar.
type Theme = "claro" | "oscuro";

const root = document.documentElement;
const dark = matchMedia("(prefers-color-scheme: dark)");

/** Tema efectivo: el elegido con el toggle o, si no hay, el del sistema. */
function effective(): Theme {
  const chosen = root.dataset["theme"];
  if (chosen === "claro" || chosen === "oscuro") return chosen;
  return dark.matches ? "oscuro" : "claro";
}

function syncPressed(): void {
  const pressed = String(effective() === "oscuro");
  for (const button of document.querySelectorAll("[data-theme-toggle]"))
    button.setAttribute("aria-pressed", pressed);
}

function choose(theme: Theme): void {
  root.dataset["theme"] = theme;
  try {
    localStorage.setItem("tema", theme);
  } catch {
    // Almacenamiento bloqueado: el tema vale para esta visita.
  }
  syncPressed();
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("[data-theme-toggle]")) return;
  choose(effective() === "oscuro" ? "claro" : "oscuro");
});

dark.addEventListener("change", syncPressed);
syncPressed();

export {};
