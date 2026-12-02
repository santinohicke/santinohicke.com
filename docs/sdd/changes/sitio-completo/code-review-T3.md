# Code review T3 (verifier)

**VEREDICTO: RECHAZA** (1 bloqueante)

## Comandos (en el worktree `.worktrees/t3`)
| Comando | Resultado |
|---|---|
| `npm run check` | 0 errores, 0 warnings, 0 hints (87 archivos) |
| `npm run format:check` | OK |
| `npm test` | 1.ª corrida: 2 fallos (timeouts, sin tocar código); 2.ª corrida: 9 archivos / 116 tests OK |
| `npm run build` | 20 páginas, OK |
| `CI=1 PORT=4413 npm run test:e2e` | 55 OK, 1 falla (`hero.spec.ts:252`, cohete posado ≤ 12 s) y 3 flaky (hero.spec:365, home.spec:199 y :287). Ninguno es de `paginas.spec.ts`, que pasa. Son tests de T1/hero que dependen de tiempos y compiten por CPU; no tocados por T3 |

## Criterios
| Criterio | Cumple | Evidencia |
|---|---|---|
| Sobre mí: quién es, en qué anda, idiomas, cómo trabaja, FAQ §11.4 | Sí | `sobre-mi.ts`; edad 20, CABA, UCA e idiomas coinciden con brief §1; Cambridge 196/Grade B está en `logros/cambridge-c1.md`; Recall@5 sale de `tex-ai.md` |
| Documentación: stack, hero Icarus WASM, planck, SDD, llms.txt, links al repo | Sí | `documentacion.ts`; planck 1.5.1 y descarte de Rapier (1,22 MB) coinciden con `stack.md` y `package.json`; URL del repo de Icarus en brief:243 |
| Uses: solo lo del brief §9 | **No** | ver bloqueante |
| es y en, enlazadas | Sí | `en/about|docs|uses.astro`, `i18n/ui.ts`; e2e de páginas pasa |
| Tabla de orquestación | Sí | Coincide fila por fila con `orquestacion-agentes.png` (vista) |
| AlertAR: póster + botón, iframe diferido con título | Sí | `embed.js` crea el `<iframe>` solo al hacer click; `title` en es y en; `loading=lazy` |
| Foto de charla sin afirmar quién expone | Sí | `charla.png` no se usa |
| Taller como participante | Sí | Solo hay diapositiva y alt neutro; no hay texto que afirme que expuso |
| Tono sin slop | Sí | Sin clichés en `sobre-mi.ts`, `uses.ts` ni `documentacion.ts` |
| Alt en imágenes | Sí | Todas llevan alt (perfil, UCA, mate, taller, tabla, póster) |

## BLOQUEANTE
1. `src/content/paginas/uses.ts:75` (es) y `:136` (en): «VS Code, **Cursor** y **Claude Desktop** (conectado al UCA MCP local)» no tiene fuente. El brief §9 y §6 mencionan Cursor y Claude solo como clientes compatibles del UCA MCP (brief:237), no como parte del setup de Santino. VS Code sí sale de la foto `codeando-mate-1.png`. Windows también sale de la foto, así que está bien. Corregir: dejar solo VS Code, o pedirle a Santino que confirme Cursor y Claude Desktop, y quitar «conectado al UCA MCP local».

## MEJORAS
- «Cloudflare Pages proxies» (en) / «Cloudflare Pages» como infraestructura del servidor propio: brief:264 dice «proxy en Cloudflare Pages», así que está bien, pero el es lo simplifica. Conviene alinear.
- `uses.ts` «Windows en la notebook de trabajo»: viene de la foto de la laptop, no de un texto. Anotarlo en `T3-notas.md`.
- PlatformIO: sale de `alertar/AlertAR-2/platformio.ini` (repo local), no del brief. Aceptable; citar la fuente en las notas.
- Los tests e2e de hero y home fallan o son flaky bajo carga; conviene mirarlos en T1.
