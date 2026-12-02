import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { ahoraSchema, logroSchema, proyectoEnSchema, proyectoSchema } from "./content/schemas";

const proyectos = defineCollection({
  loader: glob({ base: "./src/content/proyectos", pattern: "*.md" }),
  schema: ({ image }) => proyectoSchema({ image }),
});

const proyectosEn = defineCollection({
  loader: glob({ base: "./src/content/proyectos/en", pattern: "*.md" }),
  schema: proyectoEnSchema,
});

const logros = defineCollection({
  loader: glob({ base: "./src/content/logros", pattern: "*.md" }),
  schema: ({ image }) => logroSchema({ image }),
});

const ahora = defineCollection({
  loader: glob({ base: "./src/content", pattern: "ahora.md" }),
  schema: ahoraSchema,
});

export const collections = { proyectos, proyectosEn, logros, ahora };
