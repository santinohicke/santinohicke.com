import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
import { fitDistance } from "../../src/lib/esp32/framing";
import { decideEsp32Mode } from "../../src/lib/esp32/mode";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("decideEsp32Mode", () => {
  it("escritorio con WebGL: render y autorrotación, con ángulo vertical libre", () => {
    expect(decideEsp32Mode({ webgl: true, reducedMotion: false, coarsePointer: false })).toEqual({
      render: true,
      autoRotate: true,
      lockPolar: false,
    });
  });

  it("sin WebGL queda el póster: no se renderiza ni rota", () => {
    expect(decideEsp32Mode({ webgl: false, reducedMotion: false, coarsePointer: true })).toEqual({
      render: false,
      autoRotate: false,
      lockPolar: true,
    });
  });

  it("reduced motion: se renderiza (rotación manual) pero nunca rota solo", () => {
    const m = decideEsp32Mode({ webgl: true, reducedMotion: true, coarsePointer: false });
    expect(m.render).toBe(true);
    expect(m.autoRotate).toBe(false);
  });

  it("celu: mismo modelo, autorrotación lenta y solo rotación horizontal", () => {
    expect(decideEsp32Mode({ webgl: true, reducedMotion: false, coarsePointer: true })).toEqual({
      render: true,
      autoRotate: true,
      lockPolar: true,
    });
  });
});

describe("fitDistance", () => {
  it("el círculo de la placa entra en el canvas, tanto en ancho como en alto", () => {
    for (const aspect of [0.5, 1, 4 / 3, 2.4]) {
      const d = fitDistance(31, 30, aspect, 1);
      const vfov = (30 * Math.PI) / 180;
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
      // A esa distancia, el radio subtiende exactamente el menor de los dos campos de visión.
      expect(31 / d).toBeCloseTo(Math.sin(Math.min(vfov, hfov) / 2), 10);
    }
  });

  it("un canvas más angosto aleja la cámara", () => {
    expect(fitDistance(31, 30, 0.6)).toBeGreaterThan(fitDistance(31, 30, 1.6));
  });
});

describe("carga diferida y peso del modelo", () => {
  it("element.ts (que corre al cargar) no importa three ni la escena de forma estática", () => {
    const src = fs.readFileSync(path.join(ROOT, "src/components/esp32/element.ts"), "utf8");
    expect(src).not.toMatch(/^\s*import[^(]*from\s+["'](three|\.\/scene|\.\/model)/m);
    expect(src).toMatch(/await import\(["']\.\/scene["']\)/);
  });

  it("esp32.glb pesa ≤ 300 KB con gzip (y se guarda con meshopt)", () => {
    const glb = fs.readFileSync(path.join(ROOT, "public/models/esp32.glb"));
    expect(glb.subarray(0, 4).toString("latin1")).toBe("glTF");
    expect(zlib.gzipSync(glb, { level: 9 }).length).toBeLessThanOrEqual(300 * 1024);
    expect(glb.toString("latin1")).toContain("EXT_meshopt_compression");
  });
});
