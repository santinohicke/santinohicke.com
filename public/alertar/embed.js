const embeds = document.querySelectorAll("[data-alertar-embed]");

for (const embed of embeds) {
  const trigger = embed.querySelector("[data-alertar-trigger]");
  const stage = embed.querySelector("[data-alertar-stage]");
  const src = embed.getAttribute("data-alertar-src");
  const title = embed.getAttribute("data-alertar-title") ?? "AlertAR 3D";

  if (!(trigger instanceof HTMLButtonElement) || !(stage instanceof HTMLElement) || !src) {
    continue;
  }

  trigger.addEventListener("click", () => {
    if (embed.getAttribute("data-alertar-state") === "loaded") return;
    const iframe = document.createElement("iframe");
    iframe.className = "alertar-embed__frame";
    iframe.src = src;
    iframe.title = title;
    iframe.loading = "lazy";
    iframe.allow = "fullscreen";
    iframe.setAttribute("allowfullscreen", "");
    stage.replaceChildren(iframe);
    embed.setAttribute("data-alertar-state", "loaded");
    iframe.focus();
  });
}
