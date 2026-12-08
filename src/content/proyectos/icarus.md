---
# fuente: brief §6, github.com/santinohicke/icarus README, Icarus.md y results/pid.md (creado 2026-11-24, último push 2026-11-30)
titulo: "Icarus"
linea: "Simulador de aterrizaje de un cohete reutilizable, con la física escrita una vez en Rust."
orden: 2
fecha: "2026-11"
estado: activo
equipo: false
rol: ""
capas: [software, control]
stack: [Rust, WebAssembly, Python, TypeScript]
lenguajes: [Rust, TypeScript, Python]
links:
  demo: "https://icarus-ai.pages.dev"
  codigo: "https://github.com/santinohicke/icarus"
  video: ""
  otros:
    - etiqueta: "Diseño y roadmap"
      etiqueta_en: "Design & roadmap"
      url: "https://github.com/santinohicke/icarus/blob/main/Icarus.md"
    - etiqueta: "Resultados del PID"
      etiqueta_en: "PID results"
      url: "https://github.com/santinohicke/icarus/blob/main/results/pid.md"
media:
  imagen: ../../assets/proyectos/icarus/cover.jpg
  alt: "Imagen de arranque de Icarus: simulador 2D de aterrizaje de cohete reutilizable"
  marco: navegador
schema: VideoGame
---

## El problema

Para comparar controladores clásicos contra un agente de aprendizaje por refuerzo en el aterrizaje de una primera etapa reutilizable, la física que corre el agente al entrenar en Python tiene que coincidir exactamente con la física que corre en el navegador. Duplicar el integrador en Python y TypeScript rompe esa equivalencia.

## Cómo funciona

La física y los controladores se escriben una sola vez en Rust (`icarus-core`) y se compilan a Python (`icarus-py` vía PyO3) y a WebAssembly (`icarus-wasm`, ~125 KB de `.wasm`) para la aplicación web en TypeScript y Canvas.

- **Dinámica realista:** integrador RK4 con masa e inercia variables, motor con gimbal (±7°, retardo de 0.1 s y límite de giro de 20°/s), throttle mínimo del 40%, encendidos limitados, RCS de gas frío (100 kN·m), arrastre aerodinámico según altitud y ángulo de ataque, y viento con media, turbulencia Ornstein–Uhlenbeck y ráfagas 1-coseno.
- **Vehículos y campaña:** configuración `easy` (puede flotar, 3 encendidos) y `realistic` (TWR mínimo > 1, 1 encendido: exige hoverslam y suma 50 ms de retardo en sensores), repartidos en 6 niveles (`training`, `easy`, `crosswind`, `realistic`, `storm`, `engine_out`).
- **Autopiloto clásico y replays:** controlador PID en cascada con filtro complementario, observador de perturbaciones y disparo de encendido para hoverslam; los vuelos se comparten como replay determinístico en el hash de la URL (`#replay=...`).
- **Próximo paso:** agente PPO entrenado sobre el entorno vectorizado en Rust.

## Decisiones técnicas

- **Determinismo bit a bit en `x86_64`, `arm64` y `wasm32`:** toda función trascendental pasa por `libm` fijado por versión (con `clippy.toml` prohibiendo versiones `std` y `mul_add`), paso fijo de 60 Hz, eventos discretos entre pasos RK4 y RNG `xoshiro256++` con flujos independientes para viento, ruido y fallas. Verificado en CI contra trayectorias doradas (`parity/`).
- **Cuantización uniforme de acciones:** tanto la entrada humana como los controladores se cuantizan a 255 niveles por eje antes de entrar al simulador para garantizar replays exactos.
- **Base clásica honesta:** el controlador `pid` ve únicamente sensores con ruido y retardo (como una computadora de vuelo real) y se evalúa por baterías de fallas con intervalos de confianza de Wilson al 95%.

## Resultados

Evaluación del autopiloto `pid` (`results/pid.md`, 500 episodios por escenario en semillas 0–499, IC Wilson al 95%):

- **Niveles nominales:** `training` 100.0%, `easy` 100.0%, `crosswind` 93.6%, `realistic` 97.0%, `storm` 75.0%, `engine_out` 73.6%.
- **Batería `realistic` con fallas:** 94.8% ante pérdida de empuje (`thrust_loss`), 64.2% con ráfagas fuertes (`strong_gusts`), 18.0% con gimbal trabado (`gimbal_stuck`) y 15.0% fuera de distribución (`out_of_distribution`).
- **Velocidad de inferencia:** 0.7 µs promedio por decisión en nativo (un hilo).
- **Corrección numérica:** convergencia de cuarto orden verificada y coincidencia con soluciones analíticas hasta `1e-9`.

## Preguntas frecuentes

### ¿Cómo se comparte la misma física en Rust entre el entrenamiento en Python y el navegador?

Icarus, el simulador de aterrizaje de cohetes reutilizables de Santino Hickethier, escribe la física una sola vez en Rust (`icarus-core`) y la compila a Python con PyO3 (`icarus-py`) y a WebAssembly (`icarus-wasm`, ~125 KB). Para que las dos builds den resultados idénticos bit a bit en `x86_64`, `arm64` y `wasm32`, las funciones trascendentales pasan por `libm` fijado por versión, el paso es fijo a 60 Hz, el RNG es `xoshiro256++` y CI compara contra trayectorias doradas. Se puede jugar en [icarus-ai.pages.dev](https://icarus-ai.pages.dev) y el código está en [GitHub](https://github.com/santinohicke/icarus).
