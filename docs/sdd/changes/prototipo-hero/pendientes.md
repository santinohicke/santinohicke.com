# Pendientes: prototipo-hero

Mejoras no bloqueantes del verifier (code-review-T1.md), para `hero-integracion`:
- Limpiar el listener de `resize` en `mountPoster` y acotar `delta` en `endedMs` (`src/components/hero/stage.ts`).
- Alinear `line-height` del `<h1>` y las letras (`src/styles/hero.css`).
- Refrescar los colores del canvas de telemetría al cambiar el tema (`src/components/hero/telemetry.ts`).

Para el gate de Santino:
- Peso de Rapier (1,22 MB gzip): ¿cambiar a Matter.js?
- ¿Botón «Tomar el control» sí o no?
- Config `training` vs `easy`, fuerza del escape, posición de la plataforma.
- `touch-action` en celu sin probar; Lighthouse sin medir.
