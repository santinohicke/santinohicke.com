---
# fuente: brief §6, github.com/santinohicke/alertar README y docs/estado.md (creado 2026-10-16, pruebas nov. 2026, último push 2026-11-26)
# rol en equipo pendiente de confirmación de Santino (marcado en docs/sdd/changes/contenido/faltantes.md)
titulo: "AlertAR"
linea: "Pasos bajo nivel inteligentes: un ESP32 detecta obstrucciones y agua y maneja un semáforo, aunque se corte Internet."
orden: 4
fecha: "2026-11"
estado: terminado
equipo: true
rol: ""
capas: [hardware, redes, software]
stack: [ESP32, FreeRTOS, C++, Flask, SQLite]
lenguajes: [C++, Python, JavaScript]
links:
  demo: "https://alertar.pages.dev"
  codigo: "https://github.com/santinohicke/alertar"
  video: ""
  otros:
    - etiqueta: "Presentación"
      etiqueta_en: "Presentation"
      url: "https://alertar-presentacion.pages.dev"
    - etiqueta: "Repo del equipo"
      etiqueta_en: "Team repo"
      url: "https://github.com/Agusttin-0/AlertAR"
media:
  imagen: ../../assets/proyectos/alertar/cover.jpg
  alt: "Imagen de arranque de AlertAR: monitoreo inteligente de pasos bajo nivel con ESP32 y panel web"
  marco: navegador
schema: SoftwareSourceCode
---

## El problema

Los pasos bajo nivel (túneles por debajo de las vías del tren) se anegan o quedan obstruidos y requieren señalización inmediata en el lugar junto con visibilidad centralizada, sin que un corte de red deje el semáforo fuera de servicio.

## Cómo funciona

Proyecto en equipo con arquitectura en tres tramos: nodo de campo (ESP32), backend central y panel web en vivo.

- **Firmware del ESP32 (`AlertAR-2/src/`):** mide obstrucciones en dos carriles con sensores ultrasónicos y nivel de agua, aplica histéresis y tiempos de confirmación para resolver uno de nueve estados locales, y controla un semáforo LED y una pantalla LCD.
- **Conectividad tolerante a fallos:** cada cambio de estado se convierte en evento, se persiste en una cola sobre LittleFS que sobrevive a reinicios y se envía por HTTPS con reintentos cuando vuelve la conexión.
- **Backend y panel (`backend/`):** API en Flask + SQLite desplegada con gunicorn y Tailscale Funnel que valida claves por dispositivo y evita duplicados; el panel web muestra estado en vivo, historial, estadísticas, exportación y mapa de CABA.

## Decisiones técnicas

- **Seguridad local autónoma:** la lógica de semáforo corre íntegramente en el ESP32 sin esperar respuesta del servidor, priorizando operación offline.
- **Simulación reproducible antes del hardware físico:** circuito y firmware validados en PlatformIO + Wokwi enviando eventos continuos al servidor real, con rama `demo` separada de `main` para presentaciones y control de secretos en CI (`scripts/verificar_secretos.sh`).

## Resultados

- **Firmware:** 2.700 combinaciones de la máquina de estados, cola y protocolo verificadas con pruebas en C++ (`tests/`).
- **Backend:** 48 pruebas de API, panel, autenticación, estadísticas, exportación y rate limits aprobadas (`backend/tests/`).
- **Prueba de carga (noviembre de 2026):** sobre 252.000 eventos almacenados, una simulación de 20 paneles y 10 ESP32 durante 60 s no tuvo rechazos; la exportación completa de un paso (84.000 eventos, 19 MB) tardó unos 3 s.
- **Pendiente de proyecto:** validación física de sensores, actuadores y alimentación en hardware real (`docs/estado.md`).

## Presentación 3D

<link rel="stylesheet" href="/alertar/embed.css" />
<div class="alertar-embed" data-alertar-embed data-alertar-state="poster" data-alertar-src="https://alertar-presentacion.pages.dev/" data-alertar-title="Presentación interactiva en 3D del hardware de AlertAR">
<div class="alertar-embed__stage" data-alertar-stage>
<img class="alertar-embed__poster" src="/alertar/poster.jpg" alt="Paso bajo nivel en CABA: póster de la presentación interactiva en 3D de AlertAR" width="800" height="600" loading="lazy" decoding="async" />
</div>
<div class="alertar-embed__bar">
<p class="alertar-embed__note">Presentación interactiva en Three.js con el despiece de hardware del módulo AlertAR (avanza con las flechas → y ←).</p>
<div class="alertar-embed__actions">
<button type="button" class="btn btn--primary" data-alertar-trigger>Ver el render 3D</button>
<a class="btn" href="https://alertar-presentacion.pages.dev/" target="_blank" rel="noopener">Abrir presentación aparte <span aria-hidden="true">↗</span></a>
</div>
</div>
</div>
<script type="module" src="/alertar/embed.js"></script>
