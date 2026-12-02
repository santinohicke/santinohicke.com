# Faltantes e insumos pendientes (`contenido`)

Registro de datos, secciones omitidas y archivos que no figuran en `docs/sdd/brief.md` ni en los repositorios públicos de GitHub, con su responsable.

## 1. Datos personales y copy (para pedirle a **Santino**)

| Ítem | Qué falta | Impacto actual |
|---|---|---|
| Rol en **AlertAR** | Descripción en 1–2 líneas de su parte dentro del equipo (`Agusttin-0/AlertAR` / `santinohicke/alertar`). | `rol: ""` en `src/content/proyectos/alertar.md` (`equipo: true`). |
| Rol en **Novate** | Confirmar la redacción en español de su parte dentro del equipo EdUCA (el README público lista `Santino Hickethier: backend and program`). | `rol: ""` en `src/content/proyectos/novate.md` (`equipo: true`), pendiente de aprobación de Santino (`constitution.md`). |
| Fecha exacta del taller SDD/IDD | Día exacto en noviembre de 2026 del taller de SDD/IDD en la UCA (brief §7). | `fecha: "2026-11"` en `src/content/logros/taller-sdd-idd-uca.md`. |
| Línea de identidad final | Confirmar si queda la línea provisoria del brief §5 (`src/data/perfil.ts`). | Marcada como provisoria en `src/data/perfil.ts`. |
| Promedio de la UCA y foto de perfil | Confirmar si se incluyen en el sitio (brief §7 y §9). | Excluidos por defecto según brief §7 e `intent.md`. |
| CV vigente (ES / EN) | Confirmar qué PDFs de `Desktop/Portfolio/` se publican para `/cv` y `/en/cv` (brief §9 y §15). | `src/data/perfil.ts` apunta a `/cv` y `/en/cv`; los archivos PDF van en `public/cv/` cuando se confirmen. |

## 2. Media y capturas (para pedirle a **Santino** o capturar en `media-tarjetas`)

| Proyecto / Logro | Qué falta | Fuente de arranque actual |
|---|---|---|
| **Homelab** | Imagen de portada (`src/assets/proyectos/homelab/cover.jpg`) — captura del dashboard o foto del servidor (no hay `homelab.jpg` en `Desktop/Portfolio/github-readme/assets/`). | Sin imagen (`media.imagen` omitido en `homelab.md`). |
| **UCA MCP, Icarus, Tex AI, AlertAR, Novate** | Capturas finales a 2x en proporción 16:10 y loops de video `.webm`/`.mp4` de 3–5 s (brief §6 y §15). | Placeholders 800×420 copiados desde `Desktop/Portfolio/github-readme/assets/*.jpg` a `src/assets/proyectos/<slug>/cover.jpg`. |
| **AlertAR** | Confirmar si hay foto real del ESP32/maqueta o si va captura de Wokwi / panel en vivo (brief §6). | Placeholder `alertar/cover.jpg`. |
| **Taller SDD/IDD (UCA)** | Elegir si se incluye alguna foto de `Desktop/Portfolio/taller-idd-sdd/`. | Sin imagen por ahora en `taller-sdd-idd-uca.md`. |

## 3. Secciones omitidas por falta de fuente pública (para pedirle a **Santino**)

| Proyecto | Sección omitida (plantilla brief §6) | Motivo y qué preguntar |
|---|---|---|
| **UCA MCP** | *Qué salió mal y cómo lo arreglé* | No hay incidentes o errores históricos documentados en el README público. Preguntarle a Santino algún problema real de parsing/auth/sesión con EVA o Guaraní y cómo lo resolvió. |
| **UCA MCP** | Métricas de uso en *Resultados* | El README documenta las 30 herramientas y 3 plataformas, sin conteos públicos de descargas npm o usuarios. Preguntar si quiere sumar descargas verificables al publicar. |
| **Icarus** | *Qué salió mal y cómo lo arreglé* | `README.md` e `Icarus.md` documentan los límites actuales del PID (p. ej. `gimbal_stuck` 18.0%), pero no bugs o regresiones concretas durante el desarrollo. Preguntarle a Santino 1–2 historias reales de física/WASM/PID. |
| **AlertAR** | *Qué salió mal y cómo lo arreglé* | El README y `docs/estado.md` registran pruebas y pendientes de hardware físico, sin incidentes específicos de desarrollo. Preguntarle a Santino qué falló en firmware, cola LittleFS o red y cómo lo resolvió. |

## 4. Fuentes de los números publicados

- **UCA MCP:** 30 herramientas, 3 plataformas, timeout 45 s en diálogo nativo, límite 25 MB descarga / 60 MB descompresión (`github.com/santinohicke/UCA-MCP` README).
- **Icarus:** ~125 KB `.wasm`, 6 niveles, 500 episodios por escenario, IC Wilson 95%, tasas de éxito por escenario/falla, 0.7 µs por decisión y precisión `1e-9` (`github.com/santinohicke/icarus` README, `Icarus.md` y `results/pid.md`).
- **Tex AI:** 14 manuales, 85 fragmentos (mediana 430 caracteres), evaluación del 2026-11-12 sobre 198 preguntas con respuesta + 12 sin respuesta, Recall@5 57.6% → 94.9%, Recall@1 87.9%, MRR@10 0.911, nDCG@10 0.923, RRF 73.2% vs embeddings 85.9%, similitud coseno 0.66 vs 0.74, rate limit 5/min y 12/min (`github.com/santinohicke/tex-ai` README, `docs/RAG.md` y `docs/EVALUATION.md`).
- **AlertAR:** 9 estados, 2.700 combinaciones de lógica, 48 pruebas de backend, prueba de carga de noviembre 2026 sobre 252.000 eventos (20 paneles, 10 ESP32, 60 s, 0 rechazos) y exportación de 84.000 eventos (19 MB) en ~3 s (`github.com/santinohicke/alertar` README y `docs/estado.md`).
- **Homelab:** procesador Intel ~16W–22W (~92% de ahorro estimado), retención de backups de 14 días, recuperación < 5 min, generación de CV 26–82 s → ~12 s y PDFs de 90–125 KB (`github.com/santinohicke/homelab-infrastructure` y `homelab-dashboard` READMEs).
- **Novate:** 3% comisión de plataforma, 65 tests con LiteSVM, límites de subida R2/KV (5 min firma, 1 MB, 5/h wallet, 20/día IP, 10.000/mes, 1 GB total) y 2.º puesto en Argentina en la Dev3pack Global Hackathon 2026 (`github.com/santinohicke/novate` README, `SECURITY.md` y brief §6–§7).
- **Cambridge C1 Advanced:** examen 2023-11-29 en Buenos Aires, Grade B, puntaje 196 (`Desktop/Portfolio/C1_Advanced.pdf`).

## Ajustes del orquestador tras la revisión (2026-12-02)
- Homelab: se quitó «Filtros ignorados en la búsqueda de LinkedIn» (sin fuente en los README públicos) y la versión de Ubuntu quedó como en el README (22.04 / 24.04).
- Cambridge C1: se omitieron la nota (Grade B) y el puntaje (196) hasta que Santino confirme si los quiere publicar.
