import { expect, test, type Page } from "@playwright/test";

const NAME = "SANTINO HICKETHIER";
const LETTERS = NAME.replaceAll(" ", "").length;

/** Espera a que la portada pase a modo vivo (WASM + planck cargados). */
async function waitLive(page: Page): Promise<void> {
  await expect(page.locator("[data-hero]")).toHaveAttribute("data-hero-state", "live-desktop", {
    timeout: 15_000,
  });
}

/** Píxeles pintados del canvas del cohete (opcionalmente solo en las columnas a la izquierda de la plataforma). */
async function paintedPixels(
  page: Page,
  leftOfPadOnly = false,
): Promise<{ count: number; lowest: number }> {
  return page.evaluate((onlyLeft) => {
    const c = document.querySelector<HTMLCanvasElement>("canvas[data-canvas]");
    const pad = document.querySelector<HTMLElement>("[data-pad]");
    const ctx = c?.getContext("2d");
    if (!c || !ctx || !pad) return { count: 0, lowest: -1 };
    const dpr = c.width / c.clientWidth;
    const width = onlyLeft
      ? Math.floor((pad.getBoundingClientRect().left - c.getBoundingClientRect().left) * dpr)
      : c.width;
    const data = ctx.getImageData(0, 0, Math.max(1, width), c.height).data;
    let count = 0;
    let lowest = -1;
    for (let i = 3; i < data.length; i += 4) {
      if ((data[i] ?? 0) === 0) continue;
      count += 1;
      lowest = Math.max(lowest, Math.floor(i / 4 / Math.max(1, width)));
    }
    return { count, lowest: lowest / dpr };
  }, leftOfPadOnly);
}

/** Máximo de espera hasta que el autopilot se posa (medido ~10 s desde el modo vivo; con holgura para CI). */
const LAND_MS = 20_000;

/** Píxeles pintados en la fila superior del canvas: el cohete asoma cortado por el borde de la portada. */
async function paintedTopRow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>("canvas[data-canvas]");
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return 0;
    const row = ctx.getImageData(0, 0, c.width, 2).data;
    let count = 0;
    for (let i = 3; i < row.length; i += 4) if ((row[i] ?? 0) > 0) count += 1;
    return count;
  });
}

