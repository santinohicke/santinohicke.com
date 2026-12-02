import type { APIRoute } from "astro";
import { getAhora, getLogros, getProyectos } from "../lib/content";
import { buildLlmsFullTxt } from "../lib/seo/llms";
import { resolveSiteUrl } from "../lib/seo/site";

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = resolveSiteUrl(site, process.env);
  const [proyectos, logros, ahora] = await Promise.all([
    getProyectos("es"),
    getLogros(),
    getAhora(),
  ]);
  const body = buildLlmsFullTxt({ siteUrl, proyectos, logros, ahora });
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
