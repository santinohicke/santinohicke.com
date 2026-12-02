import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import { HEAD_SCRIPT } from "../../src/lib/head-script";
import {
  buildFaqJsonLd,
  buildHomeJsonLd,
  buildProjectJsonLd,
  serializeJsonLd,
} from "../../src/lib/seo/jsonld";
import { buildLlmsFullTxt, buildLlmsTxt, proyectoToMarkdown } from "../../src/lib/seo/llms";
import {
  buildMeta,
  homeMetaDescription,
  ogImagePathForRoute,
  projectMetaDescription,
} from "../../src/lib/seo/meta";
import { renderOgPng } from "../../src/lib/seo/og";
import { robotsMeta } from "../../src/lib/seo/robots";
import { shouldIncludeInSitemap, sitemapLinksForPath } from "../../src/lib/seo/sitemap";
import { DEFAULT_SITE_URL, personId, resolveSiteUrl } from "../../src/lib/seo/site";
import { resolveLogros, resolveProyectos } from "../../src/lib/content";
import { LOGROS_FIXTURE, PROYECTOS_EN_FIXTURE, PROYECTOS_ES_FIXTURE } from "../fixtures/proyectos";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("site URL y robotsMeta", () => {
  it("usa https://santinohicke.pages.dev por defecto y respeta SITE_URL", () => {
    expect(resolveSiteUrl(undefined, {})).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl(undefined, {})).toBe("https://santinohicke.pages.dev");
    expect(resolveSiteUrl(undefined, { SITE_URL: "https://santinohicke.com/" })).toBe(
      "https://santinohicke.com",
    );
    expect(personId("https://santinohicke.pages.dev/")).toBe(
      "https://santinohicke.pages.dev/#person",
    );
  });

  it("es indexable por defecto (sin noindex) y emite noindex solo si PUBLIC_INDEXAR=false o forceNoindex", () => {
    expect(robotsMeta({})).toBeUndefined();
    expect(robotsMeta({ PUBLIC_INDEXAR: "true" })).toBeUndefined();
    expect(robotsMeta({ PUBLIC_INDEXAR: "false" })).toBe("noindex");
    expect(robotsMeta({}, true)).toBe("noindex");
  });
});

