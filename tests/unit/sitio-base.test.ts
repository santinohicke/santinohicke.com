import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import { proyectoEnSchema } from "../../src/content/schemas";
import {
  homePath,
  pageAlternates,
  pagePath,
  projectAlternates,
  projectPath,
  sectionPath,
} from "../../src/i18n/routes";
import { ui } from "../../src/i18n/ui";
import { formatFecha, hostOf, inlineLinks } from "../../src/lib/format";
import { HEAD_SCRIPT } from "../../src/lib/head-script";

const ROOT = path.resolve(import.meta.dirname, "../..");
const CONTENT = path.join(ROOT, "src/content");

function front(file: string): { data: Record<string, unknown>; body: string } {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`sin frontmatter: ${file}`);
  return { data: parseYaml(m[1] ?? "") as Record<string, unknown>, body: m[2] ?? "" };
}

describe("tokens E · Cobalto: contraste AA del texto", () => {
  const css = fs.readFileSync(path.join(ROOT, "src/styles/tokens.css"), "utf8");
  const pair = (name: string): [string, string] => {
    const m = css.match(
      new RegExp(`--${name}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`, "i"),
    );
    if (!m) throw new Error(`token sin light-dark(): ${name}`);
    return [m[1] as string, m[2] as string];
  };
  const plain = (name: string): string => {
    const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6});`, "i"));
    if (!m) throw new Error(`token sin hex: ${name}`);
    return m[1] as string;
  };
  const luminance = (hex: string): number => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: string, b: string): number => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
    return (hi + 0.05) / (lo + 0.05);
  };

  it("usa los valores pedidos por Santino", () => {
    expect(plain("accent")).toBe("#1e40af");
    expect(pair("bg")).toEqual(["#f5f7fa", "#0a0d14"]);
    expect(pair("surface")[1]).toBe("#141925");
    expect(pair("ink")).toEqual(["#0f1420", "#eef2f8"]);
    expect(pair("ink-2")).toEqual(["#5b6474", "#97a0b0"]);
  });

  it.each([
    ["ink", "bg"],
    ["ink", "surface"],
    ["ink-2", "bg"],
    ["ink-2", "surface"],
    ["ink-2", "surface-2"],
    ["accent-text", "bg"],
    ["accent-text", "surface"],
    ["accent-text", "surface-2"],
    ["accent-text", "accent-soft"],
    ["ink", "accent-soft"],
  ])("%s sobre %s llega a 4,5:1 en claro y en oscuro", (fg, bg) => {
    for (const mode of [0, 1] as const) {
      expect(ratio(pair(fg)[mode], pair(bg)[mode])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("el texto sobre el acento (botones, logo, selección) llega a 4,5:1", () => {
    expect(ratio(plain("on-accent"), plain("accent"))).toBeGreaterThanOrEqual(4.5);
    for (const mode of [0, 1] as const)
      expect(ratio(plain("on-accent"), pair("accent-hover")[mode])).toBeGreaterThanOrEqual(4.5);
  });

  it("la placa (footer) es negro mate con texto legible, igual en ambos temas", () => {
    expect(ratio(plain("board-silk"), plain("board-bg"))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(plain("board-silk-dim"), plain("board-bg"))).toBeGreaterThanOrEqual(4.5);
  });

  it("el tema oscuro y el claro salen de color-scheme (sin JS manda el sistema)", () => {
    expect(css).toMatch(/:root\s*{[^}]*color-scheme:\s*light dark/);
    expect(css).toContain(':root[data-theme="claro"]');
    expect(css).toContain(':root[data-theme="oscuro"]');
  });
});

describe("fuentes autohospedadas (versiones fijas)", () => {
  it("package.json fija space-grotesk, inter e ibm-plex-mono en 5.3.0 y quita jetbrains-mono", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    expect(pkg.dependencies["@fontsource-variable/space-grotesk"]).toBe("5.3.0");
    expect(pkg.dependencies["@fontsource-variable/inter"]).toBe("5.3.0");
    expect(pkg.dependencies["@fontsource/ibm-plex-mono"]).toBe("5.3.0");
    expect(pkg.dependencies["@fontsource-variable/jetbrains-mono"]).toBeUndefined();
  });

  it("nada del sitio referencia JetBrains Mono ni el naranja del brief", () => {
    const files = ["src/styles/hero.css", "src/styles/global.css", "src/styles/tokens.css"];
    for (const f of files) {
      const text = fs.readFileSync(path.join(ROOT, f), "utf8");
      expect(text).not.toMatch(/jetbrains/i);
      expect(text.toLowerCase()).not.toContain("#ff6a1a");
    }
  });
});

describe("inglés completo", () => {
  const es = fs.readdirSync(path.join(CONTENT, "proyectos")).filter((n) => n.endsWith(".md"));

  it("los 6 proyectos tienen traducción con el esquema parcial válido", () => {
    expect(es).toHaveLength(6);
    for (const file of es) {
      const en = path.join(CONTENT, "proyectos/en", file);
      expect(fs.existsSync(en), `falta en/${file}`).toBe(true);
      expect(() => proyectoEnSchema.parse(front(en).data), file).not.toThrow();
    }
  });

  it("la traducción conserva la estructura del español (mismos títulos de sección y mismas cifras)", () => {
    for (const file of es) {
      const a = front(path.join(CONTENT, "proyectos", file)).body;
      const b = front(path.join(CONTENT, "proyectos/en", file)).body;
      const headings = (t: string): number => (t.match(/^## /gm) ?? []).length;
      expect(headings(b), file).toBe(headings(a));
      const bullets = (t: string): number => (t.match(/^(- |\d+\. )/gm) ?? []).length;
      expect(bullets(b), file).toBe(bullets(a));
      // Las cifras con unidad (30 herramientas, 65 tests, 94.9%...) aparecen iguales en ambos idiomas.
      const nums = (t: string): string[] => [...new Set(t.match(/\d+(?:\.\d+)?%/g) ?? [])].sort();
      expect(nums(b), file).toEqual(nums(a));
    }
  });

  it("los textos de UI tienen las mismas claves en es y en", () => {
    const keys = (o: object, p = ""): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        typeof v === "object" ? keys(v as object, `${p}${k}.`) : [`${p}${k}`],
      );
    expect(keys(ui("en")).sort()).toEqual(keys(ui("es")).sort());
    for (const k of keys(ui("es"))) {
      const get = (l: "es" | "en"): unknown =>
        k.split(".").reduce((o, p) => (o as never)[p], ui(l));
      expect(get("en"), k).toBeTruthy();
    }
  });
});

describe("logro Cambridge C1", () => {
  it("aclara el puntaje 196 de 210 en la escala Cambridge (Grade B), en es y en", () => {
    const { data } = front(path.join(CONTENT, "logros/cambridge-c1.md"));
    expect(data["detalle"]).toContain("196 de 210 en la escala Cambridge (Grade B)");
    expect(data["detalle_en"]).toContain("196 out of 210");
    expect(data["detalle_en"]).toContain("Grade B");
  });
});

describe("rutas por idioma", () => {
  it("los segmentos difieren entre es y en", () => {
    expect(homePath("es")).toBe("/");
    expect(homePath("en")).toBe("/en/");
    expect(projectPath("es", "icarus")).toBe("/proyectos/icarus/");
    expect(projectPath("en", "icarus")).toBe("/en/projects/icarus/");
    expect(projectAlternates("icarus")).toEqual({
      es: "/proyectos/icarus/",
      en: "/en/projects/icarus/",
    });
    expect(sectionPath("en", "contacto")).toBe("/en/#contacto");
  });

  it("reserva las páginas internas de T3 en ambos idiomas", () => {
    expect(pagePath("about", "es")).toBe("/sobre-mi/");
    expect(pagePath("about", "en")).toBe("/en/about/");
    expect(pageAlternates("docs")).toEqual({ es: "/documentacion/", en: "/en/docs/" });
    expect(pagePath("uses", "en")).toBe("/en/uses/");
  });
});

describe("formato de fechas y hosts", () => {
  it("formatea mes y día en UTC", () => {
    expect(formatFecha("2026-11", "es")).toBe("noviembre de 2026");
    expect(formatFecha("2026-11", "en")).toBe("November 2026");
    expect(formatFecha("2023-11-29", "es")).toBe("29 de noviembre de 2023");
    expect(formatFecha("2023-11-29", "en")).toBe("November 29, 2023");
    expect(() => formatFecha("nope", "es")).toThrow();
  });

  it("hostOf saca el www", () => {
    expect(hostOf("https://www.npmjs.com/package/uca-mcp")).toBe("npmjs.com");
    expect(hostOf("https://icarus-ai.pages.dev")).toBe("icarus-ai.pages.dev");
  });
});

describe("script del <head> (tema sin flash)", () => {
  it("lee localStorage.tema con try/catch y solo acepta claro u oscuro", () => {
    expect(HEAD_SCRIPT).toContain('localStorage.getItem("tema")');
    expect(HEAD_SCRIPT).toContain("try{");
    expect(HEAD_SCRIPT).toMatch(/"claro"/);
    expect(HEAD_SCRIPT).toMatch(/"oscuro"/);
  });

  it("aplica el tema guardado y marca js/reveal-ready en un <html> simulado", () => {
    const run = (stored: string | null, io: boolean): { theme?: string; classes: string[] } => {
      const classes = new Set<string>();
      const dataset: Record<string, string> = {};
      const sandbox: Record<string, unknown> = {
        document: {
          documentElement: {
            dataset,
            classList: {
              add: (c: string) => classes.add(c),
              remove: (c: string) => classes.delete(c),
            },
          },
        },
        localStorage: { getItem: () => stored },
        setTimeout: () => 0,
      };
      if (io) sandbox["IntersectionObserver"] = class {};
      sandbox["window"] = sandbox;
      vm.runInNewContext(HEAD_SCRIPT, sandbox);
      return { ...(dataset["theme"] ? { theme: dataset["theme"] } : {}), classes: [...classes] };
    };
    expect(run("oscuro", true)).toEqual({ theme: "oscuro", classes: ["js", "reveal-ready"] });
    expect(run("claro", true).theme).toBe("claro");
    expect(run("raro", false)).toEqual({ classes: ["js"] });
    expect(run(null, true).theme).toBeUndefined();
  });
});

describe("inlineLinks", () => {
  it("parte el texto en tramos y solo convierte links https", () => {
    expect(inlineLinks("A cargo del [Ing. X](https://ejemplo.com/x/). Fin")).toEqual([
      { text: "A cargo del " },
      { text: "Ing. X", href: "https://ejemplo.com/x/" },
      { text: ". Fin" },
    ]);
    expect(inlineLinks("[malo](javascript:alert(1))")).toEqual([
      { text: "[malo](javascript:alert(1))" },
    ]);
    expect(inlineLinks("sin links")).toEqual([{ text: "sin links" }]);
  });
});
