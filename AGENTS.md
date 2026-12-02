# santinohicke.com

Sitio personal de Santino Hickethier: fuente canónica de quién es para recruiters, devs, Google y las IAs.
Astro 7 estático en Cloudflare Pages, con un hero que corre la física real de Icarus (Rust/WASM) y letras con Rapier.

## Comandos

- Instalar: `npm ci`
- Desarrollo: `npm run dev`
- Tests: `npm test` (Vitest) · `npm run test:e2e` (Playwright sobre el build)
- Typecheck o linter: `npm run check` · `npm run format:check`
- Build: `npm run build` (→ `dist/`)
- Sync del WASM de Icarus: `node scripts/sync-icarus.mjs` (compila `../Icarus` desde `main`; no cambia la rama local)

## Mapa

- `src/content/`: proyectos (es), `proyectos/en/` (opcional), logros, `ahora.md`. Un proyecto nuevo = un `.md`.
- `src/data/perfil.ts`: nombre, `@id`, redes, email y contactos. Fuente única: no duplicar en componentes.
- `src/lib/`: funciones puras (contenido, SEO, llms). `src/components/hero/`: portada. `src/components/esp32/`: modelo 3D.
- `src/vendor/icarus/`: WASM de Icarus commiteado, con `VERSION`. No editar a mano.
- `docs/sdd/`: visión, stack, arquitectura, roadmap, constitution; `brief.md` es el anexo normativo del detalle.

## Cómo trabajamos

- Rige el AGENTS.md global (carriles, roles y delegación). Acá solo lo propio de este proyecto.
- Antes de cambiar nada, leé `docs/sdd/constitution.md` y `docs/sdd/principios.md`. El lenguaje del dominio está en `docs/sdd/glosario.md`.
- Visión y hitos: `docs/sdd/vision.md`. Roadmap: `docs/sdd/roadmap.md`. Stack y recursos: `docs/sdd/stack.md`. Diseño técnico: `docs/sdd/arquitectura.md`.
- Skills del proyecto: `docs/sdd/skills/INDEX.md`. No se cargan todas: cada tarea trae las suyas en el campo `Skills:` de tasks.md. Todo lo visual usa `ui-ux`.
- Cada tarea corre en su propia rama y su propio worktree: `sdd/<cambio>/<tarea>`. Los worktrees viven en `.worktrees/`, ignorado por git.
- Nunca commitees secretos ni archivos `.env`. Nunca leas ni copies `HOMELAB_MASTER_CONTEXT.md`.
- Sin datos inventados: cada número sale del brief o de un repo. Si falta, se pregunta.
- Un deploy está hecho solo cuando se verificó con curl contra el sitio en vivo.