describe("meta, canonical, hreflang y OG", () => {
  it("mantiene las descripciones de home en 140–160 caracteres", () => {
    for (const locale of ["es", "en"] as const) {
      const desc = homeMetaDescription(locale);
      expect(desc.length, locale).toBeGreaterThanOrEqual(140);
      expect(desc.length, locale).toBeLessThanOrEqual(160);
    }
  });

  it("arma meta descriptions de proyectos en 140–160 caracteres sin inventar datos", () => {
    const proyectosEs = resolveProyectos(PROYECTOS_ES_FIXTURE, PROYECTOS_EN_FIXTURE, "es");
    for (const p of proyectosEs) {
      const desc = projectMetaDescription(p, "es");
      expect(desc.length).toBeGreaterThanOrEqual(140);
      expect(desc.length).toBeLessThanOrEqual(160);
      expect(desc).toContain(p.linea);
    }

    const dir = path.join(ROOT, "src/content/proyectos");
    for (const file of fs.readdirSync(dir).filter((n) => n.endsWith(".md"))) {
      const rawEs = fs.readFileSync(path.join(dir, file), "utf8");
      const rawEn = fs.readFileSync(path.join(dir, "en", file), "utf8");
      const esData = parseYaml(rawEs.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "") as {
        linea: string;
        stack: string[];
        equipo?: boolean;
      };
      const enData = parseYaml(rawEn.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "") as {
        linea: string;
      };
      const dEs = projectMetaDescription(
        { linea: esData.linea, stack: esData.stack, equipo: !!esData.equipo },
        "es",
      );
      const dEn = projectMetaDescription(
        { linea: enData.linea, stack: esData.stack, equipo: !!esData.equipo },
        "en",
      );
      expect(dEs.length, `${file} es`).toBeGreaterThanOrEqual(140);
      expect(dEs.length, `${file} es`).toBeLessThanOrEqual(160);
      expect(dEn.length, `${file} en`).toBeGreaterThanOrEqual(140);
      expect(dEn.length, `${file} en`).toBeLessThanOrEqual(160);
    }
  });

  it("genera canonical absoluto, hreflang es/en/x-default e imagen OG", () => {
    const meta = buildMeta({
      siteUrl: "https://santinohicke.pages.dev",
      pathname: "/proyectos/icarus/",
      title: "Icarus · Santino Hickethier",
      description: "Simulador de aterrizaje de un cohete reutilizable en Rust y WebAssembly.",
      locale: "es",
      alternates: { es: "/proyectos/icarus/", en: "/en/projects/icarus/" },
    });

    expect(meta.canonical).toBe("https://santinohicke.pages.dev/proyectos/icarus/");
    expect(meta.robots).toBeUndefined();
    expect(meta.hreflangs).toEqual([
      { hreflang: "es", href: "https://santinohicke.pages.dev/proyectos/icarus/" },
      { hreflang: "en", href: "https://santinohicke.pages.dev/en/projects/icarus/" },
      { hreflang: "x-default", href: "https://santinohicke.pages.dev/proyectos/icarus/" },
    ]);
    expect(meta.og.image).toBe("https://santinohicke.pages.dev/og/proyectos/icarus.png");
    expect(meta.twitter.card).toBe("summary_large_image");
  });

  it("si una ruta en inglés cae en fallback español, canonicaliza al español y omite hreflang", () => {
    const meta = buildMeta({
      siteUrl: "https://santinohicke.pages.dev",
      pathname: "/en/projects/beta/",
      title: "Beta ES · Santino Hickethier",
      description: "Descripción de prueba",
      locale: "en",
      alternates: { es: "/proyectos/beta/", en: "/en/projects/beta/" },
      esFallback: true,
    });

    expect(meta.canonical).toBe("https://santinohicke.pages.dev/proyectos/beta/");
    expect(meta.hreflangs).toEqual([]);
  });

  it("si falta traducción al inglés, la página española solo declara es + x-default", () => {
    const meta = buildMeta({
      siteUrl: "https://santinohicke.pages.dev",
      pathname: "/proyectos/beta/",
      title: "Beta ES · Santino Hickethier",
      description: "Descripción de prueba",
      locale: "es",
      alternates: { es: "/proyectos/beta/", en: "/en/projects/beta/" },
      enMissing: true,
    });

    expect(meta.hreflangs).toEqual([
      { hreflang: "es", href: "https://santinohicke.pages.dev/proyectos/beta/" },
      { hreflang: "x-default", href: "https://santinohicke.pages.dev/proyectos/beta/" },
    ]);
  });

  it("mapea rutas de T3, home y proyectos a rutas de imagen OG válidas", () => {
    expect(ogImagePathForRoute("/")).toBe("/og/home.png");
    expect(ogImagePathForRoute("/en/")).toBe("/og/en/home.png");
    expect(ogImagePathForRoute("/proyectos/uca-mcp/")).toBe("/og/proyectos/uca-mcp.png");
    expect(ogImagePathForRoute("/en/projects/uca-mcp/")).toBe("/og/en/projects/uca-mcp.png");
    expect(ogImagePathForRoute("/sobre-mi/")).toBe("/og/sobre-mi.png");
    expect(ogImagePathForRoute("/en/about/")).toBe("/og/en/about.png");
    expect(ogImagePathForRoute("/404")).toBe("/og/home.png");
  });
});

