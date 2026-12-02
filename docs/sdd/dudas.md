# Dudas: decisiones que tomé sin vos y conviene que leas

Santino delegó todas las decisiones el 2026-12-02 («andá por la recomendada siempre»). Acá están las dudosas, de la más importante a la menos. Cada una se puede revertir.

1. **El sitio queda indexable en `santinohicke.pages.dev`.** La constitution pedía no indexar hasta tu OK; lo tomé como dado al delegar todo. Canonical, sitemap y `@id` apuntan a `https://santinohicke.pages.dev` (variable `SITE_URL`). Cuando compres el `.com`: cambiar `SITE_URL`, redirigir `*.pages.dev` → `.com` con Bulk Redirect (brief §3) y Google migra solo. Alternativa: volver a `noindex` hasta tener el dominio.
2. **Acento azul cobalto (variante E) en vez del naranja del brief.** Lo elegiste vos; lo anoto porque cambia brief §10 y la constitution habla de «acento cálido». La llama del cohete sigue naranja.
3. **Mono = IBM Plex Mono (la de la variante E) en todo el sitio, incluida la telemetría del hero**, en vez de JetBrains Mono (la de Icarus) que proponía el brief.
4. **Autopilot a 1,25×** (lo confirmaste) y el cohete arranca medio recortado por arriba.
5. **Cambridge C1: «puntaje 196 de 210 (Grade B)».** No puse «muy buena» porque el tono del sitio evita adjetivos; el número habla solo.
6. **Despliegue con tu sesión local de Wrangler** (ya estabas logueado con permiso de Pages). El workflow de GitHub Actions para deploy automático **va a fallar hasta que cargues los secrets** `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en el repo (a propósito: la lección de Icarus).
