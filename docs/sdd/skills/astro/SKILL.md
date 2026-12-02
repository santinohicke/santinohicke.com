# Skill: astro (santinohicke.com)

Fuente: https://docs.astro.build (content-collections, internationalization, view-transitions, endpoints, upgrade-to/v7), leída el 2026-12-01. Cubre: Astro 7.4.x, salida estática.

## Reglas del proyecto
- Salida estática, sin adapter. Todo el texto en el HTML de build: nada de contenido que dependa de JS.
- JS solo en islas: `client:visible` o `client:idle` (hero, placa, toggle de tema). El WASM nunca bloquea el LCP.
- `getCollection()` no garantiza orden: ordená siempre por el campo `orden`.

## Colecciones (`src/content.config.ts`)
```ts
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod"; // Zod 4

const proyectos = defineCollection({
  loader: glob({ base: "./src/content/proyectos", pattern: "*.md" }),          // es (obligatorio)
  schema: z.object({ titulo: z.string(), orden: z.number(), stack: z.array(z.string()) /* ... ver brief §12 */ }),
});
const proyectosEn = defineCollection({
  loader: glob({ base: "./src/content/proyectos/en", pattern: "*.md" }),       // en (opcional)
  schema: /* mismo esquema */,
});
export const collections = { proyectos, proyectosEn };
```
Renderizar: `import { getCollection, render } from "astro:content"` → `const { Content } = await render(entry)` → `<Content />`.

## i18n (`astro.config.mjs`)
```js
i18n: {
  locales: ["es", "en"],
  defaultLocale: "es",
  routing: { prefixDefaultLocale: false },
}
```
- `src/pages/proyectos/[slug].astro` → `/proyectos/<slug>`; `src/pages/en/projects/[slug].astro` → `/en/projects/<slug>`.
- Fallback del inglés: lo resolvemos nosotros en `getStaticPaths` de `/en/projects/[slug]` (si falta la entrada en `proyectosEn`, usar la española y mostrar un aviso), en vez de `fallback`/`fallbackType` de Astro, para controlar el aviso y el canonical.

## View Transitions
`import { ClientRouter } from "astro:transitions"` → `<ClientRouter />` en el `<head>` compartido. `transition:name="media-<slug>"` en la imagen de la tarjeta y en el header del proyecto (único por página). Respetar `prefers-reduced-motion`.

## Endpoints estáticos (llms.txt, `.md` crudos)
```ts
// src/pages/llms.txt.ts → /llms.txt
export function GET() { return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } }); }
// src/pages/proyectos/[slug].md.ts → /proyectos/<slug>.md
export async function getStaticPaths() { /* uno por entrada de la colección */ }
```

## Trampas de Astro 7
- `compressHTML` por defecto es `'jsx'`: puede comerse espacios entre elementos inline. Revisar el texto del hero y las tarjetas.
- El compilador en Rust rechaza tags sin cerrar.
- Markdown por defecto con Sätteri: si un plugin remark/rehype no anda, revisar esto primero.
- `src/fetch.ts` es un nombre reservado.
