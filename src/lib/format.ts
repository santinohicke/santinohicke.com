import type { Locale } from "../i18n/routes";

const TAGS: Record<Locale, string> = { es: "es-AR", en: "en" };

/**
 * Fecha legible desde `YYYY-MM` o `YYYY-MM-DD` ("noviembre de 2026", "29 de noviembre de 2023").
 * Siempre en UTC: la fecha del contenido no cambia según la zona horaria de quien construye el sitio.
 */
export function formatFecha(fecha: string, locale: Locale): string {
  const [y, m, d] = fecha.split("-").map(Number);
  if (!y || !m) throw new Error(`Fecha inválida: "${fecha}"`);
  const date = new Date(Date.UTC(y, m - 1, d ?? 1));
  const options: Intl.DateTimeFormatOptions = {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    ...(d ? { day: "numeric" } : {}),
  };
  return new Intl.DateTimeFormat(TAGS[locale], options).format(date);
}

/** Host sin `www.` para mostrar una URL corta ("icarus-ai.pages.dev"). */
export function hostOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

export interface TextoConLink {
  text: string;
  href?: string;
}

/**
 * Parte un texto con links estilo Markdown (`[texto](https://…)`) en tramos. Solo acepta https:
 * cualquier otra cosa queda como texto literal.
 */
export function inlineLinks(texto: string): TextoConLink[] {
  const out: TextoConLink[] = [];
  const re = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
  let last = 0;
  for (const m of texto.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: texto.slice(last, i) });
    out.push({ text: m[1] ?? "", href: m[2] ?? "" });
    last = i + m[0].length;
  }
  if (last < texto.length) out.push({ text: texto.slice(last) });
  return out;
}
