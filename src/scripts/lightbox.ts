// Imágenes de Trayectoria: al tocarlas se abren grandes en un <dialog> (Esc, la × o el fondo cierran).
// Sin JS (o sin <dialog>), el link abre la imagen grande directamente.
const dialog = document.querySelector<HTMLDialogElement>("[data-zoom-dialog]");
const img = dialog?.querySelector<HTMLImageElement>(".zoom__img");

if (dialog && img && typeof dialog.showModal === "function") {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-zoom]")) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      img.src = link.href;
      img.alt = link.dataset["alt"] ?? "";
      dialog.showModal();
    });
  }
  // Un click en el fondo (fuera de la imagen) cierra.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    img.removeAttribute("src");
  });
}

export {};
