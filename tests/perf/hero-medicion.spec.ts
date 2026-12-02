import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

const ASTRO = join(import.meta.dirname, "..", "..", "dist", "_astro");

function gz(file: string): { raw: number; gzip: number } {
  const bytes = readFileSync(join(ASTRO, file));
  return { raw: bytes.length, gzip: gzipSync(bytes, { level: 9 }).length };
}

function pick(pattern: RegExp): string {
  const found = readdirSync(ASTRO).filter((f) => pattern.test(f));
  if (found.length !== 1)
    throw new Error(`se esperaba un archivo para ${pattern}: ${found.join(", ")}`);
  return found[0] ?? "";
}

test("peso transferido (gzip nivel 9) de lo que baja el hero", () => {
  const rows = {
    "Icarus WASM (.wasm)": gz(pick(/^icarus_wasm_bg\..*\.wasm$/)),
    "Icarus glue (.js)": gz(pick(/^icarus_wasm\..*\.js$/)),
    "planck (.js)": gz(pick(/^planck\..*\.js$/)),
    "JS del hero (loader)": gz(pick(/^Hero\.astro_astro_type_script.*\.js$/)),
    "JS del hero (stage + letras + cohete + asistencia + telemetría)": gz(pick(/^stage\..*\.js$/)),
    "CSS del hero": gz(pick(/^hero\..*\.css$/)),
    "JetBrains Mono latin (woff2)": gz(pick(/^jetbrains-mono-latin-wght-normal\..*\.woff2$/)),
  };
  console.table(
    Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, { bytes: v.raw, gzip: v.gzip }])),
  );
  expect(Object.keys(rows)).toHaveLength(7);
});

interface Stats {
  frames: number;
  fps: number;
  meanMs: number;
  p95Ms: number;
  maxMs: number;
}

/** Cuenta frames de requestAnimationFrame durante `ms` y resume las diferencias. */
async function sampleFrames(page: import("@playwright/test").Page, ms: number): Promise<Stats> {
  return page.evaluate(
    (duration) =>
      new Promise<Stats>((resolve) => {
        const deltas: number[] = [];
        let last = performance.now();
        const start = last;
        const tick = (now: number): void => {
          deltas.push(now - last);
          last = now;
          if (now - start < duration) {
            requestAnimationFrame(tick);
            return;
          }
          const sorted = [...deltas].sort((a, b) => a - b);
          const mean = deltas.reduce((s, d) => s + d, 0) / deltas.length;
          resolve({
            frames: deltas.length,
            fps: 1000 / mean,
            meanMs: mean,
            p95Ms: sorted[Math.floor(sorted.length * 0.95)] ?? mean,
            maxMs: sorted[sorted.length - 1] ?? mean,
          });
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );
}

for (const rate of [1, 4]) {
  test(`fps con CPU throttling ${rate}x (Chromium headless, 1440×900)`, async ({ page }) => {
    await page.goto("/lab/hero");
    await expect(page.locator("[data-hero]")).toHaveAttribute("data-hero-state", "live-desktop", {
      timeout: 30_000,
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });

    // Dos ventanas: el descenso y el aterrizaje (el cohete entra por el borde superior y se posa en ~9–10 s:
    // se miden 9 s) y un vuelo manual de 10 s con W apretada, que es el caso más pesado (escape sobre las letras).
    const descent = await sampleFrames(page, 9_000);
    const hero = page.locator("[data-hero]");
    await expect(hero).toHaveAttribute("data-rocket", "posado", { timeout: 20_000 });
    const take = page.getByRole("button", { name: "Tomar el control" });
    await take.focus();
    await page.keyboard.press("Enter");
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.down("KeyW");
    await expect(hero).toHaveAttribute("data-rocket", "volando");
    const landing = await sampleFrames(page, 10_000);
    await page.keyboard.up("KeyW");
    const heroOwn = await hero.getAttribute("data-running");
    const fmt = (s: Stats): Record<string, string | number> => ({
      frames: s.frames,
      fps: Number(s.fps.toFixed(1)),
      "media ms": Number(s.meanMs.toFixed(1)),
      "p95 ms": Number(s.p95Ms.toFixed(1)),
      "máx ms": Number(s.maxMs.toFixed(1)),
    });
    console.log(`CPU ${rate}x · running=${heroOwn}`);
    console.table({
      "descenso y aterrizaje (0–9 s)": fmt(descent),
      "vuelo manual con W (10 s, escape sobre las letras)": fmt(landing),
    });
    const worst = Math.min(descent.fps, landing.fps);
    // Meta de vision.md con CPU 4x: ≥ 30 fps (indicativo; el gate real es la notebook de Santino).
    if (rate === 4) expect(worst).toBeGreaterThanOrEqual(30);
  });
}

/** Cuánto tarda el cohete en posarse desde que la portada pasa a modo vivo, en tres tamaños de ventana. */
for (const size of [
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 1280, height: 720 },
]) {
  test(`tiempo hasta posarse, ${size.width}×${size.height} (3 corridas)`, async ({ page }) => {
    await page.setViewportSize(size);
    const seconds: number[] = [];
    for (let i = 0; i < 3; i += 1) {
      await page.goto("/lab/hero");
      await expect(page.locator("[data-hero]")).toHaveAttribute("data-hero-state", "live-desktop", {
        timeout: 30_000,
      });
      const started = Date.now();
      await expect(page.locator("[data-hero]")).toHaveAttribute("data-rocket", "posado", {
        timeout: 30_000,
      });
      seconds.push((Date.now() - started) / 1000);
    }
    console.log(
      `${size.width}×${size.height}: posado a los ${seconds.map((s) => s.toFixed(2)).join(" / ")} s`,
    );
    expect(Math.max(...seconds)).toBeLessThan(12);
  });
}
