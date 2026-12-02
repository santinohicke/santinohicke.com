/**
 * Rutas por idioma. Los segmentos difieren (`/proyectos/` vs `/en/projects/`), así que no alcanzan los helpers de
 * Astro i18n: toda ruta del sitio sale de acá (nav, footer, tarjetas, alternates). Funciones puras.
 * Las páginas terminan en barra (`build.format: "directory"`): así Cloudflare Pages las sirve sin redirección.
 */
export type Locale = "es" | "en";

export const LOCALES: readonly Locale[] = ["es", "en"];

/** Páginas internas fijas (las crea la tarea T3; el nav y el footer ya las enlazan). */
export const PAGINAS = {
  about: { es: "/sobre-mi/", en: "/en/about/" },
  docs: { es: "/documentacion/", en: "/en/docs/" },
  uses: { es: "/uses/", en: "/en/uses/" },
} as const satisfies Record<string, Record<Locale, string>>;

export type PaginaId = keyof typeof PAGINAS;

export function homePath(locale: Locale): string {
  return locale === "es" ? "/" : "/en/";
}

export function projectPath(locale: Locale, slug: string): string {
  return locale === "es" ? `/proyectos/${slug}/` : `/en/projects/${slug}/`;
}

export function pagePath(id: PaginaId, locale: Locale): string {
  return PAGINAS[id][locale];
}

/** Ancla de una sección de la home, siempre desde la raíz (sirve también desde las páginas internas). */
export function sectionPath(locale: Locale, id: string): string {
  return `${homePath(locale)}#${id}`;
}

/** Par de rutas es/en de una misma página, para el selector de idioma y el hreflang. */
export type Alternates = Record<Locale, string>;

export function homeAlternates(): Alternates {
  return { es: homePath("es"), en: homePath("en") };
}

export function projectAlternates(slug: string): Alternates {
  return { es: projectPath("es", slug), en: projectPath("en", slug) };
}

export function pageAlternates(id: PaginaId): Alternates {
  return { ...PAGINAS[id] };
}

export function otherLocale(locale: Locale): Locale {
  return locale === "es" ? "en" : "es";
}
