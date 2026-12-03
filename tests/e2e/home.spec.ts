import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { parse as parseYaml } from "yaml";

const ROOT = path.resolve(import.meta.dirname, "../..");

function frontmatter(file: string): Record<string, unknown> {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return parseYaml(m?.[1] ?? "") as Record<string, unknown>;
}

const PROYECTOS = fs
  .readdirSync(path.join(ROOT, "src/content/proyectos"))
  .filter((n) => n.endsWith(".md"))
  .map((n) => {
    const data = frontmatter(path.join(ROOT, "src/content/proyectos", n));
    return {
      orden: Number(data["orden"]),
      slug: n.replace(/\.md$/, ""),
      titulo: String(data["titulo"]),
      equipo: data["equipo"] === true,
    };
  })
  .sort((a, b) => a.orden - b.orden);

const LOCALES = [
  {
    code: "es",
    home: "/",
    project: (slug: string) => `/proyectos/${slug}/`,
    logros: "Trayectoria",
    contacto: "Contacto",
    cv: "/cv",
    other: "/en/",
  },
  {
    code: "en",
    home: "/en/",
    project: (slug: string) => `/en/projects/${slug}/`,
    logros: "Track record",
    contacto: "Contact",
    cv: "/en/cv",
    other: "/",
  },
] as const;

const CONTACTOS = [
  "https://www.linkedin.com/in/santinohicke",
  "https://github.com/santinohicke",
  "https://x.com/santinohicke",
  "mailto:santinohick@gmail.com",
];

async function opacityOf(page: Page, selector: string): Promise<number[]> {
  return page.$$eval(selector, (els) => els.map((e) => Number(getComputedStyle(e).opacity)));
}

for (const L of LOCALES) {
  test.describe(`home ${L.code} sin JS`, () => {
    test.use({ javaScriptEnabled: false });

    test("un único h1, 6 proyectos con links, logros y contacto en el HTML", async ({ page }) => {
      await page.goto(L.home);
      await expect(page.locator("html")).toHaveAttribute("lang", L.code);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText("SANTINO HICKETHIER");
      await expect(page.locator("main")).toHaveCount(1);

      const cards = page.locator("#proyectos .card");
      await expect(cards).toHaveCount(6);
      const hrefs = await cards
        .locator("a.card__link")
        .evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual(PROYECTOS.map((p) => L.project(p.slug)));

      await expect(page.locator("#logros h2")).toHaveText(L.logros);
      await expect(page.locator("#logros .logro")).toHaveCount(4);
      await expect(page.locator("#logros")).toContainText("196");

      await expect(page.locator("#contacto h2")).toHaveText(L.contacto);
      for (const href of CONTACTOS)
        await expect(page.locator(`#contacto a[href="${href}"]`).first()).toBeVisible();
      await expect(page.locator(`#contacto a[href="${L.cv}"]`)).toHaveCount(1);
      // El «Ahora» viene de la colección.
      await expect(page.locator("#ahora-titulo")).toBeVisible();
    });

    test("las tarjetas se ven completas sin JS (nada queda oculto por la aparición)", async ({
      page,
    }) => {
      await page.goto(L.home);
      await expect(page.locator("html")).not.toHaveClass(/reveal-ready/);
      const opacities = await opacityOf(page, ".reveal");
      expect(opacities.length).toBeGreaterThan(6);
      expect(opacities.every((o) => o === 1)).toBe(true);
      const boxes = await page.locator("#proyectos .card").evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect();
          return [Math.round(r.width), Math.round(r.height)];
        }),
      );
      // Las 6 tarjetas son iguales: mismo ancho y mismo alto.
      expect(new Set(boxes.map((b) => b.join("x"))).size).toBe(1);
    });

    test("footer de placa sin repetir los contactos, con llms.txt y el nombre con rel=author", async ({
      page,
    }) => {
      await page.goto(L.home);
      const footer = page.locator("footer");
      for (const href of CONTACTOS)
        await expect(footer.locator(`a[href="${href}"]`)).toHaveCount(0);
      await expect(footer.locator('a[href="/llms.txt"]')).toHaveCount(1);
      await expect(footer.locator('a[rel="author"]')).toHaveAttribute("href", L.home);
      await expect(footer).toContainText("© 2026");
    });

    test("el selector de idioma apunta a la otra home y el nav enlaza las secciones", async ({
      page,
    }) => {
      await page.goto(L.home);
      const nav = page.getByRole("navigation", { name: L.code === "es" ? "Principal" : "Main" });
      await expect(
        nav.locator(`a.lang__item[hreflang="${L.code === "es" ? "en" : "es"}"]`),
      ).toHaveAttribute("href", L.other);
      await expect(nav.locator(`a[href="${L.home}#proyectos"]`).first()).toBeAttached();
      await expect(nav.locator(`a[href="${L.home}#logros"]`).first()).toBeAttached();
      await expect(nav.locator(`a[href="${L.home}#contacto"]`).first()).toBeAttached();
    });
  });

  test.describe(`páginas de proyecto ${L.code}`, () => {
    for (const p of PROYECTOS) {
      test(`${L.project(p.slug)} responde con su plantilla`, async ({ page }) => {
        const response = await page.goto(L.project(p.slug));
        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", L.code);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("h1")).toHaveText(p.titulo);
        // Cuerpo del .md renderizado, links y media.
        await expect(page.locator(".prose h2").first()).toBeVisible();
        await expect(page.locator(".proyecto__links a").first()).toBeVisible();
        await expect(page.locator(".proyecto__media .frame")).toBeVisible();
        if (p.equipo) await expect(page.locator(".proyecto__team")).toBeVisible();
        else await expect(page.locator(".proyecto__team")).toHaveCount(0);
        // La traducción existe: sin aviso de fallback y contenido en el idioma de la página.
        await expect(page.locator(".proyecto__notice")).toHaveCount(0);
        await expect(page.locator(".prose")).not.toHaveAttribute("lang", /./);
        // Anterior / siguiente entre los proyectos, sin salirse de la lista.
        const index = PROYECTOS.findIndex((x) => x.slug === p.slug);
        const prev = PROYECTOS[index - 1];
        const next = PROYECTOS[index + 1];
        if (prev)
          await expect(page.locator('a[rel="prev"]')).toHaveAttribute("href", L.project(prev.slug));
        else await expect(page.locator('a[rel="prev"]')).toHaveCount(0);
        if (next)
          await expect(page.locator('a[rel="next"]')).toHaveAttribute("href", L.project(next.slug));
        else await expect(page.locator('a[rel="next"]')).toHaveCount(0);
        // La imagen de la tarjeta y la del header comparten nombre de View Transition.
        const name = await page
          .locator(".proyecto__media .frame")
          .evaluate((el) => (el as HTMLElement).style.getPropertyValue("view-transition-name"));
        expect(name).toBe(`media-${p.slug}`);
      });
    }

    test("el texto del proyecto está en el idioma de la página (inglés no queda en español)", async ({
      page,
    }) => {
      await page.goto(L.project("icarus"));
      const text = await page.locator(".prose").innerText();
      if (L.code === "en") {
        expect(text).toContain("The problem");
        expect(text).not.toContain("El problema");
      } else {
        expect(text).toContain("El problema");
      }
    });
  });
}

