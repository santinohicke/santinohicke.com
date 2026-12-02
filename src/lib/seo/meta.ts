import { PERFIL } from "../../data/perfil";
import { PAGINAS, type Alternates, type Locale } from "../../i18n/routes";
import { absoluteUrl } from "../site";
import { robotsMeta } from "./robots";
import { normalizeSiteUrl } from "./site";

export interface HreflangLink {
  hreflang: "es" | "en" | "x-default";
  href: string;
}

export interface PageMeta {
  title: string;
  description: string;
  author: string;
  authorUrl: string;
  canonical?: string;
  hreflangs: HreflangLink[];
  robots?: "noindex";
  og: {
    type: "website" | "profile" | "article";
    title: string;
    description: string;
    url?: string;
    image: string;
    imageAlt: string;
    imageWidth: 1200;
    imageHeight: 630;
    locale: "es_AR" | "en_US";
    siteName: string;
  };
  twitter: {
    card: "summary_large_image";
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    creator: string;
  };
}

export interface BuildMetaInput {
  siteUrl: string;
  pathname: string;
  title: string;
  description: string;
  locale: Locale;
  alternates?: Alternates;
  ogType?: "website" | "profile" | "article";
  ogImagePath?: string;
  ogImageAlt?: string;
  /** Cuando una ruta /en/ cae al contenido en español, canonicaliza al español y no declara hreflang. */
  esFallback?: boolean;
  /** Cuando la versión española no tiene traducción al inglés, declara solo `es` + `x-default`. */
  enMissing?: boolean;
  /** Páginas que no deben indexarse ni declarar canonical (ej. 404). */
  noindex?: boolean;
  env?: Record<string, string | undefined>;
}

const HOME_DESCRIPTIONS: Record<Locale, string> = {
  es: "Estudiante de Ingeniería Informática en la UCA. Construyo sistemas de punta a punta: hardware, redes, software e IA. Proyectos y logros de Santino Hickethier.",
  en: "Computer Engineering student at UCA. I build systems end to end: hardware, networks, software, and AI. Projects and achievements by Santino Hickethier.",
};

export function homeMetaDescription(locale: Locale): string {
  return HOME_DESCRIPTIONS[locale];
}

/**
 * Ajusta descripciones al rango SEO recomendado (140–160 caracteres) usando solo datos reales.
 * No inventa información: si es corta en proyectos, suma el stack y el autor; si excede 160, recorta por palabra.
 */
export function fitDescription(raw: string, extras: readonly string[] = []): string {
  let text = raw.trim().replace(/\s+/g, " ");
  for (const extra of extras) {
    if (text.length >= 140) break;
    const candidate = `${text} ${extra.trim()}`.trim();
    if (candidate.length <= 160) {
      text = candidate;
    } else if (text.length < 140) {
      const clipped = truncateAtWord(candidate, 160);
      if (clipped.length > text.length) text = clipped;
      break;
    }
  }
  if (text.length > 160) {
    return truncateAtWord(text, 160);
  }
  return text;
}

function truncateAtWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const base = lastSpace > 90 ? slice.slice(0, lastSpace) : slice;
  const cleaned = base.replace(/[.,;:—–-]+$/, "");
  return `${cleaned}.`;
}

export function projectMetaDescription(
  proyecto: { linea: string; stack: readonly string[]; equipo: boolean },
  locale: Locale,
): string {
  const stackLine = `Stack: ${proyecto.stack.join(", ")}.`;
  const authorLine =
    locale === "en"
      ? proyecto.equipo
        ? "Team project with Santino Hickethier."
        : "Project by Santino Hickethier."
      : proyecto.equipo
        ? "Proyecto en equipo con Santino Hickethier."
        : "Proyecto de Santino Hickethier.";
  const affiliationLine =
    locale === "en" ? "Computer Engineering at UCA." : "Ingeniería Informática en la UCA.";
  const scopeLine =
    locale === "en"
      ? "End-to-end systems: hardware, networks, software, and AI."
      : "Sistemas de punta a punta: hardware, redes, software e IA.";
  return fitDescription(proyecto.linea, [stackLine, authorLine, affiliationLine, scopeLine]);
}

/** Mapea cualquier pathname del sitio a la ruta estática de su imagen OG 1200×630. */
export function ogImagePathForRoute(pathname: string): string {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/") return "/og/home.png";
  if (clean === "/en") return "/og/en/home.png";

  const projEs = clean.match(/^\/proyectos\/([^/]+)$/);
  if (projEs?.[1]) return `/og/proyectos/${projEs[1]}.png`;

  const projEn = clean.match(/^\/en\/projects\/([^/]+)$/);
  if (projEn?.[1]) return `/og/en/projects/${projEn[1]}.png`;

  for (const pair of Object.values(PAGINAS)) {
    const esClean = pair.es.replace(/\/+$/, "");
    const enClean = pair.en.replace(/\/+$/, "");
    if (clean === esClean) return `/og${esClean}.png`;
    if (clean === enClean) return `/og${enClean}.png`;
  }

  return "/og/home.png";
}

export function buildMeta(input: BuildMetaInput): PageMeta {
  const site = normalizeSiteUrl(input.siteUrl);
  const locale = input.locale;
  const isHome = input.pathname === "/" || input.pathname === "/en" || input.pathname === "/en/";
  const description = isHome ? homeMetaDescription(locale) : fitDescription(input.description);

  const ogPath = input.ogImagePath ?? ogImagePathForRoute(input.pathname);
  const ogImage = absoluteUrl(site, ogPath);
  const ogImageAlt = input.ogImageAlt ?? input.title;
  const robots = robotsMeta(input.env, input.noindex);

  const canonicalPath = input.esFallback && input.alternates ? input.alternates.es : input.pathname;
  const canonical = input.noindex ? undefined : absoluteUrl(site, canonicalPath);

  const hreflangs: HreflangLink[] = [];
  if (!input.noindex && !input.esFallback && input.alternates) {
    const esUrl = absoluteUrl(site, input.alternates.es);
    hreflangs.push({ hreflang: "es", href: esUrl });
    if (!input.enMissing) {
      hreflangs.push({ hreflang: "en", href: absoluteUrl(site, input.alternates.en) });
    }
    hreflangs.push({ hreflang: "x-default", href: esUrl });
  }

  const authorUrl = absoluteUrl(site, locale === "en" ? "/en/" : "/");

  return {
    title: input.title,
    description,
    author: PERFIL.nombre,
    authorUrl,
    ...(canonical ? { canonical } : {}),
    hreflangs,
    ...(robots ? { robots } : {}),
    og: {
      type: input.ogType ?? (isHome ? "profile" : "website"),
      title: input.title,
      description,
      ...(canonical ? { url: canonical } : {}),
      image: ogImage,
      imageAlt: ogImageAlt,
      imageWidth: 1200,
      imageHeight: 630,
      locale: locale === "en" ? "en_US" : "es_AR",
      siteName: PERFIL.nombre,
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description,
      image: ogImage,
      imageAlt: ogImageAlt,
      creator: `@${PERFIL.alternateName}`,
    },
  };
}
