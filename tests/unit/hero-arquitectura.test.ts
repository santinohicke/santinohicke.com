import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Acoplamiento de una sola vía (arquitectura.md «Hero»): las letras no conocen al cohete ni al escape,
// y el cohete no conoce a las letras. Solo stage.ts los conecta.
const HERO = new URL("../../src/components/hero/", import.meta.url);
const LIB = new URL("../../src/lib/hero/", import.meta.url);

function imports(url: URL): string[] {
  const source = readFileSync(url, "utf8");
  return [
    ...source.matchAll(
      /(?:import|export)[^;]*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g,
    ),
  ].map((m) => m[1] ?? m[2] ?? "");
}

describe("arquitectura del hero", () => {
  it("letters.ts no importa el cohete, el dibujo, la telemetría ni el escape", () => {
    const found = imports(new URL("letters.ts", HERO));
    expect(found.filter((i) => /rocket|render|telemetry|exhaust/.test(i))).toEqual([]);
  });

  it("rocket.ts, render.ts y exhaust.ts no importan las letras", () => {
    for (const file of [
      new URL("rocket.ts", HERO),
      new URL("render.ts", HERO),
      new URL("exhaust.ts", LIB),
    ]) {
      expect(imports(file).filter((i) => /letters/.test(i))).toEqual([]);
    }
  });

  it("exhaust.ts es puro: no importa nada", () => {
    expect(imports(new URL("exhaust.ts", LIB))).toEqual([]);
  });

  it("stage.ts es el único que conoce a los dos", () => {
    const found = imports(new URL("stage.ts", HERO));
    expect(found.some((i) => /letters/.test(i))).toBe(true);
    expect(found.some((i) => /rocket/.test(i))).toBe(true);
    expect(found.some((i) => /exhaust/.test(i))).toBe(true);
  });
});