describe("JSON-LD", () => {
  it("home emite ProfilePage + Person con @id basado en SITE_URL y sin URL vieja de LinkedIn", () => {
    const doc = buildHomeJsonLd({
      siteUrl: "https://santinohicke.pages.dev",
      locale: "es",
      buildDate: "2026-12-02",
      ogImageUrl: "https://santinohicke.pages.dev/og/home.png",
    });

    const graph = doc["@graph"] as unknown as Array<Record<string, unknown>>;
    expect(graph).toHaveLength(2);
    expect(graph[0]?.["@type"]).toBe("ProfilePage");
    expect(graph[0]?.["mainEntity"]).toEqual({ "@id": "https://santinohicke.pages.dev/#person" });
    expect(graph[1]?.["@type"]).toBe("Person");
    expect(graph[1]?.["@id"]).toBe("https://santinohicke.pages.dev/#person");
    expect(graph[1]?.["sameAs"]).toContain("https://www.linkedin.com/in/santinohicke");
    expect(JSON.stringify(doc)).not.toContain("santino-hickethier-225589216");
  });

  it("proyecto emite el tipo de schema del .md + BreadcrumbList", () => {
    const [alfa] = resolveProyectos(PROYECTOS_ES_FIXTURE, PROYECTOS_EN_FIXTURE, "es");
    const doc = buildProjectJsonLd({
      siteUrl: "https://santinohicke.pages.dev",
      locale: "es",
      proyecto: alfa!,
      pagePath: "/proyectos/alfa/",
      ogImageUrl: "https://santinohicke.pages.dev/og/proyectos/alfa.png",
    });

    const graph = doc["@graph"] as unknown as Array<Record<string, unknown>>;
    expect(graph).toHaveLength(2);
    expect(graph[0]?.["@type"]).toBe("WebApplication");
    expect(graph[0]?.["author"]).toEqual({ "@id": "https://santinohicke.pages.dev/#person" });
    expect(graph[1]?.["@type"]).toBe("BreadcrumbList");
  });

  it("FAQPage reutilizable y escape de < en serializeJsonLd", () => {
    const faq = buildFaqJsonLd([
      { question: "¿Quién es Santino?", answer: "Estudiante <U1> de Ingeniería Informática." },
    ]);
    expect(faq["@type"]).toBe("FAQPage");
    const serialized = serializeJsonLd(faq);
    expect(serialized).not.toContain("<");
    expect(serialized).toContain("\\u003cU1>");
    expect(() => JSON.parse(serialized)).not.toThrow();
  });
});

describe("llms.txt, llms-full.txt y markdown por proyecto", () => {
  const proyectos = resolveProyectos(PROYECTOS_ES_FIXTURE, PROYECTOS_EN_FIXTURE, "es");
  const logros = resolveLogros(LOGROS_FIXTURE);
  const ahora = {
    actualizado: "2026-12-02",
    items: [{ es: "Novate en Dev3pack", en: "Novate at Dev3pack" }],
  };

  it("incluye proyectos, logros, ahora, contacto, redes y enlaces a .md", () => {
    const txt = buildLlmsTxt({
      locale: "es",
      siteUrl: "https://santinohicke.pages.dev",
      proyectos,
      logros,
      ahora,
    });
    expect(txt).toContain("# Santino Hickethier");
    expect(txt).toContain("https://santinohicke.pages.dev/proyectos/alfa/");
    expect(txt).toContain("https://santinohicke.pages.dev/proyectos/beta.md");
    expect(txt).toContain("santinohick@gmail.com");

    const full = buildLlmsFullTxt({
      siteUrl: "https://santinohicke.pages.dev",
      proyectos,
      logros,
      ahora,
    });
    expect(full).toContain("### Alfa ES");
    expect(full).toContain("Texto en español de Beta.");

    const md = proyectoToMarkdown({
      proyecto: proyectos[0]!,
      siteUrl: "https://santinohicke.pages.dev",
    });
    expect(md).toContain("# Alfa ES");
    expect(md).toContain("https://github.com/santinohicke/alfa");
  });
});

describe("sitemap helpers", () => {
  const fallbacks = new Set(["beta"]);

  it("excluye /404/ y proyectos en fallback inglés", () => {
    expect(shouldIncludeInSitemap("https://santinohicke.pages.dev/404/", fallbacks)).toBe(false);
    expect(
      shouldIncludeInSitemap("https://santinohicke.pages.dev/en/projects/beta/", fallbacks),
    ).toBe(false);
    expect(
      shouldIncludeInSitemap("https://santinohicke.pages.dev/en/projects/alfa/", fallbacks),
    ).toBe(true);
  });

  it("empareja /proyectos/<slug>/ con /en/projects/<slug>/ y las rutas de T3", () => {
    expect(
      sitemapLinksForPath("/proyectos/icarus/", "https://santinohicke.pages.dev", fallbacks),
    ).toEqual([
      { lang: "es", url: "https://santinohicke.pages.dev/proyectos/icarus/" },
      { lang: "en", url: "https://santinohicke.pages.dev/en/projects/icarus/" },
      { lang: "x-default", url: "https://santinohicke.pages.dev/proyectos/icarus/" },
    ]);

    expect(
      sitemapLinksForPath("/proyectos/beta/", "https://santinohicke.pages.dev", fallbacks),
    ).toEqual([
      { lang: "es", url: "https://santinohicke.pages.dev/proyectos/beta/" },
      { lang: "x-default", url: "https://santinohicke.pages.dev/proyectos/beta/" },
    ]);

    expect(sitemapLinksForPath("/sobre-mi/", "https://santinohicke.pages.dev", fallbacks)).toEqual([
      { lang: "es", url: "https://santinohicke.pages.dev/sobre-mi/" },
      { lang: "en", url: "https://santinohicke.pages.dev/en/about/" },
      { lang: "x-default", url: "https://santinohicke.pages.dev/sobre-mi/" },
    ]);
  });
});

