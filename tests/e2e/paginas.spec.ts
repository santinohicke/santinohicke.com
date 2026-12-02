import { expect, test } from "@playwright/test";

const INTERNAL_PAGES = [
  {
    url: "/sobre-mi/",
    otherUrl: "/en/about/",
    locale: "es",
    otherLocale: "en",
    title: "Sobre mí",
    mustContain: ["UCA", "196", "¿Quién es Santino Hickethier?"],
  },
  {
    url: "/en/about/",
    otherUrl: "/sobre-mi/",
    locale: "en",
    otherLocale: "es",
    title: "About me",
    mustContain: ["UCA", "196", "Who is Santino Hickethier?"],
  },
  {
    url: "/documentacion/",
    otherUrl: "/en/docs/",
    locale: "es",
    otherLocale: "en",
    title: "Documentación",
    mustContain: ["Astro 7", "Icarus", "planck", "/llms.txt"],
  },
  {
    url: "/en/docs/",
    otherUrl: "/documentacion/",
    locale: "en",
    otherLocale: "es",
    title: "Documentation",
    mustContain: ["Astro 7", "Icarus", "planck", "/en/llms.txt"],
  },
  {
    url: "/uses/",
    otherUrl: "/en/uses/",
    locale: "es",
    otherLocale: "en",
    title: "Uses",
    mustContain: ["T3 Code", "Claude Pro", "Gemini Pro", "Opus 5.5", "Hydrogen 4"],
  },
  {
    url: "/en/uses/",
    otherUrl: "/uses/",
    locale: "en",
    otherLocale: "es",
    title: "Uses",
    mustContain: ["T3 Code", "Claude Pro", "Gemini Pro", "Opus 5.5", "Hydrogen 4"],
  },
] as const;

test.describe("páginas internas T3 sin JS", () => {
  test.use({ javaScriptEnabled: false });

  for (const p of INTERNAL_PAGES) {
    test(`${p.url} responde 200, con h1 único, alternates e imágenes con alt`, async ({ page }) => {
      const response = await page.goto(p.url);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", p.locale);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(p.title);

      const mainText = await page.locator("main").innerText();
      for (const needle of p.mustContain) {
        expect(mainText).toContain(needle);
      }

      const nav = page.locator("header nav");
      await expect(nav.locator(`a.lang__item[hreflang="${p.otherLocale}"]`)).toHaveAttribute(
        "href",
        p.otherUrl,
      );

      const withoutAlt = await page.$$eval("img:not([alt])", (els) => els.length);
      expect(withoutAlt).toBe(0);
      expect(await page.content()).not.toContain("santino-hickethier-225589216");
    });
  }

  test("Sobre mí muestra las 4 preguntas en HTML estático en es y en", async ({ page }) => {
    for (const url of ["/sobre-mi/", "/en/about/"]) {
      await page.goto(url);
      await expect(page.locator("[data-faq]")).toBeVisible();
      await expect(page.locator("[data-faq-item]")).toHaveCount(4);
    }
  });
});

test.describe("AlertAR: render 3D diferido", () => {
  for (const cfg of [
    { url: "/proyectos/alertar/", button: "Ver el render 3D" },
    { url: "/en/projects/alertar/", button: "View 3D render" },
  ] as const) {
    test(`${cfg.url} muestra póster primero y carga iframe al hacer clic`, async ({ page }) => {
      await page.route("https://alertar-presentacion.pages.dev/**", (route) =>
        route.fulfill({
          status: 200,
          contentType: "text/html",
          body: "<html><body>3D</body></html>",
        }),
      );

      await page.goto(cfg.url);
      const embed = page.locator("[data-alertar-embed]");
      await expect(embed).toBeVisible();
      await expect(embed.locator("img.alertar-embed__poster")).toBeVisible();
      await expect(embed.locator("iframe")).toHaveCount(0);

      const external = embed.locator('a[href="https://alertar-presentacion.pages.dev/"]');
      await expect(external).toBeVisible();

      const btn = embed.getByRole("button", { name: cfg.button });
      await expect(btn).toBeVisible();
      await btn.click();

      const iframe = embed.locator("iframe");
      await expect(iframe).toHaveCount(1);
      await expect(iframe).toHaveAttribute("src", "https://alertar-presentacion.pages.dev/");
      await expect(iframe).toHaveAttribute("loading", "lazy");
      await expect(iframe).toHaveAttribute("title", /.+/);
      await expect(btn).toBeHidden();
    });
  }
});
