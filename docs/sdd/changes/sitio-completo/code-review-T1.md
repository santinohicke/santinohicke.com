# Code Review — T1 (sitio-completo)

- **Rama / HEAD:** `sdd/sitio-completo` (`1a67db4`, diff `3cf309d..HEAD`)
- **Veredicto:** **RECHAZA** (1 bloqueante en CI)

## Comandos ejecutados

| Comando | Resultado | Evidencia |
|---|---|---|
| `npm ci` | Pasa | `added 295 packages`, exit 0 |
| `npm run check` | Pasa | `Result (71 files): 0 errors, 0 warnings, 0 hints` |
| `npm run format:check` | Pasa | `All matched files use Prettier code style!` |
| `npm test` | Pasa | 8 archivos, 111 tests aprobados (`sitio-base`, `content`, `hero-*`, `site`) |
| `npm run build` | Pasa | 14 páginas estáticas en `dist/`, imágenes WebP optimizadas, sin `dist/lab/` |
| `CI=1 PORT=4321 npm run test:e2e` (local Windows) | Pasa | 50 passed (2.7 m) |
| `gh run list --branch sdd/sitio-completo --limit 2` | **Falla** | Run `46823621350` (`1a67db4`) falló en `npm run test:e2e` (49 passed, 1 failed) |

## Criterios de aceptación (T1)

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 1 | `tokens.css` E · Cobalto claro/oscuro, tema sin flash, fuentes 5.3.0 (Space Grotesk, Inter, IBM Plex Mono en hero), contraste AA | Cumple | `src/styles/tokens.css` (`light-dark()` + `:root[data-theme]`), `src/lib/head-script.ts` inline antes de CSS en `src/layouts/Base.astro:33`, `src/scripts/theme.ts`, `package.json` (5.3.0, sin JetBrains Mono), `src/components/hero/telemetry.ts`, `tests/unit/sitio-base.test.ts` (todos ≥ 4.5:1) y `tests/e2e/home.spec.ts` ("tema claro/oscuro"). |
| 2 | Layout común: nav pastilla (móvil: logo + menú), `<main>`, footer placa negra mate + conectores + `/llms.txt` + `rel=author`, grilla con brillo acento desactivada en reduced motion/touch y sin costo en reposo | **No cumple (en CI)** | `Base.astro`, `Nav.astro` (pastilla + `<details>` en `<=767px`), `Footer.astro` (`--board-bg: #111214`, 5 conectores, `© 2026`, `/llms.txt`, `rel="author"`). En local pasa, pero en CI (`run 46823621350`, Linux Chromium) `tests/e2e/home.spec.ts:304` falló con `Expected: 0, Received: 1848` antes de `page.mouse.move`: `src/scripts/gridglow.ts` dibuja en el primer `pointermove` sintético sin desplazamiento real. |
| 3 | Home `/` y `/en/` en orden de brief §4: hero diferido + fallbacks, Intro + Ahora, Marquee, 6 tarjetas 16:10 iguales con scroll reveal (visibles sin JS), Logros, Contacto, Footer; único `<h1>` | Cumple | `HomePage.astro`, `dist/index.html` y `dist/en/index.html` verificados: 1 `<h1>` (`SANTINO HICKETHIER`), `Hero.astro` + `loader.ts` (`whenIdle`, fallback `static` en no-JS/error WASM/reduced motion, `r.dock.hidden` en `live-touch`), `ahora.md`, `Marquee.astro` (20 ítems), 6 `ProjectCard` iguales (`equipo` en AlertAR y Novate), `Logros.astro`, `Contacto.astro`. |
| 4 | Páginas `/proyectos/<slug>` y `/en/projects/<slug>` (header, links, rol/equipo, media, cuerpo, prev/next, View Transitions) | Cumple | `ProyectoPage.astro` y las 12 páginas en `dist/`: `view-transition-name: media-<slug>` compartido entre `ProjectCard.astro` y `ProyectoPage.astro`, `@view-transition { navigation: auto }` en `global.css`, `rel="prev"`/`rel="next"`. |
| 5 | Inglés completo sin agregar datos (6 proyectos en `en/`, logros, Ahora, UI) + fallback con aviso | Cumple | Comparados `icarus.md` vs `en/icarus.md` y `novate.md` vs `en/novate.md`: mismas 4/5 secciones, mismas cifras (`~125 KB`, `97.0%`, `0.7 µs`, `3%`, `65 tests`, `S1`/`S10`) sin datos nuevos. `ui.ts` simétrico, `ahora.md` y 3 logros bilingües. Fallback con `.proyecto__notice` y `lang="es"` cubierto en `tests/unit/content.test.ts`. |
| 6 | Logro Cambridge C1 con «puntaje 196 de 210 en la escala Cambridge (Grade B)» | Cumple | `src/content/logros/cambridge-c1.md` (`196 de 210 en la escala Cambridge (Grade B)` y `196 out of 210 ... (Grade B)`), presente en `dist/index.html` y `dist/en/index.html`. |
| 7 | `/lab/hero` eliminado; e2e del hero a `/`; cobertura e2e; pasan check, format:check, test, build y `CI=1 npm run test:e2e` | **No cumple (en CI)** | `src/pages/lab/hero.astro` eliminado (`dist/lab/` inexistente), `tests/e2e/hero.spec.ts` apunta a `/`. Localmente pasan los 5 scripts (50/50 e2e), pero en GitHub Actions (`run 46823621350`) `npm run test:e2e` falló en `tests/e2e/home.spec.ts:304` (tanto en el intento 1 como en Retry #1). |

## Bloqueantes

1. **[BLOQUEANTE] Fallo determinístico en CI de `tests/e2e/home.spec.ts:287` (`grilla de fondo`):** en el workflow de GitHub Actions (`gh run view 46823621350 --log-failed`, commit `1a67db4`), `expect(await painted()).toBe(0)` en `tests/e2e/home.spec.ts:304` recibió `1848` (en el primer intento y en Retry #1). En Chromium headless sobre Linux, un `pointermove` inicial en `(0, 0)` (o sin movimiento previo del usuario) dispara `onMove` en `src/scripts/gridglow.ts:58-63` y pinta el canvas antes de cualquier interacción, rompiendo `CI=1 npm run test:e2e` en CI.

## Mejoras

1. **[MEJORA] `alt` de imagen de logro en `/en/` (`src/content/logros/dev3pack.md`):** `logroSchema` no define `alt_en`, por lo que `dist/en/index.html` renderiza la imagen del podio de Novate con `alt` en español (`"Podio de la Dev3pack Global Hackathon 2026 en Argentina..."`).
2. **[MEJORA] Cobertura e2e de hero móvil (`live-touch`):** `tests/e2e/hero.spec.ts` prueba `static` y `live-desktop`, pero no tiene un caso e2e con viewport `< 768 px` / `hasTouch: true` verificando `data-hero-state="live-touch"` y que «Tomar el control» esté oculto (actualmente cubierto por unit test de `decideMode` en `tests/unit/hero-lib.test.ts` y `stage.ts:241`).
3. **[MEJORA] Links de T3 en `Nav.astro` y `Footer.astro`:** `/sobre-mi/`, `/documentacion/`, `/uses/` (y `/en/about/`, `/en/docs/`, `/en/uses/`) ya están enlazados y devuelven 404 en build hasta completar T3 (anotado en `T1-notas.md` #3).