test.describe("tema claro/oscuro", () => {
  test("sin JS manda prefers-color-scheme (oscuro y claro)", async ({ browser }) => {
    for (const [scheme, bg] of [
      ["dark", "rgb(10, 13, 20)"],
      ["light", "rgb(245, 247, 250)"],
    ] as const) {
      const ctx = await browser.newContext({ javaScriptEnabled: false, colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto("/");
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(bg);
      await ctx.close();
    }
  });

  test("el toggle cambia el tema, se recuerda en localStorage y se aplica antes del primer pintado", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ colorScheme: "light" });
    const page = await ctx.newPage();
    await page.goto("/");
    const html = page.locator("html");
    const toggle = page.locator("[data-theme-toggle]:visible");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", "oscuro");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => localStorage.getItem("tema"))).toBe("oscuro");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
      "rgb(10, 13, 20)",
    );

    // Recarga y otra página: sigue oscuro, ya fijado en domcontentloaded (sin flash).
    await page.goto("/proyectos/icarus/", { waitUntil: "domcontentloaded" });
    await expect(html).toHaveAttribute("data-theme", "oscuro");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
      "rgb(10, 13, 20)",
    );
    await page.locator("[data-theme-toggle]:visible").click();
    await expect(html).toHaveAttribute("data-theme", "claro");
    expect(await page.evaluate(() => localStorage.getItem("tema"))).toBe("claro");
    await ctx.close();
  });

  test("con el tema guardado en oscuro y el sistema en claro, la primera pintura ya es oscura", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ colorScheme: "light" });
    await ctx.addInitScript(() => localStorage.setItem("tema", "oscuro"));
    const page = await ctx.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "oscuro");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
      "rgb(10, 13, 20)",
    );
    await ctx.close();
  });

  test("el tema oscuro no rompe el contraste del texto de las tarjetas", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark" });
    const page = await ctx.newPage();
    await page.goto("/");
    const colors = await page.evaluate(() => {
      const card = document.querySelector(".card") as HTMLElement;
      const line = card.querySelector(".card__line") as HTMLElement;
      return {
        card: getComputedStyle(card).backgroundColor,
        text: getComputedStyle(line).color,
      };
    });
    expect(colors.card).toBe("rgb(20, 25, 37)");
    expect(colors.text).toBe("rgb(151, 160, 176)");
    await ctx.close();
  });
});

