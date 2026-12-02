import { expect, test, type Page } from "@playwright/test";

const NAME = "SANTINO HICKETHIER";
const LETTERS = NAME.replaceAll(" ", "").length;

/** Espera a que la portada pase a modo vivo (WASM + Rapier cargados). */
async function waitLive(page: Page): Promise<void> {
  await expect(page.locator("[data-hero]")).toHaveAttribute("data-hero-state", "live-desktop", {
    timeout: 15_000,
  });
}

test.describe("/lab/hero sin JS", () => {
  test.use({ javaScriptEnabled: false });

  test("el <h1> real está en el HTML, visible, con noindex y sin letras físicas", async ({
    page,
  }) => {
    await page.goto("/lab/hero");
    const h1 = page.locator("h1");
    await expect(h1).toHaveCount(1);
    await expect(h1).toBeVisible();
    await expect(h1).toHaveText(NAME);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator(".hero__letter")).toHaveCount(0);
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-hero-state", "static");
  });
});

test.describe("/lab/hero con JS", () => {
  test("carga sin errores de consola y aparecen las letras y el canvas", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
    });
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));

    await page.goto("/lab/hero");
    await waitLive(page);

    await expect(page.locator(".hero__letter")).toHaveCount(LETTERS);
    await expect(page.locator(".hero__letters")).toHaveAttribute("aria-hidden", "true");
    const canvas = page.locator("canvas[data-canvas]");
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(300);
    // El <h1> real sigue en el DOM para SEO y lectores de pantalla.
    await expect(page.locator("h1")).toHaveText(NAME);
    expect(problems).toEqual([]);
  });

  test("el paso de <h1> a letras no se mueve (sin salto visual)", async ({ page }) => {
    await page.goto("/lab/hero");
    await waitLive(page);
    const worst = await page.evaluate(() => {
      const h1 = document.querySelector("h1");
      const text = h1?.firstChild;
      if (!h1 || !text) return Number.POSITIVE_INFINITY;
      const spans = [...document.querySelectorAll<HTMLElement>(".hero__letter")];
      const range = document.createRange();
      let max = 0;
      let k = 0;
      for (let i = 0; i < (text.textContent ?? "").length; i += 1) {
        if ((text.textContent ?? "").charAt(i).trim() === "") continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const g = range.getBoundingClientRect();
        const s = spans[k]?.getBoundingClientRect();
        k += 1;
        if (!s) return Number.POSITIVE_INFINITY;
        max = Math.max(
          max,
          Math.abs(s.left - g.left),
          Math.abs(s.top - g.top),
          Math.abs(s.width - g.width),
        );
      }
      return max;
    });
    expect(worst).toBeLessThanOrEqual(1);
  });

  test("arrastrar y tirar una letra la desordena; «Reordenar» la devuelve", async ({ page }) => {
    await page.goto("/lab/hero");
    await waitLive(page);
    const reorder = page.getByRole("button", { name: "Reordenar" });
    await expect(reorder).toBeHidden();

    const letter = page.locator(".hero__letter").first();
    const start = await letter.boundingBox();
    if (!start) throw new Error("sin caja de la letra");
    const cx = start.x + start.width / 2;
    const cy = start.y + start.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 1; i <= 8; i += 1) await page.mouse.move(cx + i * 40, cy - i * 25);
    await page.mouse.up();

    await expect(reorder).toBeVisible();
    const moved = await letter.boundingBox();
    expect(Math.hypot((moved?.x ?? 0) - start.x, (moved?.y ?? 0) - start.y)).toBeGreaterThan(24);

    await reorder.click();
    await expect(reorder).toBeHidden({ timeout: 8_000 });
    await expect
      .poll(async () => {
        const b = await letter.boundingBox();
        return Math.hypot((b?.x ?? 0) - start.x, (b?.y ?? 0) - start.y);
      })
      .toBeLessThan(2);
  });

  test("«Tomar el control» y «Soltar» se activan con teclado y cambian el modo", async ({
    page,
  }) => {
    await page.goto("/lab/hero");
    await waitLive(page);
    const take = page.getByRole("button", { name: "Tomar el control" });
    await take.focus();
    await expect(take).toBeFocused();
    await page.keyboard.press("Enter");
    const release = page.getByRole("button", { name: "Soltar" });
    await expect(release).toBeVisible();
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-control", "manual");
    await page.keyboard.press("ArrowUp");
    await release.focus();
    await expect(release).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-control", "autopilot");
    await expect(page.getByRole("button", { name: "Reordenar" })).toBeHidden();
  });

  test("la simulación se pausa fuera de pantalla y retoma al volver", async ({ page }) => {
    await page.goto("/lab/hero");
    await waitLive(page);
    const hero = page.locator("[data-hero]");
    await expect(hero).toHaveAttribute("data-running", "true");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(hero).toHaveAttribute("data-running", "false");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(hero).toHaveAttribute("data-running", "true");
  });

  test("con ?fps aparece el overlay de fps", async ({ page }) => {
    await page.goto("/lab/hero?fps");
    await waitLive(page);
    await expect(page.locator(".hero__fps")).toContainText("fps", { timeout: 10_000 });
    await page.goto("/lab/hero");
    await waitLive(page);
    await expect(page.locator(".hero__fps")).toHaveCount(0);
  });

  test("si el WASM falla, queda la versión estática con el <h1> visible", async ({ page }) => {
    await page.route("**/*.wasm", (route) => route.abort());
    await page.goto("/lab/hero");
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-hero-state", "static", {
      timeout: 15_000,
    });
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".hero__letter")).toHaveCount(0);
  });
});

test.describe("/lab/hero con prefers-reduced-motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("composición estática: letras en su lugar, cohete posado y sin loop", async ({ page }) => {
    await page.goto("/lab/hero");
    const hero = page.locator("[data-hero]");
    await expect(hero).toHaveAttribute("data-hero-state", "static");
    // El cohete posado se dibuja una sola vez en el canvas.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const c = document.querySelector<HTMLCanvasElement>("canvas[data-canvas]");
          const ctx = c?.getContext("2d");
          if (!c || !ctx) return 0;
          const data = ctx.getImageData(0, 0, c.width, c.height).data;
          let painted = 0;
          for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) > 0) painted += 1;
          return painted;
        }),
      )
      .toBeGreaterThan(100);
    await expect(page.locator(".hero__letter")).toHaveCount(0);
    await expect(page.locator("h1")).toBeVisible();
    await expect(hero).not.toHaveAttribute("data-running", "true");
  });
});
