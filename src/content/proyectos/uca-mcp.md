---
# fuente: brief §6 y github.com/santinohicke/UCA-MCP README (creado 2026-10-27, último push 2026-11-01; 30 herramientas, 3 plataformas, timeout 45 s, límite descarga 25 MB / descompresión 60 MB)
titulo: "UCA MCP"
linea: "Conecta tu IA con EVA, SIU Guaraní y el Campus de la UCA."
orden: 1
fecha: "2026-11"
estado: activo
equipo: false
rol: ""
capas: [software, ia]
stack: [TypeScript, MCP, Node.js]
lenguajes: [TypeScript, JavaScript]
links:
  demo: "https://ucamcp.com"
  codigo: "https://github.com/santinohicke/UCA-MCP"
  video: ""
  otros:
    - etiqueta: "Documentación"
      etiqueta_en: "Docs"
      url: "https://ucamcp.com/docs/introduccion"
    - etiqueta: "Paquete npm"
      etiqueta_en: "npm package"
      url: "https://www.npmjs.com/package/uca-mcp"
media:
  imagen: ../../assets/proyectos/uca-mcp/cover.jpg
  alt: "Imagen de arranque de UCA MCP: servidor Model Context Protocol para EVA, SIU Guaraní y Campus de la UCA"
  marco: navegador
schema: SoftwareSourceCode
---

## El problema

En la UCA, entregas, fechas de parciales, faltas, correlativas e inscripciones a exámenes están repartidos entre EVA, SIU Guaraní y Campus Autogestión, con login vía Entra ID y 2FA. Consultar o cruzar esa información desde un asistente de IA obliga a copiar todo a mano.

## Cómo funciona

UCA MCP es un servidor Model Context Protocol (MCP) abierto bajo licencia MIT que corre 100% local por transporte STDIO, sin servidor intermedio. Conecta Claude Desktop, Cursor, VS Code, ChatGPT Desktop, Gemini y otros clientes compatibles con EVA (`eva.uca.edu.ar`), SIU Guaraní (`guarani.uca.edu.ar`) y Campus Autogestión (`autogestion.uca.edu.ar`).

- **30 herramientas MCP** de lectura y mutación: resumen semanal en paralelo, materias, cronogramas, foros, descarga y lectura de archivos, grafo de correlativas, mesas disponibles, constancias e inscripción a exámenes.
- **Instalación directa:** paquete `.mcpb` para arrastrar a Claude Desktop sin usar terminal, o instalación global por npm (`uca-mcp`) para el resto de los clientes.
- Proyecto independiente para estudiantes, sin vínculo oficial ni aval de la UCA.

## Decisiones técnicas

- **Confirmación independiente del LLM en cada mutación:** subir borradores, responder foros, emitir constancias o inscribirse a exámenes nunca puede auto-aprobarse por el modelo ni por inyecciones de prompt. Primero intenta usar el formulario MCP Elicitation del cliente; si el cliente no lo soporta, abre una ventana modal nativa del sistema operativo (`WScript.Shell.Popup` en Windows, `osascript` en macOS, `zenity`/`kdialog`/`yad` en Linux) con botón Cancelar por defecto y cierre por timeout a los 45 s (fail-closed).
- **Credenciales en el llavero del sistema operativo:** las claves maestras pasan por `stdin` (sin aparecer en `argv` ni en `ps`) hacia Windows DPAPI, macOS Keychain o Linux Secret Service; las cookies de Entra ID quedan en el perfil persistente del navegador cifrado por el sistema.
- **Blindaje de `stdout` (`src/silence-stdout.ts`):** redirige cualquier log o salida de procesos secundarios a `stderr` para no corromper la trama JSON-RPC del servidor MCP.
- **Defensas en lectura de archivos:** `eva_leer_archivo` restringe descargas a `https://eva.uca.edu.ar` (`/pluginfile.php` o `/mod/`), con límite de 25 MB en descarga y descompresión acotada a 60 MB con `fflate` contra zip-bombs, además de marcar el contenido de foros como no confiable.

## Resultados

- **30 herramientas MCP** publicadas en la v1 sobre **3 plataformas** institucionales (EVA, SIU Guaraní y Campus Autogestión).

## Preguntas frecuentes

### ¿Se puede conectar ChatGPT o Claude con el SIU Guaraní y el EVA de la UCA?

Sí: UCA MCP, de Santino Hickethier, es un servidor MCP no oficial que conecta Claude, ChatGPT, Cursor y otros clientes MCP con el EVA, el SIU Guaraní y el Campus Autogestión de la UCA. Con sus 30 herramientas la IA puede responder cuándo son los parciales, qué hay que entregar o qué materias habilita cada correlativa, y toda acción que escribe (por ejemplo, inscribirse a una mesa) pide confirmación antes. Está publicado en npm como `uca-mcp` y en el registro oficial de MCP como `io.github.santinohicke/uca-mcp`; la guía de instalación está en [ucamcp.com](https://ucamcp.com).
