# Dudas: decisiones que tomé sin vos y conviene que leas

Santino delegó todas las decisiones el 2026-12-02 («andá por la recomendada siempre»). Acá están las dudosas, de la más importante a la menos. Cada una se puede revertir.

1. **El sitio queda indexable en `santinohicke.pages.dev`.** La constitution pedía no indexar hasta tu OK; lo tomé como dado al delegar todo. Canonical, sitemap y `@id` apuntan a `https://santinohicke.pages.dev` (variable `SITE_URL`). Cuando compres el `.com`: cambiar `SITE_URL`, redirigir `*.pages.dev` → `.com` con Bulk Redirect (brief §3) y Google migra solo. Alternativa: volver a `noindex` hasta tener el dominio.
2. **Acento azul cobalto (variante E) en vez del naranja del brief.** Lo elegiste vos; lo anoto porque cambia brief §10 y la constitution habla de «acento cálido». La llama del cohete sigue naranja.
3. **Mono = IBM Plex Mono (la de la variante E) en todo el sitio, incluida la telemetría del hero**, en vez de JetBrains Mono (la de Icarus) que proponía el brief.
4. **Autopilot a 1,25×** (lo confirmaste) y el cohete arranca medio recortado por arriba.
5. **Cambridge C1: «puntaje 196 de 210 (Grade B)».** No puse «muy buena» porque el tono del sitio evita adjetivos; el número habla solo.
6. **Despliegue con tu sesión local de Wrangler** (ya estabas logueado con permiso de Pages). El workflow de GitHub Actions para deploy automático **va a fallar hasta que cargues los secrets** `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en el repo (a propósito: la lección de Icarus).
7. **Cloudflare Pages «clásico».** Wrangler 4.170 ahora manda los proyectos nuevos de Pages a Workers («Pages, now part of Workers»). Para tener `santinohicke.pages.dev` como pediste, creé el proyecto en Pages clásico (`--force`, una sola vez). Si algún día Cloudflare deja de soportar Pages clásico, migrar un sitio estático a Workers es poco trabajo (stack.md ya lo anotaba).
8. **CV publicado:** uso `CV_Santino_Hickethier.pdf` (es) y `CV_Santino_Hickethier_EN.pdf` (en) de `Desktop/Portfolio/`, los nombres que da el brief, sin versiones por empresa. Revisá que sean los vigentes y que no tengan datos que no quieras públicos (teléfono, dirección).
9. **Fotos:** usé solo las que suman (ver qué quedó en «Sobre mí», logros, Novate y «Uses»). No usé el banner de X porque es una foto de stock (Shutterstock) y no sé si tenés licencia para publicarla. En la foto de la charla no afirmo quién expone. No pude leer los posts de LinkedIn/Instagram del taller (piden login), así que el taller usa solo lo que dice el brief.
