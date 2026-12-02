/**
 * Política de indexación por variable de build (`PUBLIC_INDEXAR`).
 * Por decisión delegada en dudas.md #1 y T2, el sitio queda indexable por defecto.
 * Solo emite `noindex` si `PUBLIC_INDEXAR="false"` o en páginas explícitas como 404.
 */
export function robotsMeta(
  env?: Record<string, string | undefined>,
  forceNoindex = false,
): "noindex" | undefined {
  if (forceNoindex) return "noindex";
  if (env?.["PUBLIC_INDEXAR"]?.trim().toLowerCase() === "false") return "noindex";
  return undefined;
}
