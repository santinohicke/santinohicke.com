# Skill: icarus-wasm (santinohicke.com)

Fuente: repo local `C:\Users\santi\Desktop\Icarus`, rama `main` (commit 3f44fa7, 2026-11-24): `crates/icarus-wasm/src/lib.rs` y `web/src/sim.ts`. Leído el 2026-12-01. Cubre: la API del WASM de Icarus en ese commit.

## Traerlo al portfolio
- `scripts/sync-icarus.mjs` compila desde `../Icarus` **en la rama `main`** (la rama de trabajo local suele ser `stage-4-agent`: usar un `git worktree` temporal de `main`, no cambiar la rama del usuario). Comando de build (de `web/package.json`):
  `cargo build -p icarus-wasm --release --target wasm32-unknown-unknown && wasm-bindgen --target web --out-dir <salida> ../target/wasm32-unknown-unknown/release/icarus_wasm.wasm`
- Copiar `icarus_wasm.js`, `icarus_wasm_bg.wasm` (y los `.d.ts`) a `src/vendor/icarus/` + un `VERSION` con el commit de origen. Se commitean: el CI no necesita Rust.
- Reusar la idea de `web/src/sim.ts` (wrapper tipado): resolver índices de telemetría por nombre con `telemetryFields()`, nunca por posición fija.

## API (exportada por wasm-bindgen)
- `init()` (default export) carga el módulo. Funciones: `telemetryFields()`, `vehicleInfoFields()`, `outcomeName(code)`, `physicsVersion()`.
- `new WasmSim(config, seed: bigint)`: configs `training | easy | crosswind | realistic | storm | engine_out`.
  - `step(throttle, gimbal, rcs) → outcome` con entradas cuantizadas `0..=254` (127 = neutro). Devuelve 0 mientras vuela.
  - `telemetry() → Float64Array` (indexar con `telemetryFields()`: `time, x, y, vx, vy, theta, omega, thrust, thrust_fraction, gimbal, propellant, engine_on, outcome, score, …`).
  - `vehicleInfo()` (indexar con `vehicleInfoFields()`: `length, diameter, leg_half_span, pad_half_width, dt, max_ticks, …`).
  - `outcome()`, `outcomeName()`, `score()`, `tick()`, `seed()`, `replay() → string`, `injectGust(amp, dur)`, `injectThrustLoss(f)`, `injectGimbalStuck(angle)`.
- `new WasmController("pid", config)`: `act(sim) → [throttle, gimbal, rcs]`, **una vez por tick, antes de `sim.step`**. `reset()` para un episodio nuevo.
- `new WasmReplay(encoded)`: `step() → bool`, `isDone()`, `telemetry()`, `vehicleInfo()`, `lastInput()`, `totalTicks()`, `config()`, `seed()`. Sirve para el celu (reproduce un aterrizaje grabado) y para el póster.
- Liberar memoria con `.free()` al descartar sims, controllers y replays.

## Reglas del proyecto
- **No se toca la física de Icarus.** El paso es fijo (`dt` de `vehicleInfo`): acumular tiempo real y hacer N ticks por frame.
- Escala fija metros → píxeles para que el cohete mida ~30% del alto de la portada. Coordenadas de Icarus en metros con y hacia arriba.
- Loop de la portada: autopilot `pid` aterriza; ~4 s después, se reinicia con otra semilla. "Tomar el control" (solo desktop) reemplaza `act()` por flechas/WASD.
- Telemetría del panel: altura, velocidad vertical, empuje, ángulo y error del PID, en JetBrains Mono.
