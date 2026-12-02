import type { APIRoute, GetStaticPaths } from "astro";
import { getProyectos } from "../../lib/content";
import { proyectoToMarkdown } from "../../lib/seo/llms";
import { resolveSiteUrl } from "../../lib/seo/site";

export const getStaticPaths = (async () => {
  const proyectos = await getProyectos("es");
  return proyectos.map((proyecto) => ({
    params: { slug: proyecto.id },
    props: { proyecto },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props, site }) => {
  const siteUrl = resolveSiteUrl(site, process.env);
  const proyecto = props["proyecto"] as Awaited<ReturnType<typeof getProyectos>>[number];
  const body = proyectoToMarkdown({ proyecto, siteUrl });
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
