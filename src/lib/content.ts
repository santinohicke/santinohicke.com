import type { ImageMetadata } from "astro";
import type {
  AhoraFrontmatter,
  LogroFrontmatter,
  ProyectoEnFrontmatter,
  ProyectoFrontmatter,
} from "../content/schemas";

import type { Locale } from "../i18n/routes";

export type { Locale };

export interface CollectionRecord<TData> {
  id: string;
  data: TData;
  body?: string;
}

export interface Proyecto<TImage = unknown> extends Omit<ProyectoFrontmatter<TImage>, "media"> {
  id: string;
  locale: Locale;
  contentLocale: Locale;
  esFallback: boolean;
  alt: string;
  media: Omit<ProyectoFrontmatter<TImage>["media"], "alt"> & { alt: string };
  body: string;
}

export interface Logro<TImage = unknown> extends LogroFrontmatter<TImage> {
  id: string;
}

/**
 * Resuelve y ordena la lista de proyectos para un locale.
 * Función pura (testeable en Vitest sin levantar Astro).
 */
export function resolveProyectos<TImage>(
  esEntries: ReadonlyArray<CollectionRecord<ProyectoFrontmatter<TImage>>>,
  enEntries: ReadonlyArray<CollectionRecord<ProyectoEnFrontmatter>>,
  locale: Locale = "es",
): Proyecto<TImage>[] {
  const seenOrders = new Set<number>();
  const esIds = new Set<string>();

  for (const entry of esEntries) {
    if (seenOrders.has(entry.data.orden)) {
      throw new Error(`Orden de proyecto duplicado: ${entry.data.orden}`);
    }
    seenOrders.add(entry.data.orden);
    esIds.add(entry.id);
  }

  const enById = new Map<string, CollectionRecord<ProyectoEnFrontmatter>>();
  for (const enEntry of enEntries) {
    if (!esIds.has(enEntry.id)) {
      throw new Error(`Traducción en inglés sin par español: "${enEntry.id}"`);
    }
    enById.set(enEntry.id, enEntry);
  }

  const sorted = [...esEntries].sort((a, b) => a.data.orden - b.data.orden);

  return sorted.map((esEntry) => {
    const enEntry = locale === "en" ? enById.get(esEntry.id) : undefined;
    const isFallback = locale === "en" && !enEntry;
    const contentLocale: Locale = locale === "en" && enEntry ? "en" : "es";
    const alt = enEntry?.data.alt ?? esEntry.data.media.alt;

    return {
      ...esEntry.data,
      id: esEntry.id,
      locale,
      contentLocale,
      esFallback: isFallback,
      titulo: enEntry?.data.titulo ?? esEntry.data.titulo,
      linea: enEntry?.data.linea ?? esEntry.data.linea,
      rol: enEntry ? enEntry.data.rol || esEntry.data.rol : esEntry.data.rol,
      alt,
      media: {
        ...esEntry.data.media,
        alt,
      },
      body: enEntry ? (enEntry.body ?? "") : (esEntry.body ?? ""),
    };
  });
}

/**
 * Ordena los logros por el campo `orden`.
 * Función pura (testeable en Vitest sin levantar Astro).
 */
export function resolveLogros<TImage>(
  entries: ReadonlyArray<CollectionRecord<LogroFrontmatter<TImage>>>,
): Logro<TImage>[] {
  const seenOrders = new Set<number>();
  for (const entry of entries) {
    if (seenOrders.has(entry.data.orden)) {
      throw new Error(`Orden de logro duplicado: ${entry.data.orden}`);
    }
    seenOrders.add(entry.data.orden);
  }

  return [...entries]
    .sort((a, b) => a.data.orden - b.data.orden)
    .map((entry) => ({
      ...entry.data,
      id: entry.id,
    }));
}

/** Carga y resuelve los proyectos desde `astro:content`, ordenados por `orden`. */
export async function getProyectos(locale: Locale = "es") {
  const { getCollection } = await import("astro:content");
  const [esEntries, enEntries] = await Promise.all([
    getCollection("proyectos"),
    getCollection("proyectosEn"),
  ]);
  return resolveProyectos<ImageMetadata>(esEntries, enEntries, locale);
}

/** Carga y ordena los logros desde `astro:content`. */
export async function getLogros() {
  const { getCollection } = await import("astro:content");
  const entries = await getCollection("logros");
  return resolveLogros<ImageMetadata>(entries);
}

/** Carga el estado actual (`src/content/ahora.md`) desde `astro:content`. */
export async function getAhora(): Promise<AhoraFrontmatter> {
  const { getCollection } = await import("astro:content");
  const entries = await getCollection("ahora");
  const [entry] = entries;
  if (!entry) {
    throw new Error("Falta src/content/ahora.md");
  }
  return entry.data;
}

/** Renderiza el cuerpo del proyecto en el idioma pedido (la traducción si existe, si no el español). */
export async function renderProyecto(id: string, locale: Locale = "es") {
  const { getEntry, render } = await import("astro:content");
  const enEntry = locale === "en" ? await getEntry("proyectosEn", id) : undefined;
  const entry = enEntry ?? (await getEntry("proyectos", id));
  if (!entry) throw new Error(`Proyecto inexistente: "${id}"`);
  return render(entry);
}