describe("OG image renderer", () => {
  it("genera PNGs de 1200x630 para home y proyectos con captura", async () => {
    const homePng = await renderOgPng({
      eyebrow: "Portfolio",
      title: "Santino Hickethier",
      subtitle: "Estudiante de Ingeniería Informática en la UCA.",
      tags: ["Rust", "MCP", "IA"],
      siteHost: "santinohicke.pages.dev",
    });
    const homeMeta = await sharp(homePng).metadata();
    expect(homeMeta.format).toBe("png");
    expect(homeMeta.width).toBe(1200);
    expect(homeMeta.height).toBe(630);

    const projPng = await renderOgPng({
      eyebrow: "Santino Hickethier · Proyecto",
      title: "Icarus",
      subtitle: "Simulador de aterrizaje de un cohete reutilizable en Rust.",
      tags: ["Rust", "WebAssembly"],
      siteHost: "santinohicke.pages.dev",
      coverPath: path.join(ROOT, "src/assets/proyectos/icarus/cover.jpg"),
    });
    const projMeta = await sharp(projPng).metadata();
    expect(projMeta.format).toBe("png");
    expect(projMeta.width).toBe(1200);
    expect(projMeta.height).toBe(630);
  });
});

describe("archivos públicos de Cloudflare y CV", () => {
  it("robots.txt permite crawlers de IA y apunta al sitemap de pages.dev", () => {
    const robots = fs.readFileSync(path.join(ROOT, "public/robots.txt"), "utf8");
    expect(robots).toContain("User-agent: OAI-SearchBot");
    expect(robots).toContain("User-agent: GPTBot");
    expect(robots).toContain("User-agent: ClaudeBot");
    expect(robots).toContain("User-agent: PerplexityBot");
    expect(robots).toContain("Sitemap: https://santinohicke.pages.dev/sitemap-index.xml");
  });

  it("_headers incluye caché immutable, wasm, nosniff, Referrer-Policy, CSP con hash del HEAD_SCRIPT y sin noindex", () => {
    const headers = fs.readFileSync(path.join(ROOT, "public/_headers"), "utf8");
    const hash = `sha256-${crypto.createHash("sha256").update(HEAD_SCRIPT).digest("base64")}`;
    expect(headers).toContain("Cache-Control: public, max-age=31536000, immutable");
    expect(headers).toContain("Content-Type: application/wasm");
    expect(headers).toContain("X-Content-Type-Options: nosniff");
    expect(headers).toContain("Referrer-Policy: strict-origin-when-cross-origin");
    expect(headers).toContain("'wasm-unsafe-eval'");
    expect(headers).toContain(`'${hash}'`);
    expect(headers).not.toContain("X-Robots-Tag: noindex");
  });

  it("_redirects y PDFs de CV vigentes existen en public/", () => {
    const redirects = fs.readFileSync(path.join(ROOT, "public/_redirects"), "utf8");
    expect(redirects).toContain("/cv /cv/CV_Santino_Hickethier.pdf 302");
    expect(redirects).toContain("/en/cv /cv/CV_Santino_Hickethier_EN.pdf 302");
    expect(redirects).toContain("/github https://github.com/santinohicke 302");
    expect(redirects).toContain("/linkedin https://www.linkedin.com/in/santinohicke 302");
    expect(redirects).toContain("/x https://x.com/santinohicke 302");

    for (const pdf of ["CV_Santino_Hickethier.pdf", "CV_Santino_Hickethier_EN.pdf"]) {
      const buf = fs.readFileSync(path.join(ROOT, "public/cv", pdf));
      expect(buf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    }
  });
});
