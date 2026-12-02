// Aparición al hacer scroll: suma `.is-in` a cada `.reveal` cuando entra en pantalla (una sola vez).
// El CSS solo oculta si el <head> puso `reveal-ready`; sin JS o con reduced motion todo se ve.
const root = document.documentElement;
const items = [...document.querySelectorAll<HTMLElement>(".reveal")];

if ("IntersectionObserver" in window && items.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  for (const item of items) observer.observe(item);
}

// Avisa al <head> que el script llegó: así no vuelve a mostrar todo por el temporizador de respaldo.
root.dataset["reveal"] = "on";

export {};
