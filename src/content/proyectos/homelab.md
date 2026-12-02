---
# fuente: brief §6 y READMEs públicos de github.com/santinohicke/homelab-infrastructure y homelab-dashboard (oct–nov 2026)
# imagen faltante anotada en docs/sdd/changes/contenido/faltantes.md
titulo: "Homelab"
linea: "Mi servidor en casa: Docker, Linux e infraestructura como código. Ahí corren varios de mis proyectos."
orden: 5
fecha: "2026-11"
estado: activo
equipo: false
rol: ""
capas: [redes, infra]
stack: [Linux, Docker, Tailscale, React, Python]
lenguajes: [Python, JavaScript, Shell]
links:
  demo: ""
  codigo: "https://github.com/santinohicke/homelab-infrastructure"
  video: ""
  otros:
    - etiqueta: "Dashboard"
      etiqueta_en: "Dashboard"
      url: "https://github.com/santinohicke/homelab-dashboard"
media:
  marco: navegador
schema: SoftwareSourceCode
---

## El problema

Desplegar proyectos personales (Tex AI, backend de AlertAR), automatización del hogar y servicios privados 24/7 con aislamiento, backups verificables y acceso remoto seguro, sin pagar múltiples servicios cloud ni exponer puertos directos en el router.

## Cómo funciona

El proyecto se divide en dos repositorios públicos: la infraestructura declarativa (`homelab-infrastructure`) y una PWA de monitoreo y operaciones (`homelab-dashboard`).

- **Infraestructura (`homelab-infrastructure`):** servidor con Ubuntu Server 24.04 LTS y Docker Compose sobre red bridge aislada. Corre Nginx Proxy Manager (TLS 1.3), Vaultwarden, Home Assistant, Uptime Kuma, Portainer CE, Fail2ban y Pi-hole, con acceso remoto vía Tailscale y publicación con Tailscale Funnel detrás de proxies en Cloudflare Pages.
- **Dashboard (`homelab-dashboard`):** frontend en React 19 + Tailwind CSS v4 (Vite) sobre backend en Python stdlib. Incluye rack 3D interactivo de contenedores con logs en vivo y acciones vía Portainer API, monitoreo Uptime Kuma, desglose de SSD, estimador de consumo eléctrico en pesos argentinos, DropZone local entre PC e iPhone, radar autónomo de pasantías IT y radar de eventos tech presenciales en Buenos Aires.

## Decisiones técnicas

- **Backups 3-2-1 con checkpoints de SQLite:** scripts Bash diarios vía cron (03:00 AM) congelan bases SQLite (Vaultwarden, Home Assistant) con `.backup` antes de comprimir, generan `SHA256SUMS` contra degradación y mantienen retención de 14 días.
- **Generación de CV en 2 pasos (~12 s) en el dashboard:** la IA solo elige y ordena contenido real en JSON sobre una plantilla HTML fija renderizada con Edge Headless a PDF vectorial (90–125 KB), con fallback sin IA por coincidencia de tags.
- **Radar asíncrono sin timeouts 504:** el scraping multi-portal (`ThreadPoolExecutor`) y la evaluación con Gemini corren en hilos daemon (`HTTP 200` inmediato y polling del frontend) para evitar `proxy_read_timeout` en Nginx.

## Qué salió mal

- **Generación completa de HTML por LLM:** inicialmente el generador de CV le pedía el HTML entero al modelo, lo que demoraba 26–82 s y rompía el formato; pasarlo a selección JSON en 2 pasos bajó el tiempo a ~12 s y eliminó fallos de maquetación.
- **Falsos positivos en el visor de logs:** nombres de contenedores como `fail2ban` o líneas ICMP como `0 errors` disparaban alertas rojas hasta introducir un clasificador semántico por prioridad (`getLogLineClass`).
- **Filtros ignorados en la búsqueda de LinkedIn:** el buscador público ignoraba parámetros `f_JT` y `f_E`, por lo que hubo que validar títulos con límites de palabra para evitar falsos positivos como `Internal` o `International`.

## Resultados

- **Consumo energético:** procesador Intel de ~16W a 22W con ahorro estimado de ~92% frente a una PC de escritorio convencional.
- **Recuperación y retención:** backups diarios con rotación estricta de 14 días y recuperación guiada documentada en menos de 5 minutos (`./scripts/restore.sh`).
- **Generación de documentos:** CV vectorial A4 en ~12 s (90–125 KB) frente a 26–82 s del enfoque inicial.
