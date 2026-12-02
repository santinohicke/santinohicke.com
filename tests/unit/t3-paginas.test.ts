import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDocumentacionContent } from "../../src/content/paginas/documentacion";
import { getFaqItems } from "../../src/content/paginas/faq";
import { getSobreMiContent } from "../../src/content/paginas/sobre-mi";
import { getUsesContent } from "../../src/content/paginas/uses";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("páginas internas de T3 (contenido es/en)", () => {
  it("FAQ tiene las 4 preguntas fácticas en es y en", () => {
    const es = getFaqItems("es");
    const en = getFaqItems("en");
    expect(es).toHaveLength(4);
    expect(en).toHaveLength(4);
    for (const item of [...es, ...en]) {
      expect(item.question.trim().length).toBeGreaterThan(5);
      expect(item.answer.trim().length).toBeGreaterThan(20);
      expect(item.answer).not.toContain("santino-hickethier-225589216");
    }
  });

  it("Sobre mí incluye UCA, Cambridge 196 (Grade B) y sin datos prohibidos", () => {
    for (const locale of ["es", "en"] as const) {
      const c = getSobreMiContent(locale);
      expect(c.lead).toContain("Santino Hickethier");
      expect(c.lead).toContain("UCA");
      const langs = c.languages.items.map((l) => l.detail).join(" ");
      expect(langs).toContain("196");
      expect(langs).toContain("Grade B");
      expect(JSON.stringify(c)).not.toContain("HOMELAB_MASTER_CONTEXT");
    }
  });

  it("Documentación cubre Astro 7, Icarus WASM, planck, SDD y llms.txt con links al repo", () => {
    for (const locale of ["es", "en"] as const) {
      const c = getDocumentacionContent(locale);
      expect(c.repoUrl).toBe("https://github.com/santinohicke/santinohicke.com");
      const text = JSON.stringify(c);
      expect(text).toContain("Icarus");
      expect(text).toContain("planck");
      expect(text).toContain("llms.txt");
      expect(text).toContain("SDD");
    }
  });

  it("Uses incluye T3 Code, Claude Pro, Gemini Pro y las 9 filas de orquestación", () => {
    for (const locale of ["es", "en"] as const) {
      const c = getUsesContent(locale);
      expect(c.orchestration.rows).toHaveLength(9);
      const text = JSON.stringify(c);
      expect(text).toContain("T3 Code");
      expect(text).toContain("Claude Pro");
      expect(text).toContain("Gemini Pro");
      expect(text).toContain("Opus 5.5");
      expect(text).toContain("Hydrogen 4");
      expect(text).toContain("Neon 4");
    }
  });

  it("existen los logos copiados y los assets públicos de AlertAR", () => {
    const required = [
      "src/assets/proyectos/alertar/logo.png",
      "src/assets/proyectos/icarus/logo.svg",
      "src/assets/proyectos/novate/logo.svg",
      "src/assets/proyectos/tex-ai/logo.png",
      "src/assets/proyectos/uca-mcp/logo.png",
      "public/alertar/poster.jpg",
      "public/alertar/embed.js",
      "public/alertar/embed.css",
    ];
    for (const rel of required) {
      expect(fs.existsSync(path.join(ROOT, rel)), `falta ${rel}`).toBe(true);
    }
  });
});