test.describe("aparición de las tarjetas al hacer scroll (con JS)", () => {
  test("las que están bajo el pliegue arrancan ocultas y aparecen al llegar", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/reveal-ready/);
    const card = page.locator("#proyectos .proyectos > li.reveal").last();
    // Aún sin scrollear: invisible (opacity 0, desplazada).
    expect(Number(await card.evaluate((e) => getComputedStyle(e).opacity))).toBe(0);
    await card.scrollIntoViewIfNeeded();
    await expect
      .poll(async () => Number(await card.evaluate((e) => getComputedStyle(e).opacity)))
      .toBe(1);
    expect(await card.evaluate((e) => getComputedStyle(e).transform)).toMatch(
      /none|matrix\(1, 0, 0, 1, 0, 0\)/,
    );
  });

  test("con reduced motion todo se ve de entrada", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    const opacities = await opacityOf(page, ".reveal");
    expect(opacities.every((o) => o === 1)).toBe(true);
    await ctx.close();
  });
});

test.describe("grilla de fondo", () => {
  test("hay grilla fija con degradé y el brillo se enciende solo con mouse al moverlo", async ({
    page,
  }) => {
    await page.goto("/");
    const glow = page.locator("[data-grid-glow]");
    await expect(glow).toBeAttached();
    const isOn = (): Promise<boolean> => glow.evaluate((e) => e.classList.contains("is-on"));
    // Sin movimiento no se enciende.
    expect(await isOn()).toBe(false);
    await page.mouse.move(640, 500);
    await page.mouse.move(660, 510);
    await page.mouse.move(680, 520);
    await expect.poll(isOn).toBe(true);
    expect(await glow.evaluate((e) => e.style.getPropertyValue("--mx"))).toBe("680px");
    // Al salir la ventana se apaga.
    await page.evaluate(() =>
      document.documentElement.dispatchEvent(new PointerEvent("pointerleave")),
    );
    await expect.poll(isOn).toBe(false);
    const bg = await page.locator(".bgfx").evaluate((e) => getComputedStyle(e).backgroundImage);
    expect(bg).toContain("linear-gradient");
    expect(bg).toContain("radial-gradient");
  });

  test("con reduced motion el brillo queda desactivado (la grilla fija se mantiene)", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator("[data-grid-glow]")).toBeHidden();
    await expect(page.locator(".bgfx")).toBeAttached();
    await ctx.close();
  });

  test("en touch el brillo queda desactivado", async ({ browser }) => {
    const ctx = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 800 },
    });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator("[data-grid-glow]")).toBeHidden();
    await ctx.close();
  });
});

test.describe("celu: logo + menú", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test("el nav muestra logo y menú, y el menú enlaza las secciones", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".nav__logo")).toBeVisible();
    await expect(page.locator(".nav__links")).toBeHidden();
    const menu = page.locator("[data-nav-menu] summary");
    await expect(menu).toBeVisible();
    await menu.click();
    await expect(page.locator(".nav__sheet a", { hasText: "Proyectos" })).toBeVisible();
    await page.locator(".nav__sheet a", { hasText: "Trayectoria" }).click();
    await expect(page.locator("[data-nav-menu]")).not.toHaveAttribute("open", "");
    await expect(page).toHaveURL(/#logros$/);
  });
});

test("ninguna página usa la URL vieja de LinkedIn ni deja imágenes sin alt", async ({ page }) => {
  for (const url of ["/", "/en/", "/proyectos/alertar/", "/en/projects/novate/"]) {
    await page.goto(url);
    const html = await page.content();
    expect(html).not.toContain("santino-hickethier-225589216");
    const withoutAlt = await page.$$eval("img:not([alt])", (els) => els.length);
    expect(withoutAlt, url).toBe(0);
  }
});

test.describe("trayectoria y contacto (correcciones 2026-12-02)", () => {
  test("las imágenes de Trayectoria se agrandan al tocarlas y se cierran con Esc", async ({
    page,
  }) => {
    await page.goto("/");
    const zoom = page.locator("#logros [data-zoom]");
    await expect(zoom).toHaveCount(4);
    await zoom.last().scrollIntoViewIfNeeded();
    await zoom.last().click();
    const dialog = page.locator("[data-zoom-dialog]");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("img")).toHaveAttribute("alt", /Casa do Brasil/);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("el taller enlaza al Ing. Ricardo Di Pasquale; contacto sin botón de email y CV en otra pestaña", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.locator('#logros a[href="https://www.linkedin.com/in/ricardodipasquale/"]'),
    ).toHaveText("Ing. Ricardo Di Pasquale");
    await expect(page.locator("#contacto .contacto__lista a[href^='mailto:']")).toHaveCount(0);
    await expect(page.locator("#contacto a[href^='mailto:']")).toHaveCount(1);
    await expect(page.locator('#contacto a[href="/cv"]')).toHaveAttribute("target", "_blank");
  });
});
