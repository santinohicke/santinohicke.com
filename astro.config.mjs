// @ts-check
import fs from "node:fs";
import path from "node:path";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { createSitemapOptions } from "./src/lib/seo/sitemap";
import { resolveSiteUrl } from "./src/lib/seo/site";

// Sitio 100% estático (stack.md). SITE_URL se define por entorno (por defecto pages.dev hasta tener el .com).
// Formato `directory` (ruta/index.html) con barra final en todas las rutas de página: Cloudflare Pages sirve `/en/` y
// `/proyectos/icarus/` sin ambigüedad (con `format: "file"` `/en/` saldría de `en.html`). Ver T1-notas.md.
const SITE_URL = resolveSiteUrl(undefined, process.env);

function findFallbackProjectSlugs() {
  const esDir = path.resolve("src/content/proyectos");
  const enDir = path.join(esDir, "en");
  const esFiles = fs.readdirSync(esDir).filter((f) => f.endsWith(".md"));
  const enSet = new Set(
    fs.existsSync(enDir) ? fs.readdirSync(enDir).filter((f) => f.endsWith(".md")) : [],
  );
  return new Set(esFiles.filter((f) => !enSet.has(f)).map((f) => f.replace(/\.md$/, "")));
}

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
  vite: {
    build: {
      // Evita scripts inline < 4 KB para cumplir CSP estricta sin 'unsafe-inline' en script-src.
      assetsInlineLimit: 0,
    },
  },
  integrations: [
    sitemap(
      createSitemapOptions({
        siteUrl: SITE_URL,
        fallbackProjectSlugs: findFallbackProjectSlugs(),
      }),
    ),
  ],
  i18n: {
    locales: ["es", "en"],
    defaultLocale: "es",
    routing: { prefixDefaultLocale: false },
  },
});
