# Skill: planck (santinohicke.com)

Fuente: https://piqnt.com/planck.js/docs · README y `dist/planck.d.ts` de `node_modules/planck`, leídos y probados el 2026-12-01. Cubre: `planck` 1.5.1 (reemplaza a `@dimforge/rapier2d-compat`, que pesaba 1,22 MiB gzip contra 45 KiB de planck; ver `medicion.md`).

## Mundo y cuerpos
```ts
const planck = await import("planck");                       // chunk aparte (~46 KB gzip), en paralelo al WASM de Icarus
const world = new planck.World({ gravity: new planck.Vec2(0, -7) }); // y hacia arriba, metros
const fixed = world.createBody({ type: "static" });
fixed.createFixture({ shape: new planck.Box(hx, hy, new planck.Vec2(cx, cy), 0), friction: 0.8 }); // piso, paredes, plataforma
const body = world.createBody({ type: "dynamic", position: new planck.Vec2(x, y), linearDamping: 0.15 });
body.createFixture({ shape: new planck.Box(hx, hy), density: 1, friction: 0.7, restitution: 0.35 });
world.step(1 / 60, 8, 3);                                    // paso fijo, velocityIterations 8, positionIterations 3
body.getPosition(); body.getAngle();                         // ángulo antihorario positivo (y hacia arriba)
```
Todo es JS puro: sin `init`, sin `free()` (se descartan con `world.destroyBody(body)` o soltando el mundo) y funciona en Node, así que la física se prueba con Vitest sin navegador.

## Reglas del proyecto
- **Unidades:** 100 px = 1 m. La portada va en px con y hacia abajo: `worldY = (alto − py) / 100`. Gravedad suave de 7 m/s². Las conversiones viven en `src/lib/hero/stageworld.ts`.
- **Letras = `<span>` del DOM** movidos con `transform` según `getPosition()`/`getAngle()`. El `<h1>` real queda para SEO y lectores de pantalla; los spans van con `aria-hidden`. El ángulo de CSS es horario: `−getAngle()`.
- **Cuerpos cinemáticos se mueven por velocidad, no por posición.** `setTransform` teletransporta y no empuja a nadie. Para que un cuerpo cinemático (letra arrastrada, letra que vuelve con el resorte, cohete) empuje a los dinámicos: `setLinearVelocity((destino − posición) / dt)` y `setAngularVelocity(wrap(Δángulo) / dt)` antes de cada `world.step`.
- **Cinemático ↔ cinemático y cinemático ↔ estático no generan contacto.** Las letras en su lugar son cinemáticas (para que no caigan): si algo las toca hay que despertarlas a mano. `planck.testOverlap(shapeA, 0, shapeB, 0, xfA, xfB)` hace la prueba exacta entre dos fixtures; el cohete la usa contra las letras en su lugar y las pasa a `setType("dynamic")`.
- Los cuerpos dinámicos no atraviesan cuerpos cinemáticos ni estáticos (el TOI es automático; `bullet` solo hace falta contra otros dinámicos).
- **Arrastrar:** al agarrar, `setType("kinematic")` y velocidad hacia el puntero. Al soltar, `setType("dynamic")` + `setLinearVelocity` con el promedio de la velocidad del puntero de los últimos ~100 ms (tope propio de 30 m/s; planck ya recorta a 2 m por paso, o sea 120 m/s).
- **Escape del cohete:** por cada letra dentro del cono, `body.applyLinearImpulse(Vec2(masa·Δvx, masa·Δvy), body.getWorldCenter(), true)`. Masa 2D = densidad 1 × área (los cinemáticos reportan masa 0: guardarla aparte). Acoplamiento de una sola vía: nada vuelve a Icarus.
- **Cuerpo del cohete** (`src/lib/hero/rocketbody.ts`): un cuerpo `kinematic` con origen en la tobera y fixtures fijos (caja del cuerpo + dos patas finas como polígonos de 3 px). Cada paso toma la pose de Icarus (px de pantalla, `theta` antihorario = ángulo de planck). Las letras no lo afectan: un cinemático ignora las fuerzas.
- **Reordenar:** las letras pasan a cinemáticas y vuelven a su lugar con un resorte (velocidad calculada por paso) y al llegar se fijan con `setTransform` exacto.
- Pausar `step` cuando la portada sale de pantalla (IntersectionObserver). Con `prefers-reduced-motion` no se crea el mundo.
- Medido: ver `docs/sdd/changes/prototipo-hero/medicion.md` (peso y fps).
