// @ts-check
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { createSitemapOptions } from "./src/lib/seo/sitemap";
import { resolveSiteUrl } from "./src/lib/seo/site";

// Sitio 100% estático (stack.md). SITE_URL se define por entorno (por defecto https://santinohicke.com).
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

/**
 * Fecha del último commit que tocó esos archivos (YYYY-MM-DD). Da `lastmod` reales en el sitemap: openaeo y Google
 * advierten que fechas falsas ("todo actualizado hoy") anulan la señal de frescura.
 */
function gitDate(paths) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], {
      encoding: "utf8",
    }).trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}

const SHARED_PATHS = ["src/components", "src/layouts", "src/i18n", "src/data"];

function lastmodForPath(pathname) {
  const project = pathname.match(/^\/(?:proyectos|en\/projects)\/([^/]+)\/$/);
  if (project?.[1]) {
    const en = pathname.startsWith("/en/");
    return gitDate([
      `src/content/proyectos/${en ? "en/" : ""}${project[1]}.md`,
      "src/pages/proyectos",
      "src/pages/en/projects",
    ]);
  }
  if (pathname === "/" || pathname === "/en/") {
    return gitDate([
      "src/content",
      "src/pages/index.astro",
      "src/pages/en/index.astro",
      ...SHARED_PATHS,
    ]);
  }
  return gitDate(["src/content/paginas", "src/pages", ...SHARED_PATHS]);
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
        lastmodForPath,
      }),
    ),
  ],
  i18n: {
    locales: ["es", "en"],
    defaultLocale: "es",
    routing: { prefixDefaultLocale: false },
  },
});
