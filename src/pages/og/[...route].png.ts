import fs from "node:fs";
import path from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import { PERFIL } from "../../data/perfil";
import { getProyectos } from "../../lib/content";
import { renderOgPng, type OgRenderInput } from "../../lib/seo/og";
import { resolveSiteUrl } from "../../lib/seo/site";

interface OgEntry {
  route: string;
  data: Omit<OgRenderInput, "siteHost">;
}

export const getStaticPaths = (async () => {
  const [esProyectos, enProyectos] = await Promise.all([getProyectos("es"), getProyectos("en")]);
  const entries: OgEntry[] = [
    {
      route: "home",
      data: {
        eyebrow: "Portfolio",
        title: PERFIL.nombre,
        subtitle: PERFIL.linea,
        tags: ["Rust", "MCP", "IA", "ESP32", "TypeScript"],
      },
    },
    {
      route: "en/home",
      data: {
        eyebrow: "Portfolio",
        title: PERFIL.nombre,
        subtitle: PERFIL.lineaEn,
        tags: ["Rust", "MCP", "AI", "ESP32", "TypeScript"],
      },
    },
    {
      route: "sobre-mi",
      data: {
        eyebrow: "Sobre mí",
        title: PERFIL.nombre,
        subtitle: PERFIL.linea,
        tags: ["UCA", "Buenos Aires", "ES / EN (C1)"],
      },
    },
    {
      route: "en/about",
      data: {
        eyebrow: "About",
        title: PERFIL.nombre,
        subtitle: PERFIL.lineaEn,
        tags: ["UCA", "Buenos Aires", "ES / EN (C1)"],
      },
    },
    {
      route: "documentacion",
      data: {
        eyebrow: "Documentación",
        title: "Cómo está hecho este sitio",
        subtitle: "Astro 7 estático, física de Icarus en Rust/WASM, planck, SEO/GEO y SDD.",
        tags: ["Astro 7", "Rust / WASM", "Cloudflare Pages"],
      },
    },
    {
      route: "en/docs",
      data: {
        eyebrow: "Documentation",
        title: "How this site is built",
        subtitle: "Static Astro 7, Icarus Rust/WASM physics, planck, SEO/GEO, and SDD.",
        tags: ["Astro 7", "Rust / WASM", "Cloudflare Pages"],
      },
    },
    {
      route: "uses",
      data: {
        eyebrow: "Uses",
        title: "Setup y flujo con agentes",
        subtitle: "Hardware, editor y orquestación con Claude + Gemini en T3 Code.",
        tags: ["T3 Code", "Claude", "Gemini", "Linux"],
      },
    },
    {
      route: "en/uses",
      data: {
        eyebrow: "Uses",
        title: "Setup & agent workflow",
        subtitle: "Hardware, editor, and agent orchestration with Claude + Gemini in T3 Code.",
        tags: ["T3 Code", "Claude", "Gemini", "Linux"],
      },
    },
  ];

  const coverFor = (slug: string): string | undefined => {
    const candidate = path.resolve(process.cwd(), "src/assets/proyectos", slug, "cover.jpg");
    return fs.existsSync(candidate) ? candidate : undefined;
  };

  for (const p of esProyectos) {
    const coverPath = coverFor(p.id);
    entries.push({
      route: `proyectos/${p.id}`,
      data: {
        eyebrow: `${PERFIL.nombre} · Proyecto`,
        title: p.titulo,
        subtitle: p.linea,
        tags: p.stack,
        ...(p.equipo ? { badge: "En equipo" } : {}),
        ...(coverPath ? { coverPath } : {}),
      },
    });
  }

  for (const p of enProyectos) {
    const coverPath = coverFor(p.id);
    entries.push({
      route: `en/projects/${p.id}`,
      data: {
        eyebrow: `${PERFIL.nombre} · Project`,
        title: p.titulo,
        subtitle: p.linea,
        tags: p.stack,
        ...(p.equipo ? { badge: "Team project" } : {}),
        ...(coverPath ? { coverPath } : {}),
      },
    });
  }

  return entries.map((entry) => ({
    params: { route: entry.route },
    props: { data: entry.data },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) => {
  const siteUrl = resolveSiteUrl(site, process.env);
  const siteHost = new URL(siteUrl).host;
  const data = props["data"] as Omit<OgRenderInput, "siteHost">;
  const png = await renderOgPng({ ...data, siteHost });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
