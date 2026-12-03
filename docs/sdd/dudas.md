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
10. **Nombre del hero en Space Grotesk 700** (la fuente de títulos de la variante E), no en mono. La física de las letras anda igual.
11. **En modo oscuro, el texto y los links usan `#8da7ff`** (el mismo azul, más claro): `#1E40AF` sobre fondo oscuro no pasa el contraste AA. Los botones siguen en `#1E40AF` con texto blanco.
12. **Homelab sin imagen:** su tarjeta muestra título y stack en composición tipográfica hasta que mandes una captura del dashboard o una foto del server.
13. **Logros como lista con fechas**, no tarjetas (brief §7 permitía las dos; evita otra grilla igual a la de proyectos).
14. **Tu rol en AlertAR y en Novate sigue vacío** (las tarjetas dicen «En equipo»). Mandame una o dos líneas de qué hiciste en cada uno.
15. **Fecha exacta del taller de SDD/IDD:** figura «noviembre 2026».
16. **El render 3D de AlertAR es tu presentación incrustada** (`alertar-presentacion.pages.dev` en un iframe que carga recién al tocar «Ver el render 3D»), no un port del túnel: así se ve exactamente lo que hiciste y no suma peso a la página.
17. **El ESP32 quedó con USB micro-B** (como el de AlertAR: no había modelo USB-C de KiCad a mano) y le oscurecí la antena azul del módulo.
18. **«Documentación»** es «cómo está hecho este sitio» (stack, hero con Icarus en WASM, SDD con agentes, llms.txt). Si con «documentación» querías otra cosa, decime.
19. **No usé `charla.png` ni `times-square.png`** (no sumaban a ninguna página sin explicar contexto que no tengo).
20. **Deploy automático:** el workflow `Deploy` falla en cada push a `main` hasta que cargues los 2 secrets (a propósito). Mientras tanto, el deploy lo hice yo con tu sesión local de Wrangler.

## Cómo está online
- https://santinohicke.pages.dev (es) y https://santinohicke.pages.dev/en/ (en), verificado con curl y con un navegador headless el 2026-12-02: todas las páginas en 200, `/no-existe/` en 404, JSON-LD `Person`, robots, sitemap y llms.txt en 200, sin errores de consola, hero vivo, ESP32 3D y el iframe de AlertAR andando con la CSP de producción.

## Correcciones del 2026-12-02 (segunda ronda)

21. **Título «Trayectoria»** (en inglés «Track record») en lugar de «Logros», porque la sección mezcla un premio, un taller y una certificación. El ancla sigue siendo `#logros` para no romper links.
22. **Certificado C1 publicado como imagen**, blanqueado. Tapé el número de verificación, el de certificado, la referencia del centro y el número de serie: con el nombre alcanzan para hacerse pasar por vos ante Cambridge. Las notas por sección quedan visibles en la imagen.
23. **Foto del taller:** usé la diapositiva de Spec-Kit, la única imagen que seguro es del taller. No usé `charla.png` porque no sé si es el taller.
24. **Footer:** saqué los conectores con redes, que ya están en Contacto. Quedó una placa fina con tu nombre, los links internos y el ©.

## Correcciones del 2026-12-02 (tercera ronda)

25. **CV:** reemplacé los PDF de `/cv` y `/en/cv` por los de `Portfolio/Generico`, sin el teléfono; el resto del encabezado queda igual y con links. **Ojo:** los CV anteriores (con teléfono, el mail de la UCA y la URL vieja de LinkedIn) siguen en el historial de git del repo público (commit `5b80e26`). Borrarlos de ahí exige reescribir el historial con force-push; no lo hice sin tu OK.
26. **Certificado de Casa do Brasil:** lo enderecé y lo limpié, y borré la línea «DNI / Pasaporte» con el número. «Aprobó el nivel 4, Intermediário II» quedó centrado en su lugar.
27. **Crédito de KiCad:** lo saqué de la tarjeta del ESP32, pero sigue en `/uses` («Créditos de modelos 3D»), porque la licencia CC-BY-SA 4.0 obliga a citar la fuente en algún lado.
28. **Áreas que exploro:** agregué «Backend y bases de datos», «Nube y CI/CD» y «Desarrollo web y frontend», con lo que figura en tu CV (PostgreSQL, MySQL, SQLite, AWS, GitHub Actions, Tailwind, etc.).
29. **La «R» que se caía:** el chorro del motor en el aterrizaje automático la despertaba. Ahora solo en el primer aterrizaje automático al cargar la página el chorro no despierta letras quietas; después (con el control, o tras «Reordenar») el «viento» las desacomoda como antes. Si el cohete toca una letra, cae siempre.
30. **Aterrizaje después de «Soltar»:** se daba por posado a 5 cm del piso, se enderezaba de golpe y, si bajaba rápido, atravesaba el piso y lo subía de un salto. Ahora toca cuando las patas llegan al piso (aunque sea brusco), llega derecho porque deja de inclinarse en los últimos metros, y el último cuadro sale de la posición real, sin salto.
31. **Indexación:** Bing (y Yandex, Seznam, Naver) vía IndexNow, con la clave en `public/b2f68eb320c031dc9f11136f6cd2430b.txt`. Para Google hace falta tu cuenta: ver «Qué falta» en la respuesta del chat.
32. **Aterrizaje "imantado" (segunda vuelta, con tu video):** el cohete tocaba inclinado (con una flecha apretada llegaba yendo de costado a ~8 m/s) y se enderezaba en un solo cuadro. Ahora frena de costado bastante antes de llegar, toca casi derecho, y si igual toca inclinado cae sobre la pata que apoyó hasta quedar derecho, sin saltos.
33. **Llama después de aterrizar:** posado, el motor se dibuja apagado.
34. **Barra:** ocupa siempre el ancho del contenido (no se angosta al formar la burbuja) y los links van a la izquierda, junto al logo.
