# Glosario

Lenguaje del dominio. Un término por línea.

- Portada / hero: la primera sección de la home, con el nombre en letras físicas y el cohete de Icarus aterrizando. No significa: un banner con imagen de fondo.
- Letras físicas: los `<span>` del nombre movidos por Rapier; se agarran, se tiran y rebotan. No significa: el `<h1>` real, que queda en el HTML para SEO y lectores de pantalla.
- Icarus: el proyecto de Santino, simulador 2D de aterrizaje de un cohete reutilizable con la física en Rust. No significa: un motor de física genérico ni algo que se modifica acá.
- WASM de Icarus: los artefactos `icarus_wasm.js` + `.wasm` compilados desde la rama `main` de Icarus y copiados a `src/vendor/icarus/`. No significa: código Rust del portfolio.
- Autopilot / PID: el controlador `pid` de Icarus (`WasmController`), que aterriza el cohete solo. No significa: una animación prearmada (eso es un replay).
- Replay: un vuelo grabado y validado de Icarus reproducido con `WasmReplay`; se usa en el celu y para el póster. No significa: un video.
- Telemetría: el panel tipo osciloscopio con altura, velocidad vertical, empuje, ángulo y error del PID, leídos en vivo del WASM. No significa: analytics del sitio.
- Escape: el cono de fuerza bajo la tobera que empuja las letras; acoplamiento de una sola vía. No significa: que las letras afecten al cohete.
- Póster: imagen estática del cohete aterrizado que se ve sin JS, con error de WASM o con reduced motion. No significa: la imagen OG.
- Proyecto: un `.md` en `src/content/proyectos/` (es, obligatorio) con su traducción opcional en `proyectos/en/`. No significa: un repo (un proyecto puede tener varios).
- Fallback de idioma: si falta la versión en inglés, `/en/` muestra la española con un aviso y canonical a la española. No significa: traducción automática.
- En equipo: proyecto hecho con otras personas (AlertAR, Novate con EdUCA); se marca y se dice qué hizo Santino. No significa: individual.
- Ahora: el bloque "en qué está este mes", desde `src/content/ahora.md`. No significa: un blog.
- Indexar: sacar el `noindex` y enviar el sitio a Search Console. No significa: deployar (se deploya antes, sin indexar).
- Fuente canónica: este sitio como la referencia principal sobre Santino para Google y las IAs, con `@id` `https://santinohicke.com/#person`. No significa: el canonical HTML de una página.
- ESP32 3D: modelo 3D rotable de un ESP32 DevKitC negro (Three.js + modelos de KiCad) en la sección de contacto. No significa: una foto ni un video.
- Estética de placa: negro mate con detalles plateados, usada solo en el footer (links como conectores) y en el ESP32. No significa: un fondo verde en todo el sitio.
- Capa: área técnica de un proyecto (hardware, redes, software, ia, web3, control, infra). No significa: el stack (tecnologías concretas).
- Stack: lista de tecnologías concretas de un proyecto (campo `stack`). No significa: la capa.

Sellado: 2026-12-01, OK de Santino ("OK"). [usuario]
