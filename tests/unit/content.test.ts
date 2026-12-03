import fs from "node:fs";
import path from "node:path";
import { z } from "astro/zod";
import { describe, expect, it, vi } from "vitest";
import { parse as parseYaml } from "yaml";
import {
  ahoraSchema,
  logroSchema,
  proyectoEnSchema,
  proyectoSchema,
} from "../../src/content/schemas";
import { PERFIL } from "../../src/data/perfil";
import {
  getAhora,
  getLogros,
  getProyectos,
  resolveLogros,
  resolveProyectos,
} from "../../src/lib/content";
import { LOGROS_FIXTURE, PROYECTOS_EN_FIXTURE, PROYECTOS_ES_FIXTURE } from "../fixtures/proyectos";

const ROOT = path.resolve(import.meta.dirname, "../..");
const CONTENT_DIR = path.join(ROOT, "src/content");
const PROYECTOS_DIR = path.join(CONTENT_DIR, "proyectos");
const LOGROS_DIR = path.join(CONTENT_DIR, "logros");

function readMarkdown(filePath: string): { data: Record<string, unknown>; body: string } {
  const raw = fs.readFileSync(filePath, "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Frontmatter YAML faltante en ${filePath}`);
  }
  const parsed = parseYaml(match[1] ?? "");
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Frontmatter YAML inválido en ${filePath}`);
  }
  return {
    data: parsed as Record<string, unknown>,
    body: (match[2] ?? "").trim(),
  };
}

function collectFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

function assertValidHttpsUrl(rawUrl: string): void {
  const parsed = new URL(rawUrl);
  expect(parsed.protocol).toBe("https:");
}

const proyectoFileSchema = proyectoSchema({ image: () => z.string().min(1) });
const logroFileSchema = logroSchema({ image: () => z.string().min(1) });

describe("colecciones de contenido real", () => {
  const proyectoFiles = fs
    .readdirSync(PROYECTOS_DIR)
    .filter((name) => name.endsWith(".md"))
    .sort();

  const parsedProyectos = proyectoFiles.map((fileName) => {
    const filePath = path.join(PROYECTOS_DIR, fileName);
    const { data, body } = readMarkdown(filePath);
    const result = proyectoFileSchema.safeParse(data);
    if (!result.success) {
      throw new Error(`Error de esquema en ${fileName}: ${result.error.message}`);
    }
    return {
      id: fileName.replace(/\.md$/, ""),
      data: result.data,
      body,
    };
  });

  it("hay exactamente 6 proyectos en el orden del brief con orden único", () => {
    expect(parsedProyectos).toHaveLength(6);

    const ordenes = parsedProyectos.map((p) => p.data.orden);
    expect(new Set(ordenes).size).toBe(6);

    const ordenados = [...parsedProyectos].sort((a, b) => a.data.orden - b.data.orden);
    expect(ordenados.map((p) => p.id)).toEqual([
      "uca-mcp",
      "icarus",
      "tex-ai",
      "alertar",
      "homelab",
      "novate",
    ]);
    expect(ordenados.map((p) => p.data.orden)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("AlertAR y Novate tienen equipo: true y el resto equipo: false", () => {
    for (const proyecto of parsedProyectos) {
      const esperado = proyecto.id === "alertar" || proyecto.id === "novate";
      expect(proyecto.data.equipo).toBe(esperado);
    }
  });

  it("todos los links de proyectos son URLs https válidas", () => {
    for (const proyecto of parsedProyectos) {
      const { demo, codigo, video, otros } = proyecto.data.links;
      for (const url of [demo, codigo, video]) {
        if (url !== "") {
          assertValidHttpsUrl(url);
        }
      }
      for (const extra of otros) {
        assertValidHttpsUrl(extra.url);
      }
    }
  });

  it("las imágenes de arranque de proyectos existen en src/assets/proyectos y Homelab no tiene imagen", () => {
    for (const proyecto of parsedProyectos) {
      if (proyecto.id === "homelab") {
        expect(proyecto.data.media.imagen).toBeUndefined();
        continue;
      }
      expect(proyecto.data.media.imagen).toBe(`../../assets/proyectos/${proyecto.id}/cover.jpg`);
      const resolved = path.resolve(PROYECTOS_DIR, proyecto.data.media.imagen!);
      expect(fs.existsSync(resolved)).toBe(true);
    }
  });

  it("valida los 4 logros sin promedio de la UCA y con imagen de podio existente", () => {
    const logroFiles = fs
      .readdirSync(LOGROS_DIR)
      .filter((name) => name.endsWith(".md"))
      .sort();
    expect(logroFiles).toHaveLength(4);

    const parsedLogros = logroFiles.map((fileName) => {
      const filePath = path.join(LOGROS_DIR, fileName);
      const { data } = readMarkdown(filePath);
      const result = logroFileSchema.safeParse(data);
      if (!result.success) {
        throw new Error(`Error de esquema en ${fileName}: ${result.error.message}`);
      }
      return { id: fileName.replace(/\.md$/, ""), data: result.data };
    });

    const ordenes = parsedLogros.map((l) => l.data.orden);
    expect(new Set(ordenes).size).toBe(4);

    const dev3pack = parsedLogros.find((l) => l.id === "dev3pack");
    expect(dev3pack?.data.imagen).toBe("../../assets/logros/podio-novate.png");
    expect(fs.existsSync(path.resolve(LOGROS_DIR, dev3pack!.data.imagen!))).toBe(true);

    const taller = parsedLogros.find((l) => l.id === "taller-sdd-idd-uca");
    expect(taller?.data.detalle.toLowerCase()).toContain("participante");
    expect(taller?.data.detalle).toContain(
      "[Ing. Ricardo Di Pasquale](https://www.linkedin.com/in/ricardodipasquale/)",
    );

    // Cada imagen existe en disco (el DNI del certificado de Casa do Brasil va borrado en la imagen).
    for (const logro of parsedLogros) {
      if (logro.data.imagen)
        expect(fs.existsSync(path.resolve(LOGROS_DIR, logro.data.imagen))).toBe(true);
    }

    for (const logro of parsedLogros) {
      const texto = `${logro.data.titulo} ${logro.data.detalle}`.toLowerCase();
      expect(texto).not.toContain("promedio");
      if (logro.data.link !== "") {
        assertValidHttpsUrl(logro.data.link);
      }
    }
  });

  it("valida ahora.md: 4.º año, pasantía y Dev3pack, en ese orden (pedido de Santino, 2026-12-02)", () => {
    const { data } = readMarkdown(path.join(CONTENT_DIR, "ahora.md"));
    const parsed = ahoraSchema.parse(data);
    const items = parsed.items.map((item) => item.es.toLowerCase());
    expect(items).toHaveLength(3);
    expect(items[0]).toContain("4.º año");
    expect(items[1]).toContain("pasantía");
    expect(items[2]).toBe("2.º puesto en argentina en la dev3pack global hackathon 2026 (novate).");
  });
});

describe("perfil e invariantes de seguridad", () => {
  it("perfil.ts expone la identidad canónica, redes https y contactos", () => {
    expect(PERFIL.nombre).toBe("Santino Hickethier");
    expect(PERFIL.alternateName).toBe("santinohicke");
    expect(PERFIL.personId).toBe("https://santinohicke.com/#person");
    expect(PERFIL.redes.linkedin).toBe("https://www.linkedin.com/in/santinohicke");
    assertValidHttpsUrl(PERFIL.redes.github);
    assertValidHttpsUrl(PERFIL.redes.linkedin);
    assertValidHttpsUrl(PERFIL.redes.x);
    expect(PERFIL.contactos.map((c) => c.id)).toEqual(["linkedin", "github", "x", "email", "cv"]);
  });

  it("ningún archivo en src/ ni tests/fixtures/ contiene la URL vieja de LinkedIn ni secretos/IPs privadas", () => {
    const files = [
      ...collectFiles(path.join(ROOT, "src")),
      ...collectFiles(path.join(ROOT, "tests/fixtures")),
    ];
    const textExts = new Set([".ts", ".astro", ".md", ".css", ".json", ".mjs"]);

    for (const file of files) {
      if (!textExts.has(path.extname(file))) {
        continue;
      }
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toContain("santino-hickethier-225589216");
      expect(content).not.toContain("HOMELAB_MASTER_CONTEXT");
      expect(content).not.toMatch(/\b192\.168\.\d{1,3}\.\d{1,3}\b/);
      expect(content).not.toMatch(/\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
      expect(content).not.toMatch(/\b172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}\b/);
      expect(content).not.toMatch(/\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/);
    }
  });
});

describe("esquemas Zod rechazan frontmatter inválido", () => {
  it("proyectoSchema falla ante datos inválidos", () => {
    const valido = PROYECTOS_ES_FIXTURE[0]!.data;
    expect(proyectoFileSchema.safeParse(valido).success).toBe(true);

    expect(proyectoFileSchema.safeParse({ ...valido, orden: 0 }).success).toBe(false);
    expect(proyectoFileSchema.safeParse({ ...valido, fecha: "2026-13" }).success).toBe(false);
    expect(proyectoFileSchema.safeParse({ ...valido, linea: "a".repeat(161) }).success).toBe(false);
    expect(proyectoFileSchema.safeParse({ ...valido, capas: ["desconocida"] }).success).toBe(false);
    expect(
      proyectoFileSchema.safeParse({
        ...valido,
        media: { ...valido.media, alt: "" },
      }).success,
    ).toBe(false);
  });

  it("proyectoEnSchema, logroSchema y ahoraSchema fallan ante datos inválidos", () => {
    expect(proyectoEnSchema.safeParse({ linea: "" }).success).toBe(false);
    expect(
      logroFileSchema.safeParse({
        titulo: "X",
        titulo_en: "X",
        tipo: "premio",
        fecha: "noviembre",
        orden: 1,
        links: "",
      }).success,
    ).toBe(false);
    expect(
      ahoraSchema.safeParse({
        actualizado: "2026-12",
        items: [{ es: "a", en: "a" }],
      }).success,
    ).toBe(false);
  });
});

describe("resolveProyectos, resolveLogros y adaptadores", () => {
  it("ordena por `orden` y aplica fallback en inglés con fixture", () => {
    const enOrden = resolveProyectos(PROYECTOS_ES_FIXTURE, PROYECTOS_EN_FIXTURE, "es");
    expect(enOrden.map((p) => p.id)).toEqual(["alfa", "beta"]);
    expect(enOrden.every((p) => !p.esFallback && p.contentLocale === "es")).toBe(true);

    const enIngles = resolveProyectos(PROYECTOS_ES_FIXTURE, PROYECTOS_EN_FIXTURE, "en");
    expect(enIngles.map((p) => p.id)).toEqual(["alfa", "beta"]);

    const [alfa, beta] = enIngles;
    expect(alfa?.esFallback).toBe(false);
    expect(alfa?.contentLocale).toBe("en");
    expect(alfa?.titulo).toBe("Alpha EN");
    expect(alfa?.linea).toBe("First in order.");
    expect(alfa?.media.alt).toBe("Alpha preview in English");
    expect(alfa?.body).toContain("English text for Alpha.");

    expect(beta?.esFallback).toBe(true);
    expect(beta?.contentLocale).toBe("es");
    expect(beta?.titulo).toBe("Beta ES");
    expect(beta?.linea).toBe("Segunda en orden pero primera en el arreglo.");
    expect(beta?.media.alt).toBe("Vista de Beta en español");
    expect(beta?.body).toContain("Texto en español de Beta.");
  });

  it("falla si hay un proyecto en inglés sin par español o un orden duplicado", () => {
    expect(() =>
      resolveProyectos(
        PROYECTOS_ES_FIXTURE,
        [...PROYECTOS_EN_FIXTURE, { id: "huerfano", data: { linea: "Orphan", rol: "" } }],
        "en",
      ),
    ).toThrow(/huerfano/);

    expect(() =>
      resolveProyectos(
        [
          PROYECTOS_ES_FIXTURE[0]!,
          { ...PROYECTOS_ES_FIXTURE[1]!, data: { ...PROYECTOS_ES_FIXTURE[1]!.data, orden: 2 } },
        ],
        [],
        "es",
      ),
    ).toThrow(/duplicado/);
  });

  it("resolveLogros ordena por `orden`", () => {
    const logros = resolveLogros(LOGROS_FIXTURE);
    expect(logros.map((l) => l.id)).toEqual(["primero", "segundo"]);
  });

  it("getProyectos, getLogros y getAhora leen colecciones de astro:content", async () => {
    vi.doMock("astro:content", () => ({
      getCollection: async (name: string) => {
        if (name === "proyectos") return PROYECTOS_ES_FIXTURE;
        if (name === "proyectosEn") return PROYECTOS_EN_FIXTURE;
        if (name === "logros") return LOGROS_FIXTURE;
        if (name === "ahora") {
          return [
            {
              id: "ahora",
              data: {
                actualizado: "2026-12-02",
                items: [{ es: "Novate", en: "Novate" }],
              },
            },
          ];
        }
        return [];
      },
    }));

    const proyectos = await getProyectos("en");
    expect(proyectos.map((p) => p.id)).toEqual(["alfa", "beta"]);
    expect(proyectos[0]?.esFallback).toBe(false);
    expect(proyectos[1]?.esFallback).toBe(true);

    const logros = await getLogros();
    expect(logros.map((l) => l.id)).toEqual(["primero", "segundo"]);

    const ahora = await getAhora();
    expect(ahora.items[0]?.es).toBe("Novate");

    vi.doUnmock("astro:content");
  });
});
