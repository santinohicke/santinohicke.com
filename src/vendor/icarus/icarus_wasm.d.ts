/* tslint:disable */
/* eslint-disable */

/**
 * A classical controller (autopilot) that flies a [`WasmSim`] through the
 * same quantized interface as a player. Its decisions are bit-identical to
 * the native and Python builds.
 */
export class WasmController {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Quantized commands `[throttle, gimbal, rcs]` for the sim's current tick.
     * Call exactly once per tick, before `sim.step`.
     */
    act(sim: WasmSim): Uint8Array;
    /**
     * A controller by name (`"pid"`) for a vehicle configuration.
     */
    constructor(controller: string, config: string);
    /**
     * Forgets the internal state, for a new episode.
     */
    reset(): void;
}

/**
 * Plays a replay back tick by tick.
 */
export class WasmReplay {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Vehicle configuration name.
     */
    config(): string;
    /**
     * `true` when every input has been played or the episode ended.
     */
    isDone(): boolean;
    /**
     * Quantized inputs `[throttle, gimbal, rcs]` of the last played tick
     * (neutral before the first one), for displaying the pilot's commands.
     */
    lastInput(): Uint8Array;
    /**
     * Decodes and validates a replay string.
     */
    constructor(encoded: string);
    /**
     * Outcome code (0 while running).
     */
    outcome(): number;
    /**
     * Score (0 unless landed).
     */
    score(): number;
    /**
     * Seed (`BigInt`).
     */
    seed(): bigint;
    /**
     * Advances one recorded tick. Returns `true` when the playback is over.
     */
    step(): boolean;
    /**
     * Every observable quantity; see [`telemetry_fields`].
     */
    telemetry(): Float64Array;
    /**
     * Ticks played so far.
     */
    tick(): number;
    /**
     * Number of recorded ticks.
     */
    totalTicks(): number;
    /**
     * Static vehicle and scenario values; see [`vehicle_info_fields`].
     */
    vehicleInfo(): Float64Array;
}

/**
 * A recorded, interactive simulation.
 */
export class WasmSim {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Jams the gimbal at `angle` radians (clamped to the gimbal range).
     */
    injectGimbalStuck(angle: number): boolean;
    /**
     * Adds a discrete gust.
     */
    injectGust(amplitude: number, duration: number): boolean;
    /**
     * Reduces max thrust to `factor` (clamped to `[0, 1]`).
     */
    injectThrustLoss(factor: number): boolean;
    /**
     * Starts a run. `config` is a configuration name (`"easy"`, `"storm"`, ...); `seed` is a
     * `BigInt` on the JS side.
     */
    constructor(config: string, seed: bigint);
    /**
     * Outcome name (empty while running).
     */
    outcomeName(): string;
    /**
     * Outcome code (0 while running).
     */
    outcome(): number;
    /**
     * The recorded run as a URL-safe replay string.
     */
    replay(): string;
    /**
     * Score (0 unless landed).
     */
    score(): number;
    /**
     * Seed of the run (`BigInt`).
     */
    seed(): bigint;
    /**
     * Advances one tick with quantized inputs (`0..=254`, 127 = neutral).
     * Returns the outcome code (0 while running).
     */
    step(throttle: number, gimbal: number, rcs: number): number;
    /**
     * Every observable quantity; see [`telemetry_fields`].
     */
    telemetry(): Float64Array;
    /**
     * Ticks simulated so far.
     */
    tick(): number;
    /**
     * Static vehicle and scenario values; see [`vehicle_info_fields`].
     */
    vehicleInfo(): Float64Array;
}

/**
 * Name of an outcome code (empty for 0 or unknown codes).
 */
export function outcomeName(code: number): string;

/**
 * Physics version of this build.
 */
export function physicsVersion(): number;

/**
 * Names of the telemetry values, in array order.
 */
export function telemetryFields(): string[];

/**
 * Names of the vehicle-info values, in array order.
 */
export function vehicleInfoFields(): string[];

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_wasmcontroller_free: (a: number, b: number) => void;
    readonly __wbg_wasmreplay_free: (a: number, b: number) => void;
    readonly __wbg_wasmsim_free: (a: number, b: number) => void;
    readonly outcomeName: (a: number) => [number, number];
    readonly physicsVersion: () => number;
    readonly telemetryFields: () => [number, number];
    readonly vehicleInfoFields: () => [number, number];
    readonly wasmcontroller_act: (a: number, b: number) => [number, number];
    readonly wasmcontroller_new: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly wasmcontroller_reset: (a: number) => void;
    readonly wasmreplay_config: (a: number) => [number, number];
    readonly wasmreplay_isDone: (a: number) => number;
    readonly wasmreplay_lastInput: (a: number) => [number, number];
    readonly wasmreplay_new: (a: number, b: number) => [number, number, number];
    readonly wasmreplay_outcome: (a: number) => number;
    readonly wasmreplay_score: (a: number) => number;
    readonly wasmreplay_seed: (a: number) => bigint;
    readonly wasmreplay_step: (a: number) => number;
    readonly wasmreplay_telemetry: (a: number) => [number, number];
    readonly wasmreplay_tick: (a: number) => number;
    readonly wasmreplay_totalTicks: (a: number) => number;
    readonly wasmreplay_vehicleInfo: (a: number) => [number, number];
    readonly wasmsim_injectGimbalStuck: (a: number, b: number) => number;
    readonly wasmsim_injectGust: (a: number, b: number, c: number) => number;
    readonly wasmsim_injectThrustLoss: (a: number, b: number) => number;
    readonly wasmsim_new: (a: number, b: number, c: bigint) => [number, number, number];
    readonly wasmsim_outcome: (a: number) => number;
    readonly wasmsim_outcomeName: (a: number) => [number, number];
    readonly wasmsim_replay: (a: number) => [number, number, number, number];
    readonly wasmsim_score: (a: number) => number;
    readonly wasmsim_seed: (a: number) => bigint;
    readonly wasmsim_step: (a: number, b: number, c: number, d: number) => number;
    readonly wasmsim_telemetry: (a: number) => [number, number];
    readonly wasmsim_tick: (a: number) => number;
    readonly wasmsim_vehicleInfo: (a: number) => [number, number];
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __externref_drop_slice: (a: number, b: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
