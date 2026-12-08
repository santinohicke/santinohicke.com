---
# fuente: brief §6, github.com/santinohicke/tex-ai README, docs/RAG.md y docs/EVALUATION.md (medición 2026-11-12, último push 2026-11-26)
titulo: "Tex AI"
linea: "Asistente RAG de normativa financiera que cita cada dato y no inventa."
orden: 3
fecha: "2026-11"
estado: activo
equipo: false
rol: ""
capas: [ia, software, infra]
stack: [Next.js, Claude API, RAG, Docker, Tailscale]
lenguajes: [TypeScript, Python]
links:
  demo: "https://tex-ai-app.pages.dev"
  codigo: "https://github.com/santinohicke/tex-ai"
  video: ""
  otros:
    - etiqueta: "Pipeline RAG"
      etiqueta_en: "RAG pipeline"
      url: "https://github.com/santinohicke/tex-ai/blob/main/docs/RAG.md"
    - etiqueta: "Evaluación"
      etiqueta_en: "Evaluation"
      url: "https://github.com/santinohicke/tex-ai/blob/main/docs/EVALUATION.md"
media:
  imagen: ../../assets/proyectos/tex-ai/cover.jpg
  alt: "Imagen de arranque de Tex AI: asistente RAG de normativa financiera con citas verificables"
  marco: navegador
schema: WebApplication
---

## El problema

En mesas de dinero, ALyCs y áreas de compliance en Argentina (CNV, UIF, BCRA, BYMA, Matba Rofex), los manuales operativos están dispersos y un modelo genérico tiende a inventar plazos de liquidación, parking o umbrales cuando le falta contexto, sin citas auditables.

## Cómo funciona

Tex AI indexa 14 manuales operativos (85 fragmentos estructurales) y responde únicamente con lo que figura en ellos, mostrando citas clickeables `[n]` o declarando que el dato no está en los manuales. Corre en Docker dentro del homelab detrás de un proxy en Cloudflare Pages y Tailscale Funnel.

1. **Reescritura:** Claude Haiku convierte repreguntas con historial en consultas autónomas.
2. **Recuperación híbrida:** BM25 en español (con stemming y siglas del dominio) combinado con embeddings `voyage-3.5` (1024 dimensiones) mediante fusión convexa (0.2 / 0.8).
3. **Reranking:** Claude Haiku puntúa de 0 a 3 los 12 mejores candidatos con salida JSON estructurada.
4. **Decisión de evidencia:** si ningún fragmento alcanza relevancia ≥ 2, responde que no hay información sin llamar al modelo generador.
5. **Generación y validación:** Claude Opus redacta con citas `[n]` en streaming y el backend valida que las citas existan, guardando la traza completa para el Inspector autenticado.

## Decisiones técnicas

- **RAG en vez de fine-tuning:** las regulaciones cambian y cada afirmación debe poder auditarse hasta un manual y sección; actualizar un documento es reemplazar un `.md` con caché de embeddings por hash.
- **Fragmentación estructural por encabezados (`##`/`###`):** indexa `Manual > Sección > Subsección` con mediana de 430 caracteres en lugar de cortar por tamaño fijo, evitando partir respuestas entre dos bloques.
- **Modo público sin gasto de API + sesiones HMAC-SHA256:** la demo pública resuelve 4 consultas frecuentes pre-generadas en el navegador; el chat libre, el historial y el Inspector requieren sesión firmada (`timingSafeEqual`) y rate limit (5 logins/min, 12 consultas/min).

## Qué salió mal

- **La búsqueda léxica sola fallaba con parafraseos:** el buscador casero anterior daba 57.6% de Recall@5 y apenas 8.2% en preguntas parafraseadas; BM25 solo también quedaba en 8.2% en parafraseos.
- **El RRF clásico (`k=60`) empeoró a los embeddings solos:** bajó el Recall@5 de 85.9% a 73.2% porque aplana la ventaja de los primeros candidatos densos. Un barrido de parámetros (`scripts/eval/sweep.ts`) llevó a la fusión convexa 0.2 / 0.8.
- **La similitud coseno no separaba preguntas sin respuesta:** la mediana de preguntas sin respuesta (0.66) se superponía con la de preguntas válidas (0.74), lo que obligó a sumar el reranking con Haiku antes de decidir si generar.

## Resultados

Evaluación reproducible (`npm run eval`, 12 de noviembre de 2026) sobre 198 preguntas con respuesta (85 directas, 85 parafraseadas, 28 repreguntas) y 12 sin respuesta:

- **Recall@5:** subió de **57.6%** (buscador anterior) a **94.9%** (pipeline completo), con **100.0%** en directas, **88.2%** en parafraseadas y **100.0%** en repreguntas.
- **Recall@1 / Recall@3 / MRR@10 / nDCG@10:** 87.9% / 93.9% / 0.911 / 0.923.
- **Control de alucinaciones:** 100.0% (12/12) de preguntas sin respuesta rechazadas correctamente y 5.6% de falso rechazo en preguntas con respuesta.

## Preguntas frecuentes

### ¿Cómo se arma un asistente de IA sobre normativa financiera argentina que no invente datos?

Tex AI, de Santino Hickethier, lo resuelve con RAG y una regla de evidencia: recupera fragmentos de 14 manuales operativos (CNV, UIF, BCRA, BYMA, Matba Rofex) con BM25 en español más embeddings, los puntúa con un reranker y, si ninguno alcanza relevancia 2 de 3, contesta que el dato no está en los manuales sin llamar al modelo generador. En la evaluación del 12 de noviembre de 2026 rechazó correctamente 12 de 12 preguntas sin respuesta y llegó a 94.9% de Recall@5; cada respuesta lleva citas `[n]` que el backend valida. La demo está en [tex-ai-app.pages.dev](https://tex-ai-app.pages.dev).
