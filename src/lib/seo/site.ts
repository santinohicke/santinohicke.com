/**
 * Configuración de URL base y @id canónico para SEO/JSON-LD.
 * Por defecto apunta a `https://santinohicke.pages.dev` hasta que exista `santinohicke.com` (dudas.md #1).
 */
export const DEFAULT_SITE_URL = "https://santinohicke.pages.dev";

export function normalizeSiteUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

export function resolveSiteUrl(
  site?: string | URL,
  env?: Record<string, string | undefined>,
): string {
  const fromEnv = env?.["SITE_URL"]?.trim();
  if (fromEnv) return normalizeSiteUrl(fromEnv);
  if (site) return normalizeSiteUrl(typeof site === "string" ? site : site.toString());
  return DEFAULT_SITE_URL;
}

export function personId(siteUrl: string): string {
  return `${normalizeSiteUrl(siteUrl)}/#person`;
}

export function profilePageId(siteUrl: string): string {
  return `${normalizeSiteUrl(siteUrl)}/#profilepage`;
}
