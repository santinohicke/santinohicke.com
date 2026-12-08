import type { LinkItem, SitemapItem } from "@astrojs/sitemap";
import { PAGINAS } from "../../i18n/routes";
import { absoluteUrl } from "../site";
import { normalizeSiteUrl } from "./site";

export interface SitemapConfigInput {
  siteUrl: string;
  /** Slugs de proyectos que no tienen traducción al inglés (se excluye `/en/projects/<slug>/`). */
  fallbackProjectSlugs?: ReadonlySet<string>;
  /** Fecha real de última modificación (YYYY-MM-DD) para una ruta; si devuelve undefined no se emite `lastmod`. */
  lastmodForPath?: (pathname: string) => string | undefined;
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

export function shouldIncludeInSitemap(
  pageUrl: string,
  fallbackProjectSlugs?: ReadonlySet<string>,
): boolean {
  const pathname = normalizePath(new URL(pageUrl).pathname);
  if (pathname === "/404/") return false;

  const enProjectMatch = pathname.match(/^\/en\/projects\/([^/]+)\/$/);
  if (enProjectMatch?.[1] && fallbackProjectSlugs?.has(enProjectMatch[1])) {
    return false;
  }

  return true;
}

export function sitemapLinksForPath(
  pathname: string,
  siteUrl: string,
  fallbackProjectSlugs?: ReadonlySet<string>,
): LinkItem[] | undefined {
  const site = normalizeSiteUrl(siteUrl);
  const path = normalizePath(pathname);

  if (path === "/" || path === "/en/") {
    const esUrl = absoluteUrl(site, "/");
    const enUrl = absoluteUrl(site, "/en/");
    return [
      { lang: "es", url: esUrl },
      { lang: "en", url: enUrl },
      { lang: "x-default", url: esUrl },
    ];
  }

  const esProject = path.match(/^\/proyectos\/([^/]+)\/$/);
  const enProject = path.match(/^\/en\/projects\/([^/]+)\/$/);
  const slug = esProject?.[1] ?? enProject?.[1];
  if (slug) {
    const esUrl = absoluteUrl(site, `/proyectos/${slug}/`);
    const enUrl = absoluteUrl(site, `/en/projects/${slug}/`);
    if (fallbackProjectSlugs?.has(slug)) {
      return [
        { lang: "es", url: esUrl },
        { lang: "x-default", url: esUrl },
      ];
    }
    return [
      { lang: "es", url: esUrl },
      { lang: "en", url: enUrl },
      { lang: "x-default", url: esUrl },
    ];
  }

  for (const pair of Object.values(PAGINAS)) {
    const esNorm = normalizePath(pair.es);
    const enNorm = normalizePath(pair.en);
    if (path === esNorm || path === enNorm) {
      const esUrl = absoluteUrl(site, esNorm);
      const enUrl = absoluteUrl(site, enNorm);
      return [
        { lang: "es", url: esUrl },
        { lang: "en", url: enUrl },
        { lang: "x-default", url: esUrl },
      ];
    }
  }

  return undefined;
}

export function createSitemapOptions(input: SitemapConfigInput) {
  const site = normalizeSiteUrl(input.siteUrl);
  const fallbacks = input.fallbackProjectSlugs;

  return {
    filter: (page: string) => shouldIncludeInSitemap(page, fallbacks),
    serialize: (item: SitemapItem): SitemapItem => {
      const pathname = new URL(item.url).pathname;
      const links = sitemapLinksForPath(pathname, site, fallbacks);
      const lastmod = input.lastmodForPath?.(normalizePath(pathname));
      return { ...item, ...(links ? { links } : {}), ...(lastmod ? { lastmod } : {}) };
    },
  };
}