/** Toma el control con el teclado (Enter sobre el botón) y le saca el foco para probar las teclas «sueltas». */
async function takeControl(page: Page): Promise<void> {
  const take = page.getByRole("button", { name: "Tomar el control" });
  await take.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Soltar" })).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

test.describe("home sin JS", () => {
  test.use({ javaScriptEnabled: false });

  test("el <h1> real está en el HTML, visible, sin letras físicas y con el póster", async ({
    page,
  }) => {
    await page.goto("/");
    const h1 = page.locator("h1");
    await expect(h1).toHaveCount(1);
    await expect(h1).toBeVisible();
    await expect(h1).toHaveText(NAME);
    await expect(page.locator(".hero__letter")).toHaveCount(0);
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-hero-state", "static");
    // Póster estático: el cohete posado sobre la plataforma, dentro de la portada.
    const poster = page.locator(".hero__poster");
    await expect(poster).toBeVisible();
    const hero = await page.locator("[data-hero]").boundingBox();
    const box = await poster.boundingBox();
    const pad = await page.locator("[data-pad]").boundingBox();
    if (!hero || !box || !pad) throw new Error("sin cajas");
    expect(box.y).toBeGreaterThanOrEqual(hero.y);
    expect(Math.abs(box.y + box.height - pad.y)).toBeLessThanOrEqual(2); // apoyado en la plataforma
    expect(Math.abs(box.x + box.width / 2 - (pad.x + pad.width / 2))).toBeLessThanOrEqual(2);
  });
});

test.describe("home con JS", () => {
  test("carga sin errores de consola y aparecen las letras y el canvas", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
    });
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));

    await page.goto("/");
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
    await page.goto("/");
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

  test("arrastrar y tirar una letra la desordena; «Reordenar» la devuelve y reinicia el cohete", async ({
    page,
  }) => {
    await page.goto("/");
    await waitLive(page);
    const hero = page.locator("[data-hero]");
    const reorder = page.getByRole("button", { name: "Reordenar" });
    await expect(reorder).toBeHidden();
    await expect(hero).toHaveAttribute("data-episode", "1");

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
    // «Reordenar» también reinicia el cohete: episodio nuevo, otra vez bajando solo.
    await expect(hero).toHaveAttribute("data-episode", "2");
    await expect(hero).toHaveAttribute("data-rocket", "descendiendo");
    await expect(reorder).toBeHidden({ timeout: LAND_MS });
    await expect
      .poll(async () => {
        const b = await letter.boundingBox();
        return Math.hypot((b?.x ?? 0) - start.x, (b?.y ?? 0) - start.y);
      })
      .toBeLessThan(2);
  });

  test("el cohete aterriza una sola vez y queda posado; el control aparece recién entonces", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto("/");
    await waitLive(page);
    const hero = page.locator("[data-hero]");
    const take = page.getByRole("button", { name: "Tomar el control" });

    await expect(hero).toHaveAttribute("data-rocket", "descendiendo");
    await expect(page.locator("[data-dock]")).toBeHidden();
    await expect(take).toBeHidden();

    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: LAND_MS });
    await expect(take).toBeVisible();
    await expect(page.locator(".hero__keys")).toBeVisible();
    await expect(hero).toHaveAttribute("data-episode", "1");

    // Sin loop: pasa más tiempo del que dura el vuelo (~10 s) y sigue posado, mismo episodio.
    await page.waitForTimeout(9_000);
    await expect(hero).toHaveAttribute("data-rocket", "posado");
    await expect(hero).toHaveAttribute("data-episode", "1");
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-alt", "0.0");
  });

  test("control manual: W despega, soltar baja solo, «Soltar» aterriza y se puede despegar de nuevo", async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.goto("/");
    await waitLive(page);
    const hero = page.locator("[data-hero]");
    const altitude = async (): Promise<number> =>
      Number.parseFloat((await page.locator("[data-hero]").getAttribute("data-alt")) ?? "0");
    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: LAND_MS * 2 });

    // Con teclado: foco, Enter; «Soltar» ocupa su lugar.
    const take = page.getByRole("button", { name: "Tomar el control" });
    await take.focus();
    await expect(take).toBeFocused();
    await page.keyboard.press("Enter");
    const release = page.getByRole("button", { name: "Soltar" });
    await expect(release).toBeVisible();
    await expect(hero).toHaveAttribute("data-control", "manual");
    // Posado hasta que se pide subir.
    await page.waitForTimeout(500);
    await expect(hero).toHaveAttribute("data-rocket", "posado");

    // W sostenida: despega.
    await page.keyboard.down("KeyW");
    await expect(hero).toHaveAttribute("data-rocket", "volando");
    await expect.poll(altitude, { timeout: 15_000 }).toBeGreaterThan(8);
    await page.keyboard.up("KeyW");
    // Al soltar W baja solo y aterriza: el tramo final es controlado (no estalla el episodio).
    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: 60_000 });
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-alt", "0.0");
    await expect(hero).toHaveAttribute("data-control", "manual");

    // Segundo despegue (episodio nuevo) y «Soltar» en el aire: vuelve solo a la plataforma.
    await page.keyboard.down("ArrowUp");
    await expect(hero).toHaveAttribute("data-rocket", "volando");
    await expect.poll(altitude, { timeout: 15_000 }).toBeGreaterThan(8);
    await page.keyboard.up("ArrowUp");
    await release.focus();
    await page.keyboard.press("Enter");
    await expect(hero).toHaveAttribute("data-control", "autopilot");
    await expect(page.locator("[data-dock]")).toBeHidden(); // en el aire el control no se ofrece
    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: 60_000 });
    await expect(page.getByRole("button", { name: "Tomar el control" })).toBeVisible();
    expect(Number(await hero.getAttribute("data-episode"))).toBeGreaterThanOrEqual(3);
  });

  test("el cohete entra medio recortado por el borde superior en el primer frame y queda posado en ≤ 12 s", async ({
    page,
  }) => {
    await page.goto("/");
    await waitLive(page);
    const hero = page.locator("[data-hero]");
    const started = Date.now();
    // Primer frame en vivo: el cohete ya está dibujado, con su centro en el borde superior (mitad adentro,
    // mitad recortada): pinta la fila 0 del canvas y con la llama y lo que baja hasta que corre el test, no llega más abajo del 60 % del alto.
    const heroHeight = (await hero.boundingBox())?.height ?? 0;
    const first = await paintedPixels(page);
    expect(first.count).toBeGreaterThan(300);
    expect(await paintedTopRow(page)).toBeGreaterThan(0);
    expect(first.lowest).toBeLessThan(heroHeight * 0.6);
    await expect(hero).toHaveAttribute("data-rocket", "descendiendo");
    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: LAND_MS });
    expect(Date.now() - started).toBeLessThanOrEqual(12_000);
    await expect(hero).toHaveAttribute("data-ground", "plataforma");
  });

  test("con la física activa el <h1> está en el árbol accesible pero no se ve ni se selecciona", async ({
    page,
  }) => {
    await page.goto("/");
    await waitLive(page);
    const h1 = page.getByRole("heading", { level: 1, name: NAME });
    await expect(h1).toHaveCount(1); // presente para lectores de pantalla y SEO
    const style = await h1.evaluate((el) => {
      const s = getComputedStyle(el);
      return { color: s.color, userSelect: s.userSelect, pointerEvents: s.pointerEvents };
    });
    expect(style.userSelect).toBe("none");
    expect(style.pointerEvents).toBe("none");
    expect(style.color).toBe("rgba(0, 0, 0, 0)"); // texto transparente: no se ve

    // Sacar una letra de su lugar y arrastrar / hacer click / doble click donde estaba: nada se selecciona.
    const letter = page.locator(".hero__letter").first();
    const home = await letter.boundingBox();
    if (!home) throw new Error("sin caja de la letra");
    const cx = home.x + home.width / 2;
    const cy = home.y + home.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 1; i <= 8; i += 1) await page.mouse.move(cx + i * 40, cy - i * 25);
    await page.mouse.up();
    await expect(page.getByRole("button", { name: "Reordenar" })).toBeVisible();

    const selection = (): Promise<string> =>
      page.evaluate(() => window.getSelection()?.toString() ?? "");
    await page.mouse.move(home.x - 20, cy);
    await page.mouse.down();
    await page.mouse.move(home.x + 300, cy + 40, { steps: 12 });
    await page.mouse.up();
    expect(await selection()).toBe("");
    await page.mouse.click(cx, cy);
    await page.mouse.dblclick(cx, cy);
    await page.mouse.click(cx, cy, { clickCount: 3 });
    expect(await selection()).toBe("");
    // Tampoco con «seleccionar todo» sobre la portada se pinta el <h1> (user-select: none en toda la portada).
    const selectable = await page.evaluate(() => {
      const hero = document.querySelector("[data-hero]");
      return hero ? getComputedStyle(hero).userSelect : "";
    });
    expect(selectable).toBe("none");
  });

  test("flechas, WASD y espacio no hacen scroll con el control activo; al «Soltar» vuelven a hacerlo", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.goto("/");
    await waitLive(page);
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-rocket", "posado", {
      timeout: LAND_MS,
    });
    await takeControl(page);
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-control", "manual");
    // Registra si alguien le hizo preventDefault (este listener corre después del de la portada).
    await page.evaluate(() => {
      const log: [string, boolean][] = [];
      (window as unknown as { __keys: [string, boolean][] }).__keys = log;
      window.addEventListener("keydown", (e) => log.push([e.code, e.defaultPrevented]));
    });
    const keys = ["ArrowDown", "ArrowLeft", "ArrowRight", "KeyS", "KeyA", "KeyD", "Space"];
    for (const key of keys) await page.keyboard.press(key);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    const log = await page.evaluate(
      () => (window as unknown as { __keys: [string, boolean][] }).__keys,
    );
    expect(log.map(([code]) => code)).toEqual(keys);
    expect(log.every(([, prevented]) => prevented)).toBe(true);

    // «Soltar»: el teclado vuelve a hacer scroll normal.
    await page.getByRole("button", { name: "Soltar" }).click();
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-control", "autopilot");
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("Space");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await page.waitForTimeout(800); // deja terminar el scroll suave del espacio
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    const after = await page.evaluate(
      (skip) => (window as unknown as { __keys: [string, boolean][] }).__keys.slice(skip),
      keys.length,
    );
    expect(after.length).toBeGreaterThan(0);
    expect(after.every(([, prevented]) => !prevented)).toBe(true);
  });

  test("si toca fuera de la plataforma, el cohete se apoya en el piso (no flota a la altura de la plataforma)", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.goto("/");
    await waitLive(page);
    const hero = page.locator("[data-hero]");
    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: LAND_MS });
    await expect(hero).toHaveAttribute("data-ground", "plataforma");
    await takeControl(page);

    // Despega, se corre a la izquierda hasta pasar el borde de la plataforma y suelta todo.
    await page.keyboard.down("KeyW");
    await page.keyboard.down("KeyA");
    await expect(hero).toHaveAttribute("data-rocket", "volando");
    await page.waitForTimeout(7_000);
    await page.keyboard.up("KeyA");
    await page.keyboard.up("KeyW");
    // ↓ baja más rápido (de forma controlada) hasta tocar.
    await page.keyboard.down("ArrowDown");
    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: 60_000 });
    await page.keyboard.up("ArrowDown");
    await expect(hero).toHaveAttribute("data-ground", "piso");

    const heroBox = await hero.boundingBox();
    const padBox = await page.locator("[data-pad]").boundingBox();
    if (!heroBox || !padBox) throw new Error("sin cajas");
    const padTop = padBox.y - heroBox.y; // y de la superficie de la plataforma
    const { count, lowest } = await paintedPixels(page, true);
    expect(count).toBeGreaterThan(100); // el cohete está a la izquierda de la plataforma
    // Las patas llegan al piso (borde inferior de la portada), no a la superficie de la plataforma.
    expect(lowest).toBeGreaterThan(padTop + 6);
    expect(lowest).toBeGreaterThanOrEqual(heroBox.height - 3);
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-alt", "0.0");
  });

  test("una letra sobre la plataforma la despeja el cohete al aterrizar", async ({ page }) => {
    await page.goto("/");
    await waitLive(page);
    const hero = page.locator("[data-hero]");
    const letter = page.locator(".hero__letter").first();
    const home = await letter.boundingBox();
    const padBox = await page.locator("[data-pad]").boundingBox();
    if (!home || !padBox) throw new Error("sin cajas");
    const padCx = padBox.x + padBox.width / 2;
    // La arrastra al centro de la plataforma y la suelta quieta: cae justo bajo el cohete.
    await page.mouse.move(home.x + home.width / 2, home.y + home.height / 2);
    await page.mouse.down();
    await page.mouse.move(padCx, padBox.y - home.height, { steps: 10 });
    await page.waitForTimeout(150);
    await page.mouse.up();
    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: LAND_MS });
    await page.waitForTimeout(1_000);
    const end = await letter.boundingBox();
    if (!end) throw new Error("sin caja de la letra");
    // Empezó justo bajo el cohete (a 0 px del centro de la plataforma) y terminó corrida a un costado.
    expect(Math.abs(end.x + end.width / 2 - padCx)).toBeGreaterThan(30);
  });

  test("la simulación se pausa fuera de pantalla y retoma al volver", async ({ page }) => {
    await page.goto("/");
    await waitLive(page);
    const hero = page.locator("[data-hero]");
    await expect(hero).toHaveAttribute("data-running", "true");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(hero).toHaveAttribute("data-running", "false");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(hero).toHaveAttribute("data-running", "true");
  });

  test("con ?fps aparece el overlay de fps", async ({ page }) => {
    await page.goto("/?fps");
    await waitLive(page);
    await expect(page.locator(".hero__fps")).toContainText("fps", { timeout: 10_000 });
    await page.goto("/");
    await waitLive(page);
    await expect(page.locator(".hero__fps")).toHaveCount(0);
  });

  test("si el WASM falla, queda la versión estática con el <h1> visible", async ({ page }) => {
    await page.route("**/*.wasm", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-hero-state", "static", {
      timeout: 15_000,
    });
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".hero__letter")).toHaveCount(0);
    await expect(page.locator(".hero__poster")).toBeVisible();
  });

  test("en vivo el póster SVG se oculta (el cohete lo dibuja el canvas)", async ({ page }) => {
    await page.goto("/");
    await waitLive(page);
    await expect(page.locator(".hero__poster")).toBeHidden();
  });

  test("el cohete y la portada siguen el tema del toggle", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "light" });
    const page = await ctx.newPage();
    await page.goto("/");
    await waitLive(page);
    const inkAt = (): Promise<string> =>
      page.evaluate(() => getComputedStyle(document.querySelector("[data-hero]")!).color);
    expect(await inkAt()).toBe("rgb(15, 20, 32)");
    await page.locator("[data-theme-toggle]:visible").click();
    expect(await inkAt()).toBe("rgb(238, 242, 248)");
    await ctx.close();
  });
});

test.describe("home con prefers-reduced-motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("composición estática: letras en su lugar, cohete posado y sin loop", async ({ page }) => {
    await page.goto("/");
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
    // El canvas ya dibujó el cohete posado: el póster SVG no se duplica.
    await expect(hero).toHaveAttribute("data-poster", "canvas");
    await expect(page.locator(".hero__poster")).toBeHidden();
  });
});
