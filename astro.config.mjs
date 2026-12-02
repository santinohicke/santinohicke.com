// @ts-check
import { defineConfig } from "astro/config";

// Sitio 100% estático (stack.md). SITE_URL se define por entorno en deploy-staging/lanzamiento.
// Formato `directory` (ruta/index.html) con barra final en todas las rutas de página: Cloudflare Pages sirve `/en/` y
// `/proyectos/icarus/` sin ambigüedad (con `format: "file"` `/en/` saldría de `en.html`). Ver T1-notas.md.
export default defineConfig({
  site: process.env["SITE_URL"] ?? "https://santinohicke.com",
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
  i18n: {
    locales: ["es", "en"],
    defaultLocale: "es",
    routing: { prefixDefaultLocale: false },
  },
});
