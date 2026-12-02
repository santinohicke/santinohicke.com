# Intent: hero-ajuste

Carril: 1. Fecha: 2026-12-02. Pedido de Santino tras ver el prototipo mergeado: «Que el cohete sea un poco más grande y aparezca más arriba, no ya aterrizando, que aparezca casi recortado fuera de pantalla, mitad y mitad». [usuario]

## Criterio de éxito
1. El cohete mide 40 % del alto de la portada (antes 30 %; `ROCKET_HEIGHT_FRACTION`).
2. En el primer frame en vivo, el vuelo automático arranca con el centro del cohete en el borde superior de la portada (mitad adentro, mitad recortada) y baja a posarse con el autopilot. Hecho a medias por el orquestador en este commit: `startAutopilotFlight(..., startAltitudeM)` + `entryAltitude()` en `stage.ts`. Reordenar reinicia igual.
3. El tiempo hasta posarse se mide y se documenta en `docs/sdd/changes/prototipo-hero/medicion.md` (reemplaza el objetivo de ≤ 8 s del criterio 19, que queda sin efecto por este pedido). Si pasa de 12 s, acelerar sin tocar la física de Icarus (por ejemplo arrancar con la velocidad de un episodio adelantado) y documentarlo.
4. Los tests e2e y unitarios se actualizan a este comportamiento (posado en un timeout acorde a lo medido; cohete visible y cortado por el borde en el primer frame). Pasan check, format:check, test, build y `CI=1 npm run test:e2e`; CI en verde.
