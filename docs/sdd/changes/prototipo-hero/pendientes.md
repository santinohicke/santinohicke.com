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

Mejoras no bloqueantes de la iteración 2 (code-review-T2.md), para `hero-integracion`:
- Cota inferior de velocidad en el toque virtual (`stage.ts` `stepRocket`).
- Test del límite `MAX_LAUNCH_TICKS` en `launch`.
- Las otras 2 mejoras listadas en code-review-T2.md.
- S/↓ sin acción; redimensionar en vuelo manual vuelve al autopilot (a confirmar con Santino).
