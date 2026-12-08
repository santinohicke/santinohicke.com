---
# traducción fiel de ../icarus.md (sin datos nuevos)
linea: "Reusable rocket landing simulator, with the physics written once in Rust."
rol: ""
alt: "Placeholder image for Icarus: 2D reusable rocket landing simulator"
---

## The problem

To compare classical controllers against a reinforcement learning agent landing a reusable first stage, the physics the agent runs while training in Python has to match exactly the physics running in the browser. Duplicating the integrator in Python and TypeScript breaks that equivalence.

## How it works

The physics and the controllers are written once in Rust (`icarus-core`) and compiled to Python (`icarus-py` via PyO3) and to WebAssembly (`icarus-wasm`, ~125 KB of `.wasm`) for the web app in TypeScript and Canvas.

- **Realistic dynamics:** RK4 integrator with variable mass and inertia, an engine with gimbal (±7°, 0.1 s delay and a 20°/s turn limit), 40% minimum throttle, limited ignitions, cold-gas RCS (100 kN·m), aerodynamic drag depending on altitude and angle of attack, and wind with a mean, Ornstein–Uhlenbeck turbulence and 1-cosine gusts.
- **Vehicles and campaign:** `easy` configuration (it can hover, 3 ignitions) and `realistic` (minimum TWR > 1, 1 ignition: it demands a hoverslam and adds 50 ms of sensor delay), spread across 6 levels (`training`, `easy`, `crosswind`, `realistic`, `storm`, `engine_out`).
- **Classical autopilot and replays:** cascaded PID controller with a complementary filter, a disturbance observer and an ignition trigger for the hoverslam; flights are shared as a deterministic replay in the URL hash (`#replay=...`).
- **Next step:** a PPO agent trained on the vectorized environment in Rust.

## Technical decisions

- **Bit-for-bit determinism on `x86_64`, `arm64` and `wasm32`:** every transcendental function goes through a version-pinned `libm` (with `clippy.toml` forbidding the `std` versions and `mul_add`), a fixed 60 Hz step, discrete events between RK4 steps and an `xoshiro256++` RNG with independent streams for wind, noise and failures. Verified in CI against golden trajectories (`parity/`).
- **Uniform action quantization:** both human input and the controllers are quantized to 255 levels per axis before entering the simulator to guarantee exact replays.
- **Honest classical baseline:** the `pid` controller sees only sensors with noise and delay (like a real flight computer) and is evaluated with failure batteries using 95% Wilson confidence intervals.

## Results

Evaluation of the `pid` autopilot (`results/pid.md`, 500 episodes per scenario on seeds 0–499, 95% Wilson CI):

- **Nominal levels:** `training` 100.0%, `easy` 100.0%, `crosswind` 93.6%, `realistic` 97.0%, `storm` 75.0%, `engine_out` 73.6%.
- **`realistic` battery with failures:** 94.8% with thrust loss (`thrust_loss`), 64.2% with strong gusts (`strong_gusts`), 18.0% with a stuck gimbal (`gimbal_stuck`) and 15.0% out of distribution (`out_of_distribution`).
- **Inference speed:** 0.7 µs on average per decision in native (single thread).
- **Numerical correctness:** fourth-order convergence verified and agreement with analytical solutions down to `1e-9`.

## FAQ

### How do you share the same Rust physics between Python training and the browser?

Icarus, Santino Hickethier's reusable-rocket landing simulator, writes the physics once in Rust (`icarus-core`) and compiles it to Python with PyO3 (`icarus-py`) and to WebAssembly (`icarus-wasm`, ~125 KB). To keep both builds bit-identical on `x86_64`, `arm64` and `wasm32`, transcendental functions go through a version-pinned `libm`, the step is fixed at 60 Hz, the RNG is `xoshiro256++` and CI checks against golden trajectories. You can play it at [icarus-ai.pages.dev](https://icarus-ai.pages.dev) and the code is on [GitHub](https://github.com/santinohicke/icarus).
