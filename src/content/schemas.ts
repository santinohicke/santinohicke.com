import { z } from "astro/zod";

export const CAPAS = ["hardware", "redes", "software", "ia", "web3", "control", "infra"] as const;

export type Capa = (typeof CAPAS)[number];

export const ESTADOS_PROYECTO = ["activo", "terminado", "archivado"] as const;
export const MARCOS_MEDIA = ["navegador", "terminal", "celular", "foto"] as const;
export const SCHEMAS_PROYECTO = [
  "SoftwareSourceCode",
  "WebApplication",
  "VideoGame",
  "CreativeWork",
] as const;
export const TIPOS_LOGRO = ["premio", "taller", "certificacion"] as const;

export interface SchemaContext<TImage extends z.ZodType = z.ZodType> {
  image: () => TImage;
}

const mes = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, {
  message: "La fecha debe tener formato YYYY-MM",
});

const fechaLogro = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/, {
  message: "La fecha debe tener formato YYYY-MM o YYYY-MM-DD",
});

const fechaDia = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, {
  message: "La fecha debe tener formato YYYY-MM-DD",
});

const urlOpt = z.union([z.url(), z.literal("")]).default("");

/**
 * Esquema Zod para proyectos en español (`src/content/proyectos/*.md`).
 * Fuente: docs/sdd/arquitectura.md («Modelo de datos»).
 */
export function proyectoSchema<TImage extends z.ZodType>({ image }: SchemaContext<TImage>) {
  return z.object({
    titulo: z.string().min(1),
    linea: z.string().min(1).max(160),
    orden: z.number().int().positive(),
    fecha: mes,
    estado: z.enum(ESTADOS_PROYECTO),
    equipo: z.boolean().default(false),
    rol: z.string().default(""),
    capas: z.array(z.enum(CAPAS)).min(1),
    stack: z.array(z.string().min(1)).min(1),
    lenguajes: z.array(z.string().min(1)).default([]),
    links: z.object({
      demo: urlOpt,
      codigo: urlOpt,
      video: urlOpt,
      otros: z
        .array(
          z.object({
            etiqueta: z.string().min(1),
            etiqueta_en: z.string().min(1).optional(),
            url: z.url(),
          }),
        )
        .default([]),
    }),
    media: z
      .object({
        imagen: image().optional(),
        alt: z.string().default(""),
        video: z.string().min(1).optional(),
        marco: z.enum(MARCOS_MEDIA),
      })
      .refine((m) => !m.imagen || m.alt.trim().length > 0, {
        message: "media.alt es obligatorio cuando hay media.imagen",
      }),
    schema: z.enum(SCHEMAS_PROYECTO),
  });
}

/**
 * Esquema parcial para traducciones al inglés (`src/content/proyectos/en/*.md`).
 * Los campos estructurales provienen siempre del archivo en español.
 */
export const proyectoEnSchema = z.object({
  titulo: z.string().min(1).optional(),
  linea: z.string().min(1).max(160),
  rol: z.string().default(""),
  alt: z.string().min(1).optional(),
});

/** Esquema Zod para logros y charlas (`src/content/logros/*.md`). */
export function logroSchema<TImage extends z.ZodType>({ image }: SchemaContext<TImage>) {
  return z
    .object({
      titulo: z.string().min(1),
      titulo_en: z.string().min(1),
      detalle: z.string().default(""),
      detalle_en: z.string().default(""),
      tipo: z.enum(TIPOS_LOGRO),
      fecha: fechaLogro,
      lugar: z.string().default(""),
      lugar_en: z.string().default(""),
      orden: z.number().int().positive(),
      link: urlOpt,
      imagen: image().optional(),
      alt: z.string().optional(),
    })
    .refine((l) => !l.imagen || (typeof l.alt === "string" && l.alt.trim().length > 0), {
      message: "alt es obligatorio cuando hay imagen",
    });
}

/** Esquema Zod para el estado actual (`src/content/ahora.md`). */
export const ahoraSchema = z.object({
  actualizado: fechaDia,
  items: z
    .array(
      z.object({
        es: z.string().min(1),
        en: z.string().min(1),
      }),
    )
    .min(1)
    .max(5),
});

export type ProyectoFrontmatter<TImage = unknown> = z.infer<
  ReturnType<typeof proyectoSchema<z.ZodType<TImage>>>
>;
export type ProyectoEnFrontmatter = z.infer<typeof proyectoEnSchema>;
export type LogroFrontmatter<TImage = unknown> = z.infer<
  ReturnType<typeof logroSchema<z.ZodType<TImage>>>
>;
export type AhoraFrontmatter = z.infer<typeof ahoraSchema>;
