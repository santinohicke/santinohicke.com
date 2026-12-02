import { expect, test, type Browser, type Page } from "@playwright/test";

// WebGL por software para Chromium sin GPU (CI y headless).
test.use({
  launchOptions: {
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  },
});

// WebGL por software + el hero corriendo en la misma página: la primera pintura puede tardar.
test.setTimeout(120_000);
const VIVO_MS = 75_000;

const LINKS = [
  "https://www.linkedin.com/in/santinohicke",
  "https://github.com/santinohicke",
  "https://x.com/santinohicke",
  "mailto:santinohick@gmail.com",
];

async function noJs(browser: Browser, url: string) {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(url);
  return { page, ctx };
}

async function alContacto(page: Page): Promise<void> {
  await page.locator("#contacto").scrollIntoViewIfNeeded();
}

for (const [locale, url, cv] of [
  ["es", "/", "/cv"],
  ["en", "/en/", "/en/cv"],
] as const) {
  test.describe(`ESP32 3D (${locale})`, () => {
    test("sin JS se ve el póster con su alt, los 5 links y el crédito CC-BY-SA", async ({
      browser,
    }) => {
      const { page, ctx } = await noJs(browser, url);
      const poster = page.locator("#contacto esp32-model img.esp32__poster");
      await expect(poster).toBeVisible();
      await expect(poster).toHaveAttribute("alt", /ESP32/);
      expect(await poster.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      for (const href of LINKS)
        await expect(page.locator(`#contacto a[href="${href}"]`).first()).toBeAttached();
      await expect(page.locator(`#contacto a[href="${cv}"]`)).toHaveCount(1);
      const credito = page.locator("#contacto .esp32__credito");
      await expect(credito).toBeVisible();
      await expect(credito).toContainText("KiCad");
      await expect(credito.locator('a[href*="creativecommons.org/licenses/by-sa/4.0"]')).toHaveText(
        "CC-BY-SA 4.0",
      );
      await ctx.close();
    });

    test("si falla la carga de la escena queda el póster y los links", async ({ page }) => {
      await page.route("**/_astro/scene.*", (route) => route.abort());
      await page.goto(url);
      await alContacto(page);
      await page.waitForTimeout(2000);
      await expect(page.locator("esp32-model")).toHaveAttribute("data-state", "poster");
      await expect(page.locator("canvas.esp32__canvas")).toHaveCount(0);
      await expect(page.locator("#contacto esp32-model img.esp32__poster")).toBeVisible();
      for (const href of LINKS)
        await expect(page.locator(`#contacto a[href="${href}"]`).first()).toBeVisible();
    });
  });
}

test("con JS el canvas aparece solo después de llegar a contacto, y no se bajó nada antes", async ({
  page,
}) => {
  const pedidos: string[] = [];
  page.on("request", (r) => pedidos.push(r.url()));
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1500); // el hero carga en idle: dar tiempo a que cualquier carga indebida ocurra
  await expect(page.locator("esp32-model")).toHaveAttribute("data-state", "poster");
  await expect(page.locator("canvas.esp32__canvas")).toHaveCount(0);
  expect(pedidos.filter((u) => /\/_astro\/scene\.|esp32\.glb/.test(u))).toEqual([]);

  await alContacto(page);
  await expect(page.locator("esp32-model")).toHaveAttribute("data-state", "live", {
    timeout: VIVO_MS,
  });
  await expect(page.locator("canvas.esp32__canvas")).toHaveCount(1);
  expect(pedidos.some((u) => /esp32\.glb/.test(u))).toBe(true);
  // Decorativo y sin bloquear el scroll vertical en touch.
  const canvas = page.locator("canvas.esp32__canvas");
  await expect(canvas).toHaveAttribute("aria-hidden", "true");
  expect(await canvas.evaluate((c) => getComputedStyle(c).touchAction)).toBe("pan-y");
});

test.describe("ESP32 3D: interacción", () => {
  test("con reduced motion no rota sola, pero arrastrar con el mouse sí la rota", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await alContacto(page);
    const canvas = page.locator("canvas.esp32__canvas");
    await expect(canvas).toHaveCount(1, { timeout: VIVO_MS });
    await page.waitForTimeout(800);
    const antes = await canvas.screenshot();
    await page.waitForTimeout(1200);
    expect((await canvas.screenshot()).equals(antes)).toBe(true); // quieta

    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5, { steps: 12 });
    await page.mouse.up();
    await expect
      .poll(async () => (await canvas.screenshot()).equals(antes), { timeout: 8000 })
      .toBe(false);
    await ctx.close();
  });

  test("sin reduced motion gira sola y sigue viva tras salir y volver a pantalla", async ({
    page,
  }) => {
    await page.goto("/");
    await alContacto(page);
    const canvas = page.locator("canvas.esp32__canvas");
    await expect(canvas).toHaveCount(1, { timeout: VIVO_MS });
    const antes = await canvas.screenshot();
    await expect
      .poll(async () => (await canvas.screenshot()).equals(antes), { timeout: 10_000 })
      .toBe(false);
    // Fuera de pantalla se pausa; al volver, retoma sin errores.
    const errores: string[] = [];
    page.on("pageerror", (e) => errores.push(e.message));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await alContacto(page);
    await page.waitForTimeout(500);
    expect(errores).toEqual([]);
    await expect(page.locator("esp32-model")).toHaveAttribute("data-state", "live");
  });
});
