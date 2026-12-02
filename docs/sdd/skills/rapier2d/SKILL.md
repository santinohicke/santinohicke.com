# Skill: rapier2d (santinohicke.com)

Fuente: https://rapier.rs/docs/user_guides/javascript/getting_started_js · https://rapier.rs/docs/user_guides/javascript/rigid_bodies, leídas el 2026-12-01. Cubre: `@dimforge/rapier2d-compat` 0.21.0.

## Init y mundo
```ts
import RAPIER from "@dimforge/rapier2d-compat"; // WASM embebido en base64: no hay .wasm aparte
await RAPIER.init();
const world = new RAPIER.World({ x: 0, y: -9.81 });   // el eje y de Rapier va hacia arriba; convertir a px con y invertida
world.createCollider(RAPIER.ColliderDesc.cuboid(anchoMedio, 0.1));                  // piso invisible
const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y));
world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2), body);                // una caja por letra
// loop con requestAnimationFrame y paso fijo: world.step(); const p = body.translation(); const a = body.rotation();
```

## Reglas del proyecto
- **Letras = `<span>` del DOM** movidos con `transform: translate(...) rotate(...)` según `translation()`/`rotation()`. El `<h1>` real queda para SEO y lectores de pantalla; los spans van con `aria-hidden`.
- **Arrastrar:** al agarrar, la letra pasa a `kinematicPositionBased` y se mueve con `setNextKinematicTranslation` (se aplica en el próximo `step`). Al soltar, vuelve a `dynamic` con `setLinvel` igual a la velocidad del puntero (promedio de los últimos frames), así "se tira". Alternativa: un joint hacia un cuerpo cinemático que sigue al puntero. Elegir en el prototipo por cómo se siente.
- **Escape del cohete:** por cada letra dentro del cono bajo la tobera, `body.applyImpulse({ x, y }, true)` proporcional al empuje y que decae con la distancia. Acoplamiento de una sola vía: nada vuelve a Icarus.
- **Reordenar:** las letras pasan a cinemáticas y vuelven a su lugar con un resorte (o una interpolación con easing) y después se duermen.
- Pausar `step` cuando la portada sale de pantalla (IntersectionObserver). Con `prefers-reduced-motion` no se crea el mundo.
- Medir el peso: el `-compat` trae el WASM en base64 (pesa más que el `.wasm` suelto). Si pesa demasiado, evaluar `@dimforge/rapier2d` con el `.wasm` aparte (y como última opción, Matter.js).
