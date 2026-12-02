/** Une el sitio base con una ruta y devuelve una URL absoluta (canonical, sitemap, @id). */
export function absoluteUrl(site: string, path: string): string {
  return new URL(path, site.endsWith("/") ? site : `${site}/`).toString();
}
