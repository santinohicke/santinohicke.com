import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SITE = process.env["SITE_URL"]?.replace(/\/+$/, "") || "https://santinohicke.pages.dev";

const SLUGS = fs
  .readdirSync(path.join(ROOT, "src/content/proyectos"))
  .filter((n) => n.endsWith(".md"))
  .map((n) => n.replace(/\.md$/, ""))
  .sort();

const PAGES = [
  "/",
  "/en/",
  ...SLUGS.map((s) => `/proyectos/${s}/`),
  ...SLUGS.map((s) => `/en/projects/${s}/`),
];

test.describe("archivos de crawlers, llms, OG y CV (200)", () => {
  test("robots.txt, sitemap, llms*, .md crudos, OG PNGs y CVs responden 200", async ({
    request,
  }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsTxt = await robots.text();
    expect(robotsTxt).toContain("User-agent: GPTBot");
    expect(robotsTxt).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);

    const index = await request.get("/sitemap-index.xml");
    expect(index.status()).toBe(200);
    const indexXml = await index.text();
    expect(indexXml).toContain("sitemap-0.xml");

    const sm0 = await request.get("/sitemap-0.xml");
    expect(sm0.status()).toBe(200);
    const smXml = await sm0.text();
    expect(smXml).toContain(`${SITE}/proyectos/icarus/`);
    expect(smXml).toContain(`${SITE}/en/projects/icarus/`);
    expect(smXml).toContain('hreflang="x-default"');

    for (const p of ["/llms.txt", "/en/llms.txt", "/llms-full.txt"]) {
      const res = await request.get(p);
      expect(res.status(), p).toBe(200);
      const text = await res.text();
      expect(text, p).toContain("Santino Hickethier");
      expect(text, p).not.toContain("santino-hickethier-225589216");
      expect(text, p).not.toContain("HOMELAB_MASTER_CONTEXT");
    }

    for (const slug of SLUGS) {
      const mdRes = await request.get(`/proyectos/${slug}.md`);
      expect(mdRes.status(), slug).toBe(200);
      expect(await mdRes.text()).toContain("## ");

      for (const ogUrl of [`/og/proyectos/${slug}.png`, `/og/en/projects/${slug}.png`]) {
        const ogRes = await request.get(ogUrl);
        expect(ogRes.status(), ogUrl).toBe(200);
        expect(ogRes.headers()["content-type"]).toContain("image/png");
      }
    }

    for (const ogUrl of ["/og/home.png", "/og/en/home.png"]) {
      const res = await request.get(ogUrl);
      expect(res.status(), ogUrl).toBe(200);
      expect(res.headers()["content-type"]).toContain("image/png");
    }

    for (const cv of ["/cv/CV_Santino_Hickethier.pdf", "/cv/CV_Santino_Hickethier_EN.pdf"]) {
      const res = await request.get(cv);
      expect(res.status(), cv).toBe(200);
      const body = await res.body();
      expect(body.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    }
  });
});

test.describe("meta, canonical, hreflang, OG y JSON-LD en todas las páginas", () => {
  for (const url of PAGES) {
    test(`${url} tiene canonical propio, hreflang, OG y JSON-LD válido`, async ({ page }) => {
      await page.goto(url);

      // Indexable (sin noindex)
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

      // Canonical absoluto por página
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBe(`${SITE}${url}`);

      // Description de 140-160 caracteres
      const desc = await page.locator('meta[name="description"]').getAttribute("content");
      expect(desc).toBeTruthy();
      expect(desc!.length).toBeGreaterThanOrEqual(140);
      expect(desc!.length).toBeLessThanOrEqual(160);

      // hreflang es, en y x-default
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);

      // Open Graph + Twitter
      const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(ogImage).toMatch(new RegExp(`^${SITE}/og/.*\\.png$`));
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        "content",
        "summary_large_image",
      );

      // JSON-LD parsea y contiene @id correcto
      const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(scripts.length).toBeGreaterThanOrEqual(1);
      for (const raw of scripts) {
        expect(() => JSON.parse(raw)).not.toThrow();
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        expect(JSON.stringify(parsed)).toContain(`${SITE}/#person`);
        expect(raw).not.toContain("santino-hickethier-225589216");
      }
    });
  }
});

test.describe("página 404", () => {
  test("muestra «Esta página no aterrizó», botón al inicio, noindex y canvas del cohete", async ({
    page,
  }) => {
    const res = await page.goto("/ruta-que-no-existe/");
    expect(res?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("Esta página no aterrizó");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('a[href="/"]').first()).toBeVisible();
    await expect(page.locator("[data-crash-stage]")).toHaveAttribute("data-crash-state", "canvas");
    await expect(page.locator("[data-crash-canvas]")).toBeVisible();
  });

  test("con reduced motion muestra el cohete estrellado estático en el canvas", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/404/");
    await expect(page.locator("[data-crash-stage]")).toHaveAttribute("data-crash-state", "canvas");
    const painted = await page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>("[data-crash-canvas]");
      const ctx2d = c?.getContext("2d");
      if (!c || !ctx2d) return 0;
      const d = ctx2d.getImageData(0, 0, c.width, c.height).data;
      let count = 0;
      for (let i = 3; i < d.length; i += 4) if ((d[i] ?? 0) > 0) count += 1;
      return count;
    });
    expect(painted).toBeGreaterThan(50);
    await ctx.close();
  });

  test("sin JS muestra el póster SVG estático y el botón de volver", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/404/");
    await expect(page.locator("[data-crash-stage]")).toHaveAttribute("data-crash-state", "static");
    await expect(page.locator(".not-found__poster")).toBeVisible();
    await expect(page.locator("h1")).toHaveText("Esta página no aterrizó");
    await ctx.close();
  });
});
