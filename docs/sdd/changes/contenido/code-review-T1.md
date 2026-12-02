# Code review T1 — contenido

VEREDICTO: APRUEBA (0 bloqueantes)

Rama `sdd/contenido`, diff `2ab6efd..HEAD`.

## Comandos

| Comando | Resultado |
|---|---|
| `npm run check` | 0 errors, 0 warnings, 0 hints (14 archivos) |
| `npm run format:check` | Prettier OK |
| `npm test` | 2 archivos, 15 tests pasan |
| `npm run build` | OK (1 página, 23.7 s) |
| `CI=1 npx playwright test` | 1 passed (51.8 s) |
| `gh run list --branch sdd/contenido` | los 2 últimos runs: success |

## Criterios

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 1 | content.config + Zod | cumple | `src/content.config.ts` + `src/content/schemas.ts`; `proyectos/en/.gitkeep`; build sincroniza el contenido sin errores |
| 2 | 6 proyectos | cumple | `orden` 1–6 en el orden del brief §6; `equipo: true` y `rol: ""` en alertar y novate (2 coincidencias); `media` en 5, homelab sin imagen y anotado |
| 3 | Cuerpos solo con hechos | cumple | tabla de abajo; secciones sin fuente omitidas y listadas en `faltantes.md` §3 |
| 4 | 3 logros | cumple | Dev3pack con `podio-novate.png`; taller como participante, fecha `2026-11`; Cambridge C1 (PDF existe). Sin promedio UCA |
| 5 | ahora.md | cumple | Novate en la aceleradora; Icarus, agente RL (PPO) |
| 6 | perfil.ts | cumple (revisión parcial) | existe con redes y contactos; la línea provisoria quedó marcada en `faltantes.md` |
| 7 | Imágenes de arranque | cumple | 5 `cover.jpg` en `src/assets/proyectos/`; homelab marcado en `faltantes.md` §2 |
| 8 | content.ts + tests | cumple | 15 tests verdes; diff con 340 líneas de tests y un fixture |
| 9 | Tono y verificaciones | cumple | check, format, test, build, e2e y CI en verde; sin slop evidente en lo leído |

## Criterio 3: afirmaciones contrastadas (20, todas con fuente)

| Afirmación en el sitio | Fuente |
|---|---|
| Tex AI: 198 preguntas (85/85/28) + 12 sin respuesta | `docs/EVALUATION.md` l.3 |
| Tex AI: Recall@5 57.6% → 94.9%, Recall@1 87.9%, MRR 0.911, nDCG 0.923 | `EVALUATION.md` l.10 y l.16 |
| Tex AI: RRF k=60 baja 85.9% → 73.2% | `EVALUATION.md` l.12–13 |
| Tex AI: 8.2% en parafraseadas, 88.2% con reranking | `EVALUATION.md` l.22–28 |
| Tex AI: 12/12 rechazadas, 5.6% de falso rechazo | `EVALUATION.md` l.35–36 |
| Tex AI: coseno 0.66 vs 0.74 | `docs/RAG.md` l.44 |
| Tex AI: 85 fragmentos, mediana 430, voyage-3.5 de 1024 dim, fusión 0.2/0.8, rerank 0–3 sobre 12, umbral ≥ 2 | `RAG.md` l.9–11, 20, 35 |
| Tex AI: 14 manuales, 4 consultas pre-generadas, HMAC-SHA256 + `timingSafeEqual`, 5 logins/min y 12 consultas/min | README l.57, 62, 64, 72 |
| AlertAR: 9 estados, 2.700 combinaciones, 48 pruebas | README l.25, 72–73 |
| AlertAR: 252.000 eventos, 20 paneles, 10 ESP32, 60 s, sin rechazos, 84.000 eventos y 19 MB en ~3 s | `docs/estado.md` l.19 |
| Novate: 3% de comisión, 65 tests con LiteSVM, equipo EdUCA | README l.7, 25, 99 |
| Novate: firma de 5 min, ≤ 1 MB, 5/h por wallet, 20/día por IP, 10.000/mes, 1 GB | README l.93 y `SECURITY.md` l.29 |
| Novate: S1 (bloqueante, corregido), S2, S10 (abierto) | `SECURITY.md` l.34–40 |
| Novate: "Santino: backend y programa" no se publicó como rol, quedó pendiente de su OK | `faltantes.md` |
| Novate: 2.º puesto en Argentina y aceleradora | brief §7 l.300 y l.309 |
| Icarus: ~125 KB de wasm, determinismo en x86_64/arm64/wasm32, libm y `clippy.toml`, `1e-9` | README l.43, 50, 122 |
| Icarus: 0.7 µs por decisión | `results/pid.md` l.2 |
| Icarus: crosswind 93.6%, storm 75.0%, gimbal_stuck 18.0%, thrust_loss 94.8%, strong_gusts 64.2% | `results/pid.md` l.23–37 |
| UCA MCP: 30 herramientas, timeout de 45 s, 25 MB y 60 MB | brief l.237; README l.216–221 |
| Homelab: 16–22 W y ~92%, 14 días, restauración < 5 min, CV 26–82 s → ~12 s, PDF de 90–125 KB | READMEs de `homelab-dashboard` l.49, 75, 79 y `homelab-infrastructure` l.133–134 |

AlertAR y Novate figuran como equipo (`equipo: true`, "Proyecto en equipo" / "equipo EdUCA"). Ninguno se presenta como individual. Los logros del taller dicen "participante".

## Bloqueantes
Ninguno.

## Mejoras (no rechazan)
1. Homelab: el sitio dice "Ubuntu Server 24.04 LTS", pero el README de infra dice 22.04 / 24.04 como requisito. Conviene suavizarlo, o confirmar con Santino qué versión corre.
2. Homelab, "Qué salió mal": el problema de los filtros de LinkedIn no lo confirmé contra el README (la verificación fue parcial). Si sale del código del dashboard y no de un README público, anotarlo en `faltantes.md` §4.
3. `perfil.ts` y el tono: los revisé por muestreo, no línea por línea. Una pasada de Santino cuando apruebe la línea de identidad provisoria alcanza.
4. `faltantes.md` §4 cita `Desktop/Portfolio/C1_Advanced.pdf` como fuente. El PDF existe, pero no lo abrí para confirmar Grade B y puntaje 196.
