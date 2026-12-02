import type { AhoraFrontmatter } from "../../content/schemas";
import { PERFIL } from "../../data/perfil";
import { homePath, projectPath, type Locale } from "../../i18n/routes";
import type { Logro, Proyecto } from "../content";
import { absoluteUrl } from "../site";
import { normalizeSiteUrl } from "./site";

export interface LlmsInput {
  locale: Locale;
  siteUrl: string;
  proyectos: ReadonlyArray<Proyecto>;
  logros: ReadonlyArray<Logro>;
  ahora: AhoraFrontmatter;
}

export function buildLlmsTxt(input: LlmsInput): string {
  const { locale, proyectos, logros, ahora } = input;
  const site = normalizeSiteUrl(input.siteUrl);
  const en = locale === "en";
  const resumen = en ? PERFIL.lineaEn : PERFIL.linea;
  const home = absoluteUrl(site, homePath(locale));

  const lines: string[] = [
    `# ${PERFIL.nombre}`,
    "",
    `> ${resumen}`,
    "",
    en
      ? `Canonical profile: ${home}. Computer Engineering student at ${PERFIL.afiliacion.nombre} (${PERFIL.afiliacion.nombreCorto}), ${PERFIL.ubicacion.ciudad}, Argentina.`
      : `Perfil canónico: ${home}. Estudiante de Ingeniería Informática en la ${PERFIL.afiliacion.nombre} (${PERFIL.afiliacion.nombreCorto}), ${PERFIL.ubicacion.ciudad}, Argentina.`,
    "",
    en ? "## Projects" : "## Proyectos",
    "",
  ];

  for (const p of proyectos) {
    const url = absoluteUrl(site, projectPath(locale, p.id));
    const teamTag = p.equipo ? (en ? " [Team]" : " [En equipo]") : "";
    lines.push(`- [${p.titulo}](${url})${teamTag}: ${p.linea}`);
  }

  lines.push("", en ? "## Achievements" : "## Logros", "");
  for (const l of logros) {
    const title = en ? l.titulo_en : l.titulo;
    const detail = en ? l.detalle_en : l.detalle;
    const suffix = detail ? ` — ${detail}` : "";
    lines.push(`- ${l.fecha} · ${title}${suffix}`);
  }

  lines.push("", en ? "## Now" : "## Ahora", "");
  for (const item of ahora.items) {
    lines.push(`- ${en ? item.en : item.es}`);
  }

  lines.push(
    "",
    en ? "## Contact" : "## Contacto",
    "",
    `- Email: ${PERFIL.email}`,
    `- ${en ? "Resume (PDF)" : "CV (PDF)"}: ${absoluteUrl(site, en ? "/en/cv" : "/cv")}`,
    "",
    en ? "## Links" : "## Redes",
    "",
    `- GitHub: ${PERFIL.redes.github}`,
    `- LinkedIn: ${PERFIL.redes.linkedin}`,
    `- X: ${PERFIL.redes.x}`,
    "",
    en ? "## Machine-readable" : "## Archivos para agentes",
    "",
    `- [${en ? "Full Markdown context" : "Sitio completo en Markdown"}](${absoluteUrl(site, "/llms-full.txt")})`,
  );

  for (const p of proyectos) {
    lines.push(`- [${p.titulo} (.md)](${absoluteUrl(site, `/proyectos/${p.id}.md`)})`);
  }

  lines.push("");
  return lines.join("\n");
}

export function proyectoToMarkdown(input: { proyecto: Proyecto; siteUrl: string }): string {
  const { proyecto } = input;
  const site = normalizeSiteUrl(input.siteUrl);
  const pageUrl = absoluteUrl(site, projectPath("es", proyecto.id));

  const links: string[] = [`- Web: ${pageUrl}`];
  if (proyecto.links.demo) links.push(`- Demo: ${proyecto.links.demo}`);
  if (proyecto.links.codigo) links.push(`- Código: ${proyecto.links.codigo}`);
  if (proyecto.links.video) links.push(`- Video: ${proyecto.links.video}`);
  for (const extra of proyecto.links.otros) {
    links.push(`- ${extra.etiqueta}: ${extra.url}`);
  }

  const meta = [
    `- Fecha: ${proyecto.fecha}`,
    `- Estado: ${proyecto.estado}`,
    `- Modalidad: ${proyecto.equipo ? "En equipo" : "Individual"}`,
    ...(proyecto.rol ? [`- Mi parte: ${proyecto.rol}`] : []),
    `- Capas: ${proyecto.capas.join(", ")}`,
    `- Stack: ${proyecto.stack.join(", ")}`,
    ...(proyecto.lenguajes.length > 0 ? [`- Lenguajes: ${proyecto.lenguajes.join(", ")}`] : []),
  ];

  return [
    `# ${proyecto.titulo}`,
    "",
    `> ${proyecto.linea}`,
    "",
    "## Ficha",
    "",
    ...meta,
    "",
    "## Enlaces",
    "",
    ...links,
    "",
    proyecto.body.trim(),
    "",
  ].join("\n");
}

export function buildLlmsFullTxt(input: Omit<LlmsInput, "locale">): string {
  const site = normalizeSiteUrl(input.siteUrl);
  const { proyectos, logros, ahora } = input;

  const lines: string[] = [
    `# ${PERFIL.nombre} — Contexto completo`,
    "",
    `> ${PERFIL.linea}`,
    "",
    "## Identidad y contacto",
    "",
    `- Nombre: ${PERFIL.nombre} (${PERFIL.alternateName})`,
    `- Sitio canónico: ${absoluteUrl(site, "/")}`,
    `- Versión en inglés: ${absoluteUrl(site, "/en/")}`,
    `- @id: ${site}/#person`,
    `- Estudios: ${PERFIL.jobTitle}, ${PERFIL.afiliacion.nombre} (${PERFIL.afiliacion.facultad}, ${PERFIL.afiliacion.url})`,
    `- Ubicación: ${PERFIL.ubicacion.ciudad}, ${PERFIL.ubicacion.pais}`,
    `- Idiomas: español (nativo), inglés (Cambridge C1 Advanced)`,
    `- Email: ${PERFIL.email}`,
    `- CV (ES): ${absoluteUrl(site, "/cv")}`,
    `- CV (EN): ${absoluteUrl(site, "/en/cv")}`,
    `- GitHub: ${PERFIL.redes.github}`,
    `- LinkedIn: ${PERFIL.redes.linkedin}`,
    `- X: ${PERFIL.redes.x}`,
    "",
    `## Ahora (actualizado el ${ahora.actualizado})`,
    "",
    ...ahora.items.map((item) => `- ${item.es}`),
    "",
    "## Logros y charlas",
    "",
  ];

  for (const l of logros) {
    const parts = [l.fecha, l.tipo, l.titulo];
    if (l.detalle) parts.push(l.detalle);
    if (l.lugar) parts.push(l.lugar);
    if (l.link) parts.push(l.link);
    lines.push(`- ${parts.join(" · ")}`);
  }

  lines.push("", "## Proyectos", "");

  for (const p of proyectos) {
    const md = proyectoToMarkdown({ proyecto: p, siteUrl: site })
      .replace(/^# /m, "### ")
      .replace(/^## /gm, "#### ");
    lines.push(md.trim(), "");
  }

  return lines.join("\n");
}
